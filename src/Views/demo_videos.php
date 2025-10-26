<?php
// $title ve $videos (ürün dizisi) değişkenleri Controller'dan gelir.
?>

<div class="page-container">
    <h1 data-animation="fade-in"><?php echo htmlspecialchars($title); ?></h1>
    <p class="page-subtitle" data-animation="fade-in">Ücretli kurslarımıza göz atmadan önce ücretsiz demo videolarımızı izleyin.</p>

    <?php if (empty($videos)): ?>
        
        <div class="empty-state">
            <p>Şu anda gösterilecek bir demo video bulunmuyor.</p>
        </div>

    <?php else: ?>
        
        <div class="product-grid">
            <?php foreach ($videos as $product): ?>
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