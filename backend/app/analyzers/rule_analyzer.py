import re

from app.analyzers.rules import SCAM_RULES


def analyze_message(message: str) -> list:
    detected_rules = []

    for rule in SCAM_RULES:
        pattern = rule["pattern"]

        match = re.search(
            pattern,
            message,
            re.IGNORECASE
        )

        if match:
            detected_rules.append({
                "rule_id": rule["id"],
                "category": rule["category"],
                "matched_text": match.group(),
                "weight": rule["weight"],
                "reason": rule["reason"]
            })

    return detected_rules