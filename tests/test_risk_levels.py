from app.engine.scoring import classify_risk_level


def main():
    test_cases = [
        (10, "Low"),
        (35, "Medium"),
        (60, "High"),
        (90, "Critical")
    ]

    print("TrustTrail Risk Classification Test")
    print("-" * 40)

    for score, expected in test_cases:
        actual = classify_risk_level(score)

        print(
            f"Score: {score} | "
            f"Expected: {expected} | "
            f"Actual: {actual}"
        )

        if actual == expected:
            print("Test Passed!")
        else:
            print("Test Failed!")

        print("-" * 40)


if __name__ == "__main__":
    main()