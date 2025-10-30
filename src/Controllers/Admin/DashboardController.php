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
        $productModel = $this->loadModel('Product');
        
        // Kullanıcı sayısı
        $users = $userModel->getAllUsers();
        $userCount = count($users);
        
        // Sipariş istatistikleri
        $stmt = $this->db->query("SELECT COUNT(*) as count FROM orders WHERE status = 'completed'");
        $orderCount = $stmt->fetch()['count'];
        
        // Toplam gelir (completed siparişler)
        $stmt = $this->db->query("SELECT SUM(total_amount) as revenue FROM orders WHERE status = 'completed'");
        $totalRevenue = $stmt->fetch()['revenue'] ?? 0;
        
        // Ortalama sipariş değeri
        $avgOrderValue = $orderCount > 0 ? ($totalRevenue / $orderCount) : 0;
        
        $data = [
            'title' => 'Admin Paneli - Anasayfa',
            'userCount' => $userCount,
            'orderCount' => $orderCount,
            'totalRevenue' => number_format($totalRevenue, 2),
            'avgOrderValue' => number_format($avgOrderValue, 2)
        ];

        // admin.php layout'unu kullanarak 'admin/dashboard' view'ini render et
        $this->render('admin/dashboard', $data, 'admin');
    }

    /**
     * AJAX: Son 30 günün günlük satış verilerini döner (Line Chart için).
     */
    public function getSalesData() {
        header('Content-Type: application/json');
        
        try {
            $stmt = $this->db->query("
                SELECT 
                    DATE(created_at) as date,
                    SUM(total_amount) as revenue
                FROM orders
                WHERE status = 'completed' 
                AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            ");
            
            $data = $stmt->fetchAll(\PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
        exit;
    }

    /**
     * AJAX: En çok satılan 5 ürünü döner (Bar Chart için).
     */
    public function getTopProducts() {
        header('Content-Type: application/json');
        
        try {
            $stmt = $this->db->query("
                SELECT 
                    p.title,
                    COUNT(oi.product_id) as sales_count
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                JOIN orders o ON oi.order_id = o.order_id
                WHERE o.status = 'completed'
                GROUP BY oi.product_id, p.title
                ORDER BY sales_count DESC
                LIMIT 5
            ");
            
            $data = $stmt->fetchAll(\PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
        exit;
    }

    /**
     * AJAX: Son 30 günün günlük yeni üye sayılarını döner.
     */
    public function getUserStats() {
        header('Content-Type: application/json');
        
        try {
            $stmt = $this->db->query("
                SELECT 
                    DATE(created_at) as date,
                    COUNT(*) as new_users
                FROM users
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                GROUP BY DATE(created_at)
                ORDER BY date ASC
            ");
            
            $data = $stmt->fetchAll(\PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
        exit;
    }

    /**
     * AJAX: Sipariş durumlarının dağılımını döner (Pie Chart için).
     */
    public function getOrderStats() {
        header('Content-Type: application/json');
        
        try {
            $stmt = $this->db->query("
                SELECT 
                    status,
                    COUNT(*) as count
                FROM orders
                GROUP BY status
            ");
            
            $data = $stmt->fetchAll(\PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'data' => $data
            ]);
        } catch (\Exception $e) {
            echo json_encode([
                'success' => false,
                'error' => $e->getMessage()
            ]);
        }
        exit;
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