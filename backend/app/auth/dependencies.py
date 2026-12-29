
from datetime import datetime, timezone

from fastapi import Request, HTTPException, status

from app.auth.security import hash_session_token
from app.core.database import get_database_connection


def get_current_user(request: Request) -> dict:
    """Validate the session cookie and return the authenticated user."""

    session_token = request.cookies.get("trusttrail_session")

    if not session_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please log in."
        )

    try:
        token_hash = hash_session_token(session_token)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid session."
        )

    connection = get_database_connection()

    try:
        session = connection.execute(
            """
            SELECT
                s.id AS session_id,
                s.expires_at,
                s.revoked_at,
                u.id AS user_id,
                u.email,
                u.role,
                u.is_active
            FROM user_sessions AS s
            JOIN users AS u ON u.id = s.user_id
            WHERE s.token_hash = ?
            """,
            (token_hash,)
        ).fetchone()

        if session is None or session["revoked_at"] is not None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired session."
            )

        if session["is_active"] != 1:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Your account is inactive."
            )

        try:
            expiry = datetime.fromisoformat(session["expires_at"])

            if expiry.tzinfo is None:
                raise ValueError("Invalid session expiry timezone.")

        except (ValueError, TypeError):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid session expiry."
            )

        if datetime.now(timezone.utc) >= expiry:
            connection.execute(
                """
                UPDATE user_sessions
                SET revoked_at = ?
                WHERE id = ?
                """,
                (
                    datetime.now(timezone.utc).isoformat(),
                    session["session_id"]
                )
            )
            connection.commit()

            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session expired. Please log in again."
            )

        return {
            "id": session["user_id"],
            "email": session["email"],
            "role": session["role"]
        }

    finally:
        connection.close()
