<?php
// $title ve $content değişkenleri Controller'dan gelir.
if (!defined('SITE_URL')) {
    require_once dirname(__DIR__, 2) . '/config.php';
}

// Admin oturumunu (Auth sınıfı) kontrol et (Ekstra güvenlik katmanı)
// Normalde Controller'da bu kontrol yapılıyor, ancak layout'ta da olması iyidir.
if (!Core\Auth::isAdmin()) {
    Core\Auth::protectAdmin('/login');
}
?>
<!DOCTYPE html>
<html lang="tr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($title ?? 'Admin Paneli'); ?> - <?php echo APP_NAME; ?></title>
    
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/public/assets/css/admin.css">
    <link rel="stylesheet" href="<?php echo SITE_URL; ?>/public/assets/css/admin-dashboard.css">
    
    <!-- Chart.js CDN -->
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
    </head>
<body>

    <div class="admin-wrapper">

        <?php 
            try {
                require_once BASE_PATH . '/src/Views/partials/admin_sidebar.php';
            } catch (\Exception $e) {
                echo "<nav>Sidebar yüklenemedi: " . $e->getMessage() . "</nav>";
            }
        ?>

        <div class="admin-main-content">
        
            <header class="admin-header">
                <h1><?php echo htmlspecialchars($title ?? 'Admin Paneli'); ?></h1>
                <div class="admin-user-menu">
                    <span>Hoş geldin, <?php echo htmlspecialchars(Core\Auth::user()['first_name'] ?? 'Admin'); ?></span>
                    <a href="<?php echo SITE_URL; ?>/" target="_blank">Siteyi Gör</a>
                    <a href="<?php echo SITE_URL; ?>/logout">Güvenli Çıkış</a>
                </div>
            </header>

            <main class="admin-content-area">
                <?php echo $content; ?>
            </main>
            
            <footer class="admin-footer">
                <p>&copy; <?php echo date('Y'); ?> <?php echo APP_NAME; ?> Admin Paneli</p>
            </footer>

        </div> </div> <script src="<?php echo SITE_URL; ?>/public/assets/js/admin.js"></script>
    <script src="<?php echo SITE_URL; ?>/public/assets/js/admin-dashboard.js"></script>

</body>
</html>