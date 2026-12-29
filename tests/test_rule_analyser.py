from app.analyzers.rule_analyzer import analyze_message


def main():
    test_message = (
        "Your bank account will be blocked immediately. "
        "Verify your password at https://fake-bank.example"
    )

    results = analyze_message(test_message)

    print("\nTrustTrail Rule Analyzer Results")
    print("-" * 40)

    if results:
        for result in results:
            print(f"Rule ID: {result['rule_id']}")
            print(f"Category: {result['category']}")
            print(f"Matched Text: {result['matched_text']}")
            print(f"Weight: {result['weight']}")
            print(f"Reason: {result['reason']}")
            print("-" * 40)
    else:
        print("No suspicious indicators detected.")


if __name__ == "__main__":
    main()