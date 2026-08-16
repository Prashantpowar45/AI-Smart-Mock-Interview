import os
import json
import uuid
from typing import List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.resume import Resume
from app.schemas.resume import ResumeResponse, ResumeAnalysisResponse
from app.api.auth import get_current_user
from app.services.resume_parser import extract_text_from_pdf, parse_resume_content
from app.core.config import settings

router = APIRouter(prefix="/resume", tags=["Resumes"])

@router.post("/upload", response_model=ResumeAnalysisResponse)
async def upload_resume(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not file.filename.lower().endswith(('.pdf', '.txt', '.doc', '.docx')):
        raise HTTPException(status_code=400, detail="Only PDF and text document formats are allowed.")

    # Save file
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4().hex}_{file.filename}"
    save_path = os.path.join(settings.UPLOAD_DIR, unique_filename)

    with open(save_path, "wb") as f:
        content = await file.read()
        f.write(content)

    # Extract text & parse skills
    raw_text = extract_text_from_pdf(save_path)
    parsed_info = parse_resume_content(raw_text)

    # Store in database
    db_resume = Resume(
        user_id=current_user.id,
        filename=file.filename,
        file_path=save_path,
        raw_text=raw_text,
        parsed_skills=json.dumps(parsed_info["skills"]),
        parsed_summary=parsed_info["summary"],
        match_score=parsed_info["match_score"]
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)

    return ResumeAnalysisResponse(
        resume_id=db_resume.id,
        filename=db_resume.filename,
        detected_skills=parsed_info["skills"],
        experience_summary=parsed_info["summary"],
        match_score=parsed_info["match_score"],
        recommended_roles=parsed_info["recommended_roles"],
        suggested_improvements=parsed_info["suggested_improvements"]
    )

@router.get("/list", response_model=List[ResumeResponse])
def get_user_resumes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.uploaded_at.desc()).all()
    results = []
    for r in resumes:
        skills = []
        if r.parsed_skills:
            try:
                skills = json.loads(r.parsed_skills)
            except Exception:
                skills = []
        results.append(ResumeResponse(
            id=r.id,
            user_id=r.user_id,
            filename=r.filename,
            parsed_skills=skills,
            parsed_summary=r.parsed_summary,
            match_score=r.match_score,
            uploaded_at=r.uploaded_at
        ))
    return results
