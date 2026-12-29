
import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone

from dotenv import load_dotenv

load_dotenv()

OTP_LENGTH = 6
OTP_EXPIRY_MINUTES = 5


def get_auth_secret() -> bytes:
    """Load the server-side secret used for OTP hashing."""
    secret = os.getenv("AUTH_SECRET_KEY")

    if not secret:
        raise RuntimeError("AUTH_SECRET_KEY is not configured.")

    return secret.encode("utf-8")


def generate_otp() -> str:
    """Generate a cryptographically secure six-digit OTP."""
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_otp(otp: str) -> str:
    """Create an HMAC-SHA256 hash of a six-digit OTP."""
    if not otp or len(otp) != OTP_LENGTH or not otp.isdigit():
        raise ValueError("OTP must contain exactly six digits.")

    return hmac.new(
        get_auth_secret(),
        otp.encode("utf-8"),
        hashlib.sha256
    ).hexdigest()


def verify_otp_hash(otp: str, stored_hash: str) -> bool:
    """Safely verify an OTP against its stored HMAC."""
    if not otp or not stored_hash:
        return False

    try:
        calculated_hash = hash_otp(otp)
    except (ValueError, RuntimeError):
        return False

    return hmac.compare_digest(calculated_hash, stored_hash)


def generate_session_token() -> str:
    """Generate a cryptographically secure session token."""
    return secrets.token_urlsafe(32)


def hash_session_token(token: str) -> str:
    """Hash a session token before database storage."""
    if not token:
        raise ValueError("Session token cannot be empty.")

    return hashlib.sha256(token.encode("utf-8")).hexdigest()


def get_otp_expiry() -> str:
    """Return the OTP expiration timestamp in UTC."""
    expiry = datetime.now(timezone.utc) + timedelta(
        minutes=OTP_EXPIRY_MINUTES
    )

    return expiry.isoformat()


def is_otp_expired(expiry_timestamp: str) -> bool:
    """Check whether an OTP has expired."""
    try:
        expiry = datetime.fromisoformat(expiry_timestamp)

        if expiry.tzinfo is None:
            return True

        return datetime.now(timezone.utc) >= expiry

    except (ValueError, TypeError):
        return True
