def calculate_risk_score(detected_rules: list) -> int:
    total_weight = sum(
        rule["weight"] for rule in detected_rules
    )

    risk_score = min(total_weight, 100)

    return risk_score
def classify_risk_level(score: int) -> str:
    if score <= 24:
        return "Low"

    elif score <= 49:
        return "Medium"

    elif score <= 74:
        return "High"

    else:
        return "Critical"