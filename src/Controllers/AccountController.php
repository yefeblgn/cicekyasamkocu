<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Auth;

class AccountController extends Controller {
    
    private $orderModel;
    private $productModel;

    public function __construct() {
        parent::__construct();
        Auth::protect('/login'); // Bu controller'ın tamamı korumalı
        $this->orderModel = $this->loadModel('Order');
        $this->productModel = $this->loadModel('Product');
    }

    /**
     * Hesap anasayfası - Profil sayfası
     */
    public function index() {
        $user = Auth::user();
        
        $this->render('account/profile', [
            'title' => 'Profilim',
            'user' => $user
        ], 'main');
    }
    
    /**
     * Profil güncelleme işlemi (POST)
     */
    public function updateProfile() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->redirect('/account');
            return;
        }
        
        $userModel = $this->loadModel('User');
        $userId = Auth::id();
        
        $firstName = trim($_POST['first_name'] ?? '');
        $lastName = trim($_POST['last_name'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $phone = trim($_POST['phone'] ?? '');
        
        // Validasyon
        if (empty($firstName) || empty($lastName) || empty($email)) {
            set_flash_message('error', 'Lütfen tüm zorunlu alanları doldurun.');
            $this->redirect('/account');
            return;
        }
        
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            set_flash_message('error', 'Geçersiz e-posta adresi.');
            $this->redirect('/account');
            return;
        }
        
        // Email başka kullanıcıda var mı?
        $existingUser = $userModel->findByEmail($email);
        if ($existingUser && $existingUser['user_id'] != $userId) {
            set_flash_message('error', 'Bu e-posta adresi başka bir kullanıcı tarafından kullanılıyor.');
            $this->redirect('/account');
            return;
        }
        
        // Güncelle
        $success = $userModel->updateProfile($userId, $firstName, $lastName, $email, $phone);
        
        if ($success) {
            set_flash_message('success', 'Profiliniz başarıyla güncellendi.');
        } else {
            set_flash_message('error', 'Profil güncellenirken bir hata oluştu.');
        }
        
        $this->redirect('/account');
    }
    
    /**
     * Şifre değiştirme işlemi (POST)
     */
    public function changePassword() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->redirect('/account');
            return;
        }
        
        $userModel = $this->loadModel('User');
        $userId = Auth::id();
        
        $currentPassword = $_POST['current_password'] ?? '';
        $newPassword = $_POST['new_password'] ?? '';
        $confirmPassword = $_POST['confirm_password'] ?? '';
        
        // Validasyon
        if (empty($currentPassword) || empty($newPassword) || empty($confirmPassword)) {
            set_flash_message('error', 'Lütfen tüm alanları doldurun.');
            $this->redirect('/account');
            return;
        }
        
        if (strlen($newPassword) < 6) {
            set_flash_message('error', 'Yeni şifre en az 6 karakter olmalıdır.');
            $this->redirect('/account');
            return;
        }
        
        if ($newPassword !== $confirmPassword) {
            set_flash_message('error', 'Yeni şifreler uyuşmuyor.');
            $this->redirect('/account');
            return;
        }
        
        // Mevcut şifreyi doğrula
        $user = $userModel->findById($userId);
        if (!password_verify($currentPassword, $user['password_hash'])) {
            set_flash_message('error', 'Mevcut şifreniz yanlış.');
            $this->redirect('/account');
            return;
        }
        
        // Şifreyi güncelle
        $success = $userModel->changePassword($userId, $newPassword);
        
        if ($success) {
            set_flash_message('success', 'Şifreniz başarıyla değiştirildi.');
        } else {
            set_flash_message('error', 'Şifre değiştirme sırasında bir hata oluştu.');
        }
        
        $this->redirect('/account');
    }

    /**
     * "Satın Aldıklarım" (Kütüphane) sayfasını gösterir.
     */
    public function myLibrary() {
        $userId = Auth::id();
        $products = $this->orderModel->getPurchasedProductsByUserId($userId);
        
        $this->render('account/my_library', [
            'title' => 'Kütüphanem', 
            'products' => $products
        ], 'main');
    }

    /**
     * "Siparişlerim" sayfasını gösterir.
     */
    public function myOrders() {
        $userId = Auth::id();
        $orders = $this->orderModel->getOrdersByUserId($userId);
        
        $this->render('account/my_orders', [
            'title' => 'Siparişlerim', 
            'orders' => $orders
        ], 'main');
    }

    /**
     * Satın alınan bir ürünün (kursun/kitabın) içeriğini gösterir.
     */
    public function viewProduct() {
        $userId = Auth::id();
        $productId = (int) ($_GET['id'] ?? 0);

        // Kullanıcının bu ürüne erişimi var mı?
        $hasAccess = $this->productModel->checkPurchase($userId, $productId);
        
        if (!$hasAccess) {
            // Erişim yoksa kütüphaneye geri yolla
            $this->redirect('/account/library');
            return;
        }

        $product = $this->productModel->findById($productId);
        $files = $this->productModel->getFilesByProductId($productId);

        $this->render('account/view_product', [
            'title' => $product['title'],
            'product' => $product,
            'files' => $files // Kursun bölümleri (video/pdf dosyaları)
        ], 'main');
    }

    // Not: Güvenli dosya indirme (downloadFile) metodu buraya eklenebilir.
    // Bu metod, dosyanın /uploads/ (korumalı) klasöründen okunup
    // PHP tarafından stream edilmesini (akıtılmasını) sağlar.
}