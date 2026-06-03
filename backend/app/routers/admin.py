import os
import shutil
import uuid
from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime, timedelta
from decimal import Decimal

from ..database import get_db
from .. import models, schemas, auth
from ..config import settings

router = APIRouter(prefix="/api/admin", tags=["Admin panel Operations"])

@router.post("/upload")
def upload_file(
    file: UploadFile = File(...),
    current_admin: models.User = Depends(auth.get_current_admin)
):
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    
    file_ext = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4().hex}{file_ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Dosya kaydedilemedi: {str(e)}")
        
    return {"url": f"/uploads/{unique_filename}"}

@router.get("/dashboard-stats")
def get_dashboard_stats(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    total_rev = db.query(func.sum(models.Order.total_amount)).filter(
        models.Order.payment_status == "completed"
    ).scalar() or Decimal("0.00")
    
    user_count = db.query(func.count(models.User.user_id)).filter(
        models.User.is_active == True
    ).scalar() or 0
    
    completed_orders = db.query(func.count(models.Order.order_id)).filter(
        models.Order.payment_status == "completed"
    ).scalar() or 0
    
    products_count = db.query(func.count(models.Product.product_id)).filter(
        models.Product.is_published == True
    ).scalar() or 0
    
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    sales_data_db = db.query(
        func.date(models.Order.created_at).label("date"),
        func.sum(models.Order.total_amount).label("revenue")
    ).filter(
        models.Order.payment_status == "completed",
        models.Order.created_at >= thirty_days_ago
    ).group_by(
        func.date(models.Order.created_at)
    ).order_by(
        "date"
    ).all()
    
    sales_chart = [{"date": str(row.date), "revenue": float(row.revenue)} for row in sales_data_db]
    
    top_products_db = db.query(
        models.OrderItem.product_title,
        func.count(models.OrderItem.order_item_id).label("sales_count")
    ).join(
        models.Order
    ).filter(
        models.Order.payment_status == "completed"
    ).group_by(
        models.OrderItem.product_id, models.OrderItem.product_title
    ).order_by(
        func.count(models.OrderItem.order_item_id).desc()
    ).limit(5).all()
    
    top_products = [{"title": row.product_title, "sales": row.sales_count} for row in top_products_db]
    
    status_dist_db = db.query(
        models.Order.payment_status,
        func.count(models.Order.order_id).label("count")
    ).group_by(
        models.Order.payment_status
    ).all()
    
    order_status_distribution = [{"status": row.payment_status, "count": row.count} for row in status_dist_db]
    
    return {
        "summary": {
            "total_revenue": float(total_rev),
            "active_users": user_count,
            "completed_orders": completed_orders,
            "published_products": products_count
        },
        "sales_chart": sales_chart,
        "top_products": top_products,
        "order_status_distribution": order_status_distribution
    }

@router.get("/content", response_model=List[schemas.SiteContentResponse])
def get_all_content(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.SiteContent).order_by(
        models.SiteContent.category, models.SiteContent.sort_order
    ).all()


@router.get("/content/public")
def get_public_content(db: Session = Depends(get_db)):
    items = db.query(models.SiteContent).all()
    sections = db.query(models.SiteSection).order_by(models.SiteSection.sort_order).all()
    return {
        "content": {c.content_key: c.content_value for c in items},
        "content_meta": {c.content_key: {"type": c.content_type, "category": c.category} for c in items},
        "sections": [
            {
                "section_key": s.section_key,
                "title": s.title,
                "icon": s.icon,
                "is_enabled": s.is_enabled,
                "sort_order": s.sort_order,
                "config": s.config
            } for s in sections
        ]
    }


@router.put("/content/{content_key}", response_model=schemas.SiteContentResponse)
def update_site_content(
    content_key: str,
    payload: schemas.SiteContentUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    content = db.query(models.SiteContent).filter(models.SiteContent.content_key == content_key).first()
    if not content:
        raise HTTPException(status_code=404, detail="İçerik anahtarı bulunamadı.")

    content.content_value = payload.content_value
    db.commit()
    db.refresh(content)
    return content


@router.post("/content", response_model=schemas.SiteContentResponse)
def create_site_content(
    payload: schemas.SiteContentCreate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(models.SiteContent).filter(
        models.SiteContent.content_key == payload.content_key
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu anahtar zaten kullanılıyor.")
    new_item = models.SiteContent(**payload.dict())
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    return new_item


@router.delete("/content/{content_key}")
def delete_site_content(
    content_key: str,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    content = db.query(models.SiteContent).filter(models.SiteContent.content_key == content_key).first()
    if not content:
        raise HTTPException(status_code=404, detail="İçerik anahtarı bulunamadı.")
    db.delete(content)
    db.commit()
    return {"status": "success"}


@router.post("/content/bulk")
def bulk_update_site_content(
    payload: schemas.SiteContentBulkUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    updated_count = 0
    for item in payload.items:
        key = item.get("content_key")
        val = item.get("content_value")
        if not key:
            continue
        row = db.query(models.SiteContent).filter(models.SiteContent.content_key == key).first()
        if row:
            row.content_value = val
            updated_count += 1
    db.commit()
    return {"status": "success", "updated": updated_count}


@router.get("/sections", response_model=List[schemas.SiteSectionResponse])
def list_sections(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.SiteSection).order_by(models.SiteSection.sort_order).all()


@router.post("/sections", response_model=schemas.SiteSectionResponse)
def create_section(
    payload: schemas.SiteSectionCreate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(models.SiteSection).filter(
        models.SiteSection.section_key == payload.section_key
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu bölüm anahtarı zaten mevcut.")
    new_section = models.SiteSection(**payload.dict())
    db.add(new_section)
    db.commit()
    db.refresh(new_section)
    return new_section


@router.put("/sections/{section_id}", response_model=schemas.SiteSectionResponse)
def update_section(
    section_id: int,
    payload: schemas.SiteSectionUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    section = db.query(models.SiteSection).filter(models.SiteSection.section_id == section_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Bölüm bulunamadı.")
    for key, val in payload.dict(exclude_unset=True).items():
        setattr(section, key, val)
    db.commit()
    db.refresh(section)
    return section


@router.delete("/sections/{section_id}")
def delete_section(
    section_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    section = db.query(models.SiteSection).filter(models.SiteSection.section_id == section_id).first()
    if not section:
        raise HTTPException(status_code=404, detail="Bölüm bulunamadı.")
    db.delete(section)
    db.commit()
    return {"status": "success"}


@router.put("/sections/sort/bulk")
def sort_sections(
    payload: List[schemas.SectionSortItem],
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    for item in payload:
        db.query(models.SiteSection).filter(
            models.SiteSection.section_id == item.section_id
        ).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "success"}

@router.get("/certificates/public", response_model=List[schemas.CertificateResponse])
def get_public_certificates(db: Session = Depends(get_db)):
    return db.query(models.Certificate).filter(
        models.Certificate.is_active == True
    ).order_by(models.Certificate.sort_order).all()


@router.get("/certificates", response_model=List[schemas.CertificateResponse])
def get_certificates(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.Certificate).order_by(models.Certificate.sort_order).all()


@router.post("/certificates", response_model=schemas.CertificateResponse)
def create_certificate(
    payload: schemas.CertificateCreate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    cert = models.Certificate(**payload.dict())
    db.add(cert)
    db.commit()
    db.refresh(cert)
    return cert


@router.put("/certificates/sort/bulk")
def sort_certificates(
    payload: List[schemas.MediaSortItem],
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    for item in payload:
        db.query(models.Certificate).filter(
            models.Certificate.certificate_id == item.id
        ).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "success"}


@router.put("/certificates/{cert_id}", response_model=schemas.CertificateResponse)
def update_certificate(
    cert_id: int,
    payload: schemas.CertificateUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    cert = db.query(models.Certificate).filter(models.Certificate.certificate_id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Sertifika bulunamadı.")
    for key, val in payload.dict(exclude_unset=True).items():
        setattr(cert, key, val)
    db.commit()
    db.refresh(cert)
    return cert


@router.delete("/certificates/{cert_id}")
def delete_certificate(
    cert_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    cert = db.query(models.Certificate).filter(models.Certificate.certificate_id == cert_id).first()
    if not cert:
        raise HTTPException(status_code=404, detail="Sertifika bulunamadı.")
    db.delete(cert)
    db.commit()
    return {"status": "success"}


@router.get("/audio-guides/public", response_model=List[schemas.AudioGuideResponse])
def get_public_audio_guides(db: Session = Depends(get_db)):
    return db.query(models.AudioGuide).filter(
        models.AudioGuide.is_active == True
    ).order_by(models.AudioGuide.sort_order).all()


@router.get("/audio-guides", response_model=List[schemas.AudioGuideResponse])
def get_audio_guides(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.AudioGuide).order_by(models.AudioGuide.sort_order).all()


@router.post("/audio-guides", response_model=schemas.AudioGuideResponse)
def create_audio_guide(
    payload: schemas.AudioGuideCreate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    guide = models.AudioGuide(**payload.dict())
    db.add(guide)
    db.commit()
    db.refresh(guide)
    return guide


@router.put("/audio-guides/sort/bulk")
def sort_audio_guides(
    payload: List[schemas.MediaSortItem],
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    for item in payload:
        db.query(models.AudioGuide).filter(
            models.AudioGuide.audio_id == item.id
        ).update({"sort_order": item.sort_order})
    db.commit()
    return {"status": "success"}


@router.put("/audio-guides/{audio_id}", response_model=schemas.AudioGuideResponse)
def update_audio_guide(
    audio_id: int,
    payload: schemas.AudioGuideUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    guide = db.query(models.AudioGuide).filter(models.AudioGuide.audio_id == audio_id).first()
    if not guide:
        raise HTTPException(status_code=404, detail="Ses rehberi bulunamadı.")
    for key, val in payload.dict(exclude_unset=True).items():
        setattr(guide, key, val)
    db.commit()
    db.refresh(guide)
    return guide


@router.delete("/audio-guides/{audio_id}")
def delete_audio_guide(
    audio_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    guide = db.query(models.AudioGuide).filter(models.AudioGuide.audio_id == audio_id).first()
    if not guide:
        raise HTTPException(status_code=404, detail="Ses rehberi bulunamadı.")
    db.delete(guide)
    db.commit()
    return {"status": "success"}


@router.post("/products", response_model=schemas.ProductResponse)
def create_product(
    product_data: schemas.ProductCreate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(models.Product).filter(models.Product.slug == product_data.slug).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu slug ile bir ürün zaten mevcut.")
        
    new_product = models.Product(**product_data.dict())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product

@router.put("/products/{product_id}", response_model=schemas.ProductResponse)
def update_product(
    product_id: int,
    product_data: schemas.ProductUpdate,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    for key, val in product_data.dict(exclude_unset=True).items():
        setattr(product, key, val)
        
    db.commit()
    db.refresh(product)
    return product

@router.delete("/products/{product_id}")
def delete_product(
    product_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    db.delete(product)
    db.commit()
    return {"status": "success", "message": "Ürün silindi."}

@router.post("/products/{product_id}/files", response_model=schemas.ProductFileResponse)
def add_product_file(
    product_id: int,
    file_data: schemas.ProductFileBase,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    new_file = models.ProductFile(product_id=product_id, **file_data.dict())
    db.add(new_file)
    db.commit()
    db.refresh(new_file)
    return new_file

@router.put("/products/files/{file_id}", response_model=schemas.ProductFileResponse)
def update_product_file(
    file_id: int,
    file_data: schemas.ProductFileBase,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    f = db.query(models.ProductFile).filter(models.ProductFile.file_id == file_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
        
    for key, val in file_data.dict().items():
        setattr(f, key, val)
        
    db.commit()
    db.refresh(f)
    return f

@router.delete("/products/files/{file_id}")
def delete_product_file(
    file_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    f = db.query(models.ProductFile).filter(models.ProductFile.file_id == file_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Dosya bulunamadı.")
        
    db.delete(f)
    db.commit()
    return {"status": "success", "message": "Dosya silindi."}

@router.put("/products/{product_id}/files/sort")
def sort_product_files(
    product_id: int,
    sort_data: List[schemas.FileSortItem],
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.product_id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Ürün bulunamadı.")
        
    for item in sort_data:
        db.query(models.ProductFile).filter(
            models.ProductFile.product_id == product_id,
            models.ProductFile.file_id == item.file_id
        ).update({"sort_order": item.sort_order})
        
    db.commit()
    return {"status": "success", "message": "Sıralama güncellendi."}

@router.post("/categories", response_model=schemas.CategoryResponse)
def create_category(
    category_data: schemas.CategoryBase,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    new_cat = models.ProductCategory(**category_data.dict())
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat

@router.put("/categories/{category_id}", response_model=schemas.CategoryResponse)
def update_category(
    category_id: int,
    category_data: schemas.CategoryBase,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    cat = db.query(models.ProductCategory).filter(models.ProductCategory.category_id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Kategori bulunamadı.")
        
    for key, val in category_data.dict().items():
        setattr(cat, key, val)
        
    db.commit()
    db.refresh(cat)
    return cat

@router.delete("/categories/{category_id}")
def delete_category(
    category_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    cat = db.query(models.ProductCategory).filter(models.ProductCategory.category_id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Kategori bulunamadı.")
        
    db.delete(cat)
    db.commit()
    return {"status": "success", "message": "Kategori silindi."}

@router.get("/coupons", response_model=List[schemas.CouponResponse])
def list_coupons(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.Coupon).order_by(models.Coupon.created_at.desc()).all()

@router.post("/coupons", response_model=schemas.CouponResponse)
def create_coupon(
    coupon_data: schemas.CouponResponse,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    existing = db.query(models.Coupon).filter(models.Coupon.code == coupon_data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Bu kodlu bir kupon zaten var.")
        
    new_coupon = models.Coupon(
        code=coupon_data.code,
        description=coupon_data.description,
        discount_type=coupon_data.discount_type,
        discount_value=coupon_data.discount_value,
        min_purchase=coupon_data.min_purchase,
        usage_limit=coupon_data.usage_limit,
        is_active=coupon_data.is_active,
        valid_until=coupon_data.valid_until
    )
    db.add(new_coupon)
    db.commit()
    db.refresh(new_coupon)
    return new_coupon

@router.delete("/coupons/{coupon_id}")
def delete_coupon(
    coupon_id: int,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    coupon = db.query(models.Coupon).filter(models.Coupon.coupon_id == coupon_id).first()
    if not coupon:
        raise HTTPException(status_code=404, detail="Kupon bulunamadı.")
        
    db.delete(coupon)
    db.commit()
    return {"status": "success", "message": "Kupon silindi."}

@router.get("/orders", response_model=List[schemas.OrderResponse])
def get_all_orders(
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()

@router.put("/orders/{order_id}", response_model=schemas.OrderResponse)
def update_order_status(
    order_id: int,
    status_payload: dict,
    current_admin: models.User = Depends(auth.get_current_admin),
    db: Session = Depends(get_db)
):
    order = db.query(models.Order).filter(models.Order.order_id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Sipariş bulunamadı.")
        
    new_status = status_payload.get("payment_status")
    if new_status not in ["pending", "completed", "failed", "refunded"]:
        raise HTTPException(status_code=400, detail="Geçersiz durum değeri.")
        
    order.payment_status = new_status
    db.commit()
    db.refresh(order)
    return order
