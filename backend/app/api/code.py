from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Dict, Any, Optional
from app.services.code_evaluator import code_evaluator_service
from app.api.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/code", tags=["Live Code Execution & Analysis"])

class CodeAnalyzeRequest(BaseModel):
    code: str
    language: Optional[str] = "python"

@router.post("/analyze")
def analyze_code_submission(payload: CodeAnalyzeRequest, current_user: User = Depends(get_current_user)):
    """Analyzes candidate code snippet for syntax errors, time complexity O(N), and space complexity."""
    result = code_evaluator_service.analyze_code(code_str=payload.code, language=payload.language or "python")
    return result
