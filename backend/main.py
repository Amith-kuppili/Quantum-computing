from fastapi import FastAPI, HTTPException,Depends
from pydantic import BaseModel
from qiskit import QuantumCircuit
from qiskit.quantum_info import Statevector
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes.auth import router as auth_router
from middleware.auth_middleware import verify_token
from routes.projects import router as projects_router
from routes.results import router as results_router
from routes.simulate import router as simulate_router

import numpy as np
import os


load_dotenv()


app = FastAPI()

app.include_router(auth_router)

app.include_router(projects_router)
app.include_router(results_router)

app.include_router(simulate_router)

@app.get('/private')
async def private_endpoint(user=Depends(verify_token)):
    return {"message": f"Hello, {user['email']}! This is a private endpoint and you are Authenticated! ."}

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


# Supabase save/load endpoints for saved states
import httpx
SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_ANON_KEY = os.getenv('SUPABASE_KEY')

headers = {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': f'Bearer {SUPABASE_ANON_KEY}',
    'Content-Type': 'application/json'
}

@app.post('/api/save_state')
async def save_state(payload: dict):
    """Save a Bloch state to Supabase"""
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise HTTPException(status_code=500, detail='Supabase env not configured')
    table = 'saved_states'
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.post(f"{SUPABASE_URL}/rest/v1/{table}", headers=headers, json=payload)
        if r.status_code in (200, 201):
            return {'status': 'saved', 'data': r.json()}
        else:
            raise HTTPException(status_code=500, detail=r.text)

@app.get('/api/load_states')
async def load_states():
    """Load all saved states from Supabase"""
    if not SUPABASE_URL or not SUPABASE_ANON_KEY:
        raise HTTPException(status_code=500, detail='Supabase env not configured')
    table = 'saved_states'
    async with httpx.AsyncClient(timeout=10) as client:
        r = await client.get(f"{SUPABASE_URL}/rest/v1/{table}?select=*&order=created_at.desc", headers=headers)
        if r.status_code == 200:
            return r.json()
        else:
            raise HTTPException(status_code=500, detail=r.text)