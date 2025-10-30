# 🎯 Kalan Özellikler - Uygulama Planı

## 📊 İlerleme Durumu: 5/12 Tamamlandı (%42)

### ✅ Tamamlanan Özellikler (5)
1. ✅ **Preloader Modernizasyonu** - Minimal beyaz-mavi tasarım, SVG animasyon
2. ✅ **AI Chatbot** - Gemini 2.0 Flash API, 8 intent, rate limiting
3. ✅ **Sepet Sistemi** - SessionStorage+DB, badge, mini-cart, 6 API endpoint
4. ✅ **Wishlist Sistemi** - Heart toggle, badge, LocalStorage+DB, 7 API endpoint
5. ✅ **Şifre Sıfırlama** - Token-based, 1-hour expiry, PHPMailer email

---

## 🔄 Devam Eden Özellikler (2)

### 5️⃣ Arama + Filtreler (70% Tamamlandı)

**✅ Tamamlanan:**
- `SearchController.php` oluşturuldu (180+ satır)
- Methods: search(), performSearch(), logSearch(), popularSearches(), suggestions()
- SQL: LIKE search, type filter (video/ebook), price range, sort (5 option)

**❌ Eksikler:**
1. **Routes:** index.php'ye SearchController use statement eklendi, route'lar eklenmedi
   ```php
   $router->get('/api/search', [SearchController::class, 'search']);
   $router->get('/api/search/popular', [SearchController::class, 'popularSearches']);
   $router->get('/api/search/suggestions', [SearchController::class, 'suggestions']);
   ```

2. **Frontend JS:** `assets/js/search.js` oluşturulacak
   - SearchBox class
   - Debounced input handler (300ms delay)
   - Live results dropdown (product cards)
   - Filter sidebar bindings
   - Click tracking (logSearch)

3. **CSS:** `assets/css/search.css` oluşturulacak
   - Search bar in header
   - Results dropdown (absolute, max-height 400px, scroll)
   - Filter sidebar (sticky, checkboxes, slider, dropdown)
   - Product card in results

4. **Header Update:** `src/Views/partials/header.php`
   - Add search input with magnifying glass icon
   - Results dropdown container
   - Load search.js and search.css in layout

---

### 8️⃣ E-posta Otomasyonu (90% Tamamlandı)

**✅ Tamamlanan:**
- `EmailService.php` oluşturuldu (300+ satır)
- PHPMailer wrapper, SMTP configuration
- 3 HTML templates: sendWelcomeEmail(), sendPasswordResetEmail(), sendOrderConfirmationEmail()
- SMTP config added to config.php

**❌ Eksikler:**
1. **PHPMailer Kurulumu:** (Kullanıcı yapacak)
   ```bash
   composer require phpmailer/phpmailer
   ```

2. **SMTP Şifresi:** config.php → SMTP_PASSWORD güncellenmeli

3. **Entegrasyon 1:** AuthController::store() (kayıt)
   ```php
   // Kullanıcı oluşturulduktan sonra:
   $emailService = new \App\Services\EmailService();
   $emailService->sendWelcomeEmail($email, $firstName . ' ' . $lastName);
   ```

4. **Entegrasyon 2:** PaymentController::callback() (ödeme)
   ```php
   // Ödeme başarılı olduktan sonra:
   $emailService = new \App\Services\EmailService();
   $orderDetails = [
       'order_id' => $orderId,
       'items' => [...],
       'total' => $total
   ];
   $emailService->sendOrderConfirmationEmail($userEmail, $userName, $orderDetails);
   ```

---

## ⏳ Başlanmamış Özellikler (5)

### 6️⃣ Bildirim Sistemi

**Gerekli Dosyalar:**
1. `src/Controllers/NotificationController.php`
   - getUnread(): SELECT WHERE is_read=0 ORDER BY created_at DESC LIMIT 10
   - markRead($notificationId): UPDATE notifications SET is_read=1, read_at=NOW()
   - markAllRead($userId): UPDATE WHERE user_id=?
   - create($userId, $type, $title, $message): INSERT

2. `assets/js/notifications.js`
   - NotificationManager class
   - Polling every 30 seconds: setInterval(() => fetchUnread(), 30000)
   - updateBadge($count): Bell icon counter
   - renderDropdown($notifications): List with icons
   - markAsRead($id): AJAX POST to /api/notifications/mark-read

3. `assets/css/notifications.css`
   - Bell icon styling (header)
   - notification-badge (absolute, red circle)
   - notification-dropdown (350px width, max-height 400px, slide-in)
   - notification-item (icon, title, message, time, hover effect)
   - Empty state styling

4. Update `src/Views/partials/header.php`
   - Add bell icon SVG with badge
   - Add notification dropdown container

5. Routes in `index.php`
   ```php
   $router->get('/api/notifications/unread', [NotificationController::class, 'getUnread']);
   $router->post('/api/notifications/mark-read', [NotificationController::class, 'markRead']);
   $router->post('/api/notifications/mark-all-read', [NotificationController::class, 'markAllRead']);
   ```

**Veritabanı:** `notifications` tablosu zaten var (database-updates.sql)

---

### 7️⃣ Admin Dashboard Grafikleri

**Gerekli İşlemler:**

1. **Chart.js CDN:** `src/Views/layouts/admin.php`
   ```html
   <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
   ```

2. **Update DashboardController:**
   ```php
   public function getSalesData() {
       // Last 30 days daily revenue
       $sql = "SELECT DATE(created_at) as date, SUM(total_amount) as revenue 
               FROM orders WHERE status = 'completed' AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
               GROUP BY DATE(created_at) ORDER BY date";
   }
   
   public function getTopProducts() {
       // Top 5 by order count
       $sql = "SELECT p.title, COUNT(oi.order_id) as order_count 
               FROM products p JOIN order_items oi ON p.product_id = oi.product_id
               GROUP BY p.product_id ORDER BY order_count DESC LIMIT 5";
   }
   
   public function getUserStats() {
       // New registrations per day (last 30 days)
   }
   
   public function getOrderStats() {
       // Completed, pending, cancelled counts
   }
   ```

3. **Create `assets/js/admin-dashboard.js`:**
   - Fetch data from controller methods via AJAX
   - Initialize Chart.js instances
   - Line chart: Sales over time (canvas id: salesChart)
   - Pie chart: Order status distribution (canvas id: ordersChart)
   - Bar chart: Top 5 products (canvas id: productsChart)

4. **Update `src/Views/admin/dashboard.php`:**
   ```html
   <div class="dashboard-grid">
       <div class="stat-card">
           <h3>Toplam Gelir</h3>
           <p class="stat-value" id="totalRevenue">...</p>
       </div>
       <!-- 3 more cards -->
       
       <div class="chart-container">
           <canvas id="salesChart"></canvas>
       </div>
       <!-- 2 more charts -->
   </div>
   ```

5. **CSS Styling:** `assets/css/admin.css`
   - dashboard-grid (2 columns)
   - stat-card (gradient background, icon, value, label)
   - chart-container (white background, padding, shadow)

---

### 🔟 SEO Optimizasyonu

**Gerekli İşlemler:**

1. **Create `src/Controllers/SeoController.php`:**
   ```php
   public function sitemap() {
       header('Content-Type: application/xml; charset=utf-8');
       $products = Product::getAll();
       // Generate XML sitemap
   }
   
   public function robots() {
       header('Content-Type: text/plain; charset=utf-8');
       echo "User-agent: *\nAllow: /\nSitemap: " . SITE_URL . "/sitemap.xml";
   }
   ```

2. **Update `src/Views/layouts/main.php` <head>:**
   ```php
   <!-- Canonical URL -->
   <link rel="canonical" href="<?php echo SITE_URL . $_SERVER['REQUEST_URI']; ?>">
   
   <!-- Schema.org Product Markup (for product pages) -->
   <?php if (isset($product)): ?>
   <script type="application/ld+json">
   {
     "@context": "https://schema.org/",
     "@type": "Product",
     "name": "<?php echo $product['title']; ?>",
     "image": "<?php echo SITE_URL . $product['image']; ?>",
     "description": "<?php echo $product['description']; ?>",
     "offers": {
       "@type": "Offer",
       "price": "<?php echo $product['price']; ?>",
       "priceCurrency": "TRY"
     }
   }
   </script>
   <?php endif; ?>
   
   <!-- Breadcrumb Navigation -->
   <?php if (isset($breadcrumb)): ?>
   <script type="application/ld+json">
   {
     "@context": "https://schema.org",
     "@type": "BreadcrumbList",
     "itemListElement": [...]
   }
   </script>
   <?php endif; ?>
   ```

3. **Routes:**
   ```php
   $router->get('/sitemap.xml', [SeoController::class, 'sitemap']);
   $router->get('/robots.txt', [SeoController::class, 'robots']);
   ```

---

### 1️⃣1️⃣ Analytics Entegrasyonu

**Gerekli İşlemler:**

1. **Update `config.php`:**
   ```php
   define('GA4_MEASUREMENT_ID', 'G-XXXXXXXXXX'); // Google Analytics 4
   define('FB_PIXEL_ID', 'XXXXXXXXXX'); // Facebook Pixel
   ```

2. **Create `assets/js/analytics.js`:**
   ```javascript
   // GA4 Setup
   window.dataLayer = window.dataLayer || [];
   function gtag(){dataLayer.push(arguments);}
   gtag('js', new Date());
   gtag('config', GA4_MEASUREMENT_ID);
   
   // FB Pixel Setup
   !function(f,b,e,v,n,t,s){...}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
   fbq('init', FB_PIXEL_ID);
   
   // Custom Events
   function trackAddToCart(productId, productName, price) {
       gtag('event', 'add_to_cart', { items: [...] });
       fbq('track', 'AddToCart', { content_ids: [productId], ... });
   }
   
   function trackPurchase(orderId, value, items) {
       gtag('event', 'purchase', { transaction_id: orderId, value, items });
       fbq('track', 'Purchase', { value, currency: 'TRY', ... });
   }
   ```

3. **Update `src/Views/layouts/main.php`:**
   ```html
   <head>
       <!-- Google Analytics -->
       <script async src="https://www.googletagmanager.com/gtag/js?id=<?php echo GA4_MEASUREMENT_ID; ?>"></script>
       <script>
           const GA4_MEASUREMENT_ID = '<?php echo GA4_MEASUREMENT_ID; ?>';
           const FB_PIXEL_ID = '<?php echo FB_PIXEL_ID; ?>';
       </script>
       <script src="<?php echo SITE_URL; ?>/assets/js/analytics.js"></script>
   </head>
   ```

4. **Integrate tracking calls:**
   - `assets/js/cart.js` → addToCart() içinde: `trackAddToCart(productId, title, price)`
   - `PaymentController::callback()` → Success: call analytics.js trackPurchase()

---

### 1️⃣2️⃣ Kupon Sistemi

**Gerekli İşlemler:**

1. **Create `src/Controllers/CouponController.php`:**
   ```php
   public function validate() {
       $code = $_POST['code'] ?? '';
       $cartTotal = $_POST['cart_total'] ?? 0;
       
       // SELECT * FROM coupons WHERE code=? AND is_active=1 AND expires_at > NOW()
       // Check usage_limit
       // Check min_purchase
       // Calculate discount
       return json(['valid' => true, 'discount' => $discountAmount]);
   }
   
   public function apply() {
       // Store coupon in session
       $_SESSION['applied_coupon'] = $couponData;
   }
   
   public function incrementUsage($couponId) {
       // UPDATE coupons SET usage_count = usage_count + 1
   }
   ```

2. **Create `assets/js/coupon.js`:**
   ```javascript
   class CouponManager {
       async applyCode(code, cartTotal) {
           const response = await fetch('/api/coupon/validate', {
               method: 'POST',
               body: JSON.stringify({ code, cart_total: cartTotal })
           });
           const data = await response.json();
           
           if (data.valid) {
               this.displayDiscount(data.discount);
               this.updateCartTotal(cartTotal - data.discount);
           } else {
               this.showError(data.message);
           }
       }
   }
   ```

3. **Update `src/Views/cart.php`:**
   ```html
   <div class="cart-sidebar">
       <!-- Existing content -->
       
       <div class="coupon-section">
           <input type="text" id="coupon-code" placeholder="Kupon Kodu">
           <button id="apply-coupon">Uygula</button>
       </div>
       
       <div class="discount-row" style="display: none;">
           <span>İndirim:</span>
           <span id="discount-amount">-₺0.00</span>
       </div>
   </div>
   ```

4. **Routes:**
   ```php
   $router->post('/api/coupon/validate', [CouponController::class, 'validate']);
   ```

5. **Admin CRUD:** `src/Views/admin/coupons.php`
   - List all coupons (code, discount, type, expiry, usage)
   - Create new coupon form
   - Edit/Delete buttons

**Veritabanı:** `coupons` tablosu zaten var (database-updates.sql)

---

## 📋 Önerilen Uygulama Sırası

### Sprint 1: Arama + E-posta (1 gün)
1. ✅ SearchController routes ekle (5 dk)
2. ✅ search.js oluştur (1 saat)
3. ✅ search.css oluştur (30 dk)
4. ✅ Header'a search bar ekle (15 dk)
5. ✅ PHPMailer kur ve test et (30 dk)
6. ✅ Welcome email entegrasyonu (15 dk)
7. ✅ Order confirmation email entegrasyonu (15 dk)

### Sprint 2: Bildirimler + Admin Grafikleri (1 gün)
1. ✅ NotificationController oluştur (1 saat)
2. ✅ notifications.js oluştur (1 saat)
3. ✅ notifications.css oluştur (30 dk)
4. ✅ Header'a bell icon ekle (15 dk)
5. ✅ DashboardController methods ekle (1 saat)
6. ✅ admin-dashboard.js oluştur (Chart.js) (1 saat)
7. ✅ dashboard.php güncelle (30 dk)

### Sprint 3: SEO + Analytics + Kupon (1 gün)
1. ✅ SeoController oluştur (30 dk)
2. ✅ Schema.org markup ekle (45 dk)
3. ✅ Sitemap/Robots routes ekle (15 dk)
4. ✅ analytics.js oluştur (GA4 + FB Pixel) (1 saat)
5. ✅ Tracking calls entegre et (30 dk)
6. ✅ CouponController oluştur (1 saat)
7. ✅ coupon.js oluştur (45 dk)
8. ✅ Cart.php kupon section ekle (15 dk)
9. ✅ Admin coupons CRUD (1 saat)

**Toplam Tahmini Süre:** 3 gün (24 saat geliştirme)

---

## 🎯 Test Checklist

### Arama Testi
- [ ] Header'da search bar görünüyor
- [ ] Yazmaya başlayınca suggestions açılıyor
- [ ] Enter'a basınca full results sayfası açılıyor
- [ ] Filtreler çalışıyor (type, price, sort)
- [ ] Arama loglanıyor (search_logs tablosu)

### E-posta Testi
- [ ] Yeni kayıtta welcome email geliyor
- [ ] Ödeme sonrası order confirmation email geliyor
- [ ] Şifre sıfırlamada reset email geliyor
- [ ] Tüm emailler HTML formatında ve responsive

### Bildirim Testi
- [ ] Bell icon badge counter güncel
- [ ] Dropdown'da bildirimler listeleniyor
- [ ] "Okundu" işaretlemesi çalışıyor
- [ ] 30 saniyede bir otomatik yenileniyor

### Admin Dashboard Testi
- [ ] 4 stat card doğru değerleri gösteriyor
- [ ] Sales chart son 30 günü gösteriyor
- [ ] Orders pie chart doğru dağılımı gösteriyor
- [ ] Top products bar chart 5 ürünü gösteriyor

### SEO Testi
- [ ] /sitemap.xml açılıyor ve ürünler listeleniyor
- [ ] /robots.txt açılıyor
- [ ] Sayfa kaynağında schema.org markup var
- [ ] Canonical URL her sayfada doğru

### Analytics Testi
- [ ] Google Analytics real-time'da görünüyor
- [ ] Sepete ekle eventi loglanıyor
- [ ] Satın alma eventi loglanıyor
- [ ] Facebook Pixel eventi gönderiyor

### Kupon Testi
- [ ] Geçerli kupon uygulanıyor ve indirim hesaplanıyor
- [ ] Geçersiz/süresi dolmuş kupon reddediliyor
- [ ] usage_limit aşıldığında hata veriyor
- [ ] min_purchase kontrolü çalışıyor
- [ ] Admin'de kupon CRUD çalışıyor

---

## 📞 İletişim

Herhangi bir soru veya sorun için:
- **Debug Mode:** config.php → `DEBUG_MODE = true`
- **Logs:** Apache error.log, browser console
- **Database:** phpMyAdmin ile tabloları kontrol et

---

**Son Güncelleme:** <?php echo date('Y-m-d H:i'); ?>  
**Durum:** 5/12 özellik tamamlandı, 2 devam ediyor, 5 bekliyor  
**Tahmini Tamamlanma:** 3 gün (24 saat geliştirme)
