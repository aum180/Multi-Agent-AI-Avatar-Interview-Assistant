from typing import Dict, List, Optional
from app.db.cosmos_client import cosmos_db
import uuid
class QuestionRepository:
    def __init__(self):
        self.container = cosmos_db.questions_container
    
    async def create_questions(self, question_data: Dict) -> Dict:
        # Generate unique ID
        question_data["id"] = f"questions_{question_data['userId']}_{uuid.uuid4()}"
        
        # Store in Cosmos DB
        response = self.container.create_item(body=question_data)
        return response
    
    async def get_questions_by_id(self, question_id: str) -> Optional[Dict]:
        query = f"SELECT * FROM c WHERE c.id = '{question_id}'"
        items = list(self.container.query_items(query=query, enable_cross_partition_query=True))
        
        if items:
            return items[0]
        return None
    
    async def get_questions_by_user_id(self, user_id: str) -> Optional[Dict]:
        query = f"SELECT * FROM c WHERE c.userId = '{user_id}'"
        items = list(self.container.query_items(query=query, enable_cross_partition_query=True))
        
        if items:
            # Return the most recently created question
            items.sort(key=lambda x: x.get("createdAt", ""), reverse=True)
            return items[0]
        return None
    
    async def update_questions(self, question_id: str, question_data: Dict) -> Optional[Dict]:
        # Import existing questions
        questions = await self.get_questions_by_id(question_id)
        
        if questions:
            # Apply fields to update
            for key, value in question_data.items():
                questions[key] = value
            
            # Update to Cosmos DB
            response = self.container.replace_item(item=questions["id"], body=questions)
            return response
        
        return None
    
    async def delete_questions(self, question_id: str) -> bool:
        questions = await self.get_questions_by_id(question_id)
        
        if questions:
            self.container.delete_item(item=questions["id"], partition_key=questions["userId"])
            return True
        
        return False
