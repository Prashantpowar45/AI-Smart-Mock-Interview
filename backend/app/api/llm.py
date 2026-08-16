from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.llm_service import llm_service
from app.api.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/llm", tags=["LLM & Function Calling"])

class ToolCallRequest(BaseModel):
    tool_name: str
    arguments: Dict[str, Any]

@router.get("/tools")
def get_llm_tools(current_user: User = Depends(get_current_user)):
    """Returns declared JSON Function Calling schemas used by the AI interviewer."""
    return {"tools": llm_service.tools_schema}

@router.post("/tool-call")
def execute_llm_tool_call(payload: ToolCallRequest, current_user: User = Depends(get_current_user)):
    """Exposes direct Function Call execution for client-side tool interaction."""
    if payload.tool_name == "evaluate_response_tool":
        res = llm_service._generate_fallback_evaluation(
            question_text=payload.arguments.get("question_text", "Sample Question"),
            user_answer=payload.arguments.get("user_answer", "Sample Answer")
        )
        return {"tool_name": payload.tool_name, "status": "executed", "result": res}

    elif payload.tool_name == "generate_followup_tool":
        res = llm_service._generate_fallback_followup(
            question_text=payload.arguments.get("question_text", "Sample Question"),
            user_answer=payload.arguments.get("user_answer", "Sample Answer")
        )
        return {"tool_name": payload.tool_name, "status": "executed", "result": res}

    return {"tool_name": payload.tool_name, "status": "unknown_tool", "result": {}}
