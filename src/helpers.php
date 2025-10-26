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
 * * @param string $key Çekilecek ayarın anahtarı (örn: 'site_logo_url')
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
            // (Burada hatayı loglamak iyi bir fikir olabilir)
        }
    }
    
    // Değeri cache'den al ve güvenlik için escape'le
    return htmlspecialchars($contentCache[$key] ?? $default);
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