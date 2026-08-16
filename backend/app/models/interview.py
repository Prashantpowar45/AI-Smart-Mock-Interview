from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.base import Base

class InterviewSession(Base):
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=True)
    target_role = Column(String, nullable=False)
    experience_level = Column(String, default="Mid-Level")
    difficulty = Column(String, default="Medium")
    topic_focus = Column(String, default="General Technical")
    question_count = Column(Integer, default=5)
    status = Column(String, default="in_progress") # in_progress, completed
    overall_score = Column(Float, default=0.0)
    feedback_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="interviews")
    resume = relationship("Resume", back_populates="interviews")
    questions = relationship("InterviewQuestion", back_populates="session", cascade="all, delete-orphan")

class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), nullable=False)
    order_index = Column(Integer, nullable=False)
    question_text = Column(Text, nullable=False)
    topic = Column(String, nullable=True)
    difficulty = Column(String, default="Medium")
    ideal_answer_points = Column(Text, nullable=True)
    is_followup = Column(Boolean, default=False)
    parent_question_id = Column(Integer, nullable=True)

    session = relationship("InterviewSession", back_populates="questions")
    answer = relationship("QuestionAnswer", back_populates="question", uselist=False, cascade="all, delete-orphan")

class QuestionAnswer(Base):
    __tablename__ = "question_answers"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("interview_questions.id"), nullable=False)
    user_answer = Column(Text, nullable=False)
    score = Column(Float, default=0.0)
    clarity_score = Column(Float, default=0.0)
    technical_score = Column(Float, default=0.0)
    structure_score = Column(Float, default=0.0)
    star_score = Column(Float, default=0.0)
    code_efficiency_score = Column(Float, default=0.0)
    feedback = Column(Text, nullable=True)
    suggestions = Column(Text, nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    question = relationship("InterviewQuestion", back_populates="answer")
