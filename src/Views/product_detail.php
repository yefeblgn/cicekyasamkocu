<?php
// $title ve $product (dizi) değişkenleri Controller'dan gelir.
?>

<style>
    .product-detail-container {
        max-width: 1100px;
        margin: 2rem auto;
        padding: 2rem;
        background: #fff;
        display: flex;
        gap: 2.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
    }
    .product-detail-image {
        flex: 2;
    }
    .product-detail-image img {
        width: 100%;
        border-radius: 8px;
    }
    .product-detail-info {
        flex: 3;
    }
    .product-detail-info h1 {
        margin-top: 0;
        font-size: 2.5rem;
    }
    .product-price {
        display: block;
        font-size: 2.2rem;
        font-weight: 700;
        color: #007bff;
        margin-bottom: 1.5rem;
    }
    .product-description {
        margin-top: 2rem;
    }
    .product-description h3 {
        border-bottom: 2px solid #f0f0f0;
        padding-bottom: 0.5rem;
    }
    .product-description p {
        font-size: 1.1rem;
        line-height: 1.7;
    }
    
    @media (max-width: 768px) {
        .product-detail-container { flex-direction: column; }
    }
</style>

<div class="product-detail-container" data-animation="fade-in-up">
    
    <div class="product-detail-image">
        <img src="<?php echo htmlspecialchars($product['cover_image_url'] ?? '/public/assets/images/placeholder.jpg'); ?>" 
             alt="<?php echo htmlspecialchars($product['title']); ?>">
    </div>
    
    <div class="product-detail-info">
        <h1><?php echo htmlspecialchars($product['title']); ?></h1>
        
        <span class="product-price">
            <?php echo number_format((float)$product['price'], 2, ',', '.'); ?> TL
        </span>
        
        <?php if ($product['is_demo']): ?>
            <div class="alert alert-info">Bu bir demo ürünüdür.</div>
        <?php else: ?>
            <form action="<?php echo SITE_URL; ?>/payment/checkout" method="POST">
                <input type="hidden" name="product_id" value="<?php echo $product['product_id']; ?>">
                <button type="submit" class="btn btn-primary btn-lg" style="width: 100%;">
                    Hemen Satın Al
                </button>
            </form>
        <?php endif; ?>
        
        <div class="product-description">
            <h3>Ürün Açıklaması</h3>
            <p><?php echo nl2br(htmlspecialchars($product['description'])); ?></p>
        </div>
    </div>
</div>