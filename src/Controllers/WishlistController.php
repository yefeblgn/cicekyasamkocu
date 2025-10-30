<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Auth;
use PDO;

/**
 * WishlistController - Favori Ürün Yönetimi
 */
class WishlistController extends Controller {
    
    public function __construct() {
        parent::__construct();
    }
    
    /**
     * Wishlist sayfası - GET /account/wishlist
     */
    public function index() {
        // Giriş kontrolü
        if (!Auth::check()) {
            header('Location: /login?redirect=account/wishlist');
            exit;
        }
        
        $userId = Auth::getUserId();
        $wishlistItems = $this->getWishlistItems($userId);
        
        $this->render('account/wishlist', [
            'title' => 'Favorilerim - ' . APP_NAME,
            'wishlistItems' => $wishlistItems,
            'itemCount' => count($wishlistItems)
        ]);
    }
    
    /**
     * Favorilere ekle - POST /api/wishlist/add
     */
    public function add() {
        $this->requirePostMethod();
        
        // Giriş kontrolü
        if (!Auth::check()) {
            $this->jsonResponse(['error' => 'Giriş yapmanız gerekiyor'], 401);
            return;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['product_id'])) {
            $this->jsonResponse(['error' => 'Product ID gerekli'], 400);
            return;
        }
        
        $productId = (int)$input['product_id'];
        $userId = Auth::getUserId();
        
        // Ürün var mı kontrol et
        if (!$this->productExists($productId)) {
            $this->jsonResponse(['error' => 'Ürün bulunamadı'], 404);
            return;
        }
        
        // Zaten favorilerde mi kontrol et
        if ($this->isInWishlist($userId, $productId)) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'Bu ürün zaten favorilerinizde',
                'in_wishlist' => true
            ]);
            return;
        }
        
        // Favorilere ekle
        $sql = "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $productId]);
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Ürün favorilere eklendi',
            'in_wishlist' => true
        ]);
    }
    
    /**
     * Favorilerden çıkar - POST /api/wishlist/remove
     */
    public function remove() {
        $this->requirePostMethod();
        
        if (!Auth::check()) {
            $this->jsonResponse(['error' => 'Giriş yapmanız gerekiyor'], 401);
            return;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!isset($input['product_id'])) {
            $this->jsonResponse(['error' => 'Product ID gerekli'], 400);
            return;
        }
        
        $productId = (int)$input['product_id'];
        $userId = Auth::getUserId();
        
        $sql = "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $productId]);
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Ürün favorilerden çıkarıldı',
            'in_wishlist' => false
        ]);
    }
    
    /**
     * Favori toggle - POST /api/wishlist/toggle
     */
    public function toggle() {
        $this->requirePostMethod();
        
        if (!Auth::check()) {
            $this->jsonResponse(['error' => 'Giriş yapmanız gerekiyor'], 401);
            return;
        }
        
        $input = json_decode(file_get_contents('php://input'), true);
        $productId = (int)$input['product_id'];
        $userId = Auth::getUserId();
        
        // Favorilerde mi kontrol et
        if ($this->isInWishlist($userId, $productId)) {
            // Çıkar
            $sql = "DELETE FROM wishlist WHERE user_id = ? AND product_id = ?";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$userId, $productId]);
            
            $this->jsonResponse([
                'success' => true,
                'action' => 'removed',
                'message' => 'Favorilerden çıkarıldı',
                'in_wishlist' => false
            ]);
        } else {
            // Ekle
            $sql = "INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)";
            $stmt = $this->db->prepare($sql);
            $stmt->execute([$userId, $productId]);
            
            $this->jsonResponse([
                'success' => true,
                'action' => 'added',
                'message' => 'Favorilere eklendi',
                'in_wishlist' => true
            ]);
        }
    }
    
    /**
     * Favori listesini getir - GET /api/wishlist
     */
    public function getWishlist() {
        if (!Auth::check()) {
            $this->jsonResponse(['error' => 'Giriş yapmanız gerekiyor'], 401);
            return;
        }
        
        $userId = Auth::getUserId();
        $items = $this->getWishlistItems($userId);
        
        $this->jsonResponse([
            'success' => true,
            'items' => $items,
            'count' => count($items)
        ]);
    }
    
    /**
     * Ürün favoride mi kontrol et - GET /api/wishlist/check?product_id=X
     */
    public function check() {
        if (!Auth::check()) {
            $this->jsonResponse(['in_wishlist' => false]);
            return;
        }
        
        $productId = isset($_GET['product_id']) ? (int)$_GET['product_id'] : 0;
        $userId = Auth::getUserId();
        
        $inWishlist = $this->isInWishlist($userId, $productId);
        
        $this->jsonResponse([
            'in_wishlist' => $inWishlist
        ]);
    }
    
    /**
     * Tüm favorileri temizle - POST /api/wishlist/clear
     */
    public function clear() {
        $this->requirePostMethod();
        
        if (!Auth::check()) {
            $this->jsonResponse(['error' => 'Giriş yapmanız gerekiyor'], 401);
            return;
        }
        
        $userId = Auth::getUserId();
        
        $sql = "DELETE FROM wishlist WHERE user_id = ?";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId]);
        
        $this->jsonResponse([
            'success' => true,
            'message' => 'Tüm favoriler temizlendi'
        ]);
    }
    
    // ========== PRIVATE HELPER METHODS ==========
    
    /**
     * Kullanıcının wishlist itemlerini getir
     */
    private function getWishlistItems(int $userId): array {
        $sql = "SELECT 
                    w.wishlist_id,
                    w.product_id,
                    w.added_at,
                    p.title,
                    p.type,
                    p.price,
                    p.cover_image,
                    p.description
                FROM wishlist w
                INNER JOIN products p ON w.product_id = p.product_id
                WHERE w.user_id = ?
                ORDER BY w.added_at DESC";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId]);
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /**
     * Ürün favorilerde mi kontrol et
     */
    private function isInWishlist(int $userId, int $productId): bool {
        $sql = "SELECT 1 FROM wishlist WHERE user_id = ? AND product_id = ? LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$userId, $productId]);
        
        return (bool)$stmt->fetch();
    }
    
    /**
     * Ürün var mı kontrol et
     */
    private function productExists(int $productId): bool {
        $sql = "SELECT 1 FROM products WHERE product_id = ? AND is_active = 1 LIMIT 1";
        $stmt = $this->db->prepare($sql);
        $stmt->execute([$productId]);
        
        return (bool)$stmt->fetch();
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
