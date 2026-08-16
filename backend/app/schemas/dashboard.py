from pydantic import BaseModel
from typing import List, Dict

class RecentInterviewItem(BaseModel):
    id: int
    target_role: str
    difficulty: str
    overall_score: float
    status: str
    date: str

class SkillScore(BaseModel):
    skill: str
    score: float

class DashboardStatsResponse(BaseModel):
    total_interviews: int
    completed_interviews: int
    average_score: float
    total_resumes: int
    skill_breakdown: List[SkillScore]
    recent_interviews: List[RecentInterviewItem]
    score_trends: List[Dict[str, str]]
