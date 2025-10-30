<?php
// $title ve $products (ürün dizisi) değişkenleri Controller'dan gelir.
// Stiller için demo_*.php dosyalarındaki .product-grid kullanılabilir.
?>

<div class="page-container">
    <?php echo show_flash_message(); ?>
    
    <?php if (isset($_GET['payment']) && $_GET['payment'] === 'failed'): ?>
        <div class="alert alert-error" data-animation="fade-in">
            <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
            </svg>
            <div>
                <strong>Ödeme Başarısız!</strong>
                <p>Ödemeniz işlenirken bir sorun oluştu. Lütfen tekrar deneyin veya farklı bir ödeme yöntemi kullanın.</p>
            </div>
        </div>
    <?php endif; ?>
    
    <div class="page-header" data-animation="fade-in">
        <h1><?php echo htmlspecialchars($title); ?></h1>
        <p class="page-subtitle">Potansiyelinizi ortaya çıkaracak profesyonel eğitimler ve kaynaklar burada.</p>
    </div>

    <?php if (empty($products)): ?>
        
        <div class="empty-state" data-animation="zoom-in">
            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="10"></circle>
                <path d="M12 6v6l4 2"></path>
            </svg>
            <h3>Yakında Yeni Ürünler!</h3>
            <p>Mağazamız şu anda güncelleniyor.</p>
            <p>Çok yakında harika içeriklerle karşınızda olacağız.</p>
            <a href="<?php echo SITE_URL; ?>/demo/videos" class="btn btn-primary">Ücretsiz Demolara Göz At</a>
        </div>

    <?php else: ?>
        
        <div class="filter-bar" data-animation="fade-in">
            <div class="result-count">
                <strong><?php echo count($products); ?></strong> ürün bulundu
            </div>
            <div class="filter-buttons">
                <button class="filter-btn active" data-filter="all">Tümü</button>
                <button class="filter-btn" data-filter="video">Video Kurslar</button>
                <button class="filter-btn" data-filter="ebook">E-Kitaplar</button>
            </div>
        </div>
        
        <div class="product-grid">
            <?php foreach ($products as $product): ?>
                
                <div class="product-card card-hover-lift" data-animation="fade-in-up" data-type="<?php echo $product['type']; ?>">
                    <!-- Wishlist Heart Button -->
                    <button class="wishlist-toggle" data-product-id="<?php echo $product['product_id']; ?>" title="Favorilere Ekle" onclick="event.preventDefault(); event.stopPropagation();">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                    
                    <a href="<?php echo SITE_URL; ?>/store/product?id=<?php echo $product['product_id']; ?>" class="product-card-link">
                        <div class="product-card-image">
                            <?php 
                            $imageUrl = $product['cover_image_url'];
                            $placeholderType = $product['type'] === 'ebook' ? 'ebook' : 'video';
                            ?>
                            <img src="<?php echo get_image_or_placeholder($imageUrl, $placeholderType); ?>" 
                                 alt="<?php echo htmlspecialchars($product['title']); ?>"
                                 loading="lazy">
                            
                            <?php if ($product['type'] === 'video'): ?>
                                <span class="product-badge">Video Kurs</span>
                            <?php elseif ($product['type'] === 'ebook'): ?>
                                <span class="product-badge" style="background: #28a745;">E-Kitap</span>
                            <?php endif; ?>
                            
                            <?php if (!empty($product['duration_minutes']) && $product['duration_minutes'] > 0): ?>
                                <div class="duration-badge">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                        <circle cx="12" cy="12" r="10"></circle>
                                        <polyline points="12 6 12 12 16 14"></polyline>
                                    </svg>
                                    <?php 
                                    $hours = floor($product['duration_minutes'] / 60);
                                    $mins = $product['duration_minutes'] % 60;
                                    if ($hours > 0) {
                                        echo $hours . ' saat ' . ($mins > 0 ? $mins . ' dk' : '');
                                    } else {
                                        echo $mins . ' dakika';
                                    }
                                    ?>
                                </div>
                            <?php endif; ?>
                        </div>
                        
                        <div class="product-card-content">
                            <h3><?php echo htmlspecialchars($product['title']); ?></h3>
                            
                            <?php if (!empty($product['description'])): ?>
                                <p class="product-excerpt">
                                    <?php echo truncate_text($product['description'], 100); ?>
                                </p>
                            <?php endif; ?>
                            
                            <div class="product-card-footer">
                                <span class="price">
                                    <?php if ($product['price'] > 0): ?>
                                        <?php echo format_price((float)$product['price']); ?>
                                    <?php else: ?>
                                        <span class="free-badge">ÜCRETSİZ</span>
                                    <?php endif; ?>
                                </span>
                                <button class="btn-quick-view">Detayları Gör</button>
                            </div>
                        </div>
                    </a>
                    
                    <?php if ($product['price'] > 0 && !$product['is_demo']): ?>
                        <!-- Sepete Ekle ve Satın Al Butonları -->
                        <div class="product-actions" onclick="event.stopPropagation();">
                            <button class="btn-add-to-cart add-to-cart-btn" data-product-id="<?php echo $product['product_id']; ?>">
                                <svg width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                                </svg>
                                Sepete Ekle
                            </button>
                            <form action="<?php echo SITE_URL; ?>/payment/checkout" method="POST" class="product-buy-form" style="display: inline-block;">
                                <input type="hidden" name="product_id" value="<?php echo $product['product_id']; ?>">
                                <input type="hidden" name="csrf_token" value="<?php echo generate_csrf_token(); ?>">
                                <button type="submit" class="btn-buy-now-small">
                                    Hemen Al
                                </button>
                            </form>
                        </div>
                    <?php endif; ?>
                </div>
            <?php endforeach; ?>
        </div>
        
    <?php endif; ?>
</div>

<style>
.page-header {
    text-align: center;
    margin-bottom: 3rem;
    padding: 2rem 0;
}

.page-header h1 {
    font-size: 2.5rem;
    margin-bottom: 1rem;
    color: #212529;
}

.empty-state {
    text-align: center;
    padding: 5rem 2rem;
    background: #ffffff;
    border-radius: 15px;
    box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
}

.empty-state svg {
    margin: 0 auto 2rem;
    color: #007bff;
    opacity: 0.5;
}

.empty-state h3 {
    font-size: 1.8rem;
    margin-bottom: 1rem;
    color: #212529;
}

.empty-state p {
    color: #6c757d;
    font-size: 1.1rem;
    margin-bottom: 0.5rem;
}

.empty-state .btn {
    margin-top: 2rem;
}

.filter-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding: 1.5rem;
    background: #ffffff;
    border-radius: 10px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.result-count {
    font-size: 1.1rem;
    color: #6c757d;
}

.filter-buttons {
    display: flex;
    gap: 0.5rem;
}

.filter-btn {
    padding: 0.6rem 1.2rem;
    border: 2px solid #dee2e6;
    background: transparent;
    color: #6c757d;
    border-radius: 25px;
    cursor: pointer;
    transition: all 0.3s ease;
    font-weight: 600;
}

.filter-btn:hover,
.filter-btn.active {
    background: #007bff;
    color: #ffffff;
    border-color: #007bff;
}

.product-excerpt {
    font-size: 0.95rem;
    color: #6c757d;
    line-height: 1.6;
    margin: 1rem 0;
}

.duration-badge {
    position: absolute;
    bottom: 1rem;
    right: 1rem;
    background: rgba(0, 0, 0, 0.7);
    color: #ffffff;
    padding: 0.4rem 0.8rem;
    border-radius: 20px;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.3rem;
}

.duration-badge svg {
    width: 14px;
    height: 14px;
}

.btn-quick-view {
    background: transparent;
    border: none;
    color: #007bff;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.3s ease;
}

.btn-quick-view:hover {
    color: #0056b3;
}

.product-buy-form {
    position: absolute;
    top: 1rem;
    right: 1rem;
    z-index: 10;
}

.btn-buy-now {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.6rem 1.2rem;
    background: linear-gradient(135deg, #007bff, #0056b3);
    color: #ffffff;
    border: none;
    border-radius: 25px;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    box-shadow: 0 4px 15px rgba(0, 123, 255, 0.3);
    transition: all 0.3s ease;
}

.btn-buy-now:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 123, 255, 0.4);
}

.btn-buy-now svg {
    width: 16px;
    height: 16px;
}

.free-badge {
    background: linear-gradient(135deg, #28a745, #1e7e34);
    color: white;
    padding: 0.3rem 0.8rem;
    border-radius: 20px;
    font-size: 0.85rem;
    font-weight: 700;
}

@media (max-width: 768px) {
    .filter-bar {
        flex-direction: column;
        gap: 1rem;
    }
    
    .filter-buttons {
        flex-wrap: wrap;
        justify-content: center;
    }
    
    .btn-buy-now {
        padding: 0.5rem 1rem;
        font-size: 0.85rem;
    }
}
</style>

<script>
// Basit filtreleme
document.addEventListener('DOMContentLoaded', function() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Aktif sınıfı değiştir
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            
            productCards.forEach(card => {
                if (filter === 'all') {
                    card.style.display = 'block';
                } else {
                    const type = card.getAttribute('data-type');
                    card.style.display = type === filter ? 'block' : 'none';
                }
            });
        });
    });
});
</script>