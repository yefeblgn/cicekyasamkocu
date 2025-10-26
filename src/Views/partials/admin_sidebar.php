<?php
// Bu dosya layouts/admin.php tarafından çağırılır.

/**
 * Admin menüsünde aktif linki belirlemek için küçük bir yardımcı
 */
function is_admin_active(string $path): string {
    $currentUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/';
    return (strpos($currentUri, $path) !== false) ? 'active' : '';
}
?>

<nav class="admin-sidebar">
    <div class="sidebar-header">
        <a href="<?php echo SITE_URL; ?>/admin">
            <h3><?php echo APP_NAME; ?></h3>
            <span>Admin Paneli</span>
        </a>
    </div>
    
    <ul class="admin-menu">
        <li class="<?php echo is_admin_active('/admin'); ?>">
            <a href="<?php echo SITE_URL; ?>/admin">
                <i class="icon-dashboard"></i> <span>Dashboard</span>
            </a>
        </li>
        <li class="<?php echo is_admin_active('/admin/settings'); ?>">
            <a href="<?php echo SITE_URL; ?>/admin/settings">
                <i class="icon-settings"></i>
                <span>Genel Site Ayarları</span>
            </a>
        </li>
        
        <li class="menu-divider">
            <span>İçerik Yönetimi</span>
        </li>
        
        <li class="<?php echo is_admin_active('/admin/products'); ?>">
            <a href="<?php echo SITE_URL; ?>/admin/products">
                <i class="icon-products"></i>
                <span>Ürün Yönetimi</span>
            </a>
        </li>
        <li class="<?php echo is_admin_active('/admin/orders'); ?>">
            <a href="<?php echo SITE_URL; ?>/admin/orders">
                <i class="icon-orders"></i>
                <span>Siparişler</span>
            </a>
        </li>
        
        <li class="menu-divider">
            <span>Site</span>
        </li>
        
        <li>
            <a href="<?php echo SITE_URL; ?>/" target="_blank">
                <i class="icon-site"></i>
                <span>Siteyi Gör</span>
            </a>
        </li>
        <li>
            <a href="<?php echo SITE_URL; ?>/logout">
                <i class="icon-logout"></i>
                <span>Güvenli Çıkış</span>
            </a>
        </li>
    </ul>
</nav>