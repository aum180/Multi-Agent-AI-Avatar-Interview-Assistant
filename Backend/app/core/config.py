import os
from pydantic_settings import BaseSettings, SettingsConfigDict
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseSettings):
    # Application settings
    APP_NAME: str = "Interview Assistant API"
    
    # Cosmos DB setup
    COSMOS_DB_ENDPOINT: str = os.getenv("COSMOS_DB_ENDPOINT")
    COSMOS_DB_KEY: str = os.getenv("COSMOS_DB_KEY")
    COSMOS_DB_DATABASE: str = os.getenv("COSMOS_DB_DATABASE")
    
    # Document Intelligence (unused here but kept)
    DOCUMENT_INTELLIGENCE_ENDPOINT: str = os.getenv("DOCUMENT_INTELLIGENCE_ENDPOINT")
    DOCUMENT_INTELLIGENCE_KEY: str = os.getenv("DOCUMENT_INTELLIGENCE_KEY")
    
    # Legacy Perplexity / Azure fields (kept)
    PERPLEXITY_ENDPOINT: str = os.getenv("PERPLEXITY_ENDPOINT")
    PERPLEXITY_API_KEY: str = os.getenv("PERPLEXITY_API_KEY")
    PERPLEXITY_DEPLOYMENT: str = os.getenv("PERPLEXITY_DEPLOYMENT")

    # OpenAI / Azure OpenAI
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY")  # recommended env var
    OPENAI_API_BASE: str = os.getenv("OPENAI_API_BASE")  # optional (Azure or custom base)
    OPENAI_MODEL: str = os.getenv("OPENAI_MODEL", "gpt-4o-mini")  # default model

    # Speech
    SPEECH_SERVICE_ENDPOINT: str = os.getenv("SPEECH_SERVICE_ENDPOINT")
    SPEECH_SERVICE_KEY: str = os.getenv("SPEECH_SERVICE_KEY")

    # API key gate (existing)
    API_KEY_ENABLED: bool = os.getenv("API_KEY_ENABLED", "false").lower() == "true"
    API_KEY: str = os.getenv("API_KEY", "")

settings = Settings()
