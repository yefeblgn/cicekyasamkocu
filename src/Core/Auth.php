<?php
declare(strict_types=1);

namespace Core;

/**
 * Oturum yönetimi ve kimlik doğrulama sınıfı
 * ÖNEMLİ: Bu sınıfı kullanmadan önce (örn: public/index.php başında)
 * session_start() komutu ÇAĞIRILMALIDIR.
 */
class Auth {
    
    private static $db;

    /**
     * Auth sınıfını veritabanı bağlantısıyla başlatır.
     * Bu, public/index.php dosyasında bir kez çağırılmalı.
     */
    public static function init() {
        self::$db = Database::getInstance()->getConnection();
    }

    /**
     * Kullanıcıyı e-posta ve şifre ile doğrular ve oturum açar.
     *
     * @param string $email
     * @param string $password
     * @return bool Başarılıysa true, değilse false
     */
    public static function login(string $email, string $password): bool {
        if (!self::$db) self::init();

        $stmt = self::$db->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password_hash'])) {
            // Şifre doğru. Oturum değişkenlerini ayarla.
            $_SESSION['user_id'] = $user['user_id'];
            $_SESSION['user_role'] = $user['role'];
            $_SESSION['logged_in'] = true;
            
            // Güvenlik için session ID'yi yenile
            session_regenerate_id(true); 
            return true;
        }

        return false;
    }

    /**
     * Kullanıcı oturumunu sonlandırır (Çıkış).
     */
    public static function logout() {
        session_unset();
        session_destroy();
    }

    /**
     * Kullanıcının giriş yapıp yapmadığını kontrol eder.
     * @return bool
     */
    public static function check(): bool {
        return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true;
    }

    /**
     * Kullanıcının 'admin' rolüne sahip olup olmadığını kontrol eder.
     * @return bool
     */
    public static function isAdmin(): bool {
        return self::check() && isset($_SESSION['user_role']) && $_SESSION['user_role'] === 'admin';
    }

    /**
     * Oturum açmış kullanıcının ID'sini döndürür.
     * @return int|null
     */
    public static function id(): ?int {
        return $_SESSION['user_id'] ?? null;
    }

    /**
     * Oturum açmış kullanıcının tüm bilgilerini veritabanından çeker.
     * @return array|false
     */
    public static function user() {
        if (!self::check()) {
            return false;
        }
        
        if (!self::$db) self::init();
        
        $stmt = self::$db->prepare("SELECT * FROM users WHERE user_id = ?");
        $stmt->execute([self::id()]);
        $user = $stmt->fetch();
        
        // Parolayı asla döndürme
        unset($user['password_hash']);
        
        return $user;
    }

    /**
     * Sayfayı koruma altına alır. Kullanıcı giriş yapmamışsa yönlendirir.
     * @param string $redirectUrl Yönlendirilecek sayfa (varsayılan: '/login')
     */
    public static function protect(string $redirectUrl = '/login') {
        if (!self::check()) {
            self::redirect($redirectUrl);
        }
    }

    /**
     * Sayfayı sadece Adminlere özel koruma altına alır.
     * @param string $redirectUrl Yönlendirilecek sayfa (varsayılan: '/')
     */
    public static function protectAdmin(string $redirectUrl = '/') {
        if (!self::isAdmin()) {
            self::redirect($redirectUrl);
        }
    }
    
    /**
     * Yönlendirme için yardımcı özel metod.
     */
    private static function redirect(string $url) {
        if (!defined('SITE_URL')) {
            require_once dirname(__DIR__) . '/config.php';
        }
        header('Location: ' . SITE_URL . $url);
        exit;
    }
}