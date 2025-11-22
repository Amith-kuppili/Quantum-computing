from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from supabase_client import supabase
from middleware.auth_middleware import verify_token

router = APIRouter(prefix="/projects", tags=["Projects"])

class CreateProjectPayload(BaseModel):
    title: str
    description: str | None = ""

@router.post("/create")
async def create_project(payload: CreateProjectPayload, user=Depends(verify_token)):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    user_id = getattr(getattr(user, 'user', None), 'id', None)
    if not user_id and isinstance(user, dict):
        user_id = user.get('id') or user.get('user', {}).get('id')
    if not user_id:
        raise HTTPException(401, "Invalid user")

    data = supabase.table("quantum_projects").insert({
        "user_id": user_id,
        "title": payload.title,
        "description": payload.description or ""
    }).execute()

    return {"message": "Project created", "project": getattr(data, 'data', None) or getattr(data, 'data', None)}


@router.get("/list")
async def list_projects(user=Depends(verify_token)):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    user_id = getattr(getattr(user, 'user', None), 'id', None)
    if not user_id and isinstance(user, dict):
        user_id = user.get('id') or user.get('user', {}).get('id')
    if not user_id:
        raise HTTPException(401, "Invalid user")
    
    data = supabase.table("quantum_projects").select("*").eq("user_id", user_id).execute()
    
    return {"projects": getattr(data, 'data', None) or getattr(data, 'data', None)}
