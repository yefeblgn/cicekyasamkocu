<?php
declare(strict_types=1);

namespace App\Controllers;

use Core\Controller;
use Core\Database;
use Core\Auth;
use PDO;

/**
 * NotificationController
 * Kullanıcı bildirimleri yönetimi
 */
class NotificationController extends Controller {
    
    /**
     * Okunmamış bildirimleri getir
     * GET /api/notifications/unread
     */
    public function getUnread() {
        header('Content-Type: application/json');
        
        if (!Auth::check()) {
            echo json_encode(['success' => false, 'message' => 'Giriş gerekli']);
            http_response_code(401);
            return;
        }
        
        $userId = Auth::user()['user_id'];
        
        try {
            $db = Database::getInstance()->getConnection();
            
            $sql = "SELECT 
                        notification_id,
                        type,
                        title,
                        message,
                        is_read,
                        created_at
                    FROM notifications
                    WHERE user_id = ? AND is_read = 0
                    ORDER BY created_at DESC
                    LIMIT 10";
            
            $stmt = $db->prepare($sql);
            $stmt->execute([$userId]);
            $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Okunmamış sayısı
            $countSql = "SELECT COUNT(*) as unread_count 
                         FROM notifications 
                         WHERE user_id = ? AND is_read = 0";
            $countStmt = $db->prepare($countSql);
            $countStmt->execute([$userId]);
            $countResult = $countStmt->fetch(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'notifications' => $notifications,
                'unread_count' => (int)$countResult['unread_count']
            ]);
            
        } catch (\PDOException $e) {
            error_log('Notification fetch error: ' . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Bildirimler yüklenemedi']);
            http_response_code(500);
        }
    }
    
    /**
     * Tüm bildirimleri getir (sayfalama ile)
     * GET /api/notifications?page=1&limit=20
     */
    public function getAll() {
        header('Content-Type: application/json');
        
        if (!Auth::check()) {
            echo json_encode(['success' => false, 'message' => 'Giriş gerekli']);
            http_response_code(401);
            return;
        }
        
        $userId = Auth::user()['user_id'];
        $page = (int)($_GET['page'] ?? 1);
        $limit = (int)($_GET['limit'] ?? 20);
        $offset = ($page - 1) * $limit;
        
        try {
            $db = Database::getInstance()->getConnection();
            
            $sql = "SELECT 
                        notification_id,
                        type,
                        title,
                        message,
                        is_read,
                        read_at,
                        created_at
                    FROM notifications
                    WHERE user_id = ?
                    ORDER BY created_at DESC
                    LIMIT ? OFFSET ?";
            
            $stmt = $db->prepare($sql);
            $stmt->bindValue(1, $userId, PDO::PARAM_INT);
            $stmt->bindValue(2, $limit, PDO::PARAM_INT);
            $stmt->bindValue(3, $offset, PDO::PARAM_INT);
            $stmt->execute();
            $notifications = $stmt->fetchAll(PDO::FETCH_ASSOC);
            
            // Toplam bildirim sayısı
            $countSql = "SELECT COUNT(*) as total FROM notifications WHERE user_id = ?";
            $countStmt = $db->prepare($countSql);
            $countStmt->execute([$userId]);
            $countResult = $countStmt->fetch(PDO::FETCH_ASSOC);
            
            echo json_encode([
                'success' => true,
                'notifications' => $notifications,
                'total' => (int)$countResult['total'],
                'page' => $page,
                'limit' => $limit
            ]);
            
        } catch (\PDOException $e) {
            error_log('Notification fetch error: ' . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Bildirimler yüklenemedi']);
            http_response_code(500);
        }
    }
    
    /**
     * Bildirimi okundu olarak işaretle
     * POST /api/notifications/mark-read
     */
    public function markRead() {
        header('Content-Type: application/json');
        
        if (!Auth::check()) {
            echo json_encode(['success' => false, 'message' => 'Giriş gerekli']);
            http_response_code(401);
            return;
        }
        
        $userId = Auth::user()['user_id'];
        $input = json_decode(file_get_contents('php://input'), true);
        $notificationId = (int)($input['notification_id'] ?? 0);
        
        if ($notificationId === 0) {
            echo json_encode(['success' => false, 'message' => 'Geçersiz bildirim ID']);
            return;
        }
        
        try {
            $db = Database::getInstance()->getConnection();
            
            // Bildirimin kullanıcıya ait olup olmadığını kontrol et
            $checkSql = "SELECT user_id FROM notifications WHERE notification_id = ?";
            $checkStmt = $db->prepare($checkSql);
            $checkStmt->execute([$notificationId]);
            $notification = $checkStmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$notification || $notification['user_id'] != $userId) {
                echo json_encode(['success' => false, 'message' => 'Bildirim bulunamadı']);
                http_response_code(404);
                return;
            }
            
            // Okundu olarak işaretle
            $sql = "UPDATE notifications 
                    SET is_read = 1, read_at = NOW() 
                    WHERE notification_id = ?";
            
            $stmt = $db->prepare($sql);
            $stmt->execute([$notificationId]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Bildirim okundu olarak işaretlendi'
            ]);
            
        } catch (\PDOException $e) {
            error_log('Mark read error: ' . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'İşlem başarısız']);
            http_response_code(500);
        }
    }
    
    /**
     * Tüm bildirimleri okundu olarak işaretle
     * POST /api/notifications/mark-all-read
     */
    public function markAllRead() {
        header('Content-Type: application/json');
        
        if (!Auth::check()) {
            echo json_encode(['success' => false, 'message' => 'Giriş gerekli']);
            http_response_code(401);
            return;
        }
        
        $userId = Auth::user()['user_id'];
        
        try {
            $db = Database::getInstance()->getConnection();
            
            $sql = "UPDATE notifications 
                    SET is_read = 1, read_at = NOW() 
                    WHERE user_id = ? AND is_read = 0";
            
            $stmt = $db->prepare($sql);
            $stmt->execute([$userId]);
            $affectedRows = $stmt->rowCount();
            
            echo json_encode([
                'success' => true,
                'message' => "$affectedRows bildirim okundu olarak işaretlendi"
            ]);
            
        } catch (\PDOException $e) {
            error_log('Mark all read error: ' . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'İşlem başarısız']);
            http_response_code(500);
        }
    }
    
    /**
     * Yeni bildirim oluştur (internal use)
     * @param int $userId
     * @param string $type (order, payment, system, message)
     * @param string $title
     * @param string $message
     * @return bool
     */
    public static function create(int $userId, string $type, string $title, string $message): bool {
        try {
            $db = Database::getInstance()->getConnection();
            
            $sql = "INSERT INTO notifications (user_id, type, title, message) 
                    VALUES (?, ?, ?, ?)";
            
            $stmt = $db->prepare($sql);
            $stmt->execute([$userId, $type, $title, $message]);
            
            return true;
            
        } catch (\PDOException $e) {
            error_log('Create notification error: ' . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Bildirimi sil
     * POST /api/notifications/delete
     */
    public function delete() {
        header('Content-Type: application/json');
        
        if (!Auth::check()) {
            echo json_encode(['success' => false, 'message' => 'Giriş gerekli']);
            http_response_code(401);
            return;
        }
        
        $userId = Auth::user()['user_id'];
        $input = json_decode(file_get_contents('php://input'), true);
        $notificationId = (int)($input['notification_id'] ?? 0);
        
        if ($notificationId === 0) {
            echo json_encode(['success' => false, 'message' => 'Geçersiz bildirim ID']);
            return;
        }
        
        try {
            $db = Database::getInstance()->getConnection();
            
            // Bildirimin kullanıcıya ait olup olmadığını kontrol et
            $checkSql = "SELECT user_id FROM notifications WHERE notification_id = ?";
            $checkStmt = $db->prepare($checkSql);
            $checkStmt->execute([$notificationId]);
            $notification = $checkStmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$notification || $notification['user_id'] != $userId) {
                echo json_encode(['success' => false, 'message' => 'Bildirim bulunamadı']);
                http_response_code(404);
                return;
            }
            
            // Bildirimi sil
            $sql = "DELETE FROM notifications WHERE notification_id = ?";
            $stmt = $db->prepare($sql);
            $stmt->execute([$notificationId]);
            
            echo json_encode([
                'success' => true,
                'message' => 'Bildirim silindi'
            ]);
            
        } catch (\PDOException $e) {
            error_log('Delete notification error: ' . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'İşlem başarısız']);
            http_response_code(500);
        }
    }
}
