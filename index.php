<?php
declare(strict_types=1);

// --- 1. Session Ayarlarını YAP (session_start() ÖNCE!) ---
ini_set('session.cookie_httponly', '1'); // XSS koruması
ini_set('session.cookie_secure', '0');   // HTTPS varsa '1' yap
ini_set('session.use_strict_mode', '1'); // Session fixation koruması

// --- 2. Oturumu Başlat ---
session_start();

// --- 3. Temel Sabitler ve Otomatik Yükleyici ---

// Projenin ana dizinini tanımla (örn: /cicekyasamkocu.com)
// Projenin ana dizinini (bu dosyanın bulunduğu yer) tanımla
define('BASE_PATH', __DIR__);

// Yapılandırma dosyasını (DB şifreleri, API keyler) yükle
require_once BASE_PATH . '/src/config.php';

// Composer'ın oluşturduğu 'autoload' dosyasını yükle
// Bu, Iyzico'yu ve 'App\' namespace'indeki sınıfları (Controller'lar) yükler.
// NOT: Eğer composer yüklü değilse veya vendor klasörü yoksa, hata alırsınız.
// Çözüm: SSH veya Plesk Terminal'den "composer install" çalıştırın.
if (file_exists(BASE_PATH . '/vendor/autoload.php')) {
    require_once BASE_PATH . '/vendor/autoload.php';
} else {
    // Vendor klasörü yoksa uyarı göster
    die('<h1>Composer Bağımlılıkları Yüklenmemiş</h1>
         <p>Lütfen SSH veya terminal üzerinden aşağıdaki komutu çalıştırın:</p>
         <pre style="background:#f5f5f5;padding:15px;border-radius:5px;">cd ' . BASE_PATH . '
composer install</pre>
         <p>Eğer Composer kurulu değilse, önce <a href="https://getcomposer.org/download/" target="_blank">Composer\'ı yükleyin</a>.</p>
         <p><strong>Plesk kullanıyorsanız:</strong> Dosya Yöneticisi → Terminal → yukarıdaki komutu yapıştırın</p>');
}

// Çekirdek (Core) sınıflarını manuel olarak yükle
// (Namespace kullanmadığımız için autoload bulamaz)
require_once BASE_PATH . '/src/Core/Database.php';
require_once BASE_PATH . '/src/Core/Controller.php';
require_once BASE_PATH . '/src/Core/Router.php';
require_once BASE_PATH . '/src/Core/View.php';
require_once BASE_PATH . '/src/Core/Auth.php';

// 'get_content()' gibi yardımcı fonksiyonları yükle
require_once BASE_PATH . '/src/helpers.php';

// --- 4. Uygulamayı Başlat ---

// Hata gösterimini config.php'deki ayara göre yap (zaten config.php'de yapıldı)

// Auth sınıfını veritabanı bağlantısıyla başlat
Core\Auth::init();

// Router'ı başlat
$router = new Core\Router();

// --- 5. Rotaları (URL Yollarını) Tanımla ---

// Gerekli Controller'ları 'use' ile çağır
use App\Controllers\HomeController;
use App\Controllers\AuthController;
use App\Controllers\StoreController;
use App\Controllers\AccountController;
use App\Controllers\PaymentController;
use App\Controllers\ChatbotController;
use App\Controllers\CartController;
use App\Controllers\WishlistController;
use App\Controllers\SearchController;
use App\Controllers\NotificationController;
use App\Controllers\Admin\DashboardController;
use App\Controllers\Admin\ProductController;
use App\Controllers\Admin\OrderController;


// GET Rotaları (Sayfa Görüntüleme)
$router->get('/', [HomeController::class, 'index']);
$router->get('/about', [HomeController::class, 'about']);
$router->get('/store', [StoreController::class, 'index']);
$router->get('/store/product', [StoreController::class, 'product']);
$router->get('/demo/videos', [StoreController::class, 'demoVideos']);
$router->get('/demo/ebooks', [StoreController::class, 'demoEbooks']);

// Auth Rotaları
$router->get('/login', [AuthController::class, 'login']);
$router->get('/register', [AuthController::class, 'register']);
$router->get('/logout', [AuthController::class, 'logout']);
$router->get('/forgot-password', [AuthController::class, 'forgotPassword']);
$router->get('/reset-password', [AuthController::class, 'resetPassword']);

// Cart (Sepet) Rotaları
$router->get('/cart', [CartController::class, 'index']);
$router->get('/api/cart', [CartController::class, 'getCart']);
$router->post('/api/cart/add', [CartController::class, 'add']);
$router->post('/api/cart/remove', [CartController::class, 'remove']);
$router->post('/api/cart/update', [CartController::class, 'update']);
$router->post('/api/cart/clear', [CartController::class, 'clear']);

// Wishlist (Favoriler) Rotaları
$router->get('/account/wishlist', [WishlistController::class, 'index']);
$router->get('/api/wishlist', [WishlistController::class, 'getWishlist']);
$router->get('/api/wishlist/check', [WishlistController::class, 'check']);
$router->post('/api/wishlist/add', [WishlistController::class, 'add']);
$router->post('/api/wishlist/remove', [WishlistController::class, 'remove']);
$router->post('/api/wishlist/toggle', [WishlistController::class, 'toggle']);
$router->post('/api/wishlist/clear', [WishlistController::class, 'clear']);

// Account (Giriş Gerekli) Rotaları
$router->get('/account', [AccountController::class, 'index']);
$router->get('/account/library', [AccountController::class, 'myLibrary']);
$router->get('/account/orders', [AccountController::class, 'myOrders']);
$router->get('/account/view', [AccountController::class, 'viewProduct']);

// Admin (Admin Girişi Gerekli) Rotaları
$router->get('/admin', [DashboardController::class, 'index']);
$router->get('/admin/settings', [DashboardController::class, 'settings']);
$router->get('/admin/products', [ProductController::class, 'index']);
$router->get('/admin/products/create', [ProductController::class, 'create']);
$router->get('/admin/products/edit', [ProductController::class, 'edit']);
$router->get('/admin/orders', [OrderController::class, 'index']);
$router->get('/admin/orders/view', [OrderController::class, 'view']);

// Admin Dashboard API Rotaları (Grafikler için)
$router->get('/api/admin/sales-data', [DashboardController::class, 'getSalesData']);
$router->get('/api/admin/top-products', [DashboardController::class, 'getTopProducts']);
$router->get('/api/admin/user-stats', [DashboardController::class, 'getUserStats']);
$router->get('/api/admin/order-stats', [DashboardController::class, 'getOrderStats']);


// POST Rotaları (Form Gönderimleri)
$router->post('/login-post', [AuthController::class, 'authenticate']);
$router->post('/register-post', [AuthController::class, 'store']);
$router->post('/forgot-password-post', [AuthController::class, 'sendResetLink']);
$router->post('/reset-password-post', [AuthController::class, 'updatePassword']);

// Account POST Rotaları
$router->post('/account/update-profile', [AccountController::class, 'updateProfile']);
$router->post('/account/change-password', [AccountController::class, 'changePassword']);

// Ödeme Rotaları
$router->post('/payment/checkout', [PaymentController::class, 'checkout']);
$router->post('/payment/callback', [PaymentController::class, 'callback']); // Iyzico'nun döneceği URL

// AI Chatbot API Rotası
$router->post('/api/chatbot', [ChatbotController::class, 'processMessage']);

// Search (Arama) API Rotaları
$router->get('/api/search', [SearchController::class, 'search']);
$router->get('/api/search/popular', [SearchController::class, 'popularSearches']);
$router->get('/api/search/suggestions', [SearchController::class, 'suggestions']);

// Notification (Bildirim) API Rotaları
$router->get('/api/notifications/unread', [NotificationController::class, 'getUnread']);
$router->get('/api/notifications', [NotificationController::class, 'getAll']);
$router->post('/api/notifications/mark-read', [NotificationController::class, 'markRead']);
$router->post('/api/notifications/mark-all-read', [NotificationController::class, 'markAllRead']);
$router->post('/api/notifications/delete', [NotificationController::class, 'delete']);

// Admin POST Rotaları
$router->post('/admin/settings/update', [DashboardController::class, 'updateSettings']);
$router->post('/admin/products/store', [ProductController::class, 'store']); // Yeni ürün kaydet
$router->post('/admin/products/update', [ProductController::class, 'update']); // Ürün güncelle


// --- 6. Router'ı Çalıştır ---
// Gelen isteği analiz et ve doğru Controller'ı çağır.
try {
    $router->resolve();
} catch (Exception $e) {
    // Büyük bir hata oluşursa (örn: DB bağlantısı yok, dosya bulunamadı)
    // Bunu güzel bir hata sayfasına yönlendirebiliriz.
    http_response_code(500);
    echo "<h1>Sistem Hatası</h1>";
    echo "<p>Beklenmedik bir hata oluştu: " . $e->getMessage() . "</p>";
    // (Canlıda $e->getMessage() gösterilmemeli, loglanmalı)
}