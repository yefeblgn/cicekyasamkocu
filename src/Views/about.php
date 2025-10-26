<?php
// Bu dosya layouts/main.php içine render edilir.
// $title değişkeni Controller'dan gelir.
// İçerikler (başlık, metin, resim) helpers.php'deki 'get_content()' ile çekilir.
?>

<style>
    .page-container { max-width: 1000px; margin: 2rem auto; padding: 2rem; }
    .about-section {
        display: flex;
        gap: 2rem;
        align-items: flex-start;
        background: #fff;
        padding: 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .about-image {
        flex: 1;
        max-width: 350px;
    }
    .about-image img {
        width: 100%;
        border-radius: 8px;
        object-fit: cover;
    }
    .about-content {
        flex: 2;
    }
    .about-content h1 {
        margin-top: 0;
        font-size: 2.5rem;
    }
    /* Admin panelinden (rich_text) gelen HTML içeriği stillendirir */
    .about-content .content-wrapper p {
        font-size: 1.1rem;
        line-height: 1.7;
        color: #333;
    }
    .about-content .content-wrapper strong {
        color: #0056b3; /* Vurgu rengi */
    }
    
    @media (max-width: 768px) {
        .about-section { flex-direction: column; }
        .about-image { max-width: 100%; }
    }
</style>

<div class="page-container">
    <div class="about-section" data-animation="fade-in-up">
        
        <div class="about-image">
            <img src="<?php echo get_content('about_page_image', '/public/assets/images/placeholder.jpg'); ?>" 
                 alt="<?php echo get_content('about_page_title', 'Hakkımda'); ?>">
        </div>
        
        <div class="about-content">
            <h1><?php echo get_content('about_page_title', 'Hakkımda'); ?></h1>
            
            <div class="content-wrapper">
                <?php echo get_rich_content('about_page_content', '<p>İçerik admin panelinden yüklenecek...</p>'); ?>
            </div>
        </div>
        
    </div>
</div>