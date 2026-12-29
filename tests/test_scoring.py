from app.engine.scoring import calculate_risk_score


def main():
    detected_rules = [
    {"weight": 40},
    {"weight": 35},
    {"weight": 30},
    {"weight": 20}
]

    score = calculate_risk_score(detected_rules)

    print("TrustTrail Risk Scoring Test")
    print("-" * 35)
    print(f"Total Risk Score: {score}")
    print(f"Expected Risk Score: 100")

    if score == 100:
        print("Test Passed!")
    else:
        print("Test Failed!")


if __name__ == "__main__":
    main()