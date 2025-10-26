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

<style>
#preloader {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #ffffff; /* Veya sitenizin arkaplan rengi */
    z-index: 9999;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    transition: opacity 0.5s ease-out, visibility 0.5s ease-out;
}
#preloader.loaded {
    opacity: 0;
    visibility: hidden;
}
/* Basit bir dönen spinner animasyonu */
.loader-spinner {
    border: 5px solid #f3f3f3; /* Light grey */
    border-top: 5px solid #007bff; /* Mavi (site rengin) */
    border-radius: 50%;
    width: 50px;
    height: 50px;
    animation: spin 1s linear infinite;
}
#preloader p {
    margin-top: 1rem;
    font-size: 1.1rem;
    color: #333;
}
@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}
</style>

<div id="preloader">
    <div class="loader-spinner"></div>
    <p>Yükleniyor...</p>
</div>