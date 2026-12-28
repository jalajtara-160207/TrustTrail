from fastapi import APIRouter
from app.models.message import MessageAnalysisRequest

router = APIRouter()


@router.post("/analyze/message")
def analyze_message(request: MessageAnalysisRequest):
    return {
        "status": "received",
        "message_length": len(request.message),
        "message": request.message
    }