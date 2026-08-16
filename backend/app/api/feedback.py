from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.interview import InterviewSession
from app.schemas.interview import InterviewSessionResponse
from app.api.auth import get_current_user

router = APIRouter(prefix="/feedback", tags=["Feedback"])

@router.get("/{session_id}", response_model=InterviewSessionResponse)
def get_feedback_report(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session feedback not found")
    return session
