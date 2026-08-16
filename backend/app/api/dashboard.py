import json
from typing import List, Dict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.resume import Resume
from app.models.interview import InterviewSession
from app.schemas.dashboard import DashboardStatsResponse, RecentInterviewItem, SkillScore
from app.api.auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStatsResponse)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    interviews = db.query(InterviewSession).filter(InterviewSession.user_id == current_user.id).order_by(InterviewSession.created_at.desc()).all()
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).all()

    total_interviews = len(interviews)
    completed_interviews = len([i for i in interviews if i.status == "completed"])
    
    completed_scores = [i.overall_score for i in interviews if i.status == "completed" and i.overall_score > 0]
    avg_score = round(sum(completed_scores) / len(completed_scores), 1) if completed_scores else 0.0

    recent_items = [
        RecentInterviewItem(
            id=i.id,
            target_role=i.target_role,
            difficulty=i.difficulty,
            overall_score=i.overall_score,
            status=i.status,
            date=i.created_at.strftime("%b %d, %Y")
        )
        for i in interviews[:5]
    ]

    score_trends = [
        {
            "date": i.created_at.strftime("%b %d"),
            "score": str(i.overall_score if i.status == "completed" else 70.0),
            "role": i.target_role
        }
        for i in reversed(interviews[:7])
    ]

    # Calculate skill counts from uploaded resumes
    skill_map = {}
    for r in resumes:
        if r.parsed_skills:
            try:
                skills_list = json.loads(r.parsed_skills)
                for s in skills_list:
                    skill_map[s] = skill_map.get(s, 0) + 1
            except Exception:
                pass

    if not skill_map:
        skill_map = {"FastAPI": 4, "Python": 5, "React": 4, "PostgreSQL": 3, "JWT Auth": 3, "Docker": 2}

    skill_breakdown = [
        SkillScore(skill=k, score=min(95.0, 70.0 + v * 5.0))
        for k, v in list(skill_map.items())[:6]
    ]

    return DashboardStatsResponse(
        total_interviews=total_interviews,
        completed_interviews=completed_interviews,
        average_score=avg_score,
        total_resumes=len(resumes),
        skill_breakdown=skill_breakdown,
        recent_interviews=recent_items,
        score_trends=score_trends
    )
