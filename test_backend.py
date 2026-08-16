import requests

BASE_URL = "http://127.0.0.1:8000/api"

def test_api():
    print("=== 1. Auth Registration & Login ===")
    reg_payload = {
        "email": "ai_dev@example.com",
        "full_name": "AI Software Engineer",
        "password": "Password123"
    }
    r = requests.post(f"{BASE_URL}/auth/register", json=reg_payload)
    if r.status_code == 400 and "already registered" in r.text:
        r = requests.post(f"{BASE_URL}/auth/login", json={"email": reg_payload["email"], "password": reg_payload["password"]})
    
    assert r.status_code == 200, f"Auth failed: {r.text}"
    token_data = r.json()
    token = token_data["access_token"]
    print("[OK] Auth token received")

    headers = {"Authorization": f"Bearer {token}"}

    print("\n=== 2. LLM Function Declarations ===")
    tools_res = requests.get(f"{BASE_URL}/llm/tools", headers=headers)
    assert tools_res.status_code == 200
    print("[OK] Declared LLM Tools:", [t["name"] for t in tools_res.json()["tools"]])

    print("\n=== 3. Resume Upload & Skill Extraction ===")
    files = {'file': ('resume.txt', b"Python, FastAPI, LLMs, Function Calling, Prompt Engineering, React, PostgreSQL, Docker experience.", 'text/plain')}
    upload_res = requests.post(f"{BASE_URL}/resume/upload", headers=headers, files=files)
    assert upload_res.status_code == 200
    resume_data = upload_res.json()
    print("[OK] Skills detected:", resume_data["detected_skills"])

    print("\n=== 4. Prompt Engineering Question Generation ===")
    session_res = requests.post(f"{BASE_URL}/interview/create", headers=headers, json={
        "target_role": "Senior AI Backend Engineer",
        "experience_level": "Senior (5+ Yrs)",
        "difficulty": "Hard",
        "topic_focus": "LLMs & System Design",
        "question_count": 3,
        "resume_id": resume_data["resume_id"]
    })
    assert session_res.status_code == 200, f"Session create failed: {session_res.status_code} - {session_res.text}"
    session = session_res.json()
    print("[OK] Generated Questions:")
    for q in session["questions"]:
        print(f"  [{q['topic']}] Q{q['order_index']}: {q['question_text']}")

    print("\n=== 5. LLM Answer Evaluation Function Call ===")
    first_q = session["questions"][0]
    answer_payload = {
        "question_id": first_q["id"],
        "user_answer": "We enforce JSON schema grammars for LLM function calling. Redis is used for caching session state and rate limiting."
    }
    ans_res = requests.post(f"{BASE_URL}/interview/submit-answer", headers=headers, json=answer_payload)
    assert ans_res.status_code == 200
    eval_data = ans_res.json()
    print("[OK] Score:", eval_data["score"], "| Feedback:", eval_data["feedback"])

    print("\n=== 6. Multi-Turn AI Follow-up Generation ===")
    followup_res = requests.post(f"{BASE_URL}/interview/generate-followup", headers=headers, json=answer_payload)
    assert followup_res.status_code == 200
    followup_data = followup_res.json()
    print("[OK] Dynamic AI Follow-up Probe:", followup_data["question_text"])

    print("\n=== ALL UPGRADED API TESTS PASSED SUCCESSFULLY! ===")

if __name__ == "__main__":
    test_api()
