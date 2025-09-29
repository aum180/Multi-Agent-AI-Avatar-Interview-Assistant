from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class TalentIdealBase(BaseModel):
    userId: str
    companyId: str
    companyName: str
    jobPosition: str
    talentIdeal: str  # Company talent profile and interview information

class TalentIdealCreate(TalentIdealBase):
    pass

class TalentIdealInDB(TalentIdealBase):
    id: str
    createdAt: str = Field(default_factory=lambda: datetime.utcnow().isoformat())

class TalentIdeal(TalentIdealInDB):
    pass
