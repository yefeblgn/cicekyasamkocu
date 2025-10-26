<?php
// $title ve $ebooks (ürün dizisi) değişkenleri Controller'dan gelir.
?>

<style>
    .page-container { max-width: 1200px; margin: 2rem auto; padding: 2rem; }
    .product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1.5rem; }
    .empty-state { text-align: center; padding: 3rem; background: #f9f9f9; border-radius: 8px; }
    /* (Ürün kartı stilleri store.php'de de kullanılacağı için style.css'e taşınmalı) */
</style>

<div class="page-container">
    <h1 data-animation="fade-in"><?php echo htmlspecialchars($title); ?></h1>
    <p class="page-subtitle" data-animation="fade-in">Ücretli içeriklerimize göz atmadan önce ücretsiz demo e-kitaplarımızı inceleyin.</p>

    <?php if (empty($ebooks)): ?>
        
        <div class="empty-state">
            <p>Şu anda gösterilecek bir demo e-kitap bulunmuyor.</p>
        </div>

    <?php else: ?>
        
        <div class="product-grid">
            <?php foreach ($ebooks as $product): ?>
                <div class="product-card" data-animation="fade-in-up">
                    <a href="<?php echo SITE_URL; ?>/store/product?id=<?php echo $product['product_id']; ?>" class="product-card-link">
                        <div class="product-card-image">
                            <img src="<?php echo htmlspecialchars($product['cover_image_url'] ?? '/public/assets/images/placeholder.jpg'); ?>" 
                                 alt="<?php echo htmlspecialchars($product['title']); ?>">
                            <span class="product-badge demo">DEMO</span>
                        </div>
                        <div class="product-card-content">
                            <h3><?php echo htmlspecialchars($product['title']); ?></h3>
                            <div class="product-card-footer">
                                <span class="price">Ücretsiz</span>
                            </div>
                        </div>
                    </a>
                </div>
            <?php endforeach; ?>
        </div>
        
    <?php endif; ?>
</div>