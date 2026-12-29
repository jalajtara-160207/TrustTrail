SCAM_RULES = [
    {
        "id": "URG001",
        "category": "Urgency",
        "pattern": r"\b(urgent|immediately|act now|within 24 hours)\b",
        "weight": 15,
        "reason": "The message creates urgency or pressure."
    },
    {
        "id": "THR001",
        "category": "Threat",
        "pattern": r"\b(blocked|suspended|terminated|deactivated)\b",
        "weight": 20,
        "reason": "The message threatens account suspension or restriction."
    },
    {
        "id": "FIN001",
        "category": "Financial Fraud",
        "pattern": r"\b(transfer money|send payment|claim your prize|lottery)\b",
        "weight": 25,
        "reason": "The message contains potentially fraudulent financial claims."
    },
    {
        "id": "CRD001",
        "category": "Credential Theft",
        "pattern": r"\b(password|otp|pin|cvv|login credentials)\b",
        "weight": 25,
        "reason": "The message refers to sensitive authentication information."
    },
    {
        "id": "LNK001",
        "category": "Suspicious Link",
        "pattern": r"https?://\S+|www\.\S+",
        "weight": 20,
        "reason": "The message contains a web link that requires further inspection."
    }
]