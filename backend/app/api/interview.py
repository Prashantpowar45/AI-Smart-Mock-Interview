from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.interview import InterviewSession
from app.schemas.interview import (
    InterviewCreate, 
    InterviewSessionResponse, 
    AnswerSubmit, 
    FollowupRequest,
    QuestionAnswerResponse,
    InterviewQuestionResponse
)
from app.api.auth import get_current_user
from app.services.interview_service import interview_service
from app.services.star_evaluator import star_evaluator_service

router = APIRouter(prefix="/interview", tags=["Interview Sessions"])

class STARAnalysisRequest(BaseModel):
    user_answer: str

@router.post("/create", response_model=InterviewSessionResponse)
def create_session(
    payload: InterviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = interview_service.create_session(
        db=db,
        user_id=current_user.id,
        target_role=payload.target_role,
        experience_level=payload.experience_level,
        difficulty=payload.difficulty,
        topic_focus=payload.topic_focus,
        question_count=payload.question_count,
        resume_id=payload.resume_id
    )
    return session

@router.get("/{session_id}", response_model=InterviewSessionResponse)
def get_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id,
        InterviewSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")
    return session

@router.post("/submit-answer", response_model=QuestionAnswerResponse)
def submit_answer(
    payload: AnswerSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        answer = interview_service.submit_answer(
            db=db,
            question_id=payload.question_id,
            user_answer=payload.user_answer,
            user_id=current_user.id
        )
        return answer
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/generate-followup", response_model=InterviewQuestionResponse)
def generate_followup(
    payload: FollowupRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    followup_question = interview_service.generate_followup_question(
        db=db,
        question_id=payload.question_id,
        user_answer=payload.user_answer,
        user_id=current_user.id
    )
    if not followup_question:
        raise HTTPException(status_code=400, detail="Could not generate follow-up question.")
    return followup_question

@router.post("/star-analysis")
def analyze_star_response(
    payload: STARAnalysisRequest,
    current_user: User = Depends(get_current_user)
):
    """Analyzes candidate response against Situation, Task, Action, and Result pillars."""
    return star_evaluator_service.evaluate_star_framework(payload.user_answer)
