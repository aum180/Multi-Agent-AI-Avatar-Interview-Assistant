from fastapi import Depends, HTTPException, status
from fastapi.security import APIKeyHeader
from app.core.config import settings
from typing import Optional

# Set API key header
api_key_header = APIKeyHeader(name="X-API-Key", auto_error=False)

async def get_api_key(api_key: str = Depends(api_key_header)) -> str:
    """API key verification"""
    if settings.API_KEY_ENABLED:
        if not api_key or api_key != settings.API_KEY:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid API Key"
            )
    return api_key

async def get_current_user(api_key: str = Depends(get_api_key)) -> dict:
    """Get current user information"""
    # In actual implementation, add user authentication logic
    return {"user_id": "anonymous"}
