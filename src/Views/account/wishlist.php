<?php
/**
 * Wishlist/Favorites Page
 */
?>

<link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/wishlist.css">

<div class="wishlist-page-container">
    <div class="wishlist-page-header">
        <h1>❤️ Favorilerim</h1>
        <p class="wishlist-count">
            <?php 
            $count = count($wishlistItems);
            if ($count > 0) {
                echo "$count ürün listenizde";
            } else {
                echo "Henüz favori ürününüz yok";
            }
            ?>
        </p>
    </div>
    
    <div id="wishlist-items-container">
        <?php if (empty($wishlistItems)): ?>
            <div class="empty-wishlist-page">
                <div class="empty-wishlist-icon">❤️</div>
                <h2>Favori Listeniz Boş</h2>
                <p>Henüz favori ürününüz yok. Beğendiğiniz ürünleri buraya ekleyebilirsiniz.</p>
                <a href="<?php echo SITE_URL; ?>/store" class="btn btn-primary btn-lg">Mağazayı Keşfet</a>
            </div>
        <?php else: ?>
            <div class="wishlist-grid">
                <?php foreach ($wishlistItems as $item): ?>
                    <div class="wishlist-card" data-wishlist-product-id="<?php echo $item['product_id']; ?>">
                        <button class="wishlist-remove-btn" onclick="wishlist.remove(<?php echo $item['product_id']; ?>)" title="Favorilerden Çıkar">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                        
                        <a href="<?php echo SITE_URL; ?>/store/product?id=<?php echo $item['product_id']; ?>" class="wishlist-card-link">
                            <div class="wishlist-card-image">
                                <img src="<?php echo $item['cover_image'] ?? SITE_URL . '/assets/images/placeholder.jpg'; ?>" 
                                     alt="<?php echo htmlspecialchars($item['title']); ?>">
                                <span class="wishlist-type-badge">
                                    <?php echo $item['type'] === 'video' ? '📹 Video Kurs' : '📚 E-Kitap'; ?>
                                </span>
                            </div>
                            <div class="wishlist-card-content">
                                <h3><?php echo htmlspecialchars($item['title']); ?></h3>
                                <?php if (!empty($item['description'])): ?>
                                    <p><?php echo htmlspecialchars(substr($item['description'], 0, 80)) . '...'; ?></p>
                                <?php endif; ?>
                                <div class="wishlist-card-footer">
                                    <span class="wishlist-price"><?php echo number_format($item['price'], 2); ?> TL</span>
                                    <span class="wishlist-date">
                                        Eklenme: <?php echo date('d M Y', strtotime($item['added_at'])); ?>
                                    </span>
                                </div>
                            </div>
                        </a>
                        
                        <div class="wishlist-card-actions">
                            <button class="btn-add-to-cart add-to-cart-btn" data-product-id="<?php echo $item['product_id']; ?>">
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                                </svg>
                                Sepete Ekle
                            </button>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>
    </div>
</div>

<script src="<?php echo SITE_URL; ?>/assets/js/wishlist.js"></script>
