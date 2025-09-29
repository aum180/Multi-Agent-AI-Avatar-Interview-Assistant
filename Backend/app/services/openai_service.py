from typing import List, Dict, Any
import os
import openai
import logging

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
openai.api_key = OPENAI_API_KEY

async def analyze_events_with_llm(events: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Call OpenAI to analyze proctoring events.
    Fallback: heuristic scoring.
    """
    try:
        if not OPENAI_API_KEY:
            raise ValueError("Missing OPENAI_API_KEY")

        prompt = f"Analyze these proctoring events and return a JSON with score and reason:\n{events}"

        response = openai.ChatCompletion.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an AI exam proctor."},
                {"role": "user", "content": prompt},
            ],
            temperature=0
        )

        content = response["choices"][0]["message"]["content"]
        logging.info(f"LLM Response: {content}")
        return eval(content) if content.strip().startswith("{") else {"score": 0.0, "reason": content}

    except Exception as e:
        logging.warning(f"LLM call failed, using heuristic: {e}")

        # fallback heuristic
        score = 0.0
        weight = {
            "multiple_faces": 5,
            "no_face_detected": 2,
            "gaze_away": 2,
            "phone_detected": 4,
            "audio_noise_loud": 3,
            "screen_share": 4,
            "permission_denied": 6
        }
        for e in events:
            et = e.get("eventType") or e.get("event_type") or ""
            score += float(weight.get(et, 1))
        reason = f"Fallback heuristic: {len(events)} events, score {score:.1f}."
        return {"score": score, "reason": reason}
