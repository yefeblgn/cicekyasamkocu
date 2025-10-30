<?php
// Bu dosyaya render edilirken Core/View.php tarafından
// $title (sayfa başlığı) ve $content (ana içerik) değişkenleri gönderilir.

// config.php'yi (SITE_URL için) bir kez yükleyelim
if (!defined('SITE_URL')) {
    require_once dirname(__DIR__, 2) . '/config.php';
}
?>
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($title ?? APP_NAME); ?></title>
    
<!-- Favicon -->
    <link rel="icon" type="image/png" href="<?php echo SITE_URL; ?>/assets/images/favicon.png">
    
    <!-- CSS -->
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/style.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/animations-new.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/chatbot.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/cart.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/wishlist.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/search.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/notifications.css">
    
    <!-- Preload Critical JavaScript -->
    <link rel="preload" href="<?php echo SITE_URL; ?>/assets/js/preload.js" as="script">
    <link rel="preload" href="<?php echo SITE_URL; ?>/assets/js/main.js" as="script">
    
    <!-- Google Fonts (Optional) -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Merriweather:wght@300;400;700&display=swap" rel="stylesheet">
    
    <!-- Meta Tags for SEO -->
    <meta name="description" content="<?php echo get_content('site_description', 'Profesyonel yaşam koçluğu ile potansiyelinizi keşfedin.'); ?>">
    <meta name="keywords" content="yaşam koçu, kişisel gelişim, online kurs, motivasyon, kariyer danışmanlığı">
    <meta name="author" content="<?php echo APP_NAME; ?>">
    
    <!-- Open Graph -->
    <meta property="og:title" content="<?php echo htmlspecialchars($title ?? APP_NAME); ?>">
    <meta property="og:description" content="<?php echo get_content('site_description'); ?>">
    <meta property="og:type" content="website">
    <meta property="og:url" content="<?php echo SITE_URL; ?>">
    <meta property="og:image" content="<?php echo get_content('site_logo_url', SITE_URL . '/assets/images/og-image.jpg'); ?>">
    
    <script src="<?php echo SITE_URL; ?>/assets/js/preload.js"></script>
    
    </head>
<body>

    <?php 
        try {
            require_once BASE_PATH . '/src/Views/partials/preloader.php';
        } catch (\Exception $e) {
            echo '<div id="preloader"><div class="loader-spinner"></div><p>Yükleniyor...</p></div>';
        }
    ?>

    <div id="site-wrapper" style="visibility: hidden;">

        <?php 
            try {
                // 'partials/header.php' dosyasını yüklemeyi dene
                require_once BASE_PATH . '/src/Views/partials/header.php';
            } catch (\Exception $e) {
                echo "<header>Header dosyası yüklenemedi: " . $e->getMessage() . "</header>";
            }
        ?>

        <main class="main-content-area">
            <?php echo $content; ?>
        </main>

        <?php 
            try {
                // 'partials/footer.php' dosyasını yüklemeyi dene
                require_once BASE_PATH . '/src/Views/partials/footer.php';
            } catch (\Exception $e) {
                echo "<footer>Footer dosyası yüklenemedi: " . $e->getMessage() . "</footer>";
            }
        ?>

    </div><!-- #site-wrapper -->
    
    <!-- AI Chatbot Widget -->
    <?php 
        try {
            require_once BASE_PATH . '/src/Views/partials/chatbot.php';
        } catch (\Exception $e) {
            // Chatbot yüklenemezse sessizce geç
        }
    ?>
    
    <!-- JavaScript -->
    <script src="<?php echo SITE_URL; ?>/assets/js/main.js"></script>
    <script src="<?php echo SITE_URL; ?>/assets/js/chatbot.js"></script>
    <script src="<?php echo SITE_URL; ?>/assets/js/cart.js"></script>
    <script src="<?php echo SITE_URL; ?>/assets/js/wishlist.js"></script>
    
    <!-- Scroll to Top Button -->
    <button id="scroll-to-top" class="scroll-to-top" aria-label="Yukarı Çık">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
    </button>
    
    <style>
    .scroll-to-top {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 50px;
        height: 50px;
        background: var(--color-primary);
        color: white;
        border: none;
        border-radius: 50%;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 999;
        box-shadow: 0 4px 15px rgba(0, 123, 255, 0.4);
    }
    
    .scroll-to-top.visible {
        opacity: 1;
        visibility: visible;
    }
    
    .scroll-to-top:hover {
        background: var(--color-primary-dark);
        transform: translateY(-5px);
        box-shadow: 0 6px 20px rgba(0, 123, 255, 0.5);
    }
    </style>
    
    <script>
    // Scroll to Top Button
    const scrollBtn = document.getElementById('scroll-to-top');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 300) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });
    
    scrollBtn.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    </script>
    
    <!-- Search System -->
    <script src="<?php echo SITE_URL; ?>/assets/js/search.js"></script>
    
    <!-- Notification System -->
    <?php if (Core\Auth::check()): ?>
    <script src="<?php echo SITE_URL; ?>/assets/js/notifications.js"></script>
    <?php endif; ?>
    
</body>
</html>