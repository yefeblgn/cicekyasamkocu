<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Auth;

class AuthController extends Controller {
    
    private $userModel;

    public function __construct() {
        parent::__construct();
        $this->userModel = $this->loadModel('User');
    }

    /**
     * Giriş yap formunu gösterir (GET).
     */
    public function login() {
        $this->render('login', ['title' => 'Giriş Yap'], 'main');
    }

    /**
     * Giriş yap formunu işler (POST).
     */
    public function authenticate() {
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';

        // Boş alan kontrolü
        if (empty($email) || empty($password)) {
            $this->redirect('/login?error=empty_fields');
            return;
        }

        // Email format kontrolü
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->redirect('/login?error=invalid_email');
            return;
        }

        $success = Auth::login($email, $password);

        if ($success) {
            // Giriş başarılı. Rolüne göre yönlendir.
            if (Auth::isAdmin()) {
                $this->redirect('/admin');
            } else {
                $this->redirect('/account');
            }
        } else {
            // Hata mesajı
            $this->redirect('/login?error=wrong_credentials');
        }
    }

    /**
     * Kayıt ol formunu gösterir (GET).
     */
    public function register() {
        $this->render('register', ['title' => 'Kayıt Ol'], 'main');
    }

    /**
     * Kayıt ol formunu işler (POST).
     */
    public function store() {
        $firstName = trim($_POST['first_name'] ?? '');
        $lastName = trim($_POST['last_name'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $password = $_POST['password'] ?? '';
        $passwordConfirm = $_POST['password_confirm'] ?? '';

        // --- Detaylı Validasyon ---
        
        // Boş alan kontrolü
        if (empty($firstName) || empty($lastName) || empty($email) || empty($password)) {
            $this->redirect('/register?error=empty_fields');
            return;
        }
        
        // Email format kontrolü
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->redirect('/register?error=invalid_email');
            return;
        }
        
        // Şifre uzunluk kontrolü
        if (strlen($password) < 6) {
            $this->redirect('/register?error=password_length');
            return;
        }
        
        // Şifre eşleşme kontrolü
        if ($password !== $passwordConfirm) {
            $this->redirect('/register?error=password_match');
            return;
        }
        
        // Email daha önce kayıtlı mı?
        if ($this->userModel->findByEmail($email)) {
            $this->redirect('/register?error=email_exists');
            return;
        }
        
        // --- Validasyon Bitiş ---

        $newUserId = $this->userModel->create($firstName, $lastName, $email, $password);

        if ($newUserId) {
            // Hoş geldin e-postası gönder
            try {
                require_once BASE_PATH . '/vendor/autoload.php';
                $emailService = new \App\Services\EmailService();
                $emailService->sendWelcomeEmail($email, $firstName . ' ' . $lastName);
            } catch (\Exception $e) {
                // E-posta hatası loglansın ama kayıt devam etsin
                error_log('Welcome email failed: ' . $e->getMessage());
            }
            
            // Yeni kullanıcıyı otomatik olarak giriş yap
            Auth::login($email, $password);
            $this->redirect('/account'); // Hesap sayfasına yolla
        } else {
            // Veritabanı hatası
            $this->redirect('/register?error=dberror');
        }
    }

    /**
     * Çıkış (Logout) işlemini yapar.
     */
    public function logout() {
        Auth::logout();
        $this->redirect('/');
    }
    
    /**
     * Şifremi Unuttum sayfası - GET /forgot-password
     */
    public function forgotPassword() {
        $this->render('forgot_password', ['title' => 'Şifremi Unuttum'], 'main');
    }
    
    /**
     * Şifre sıfırlama isteği - POST /forgot-password-post
     */
    public function sendResetLink() {
        $email = trim($_POST['email'] ?? '');
        
        if (empty($email)) {
            $this->redirect('/forgot-password?error=empty_email');
            return;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->redirect('/forgot-password?error=invalid_email');
            return;
        }
        
        // Kullanıcıyı bul
        $user = $this->userModel->findByEmail($email);
        
        if (!$user) {
            // Güvenlik: Email bulunamasa bile success göster (email harvesting önleme)
            $this->redirect('/forgot-password?success=email_sent');
            return;
        }
        
        // Reset token oluştur
        $token = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        // Token'ı veritabanına kaydet
        $db = \Core\Database::getInstance()->getConnection();
        $sql = "INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)";
        $stmt = $db->prepare($sql);
        $stmt->execute([$user['user_id'], $token, $expiresAt]);
        
        // Email gönder
        require_once BASE_PATH . '/vendor/autoload.php';
        $emailService = new \App\Services\EmailService();
        $sent = $emailService->sendPasswordResetEmail(
            $user['email'],
            $user['first_name'] . ' ' . $user['last_name'],
            $token
        );
        
        if ($sent) {
            $this->redirect('/forgot-password?success=email_sent');
        } else {
            $this->redirect('/forgot-password?error=email_failed');
        }
    }
    
    /**
     * Şifre sıfırlama sayfası - GET /reset-password?token=xxx
     */
    public function resetPassword() {
        $token = $_GET['token'] ?? '';
        
        if (empty($token)) {
            $this->redirect('/login?error=invalid_token');
            return;
        }
        
        // Token'ı doğrula
        $db = \Core\Database::getInstance()->getConnection();
        $sql = "SELECT pr.*, u.email, u.first_name, u.last_name 
                FROM password_resets pr
                INNER JOIN users u ON pr.user_id = u.user_id
                WHERE pr.token = ? AND pr.used = 0 AND pr.expires_at > NOW()
                LIMIT 1";
        
        $stmt = $db->prepare($sql);
        $stmt->execute([$token]);
        $reset = $stmt->fetch(\PDO::FETCH_ASSOC);
        
        if (!$reset) {
            $this->redirect('/login?error=invalid_or_expired_token');
            return;
        }
        
        $this->render('reset_password', [
            'title' => 'Yeni Şifre Oluştur',
            'token' => $token,
            'email' => $reset['email']
        ], 'main');
    }
    
    /**
     * Yeni şifre kaydet - POST /reset-password-post
     */
    public function updatePassword() {
        $token = $_POST['token'] ?? '';
        $newPassword = $_POST['password'] ?? '';
        $confirmPassword = $_POST['confirm_password'] ?? '';
        
        if (empty($token) || empty($newPassword) || empty($confirmPassword)) {
            $this->redirect('/reset-password?token=' . $token . '&error=empty_fields');
            return;
        }
        
        if ($newPassword !== $confirmPassword) {
            $this->redirect('/reset-password?token=' . $token . '&error=password_mismatch');
            return;
        }
        
        if (strlen($newPassword) < 8) {
            $this->redirect('/reset-password?token=' . $token . '&error=password_short');
            return;
        }
        
        // Token'ı doğrula
        $db = \Core\Database::getInstance()->getConnection();
        $sql = "SELECT * FROM password_resets 
                WHERE token = ? AND used = 0 AND expires_at > NOW()
                LIMIT 1";
        
        $stmt = $db->prepare($sql);
        $stmt->execute([$token]);
        $reset = $stmt->fetch(\PDO::FETCH_ASSOC);
        
        if (!$reset) {
            $this->redirect('/login?error=invalid_or_expired_token');
            return;
        }
        
        // Şifreyi güncelle
        $hashedPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        $updateSql = "UPDATE users SET password = ? WHERE user_id = ?";
        $updateStmt = $db->prepare($updateSql);
        $updateStmt->execute([$hashedPassword, $reset['user_id']]);
        
        // Token'ı kullanıldı olarak işaretle
        $usedSql = "UPDATE password_resets SET used = 1 WHERE reset_id = ?";
        $usedStmt = $db->prepare($usedSql);
        $usedStmt->execute([$reset['reset_id']]);
        
        $this->redirect('/login?success=password_reset');
    }
}