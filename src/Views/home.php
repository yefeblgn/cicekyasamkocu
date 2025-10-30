<?php
// Anasayfa - Hero Section + Öne Çıkan Özellikler + Son Ürünler
// $content dizisi Controller'dan gelir
?>

<!-- Hero Section -->
<section class="hero-section" 
         style="background-image: url('<?php echo get_image_or_placeholder(get_content('home_hero_image_url', 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=1920&h=1080&fit=crop'), 'cover'); ?>');">
    <div class="hero-content" data-animation="fade-in-up">
        <h1 data-animation-delay="0.2s">
            <?php echo get_content('home_hero_title', 'Hayatınızın Kontrolünü Elinize Alın'); ?>
        </h1>
        <p data-animation-delay="0.4s">
            <?php echo get_content('home_hero_subtitle', 'Profesyonel yaşam koçluğu ile potansiyelinizi keşfedin ve hayallerinize ulaşın.'); ?>
        </p>
        <a href="<?php echo SITE_URL . get_content('home_hero_button_link', '/store'); ?>" 
           class="btn btn-primary btn-lg btn-pulse ripple-effect" 
           data-animation-delay="0.6s">
            <?php echo get_content('home_hero_button_text', 'Hemen Başla'); ?>
        </a>
    </div>
</section>

<!-- Özellikler Bölümü -->
<section class="features-section">
    <div class="page-container">
        <h2 class="section-title" data-animation="fade-in">Neden Biz?</h2>
        <p class="section-subtitle" data-animation="fade-in">Size en iyi hizmeti sunmak için buradayız</p>
        
        <div class="features-grid">
            <div class="feature-card" data-animation="fade-in-up">
                <div class="feature-icon">
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M12 2L2 7l10 5 10-5-10-5z"></path>
                        <path d="M2 17l10 5 10-5M2 12l10 5 10-5"></path>
                    </svg>
                </div>
                <h3>Profesyonel Eğitim</h3>
                <p>Sertifikalı yaşam koçlarımız ile dünya standartlarında eğitim içerikleri.</p>
            </div>
            
            <div class="feature-card" data-animation="fade-in-up">
                <div class="feature-icon">
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                </div>
                <h3>Esnek Öğrenme</h3>
                <p>7/24 erişim ile istediğiniz zaman, istediğiniz yerden öğrenme imkanı.</p>
            </div>
            
            <div class="feature-card" data-animation="fade-in-up">
                <div class="feature-icon">
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                        <circle cx="9" cy="7" r="4"></circle>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                </div>
                <h3>Topluluk Desteği</h3>
                <p>Binlerce öğrenci ile birlikte öğrenin ve deneyimlerinizi paylaşın.</p>
            </div>
            
            <div class="feature-card" data-animation="fade-in-up">
                <div class="feature-icon">
                    <svg width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                    </svg>
                </div>
                <h3>Kişisel Gelişim</h3>
                <p>Kendinizi tanıyın, potansiyelinizi keşfedin ve hedeflerinize ulaşın.</p>
            </div>
        </div>
    </div>
</section>

<!-- İstatistikler Bölümü -->
<section class="stats-section">
    <div class="page-container">
        <div class="stats-grid">
            <div class="stat-item" data-animation="zoom-in">
                <div class="stat-number text-gradient">5000+</div>
                <div class="stat-label">Mutlu Öğrenci</div>
            </div>
            <div class="stat-item" data-animation="zoom-in">
                <div class="stat-number text-gradient">150+</div>
                <div class="stat-label">Video Kurs</div>
            </div>
            <div class="stat-item" data-animation="zoom-in">
                <div class="stat-number text-gradient">50+</div>
                <div class="stat-label">E-Kitap</div>
            </div>
            <div class="stat-item" data-animation="zoom-in">
                <div class="stat-number text-gradient">%98</div>
                <div class="stat-label">Memnuniyet Oranı</div>
            </div>
        </div>
    </div>
</section>

<!-- CTA Section -->
<section class="cta-section" data-animation="fade-in">
    <div class="page-container">
        <div class="cta-content">
            <h2>Hayallerinize Ulaşmaya Hazır Mısınız?</h2>
            <p>Bugün başlayın ve yaşamınızı dönüştürün. İlk adımı atmanız için buradayız.</p>
            <div class="cta-buttons">
                <a href="<?php echo SITE_URL; ?>/store" class="btn btn-primary btn-lg ripple-effect">Mağazayı Keşfet</a>
                <a href="<?php echo SITE_URL; ?>/demo/videos" class="btn btn-secondary btn-lg">Ücretsiz Demolar</a>
            </div>
        </div>
    </div>
</section>

<style>
/* Hero Section Styles */
.hero-section {
    height: 90vh;
    min-height: 500px;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 2rem;
    background-size: cover;
    background-position: center;
    color: #fff;
    position: relative;
    margin-top: 70px;
    border-radius: 0 0 20px 20px;
    overflow: hidden;
}

.hero-section::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%);
    z-index: 1;
}

.hero-content {
    position: relative;
    z-index: 2;
    max-width: 800px;
}

.hero-content h1 {
    font-size: clamp(2.5rem, 5vw, 4rem);
    color: #fff;
    text-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    margin-bottom: 1.5rem;
    font-weight: 700;
}

.hero-content p {
    font-size: clamp(1.1rem, 2.5vw, 1.5rem);
    text-shadow: 0 2px 5px rgba(0, 0, 0, 0.3);
    margin-bottom: 2.5rem;
    font-weight: 300;
    line-height: 1.6;
}

/* Features Section */
.features-section {
    padding: 5rem 0;
    background: linear-gradient(180deg, #f8f9fa 0%, #ffffff 100%);
}

.section-title {
    text-align: center;
    font-size: 2.5rem;
    margin-bottom: 1rem;
    color: #212529;
}

.section-subtitle {
    text-align: center;
    font-size: 1.2rem;
    color: #6c757d;
    margin-bottom: 3rem;
}

.features-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.feature-card {
    background: #ffffff;
    padding: 2.5rem;
    border-radius: 15px;
    text-align: center;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.08);
    transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.feature-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 15px 40px rgba(0, 0, 0, 0.15);
}

.feature-icon {
    color: #007bff;
    margin-bottom: 1.5rem;
}

.feature-card h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: #212529;
}

.feature-card p {
    color: #6c757d;
    line-height: 1.7;
}

/* Stats Section */
.stats-section {
    padding: 4rem 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: #fff;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 2rem;
    text-align: center;
}

.stat-item {
    padding: 2rem;
}

.stat-number {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.stat-label {
    font-size: 1.1rem;
    opacity: 0.9;
    font-weight: 300;
}

/* CTA Section */
.cta-section {
    padding: 5rem 0;
    background: #f8f9fa;
}

.cta-content {
    text-align: center;
    max-width: 800px;
    margin: 0 auto;
}

.cta-content h2 {
    font-size: 2.5rem;
    margin-bottom: 1.5rem;
    color: #212529;
}

.cta-content p {
    font-size: 1.2rem;
    color: #6c757d;
    margin-bottom: 2.5rem;
}

.cta-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
    flex-wrap: wrap;
}

@media (max-width: 768px) {
    .hero-section {
        margin-top: 0;
        border-radius: 0;
    }
    
    .features-grid {
        grid-template-columns: 1fr;
    }
    
    .stats-grid {
        grid-template-columns: repeat(2, 1fr);
    }
    
    .cta-buttons {
        flex-direction: column;
    }
    
    .cta-buttons .btn {
        width: 100%;
    }
}
</style>