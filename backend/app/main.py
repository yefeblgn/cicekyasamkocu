from fastapi import FastAPI, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import os

from .config import settings
from .database import engine, Base, SessionLocal
from .routers import auth, products, orders, cart, wishlist, chatbot, notifications, admin
from .migrations import migrate_cms_schema
from .seed_cms import seed_cms_defaults, seed_certificates

try:
    Base.metadata.create_all(bind=engine)
    migrate_cms_schema(engine)
    db = SessionLocal()
    try:
        seed_cms_defaults(db)
        seed_certificates(db)
    finally:
        db.close()
except Exception as e:
    print(f"Database table initialization warning: {str(e)}")

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Çiçek Yaşam Koçu E-Ticaret ve Eğitim Platformu API'si"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(cart.router)
app.include_router(wishlist.router)
app.include_router(chatbot.router)
app.include_router(notifications.router)
app.include_router(admin.router)

@app.get("/")
def read_root():
    return {
        "status": "healthy",
        "app_name": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "message": "Çiçek Yaşam Koçu API'sine hoş geldiniz!"
    }

@app.exception_handler(Exception)
def global_exception_handler(request: Request, exc: Exception):
    print(f"Global Exception caught: {str(exc)}")
    return JSONResponse(
        status_code=500,
        content={"detail": "Sunucu içi beklenmedik bir hata oluştu. Lütfen sistem yöneticinizle görüşün."}
    )
