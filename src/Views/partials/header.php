<?php
// Bu dosya layouts/main.php tarafından çağırılır.
// SITE_URL ve helpers.php (get_content) yüklendiği varsayılır.
?>
<header class="site-header">
    <div class="header-container">
    
        <div class="logo">
            <a href="<?php echo SITE_URL; ?>/">
                <img src="<?php echo get_content('site_logo_url', SITE_URL . '/public/assets/images/logo.svg'); ?>" 
                     alt="<?php echo get_content('site_title', 'Çiçek Yaşam Koçu'); ?> Logo">
            </a>
        </div>
        
        <nav class="main-nav">
            <ul>
                <li><a href="<?php echo SITE_URL; ?>/" class="<?php echo set_active_link('/'); ?>">Anasayfa</a></li>
                <li><a href="<?php echo SITE_URL; ?>/store" class="<?php echo set_active_link('/store'); ?>">Mağaza</a></li>
                <li class="dropdown">
                    <a href="#">Demolar</a>
                    <ul class="dropdown-menu">
                        <li><a href="<?php echo SITE_URL; ?>/demo/videos">Demo Videolar</a></li>
                        <li><a href="<?php echo SITE_URL; ?>/demo/ebooks">Demo Kitaplar</a></li>
                    </ul>
                </li>
                <li><a href="<?php echo SITE_URL; ?>/about" class="<?php echo set_active_link('/about'); ?>">Hakkında</a></li>
            </ul>
        </nav>
        
        <div class="header-auth">
            <?php if (Core\Auth::check()): // Kullanıcı giriş yapmış mı? ?>
                
                <?php if (Core\Auth::isAdmin()): // Kullanıcı Admin mi? ?>
                    <a href="<?php echo SITE_URL; ?>/admin" class="btn btn-secondary">Admin Paneli</a>
                <?php endif; ?>
                
                <a href="<?php echo SITE_URL; ?>/account" class="btn btn-primary">Hesabım</a>
                <a href="<?php echo SITE_URL; ?>/logout" class="btn btn-logout">Çıkış Yap</a>
                
            <?php else: // Ziyaretçi (Giriş yapmamış) ?>
                
                <a href="<?php echo SITE_URL; ?>/login" class="btn btn-secondary">Giriş Yap</a>
                <a href="<?php echo SITE_URL; ?>/register" class="btn btn-primary">Kayıt Ol</a>
                
            <?php endif; ?>
        </div>
        
        <button id="mobile-menu-toggle" aria-label="Menüyü aç">
            <span></span>
            <span></span>
            <span></span>
        </button>
        
    </div>
</header>