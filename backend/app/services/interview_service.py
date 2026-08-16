import json
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.interview import InterviewSession, InterviewQuestion, QuestionAnswer
from app.models.resume import Resume
from app.services.llm_service import llm_service

class InterviewService:
    def create_session(
        self,
        db: Session,
        user_id: int,
        target_role: str,
        experience_level: str,
        difficulty: str,
        topic_focus: str,
        question_count: int,
        resume_id: Optional[int] = None
    ) -> InterviewSession:
        skills = []
        if resume_id:
            resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == user_id).first()
            if resume and resume.parsed_skills:
                try:
                    skills = json.loads(resume.parsed_skills)
                except Exception:
                    skills = []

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

        # Generate questions via LLM Prompt Engineering & Function Calling
        questions_data = llm_service.generate_questions_with_prompt_engineering(
            role=target_role,
            experience=experience_level,
            difficulty=difficulty,
            topic=topic_focus,
            count=question_count,
            skills=skills
        )

        for idx, q in enumerate(questions_data):
            db_question = InterviewQuestion(
                session_id=session.id,
                order_index=idx + 1,
                question_text=q.get("question", f"Technical Question {idx+1}"),
                topic=q.get("topic", topic_focus),
                difficulty=q.get("difficulty", difficulty),
                ideal_answer_points=q.get("ideal_answer", ""),
                is_followup=False
            )
            db.add(db_question)

        db.commit()
        db.refresh(session)
        return session

    def submit_answer(
        self,
        db: Session,
        question_id: int,
        user_answer: str,
        user_id: int
    ) -> QuestionAnswer:
        question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
        if not question:
            raise ValueError("Question not found")

        session = db.query(InterviewSession).filter(InterviewSession.id == question.session_id).first()
        if not session or session.user_id != user_id:
            raise ValueError("Not authorized for this session")

        # Evaluate via LLM Function Calling
        eval_result = llm_service.evaluate_with_function_calling(
            question_text=question.question_text,
            ideal_answer=question.ideal_answer_points or "",
            user_answer=user_answer,
            role=session.target_role
        )

        answer = db.query(QuestionAnswer).filter(QuestionAnswer.question_id == question_id).first()
        if not answer:
            answer = QuestionAnswer(question_id=question_id)
            db.add(answer)

        answer.user_answer = user_answer
        answer.score = float(eval_result.get("score", 80.0))
        answer.technical_score = float(eval_result.get("technical_score", 80.0))
        answer.clarity_score = float(eval_result.get("clarity_score", 80.0))
        answer.structure_score = float(eval_result.get("structure_score", 80.0))
        answer.star_score = float(eval_result.get("star_score", 78.0))
        answer.code_efficiency_score = float(eval_result.get("code_efficiency_score", 80.0))
        answer.feedback = eval_result.get("feedback", "Good response.")
        answer.suggestions = eval_result.get("suggestions", "Add concrete tools and metrics.")

        db.commit()
        db.refresh(answer)

        # Recalculate session status & overall score
        all_questions = session.questions
        answered_questions = [q for q in all_questions if q.answer is not None]

        if len(answered_questions) >= len(all_questions):
            session.status = "completed"
            avg_score = sum(q.answer.score for q in answered_questions) / len(answered_questions)
            session.overall_score = round(avg_score, 1)
            session.feedback_summary = (
                f"Mock interview finished with an overall evaluation score of {session.overall_score:.1f}%. "
                f"Demonstrated solid competency across {session.target_role} skills."
            )
            db.commit()
            db.refresh(session)

        return answer

    def generate_followup_question(
        self,
        db: Session,
        question_id: int,
        user_answer: str,
        user_id: int
    ) -> Optional[InterviewQuestion]:
        parent_question = db.query(InterviewQuestion).filter(InterviewQuestion.id == question_id).first()
        if not parent_question:
            return None

        session = db.query(InterviewSession).filter(InterviewSession.id == parent_question.session_id).first()
        if not session or session.user_id != user_id:
            return None

        # LLM Tool Call for dynamic follow-up
        followup_data = llm_service.generate_followup_with_function_calling(
            question_text=parent_question.question_text,
            user_answer=user_answer,
            role=session.target_role
        )

        if not followup_data.get("should_ask_followup", True):
            return None

        # Create a new dynamic follow-up question
        new_index = len(session.questions) + 1
        followup_question = InterviewQuestion(
            session_id=session.id,
            order_index=new_index,
            question_text=followup_data.get("followup_question", "Can you elaborate on your architectural choices?"),
            topic=followup_data.get("topic", parent_question.topic),
            difficulty=parent_question.difficulty,
            ideal_answer_points=followup_data.get("ideal_points", "Discuss trade-offs and concrete implementation details."),
            is_followup=True,
            parent_question_id=parent_question.id
        )
        db.add(followup_question)
        
        # Increment session question count
        session.question_count += 1
        db.commit()
        db.refresh(followup_question)
        db.refresh(session)

        return followup_question

interview_service = InterviewService()
