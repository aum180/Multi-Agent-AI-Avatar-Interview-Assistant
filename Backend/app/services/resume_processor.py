# backend/app/services/resume_processor.py
from io import BytesIO
from datetime import datetime
from PyPDF2 import PdfReader
from docx import Document
from typing import Dict

async def process_resume_file(file_bytes: bytes, filename: str) -> Dict:
    """
    Extract plain text from uploaded resume file (PDF or DOCX).
    """
    text_content = ""

    if filename.lower().endswith(".pdf"):
        reader = PdfReader(BytesIO(file_bytes))
        for page in reader.pages:
            text_content += page.extract_text() or ""

    elif filename.lower().endswith(".docx"):
        doc = Document(BytesIO(file_bytes))
        for para in doc.paragraphs:
            text_content += para.text + "\n"
    else:
        raise ValueError("Unsupported resume file type")

    current_time = datetime.now().isoformat()
    return {
        "resumeText": text_content.strip(),
        "filename": filename,
        "uploadedAt": current_time,
        "processedAt": current_time,
    }

async def process_resume_data(resume_data: str) -> Dict:
    """
    Process manually typed resume content.
    """
    current_time = datetime.now().isoformat()
    return {
        "resumeText": resume_data.strip(),
        "uploadedAt": current_time,
        "processedAt": current_time,
    }
