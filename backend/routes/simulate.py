# backend/routes/simulate.py
from fastapi import APIRouter, Depends, HTTPException
from middleware.auth_middleware import verify_token
from qiskit_jobs.simulator import simulate_circuit
from supabase_client import supabase

router = APIRouter(prefix="/simulate", tags=["Simulator"])

class SimulateRequestModel(dict):
    pass

@router.post("/run")
async def run_simulation(payload: dict, user=Depends(verify_token)):
    """
    payload example:
    {
      "project_id": "uuid-or-null",
      "num_qubits": 1,
      "gates": [...],
      "shots": 1024,
      "save_result": true
    }
    """
    try:
        project_id = payload.get("project_id")
        num_qubits = int(payload.get("num_qubits", 1))
        gates = payload.get("gates", [])
        shots = int(payload.get("shots", 1024))
        save_result = bool(payload.get("save_result", True))

        sim = simulate_circuit(gates=gates, num_qubits=num_qubits, shots=shots, measure=True)

        # optionally persist in quantum_results
        if save_result and project_id:
            result_record = {
                "project_id": project_id,
                "result_json": sim
            }
            data = supabase.table("quantum_results").insert(result_record).execute()

        return {"status": "ok", "simulation": sim}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
