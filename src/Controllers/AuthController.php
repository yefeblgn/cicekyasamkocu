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
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';

        $success = Auth::login($email, $password);

        if ($success) {
            // Giriş başarılı. Rolüne göre yönlendir.
            if (Auth::isAdmin()) {
                $this->redirect('/admin');
            } else {
                $this->redirect('/account');
            }
        } else {
            // Hata mesajı (Session ile 'flash message' olarak eklenebilir)
            $this->redirect('/login?error=1');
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
        $firstName = $_POST['first_name'] ?? '';
        $lastName = $_POST['last_name'] ?? '';
        $email = $_POST['email'] ?? '';
        $password = $_POST['password'] ?? '';
        $passwordConfirm = $_POST['password_confirm'] ?? '';

        // --- Basit Validasyon ---
        if (empty($firstName) || empty($email) || $password !== $passwordConfirm) {
            // Hata
            $this->redirect('/register?error=validation');
            return;
        }
        
        if (strlen($password) < 6) {
             $this->redirect('/register?error=password_length');
             return;
        }
        
        if ($this->userModel->findByEmail($email)) {
            $this->redirect('/register?error=email_exists');
            return;
        }
        // --- Validasyon Bitiş ---

        $newUserId = $this->userModel->create($firstName, $lastName, $email, $password);

        if ($newUserId) {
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
}