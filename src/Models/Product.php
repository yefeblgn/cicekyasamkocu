<?php
declare(strict_types=1);

/**
 * Product Modeli
 * 'products' ve 'product_files' tablolarını yönetir.
 */
class Product {
    
    /** @var \PDO Veritabanı bağlantı nesnesi */
    protected $db;

    public function __construct(\PDO $db) {
        $this->db = $db;
    }

    /**
     * ID'ye göre tek bir ürünü çeker.
     * @param int $id
     * @return array|false
     */
    public function findById(int $id) {
        $stmt = $this->db->prepare("SELECT * FROM products WHERE product_id = ?");
        $stmt->execute([$id]);
        return $stmt->fetch();
    }

    /**
     * Mağaza sayfası için yayında olan ve demo olmayan tüm ürünleri listeler.
     * @return array
     */
    public function getPublishedProducts(): array {
        $stmt = $this->db->query(
            "SELECT * FROM products 
             WHERE is_published = 1 AND is_demo = 0 
             ORDER BY created_at DESC"
        );
        return $stmt->fetchAll();
    }

    /**
     * Demo sayfaları için yayında olan demo ürünleri (video veya ebook) listeler.
     * @param string $type 'video' veya 'ebook'
     * @return array
     */
    public function getDemoProducts(string $type): array {
        $stmt = $this->db->prepare(
            "SELECT * FROM products 
             WHERE is_published = 1 AND is_demo = 1 AND type = ? 
             ORDER BY created_at DESC"
        );
        $stmt->execute([$type]);
        return $stmt->fetchAll();
    }

    /**
     * Bir ürüne (kursa) ait tüm dosyaları (bölümleri) çeker.
     * @param int $productId
     * @return array
     */
    public function getFilesByProductId(int $productId): array {
        $stmt = $this->db->prepare(
            "SELECT * FROM product_files 
             WHERE product_id = ? 
             ORDER BY sort_order ASC, file_title ASC"
        );
        $stmt->execute([$productId]);
        return $stmt->fetchAll();
    }
    
    /**
     * Bir kullanıcının belirli bir ürünü satın alıp almadığını kontrol eder.
     * "Satın Alınanlar" kütüphanesine erişim için kullanılır.
     * @param int $userId
     * @param int $productId
     * @return bool
     */
    public function checkPurchase(int $userId, int $productId): bool {
        $stmt = $this->db->prepare(
            "SELECT 1 FROM user_purchases WHERE user_id = ? AND product_id = ?"
        );
        $stmt->execute([$userId, $productId]);
        return (bool) $stmt->fetch();
    }

    // --- Admin Paneli Metotları ---

    /**
     * Admin paneli için tüm ürünleri (taslak/yayında) listeler.
     * @return array
     */
    public function getAllProducts(): array {
        $stmt = $this->db->query("SELECT * FROM products ORDER BY created_at DESC");
        return $stmt->fetchAll();
    }

    /**
     * Yeni bir ürün oluşturur (Admin).
     * @param array $data Ürün verilerini içeren dizi (örn: ['title' => '...', 'price' => 199.90, ...])
     * @return string Yeni ürünün ID'si
     */
    public function create(array $data): string {
        $stmt = $this->db->prepare(
            "INSERT INTO products (title, description, type, price, cover_image_url, is_demo, is_published) 
             VALUES (:title, :description, :type, :price, :cover_image_url, :is_demo, :is_published)"
        );
        $stmt->execute([
            ':title'           => $data['title'],
            ':description'     => $data['description'],
            ':type'            => $data['type'],
            ':price'           => $data['price'],
            ':cover_image_url' => $data['cover_image_url'] ?? null,
            ':is_demo'         => $data['is_demo'] ?? 0,
            ':is_published'    => $data['is_published'] ?? 0,
        ]);
        return $this->db->lastInsertId();
    }

    /**
     * Mevcut bir ürünü günceller (Admin).
     * @param int $id
     * @param array $data
     * @return bool
     */
    public function update(int $id, array $data): bool {
         $stmt = $this->db->prepare(
            "UPDATE products SET 
                title = :title, 
                description = :description, 
                type = :type, 
                price = :price, 
                cover_image_url = :cover_image_url, 
                is_demo = :is_demo, 
                is_published = :is_published
             WHERE product_id = :product_id"
        );
        return $stmt->execute([
            ':title'           => $data['title'],
            ':description'     => $data['description'],
            ':type'            => $data['type'],
            ':price'           => $data['price'],
            ':cover_image_url' => $data['cover_image_url'] ?? null,
            ':is_demo'         => $data['is_demo'] ?? 0,
            ':is_published'    => $data['is_published'] ?? 0,
            ':product_id'      => $id,
        ]);
    }
}