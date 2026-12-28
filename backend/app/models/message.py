from pydantic import BaseModel, Field


class MessageAnalysisRequest(BaseModel):
    message: str = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="Suspicious message submitted for analysis"
    )


class MessageAnalysisResponse(BaseModel):
    risk_score: int = Field(ge=0, le=100)

    risk_level: str

    explanation: str