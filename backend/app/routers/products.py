from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal
import json

from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(prefix="/api/products", tags=["Products"])

@router.get("", response_model=List[schemas.ProductResponse])
def get_products(
    request: Request,
    q: Optional[str] = None,
    category: Optional[str] = None,
    type: Optional[str] = None,
    min_price: Optional[Decimal] = None,
    max_price: Optional[Decimal] = None,
    sort: str = "latest",
    page: int = 1,
    limit: int = 12,
    db: Session = Depends(get_db)
):
    query = db.query(models.Product).filter(models.Product.is_published == True)
    
    if q:
        query = query.filter(
            (models.Product.title.like(f"%{q}%")) | 
            (models.Product.description.like(f"%{q}%"))
        )
        
    if category:
        query = query.join(models.Product.categories).filter(
            models.ProductCategory.slug == category
        )
        
    if type:
        query = query.filter(models.Product.type == type)
        
    if min_price is not None:
        query = query.filter(models.Product.price >= min_price)
    if max_price is not None:
        query = query.filter(models.Product.price <= max_price)
        
    if sort == "latest":
        query = query.order_by(models.Product.created_at.desc())
    elif sort == "price_asc":
        query = query.order_by(models.Product.price.asc())
    elif sort == "price_desc":
        query = query.order_by(models.Product.price.desc())
    elif sort == "duration":
        query = query.order_by(models.Product.duration_minutes.desc())
    elif sort == "sales":
        query = query.order_by(models.Product.sales_count.desc())
        
    results_count = query.count()
    
    offset = (page - 1) * limit
    products = query.offset(offset).limit(limit).all()
    
    if q:
        try:
            user_id = None
            auth_header = request.headers.get("Authorization")
            if auth_header and auth_header.startswith("Bearer "):
                token = auth_header.split(" ")[1]
                from jose import jwt
                from ..config import settings
                payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
                user_id = payload.get("user_id")
        except Exception:
            pass
            
        filters_applied = {
            "category": category,
            "type": type,
            "min_price": float(min_price) if min_price else None,
            "max_price": float(max_price) if max_price else None,
            "sort": sort
        }
        
        search_log = models.SearchLog(
            user_id=user_id,
            search_query=q,
            results_count=results_count,
            filters_applied=filters_applied,
            user_ip=request.client.host if request.client else None
        )
        db.add(search_log)
        db.commit()
        
    return products

@router.get("/categories", response_model=List[schemas.CategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.ProductCategory).filter(
        models.ProductCategory.is_active == True
    ).order_by(models.ProductCategory.sort_order.asc()).all()

@router.get("/{slug}", response_model=schemas.ProductDetailResponse)
def get_product(
    slug: str,
    request: Request,
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(
        models.Product.slug == slug,
        models.Product.is_published == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ürün bulunamadı."
        )
        
    product.views_count += 1
    db.commit()
    db.refresh(product)
    
    has_access = False
    
    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.startswith("Bearer "):
        try:
            token = auth_header.split(" ")[1]
            from jose import jwt
            from ..config import settings
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
            user_id = payload.get("user_id")
            role = payload.get("role")
            
            if role == "admin":
                has_access = True
            elif user_id:
                purchase = db.query(models.UserPurchase).filter(
                    models.UserPurchase.user_id == user_id,
                    models.UserPurchase.product_id == product.product_id,
                    models.UserPurchase.is_active == True
                ).first()
                if purchase:
                    has_access = True
        except Exception:
            pass
            
    files_response = []
    for f in product.files:
        file_data = {
            "file_id": f.file_id,
            "product_id": f.product_id,
            "file_title": f.file_title,
            "file_description": f.file_description,
            "file_url": f.file_url if (has_access or f.is_free_preview or product.price == 0.0) else "#LOCKED",
            "file_type": f.file_type,
            "duration_seconds": f.duration_seconds,
            "file_size_mb": f.file_size_mb,
            "sort_order": f.sort_order,
            "is_free_preview": f.is_free_preview
        }
        files_response.append(file_data)
        
    product_dict = {
        "product_id": product.product_id,
        "title": product.title,
        "slug": product.slug,
        "description": product.description,
        "long_description": product.long_description,
        "type": product.type,
        "price": product.price,
        "cover_image_url": product.cover_image_url,
        "preview_video_url": product.preview_video_url,
        "is_demo": product.is_demo,
        "is_published": product.is_published,
        "duration_minutes": product.duration_minutes,
        "views_count": product.views_count,
        "sales_count": product.sales_count,
        "created_at": product.created_at,
        "updated_at": product.updated_at,
        "categories": product.categories,
        "files": files_response
    }
    
    return product_dict

@router.post("/{product_id}/reviews", response_model=schemas.ReviewResponse)
def add_review(
    product_id: int,
    review_data: schemas.ReviewCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    if product.price > 0:
        purchase = db.query(models.UserPurchase).filter(
            models.UserPurchase.user_id == current_user.user_id,
            models.UserPurchase.product_id == product_id,
            models.UserPurchase.is_active == True
        ).first()
        if not purchase:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Yalnızca satın aldığınız ürünlere yorum yapabilirsiniz."
            )
            
    existing_review = db.query(models.Review).filter(
        models.Review.product_id == product_id,
        models.Review.user_id == current_user.user_id
    ).first()
    if existing_review:
        raise HTTPException(status_code=400, detail="Bu ürünü zaten değerlendirdiniz.")
        
    new_review = models.Review(
        product_id=product_id,
        user_id=current_user.user_id,
        rating=review_data.rating,
        comment=review_data.comment,
        is_approved=False
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    
    return new_review

@router.get("/{product_id}/reviews", response_model=List[schemas.ReviewResponse])
def get_product_reviews(
    product_id: int,
    db: Session = Depends(get_db)
):
    return db.query(models.Review).filter(
        models.Review.product_id == product_id,
        models.Review.is_approved == True
    ).order_by(models.Review.created_at.desc()).all()
