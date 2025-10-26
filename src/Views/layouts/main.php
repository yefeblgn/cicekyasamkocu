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
    
<link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/style.css">
<link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/animations.css">
<script src="<?php echo SITE_URL; ?>/assets/js/preload.js"></script>
    
    </head>
<body>

    <div id="preloader">
        <div class="loader-spinner"></div>
        <p>Yükleniyor...</p>
    </div>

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

    </div> <script src="<?php echo SITE_URL; ?>/public/assets/js/main.js"></script>
    </body>
</html>