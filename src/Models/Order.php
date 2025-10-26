<?php
declare(strict_types=1);

/**
 * Order Modeli
 * Siparişler, sipariş kalemleri ve satın alımları yönetir.
 */
class Order {
    
    /** @var \PDO Veritabanı bağlantı nesnesi */
    protected $db;

    public function __construct(\PDO $db) {
        $this->db = $db;
    }

    /**
     * Ödeme işlemi başladığında 'pending' (beklemede) durumunda yeni bir sipariş oluşturur.
     * Bu işlem bir 'transaction' içindedir.
     * @param int $userId Satın alan kullanıcı ID'si
     * @param array $cartItems Sepetteki ürünler (örn: [['id' => 1, 'price' => 100], ['id' => 2, 'price' => 50]])
     * @param float $totalAmount Toplam tutar
     * @param string $customerName Müşteri adı
     * @param string $customerEmail Müşteri e-postası
     * @return string|false Başarılıysa yeni sipariş ID'si, başarısızsa false
     */
    public function createPendingOrder(int $userId, array $cartItems, float $totalAmount, string $customerName, string $customerEmail) {
        try {
            $this->db->beginTransaction();

            // 1. Ana sipariş kaydını (orders) oluştur
            $stmt = $this->db->prepare(
                "INSERT INTO orders (user_id, total_amount, status, customer_name, customer_email) 
                 VALUES (?, ?, 'pending', ?, ?)"
            );
            $stmt->execute([$userId, $totalAmount, $customerName, $customerEmail]);
            $orderId = $this->db->lastInsertId();

            // 2. Sipariş kalemlerini (order_items) ekle
            $itemStmt = $this->db->prepare(
                "INSERT INTO order_items (order_id, product_id, price_at_purchase) 
                 VALUES (?, ?, ?)"
            );
            foreach ($cartItems as $item) {
                $itemStmt->execute([
                    $orderId, 
                    $item['id'], 
                    $item['price']
                ]);
            }

            // 3. Değişiklikleri onayla
            $this->db->commit();
            return $orderId;

        } catch (\Exception $e) {
            // Hata olursa tüm işlemleri geri al
            $this->db->rollBack();
            // Hata günlüğü tutulabilir (logging)
            return false;
        }
    }
    
    /**
     * Iyzico'dan yanıt geldikten sonra siparişin durumunu günceller.
     * @param int $orderId
     * @param string $status 'completed' veya 'failed'
     * @param string|null $transactionId Iyzico'dan dönen işlem ID'si
     * @return bool
     */
    public function updateOrderStatus(int $orderId, string $status, ?string $transactionId = null): bool {
        $stmt = $this->db->prepare(
            "UPDATE orders SET status = ?, transaction_id = ? WHERE order_id = ?"
        );
        return $stmt->execute([$status, $transactionId, $orderId]);
    }
    
    /**
     * Ödeme 'completed' (tamamlandı) olduğunda,
     * kullanıcının 'user_purchases' tablosuna erişim haklarını ekler.
     * @param int $orderId
     * @return bool
     */
    public function grantPurchaseAccess(int $orderId): bool {
        // Önce siparişin user_id'sini ve kalemlerini al
        $order = $this->findById($orderId);
        if (!$order || !$order['user_id']) return false;
        
        $userId = (int)$order['user_id'];
        
        $items = $this->getOrderItems($orderId);
        if (empty($items)) return false;

        // Her bir ürünü kullanıcının kütüphanesine ekle
        $stmt = $this->db->prepare(
            "INSERT IGNORE INTO user_purchases (user_id, product_id, order_id) 
             VALUES (?, ?, ?)"
        );
        
        $success = true;
        foreach ($items as $item) {
            if ($item['product_id']) {
                $stmt->execute([$userId, $item['product_id'], $orderId]);
            }
        }
        return $success;
    }
    
    /**
     * Bir siparişin içindeki ürünleri (kalemleri) getirir.
     * @param int $orderId
     * @return array
     */
    public function getOrderItems(int $orderId): array {
        $stmt = $this->db->prepare("SELECT * FROM order_items WHERE order_id = ?");
        $stmt->execute([$orderId]);
        return $stmt->fetchAll();
    }

    /**
     * ID'ye göre tek bir siparişi bulur.
     * @param int $orderId
     * @return array|false
     */
    public function findById(int $orderId) {
        $stmt = $this->db->prepare("SELECT * FROM orders WHERE order_id = ?");
        $stmt->execute([$orderId]);
        return $stmt->fetch();
    }

    /**
     * "Siparişlerim" sayfası için bir kullanıcının tüm siparişlerini listeler.
     * @param int $userId
     * @return array
     */
    public function getOrdersByUserId(int $userId): array {
        $stmt = $this->db->prepare(
            "SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC"
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
    
    /**
     * "Satın Alınanlar" (Kütüphane) sayfası için bir kullanıcının
     * erişim hakkı olan tüm ürünleri listeler.
     * @param int $userId
     * @return array
     */
    public function getPurchasedProductsByUserId(int $userId): array {
        $stmt = $this->db->prepare(
            "SELECT p.* FROM products p
             JOIN user_purchases up ON p.product_id = up.product_id
             WHERE up.user_id = ?
             ORDER BY p.title ASC"
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }
}