from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Any
from decimal import Decimal
from datetime import datetime

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None

class UserBase(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    avatar_url: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    user_id: int
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class CategoryBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None
    icon: Optional[str] = None
    parent_id: Optional[int] = None
    sort_order: int = 0
    is_active: bool = True

class CategoryResponse(CategoryBase):
    category_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class ProductFileBase(BaseModel):
    file_title: str
    file_description: Optional[str] = None
    file_url: str
    file_type: str = "video"
    duration_seconds: int = 0
    file_size_mb: Decimal = Decimal("0.00")
    sort_order: int = 0
    is_free_preview: bool = False

class ProductFileResponse(ProductFileBase):
    file_id: int
    product_id: int

    class Config:
        from_attributes = True

class FileSortItem(BaseModel):
    file_id: int
    sort_order: int


class ProductBase(BaseModel):
    title: str
    slug: str
    description: Optional[str] = None
    long_description: Optional[str] = None
    type: str = "video"
    price: Decimal = Decimal("0.00")
    cover_image_url: Optional[str] = None
    preview_video_url: Optional[str] = None
    is_demo: bool = False
    is_published: bool = False
    duration_minutes: int = 0

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    long_description: Optional[str] = None
    type: Optional[str] = None
    price: Optional[Decimal] = None
    cover_image_url: Optional[str] = None
    preview_video_url: Optional[str] = None
    is_demo: Optional[bool] = None
    is_published: Optional[bool] = None
    duration_minutes: Optional[int] = None

class ProductResponse(ProductBase):
    product_id: int
    views_count: int
    sales_count: int
    created_at: datetime
    updated_at: datetime
    categories: List[CategoryResponse] = []

    class Config:
        from_attributes = True

class ProductDetailResponse(ProductResponse):
    files: List[ProductFileResponse] = []

    class Config:
        from_attributes = True

class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class ReviewResponse(BaseModel):
    review_id: int
    product_id: int
    user: UserResponse
    rating: int
    comment: Optional[str] = None
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True

class CartItemAdd(BaseModel):
    product_id: int
    quantity: int = 1

class CartItemResponse(BaseModel):
    cart_id: int
    product_id: int
    product_title: str
    product_slug: str
    cover_image_url: Optional[str]
    price: Decimal
    quantity: int
    subtotal: Decimal

    class Config:
        from_attributes = True

class WishlistResponse(BaseModel):
    wishlist_id: int
    product: ProductResponse

    class Config:
        from_attributes = True

class CouponValidate(BaseModel):
    code: str
    cart_total: Decimal

class CouponResponse(BaseModel):
    coupon_id: int
    code: str
    description: Optional[str] = None
    discount_type: str
    discount_value: Decimal
    min_purchase: Decimal
    is_active: bool
    valid_until: Optional[datetime] = None

    class Config:
        from_attributes = True

class OrderItemResponse(BaseModel):
    order_item_id: int
    product_id: int
    product_title: str
    product_price: Decimal
    quantity: int
    subtotal: Decimal

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    billing_address: str
    coupon_code: Optional[str] = None

class OrderResponse(BaseModel):
    order_id: int
    order_number: str
    total_amount: Decimal
    currency: str
    payment_status: str
    payment_method: str
    created_at: datetime
    items: List[OrderItemResponse] = []

    class Config:
        from_attributes = True

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatbotRequest(BaseModel):
    message: str
    context: Optional[dict] = None
    history: Optional[List[ChatMessage]] = None

class ChatbotResponse(BaseModel):
    success: bool
    response: str
    timestamp: int
    error: Optional[str] = None

class NotificationResponse(BaseModel):
    notification_id: int
    type: str
    title: str
    message: str
    action_url: Optional[str] = None
    icon: Optional[str] = None
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class SiteContentResponse(BaseModel):
    content_id: int
    content_key: str
    content_value: Optional[str] = None
    content_type: str
    category: Optional[str] = "general"
    description: Optional[str] = None
    sort_order: int = 0

    class Config:
        from_attributes = True

class SiteContentUpdate(BaseModel):
    content_value: Optional[str] = None

class SiteContentBulkUpdate(BaseModel):
    items: List[dict]

class SiteContentCreate(BaseModel):
    content_key: str
    content_value: Optional[str] = None
    content_type: str = "text"
    category: str = "general"
    description: Optional[str] = None
    sort_order: int = 0


class SiteSectionBase(BaseModel):
    section_key: str
    title: str
    icon: Optional[str] = None
    is_enabled: bool = True
    sort_order: int = 0
    description: Optional[str] = None
    config: Optional[Any] = None

class SiteSectionCreate(SiteSectionBase):
    pass

class SiteSectionUpdate(BaseModel):
    title: Optional[str] = None
    icon: Optional[str] = None
    is_enabled: Optional[bool] = None
    sort_order: Optional[int] = None
    description: Optional[str] = None
    config: Optional[Any] = None

class SiteSectionResponse(SiteSectionBase):
    section_id: int

    class Config:
        from_attributes = True

class SectionSortItem(BaseModel):
    section_id: int
    sort_order: int

class MediaSortItem(BaseModel):
    id: int
    sort_order: int

class CertificateCreate(BaseModel):
    title: str
    institute: Optional[str] = None
    image_url: str
    sort_order: int = 0
    is_active: bool = True

class CertificateUpdate(BaseModel):
    title: Optional[str] = None
    institute: Optional[str] = None
    image_url: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None

class CertificateResponse(BaseModel):
    certificate_id: int
    title: str
    institute: Optional[str] = None
    image_url: str
    sort_order: int
    is_active: bool

    class Config:
        from_attributes = True

class AudioGuideCreate(BaseModel):
    title: str
    duration_label: Optional[str] = None
    description: Optional[str] = None
    audio_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True

class AudioGuideUpdate(BaseModel):
    title: Optional[str] = None
    duration_label: Optional[str] = None
    description: Optional[str] = None
    audio_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None

class AudioGuideResponse(BaseModel):
    audio_id: int
    title: str
    duration_label: Optional[str] = None
    description: Optional[str] = None
    audio_url: Optional[str] = None
    cover_image_url: Optional[str] = None
    sort_order: int
    is_active: bool

    class Config:
        from_attributes = True
