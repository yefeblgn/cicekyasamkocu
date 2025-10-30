-- ================================================================
-- CHATBOT & ADVANCED FEATURES - SQL TABLES
-- ================================================================

USE cicekyasamkocu_db;

-- ================================================================
-- 1. CHATBOT CONVERSATIONS (Sohbet Geçmişi)
-- ================================================================
CREATE TABLE IF NOT EXISTS `chatbot_conversations` (
    `conversation_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `session_id` VARCHAR(64) NOT NULL,
    `user_message` TEXT NOT NULL,
    `bot_response` TEXT NOT NULL,
    `intent` VARCHAR(50) DEFAULT NULL,
    `confidence_score` DECIMAL(3, 2) DEFAULT NULL,
    `user_ip` VARCHAR(45) DEFAULT NULL,
    `user_agent` VARCHAR(255) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE SET NULL,
    INDEX `idx_session_id` (`session_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_created_at` (`created_at`),
    INDEX `idx_intent` (`intent`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 2. SHOPPING CART (Sepet)
-- ================================================================
CREATE TABLE IF NOT EXISTS `shopping_cart` (
    `cart_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `session_id` VARCHAR(64) NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `quantity` INT UNSIGNED DEFAULT 1,
    `price_at_add` DECIMAL(10, 2) NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_cart_item` (`session_id`, `product_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_session_id` (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 3. WISHLIST (Favoriler)
-- ================================================================
CREATE TABLE IF NOT EXISTS `wishlist` (
    `wishlist_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `added_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_wishlist_item` (`user_id`, `product_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 4. NOTIFICATIONS (Bildirimler)
-- ================================================================
CREATE TABLE IF NOT EXISTS `notifications` (
    `notification_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `type` ENUM('info', 'success', 'warning', 'error', 'order', 'product') DEFAULT 'info',
    `title` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `action_url` VARCHAR(500) DEFAULT NULL,
    `icon` VARCHAR(50) DEFAULT NULL,
    `is_read` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `read_at` TIMESTAMP NULL DEFAULT NULL,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_is_read` (`is_read`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 5. EMAIL QUEUE (E-posta Kuyruğu)
-- ================================================================
CREATE TABLE IF NOT EXISTS `email_queue` (
    `email_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `to_email` VARCHAR(191) NOT NULL,
    `to_name` VARCHAR(255) DEFAULT NULL,
    `subject` VARCHAR(255) NOT NULL,
    `body` LONGTEXT NOT NULL,
    `template` VARCHAR(100) DEFAULT NULL,
    `template_data` JSON DEFAULT NULL,
    `status` ENUM('pending', 'sent', 'failed') DEFAULT 'pending',
    `attempts` INT UNSIGNED DEFAULT 0,
    `last_attempt` TIMESTAMP NULL DEFAULT NULL,
    `sent_at` TIMESTAMP NULL DEFAULT NULL,
    `error_message` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_status` (`status`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 6. ANALYTICS EVENTS (Analitik Olaylar)
-- ================================================================
CREATE TABLE IF NOT EXISTS `analytics_events` (
    `event_id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `session_id` VARCHAR(64) NOT NULL,
    `event_name` VARCHAR(100) NOT NULL,
    `event_category` VARCHAR(50) DEFAULT NULL,
    `event_data` JSON DEFAULT NULL,
    `page_url` VARCHAR(500) DEFAULT NULL,
    `referrer` VARCHAR(500) DEFAULT NULL,
    `user_ip` VARCHAR(45) DEFAULT NULL,
    `user_agent` VARCHAR(255) DEFAULT NULL,
    `device_type` ENUM('desktop', 'mobile', 'tablet') DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE SET NULL,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_session_id` (`session_id`),
    INDEX `idx_event_name` (`event_name`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. SEARCH LOGS (Arama Logları)
-- ================================================================
CREATE TABLE IF NOT EXISTS `search_logs` (
    `search_id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `search_query` VARCHAR(500) NOT NULL,
    `results_count` INT UNSIGNED DEFAULT 0,
    `filters_applied` JSON DEFAULT NULL,
    `clicked_product_id` INT UNSIGNED DEFAULT NULL,
    `user_ip` VARCHAR(45) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE SET NULL,
    FOREIGN KEY (`clicked_product_id`) REFERENCES `products`(`product_id`) ON DELETE SET NULL,
    INDEX `idx_search_query` (`search_query`(100)),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 8. COUPONS (Kupon/İndirim Kodları)
-- ================================================================
CREATE TABLE IF NOT EXISTS `coupons` (
    `coupon_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `description` VARCHAR(255) DEFAULT NULL,
    `discount_type` ENUM('percentage', 'fixed') DEFAULT 'percentage',
    `discount_value` DECIMAL(10, 2) NOT NULL,
    `min_purchase` DECIMAL(10, 2) DEFAULT 0.00,
    `usage_limit` INT UNSIGNED DEFAULT NULL,
    `usage_count` INT UNSIGNED DEFAULT 0,
    `valid_from` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `valid_until` TIMESTAMP NULL DEFAULT NULL,
    `is_active` TINYINT(1) DEFAULT 1,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_code` (`code`),
    INDEX `idx_is_active` (`is_active`),
    INDEX `idx_valid_until` (`valid_until`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Örnek Kuponlar
INSERT INTO `coupons` (`code`, `description`, `discount_type`, `discount_value`, `min_purchase`, `usage_limit`, `valid_until`) VALUES
('ILKALIM20', 'İlk Alışverişinize %20 İndirim', 'percentage', 20.00, 100.00, 100, DATE_ADD(NOW(), INTERVAL 3 MONTH)),
('HOSGELDIN', 'Hoşgeldin Kuponu %10 İndirim', 'percentage', 10.00, 50.00, NULL, DATE_ADD(NOW(), INTERVAL 6 MONTH)),
('50TLINDIRIM', '50 TL İndirim (500 TL Üzeri)', 'fixed', 50.00, 500.00, 50, DATE_ADD(NOW(), INTERVAL 1 MONTH));

-- ================================================================
-- 9. PRODUCT CATEGORIES (Ürün Kategorileri)
-- ================================================================
CREATE TABLE IF NOT EXISTS `product_categories` (
    `category_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL UNIQUE,
    `description` TEXT DEFAULT NULL,
    `icon` VARCHAR(50) DEFAULT NULL,
    `parent_id` INT UNSIGNED DEFAULT NULL,
    `sort_order` INT DEFAULT 0,
    `is_active` TINYINT(1) DEFAULT 1,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`parent_id`) REFERENCES `product_categories`(`category_id`) ON DELETE SET NULL,
    INDEX `idx_parent_id` (`parent_id`),
    INDEX `idx_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Örnek Kategoriler
INSERT INTO `product_categories` (`name`, `slug`, `description`, `icon`, `sort_order`) VALUES
('Yaşam Koçluğu', 'yasam-koclugu', 'Yaşam koçluğu ve kişisel gelişim', '🎯', 1),
('Kariyer', 'kariyer', 'Kariyer gelişimi ve iş yaşamı', '💼', 2),
('İlişkiler', 'iliskiler', 'İlişki ve iletişim becerileri', '❤️', 3),
('Motivasyon', 'motivasyon', 'Motivasyon ve hedef belirleme', '⚡', 4),
('Zihniyet', 'zihniyet', 'Zihinsel gelişim ve farkındalık', '🧠', 5);

-- ================================================================
-- 10. PRODUCT-CATEGORY RELATION (Çoka-çok ilişki)
-- ================================================================
CREATE TABLE IF NOT EXISTS `product_category_relations` (
    `product_id` INT UNSIGNED NOT NULL,
    `category_id` INT UNSIGNED NOT NULL,
    PRIMARY KEY (`product_id`, `category_id`),
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    FOREIGN KEY (`category_id`) REFERENCES `product_categories`(`category_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 11. PASSWORD RESETS (Şifre Sıfırlama Tokenları)
-- ================================================================
CREATE TABLE IF NOT EXISTS `password_resets` (
    `reset_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `token` VARCHAR(64) NOT NULL UNIQUE,
    `expires_at` TIMESTAMP NOT NULL,
    `used` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    INDEX `idx_token` (`token`),
    INDEX `idx_expires_at` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- VERITABANI GÜNCELLEMESI TAMAMLANDI!
-- ================================================================
