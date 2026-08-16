import json
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.interview import InterviewSession, InterviewQuestion, QuestionAnswer
from app.models.resume import Resume
from app.services.gemini_service import gemini_service

def create_interview_session(
    db: Session,
    user_id: int,
    target_role: str,
    experience_level: str,
    difficulty: str,
    topic_focus: str,
    question_count: int,
    resume_id: int = None
) -> InterviewSession:
    # Get parsed skills if resume_id is provided
    skills = []
    if resume_id:
        resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user_id).first()
        if resume and resume.parsed_skills:
            try:
                skills = json.loads(resume.parsed_skills)
            except Exception:
                skills = []

    # Create session entry
    session = InterviewSession(
        user_id=user_id,
        resume_id=resume_id,
        target_role=target_role,
        experience_level=experience_level,
        difficulty=difficulty,
        topic_focus=topic_focus,
        question_count=question_count,
        status="in_progress"
    )
    db.add(session)
    db.commit()
    db.refresh(session)

    # Generate questions via Gemini / AI Engine
    generated_questions = gemini_service.generate_interview_questions(
        role=target_role,
        experience=experience_level,
        difficulty=difficulty,
        topic=topic_focus,
        count=question_count,
        skills=skills
    )

    # Save questions to DB
    for idx, q in enumerate(generated_questions):
        db_question = InterviewQuestion(
            session_id=session.id,
            order_index=idx + 1,
            question_text=q.get("question", f"Question {idx+1}"),
            topic=q.get("topic", topic_focus),
            difficulty=q.get("difficulty", difficulty),
            ideal_answer_points=q.get("ideal_answer", "")
        )
        db.add(db_question)

    db.commit()
    db.refresh(session)
    return session

def evaluate_and_submit_answer(
    db: Session,
    question_id: int,
    user_answer: str,
    target_role: str
) -> QuestionAnswer:
    question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
    if not question:
        raise ValueError("Question not found")

    # Evaluate answer using Gemini service
    eval_result = gemini_service.evaluate_answer(
        question_text=question.question_text,
        ideal_answer=question.ideal_answer_points or "",
        user_answer=user_answer,
        role=target_role
    )

    # Save or update answer entry
    answer = db.query(QuestionAnswer).filter(QuestionAnswer.question_id == question_id).first()
    if not answer:
        answer = QuestionAnswer(question_id=question_id)
        db.add(answer)

    answer.user_answer = user_answer
    answer.score = float(eval_result.get("score", 75.0))
    answer.clarity_score = float(eval_result.get("clarity_score", 75.0))
    answer.technical_score = float(eval_result.get("technical_score", 75.0))
    answer.structure_score = float(eval_result.get("structure_score", 75.0))
    answer.feedback = eval_result.get("feedback", "Good answer.")
    answer.suggestions = eval_result.get("suggestions", "Focus on technical depth.")

    db.commit()
    db.refresh(answer)

    # Update session overall status & score if all questions answered
    session = db.query(InterviewSession).filter(InterviewSession.id == question.session_id).first()
    if session:
        all_questions = session.questions
        answered_questions = [q for q in all_questions if q.answer is not None]
        
        if len(answered_questions) == len(all_questions):
            session.status = "completed"
            avg_score = sum(q.answer.score for q in answered_questions) / len(answered_questions)
            session.overall_score = round(avg_score, 1)
            session.feedback_summary = (
                f"Mock interview completed with an overall score of {session.overall_score:.1f}%. "
                f"Strong technical articulation across {session.target_role} competencies."
            )
            db.commit()
            db.refresh(session)

    return answer
