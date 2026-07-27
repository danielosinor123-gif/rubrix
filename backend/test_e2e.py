import asyncio
import httpx
import sys

BASE = "http://localhost:8001"


async def test():
    async with httpx.AsyncClient() as cl:
        # health
        r = await cl.get(f"{BASE}/health", timeout=5)
        assert r.status_code == 200, f"Health check failed: {r.status_code}"
        print(f"GET /health -> {r.status_code}")

        # generate rubric
        r = await cl.post(
            f"{BASE}/api/rubrics/generate",
            json={
                "task_description": "Evaluate a customer support email",
                "name": "Support Rubric",
            },
            timeout=30,
        )
        assert r.status_code == 200, f"Rubric generation failed: {r.status_code}"
        j = r.json()
        assert j.get("success"), f"Rubric not successful: {j}"
        assert len(j.get("criteria", [])) > 0, "No criteria returned"
        rubric_id = j.get("id")
        print(f"POST /api/rubrics/generate -> {r.status_code}, criteria={len(j['criteria'])}, id={rubric_id}")

        # evaluate
        r = await cl.post(
            f"{BASE}/api/evaluate/",
            json={
                "question": "How do I reset my password?",
                "reference_answer": "Go to settings, click reset password, check email.",
                "ai_answer": "You can reset your password in the settings page.",
                "rubric_id": rubric_id,
            },
            timeout=30,
        )
        assert r.status_code == 200, f"Evaluation failed: {r.status_code}"
        j = r.json()
        assert j.get("success"), f"Evaluation not successful: {j}"
        assert j.get("overall_score") is not None, "No overall score"
        print(f"POST /api/evaluate/ -> {r.status_code}, score={j['overall_score']:.2f}")

        # history
        r = await cl.get(f"{BASE}/api/evaluate/history", timeout=5)
        assert r.status_code == 200
        assert len(r.json()) > 0
        print(f"GET /api/evaluate/history -> {r.status_code}, count={len(r.json())}")

        # list rubrics
        r = await cl.get(f"{BASE}/api/rubrics/", timeout=5)
        assert r.status_code == 200
        print(f"GET /api/rubrics/ -> {r.status_code}, count={len(r.json())}")

        print("\nALL END-TO-END TESTS PASSED")


if __name__ == "__main__":
    asyncio.run(test())
