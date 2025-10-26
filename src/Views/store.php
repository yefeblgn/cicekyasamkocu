<?php
// $title ve $products (ürün dizisi) değişkenleri Controller'dan gelir.
// Stiller için demo_*.php dosyalarındaki .product-grid kullanılabilir.
?>

<div class="page-container">
    <h1 data-animation="fade-in"><?php echo htmlspecialchars($title); ?></h1>
    <p class="page-subtitle" data-animation="fade-in">Potansiyelinizi ortaya çıkaracak eğitimler ve kaynaklar burada.</p>

    <?php if (empty($products)): ?>
        
        <div class="empty-state">
            <p>Mağazada şu anda satılık bir ürün bulunmuyor.</p>
            <p>Lütfen daha sonra tekrar kontrol edin.</p>
        </div>

    <?php else: ?>
        
        <div class="product-grid">
            <?php foreach ($products as $product): ?>
                
                <div class="product-card" data-animation="fade-in-up">
                    <a href="<?php echo SITE_URL; ?>/store/product?id=<?php echo $product['product_id']; ?>" class="product-card-link">
                        <div class="product-card-image">
                            <img src="<?php echo htmlspecialchars($product['cover_image_url'] ?? '/public/assets/images/placeholder.jpg'); ?>" 
                                 alt="<?php echo htmlspecialchars($product['title']); ?>">
                        </div>
                        <div class="product-card-content">
                            <h3><?php echo htmlspecialchars($product['title']); ?></h3>
                            <div class="product-card-footer">
                                <span class="price">
                                    <?php echo number_format((float)$product['price'], 2, ',', '.'); ?> TL
                                </span>
                            </div>
                        </div>
                    </a>
                </div>
            <?php endforeach; ?>
        </div>
        
    <?php endif; ?>
</div>