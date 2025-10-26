/*
 * preload.js
 * Açıklama: Sayfadaki tüm içerikler (resimler, stiller) yüklendikten sonra
 * yükleme ekranını (preloader) yavaşça gizler ve ana site içeriğini gösterir.
 * Bu dosya <head> içinde çağrılmalıdır.
 */

// 'load' olayı, sayfanın GÖRSELLER DAHİL tüm kaynaklarının yüklenmesini bekler.
window.addEventListener('load', function() {
    
    // Yükleme ekranı ve ana site sarmalayıcısını seç
    const preloader = document.getElementById('preloader');
    const siteWrapper = document.getElementById('site-wrapper');
    
    if (preloader) {
        // 1. Preloader'a 'loaded' sınıfı ekle
        // (Bu, animations.css'teki fade-out animasyonunu tetikler)
        preloader.classList.add('loaded');
        
        // 2. Animasyon bittikten sonra preloader'ı DOM'dan kaldır (isteğe bağlı)
        preloader.addEventListener('transitionend', function() {
            // preloader.remove(); // Veya gizli kalsın:
            preloader.style.display = 'none';
        });
    }

    if (siteWrapper) {
        // 3. Ana site içeriğini görünür yap
        // (layouts/main.php'de 'visibility: hidden' olarak başlamıştı)
        siteWrapper.style.visibility = 'visible';
    }
    
    // Animasyonları tetikleyecek fonksiyonu (main.js'deki) burada çağır
    // Bu, preloader gizlendikten sonra animasyonların başlamasını sağlar.
    if (typeof initScrollAnimations === 'function') {
        initScrollAnimations();
    }
});