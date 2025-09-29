# backend/app/api/routes/resumes.py
from fastapi import APIRouter, UploadFile, File, HTTPException
from app.services.resume_processor import process_resume_file, process_resume_data
from app.db.repositories.resume_repository import ResumeRepository
from datetime import datetime

router = APIRouter()
resume_repository = ResumeRepository()

@router.post("/{user_id}/upload")
async def upload_resume(user_id: str, file: UploadFile = File(...)):
    try:
        file_bytes = await file.read()
        processed_data = await process_resume_file(file_bytes, file.filename)

        resume_to_save = {
            "userId": user_id,
            "filename": processed_data["filename"],
            "resumeText": processed_data["resumeText"],
            "uploadedAt": datetime.utcnow().isoformat(),
        }

        result = await resume_repository.create_resume(resume_to_save)

        return {
            "status": "success",
            "message": "Resume uploaded and processed successfully",
            "resumeId": result["id"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{user_id}/create")
async def create_resume(user_id: str, resume: dict):
    try:
        processed_data = await process_resume_data(resume["resumeContent"])

        resume_to_save = {
            "userId": user_id,
            "filename": "manual_input",
            "resumeText": processed_data["resumeText"],
            "uploadedAt": datetime.utcnow().isoformat(),
        }

        result = await resume_repository.create_resume(resume_to_save)

        return {
            "status": "success",
            "message": "Resume created successfully",
            "resumeId": result["id"],
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{user_id}")
async def get_resume(user_id: str):
    try:
        resume = await resume_repository.get_resume_by_user_id(user_id)
        if not resume:
            raise HTTPException(status_code=404, detail="Resume not found")
        return resume
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# In short:
# Handles resume ingestion:
#     - Upload via file → process_resume_file.
#     - Manual entry → process_resume_data.

# Stores resume text in ResumeRepository.
# Accessible with /resume/{user_id}.
# ✅ This ensures that both PDF uploads and text pasting work.