from typing import Dict, List, Any
from datetime import datetime, timedelta

from app.db.repositories.proctoring_event_repository import ProctoringEventRepository
from app.services.openai_service import analyze_events_with_llm

class ProctoringService:
    def __init__(self):
        self.repo = ProctoringEventRepository()

    async def save_event(self, event: Dict[str, Any]) -> Dict[str, Any]:
        return await self.repo.save_event(event)

    async def get_events_by_user_id(self, user_id: str) -> List[Dict[str, Any]]:
        return await self.repo.get_events_by_user_id(user_id)

    async def evaluate_event(self, event: Dict[str, Any]) -> Dict[str, Any]:
        user_id = event.get("userId")
        if not user_id:
            return {"action": "none"}

        all_events = await self.get_events_by_user_id(user_id)

        # last 120s window
        cutoff = datetime.utcnow() - timedelta(seconds=120)
        recent = []
        for ev in all_events:
            ts = ev.get("createdAt") or ev.get("timestamp")
            try:
                ts_dt = datetime.fromisoformat(ts.replace("Z", "")) if isinstance(ts, str) else None
            except Exception:
                ts_dt = None
            if ts_dt and ts_dt >= cutoff:
                recent.append(ev)

        recent.insert(0, event)

        weights = {
            "multiple_faces": 5,
            "no_face_detected": 2,
            "gaze_away": 2,
            "phone_detected": 4,
            "audio_noise_loud": 3,
            "screen_share": 4,
            "permission_denied": 6,
            "face_too_small": 1,
            "face_back": -1
        }

        score = sum(float(weights.get(ev.get("eventType") or ev.get("event_type") or "", 1)) for ev in recent)

        # LLM analysis
        llm_summary = await analyze_events_with_llm(recent)

        combined_score = (score + (llm_summary.get("score", 0))) / 2.0

        if combined_score >= 7.0:
            return {
                "action": "escalate",
                "reason": f"High integrity score ({combined_score:.1f}). {llm_summary.get('reason')}",
                "score": combined_score,
                "events": recent
            }

        return {"action": "none", "score": combined_score, "events": recent}



"""
ProctoringService only does business logic:
    - Delegates persistence/query to the repo
    - Focuses on evaluating events (weights, thresholds, LLM call, escalation decision)

"""