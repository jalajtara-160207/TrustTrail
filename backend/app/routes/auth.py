import logging
from datetime import datetime, timezone, timedelta

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from pydantic import BaseModel, EmailStr, Field

from app.auth.dependencies import get_current_user
from app.auth.security import (
    generate_otp,
    hash_otp,
    get_otp_expiry,
    is_otp_expired,
    verify_otp_hash,
    generate_session_token,
    hash_session_token,
)
from app.core.database import get_database_connection
from app.services.email_service import send_otp_email


router = APIRouter(prefix="/auth", tags=["Authentication"])
logger = logging.getLogger(__name__)


class RegistrationOTPRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)
    email: EmailStr


class RegistrationOTPVerification(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)


class LoginOTPRequest(BaseModel):
    email: EmailStr


class LoginOTPVerification(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
class ProfileUpdateRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=80)


def clean_full_name(value: str) -> str:
    """Normalize and validate a person's display name."""
    name = " ".join(value.strip().split())
    if len(name) < 2 or len(name) > 80:
        raise HTTPException(
            status_code=400,
            detail="Name must contain between 2 and 80 characters."
        )
    if not any(character.isalpha() for character in name):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid name."
        )
    return name


@router.post("/register/request-otp")
def request_registration_otp(request: RegistrationOTPRequest):
    email = str(request.email).strip().lower()
    full_name = clean_full_name(request.full_name)

    connection = get_database_connection()
    try:
        existing_user = connection.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists. Please log in."
            )

        now = datetime.now(timezone.utc).isoformat()

        recent_request = connection.execute(
            """
            SELECT created_at
            FROM email_otps
            WHERE email = ? AND purpose = 'registration'
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        ).fetchone()

        if recent_request:
            previous_time = datetime.fromisoformat(recent_request["created_at"])
            elapsed = (
                datetime.now(timezone.utc) - previous_time
            ).total_seconds()

            if elapsed < 60:
                raise HTTPException(
                    status_code=429,
                    detail="Please wait before requesting another OTP."
                )

        otp = generate_otp()
        otp_hash = hash_otp(otp)

        connection.execute(
            """
            INSERT INTO email_otps (
                email, otp_hash, purpose, expires_at, attempts, created_at
            )
            VALUES (?, ?, 'registration', ?, 0, ?)
            """,
            (email, otp_hash, get_otp_expiry(), now)
        )
        connection.commit()

    finally:
        connection.close()

    if not send_otp_email(email, otp):
        logger.error("Registration OTP delivery failed.")
        raise HTTPException(
            status_code=502,
            detail="Unable to send verification email. Please try again later."
        )

    return {
        "status": "success",
        "message": "Verification code sent to your email.",
        "expires_in_minutes": 5
    }


@router.post("/register/verify-otp")
def verify_registration_otp(request: RegistrationOTPVerification):
    email = str(request.email).strip().lower()
    full_name = clean_full_name(request.full_name)
    otp = request.otp.strip()

    if len(otp) != 6 or not otp.isdigit():
        raise HTTPException(
            status_code=400,
            detail="OTP must contain exactly six digits."
        )

    connection = get_database_connection()
    try:
        connection.execute("BEGIN IMMEDIATE")

        existing_user = connection.execute(
            "SELECT id FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if existing_user:
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists."
            )

        otp_record = connection.execute(
            """
            SELECT id, otp_hash, expires_at, attempts
            FROM email_otps
            WHERE email = ?
              AND purpose = 'registration'
              AND consumed_at IS NULL
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        ).fetchone()

        if otp_record is None:
            raise HTTPException(
                status_code=400,
                detail="No active verification code found."
            )

        if otp_record["attempts"] >= 5:
            raise HTTPException(
                status_code=429,
                detail="Maximum verification attempts exceeded."
            )

        if is_otp_expired(otp_record["expires_at"]):
            connection.execute(
                "UPDATE email_otps SET consumed_at = ? WHERE id = ?",
                (datetime.now(timezone.utc).isoformat(), otp_record["id"])
            )
            connection.commit()
            raise HTTPException(
                status_code=400,
                detail="Verification code has expired."
            )

        connection.execute(
            "UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?",
            (otp_record["id"],)
        )

        if not verify_otp_hash(otp, otp_record["otp_hash"]):
            connection.commit()
            raise HTTPException(
                status_code=400,
                detail="Invalid verification code."
            )

        created_at = datetime.now(timezone.utc).isoformat()
        cursor = connection.execute(
            """
            INSERT INTO users (full_name, email, role, is_active, created_at)
            VALUES (?, ?, 'user', 1, ?)
            """,
            (full_name, email, created_at)
        )
        user_id = cursor.lastrowid

        connection.execute(
            "UPDATE email_otps SET consumed_at = ? WHERE id = ?",
            (created_at, otp_record["id"])
        )
        connection.commit()

        return {
            "status": "success",
            "message": "Your TrustTrail account has been created.",
            "user": {
                "id": user_id,
                "full_name": full_name,
                "email": email,
                "role": "user"
            }
        }

    except Exception:
        if connection.in_transaction:
            connection.rollback()
        raise
    finally:
        connection.close()


@router.post("/login/request-otp")
def request_login_otp(request: LoginOTPRequest):
    email = str(request.email).strip().lower()
    connection = get_database_connection()

    try:
        user = connection.execute(
            """
            SELECT id, is_active
            FROM users
            WHERE email = ?
            """,
            (email,)
        ).fetchone()

        generic_response = {
            "status": "success",
            "message": "If an eligible account exists, a verification code will be sent.",
            "expires_in_minutes": 5
        }

        if user is None or user["is_active"] != 1:
            return generic_response

        now = datetime.now(timezone.utc).isoformat()
        recent_request = connection.execute(
            """
            SELECT created_at
            FROM email_otps
            WHERE email = ? AND purpose = 'login'
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        ).fetchone()

        if recent_request:
            previous_time = datetime.fromisoformat(recent_request["created_at"])
            elapsed = (
                datetime.now(timezone.utc) - previous_time
            ).total_seconds()

            if elapsed < 60:
                raise HTTPException(
                    status_code=429,
                    detail="Please wait before requesting another OTP."
                )

        otp = generate_otp()
        connection.execute(
            """
            INSERT INTO email_otps (
                email, otp_hash, purpose, expires_at, attempts, created_at
            )
            VALUES (?, ?, 'login', ?, 0, ?)
            """,
            (email, hash_otp(otp), get_otp_expiry(), now)
        )
        connection.commit()

    finally:
        connection.close()

    if not send_otp_email(email, otp):
        logger.error("Login OTP delivery failed.")
        raise HTTPException(
            status_code=502,
            detail="Unable to send verification email. Please try again later."
        )

    return generic_response


@router.post("/login/verify-otp")
def verify_login_otp(
    request: LoginOTPVerification,
    response: Response
):
    email = str(request.email).strip().lower()
    otp = request.otp.strip()

    if len(otp) != 6 or not otp.isdigit():
        raise HTTPException(
            status_code=400,
            detail="OTP must contain exactly six digits."
        )

    connection = get_database_connection()
    try:
        connection.execute("BEGIN IMMEDIATE")

        user = connection.execute(
            """
            SELECT id, full_name, email, role, is_active
            FROM users
            WHERE email = ?
            """,
            (email,)
        ).fetchone()

        if user is None or user["is_active"] != 1:
            raise HTTPException(
                status_code=401,
                detail="Invalid login request."
            )

        otp_record = connection.execute(
            """
            SELECT id, otp_hash, expires_at, attempts
            FROM email_otps
            WHERE email = ?
              AND purpose = 'login'
              AND consumed_at IS NULL
            ORDER BY id DESC
            LIMIT 1
            """,
            (email,)
        ).fetchone()

        if otp_record is None:
            raise HTTPException(
                status_code=400,
                detail="No active verification code found."
            )

        if otp_record["attempts"] >= 5:
            raise HTTPException(
                status_code=429,
                detail="Maximum verification attempts exceeded."
            )

        if is_otp_expired(otp_record["expires_at"]):
            connection.execute(
                "UPDATE email_otps SET consumed_at = ? WHERE id = ?",
                (datetime.now(timezone.utc).isoformat(), otp_record["id"])
            )
            connection.commit()
            raise HTTPException(
                status_code=400,
                detail="Verification code has expired."
            )

        connection.execute(
            "UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?",
            (otp_record["id"],)
        )

        if not verify_otp_hash(otp, otp_record["otp_hash"]):
            connection.commit()
            raise HTTPException(
                status_code=400,
                detail="Invalid verification code."
            )

        now = datetime.now(timezone.utc)
        created_at = now.isoformat()
        expires_at = (now + timedelta(days=7)).isoformat()
        session_token = generate_session_token()
        token_hash = hash_session_token(session_token)

        connection.execute(
            "UPDATE email_otps SET consumed_at = ? WHERE id = ?",
            (created_at, otp_record["id"])
        )

        connection.execute(
            """
            INSERT INTO user_sessions (
                user_id, token_hash, expires_at, created_at
            )
            VALUES (?, ?, ?, ?)
            """,
            (user["id"], token_hash, expires_at, created_at)
        )
        connection.commit()

        response.set_cookie(
            key="trusttrail_session",
            value=session_token,
            httponly=True,
            secure=False,  # Local HTTP development only; use True in HTTPS production.
            samesite="lax",
            max_age=7 * 24 * 60 * 60,
            path="/"
        )

        return {
            "status": "success",
            "message": "Login successful.",
            "user": {
                "id": user["id"],
                "full_name": user["full_name"] or "",
                "email": user["email"],
                "role": user["role"]
            },
            "session_expires_at": expires_at
        }

    except Exception:
        if connection.in_transaction:
            connection.rollback()
        raise
    finally:
        connection.close()


@router.get("/me")
def get_my_account(
    current_user: dict = Depends(get_current_user)
):
    connection = get_database_connection()
    try:
        user = connection.execute(
            """
            SELECT id, full_name, email, role, created_at
            FROM users
            WHERE id = ?
            """,
            (current_user["id"],)
        ).fetchone()

        if user is None:
            raise HTTPException(
                status_code=404,
                detail="User account not found."
            )

        return {
            "status": "success",
            "user": {
                "id": user["id"],
                "full_name": user["full_name"] or "",
                "email": user["email"],
                "role": user["role"],
                "created_at": user["created_at"]
            }
        }
    finally:
        connection.close()

@router.patch("/profile")
def update_my_profile(
    request: ProfileUpdateRequest,
    current_user: dict = Depends(get_current_user)
):
    full_name = clean_full_name(request.full_name)

    connection = get_database_connection()

    try:
        cursor = connection.execute(
            """
            UPDATE users
            SET full_name = ?
            WHERE id = ?
              AND is_active = 1
            """,
            (full_name, current_user["id"])
        )

        if cursor.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Active user account not found."
            )

        connection.commit()

        user = connection.execute(
            """
            SELECT id, full_name, email, role, created_at
            FROM users
            WHERE id = ?
            """,
            (current_user["id"],)
        ).fetchone()

        return {
            "status": "success",
            "message": "Profile updated successfully.",
            "user": {
                "id": user["id"],
                "full_name": user["full_name"],
                "email": user["email"],
                "role": user["role"],
                "created_at": user["created_at"]
            }
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()
@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    current_user: dict = Depends(get_current_user)
):
    session_token = request.cookies.get("trusttrail_session")

    if not session_token:
        raise HTTPException(
            status_code=401,
            detail="No active session found."
        )

    token_hash = hash_session_token(session_token)
    connection = get_database_connection()

    try:
        connection.execute(
            """
            UPDATE user_sessions
            SET revoked_at = ?
            WHERE token_hash = ?
              AND user_id = ?
              AND revoked_at IS NULL
            """,
            (
                datetime.now(timezone.utc).isoformat(),
                token_hash,
                current_user["id"]
            )
        )
        connection.commit()
    finally:
        connection.close()

    response.delete_cookie(
        key="trusttrail_session",
        httponly=True,
        secure=False,
        samesite="lax",
        path="/"
    )

    return {
        "status": "success",
        "message": "You have been logged out successfully."
    }
