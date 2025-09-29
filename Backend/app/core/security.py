from datetime import datetime, timedelta
from typing import Optional
import secrets
import string

def generate_random_token(length: int = 32) -> str:
    """Secure random token generation"""
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))

def generate_session_id() -> str:
    """Create session ID"""
    return generate_random_token(64)

def sanitize_input(input_str: str) -> str:
    """Input string refinement"""
    # Refining tasks such as removing HTML tags
    return input_str.replace("<", "&lt;").replace(">", "&gt;")
