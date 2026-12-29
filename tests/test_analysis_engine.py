from app.engine.analysis_engine import run_analysis


def main():
    test_message = (
        "Your bank account will be blocked immediately. "
        "Verify your password at https://fake-bank.example"
    )

    result = run_analysis(test_message)

    print("\nTrustTrail Complete Analysis")
    print("=" * 45)

    print(f"Risk Score: {result['risk_score']}")
    print(f"Risk Level: {result['risk_level']}")
    print(f"Total Indicators: {result['total_indicators']}")

    print("\nDetected Indicators:")

    for rule in result["detected_rules"]:
        print(
            f"- {rule['category']}: "
            f"{rule['matched_text']}"
        )

    print("=" * 45)


if __name__ == "__main__":
    main()