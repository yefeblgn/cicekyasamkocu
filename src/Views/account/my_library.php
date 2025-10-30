<?php
// Bu dosya layouts/main.php içine render edilecek
// $title ve $products değişkenleri AccountController'dan geliyor.
?>

<?php if (isset($_GET['payment']) && $_GET['payment'] === 'success'): ?>
    <script>
        // Başarılı ödeme sonrası konfeti animasyonu
        document.addEventListener('DOMContentLoaded', function() {
            const alertDiv = document.createElement('div');
            alertDiv.className = 'alert alert-success';
            alertDiv.style.cssText = 'position:fixed;top:20px;right:20px;z-index:10000;animation:slideInRight 0.5s ease;';
            alertDiv.innerHTML = `
                <svg width="24" height="24" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
                </svg>
                <div>
                    <strong>🎉 Ödeme Başarılı!</strong>
                    <p>Satın aldığınız ürün kütüphanenize eklendi. Hemen izlemeye başlayabilirsiniz!</p>
                </div>
            `;
            document.body.appendChild(alertDiv);
            
            // 5 saniye sonra kaldır
            setTimeout(function() {
                alertDiv.style.animation = 'slideOutRight 0.5s ease';
                setTimeout(() => alertDiv.remove(), 500);
            }, 5000);
        });
    </script>
<?php endif; ?>

<style>
    /* Bu stilleri /public/assets/css/style.css dosyanıza taşıyabilirsiniz */
    .account-container { max-width: 1000px; margin: 2rem auto; padding: 2rem; background: #fff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .account-container h1 { margin-bottom: 2rem; border-bottom: 2px solid #f0f0f0; padding-bottom: 1rem; }
    .library-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1.5rem; }
    .product-card-lib {
        border-radius: 8px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
        transition: transform 0.3s ease, box-shadow 0.3s ease;
        background: #fff;
    }
    .product-card-lib:hover { transform: translateY(-5px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
    .product-card-lib img { width: 100%; height: 180px; object-fit: cover; border-bottom: 1px solid #eee; }
    .product-card-lib-content { padding: 1rem; }
    .product-card-lib-content h3 { margin: 0 0 0.5rem 0; font-size: 1.2rem; }
    .product-card-lib-content .btn-view {
        display: block;
        margin-top: 1rem;
        padding: 0.75rem;
        background-color: #007bff; /* Primary button color */
        color: #fff;
        text-align: center;
        border-radius: 5px;
        text-decoration: none;
        font-weight: 600;
        transition: background-color 0.3s ease;
    }
    .product-card-lib-content .btn-view:hover { background-color: #0056b3; }
    .empty-state { text-align: center; padding: 3rem; background: #f9f9f9; border-radius: 8px; }
</style>

<div class="account-container">
    <h1><?php echo htmlspecialchars($title); ?></h1>

    <?php if (empty($products)): ?>
        
        <div class="empty-state">
            <p>Kütüphanenizde henüz bir ürün bulunmuyor.</p>
            <p>Mağazayı ziyaret ederek harika içerikleri keşfedebilirsiniz.</p>
            <a href="<?php echo SITE_URL; ?>/store" class="btn-view" style="display: inline-block; max-width: 200px;">Mağazaya Git</a>
        </div>

    <?php else: ?>

        <div class="library-grid">
            <?php foreach ($products as $product): ?>
                <div class="product-card-lib">
                    <img src="<?php echo htmlspecialchars($product['cover_image_url'] ?? '/public/assets/images/placeholder.jpg'); ?>" alt="<?php echo htmlspecialchars($product['title']); ?>">
                    <div class="product-card-lib-content">
                        <h3><?php echo htmlspecialchars($product['title']); ?></h3>
                        <p>Tip: <?php echo $product['type'] === 'video' ? 'Video Kurs' : 'E-Kitap'; ?></p>
                        
                        <a href="<?php echo SITE_URL; ?>/account/view?id=<?php echo $product['product_id']; ?>" class="btn-view">
                            İçeriği Görüntüle
                        </a>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>

    <?php endif; ?>
</div>