from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class ResponseBase(BaseModel):
    userId: str
    questionId: str
    question: str  # question text
    answer: str    # response text

class ResponseCreate(ResponseBase):
    pass

class ResponseInDB(ResponseBase):
    id: str
    recordedAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class Response(ResponseInDB):
    pass
