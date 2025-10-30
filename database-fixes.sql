-- ================================================================
-- NOTIFICATIONS TABLE TYPE FIX
-- Notification tiplerini güncelle
-- ================================================================

USE cicekyasamkocu_db;

-- Mevcut notifications tablosundaki type enum'unu güncelle
ALTER TABLE `notifications` 
MODIFY COLUMN `type` ENUM('order', 'payment', 'system', 'message', 'info', 'success', 'warning', 'error') DEFAULT 'info';

-- ================================================================
-- ORDERS TABLE STRUCTURE FIX
-- Orders tablosundaki eksik alanları ekle
-- ================================================================

-- Orders tablosunda eksik olan alanları kontrol et ve ekle
-- (Eğer database.sql'deki yapı farklıysa)

-- payment_status yerine status kullanımı için
ALTER TABLE `orders` 
ADD COLUMN IF NOT EXISTS `status` ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending' 
AFTER `payment_status`;

ALTER TABLE `orders` 
ADD COLUMN IF NOT EXISTS `customer_name` VARCHAR(255) DEFAULT NULL 
AFTER `user_id`;

ALTER TABLE `orders` 
ADD COLUMN IF NOT EXISTS `customer_email` VARCHAR(191) DEFAULT NULL 
AFTER `customer_name`;

ALTER TABLE `orders` 
ADD COLUMN IF NOT EXISTS `transaction_id` VARCHAR(255) DEFAULT NULL 
AFTER `payment_transaction_id`;

-- order_items tablosunda price_at_purchase alanı
ALTER TABLE `order_items` 
ADD COLUMN IF NOT EXISTS `price_at_purchase` DECIMAL(10, 2) DEFAULT NULL 
AFTER `product_id`;

-- ================================================================
-- COMPLETED!
-- ================================================================
