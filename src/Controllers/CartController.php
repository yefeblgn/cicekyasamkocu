<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Auth;
use PDO;

/**
 * CartController - Sepet Yönetimi
 * SessionStorage + Database Hybrid
 */
class CartController extends Controller {
    
    public function __construct() {
        parent::__construct();
    }
    
    /**
     * Sepet sayfası - GET /cart
     */
    public function index() {
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        // Sepet içeriğini getir
        $cartItems = $this->getCartItems($userId, $sessionId);
        
        // Toplam hesapla
        $total = 0;
        foreach ($cartItems as &$item) {
            $item['subtotal'] = $item['price_at_add'] * $item['quantity'];
            $total += $item['subtotal'];
        }
        
        $this->render('cart', [
            'title' => 'Sepetim - ' . APP_NAME,
            'cartItems' => $cartItems,
            'total' => $total,
            'itemCount' => count($cartItems)
        ]);
    }
    
    /**
     * Sepete ürün ekle - POST /api/cart/add
     */
    public function add() {
        $this->requirePostMethod();
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['product_id'])) {
            $this->jsonResponse(['error' => 'Product ID gerekli'], 400);
            return;
        }
        
        $productId = (int)$input['product_id'];
        $quantity = isset($input['quantity']) ? (int)$input['quantity'] : 1;
        
        // Ürün var mı kontrol et
        $product = $this->getProduct($productId);
        if (!$product) {
            $this->jsonResponse(['error' => 'Ürün bulunamadı'], 404);
            return;
        }
        
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        // Sepette zaten var mı kontrol et
        $existingItem = $this->getCartItem($userId, $sessionId, $productId);
        
        if ($existingItem) {
            // Miktarı artır
            $newQuantity = $existingItem['quantity'] + $quantity;
            $this->updateCartItemQuantity($existingItem['cart_id'], $newQuantity);
            
            $this->jsonResponse([
                'success' => true,
                'message' => 'Sepet güncellendi',
                'action' => 'updated',
                'quantity' => $newQuantity
            ]);
        } else {
            // Yeni item ekle
            $cartId = $this->addCartItem($userId, $sessionId, $productId, $quantity, $product['price']);
            
            $this->jsonResponse([
                'success' => true,
                'message' => 'Ürün sepete eklendi',
                'action' => 'added',
                'cart_id' => $cartId,
                'quantity' => $quantity
            ]);
        }
    }
    
    /**
     * Sepetten ürün çıkar - POST /api/cart/remove
     */
    public function remove() {
        $this->requirePostMethod();
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['product_id'])) {
            $this->jsonResponse(['error' => 'Product ID gerekli'], 400);
            return;
        }
        
        $productId = (int)$input['product_id'];
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        $sql = "DELETE FROM shopping_cart 
                WHERE product_id = ? 
                AND (user_id = ? OR session_id = ?)";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$productId, $userId, $sessionId]);
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Ürün sepetten çıkarıldı'
        ]);
    }
    
    /**
     * Sepet miktarını güncelle - POST /api/cart/update
     */
    public function update() {
        $this->requirePostMethod();
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['product_id']) || !isset($input['quantity'])) {
            $this->jsonResponse(['error' => 'Product ID ve quantity gerekli'], 400);
            return;
        }
        
        $productId = (int)$input['product_id'];
        $quantity = (int)$input['quantity'];
        
        if ($quantity < 1) {
            $this->jsonResponse(['error' => 'Miktar en az 1 olmalı'], 400);
            return;
        }
        
        if ($quantity > 99) {
            $this->jsonResponse(['error' => 'Maksimum miktar 99'], 400);
            return;
        }
        
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        $sql = "UPDATE shopping_cart 
                SET quantity = ?, updated_at = NOW() 
                WHERE product_id = ? 
                AND (user_id = ? OR session_id = ?)";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$quantity, $productId, $userId, $sessionId]);
        
        // Yeni toplam hesapla
        $cartItems = $this->getCartItems($userId, $sessionId);
        $total = 0;
        foreach ($cartItems as $item) {
            $total += $item['price_at_add'] * $item['quantity'];
        }
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Miktar güncellendi',
            'quantity' => $quantity,
            'total' => $total
        ]);
    }
    
    /**
     * Sepet içeriğini getir - GET /api/cart
     */
    public function getCart() {
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        $cartItems = $this->getCartItems($userId, $sessionId);
        
        $total = 0;
        foreach ($cartItems as &$item) {
            $item['subtotal'] = $item['price_at_add'] * $item['quantity'];
            $total += $item['subtotal'];
        }
        
        $this->jsonResponse([
            'success' => true,
            'items' => $cartItems,
            'total' => $total,
            'count' => count($cartItems)
        ]);
    }
    
    /**
     * Sepeti temizle - POST /api/cart/clear
     */
    public function clear() {
        $this->requirePostMethod();
        
        $userId = Auth::getUserId();
        $sessionId = $this->getSessionId();
        
        $sql = "DELETE FROM shopping_cart 
                WHERE user_id = ? OR session_id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $sessionId]);
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Sepet temizlendi'
        ]);
    }
    
    /**
     * Kullanıcı login olduğunda session sepetini birleştir
     */
    public function mergeCarts(int $userId, string $sessionId) {
        // Session'daki sepet itemlerini user'a aktar
        $sql = "UPDATE shopping_cart 
                SET user_id = ?, session_id = ? 
                WHERE session_id = ? AND user_id IS NULL";
        
        $newSessionId = $sessionId . '_merged';
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $newSessionId, $sessionId]);
        
        // Duplicate'leri birleştir
        $this->mergeDuplicateItems($userId);
    }
    
    // ========== PRIVATE HELPER METHODS ==========
    
    /**
     * Sepet itemlerini getir
     */
    private function getCartItems($userId, string $sessionId): array {
        $sql = "SELECT 
                    c.cart_id,
                    c.product_id,
                    c.quantity,
                    c.price_at_add,
                    p.title,
                    p.type,
                    p.price,
                    p.cover_image
                FROM shopping_cart c
                INNER JOIN products p ON c.product_id = p.product_id
                WHERE (c.user_id = ? OR c.session_id = ?)
                ORDER BY c.created_at DESC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $sessionId]);
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /**
     * Tek bir sepet itemini getir
     */
    private function getCartItem($userId, string $sessionId, int $productId): ?array {
        $sql = "SELECT * FROM shopping_cart 
                WHERE product_id = ? 
                AND (user_id = ? OR session_id = ?)
                LIMIT 1";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$productId, $userId, $sessionId]);
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result ?: null;
    }
    
    /**
     * Sepete item ekle
     */
    private function addCartItem($userId, string $sessionId, int $productId, int $quantity, float $price): int {
        $sql = "INSERT INTO shopping_cart 
                (user_id, session_id, product_id, quantity, price_at_add) 
                VALUES (?, ?, ?, ?, ?)";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $sessionId, $productId, $quantity, $price]);
        
        return (int)$this->db->lastInsertId();
    }
    
    /**
     * Sepet item miktarını güncelle
     */
    private function updateCartItemQuantity(int $cartId, int $quantity): void {
        $sql = "UPDATE shopping_cart 
                SET quantity = ?, updated_at = NOW() 
                WHERE cart_id = ?";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$quantity, $cartId]);
    }
    
    /**
     * Ürünü getir
     */
    private function getProduct(int $productId): ?array {
        $sql = "SELECT product_id, title, price, type 
                FROM products 
                WHERE product_id = ? AND is_active = 1 
                LIMIT 1";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$productId]);
        
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result ?: null;
    }
    
    /**
     * Session ID'yi al veya oluştur
     */
    private function getSessionId(): string {
        if (!isset($_SESSION['cart_session_id'])) {
            $_SESSION['cart_session_id'] = bin2hex(random_bytes(16));
        }
        return $_SESSION['cart_session_id'];
    }
    
    /**
     * Duplicate itemleri birleştir (login sonrası)
     */
    private function mergeDuplicateItems(int $userId): void {
        $sql = "SELECT product_id, SUM(quantity) as total_quantity
                FROM shopping_cart
                WHERE user_id = ?
                GROUP BY product_id
                HAVING COUNT(*) > 1";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId]);
        $duplicates = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        foreach ($duplicates as $dup) {
            // İlk kaydı güncelle
            $updateSql = "UPDATE shopping_cart 
                         SET quantity = ? 
                         WHERE user_id = ? AND product_id = ? 
                         LIMIT 1";
            $updateStmt = $this->db->prepare($updateSql);
            $updateStmt->execute([$dup['total_quantity'], $userId, $dup['product_id']]);
            
            // Diğerlerini sil
            $deleteSql = "DELETE FROM shopping_cart 
                         WHERE user_id = ? AND product_id = ? 
                         AND cart_id NOT IN (
                             SELECT cart_id FROM (
                                 SELECT cart_id FROM shopping_cart 
                                 WHERE user_id = ? AND product_id = ? 
                                 ORDER BY created_at ASC 
                                 LIMIT 1
                             ) tmp
                         )";
            $deleteStmt = $this->db->prepare($deleteSql);
            $deleteStmt->execute([$userId, $dup['product_id'], $userId, $dup['product_id']]);
        }
    }
    
    /**
     * POST method kontrolü
     */
    private function requirePostMethod(): void {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            $this->jsonResponse(['error' => 'Method not allowed'], 405);
            exit;
        }
    }
    
    /**
     * JSON response helper
     */
    private function jsonResponse(array $data, int $statusCode = 200): void {
        http_response_code($statusCode);
        header('Content-Type: application/json');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }
}
