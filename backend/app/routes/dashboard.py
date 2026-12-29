
from fastapi import APIRouter, Depends

from app.core.database import get_database_connection
from app.auth.dependencies import get_current_user

router = APIRouter()


@router.get("/dashboard/stats")
def get_dashboard_stats(
    current_user: dict = Depends(get_current_user)
):
    connection = get_database_connection()

    try:
        stats = connection.execute(
            """
            SELECT
                COUNT(*) AS total_scans,
                SUM(
                    CASE WHEN total_indicators > 0
                    THEN 1 ELSE 0 END
                ) AS suspicious_messages,
                SUM(
                    CASE WHEN risk_score >= 50
                    THEN 1 ELSE 0 END
                ) AS high_risk_alerts,
                SUM(
                    CASE WHEN total_indicators = 0
                    THEN 1 ELSE 0 END
                ) AS no_indicators
            FROM analysis_history
            WHERE user_id = ?
            """,
            (current_user["id"],)
        ).fetchone()

        return {
            "status": "success",
            "total_scans": stats["total_scans"] or 0,
            "suspicious_messages": stats["suspicious_messages"] or 0,
            "high_risk_alerts": stats["high_risk_alerts"] or 0,
            "no_indicators": stats["no_indicators"] or 0
        }

    finally:
        connection.close()
