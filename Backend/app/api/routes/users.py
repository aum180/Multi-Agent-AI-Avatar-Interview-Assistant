from fastapi import APIRouter, HTTPException, Body
from app.db.repositories.user_repository import UserRepository
from app.models.user import UserCreate, User
from typing import Dict, Optional
from datetime import datetime

router = APIRouter()
user_repository = UserRepository()

@router.post("/create")
async def create_user(
    data: Optional[Dict] = Body(...)  # Use instead of Body(...)
):
    try:
        # Data validation
        if not data:
            raise HTTPException(status_code=400, detail="Request body is empty")
        
        # Check required fields
        required_fields = ["name", "companyName", "jobPosition"]
        for field in required_fields:
            if field not in data:
                raise HTTPException(status_code=400, detail=f"Missing required field: {field}")
        
        # User data preparation
        user_data = {
            "name": data["name"],
            "companyName": data["companyName"],
            "jobPosition": data["jobPosition"],
            "userId": f"user_{data['name']}_{datetime.utcnow().timestamp()}".replace(" ", "_"),
            "createdAt": str(datetime.utcnow())
        }
        
        # Create user
        result = await user_repository.create_user(user_data)
        
        return {
            "status": "success",
            "message": "User created successfully",
            "userId": user_data["userId"]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}")
async def get_user(user_id: str):
    try:
        user = await user_repository.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return user
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{user_id}")
async def update_user(
    user_id: str,
    data: Dict = Body(...)
):
    try:
        # Verify user existence
        user = await user_repository.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # user update
        result = await user_repository.update_user(user_id, data)
        
        return {
            "status": "success",
            "message": "User updated successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{user_id}")
async def delete_user(user_id: str):
    try:
        # Verify user existence
        user = await user_repository.get_user_by_id(user_id)
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Delete user
        result = await user_repository.delete_user(user_id)
        
        return {
            "status": "success",
            "message": "User deleted successfully"
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))






# In short
# Manages user lifecycle:
#     - Create (with name, companyName, jobPosition).
#     - Read, update, delete.

# Each user gets a userId like user_Aum_1726709837.23.
# ✅ Acts as the entry point of the system (before resume, research, questions).