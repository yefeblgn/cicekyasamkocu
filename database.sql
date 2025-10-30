-- ================================================================
-- ÇIÇEK YAŞAM KOÇU - VERITABANI ŞEMASI
-- ================================================================
-- Bu SQL dosyasını phpMyAdmin veya Plesk Database Manager'da çalıştırın
-- ================================================================

-- Veritabanını oluştur (eğer yoksa)
CREATE DATABASE IF NOT EXISTS cicekyasamkocu_db 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE cicekyasamkocu_db;

-- ================================================================
-- 1. KULLANICILAR TABLOSU (users)
-- ================================================================
CREATE TABLE IF NOT EXISTS `users` (
    `user_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `first_name` VARCHAR(100) NOT NULL,
    `last_name` VARCHAR(100) NOT NULL,
    `email` VARCHAR(191) NOT NULL UNIQUE,
    `password_hash` VARCHAR(255) NOT NULL,
    `role` ENUM('user', 'admin') DEFAULT 'user',
    `is_active` TINYINT(1) DEFAULT 1,
    `avatar_url` VARCHAR(500) DEFAULT NULL,
    `phone` VARCHAR(20) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_email` (`email`),
    INDEX `idx_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Varsayılan Admin Kullanıcı (Şifre: admin123)
INSERT INTO `users` (`first_name`, `last_name`, `email`, `password_hash`, `role`) VALUES
('Admin', 'User', 'admin@cicekyasamkocu.com', '$2y$10$rW5Z3zLxF9qKvX8mZ0Y4PeVGJZC3LHQzQxJ2WqH5Y6vXqQ5dMgYKu', 'admin');

-- Test Kullanıcı (Şifre: test123)
INSERT INTO `users` (`first_name`, `last_name`, `email`, `password_hash`, `role`) VALUES
('Test', 'Kullanıcı', 'test@example.com', '$2y$10$YzD7kXCZvQY6qN5xW8F8XeP3LZJGqH4vXqM5dY6zR8aQ2dN9mK3Vu', 'user');

-- ================================================================
-- 2. ÜRÜNLER TABLOSU (products)
-- ================================================================
CREATE TABLE IF NOT EXISTS `products` (
    `product_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL UNIQUE,
    `description` TEXT DEFAULT NULL,
    `long_description` LONGTEXT DEFAULT NULL,
    `type` ENUM('video', 'ebook', 'bundle') DEFAULT 'video',
    `price` DECIMAL(10, 2) DEFAULT 0.00,
    `cover_image_url` VARCHAR(500) DEFAULT NULL,
    `preview_video_url` VARCHAR(500) DEFAULT NULL,
    `is_demo` TINYINT(1) DEFAULT 0,
    `is_published` TINYINT(1) DEFAULT 0,
    `views_count` INT UNSIGNED DEFAULT 0,
    `sales_count` INT UNSIGNED DEFAULT 0,
    `duration_minutes` INT UNSIGNED DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_type` (`type`),
    INDEX `idx_is_demo` (`is_demo`),
    INDEX `idx_is_published` (`is_published`),
    INDEX `idx_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Örnek Demo Ürünler
INSERT INTO `products` (`title`, `slug`, `description`, `long_description`, `type`, `price`, `cover_image_url`, `is_demo`, `is_published`, `duration_minutes`) VALUES
('Hayatınızı Dönüştürün: Başlangıç Rehberi', 'hayatinizi-donusturun-baslangic-rehberi', 'Yaşamınızda gerçek değişim yaratmak için temel adımlar.', '<p>Bu ücretsiz video kursunda, yaşam koçluğunun temel prensiplerini öğreneceksiniz. Hedef belirleme, motivasyon ve öz disiplin konularında pratik teknikler bulacaksınız.</p><ul><li>Hedef Belirleme Teknikleri</li><li>Motivasyonu Artırma Yöntemleri</li><li>Öz Disiplin Geliştirme</li></ul>', 'video', 0.00, 'https://images.unsplash.com/photo-1552581234-26160f608093?w=800&h=600&fit=crop', 1, 1, 45),

('Kişisel Gelişim 101', 'kisisel-gelisim-101', 'Kendinizi tanıyın ve potansiyelinizi keşfedin.', '<p>Bu kapsamlı e-kitapta, kişisel gelişimin temellerinden başlayarak, yaşamınızda kalıcı değişiklikler yapmanızı sağlayacak stratejiler öğreneceksiniz.</p>', 'ebook', 0.00, 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop', 1, 1, 120),

('Profesyonel Yaşam Koçluğu: İleri Seviye', 'profesyonel-yasam-koclugu-ileri-seviye', 'Kariyerinizde zirveye çıkmak için gereken tüm araçlar.', '<p>Bu premium video kurs, yaşam koçluğunun en ileri tekniklerini içerir. Gerçek başarı hikayeleri, interaktif egzersizler ve 1 saatlik özel mentorluk seansı dahildir.</p><h3>Kurs İçeriği:</h3><ul><li>10+ Saat Video</li><li>Pratik Egzersizler</li><li>Sertifika Programı</li><li>1 Saatlik Özel Mentorluk</li></ul>', 'video', 499.00, 'https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&h=600&fit=crop', 0, 1, 600),

('Zihninizi Yeniden Programlayın', 'zihninizi-yeniden-programlayin', 'Sınırlayıcı inançlardan kurtulun, özgürleşin.', '<p>Bilinçaltı programlama teknikleri ile yaşamınızda köklü değişiklikler yapın.</p>', 'video', 299.00, 'https://images.unsplash.com/photo-1506097425191-7ad538b29cef?w=800&h=600&fit=crop', 0, 1, 360);

-- ================================================================
-- 3. ÜRÜN DOSYALARI TABLOSU (product_files)
-- Video kursların bölümleri veya e-kitap dosyaları
-- ================================================================
CREATE TABLE IF NOT EXISTS `product_files` (
    `file_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `file_title` VARCHAR(255) NOT NULL,
    `file_description` TEXT DEFAULT NULL,
    `file_url` VARCHAR(500) NOT NULL,
    `file_type` ENUM('video', 'pdf', 'audio', 'document') DEFAULT 'video',
    `duration_seconds` INT UNSIGNED DEFAULT 0,
    `file_size_mb` DECIMAL(8, 2) DEFAULT 0.00,
    `sort_order` INT DEFAULT 0,
    `is_free_preview` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`),
    INDEX `idx_sort_order` (`sort_order`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Örnek Video Bölümleri (Demo Ürün için)
INSERT INTO `product_files` (`product_id`, `file_title`, `file_description`, `file_url`, `file_type`, `duration_seconds`, `sort_order`, `is_free_preview`) VALUES
(1, 'Giriş: Yaşam Koçluğu Nedir?', 'Yaşam koçluğunun temel prensiplerini öğrenin.', 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_1mb.mp4', 'video', 600, 1, 1),
(1, 'Hedef Belirleme Teknikleri', 'SMART hedefler ile başarıya ulaşın.', 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_2mb.mp4', 'video', 900, 2, 1),
(1, 'Motivasyonu Sürdürme', 'Her gün motive kalmanın sırları.', 'https://sample-videos.com/video123/mp4/720/big_buck_bunny_720p_3mb.mp4', 'video', 1200, 3, 1);

-- ================================================================
-- 4. SİPARİŞLER TABLOSU (orders)
-- ================================================================
CREATE TABLE IF NOT EXISTS `orders` (
    `order_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `order_number` VARCHAR(50) NOT NULL UNIQUE,
    `total_amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(3) DEFAULT 'TRY',
    `payment_status` ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    `payment_method` VARCHAR(50) DEFAULT 'iyzico',
    `payment_transaction_id` VARCHAR(255) DEFAULT NULL,
    `billing_address` TEXT DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_order_number` (`order_number`),
    INDEX `idx_payment_status` (`payment_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 5. SİPARİŞ DETAYLARI TABLOSU (order_items)
-- ================================================================
CREATE TABLE IF NOT EXISTS `order_items` (
    `order_item_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `order_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `product_title` VARCHAR(255) NOT NULL,
    `product_price` DECIMAL(10, 2) NOT NULL,
    `quantity` INT UNSIGNED DEFAULT 1,
    `subtotal` DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    INDEX `idx_order_id` (`order_id`),
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 6. KULLANICI SATIN ALIMLARI TABLOSU (user_purchases)
-- Kullanıcının hangi ürünlere erişimi var
-- ================================================================
CREATE TABLE IF NOT EXISTS `user_purchases` (
    `purchase_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED NOT NULL,
    `product_id` INT UNSIGNED NOT NULL,
    `order_id` INT UNSIGNED DEFAULT NULL,
    `purchase_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `expires_at` TIMESTAMP NULL DEFAULT NULL,
    `is_active` TINYINT(1) DEFAULT 1,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE SET NULL,
    UNIQUE KEY `unique_user_product` (`user_id`, `product_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- 7. SİTE İÇERİK AYARLARI TABLOSU (site_content)
-- Admin panelinden düzenlenebilir dinamik içerikler
-- ================================================================
CREATE TABLE IF NOT EXISTS `site_content` (
    `content_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `content_key` VARCHAR(100) NOT NULL UNIQUE,
    `content_value` LONGTEXT DEFAULT NULL,
    `content_type` ENUM('text', 'textarea', 'html', 'url', 'number') DEFAULT 'text',
    `description` VARCHAR(255) DEFAULT NULL,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `idx_content_key` (`content_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Varsayılan Site İçerikleri
INSERT INTO `site_content` (`content_key`, `content_value`, `content_type`, `description`) VALUES
-- Genel Site Ayarları
('site_title', 'Çiçek Yaşam Koçu', 'text', 'Site başlığı'),
('site_tagline', 'Hayatınızın Kontrolünü Elinize Alın', 'text', 'Site sloganı'),
('site_logo_url', '/assets/images/logo.svg', 'url', 'Logo URL'),
('site_description', 'Profesyonel yaşam koçluğu ile potansiyelinizi keşfedin ve hayallerinize ulaşın.', 'textarea', 'Site açıklaması (SEO)'),

-- Anasayfa Hero Bölümü
('home_hero_title', 'Hayatınızın Kontrolünü Elinize Alın', 'text', 'Hero başlık'),
('home_hero_subtitle', 'Profesyonel yaşam koçluğu ile potansiyelinizi keşfedin ve hayallerinize ulaşın.', 'textarea', 'Hero alt başlık'),
('home_hero_image_url', 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1920&h=1080&fit=crop', 'url', 'Hero arka plan görseli'),
('home_hero_button_text', 'Hemen Başla', 'text', 'Hero buton metni'),
('home_hero_button_link', '/store', 'text', 'Hero buton linki'),

-- Hakkında Sayfası
('about_page_title', 'Hakkımda', 'text', 'Hakkında sayfa başlığı'),
('about_page_image', 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&h=1000&fit=crop', 'url', 'Hakkında sayfa görseli'),
('about_page_content', '<p><strong>Merhaba! Ben Çiçek,</strong></p><p>15 yılı aşkın süredir insanların hayatlarında anlamlı ve kalıcı değişimler yaratmalarına yardımcı oluyorum. Yaşam koçluğu benim için sadece bir meslek değil, aynı zamanda bir tutku ve yaşam felsefesi.</p><p>Uzmanlık alanlarım arasında kariyer danışmanlığı, kişisel gelişim, stres yönetimi ve ilişki koçluğu bulunuyor. Sertifikalı bir yaşam koçu olarak, her bireyin benzersiz olduğuna ve herkesin kendi potansiyelini keşfetmek için farklı bir yolculuğa ihtiyacı olduğuna inanıyorum.</p><h3>Misyonum</h3><p>İnsanların iç güçlerini keşfetmelerine, sınırlayıcı inançlardan kurtulmalarına ve en iyi versiyonları olmalarına yardımcı olmak.</p><h3>Neden Benimle Çalışmalısınız?</h3><ul><li>Bireysel ve özelleştirilmiş yaklaşım</li><li>Kanıtlanmış koçluk teknikleri</li><li>Gizlilik ve profesyonellik garantisi</li><li>Esnek seanslar ve online destek</li></ul><p>Hayallerinize ulaşmak için ilk adımı birlikte atalım!</p>', 'html', 'Hakkında sayfa içeriği (HTML)'),

-- İletişim Bilgileri
('contact_email', 'info@cicekyasamkocu.com', 'text', 'İletişim e-postası'),
('contact_phone', '+90 555 123 4567', 'text', 'İletişim telefonu'),
('contact_address', 'İstanbul, Türkiye', 'text', 'Adres'),

-- Sosyal Medya
('social_facebook', 'https://facebook.com/cicekyasamkocu', 'url', 'Facebook URL'),
('social_instagram', 'https://instagram.com/cicekyasamkocu', 'url', 'Instagram URL'),
('social_twitter', 'https://twitter.com/cicekyasamkocu', 'url', 'Twitter URL'),
('social_linkedin', 'https://linkedin.com/in/cicekyasamkocu', 'url', 'LinkedIn URL'),
('social_youtube', 'https://youtube.com/cicekyasamkocu', 'url', 'YouTube URL');

-- ================================================================
-- 8. YORUMLAR TABLOSU (reviews) - İsteğe Bağlı
-- ================================================================
CREATE TABLE IF NOT EXISTS `reviews` (
    `review_id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `product_id` INT UNSIGNED NOT NULL,
    `user_id` INT UNSIGNED NOT NULL,
    `rating` TINYINT UNSIGNED NOT NULL CHECK (`rating` BETWEEN 1 AND 5),
    `comment` TEXT DEFAULT NULL,
    `is_approved` TINYINT(1) DEFAULT 0,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`product_id`) REFERENCES `products`(`product_id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE,
    INDEX `idx_product_id` (`product_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_rating` (`rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ================================================================
-- VERİTABANI KURULUMU TAMAMLANDI!
-- ================================================================
-- Admin Giriş Bilgileri:
-- E-posta: admin@cicekyasamkocu.com
-- Şifre: admin123
-- 
-- Test Kullanıcı:
-- E-posta: test@example.com
-- Şifre: test123
-- ================================================================
