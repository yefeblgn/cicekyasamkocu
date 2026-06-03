import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Çiçek Yaşam Koçu API"
    APP_VERSION: str = "1.0.0"
    DEBUG_MODE: bool = True
    
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")

    JWT_SECRET: str = os.getenv("JWT_SECRET", "")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 120

    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")

    IYZICO_API_KEY: str = os.getenv("IYZICO_API_KEY", "")
    IYZICO_SECRET_KEY: str = os.getenv("IYZICO_SECRET_KEY", "")
    IYZICO_BASE_URL: str = os.getenv("IYZICO_BASE_URL", "https://sandbox-api.iyzipay.com")

    SMTP_HOST: str = os.getenv("SMTP_HOST", "")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", "587"))
    SMTP_SECURE: str = os.getenv("SMTP_SECURE", "tls")
    SMTP_USERNAME: str = os.getenv("SMTP_USERNAME", "")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "")

    MAIL_FROM: str = os.getenv("MAIL_FROM", "no-reply@cicekyasamkocu.com")
    MAIL_FROM_NAME: str = os.getenv("MAIL_FROM_NAME", "Çiçek Yaşam Koçu")
    MAIL_REPLY_TO: str = os.getenv("MAIL_REPLY_TO", "info@cicekyasamkocu.com")
    
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "uploads")
    UPLOAD_MAX_SIZE: int = 10 * 1024 * 1024

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

settings = Settings()
