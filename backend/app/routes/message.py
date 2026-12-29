
import json
from datetime import datetime, timezone

from fastapi import APIRouter, HTTPException, Depends

from app.models.message import MessageAnalysisRequest
from app.engine.analysis_engine import run_analysis
from app.core.database import get_database_connection
from app.auth.dependencies import get_current_user

router = APIRouter()


@router.post("/analyze/message")
def analyze_message(
    request: MessageAnalysisRequest,
    current_user: dict = Depends(get_current_user)
):
    result = run_analysis(request.message)
    analyzed_at = datetime.now(timezone.utc).isoformat()

    connection = get_database_connection()

    try:
        cursor = connection.execute(
            """
            INSERT INTO analysis_history (
                user_id,
                message,
                risk_score,
                risk_level,
                total_indicators,
                detected_rules,
                analyzed_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                current_user["id"],
                request.message,
                result["risk_score"],
                result["risk_level"],
                result["total_indicators"],
                json.dumps(result["detected_rules"]),
                analyzed_at
            )
        )

        connection.commit()
        record_id = cursor.lastrowid

    finally:
        connection.close()

    return {
        "status": "success",
        "id": record_id,
        "message": request.message,
        "risk_score": result["risk_score"],
        "risk_level": result["risk_level"],
        "total_indicators": result["total_indicators"],
        "detected_rules": result["detected_rules"],
        "analyzed_at": analyzed_at
    }


@router.get("/history")
def get_analysis_history(
    current_user: dict = Depends(get_current_user)
):
    connection = get_database_connection()

    try:
        records = connection.execute(
            """
            SELECT
                id,
                message,
                risk_score,
                risk_level,
                total_indicators,
                detected_rules,
                analyzed_at
            FROM analysis_history
            WHERE user_id = ?
            ORDER BY id DESC
            """,
            (current_user["id"],)
        ).fetchall()

        history = []

        for record in records:
            history.append({
                "id": record["id"],
                "message": record["message"],
                "risk_score": record["risk_score"],
                "risk_level": record["risk_level"],
                "total_indicators": record["total_indicators"],
                "detected_rules": json.loads(record["detected_rules"]),
                "analyzed_at": record["analyzed_at"]
            })

        return {
            "status": "success",
            "total_records": len(history),
            "history": history
        }

    finally:
        connection.close()


@router.get("/history/{record_id}")
def get_analysis_by_id(
    record_id: int,
    current_user: dict = Depends(get_current_user)
):
    if record_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid investigation ID."
        )

    connection = get_database_connection()

    try:
        record = connection.execute(
            """
            SELECT
                id,
                message,
                risk_score,
                risk_level,
                total_indicators,
                detected_rules,
                analyzed_at
            FROM analysis_history
            WHERE id = ? AND user_id = ?
            """,
            (record_id, current_user["id"])
        ).fetchone()

        if record is None:
            raise HTTPException(
                status_code=404,
                detail="Investigation record not found."
            )

        return {
            "status": "success",
            "investigation": {
                "id": record["id"],
                "message": record["message"],
                "risk_score": record["risk_score"],
                "risk_level": record["risk_level"],
                "total_indicators": record["total_indicators"],
                "detected_rules": json.loads(record["detected_rules"]),
                "analyzed_at": record["analyzed_at"]
            }
        }

    finally:
        connection.close()
