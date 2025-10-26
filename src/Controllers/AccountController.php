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
     * Hesap anasayfası, kütüphaneye yönlendirir.
     */
    public function index() {
        $this->redirect('/account/library');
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