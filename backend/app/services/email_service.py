
import os
import logging

import httpx
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"


def send_otp_email(recipient: str, otp: str) -> bool:
    """Send an OTP email using the Resend API."""

    api_key = os.getenv("RESEND_API_KEY")
    sender = os.getenv("RESEND_FROM_EMAIL")

    if not api_key or not sender:
        logger.error("Resend email configuration is missing.")
        return False

    if not recipient or not otp:
        logger.error("Recipient email or OTP is missing.")
        return False

    payload = {
        "from": sender,
        "to": [recipient],
        "subject": "Your TrustTrail Verification Code",
        "html": f"""
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>TrustTrail Verification</h2>
            <p>Your one-time verification code is:</p>
            <h1 style="letter-spacing: 8px;">{otp}</h1>
            <p>This code expires in 5 minutes.</p>
            <p>If you did not request this code, please ignore this email.</p>
            <hr>
            <p style="color: gray;">TrustTrail Security Team</p>
        </div>
        """
    }

    try:
        response = httpx.post(
            RESEND_API_URL,
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            json=payload,
            timeout=15.0
        )

        response.raise_for_status()
        logger.info("OTP email successfully submitted to Resend.")
        return True

    except httpx.HTTPStatusError as error:
        logger.error(
            "Resend rejected the email request. HTTP status: %s",
            error.response.status_code
        )
        return False

    except httpx.RequestError:
        logger.exception("Unable to connect to the Resend API.")
        return False
