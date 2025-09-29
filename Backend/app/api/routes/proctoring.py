from fastapi import APIRouter, Body, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
from datetime import datetime
from app.services.proctoring_service import ProctoringService

router = APIRouter()
service = ProctoringService()

class ProctorEvent(BaseModel):
    userId: str
    interviewId: Optional[str] = None
    eventType: str
    timestamp: Optional[str] = Field(default_factory=lambda: datetime.utcnow().isoformat())
    metadata: Optional[Dict[str, Any]] = {}

@router.post("/events")
async def post_event(event: ProctorEvent = Body(...)):
    try:
        event_dict = event.dict()
        # Persist event
        saved = await service.save_event(event_dict)
        # Evaluate events for escalation
        decision = await service.evaluate_event(event_dict)
        return {
            "status": "success",
            "saved": {"id": saved.get("id") if isinstance(saved, dict) else None},
            "action": decision.get("action", "none"),
            "reason": decision.get("reason"),
            "score": decision.get("score"),
            "events": decision.get("events", []),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/events/{user_id}")
async def get_events(user_id: str):
    try:
        events = await service.get_events_by_user_id(user_id)
        return {
            "status": "success",
            "events": events
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
