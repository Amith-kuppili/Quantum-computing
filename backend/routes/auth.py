from fastapi import APIRouter, HTTPException
from supabase_client import supabase

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/signup")
def signup(email: str, password: str):
    result = supabase.auth.sign_up({"email": email, "password": password})
    if result.get("user") is None:
        raise HTTPException(400, "Signup failed")
    return {"message": "Signup successful, verify email"}

@router.post("/login")
def login(email: str, password: str):
    result = supabase.auth.sign_in_with_password({"email": email, "password": password})
    if result.get("session") is None:
        raise HTTPException(400, "Login failed")
    return {
        "access_token": result["session"]["access_token"],
        "refresh_token": result["session"]["refresh_token"]
    }

@router.post("/logout")
def logout():
    return {"message": "Logout successful"}
