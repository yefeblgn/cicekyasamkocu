from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal
import uuid
from datetime import datetime, timedelta

from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/orders", tags=["Orders & Purchases"])

@router.post("/checkout", response_model=schemas.OrderResponse)
def checkout(
    order_data: schemas.OrderCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    cart_items = db.query(models.ShoppingCart).filter(
        models.ShoppingCart.user_id == current_user.user_id
    ).all()
    
    if not cart_items:
        raise HTTPException(status_code=400, detail="Sepetiniz boş.")
        
    subtotal = Decimal("0.00")
    order_items_to_create = []
    
    for item in cart_items:
        product = db.query(models.Product).filter(models.Product.product_id == item.product_id).first()
        if not product or not product.is_published:
            raise HTTPException(status_code=400, detail=f"Ürün bulunamadı veya satışta değil.")
            
        item_subtotal = product.price * Decimal(str(item.quantity))
        subtotal += item_subtotal
        
        order_items_to_create.append({
            "product_id": product.product_id,
            "product_title": product.title,
            "product_price": product.price,
            "quantity": item.quantity,
            "subtotal": item_subtotal
        })
        
    discount = Decimal("0.00")
    applied_coupon = None
    if order_data.coupon_code:
        coupon = db.query(models.Coupon).filter(
            models.Coupon.code == order_data.coupon_code,
            models.Coupon.is_active == True,
            (models.Coupon.valid_until == None) | (models.Coupon.valid_until > datetime.utcnow())
        ).first()
        
        if not coupon:
            raise HTTPException(status_code=400, detail="Geçersiz veya süresi dolmuş kupon.")
            
        if subtotal < coupon.min_purchase:
            raise HTTPException(status_code=400, detail=f"Kupon için minimum sepet tutarı: ₺{coupon.min_purchase}")
            
        if coupon.usage_limit is not None and coupon.usage_count >= coupon.usage_limit:
            raise HTTPException(status_code=400, detail="Bu kupon kullanım sınırına ulaştı.")
            
        if coupon.discount_type == "percentage":
            discount = subtotal * (coupon.discount_value / Decimal("100.00"))
        else:
            discount = coupon.discount_value
            
        discount = min(discount, subtotal)
        applied_coupon = coupon
        
    total_amount = subtotal - discount
    
    order_number = f"CYK-{datetime.now().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"
    
    new_order = models.Order(
        user_id=current_user.user_id,
        order_number=order_number,
        total_amount=total_amount,
        currency="TRY",
        payment_status="pending",
        payment_method="iyzico",
        billing_address=order_data.billing_address
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    
    for item in order_items_to_create:
        oi = models.OrderItem(
            order_id=new_order.order_id,
            product_id=item["product_id"],
            product_title=item["product_title"],
            product_price=item["product_price"],
            quantity=item["quantity"],
            subtotal=item["subtotal"]
        )
        db.add(oi)
        
    if applied_coupon:
        applied_coupon.usage_count += 1
        
    db.commit()
    db.refresh(new_order)
    
    db.query(models.ShoppingCart).filter(models.ShoppingCart.user_id == current_user.user_id).delete()
    db.commit()
    
    
    return new_order

@router.post("/payment-callback/{order_id}")
def payment_callback(
    order_id: int,
    status_payload: dict,
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(models.Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sipariş bulunamadı.")
        
    if order.payment_status == "completed":
        return {"status": "already_completed", "message": "Bu sipariş zaten tamamlanmış."}
        
    payment_success = status_payload.get("status") == "success"
    
    if payment_success:
        order.payment_status = "completed"
        order.payment_transaction_id = status_payload.get("transaction_id", f"MOCK-TX-{uuid.uuid4().hex[:10].upper()}")
        order.updated_at = datetime.utcnow()
        
        for item in order.items:
            existing_purchase = db.query(models.UserPurchase).filter(
                models.UserPurchase.user_id == order.user_id,
                models.UserPurchase.product_id == item.product_id
            ).first()
            
            if existing_purchase:
                existing_purchase.is_active = True
                existing_purchase.purchase_date = datetime.utcnow()
            else:
                purchase = models.UserPurchase(
                    user_id=order.user_id,
                    product_id=item.product_id,
                    order_id=order.order_id,
                    is_active=True
                )
                db.add(purchase)
                
            product = db.query(models.Product).filter(models.Product.product_id == item.product_id).first()
            if product:
                product.sales_count += 1
                
        user = db.query(models.User).filter(models.User.user_id == order.user_id).first()
        if user:
            email_body = f"Merhaba {user.first_name},\n\n"
            email_body += f"Siparişiniz başarıyla onaylandı! Sipariş numaranız: {order.order_number}\n"
            email_body += f"Toplam Ödenen: ₺{order.total_amount}\n\n"
            email_body += "Satın aldığınız eğitim ve içeriklere 'Kütüphanem' sayfasından hemen erişebilirsiniz.\n\n"
            email_body += "Sevgiler,\nÇiçek Yaşam Koçu Ekibi"
            
            mail_entry = models.EmailQueue(
                to_email=user.email,
                to_name=f"{user.first_name} {user.last_name}",
                subject=f"Sipariş Onayı - {order.order_number} 🌸",
                body=email_body,
                template="order_confirmation",
                status="pending"
            )
            db.add(mail_entry)
            
            notification = models.Notification(
                user_id=order.user_id,
                type="success",
                title="Siparişiniz Tamamlandı! 🌸",
                message=f"Siparişiniz onaylandı. {order.order_number} numaralı siparişin içeriğine kütüphanenizden erişebilirsiniz.",
                action_url="/dashboard",
                icon="shopping-bag"
            )
            db.add(notification)
            
        db.commit()
        return {"status": "success", "message": "Ödeme başarıyla kaydedildi, içerik erişimi tanımlandı."}
    else:
        order.payment_status = "failed"
        db.commit()
        return {"status": "failed", "message": "Ödeme başarısız."}

@router.get("/my-purchases", response_model=List[schemas.ProductResponse])
def get_my_purchases(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    purchases = db.query(models.UserPurchase).filter(
        models.UserPurchase.user_id == current_user.user_id,
        models.UserPurchase.is_active == True
    ).all()
    
    return [p.product for p in purchases]

@router.get("/my-orders", response_model=List[schemas.OrderResponse])
def get_my_orders(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Order).filter(
        models.Order.user_id == current_user.user_id
    ).order_by(models.Order.created_at.desc()).all()
