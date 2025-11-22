from fastapi import Request, HTTPException
from supabase_client import supabase

async def verify_token(request: Request):
    auth_header = request.headers.get("Authorization")

    if not auth_header:
        raise HTTPException(401, "Missing Authorization header")

    token = auth_header.replace("Bearer ", "")

    if supabase is None:
        raise HTTPException(500, "Supabase is not configured on the server")

    try:
        user = supabase.auth.get_user(token)
        if getattr(user, 'user', None) is None and not isinstance(user, dict):
            raise Exception("Invalid user object")
        return user
    except Exception:
        raise HTTPException(401, "Invalid or expired token")
