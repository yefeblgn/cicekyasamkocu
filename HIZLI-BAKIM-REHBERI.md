# ⚡ HIZLI BAKIM REHBERİ

## 🚨 ACIL YAPILMASI GEREKENLER

### 1. Database Fix (5 dakika)
```bash
# phpMyAdmin'de çalıştır:
database-fixes.sql
```

**Ne düzeltir:**
- ✅ notifications.type enum'u (order, payment, system, message)
- ✅ orders tablosuna eksik alanlar (status, customer_name, customer_email, transaction_id)
- ✅ order_items.price_at_purchase alanı

---

## 📂 DOSYA YAPISI

```
cicekyasamkocu/
├── index.php                    # Ana router (36 route)
├── composer.json                # PHPMailer dependency
├── database.sql                 # Ana DB şeması (8 tablo)
├── database-updates.sql         # Ek tablolar (11 tablo)
├── database-fixes.sql           # ⚠️ ÇALIŞTIR!
│
├── assets/
│   ├── css/
│   │   ├── style.css           # Ana stil
│   │   ├── admin.css           # Admin paneli
│   │   ├── animations.css
│   │   ├── preload.css
│   │   ├── chatbot.css
│   │   ├── cart.css
│   │   ├── wishlist.css
│   │   ├── search.css          # YENİ
│   │   ├── notifications.css   # YENİ
│   │   └── admin-dashboard.css # YENİ
│   │
│   └── js/
│       ├── main.js
│       ├── admin.js
│       ├── preload.js
│       ├── payment.js
│       ├── chatbot.js
│       ├── cart.js
│       ├── wishlist.js
│       ├── search.js           # YENİ
│       ├── notifications.js    # YENİ
│       └── admin-dashboard.js  # YENİ
│
└── src/
    ├── config.php              # SMTP, Iyzico, Gemini config
    ├── helpers.php
    │
    ├── Controllers/
    │   ├── HomeController.php
    │   ├── AuthController.php  # Password reset eklendi
    │   ├── StoreController.php
    │   ├── AccountController.php
    │   ├── PaymentController.php # Order email eklendi
    │   ├── ChatbotController.php
    │   ├── CartController.php
    │   ├── WishlistController.php
    │   ├── SearchController.php    # YENİ
    │   ├── NotificationController.php # YENİ
    │   └── Admin/
    │       ├── DashboardController.php # 4 grafik API eklendi
    │       ├── ProductController.php
    │       └── OrderController.php
    │
    ├── Models/
    │   ├── User.php
    │   ├── Product.php
    │   └── Order.php
    │
    ├── Services/
    │   └── EmailService.php    # 3 email tipi
    │
    ├── Core/
    │   ├── Auth.php
    │   ├── Controller.php
    │   ├── Database.php
    │   ├── Router.php
    │   └── View.php
    │
    └── Views/
        ├── home.php
        ├── about.php
        ├── store.php
        ├── product_detail.php
        ├── login.php
        ├── register.php
        ├── forgot_password.php
        ├── reset_password.php
        ├── cart.php
        ├── demo_videos.php
        ├── demo_ebooks.php
        ├── account/
        │   ├── my_library.php
        │   ├── my_orders.php
        │   ├── view_product.php
        │   └── wishlist.php
        ├── admin/
        │   └── dashboard.php   # YENİ
        ├── payment/
        │   └── iyzico_form.php
        ├── layouts/
        │   ├── main.php
        │   └── admin.php
        ├── partials/
        │   ├── header.php      # Search + Notification eklendi
        │   ├── footer.php
        │   ├── preloader.php
        │   ├── chatbot.php
        │   └── admin_sidebar.php
        └── errors/
            └── 404.php
```

---

## 🔑 ÖNEMLİ CONFIG AYARLARI

### src/config.php
```php
// SMTP Settings
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_SECURE', 'tls');
define('SMTP_USERNAME', 'no-reply@cicekyasamkocu.com');
define('SMTP_PASSWORD', 'Qazxsw123Efe@');

// Iyzico Settings
define('IYZICO_API_KEY', 'sandbox-xxx');
define('IYZICO_SECRET_KEY', 'sandbox-yyy');
define('IYZICO_BASE_URL', 'https://sandbox-api.iyzipay.com');

// Gemini AI
define('GEMINI_API_KEY', 'your-api-key');
```

---

## 🗄️ DATABASE TABLOLARI (19 Tablo)

### Ana Tablolar (database.sql)
1. users
2. products
3. product_files
4. orders ⚠️
5. order_items ⚠️
6. user_purchases
7. site_content
8. reviews

### Ek Tablolar (database-updates.sql)
9. chatbot_conversations
10. shopping_cart
11. wishlist
12. notifications ⚠️
13. email_queue
14. analytics_events
15. search_logs
16. coupons
17. product_categories
18. product_category_relations
19. password_resets

**⚠️ = Düzeltme gerekli (database-fixes.sql)**

---

## 📍 API ENDPOINTS (36 Route)

### Auth (8)
- GET /login
- GET /register
- GET /logout
- GET /forgot-password
- GET /reset-password
- POST /login-post
- POST /register-post
- POST /forgot-password-post
- POST /reset-password-post

### Cart (6)
- GET /cart
- GET /api/cart
- POST /api/cart/add
- POST /api/cart/remove
- POST /api/cart/update
- POST /api/cart/clear

### Wishlist (7)
- GET /account/wishlist
- GET /api/wishlist
- GET /api/wishlist/check
- POST /api/wishlist/add
- POST /api/wishlist/remove
- POST /api/wishlist/toggle
- POST /api/wishlist/clear

### Search (3)
- GET /api/search
- GET /api/search/popular
- GET /api/search/suggestions

### Notifications (5)
- GET /api/notifications/unread
- GET /api/notifications
- POST /api/notifications/mark-read
- POST /api/notifications/mark-all-read
- POST /api/notifications/delete

### Admin Dashboard (4)
- GET /api/admin/sales-data
- GET /api/admin/top-products
- GET /api/admin/user-stats
- GET /api/admin/order-stats

### Diğer (3)
- POST /api/chatbot
- POST /payment/checkout
- POST /payment/callback

---

## 🎨 FRONTEND BAĞIMLILIKLAR

### CDN'ler
```html
<!-- Chart.js (Admin Dashboard) -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>

<!-- Font Awesome (İkonlar) -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">

<!-- Google Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap">
```

---

## 🔧 BACKEND BAĞIMLILIKLAR

### Composer (vendor/)
```json
{
  "require": {
    "phpmailer/phpmailer": "^6.8",
    "iyzico/iyzipay-php": "^2.0"
  }
}
```

---

## 🧪 TEST KOMUTLARI

### Email Test
```php
// Test welcome email
$emailService = new \App\Services\EmailService();
$emailService->sendWelcomeEmail('test@example.com', 'Test User');

// Test password reset
$emailService->sendPasswordResetEmail('test@example.com', 'Test User', 'test-token-123');

// Test order confirmation
$orderDetails = [
    'order_id' => 1,
    'items' => [
        ['title' => 'Test Product', 'price' => '99.00']
    ],
    'total' => '99.00'
];
$emailService->sendOrderConfirmationEmail('test@example.com', 'Test User', $orderDetails);
```

### Database Test
```sql
-- Test notification insert
INSERT INTO notifications (user_id, type, title, message) 
VALUES (1, 'order', 'Test Notification', 'Bu bir test bildirimidir');

-- Test orders query
SELECT * FROM orders WHERE user_id = 1;

-- Test cart query
SELECT * FROM shopping_cart WHERE session_id = 'test-session';
```

---

## 🚀 DEPLOYMENT CHECKLIST

### 1. Pre-deployment
- [ ] `database-fixes.sql` çalıştırıldı
- [ ] Composer dependencies kuruldu (`composer install`)
- [ ] Config ayarları production'a set edildi
- [ ] Debug mode kapatıldı

### 2. Deployment
- [ ] Dosyalar FTP ile yüklendi
- [ ] .htaccess dosyası kontrol edildi
- [ ] Folder permissions (755 for folders, 644 for files)

### 3. Post-deployment
- [ ] Database bağlantısı test edildi
- [ ] SMTP ayarları test edildi
- [ ] Iyzico sandbox → production değiştirildi
- [ ] SSL sertifikası aktif
- [ ] Error reporting production mode

---

## 💡 HIZLI FİXLER

### Email Gönderilmiyor
```php
// src/config.php kontrol et
define('SMTP_HOST', 'smtp.gmail.com');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', 'email@domain.com');
define('SMTP_PASSWORD', 'app-password'); // Gmail app password!
```

### Database Bağlantı Hatası
```php
// src/config.php
define('DB_HOST', 'localhost');
define('DB_NAME', 'cicekyasamkocu_db');
define('DB_USER', 'root');
define('DB_PASS', '');
```

### Notification Badge Güncellenmiyor
```javascript
// Browser console'da kontrol et:
console.log('Notification manager:', window.notificationManager);

// Polling çalışıyor mu?
// Network tab → XHR → /api/notifications/unread (her 30 saniye)
```

### Admin Dashboard Grafikler Yüklenmiyor
```html
<!-- admin.php layout'unda Chart.js CDN var mı? -->
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<script src="/public/assets/js/admin-dashboard.js"></script>
```

---

## 📊 İSTATİSTİKLER

| Kategori | Sayı |
|----------|------|
| PHP Dosyaları | 30+ |
| CSS Dosyaları | 10 |
| JS Dosyaları | 10 |
| Database Tabloları | 19 |
| API Endpoints | 36 |
| Özellikler | 9/12 (%75) |

---

## 📞 DESTEK

### Loglar
```bash
# PHP error log
/var/log/php_errors.log

# Apache error log
/var/log/apache2/error.log

# Custom error log (kod içinde)
error_log('Custom message');
```

### Debug Mode
```php
// src/config.php
define('DEBUG_MODE', true); // Development
define('DEBUG_MODE', false); // Production
```

---

**Son Güncelleme:** 30 Ekim 2025
**Versiyon:** 1.0
