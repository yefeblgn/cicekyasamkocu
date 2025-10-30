<?php
declare(strict_types=1);

/**
 * Bu dosya, projenin her yerinden erişilebilen yardımcı fonksiyonlar içerir.
 * Bu dosyayı /public/index.php dosyasının en başına (session_start'tan sonra)
 * require_once __DIR__ . '/../src/helpers.php';
 * şeklinde dahil etmelisin.
 */

/**
 * 'site_content' tablosundan bir ayarı hızlıca çeker.
 * Verimlilik için tüm ayarları bir statik değişkende saklar (sayfa başına sadece 1 DB sorgusu yapar).
 * @param string $key Çekilecek ayarın anahtarı (örn: 'site_logo_url')
 * @param string $default Bulunamazsa dönecek varsayılan değer
 * @return string (Güvenlik için htmlspecialchars() uygulanmış)
 */
function get_content(string $key, string $default = ''): string {
    static $contentCache = null;

    if ($contentCache === null) {
        // Ayarlar daha önce çekilmemişse, veritabanından çek ve cache'le
        try {
            // Core sınıflarının yüklendiğinden emin ol (index.php'de require edildiyse gerekmez)
            if (!class_exists('Core\Database')) {
                 require_once __DIR__ . '/Core/Database.php';
            }
            $db = Core\Database::getInstance()->getConnection();
            $stmt = $db->query("SELECT content_key, content_value FROM site_content");
            $contentCache = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);
        } catch (\Exception $e) {
            $contentCache = []; // Hata olursa boş dizi ata
            error_log("get_content() hatası: " . $e->getMessage());
        }
    }
    
    // Değeri cache'den al
    $value = $contentCache[$key] ?? $default;
    
    // Eğer boşsa veya null ise default kullan
    if (empty($value) && !empty($default)) {
        $value = $default;
    }
    
    // Güvenlik için escape'le
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}

/**
 * 'site_content' tablosundaki 'rich_text' (HTML) içeriği çeker.
 * DİKKAT: htmlspecialchars() KULLANILMAZ. Sadece adminin girdiği güvenli HTML için kullanılmalı.
 * * @param string $key
 * @param string $default
 * @return string (Ham HTML)
 */
function get_rich_content(string $key, string $default = ''): string {
    static $contentCache = null;

    // get_content ile aynı cache'i kullan
    if ($contentCache === null) {
        get_content($key); // Bu, cache'i doldurur
    }
    
    // Değeri cache'den al (escape'lemeden)
    return $contentCache[$key] ?? $default;
}

/**
 * Aktif sayfaya göre menü linkine 'active' sınıfı ekler.
 * @param string $uri Kontrol edilecek URI (örn: '/store')
 * @return string
 */
function set_active_link(string $uri): string {
    $currentUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
    
    // Proje alt klasördeyse (örn: /cicekyasamkocu.com/)
    if (defined('SITE_URL')) {
        $baseUrlPath = parse_url(SITE_URL, PHP_URL_PATH) ?? '';
        if ($baseUrlPath && strpos($currentUri, $baseUrlPath) === 0) {
            $currentUri = substr($currentUri, strlen($baseUrlPath));
        }
    }
    $currentUri = empty($currentUri) ? '/' : $currentUri;
    
    return ($currentUri == $uri) ? 'active' : '';
}

/**
 * Placeholder görsel URL'i döndürür (eğer görsel boş veya null ise)
 * @param string|null $imageUrl Kontrol edilecek görsel URL'i
 * @param string $type Görsel tipi ('cover', 'avatar', 'logo')
 * @return string
 */
function get_image_or_placeholder(?string $imageUrl, string $type = 'cover'): string {
    // Eğer URL boş veya null değilse, onu kullan
    if (!empty($imageUrl)) {
        return htmlspecialchars($imageUrl, ENT_QUOTES, 'UTF-8');
    }
    
    // Boşsa placeholder döndür
    $placeholders = [
        'cover' => SITE_URL . '/assets/images/placeholder-cover.jpg',
        'avatar' => SITE_URL . '/assets/images/default-avatar.png',
        'logo' => SITE_URL . '/assets/images/logo.svg',
        'video' => SITE_URL . '/assets/images/placeholder-video.jpg',
        'ebook' => SITE_URL . '/assets/images/placeholder-ebook.jpg',
    ];
    
    return $placeholders[$type] ?? $placeholders['cover'];
}

/**
 * Metin kısaltır ve sonuna '...' ekler
 * @param string $text Kısaltılacak metin
 * @param int $limit Karakter limiti
 * @return string
 */
function truncate_text(string $text, int $limit = 150): string {
    if (mb_strlen($text) <= $limit) {
        return htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    }
    
    $truncated = mb_substr($text, 0, $limit);
    return htmlspecialchars($truncated, ENT_QUOTES, 'UTF-8') . '...';
}

/**
 * Fiyatı Türk Lirası formatında gösterir
 * @param float $price Fiyat
 * @return string
 */
function format_price(float $price): string {
    return number_format($price, 2, ',', '.') . ' TL';
}

/**
 * Tarihi Türkçe formatta gösterir
 * @param string $date Tarih (Y-m-d H:i:s formatında)
 * @param bool $withTime Saat gösterilsin mi?
 * @return string
 */
function format_date(string $date, bool $withTime = false): string {
    $timestamp = strtotime($date);
    if ($withTime) {
        return date('d.m.Y H:i', $timestamp);
    }
    return date('d.m.Y', $timestamp);
}

/**
 * Flash mesaj ayarlar (başarı, hata, bilgi)
 * @param string $type 'success', 'error', 'info'
 * @param string $message Mesaj metni
 */
function set_flash_message(string $type, string $message): void {
    $_SESSION['flash_message'] = [
        'type' => $type,
        'message' => $message
    ];
}

/**
 * Flash mesajı gösterir ve siler
 * @return string HTML
 */
function show_flash_message(): string {
    if (!isset($_SESSION['flash_message'])) {
        return '';
    }
    
    $flash = $_SESSION['flash_message'];
    unset($_SESSION['flash_message']);
    
    $alertClass = 'alert-info';
    if ($flash['type'] === 'success') $alertClass = 'alert-success';
    if ($flash['type'] === 'error') $alertClass = 'alert-danger';
    
    return sprintf(
        '<div class="alert %s" role="alert">%s</div>',
        $alertClass,
        htmlspecialchars($flash['message'], ENT_QUOTES, 'UTF-8')
    );
}

/**
 * CSRF token oluşturur
 * @return string
 */
function generate_csrf_token(): string {
    if (!isset($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * CSRF token doğrular
 * @param string $token Gelen token
 * @return bool
 */
function verify_csrf_token(string $token): bool {
    return isset($_SESSION['csrf_token']) && hash_equals($_SESSION['csrf_token'], $token);
}

/**
 * Debug için var_dump'ı güzel gösterir
 * @param mixed $data Debug edilecek veri
 */
function dd($data): void {
    echo '<pre style="background:#1e1e1e;color:#dcdcdc;padding:15px;border-radius:8px;overflow:auto;">';
    var_dump($data);
    echo '</pre>';
    die();
}