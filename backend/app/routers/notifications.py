from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

@router.get("", response_model=List[schemas.NotificationResponse])
def get_notifications(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Notification).filter(
        models.Notification.user_id == current_user.user_id
    ).order_by(models.Notification.is_read.asc(), models.Notification.created_at.desc()).limit(20).all()

@router.post("/mark-read/{notification_id}")
def mark_read(
    notification_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    notif = db.query(models.Notification).filter(
        models.Notification.notification_id == notification_id,
        models.Notification.user_id == current_user.user_id
    ).first()
    
    if not notif:
        raise HTTPException(status_code=404, detail="Bildirim bulunamadı.")
        
    notif.is_read = True
    notif.read_at = datetime.utcnow()
    db.commit()
    
    return {"status": "success", "message": "Bildirim okundu olarak işaretlendi."}

@router.post("/mark-all-read")
def mark_all_read(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    db.query(models.Notification).filter(
        models.Notification.user_id == current_user.user_id,
        models.Notification.is_read == False
    ).update({
        models.Notification.is_read: True,
        models.Notification.read_at: datetime.utcnow()
    }, synchronize_session=False)
    
    db.commit()
    return {"status": "success", "message": "Tüm bildirimler okundu olarak işaretlendi."}
