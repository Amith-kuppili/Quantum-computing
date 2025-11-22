import os
from dotenv import load_dotenv

try:
    from supabase import create_client, Client
except Exception:  # fallback if package name variant
    create_client = None
    Client = None

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("VITE_SUPABASE_URL") or ""
SUPABASE_KEY = os.getenv("SUPABASE_KEY") or os.getenv("VITE_SUPABASE_KEY") or ""

if not SUPABASE_URL or not SUPABASE_KEY:
    # Allow startup; routes will fail fast if used without config
    supabase = None
else:
    # Initialize Supabase client
    supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

__all__ = ["supabase"]
