from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from supabase_client import supabase
from middleware.auth_middleware import verify_token

router = APIRouter(prefix="/results", tags=["Quantum Results"])

class SaveResultPayload(BaseModel):
    project_id: str
    result: dict

@router.post("/save")
async def save_result(payload: SaveResultPayload, user=Depends(verify_token)):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    data = supabase.table("quantum_results").insert({
        "project_id": payload.project_id,
        "result_json": payload.result
    }).execute()

    return {"message": "Result saved", "result": getattr(data, 'data', None)}


@router.get("/by_project/{project_id}")
async def get_results(project_id: str, user=Depends(verify_token)):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    data = supabase.table("quantum_results").select("*").eq("project_id", project_id).execute()
    return {"results": getattr(data, 'data', None)}
