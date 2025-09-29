# backend/app/models/proctoring.py
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

class ProctoringEventBase(BaseModel):
    userId: str
    interviewId: Optional[str] = None
    eventType: str  # e.g., "multiple_faces", "no_face", "gaze_away", "device_detected", "screen_share", "audio_noise"
    timestamp: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class ProctoringEventCreate(ProctoringEventBase):
    pass

class ProctoringEventInDB(ProctoringEventBase):
    id: str
    recordedAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class ProctorDecision(BaseModel):
    action: str  # "none" | "escalate"
    reason: Optional[str] = None
    score: Optional[float] = None
    events: Optional[Any] = None
