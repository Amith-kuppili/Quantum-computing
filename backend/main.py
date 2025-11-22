from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes.auth import router as auth_router
from middleware.auth_middleware import verify_token
from routes.projects import router as projects_router
from routes.results import router as results_router

import numpy as np
import os


load_dotenv()


app = FastAPI()

# Routers
app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(results_router)

@app.get('/private')
async def private_endpoint(user=Depends(verify_token)):
    # user may be an object from supabase client; normalize to dict when possible
    email = None
    try:
        email = getattr(getattr(user, 'user', None), 'email', None) or user.get('email')
    except Exception:
        pass
    return {"message": f"Hello, {email or 'user'}! This is a private endpoint and you are Authenticated!."}

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Simple gate map for single-qubit gates
GATE_MAP = {
    'I': lambda qc, i: None,
    'X': lambda qc, i: qc.x(i),
    'Y': lambda qc, i: qc.y(i),
    'Z': lambda qc, i: qc.z(i),
    'H': lambda qc, i: qc.h(i),
    'S': lambda qc, i: qc.s(i),
    'T': lambda qc, i: qc.t(i),
}


class Gate(BaseModel):
    name: str
    target: int = 0


class CircuitRequest(BaseModel):
    gates: list[Gate] = []


@app.post('/api/statevector')
async def compute_state(req: CircuitRequest):
    try:
        # Build a single-qubit circuit (expandable later)
        qc = QuantumCircuit(1)
        for gate in req.gates:
            g = gate.name.upper()
            if g not in GATE_MAP:
                raise HTTPException(status_code=400, detail=f"Unknown gate: {g}")
            # apply gate
            GATE_MAP[g](qc, gate.target)
        sv = Statevector.from_instruction(qc)
        amplitudes = [{'re': float(a.real), 'im': float(a.imag)} for a in sv.data.tolist()]
        # Bloch coordinates
        a0, a1 = sv.data[0], sv.data[1]
        # Convert to Bloch vector (x,y,z)
        x = 2 * (a0.conjugate() * a1).real
        y = 2 * (a0.conjugate() * a1).imag
        z = abs(a0)**2 - abs(a1)**2
        return {'statevector': amplitudes, 'bloch': {'x': float(x), 'y': float(y), 'z': float(z)}}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))