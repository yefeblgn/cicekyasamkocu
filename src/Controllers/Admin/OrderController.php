<?php
declare(strict_types=1);

namespace App\Controllers\Admin;

use Core\Controller;
use Core\Auth;

class OrderController extends Controller {

    private $orderModel;

    public function __construct() {
        parent::__construct();
        Auth::protectAdmin('/login');
        $this->orderModel = $this->loadModel('Order');
    }

    /**
     * Tüm siparişleri listeler.
     * Not: Order Model'e getAllOrders() metodu eklenmelidir.
     */
    public function index() {
        // Model'e bu metodu eklediğimizi varsayıyoruz:
        // $orders = $this->orderModel->getAllOrders();
        
        // Geçici çözüm (Model'e eklenene kadar):
        $stmt = $this->db->query("SELECT o.*, u.email FROM orders o LEFT JOIN users u ON o.user_id = u.user_id ORDER BY o.created_at DESC");
        $orders = $stmt->fetchAll();
        
        $data = [
            'title' => 'Sipariş Yönetimi',
            'orders' => $orders
        ];
        $this->render('admin/order_list', $data, 'admin');
    }

    /**
     * Tek bir siparişin detayını gösterir.
     */
    public function view() {
        $id = (int) ($_GET['id'] ?? 0);
        if ($id === 0) $this->redirect('/admin/orders');

        $order = $this->orderModel->findById($id);
        if (!$order) $this->redirect('/admin/orders');

        $items = $this->orderModel->getOrderItems($id);

        $data = [
            'title' => "Sipariş Detayı #{$id}",
            'order' => $order,
            'items' => $items
        ];
        
        // Sipariş detayları için bir view (admin/order_view)
        $this->render('admin/order_view', $data, 'admin');
    }
}