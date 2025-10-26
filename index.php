<?php
declare(strict_types=1);

// --- 1. Oturumu Başlat ---
// Session (oturum) yönetimi (Auth sınıfı için) her şeyden önce başlamalı.
session_start();

// --- 2. Temel Sabitler ve Otomatik Yükleyici ---

// Projenin ana dizinini tanımla (örn: /cicekyasamkocu.com)
// Projenin ana dizinini (bu dosyanın bulunduğu yer) tanımla
define('BASE_PATH', __DIR__);

// Yapılandırma dosyasını (DB şifreleri, API keyler) yükle
require_once BASE_PATH . '/src/config.php';

// Composer'ın oluşturduğu 'autoload' dosyasını yükle
// Bu, Iyzico'yu ve 'App\' namespace'indeki sınıfları (Controller'lar) yükler.
require_once BASE_PATH . '/vendor/autoload.php';

// Çekirdek (Core) sınıflarını manuel olarak yükle
// (Namespace kullanmadığımız için autoload bulamaz)
require_once BASE_PATH . '/src/Core/Database.php';
require_once BASE_PATH . '/src/Core/Controller.php';
require_once BASE_PATH . '/src/Core/Router.php';
require_once BASE_PATH . '/src/Core/View.php';
require_once BASE_PATH . '/src/Core/Auth.php';

// 'get_content()' gibi yardımcı fonksiyonları yükle
require_once BASE_PATH . '/src/helpers.php';

// --- 3. Uygulamayı Başlat ---

// Hata gösterimini config.php'deki ayara göre yap
// (config.php'de zaten yapılmıştı ama burada da olması iyidir)
error_reporting(E_ALL);
ini_set('display_errors', '1'); // Canlıda '0' yap

// Auth sınıfını veritabanı bağlantısıyla başlat
Core\Auth::init();

// Router'ı başlat
$router = new Core\Router();

// --- 4. Rotaları (URL Yollarını) Tanımla ---

// Gerekli Controller'ları 'use' ile çağır
use App\Controllers\HomeController;
use App\Controllers\AuthController;
use App\Controllers\StoreController;
use App\Controllers\AccountController;
use App\Controllers\PaymentController;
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


// POST Rotaları (Form Gönderimleri)
$router->post('/login-post', [AuthController::class, 'authenticate']);
$router->post('/register-post', [AuthController::class, 'store']);

// Ödeme Rotaları
$router->post('/payment/checkout', [PaymentController::class, 'checkout']);
$router->post('/payment/callback', [PaymentController::class, 'callback']); // Iyzico'nun döneceği URL

// Admin POST Rotaları
$router->post('/admin/settings/update', [DashboardController::class, 'updateSettings']);
$router->post('/admin/products/store', [ProductController::class, 'store']); // Yeni ürün kaydet
$router->post('/admin/products/update', [ProductController::class, 'update']); // Ürün güncelle


// --- 5. Router'ı Çalıştır ---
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