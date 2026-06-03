from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/wishlist", tags=["Wishlist"])

@router.get("", response_model=List[schemas.WishlistResponse])
def get_wishlist(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    items = db.query(models.Wishlist).filter(
        models.Wishlist.user_id == current_user.user_id
    ).all()
    
    response = []
    for item in items:
        product = db.query(models.Product).filter(models.Product.product_id == item.product_id).first()
        if product:
            response.append({
                "wishlist_id": item.wishlist_id,
                "product": product
            })
            
    return response

@router.post("/toggle/{product_id}")
def toggle_wishlist(
    product_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    existing = db.query(models.Wishlist).filter(
        models.Wishlist.user_id == current_user.user_id,
        models.Wishlist.product_id == product_id
    ).first()
    
    if existing:
        db.delete(existing)
        db.commit()
        return {"status": "removed", "message": "Ürün favorilerinizden çıkarıldı."}
    else:
        new_fav = models.Wishlist(
            user_id=current_user.user_id,
            product_id=product_id
        )
        db.add(new_fav)
        db.commit()
        return {"status": "added", "message": "Ürün favorilerinize eklendi."}
