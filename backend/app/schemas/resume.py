from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class ResumeResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    parsed_skills: Optional[List[str]] = []
    parsed_summary: Optional[str] = None
    match_score: float
    uploaded_at: datetime

    class Config:
        from_attributes = True

class ResumeAnalysisResponse(BaseModel):
    resume_id: int
    filename: str
    detected_skills: List[str]
    experience_summary: str
    match_score: float
    recommended_roles: List[str]
    suggested_improvements: List[str]
