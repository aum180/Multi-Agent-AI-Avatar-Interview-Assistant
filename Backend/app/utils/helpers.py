import json
import re
import uuid
from datetime import datetime
from typing import Dict, List, Any

def generate_unique_id() -> str:
    """Generate unique ID"""
    return str(uuid.uuid4())

def format_datetime(dt: datetime) -> str:
    """Date Time Formatting"""
    return dt.isoformat()

def parse_json_safely(json_str: str) -> Dict:
    """Securely parse JSON"""
    try:
        return json.loads(json_str)
    except json.JSONDecodeError:
        return {}

def extract_keywords(text: str) -> List[str]:
    """Extract keywords from text"""
    # Simple implementation: keyword extraction based on word frequency
    words = re.findall(r'\b\w+\b', text.lower())
    word_freq = {}
    
    for word in words:
        if len(word) > 3:  # Only words with 3 or more letters are considered
            word_freq[word] = word_freq.get(word, 0) + 1
    
    # Returns the top 10 words by frequency
    keywords = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)[:10]
    return [word for word, _ in keywords]

def sanitize_html(html: str) -> str:
    """Remove HTML tags"""
    return re.sub(r'<[^>]*>', '', html)

def truncate_text(text: str, max_length: int = 100) -> str:
    """Text length limit"""
    if len(text) <= max_length:
        return text
    return text[:max_length] + "..."
