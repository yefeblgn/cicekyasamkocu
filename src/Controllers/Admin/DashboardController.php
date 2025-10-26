<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use Core\Controller;
use Core\Auth;

class DashboardController extends Controller {

    /**
     * Admin Controller'larının başında admin yetkisini kontrol et.
     */
    public function __construct() {
        parent::__construct();
        Auth::protectAdmin('/login'); // Admin değilse /login'e yolla
    }

    /**
     * Admin panelinin anasayfasını gösterir (Dashboard).
     * İstatistikleri (toplam üye, sipariş vb.) modellerden çeker.
     */
    public function index() {
        // İstatistikleri çekmek için ilgili modelleri yükle
        $userModel = $this->loadModel('User');
        $orderModel = $this->loadModel('Order');
        // Not: OrderModel'de getAllOrders() metoduna ihtiyacımız olacak.
        // Şimdilik sadece User sayısını alalım:
        
        $users = $userModel->getAllUsers();
        
        $data = [
            'title' => 'Admin Paneli - Anasayfa',
            'userCount' => count($users)
            // 'orderCount' => $orderModel->getOrderCount(), // (Model'e eklenebilir)
            // 'totalRevenue' => $orderModel->getTotalRevenue(), // (Model'e eklenebilir)
        ];

        // admin.php layout'unu kullanarak 'admin/dashboard' view'ini render et
        $this->render('admin/dashboard', $data, 'admin');
    }

    /**
     * 'site_content' tablosundaki tüm verileri yönetmek için ayarlar sayfasını gösterir.
     */
    public function settings() {
        // Doğrudan veritabanı bağlantısını kullanarak tüm içerikleri çek
        $stmt = $this->db->query("SELECT * FROM site_content ORDER BY description ASC");
        $contents = $stmt->fetchAll();

        $data = [
            'title' => 'Genel Site Ayarları',
            'contents' => $contents
        ];
        
        $this->render('admin/settings', $data, 'admin');
    }

    /**
     * Site ayarları formundan gelen POST isteğini işler.
     */
    public function updateSettings() {
        // Formdan 'content' dizisi olarak gelen verileri al
        if (!isset($_POST['content']) || !is_array($_POST['content'])) {
            $this->redirect('/admin/settings');
        }

        $contents = $_POST['content'];

        try {
            $this->db->beginTransaction();

            $stmt = $this->db->prepare(
                "UPDATE site_content SET content_value = ? WHERE content_key = ?"
            );

            foreach ($contents as $key => $value) {
                // Not: Burada 'image_url' tipi için dosya yükleme işlemi de yapılmalı.
                // Şimdilik sadece metin güncellemeyi yapıyoruz.
                $stmt->execute([$value, $key]);
            }
            
            $this->db->commit();
            
            // Başarı mesajı (Session flash message ile yapılabilir)
            
        } catch (\Exception $e) {
            $this->db->rollBack();
            // Hata mesajı
        }

        $this->redirect('/admin/settings');
    }
}