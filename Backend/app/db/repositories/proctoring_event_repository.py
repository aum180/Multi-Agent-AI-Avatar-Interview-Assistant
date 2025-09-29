# app/repositories/proctoring_event_repository.py
from typing import Dict, List, Any
from datetime import datetime
import uuid
from app.db.cosmos_client import cosmos_db

class ProctoringEventRepository:
    def __init__(self):
        self.database = cosmos_db.database
        self.container_id = "ProctoringEvents"

        try:
            self.container = self.database.get_container_client(self.container_id)
            _ = self.container.read()
        except Exception:
            try:
                self.database.create_container(id=self.container_id, partition_key="/userId", offer_throughput=400)
            except Exception:
                pass
            self.container = self.database.get_container_client(self.container_id)

    async def save_event(self, event: Dict[str, Any]) -> Dict[str, Any]:
        item = dict(event)
        item["id"] = f"proctor_{item.get('userId','unknown')}_{uuid.uuid4()}"
        item["createdAt"] = item.get("timestamp") or datetime.utcnow().isoformat()
        return self.container.create_item(body=item)

    async def get_events_by_user_id(self, user_id: str) -> List[Dict[str, Any]]:
        query = f"SELECT * FROM c WHERE c.userId = '{user_id}'"
        items = list(self.container.query_items(query=query, enable_cross_partition_query=True))
        items.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
        return items
