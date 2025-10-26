<?php
// Bu dosya layouts/main.php tarafından çağırılır.
// SITE_URL ve helpers.php (get_content) yüklendiği varsayılır.
?>
<footer class="site-footer">
    <div class="footer-container">
        
        <div class="footer-col footer-about">
            <a href="<?php echo SITE_URL; ?>/">
                <img src="<?php echo get_content('site_logo_url', SITE_URL . '/public/assets/images/logo.svg'); ?>" 
                     alt="<?php echo get_content('site_title', 'Çiçek Yaşam Koçu'); ?> Logo" class="footer-logo">
            </a>
            <p><?php echo get_content('footer_description', 'Potansiyelinizi keşfetmeniz için buradayız.'); ?></p>
        </div>
        
        <div class="footer-col footer-links">
            <h4>Hızlı Linkler</h4>
            <ul>
                <li><a href="<?php echo SITE_URL; ?>/about">Hakkında</a></li>
                <li><a href="<?php echo SITE_URL; ?>/store">Mağaza</a></li>
                <li><a href="<?php echo SITE_URL; ?>/login">Giriş Yap</a></li>
                <li><a href="#">Gizlilik Politikası</a></li>
            </ul>
        </div>
        
        <div class="footer-col footer-social">
            <h4>Bizi Takip Edin</h4>
            <div class="social-icons">
                <a href="<?php echo get_content('social_instagram_url', '#'); ?>" target="_blank" aria-label="Instagram">
                    <i class="icon-instagram"></i> </a>
                <a href="<?php echo get_content('social_facebook_url', '#'); ?>" target="_blank" aria-label="Facebook">
                    <i class="icon-facebook"></i>
                </a>
                <a href="<?php echo get_content('social_youtube_url', '#'); ?>" target="_blank" aria-label="YouTube">
                    <i class="icon-youtube"></i>
                </a>
            </div>
            <p><strong>İletişim:</strong> <?php echo get_content('contact_email', 'info@cicekyasamkocu.com'); ?></p>
        </div>
        
    </div>
    <div class="footer-bottom">
        <p><?php echo get_content('footer_copyright', '© ' . date('Y') . ' cicekyasamkocu.com. Tüm hakları saklıdır.'); ?></p>
    </div>
</footer>