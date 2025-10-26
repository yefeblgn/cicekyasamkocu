<?php
// Bu dosya layouts/main.php içine render edilir.
// Tüm içerik 'get_content()' yardımcısı ile çekilir.
?>

<style>
    .hero-section {
        height: 80vh; /* Ekran yüksekliğinin %80'i */
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 2rem;
        background-size: cover;
        background-position: center;
        color: #fff;
        position: relative;
    }
    /* Resmin çok parlak olmasını engellemek için overlay */
    .hero-section::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; bottom: 0;
        background: rgba(0, 0, 0, 0.5); /* Siyah overlay */
        z-index: 1;
    }
    .hero-content {
        position: relative;
        z-index: 2;
        max-width: 700px;
    }
    .hero-content h1 {
        font-size: 3.5rem;
        margin-bottom: 1rem;
    }
    .hero-content p {
        font-size: 1.5rem;
        margin-bottom: 2rem;
    }
    /* (btn, btn-primary, btn-lg stilleri style.css'te olmalı) */
</style>

<section class="hero-section" 
         style="background-image: url('<?php echo get_content('home_hero_image_url'); ?>');">
         
    <div class="hero-content" data-animation="fade-in-up">
        
        <h1 data-animation-delay="0.2s"><?php echo get_content('home_hero_title', 'Hayatınızın Kontrolünü Elinize Alın'); ?></h1>
        
        <p data-animation-delay="0.4s"><?php echo get_content('home_hero_subtitle', 'Profesyonel yaşam koçluğu ile potansiyelinizi keşfedin.'); ?></p>
        
        <a href="<?php echo get_content('home_hero_button_link', '/store'); ?>" 
           class="btn btn-primary btn-lg" 
           data-animation-delay="0.6s">
            <?php echo get_content('home_hero_button_text', 'Hemen Başla'); ?>
        </a>
        
    </div>
</section>

<div class="page-container">
    <h2 style="text-align:center; margin-top: 3rem;">Neden Biz?</h2>
    </div>