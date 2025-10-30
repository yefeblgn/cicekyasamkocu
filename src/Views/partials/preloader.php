<?php
// Bu dosya layouts/main.php tarafından çağırılır.

/*
   ÖNEMLİ DÜZELTME:
   
   Bir önceki adımda (layouts/main.php) preloader HTML'ini doğrudan
   şablon içine yazmıştık. Senin dosya yapına tam uyması için
   layouts/main.php içindeki '<div id="preloader">...</div>' 
   bölümünü silip yerine şunu yazmalısın:
   
   <?php require_once BASE_PATH . '/src/Views/partials/preloader.php'; ?>
*/
?>

<!-- Modern Minimal Preloader -->
<div id="preloader">
    <div class="preloader-content">
        <!-- Logo Animasyonu (opsiyonel) -->
        <div class="preloader-logo">
            <svg width="80" height="80" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="50" cy="50" r="45" stroke="url(#gradient1)" stroke-width="3" fill="none" opacity="0.3"/>
                <path d="M50 10 A40 40 0 0 1 90 50" stroke="url(#gradient1)" stroke-width="6" stroke-linecap="round" fill="none">
                    <animateTransform attributeName="transform" type="rotate" from="0 50 50" to="360 50 50" dur="1.5s" repeatCount="indefinite"/>
                </path>
                <defs>
                    <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:#007bff;stop-opacity:1" />
                        <stop offset="100%" style="stop-color:#0056b3;stop-opacity:1" />
                    </linearGradient>
                </defs>
            </svg>
        </div>
        
        <!-- Loading Dots -->
        <div class="preloader-dots">
            <div class="preloader-dot"></div>
            <div class="preloader-dot"></div>
            <div class="preloader-dot"></div>
        </div>
        
        <p>Yükleniyor...</p>
    </div>
</div>