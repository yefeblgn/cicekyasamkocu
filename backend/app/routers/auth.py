from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import secrets

from ..database import get_db
from .. import models, schemas, auth
from ..config import settings

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.Token, status_code=status.HTTP_201_CREATED)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bu e-posta adresi zaten kullanımda."
        )
    
    hashed_pwd = auth.get_password_hash(user_data.password)
    
    new_user = models.User(
        first_name=user_data.first_name,
        last_name=user_data.last_name,
        email=user_data.email,
        phone=user_data.phone,
        avatar_url=user_data.avatar_url,
        password_hash=hashed_pwd,
        role="user",
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    welcome_mail = models.EmailQueue(
        to_email=new_user.email,
        to_name=f"{new_user.first_name} {new_user.last_name}",
        subject="Çiçek Yaşam Koçu Ailesine Hoş Geldiniz! 🌸",
        body=f"Merhaba {new_user.first_name},\n\nKişisel gelişim ve yaşam koçluğu platformumuza başarıyla kayıt oldunuz. Kendinizi keşfetme yolculuğunuzda yanınızda olmaktan mutluluk duyuyoruz!\n\nSevgiler,\nÇiçek Yaşam Koçu Ekibi",
        template="welcome",
        status="pending"
    )
    db.add(welcome_mail)
    db.commit()
    
    token_data = {"email": new_user.email, "user_id": new_user.user_id, "role": new_user.role}
    access_token = auth.create_access_token(data=token_data)
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/login", response_model=schemas.Token)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    
    if not user or not auth.verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Hatalı e-posta veya şifre."
        )
        
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kullanıcı hesabı dondurulmuş."
        )
        
    token_data = {"email": user.email, "user_id": user.user_id, "role": user.role}
    access_token = auth.create_access_token(data=token_data)
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=schemas.UserResponse)
def get_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

@router.put("/update", response_model=schemas.UserResponse)
def update_profile(
    profile_data: schemas.UserUpdate, 
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    if profile_data.first_name is not None:
        current_user.first_name = profile_data.first_name
    if profile_data.last_name is not None:
        current_user.last_name = profile_data.last_name
    if profile_data.phone is not None:
        current_user.phone = profile_data.phone
    if profile_data.avatar_url is not None:
        current_user.avatar_url = profile_data.avatar_url
    if profile_data.password is not None:
        current_user.password_hash = auth.get_password_hash(profile_data.password)
        
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/forgot-password")
def forgot_password(email_data: dict, db: Session = Depends(get_db)):
    email = email_data.get("email")
    if not email:
        raise HTTPException(status_code=400, detail="E-posta adresi gerekli.")
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        return {"message": "Şifre sıfırlama bağlantısı gönderildi (eğer kayıtlıysa)."}
        
    token = secrets.token_urlsafe(32)
    expires_at = datetime.utcnow() + timedelta(hours=1)
    
    reset_entry = models.PasswordReset(
        user_id=user.user_id,
        token=token,
        expires_at=expires_at,
        used=False
    )
    db.add(reset_entry)
    db.commit()
    
    reset_url = f"{settings.MAIL_REPLY_TO}/reset-password?token={token}"
    reset_mail = models.EmailQueue(
        to_email=user.email,
        to_name=f"{user.first_name} {user.last_name}",
        subject="Şifre Sıfırlama Talebi 🌸",
        body=f"Merhaba {user.first_name},\n\nHesabınız için şifre sıfırlama talebinde bulundunuz. Aşağıdaki token ile şifrenizi sıfırlayabilirsiniz:\n\nToken: {token}\n\nBu bağlantı 1 saat boyunca geçerlidir.",
        template="password_reset",
        status="pending"
    )
    db.add(reset_mail)
    db.commit()
    
    return {"message": "Şifre sıfırlama bağlantısı gönderildi."}

@router.post("/reset-password")
def reset_password(reset_data: dict, db: Session = Depends(get_db)):
    token = reset_data.get("token")
    new_password = reset_data.get("password")
    
    if not token or not new_password:
        raise HTTPException(status_code=400, detail="Eksik bilgi.")
        
    reset_request = db.query(models.PasswordReset).filter(
        models.PasswordReset.token == token,
        models.PasswordReset.used == False,
        models.PasswordReset.expires_at > datetime.utcnow()
    ).first()
    
    if not reset_request:
        raise HTTPException(status_code=400, detail="Geçersiz veya süresi dolmuş token.")
        
    user = db.query(models.User).filter(models.User.user_id == reset_request.user_id).first()
    if not user:
        raise HTTPException(status_code=400, detail="Kullanıcı bulunamadı.")
        
    user.password_hash = auth.get_password_hash(new_password)
    reset_request.used = True
    db.commit()
    
    return {"message": "Şifreniz başarıyla güncellendi."}
