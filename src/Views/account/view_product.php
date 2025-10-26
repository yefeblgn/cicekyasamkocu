<?php
// Bu dosya layouts/main.php içine render edilecek
// $title, $product ve $files değişkenleri AccountController'dan geliyor.
?>

<style>
    /* Bu stilleri /public/assets/css/style.css dosyanıza taşıyabilirsiniz */
    .product-view-container { max-width: 1200px; margin: 2rem auto; padding: 2rem; }
    .product-view-container h1 { margin-bottom: 0.5rem; }
    .product-description { font-size: 1.1rem; color: #555; margin-bottom: 2rem; }
    
    /* Video Kursu Stilleri */
    .video-layout {
        display: flex;
        gap: 1.5rem;
    }
    .video-player-wrapper {
        flex: 3; /* Oynatıcı 3 birim yer kaplar */
        background: #000;
        border-radius: 8px;
        overflow: hidden;
    }
    #main-video-player { width: 100%; height: auto; min-height: 450px; }
    
    .video-playlist {
        flex: 1; /* Liste 1 birim yer kaplar */
        max-height: 600px;
        overflow-y: auto;
        background: #f9f9f9;
        border-radius: 8px;
    }
    .playlist-item {
        padding: 1rem;
        border-bottom: 1px solid #eee;
        cursor: pointer;
        transition: background-color 0.3s ease;
    }
    .playlist-item:hover { background-color: #f0f0f0; }
    .playlist-item.active { background-color: #007bff; color: #fff; }
    .playlist-item h4 { margin: 0; font-size: 1rem; }
    
    /* E-Kitap Stilleri */
    .ebook-list { list-style: none; padding: 0; }
    .ebook-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        background: #f9f9f9;
        border-radius: 8px;
        margin-bottom: 1rem;
    }
    .ebook-item h4 { margin: 0; }
    .btn-download {
        padding: 0.75rem 1.5rem;
        background-color: #28a745;
        color: #fff;
        text-decoration: none;
        border-radius: 5px;
        font-weight: 600;
        transition: background-color 0.3s ease;
    }
    .btn-download:hover { background-color: #218838; }
    
    @media (max-width: 992px) {
        .video-layout { flex-direction: column; }
    }
</style>

<div class="product-view-container">
    <h1><?php echo htmlspecialchars($product['title']); ?></h1>
    <p class="product-description"><?php echo nl2br(htmlspecialchars($product['description'])); ?></p>
    
    <hr style="margin: 2rem 0;">

    <?php if (empty($files)): ?>
        <p>Bu ürün için henüz bir içerik (video/pdf) yüklenmemiş.</p>
    <?php endif; ?>


    <?php if ($product['type'] === 'video' && !empty($files)): ?>
        
        <div class="video-layout">
            <div class="video-player-wrapper">
                <video id="main-video-player" src="<?php echo SITE_URL; ?>/account/stream?id=<?php echo $files[0]['file_id']; ?>" controls autoplay>
                    Tarayıcınız video oynatmayı desteklemiyor.
                </video>
            </div>
            
            <div class="video-playlist" id="playlist-container">
                <?php foreach ($files as $index => $file): ?>
                    <div class="playlist-item <?php echo $index == 0 ? 'active' : ''; ?>" 
                         data-stream-url="<?php echo SITE_URL; ?>/account/stream?id=<?php echo $file['file_id']; ?>">
                        <h4><?php echo htmlspecialchars($file['file_title']); ?></h4>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>

    <?php elseif ($product['type'] === 'ebook' && !empty($files)): ?>

        <div class="ebook-list">
            <?php foreach ($files as $file): ?>
                <div class="ebook-item">
                    <h4><?php echo htmlspecialchars($file['file_title']); ?></h4>
                    <a href="<?php echo SITE_URL; ?>/account/stream?id=<?php echo $file['file_id']; ?>" class="btn-download" target="_blank">
                        Görüntüle / İndir
                    </a>
                </div>
            <?php endforeach; ?>
        </div>

    <?php endif; ?>
    
</div>

<?php if ($product['type'] === 'video'): ?>
<script>
    // Bu script'i /public/assets/js/main.js dosyanıza taşıyabilirsiniz
    document.addEventListener('DOMContentLoaded', function() {
        const player = document.getElementById('main-video-player');
        const playlistItems = document.querySelectorAll('.playlist-item');
        
        playlistItems.forEach(item => {
            item.addEventListener('click', function() {
                // Aktif stili ayarla
                document.querySelector('.playlist-item.active')?.classList.remove('active');
                this.classList.add('active');
                
                // Oynatıcı kaynağını değiştir ve oynat
                const videoUrl = this.getAttribute('data-stream-url');
                player.src = videoUrl;
                player.play();
            });
        });
    });
</script>
<?php endif; ?>