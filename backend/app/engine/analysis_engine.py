from app.analyzers.rule_analyzer import analyze_message

from app.engine.scoring import (
    calculate_risk_score,
    classify_risk_level
)


def run_analysis(message: str) -> dict:
    detected_rules = analyze_message(message)

    risk_score = calculate_risk_score(detected_rules)

    risk_level = classify_risk_level(risk_score)

    return {
        "risk_score": risk_score,
        "risk_level": risk_level,
        "detected_rules": detected_rules,
        "total_indicators": len(detected_rules)
    }