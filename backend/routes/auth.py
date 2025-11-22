from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from supabase_client import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])

class AuthPayload(BaseModel):
    email: str
    password: str

@router.post("/signup")
def signup(payload: AuthPayload):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    result = supabase.auth.sign_up({"email": payload.email, "password": payload.password})
    user = getattr(result, 'user', None) if hasattr(result, 'user') else result.get("user") if isinstance(result, dict) else None
    if not user:
        raise HTTPException(400, "Signup failed")
    return {"message": "Signup successful, verify email"}

@router.post("/login")
def login(payload: AuthPayload):
    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")
    result = supabase.auth.sign_in_with_password({"email": payload.email, "password": payload.password})
    session = getattr(result, 'session', None) if hasattr(result, 'session') else result.get("session") if isinstance(result, dict) else None
    if not session:
        raise HTTPException(400, "Login failed")
    return {
        "access_token": session["access_token"],
        "refresh_token": session.get("refresh_token")
    }
