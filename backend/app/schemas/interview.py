from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional

class InterviewCreate(BaseModel):
    target_role: str
    experience_level: str = "Mid-Level" # Junior, Mid-Level, Senior
    difficulty: str = "Medium" # Easy, Medium, Hard
    topic_focus: str = "Full Stack" # Technical, System Design, Behavioral
    question_count: int = 5
    resume_id: Optional[int] = None

class AnswerSubmit(BaseModel):
    question_id: int
    user_answer: str

class FollowupRequest(BaseModel):
    question_id: int
    user_answer: str

class QuestionAnswerResponse(BaseModel):
    id: int
    user_answer: str
    score: float
    clarity_score: float
    technical_score: float
    structure_score: float
    star_score: Optional[float] = 0.0
    code_efficiency_score: Optional[float] = 0.0
    feedback: str
    suggestions: str

    class Config:
        from_attributes = True

class InterviewQuestionResponse(BaseModel):
    id: int
    order_index: int
    question_text: str
    topic: Optional[str] = None
    difficulty: str
    ideal_answer_points: Optional[str] = None
    is_followup: Optional[bool] = False
    parent_question_id: Optional[int] = None
    answer: Optional[QuestionAnswerResponse] = None

    class Config:
        from_attributes = True

class InterviewSessionResponse(BaseModel):
    id: int
    target_role: str
    experience_level: str
    difficulty: str
    topic_focus: str
    question_count: int
    status: str
    overall_score: float
    feedback_summary: Optional[str] = None
    created_at: datetime
    questions: List[InterviewQuestionResponse] = []

    class Config:
        from_attributes = True
