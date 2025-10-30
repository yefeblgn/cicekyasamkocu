<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use PDO;

/**
 * SearchController - Arama ve Filtreleme
 */
class SearchController extends Controller {
    
    private PDO $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    /**
     * AJAX Arama - GET /api/search
     */
    public function search() {
        $query = isset($_GET['q']) ? trim($_GET['q']) : '';
        $type = isset($_GET['type']) ? $_GET['type'] : 'all';
        $minPrice = isset($_GET['min_price']) ? (float)$_GET['min_price'] : 0;
        $maxPrice = isset($_GET['max_price']) ? (float)$_GET['max_price'] : 99999;
        $sort = isset($_GET['sort']) ? $_GET['sort'] : 'newest';
        $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 20;
        
        if (strlen($query) < 2) {
            $this->jsonResponse([
                'success' => false,
                'message' => 'En az 2 karakter girin',
                'results' => []
            ]);
            return;
        }
        
        // Arama yap
        $results = $this->performSearch($query, $type, $minPrice, $maxPrice, $sort, $limit);
        
        // Arama logla
        $this->logSearch($query, count($results), [
            'type' => $type,
            'min_price' => $minPrice,
            'max_price' => $maxPrice,
            'sort' => $sort
        ]);
        
        $this->jsonResponse([
            'success' => true,
            'query' => $query,
            'count' => count($results),
            'results' => $results
        ]);
    }
    
    /**
     * Arama işlemi
     */
    private function performSearch(string $query, string $type, float $minPrice, float $maxPrice, string $sort, int $limit): array {
        $sql = "SELECT 
                    product_id,
                    title,
                    description,
                    type,
                    price,
                    cover_image,
                    duration_minutes,
                    created_at
                FROM products 
                WHERE is_active = 1 
                AND (title LIKE ? OR description LIKE ?)";
        
        $params = ["%$query%", "%$query%"];
        
        // Type filtresi
        if ($type !== 'all') {
            $sql .= " AND type = ?";
            $params[] = $type;
        }
        
        // Fiyat filtresi
        $sql .= " AND price BETWEEN ? AND ?";
        $params[] = $minPrice;
        $params[] = $maxPrice;
        
        // Sıralama
        switch ($sort) {
            case 'price_asc':
                $sql .= " ORDER BY price ASC";
                break;
            case 'price_desc':
                $sql .= " ORDER BY price DESC";
                break;
            case 'title':
                $sql .= " ORDER BY title ASC";
                break;
            case 'oldest':
                $sql .= " ORDER BY created_at ASC";
                break;
            case 'newest':
            default:
                $sql .= " ORDER BY created_at DESC";
                break;
        }
        
        $sql .= " LIMIT ?";
        $params[] = $limit;
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }
    
    /**
     * Arama logla
     */
    private function logSearch(string $query, int $resultsCount, array $filters): void {
        try {
            $userId = \Core\Auth::check() ? \Core\Auth::getUserId() : null;
            $userIp = $_SERVER['REMOTE_ADDR'] ?? null;
            
            $sql = "INSERT INTO search_logs 
                    (user_id, search_query, results_count, filters_applied, user_ip) 
                    VALUES (?, ?, ?, ?, ?)";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                $userId,
                $query,
                $resultsCount,
                json_encode($filters),
                $userIp
            ]);
        } catch (\Exception $e) {
            // Sessizce geç
            error_log("Search log error: " . $e->getMessage());
        }
    }
    
    /**
     * Popüler aramalar - GET /api/search/popular
     */
    public function popularSearches() {
        $sql = "SELECT search_query, COUNT(*) as search_count
                FROM search_logs
                WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                GROUP BY search_query
                ORDER BY search_count DESC
                LIMIT 10";
        
        $stmt = $this->db->query($sql);
        $results = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $this->jsonResponse([
            'success' => true,
            'popular_searches' => $results
        ]);
    }
    
    /**
     * Autocomplete önerileri - GET /api/search/suggestions
     */
    public function suggestions() {
        $query = isset($_GET['q']) ? trim($_GET['q']) : '';
        
        if (strlen($query) < 2) {
            $this->jsonResponse(['suggestions' => []]);
            return;
        }
        
        $sql = "SELECT DISTINCT title
                FROM products
                WHERE is_active = 1
                AND title LIKE ?
                LIMIT 5";
        
        $stmt = $this->db->prepare($sql);
        $stmt->execute(["%$query%"]);
        
        $suggestions = array_column($stmt->fetchAll(PDO::FETCH_ASSOC), 'title');
        
        $this->jsonResponse([
            'suggestions' => $suggestions
        ]);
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
