<?php
// Bu dosya layouts/main.php içine render edilecek
// $title değişkeni Router'dan geliyor.
?>
<style>
    .error-container {
        text-align: center;
        padding: 5rem 2rem;
        max-width: 700px;
        margin: 3rem auto;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .error-container h1 {
        font-size: 6rem;
        color: #ccc;
        margin: 0;
        line-height: 1;
    }
    .error-container h2 {
        font-size: 1.75rem;
        color: var(--color-text);
        margin-top: 1rem;
    }
    .error-container p {
        font-size: 1.1rem;
        color: var(--color-text-light);
        margin-top: 1rem;
    }
    .error-container a {
        margin-top: 2rem;
    }
</style>

<div class="error-container" data-animation="fade-in-up">
    <h1>404</h1>
    <h2><?php echo htmlspecialchars($title ?? 'Sayfa Bulunamadı'); ?></h2>
    <p>Aradığınız sayfa mevcut değil, kaldırılmış veya adı değiştirilmiş olabilir.</p>
    <a href="<?php echo SITE_URL; ?>/" class="btn btn-primary">Anasayfaya Dön</a>
</div>