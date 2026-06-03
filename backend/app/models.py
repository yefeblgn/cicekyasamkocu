import datetime
from sqlalchemy import (
    Column, Integer, String, Text, DECIMAL, Enum, 
    ForeignKey, DateTime, Boolean, JSON, Table, BigInteger
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

product_category_relations = Table(
    "product_category_relations",
    Base.metadata,
    Column("product_id", Integer, ForeignKey("products.product_id", ondelete="CASCADE"), primary_key=True),
    Column("category_id", Integer, ForeignKey("product_categories.category_id", ondelete="CASCADE"), primary_key=True)
)

class User(Base):
    __tablename__ = "users"
    
    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(191), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum("user", "admin"), default="user")
    is_active = Column(Boolean, default=True)
    avatar_url = Column(String(500), nullable=True)
    phone = Column(String(20), nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    orders = relationship("Order", back_populates="user", cascade="all, delete-orphan")
    purchases = relationship("UserPurchase", back_populates="user", cascade="all, delete-orphan")
    reviews = relationship("Review", back_populates="user", cascade="all, delete-orphan")
    notifications = relationship("Notification", back_populates="user", cascade="all, delete-orphan")

class Product(Base):
    __tablename__ = "products"
    
    product_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    long_description = Column(Text, nullable=True)
    type = Column(Enum("video", "ebook", "bundle"), default="video")
    price = Column(DECIMAL(10, 2), default=0.00)
    cover_image_url = Column(String(500), nullable=True)
    preview_video_url = Column(String(500), nullable=True)
    is_demo = Column(Boolean, default=False)
    is_published = Column(Boolean, default=False)
    views_count = Column(Integer, default=0)
    sales_count = Column(Integer, default=0)
    duration_minutes = Column(Integer, default=0)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    files = relationship("ProductFile", back_populates="product", cascade="all, delete-orphan", order_by="ProductFile.sort_order")
    reviews = relationship("Review", back_populates="product", cascade="all, delete-orphan")
    categories = relationship("ProductCategory", secondary=product_category_relations, back_populates="products")

class ProductFile(Base):
    __tablename__ = "product_files"
    
    file_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    file_title = Column(String(255), nullable=False)
    file_description = Column(Text, nullable=True)
    file_url = Column(String(500), nullable=False)
    file_type = Column(Enum("video", "pdf", "audio", "document"), default="video")
    duration_seconds = Column(Integer, default=0)
    file_size_mb = Column(DECIMAL(8, 2), default=0.00)
    sort_order = Column(Integer, default=0)
    is_free_preview = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

    product = relationship("Product", back_populates="files")

class Order(Base):
    __tablename__ = "orders"
    
    order_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    order_number = Column(String(50), unique=True, index=True, nullable=False)
    total_amount = Column(DECIMAL(10, 2), nullable=False)
    currency = Column(String(3), default="TRY")
    payment_status = Column(Enum("pending", "completed", "failed", "refunded"), default="pending")
    payment_method = Column(String(50), default="iyzico")
    payment_transaction_id = Column(String(255), nullable=True)
    billing_address = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")

class OrderItem(Base):
    __tablename__ = "order_items"
    
    order_item_id = Column(Integer, primary_key=True, autoincrement=True)
    order_id = Column(Integer, ForeignKey("orders.order_id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    product_title = Column(String(255), nullable=False)
    product_price = Column(DECIMAL(10, 2), nullable=False)
    quantity = Column(Integer, default=1)
    subtotal = Column(DECIMAL(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product")

class UserPurchase(Base):
    __tablename__ = "user_purchases"
    
    purchase_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    order_id = Column(Integer, ForeignKey("orders.order_id", ondelete="SET NULL"), nullable=True)
    purchase_date = Column(DateTime, server_default=func.now())
    expires_at = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="purchases")
    product = relationship("Product")

class SiteContent(Base):
    __tablename__ = "site_content"

    content_id = Column(Integer, primary_key=True, autoincrement=True)
    content_key = Column(String(100), unique=True, index=True, nullable=False)
    content_value = Column(Text, nullable=True)
    content_type = Column(String(50), default="text")
    category = Column(String(50), default="general", index=True)
    description = Column(String(255), nullable=True)
    sort_order = Column(Integer, default=0)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class SiteSection(Base):
    """Drag/drop sortable sections of the landing page (hero, certificates, courses, ebooks, etc.)"""
    __tablename__ = "site_sections"

    section_id = Column(Integer, primary_key=True, autoincrement=True)
    section_key = Column(String(80), unique=True, index=True, nullable=False)
    title = Column(String(200), nullable=False)
    icon = Column(String(50), nullable=True)
    is_enabled = Column(Boolean, default=True)
    sort_order = Column(Integer, default=0)
    description = Column(String(255), nullable=True)
    config = Column(JSON, nullable=True)
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Review(Base):
    __tablename__ = "reviews"
    
    review_id = Column(Integer, primary_key=True, autoincrement=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    rating = Column(Integer, nullable=False)
    comment = Column(Text, nullable=True)
    is_approved = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())

    product = relationship("Product", back_populates="reviews")
    user = relationship("User", back_populates="reviews")

class ChatbotConversation(Base):
    __tablename__ = "chatbot_conversations"
    
    conversation_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    session_id = Column(String(64), nullable=False, index=True)
    user_message = Column(Text, nullable=False)
    bot_response = Column(Text, nullable=False)
    intent = Column(String(50), nullable=True)
    confidence_score = Column(DECIMAL(3, 2), nullable=True)
    user_ip = Column(String(45), nullable=True)
    user_agent = Column(String(255), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class ShoppingCart(Base):
    __tablename__ = "shopping_cart"
    
    cart_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=True)
    session_id = Column(String(64), nullable=False, index=True)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, default=1)
    price_at_add = Column(DECIMAL(10, 2), nullable=False)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())

class Wishlist(Base):
    __tablename__ = "wishlist"
    
    wishlist_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.product_id", ondelete="CASCADE"), nullable=False)
    added_at = Column(DateTime, server_default=func.now())

class Notification(Base):
    __tablename__ = "notifications"
    
    notification_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    type = Column(Enum("info", "success", "warning", "error", "order", "product"), default="info")
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    action_url = Column(String(500), nullable=True)
    icon = Column(String(50), nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
    read_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="notifications")

class EmailQueue(Base):
    __tablename__ = "email_queue"
    
    email_id = Column(Integer, primary_key=True, autoincrement=True)
    to_email = Column(String(191), nullable=False, index=True)
    to_name = Column(String(255), nullable=True)
    subject = Column(String(255), nullable=False)
    body = Column(Text, nullable=False)
    template = Column(String(100), nullable=True)
    template_data = Column(JSON, nullable=True)
    status = Column(Enum("pending", "sent", "failed"), default="pending")
    attempts = Column(Integer, default=0)
    last_attempt = Column(DateTime, nullable=True)
    sent_at = Column(DateTime, nullable=True)
    error_message = Column(Text, nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class SearchLog(Base):
    __tablename__ = "search_logs"
    
    search_id = Column(BigInteger, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="SET NULL"), nullable=True)
    search_query = Column(String(500), nullable=False)
    results_count = Column(Integer, default=0)
    filters_applied = Column(JSON, nullable=True)
    clicked_product_id = Column(Integer, ForeignKey("products.product_id", ondelete="SET NULL"), nullable=True)
    user_ip = Column(String(45), nullable=True)
    created_at = Column(DateTime, server_default=func.now())

class Coupon(Base):
    __tablename__ = "coupons"
    
    coupon_id = Column(Integer, primary_key=True, autoincrement=True)
    code = Column(String(50), unique=True, index=True, nullable=False)
    description = Column(String(255), nullable=True)
    discount_type = Column(Enum("percentage", "fixed"), default="percentage")
    discount_value = Column(DECIMAL(10, 2), nullable=False)
    min_purchase = Column(DECIMAL(10, 2), default=0.00)
    usage_limit = Column(Integer, nullable=True)
    usage_count = Column(Integer, default=0)
    valid_from = Column(DateTime, server_default=func.now())
    valid_until = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

class ProductCategory(Base):
    __tablename__ = "product_categories"
    
    category_id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String(50), nullable=True)
    parent_id = Column(Integer, ForeignKey("product_categories.category_id", ondelete="SET NULL"), nullable=True)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())

    products = relationship("Product", secondary=product_category_relations, back_populates="categories")

class Certificate(Base):
    __tablename__ = "certificates"

    certificate_id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    institute = Column(String(255), nullable=True)
    image_url = Column(String(500), nullable=False)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class AudioGuide(Base):
    __tablename__ = "audio_guides"

    audio_id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(255), nullable=False)
    duration_label = Column(String(20), nullable=True)
    description = Column(Text, nullable=True)
    audio_url = Column(String(500), nullable=True)
    cover_image_url = Column(String(500), nullable=True)
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())


class PasswordReset(Base):
    __tablename__ = "password_resets"
    
    reset_id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id", ondelete="CASCADE"), nullable=False)
    token = Column(String(64), unique=True, index=True, nullable=False)
    expires_at = Column(DateTime, nullable=False)
    used = Column(Boolean, default=False)
    created_at = Column(DateTime, server_default=func.now())
