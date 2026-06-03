from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal

from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/cart", tags=["Shopping Cart"])

@router.get("", response_model=List[schemas.CartItemResponse])
def get_cart(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    items = db.query(models.ShoppingCart).filter(
        models.ShoppingCart.user_id == current_user.user_id
    ).all()
    
    response = []
    for item in items:
        product = db.query(models.Product).filter(models.Product.product_id == item.product_id).first()
        if product:
            response.append({
                "cart_id": item.cart_id,
                "product_id": product.product_id,
                "product_title": product.title,
                "product_slug": product.slug,
                "cover_image_url": product.cover_image_url,
                "price": product.price,
                "quantity": item.quantity,
                "subtotal": product.price * Decimal(str(item.quantity))
            })
            
    return response

@router.post("/add")
def add_to_cart(
    cart_data: schemas.CartItemAdd,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == cart_data.product_id).first()
    if not product or not product.is_published:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    existing_item = db.query(models.ShoppingCart).filter(
        models.ShoppingCart.user_id == current_user.user_id,
        models.ShoppingCart.product_id == cart_data.product_id
    ).first()
    
    if existing_item:
        existing_item.quantity += cart_data.quantity
        existing_item.price_at_add = product.price
    else:
        new_item = models.ShoppingCart(
            user_id=current_user.user_id,
            session_id=f"user-{current_user.user_id}",
            product_id=cart_data.product_id,
            quantity=cart_data.quantity,
            price_at_add=product.price
        )
        db.add(new_item)
        
    db.commit()
    return {"status": "success", "message": "Ürün sepete eklendi."}

@router.delete("/remove/{product_id}")
def remove_from_cart(
    product_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    db.query(models.ShoppingCart).filter(
        models.ShoppingCart.user_id == current_user.user_id,
        models.ShoppingCart.product_id == product_id
    ).delete()
    
    db.commit()
    return {"status": "success", "message": "Ürün sepetten çıkarıldı."}

@router.delete("/clear")
def clear_cart(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    db.query(models.ShoppingCart).filter(
        models.ShoppingCart.user_id == current_user.user_id
    ).delete()
    
    db.commit()
    return {"status": "success", "message": "Sepet temizlendi."}
