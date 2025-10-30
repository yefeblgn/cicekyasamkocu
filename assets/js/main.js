/*
 * main.js
 * Açıklama: Sitenin ana (public) JavaScript dosyası.
 * Mobil menü, kaydırma animasyonları ve hesap sayfası etkileşimlerini yönetir.
 */

// Tüm DOM yüklendiğinde bu fonksiyonu çalıştır
document.addEventListener('DOMContentLoaded', function() {

    // --- 0. Theme Toggle (Dark/Light Mode) ---
    const themeToggle = document.getElementById('theme-toggle');
    const sunIcon = document.querySelector('.theme-icon.sun');
    const moonIcon = document.querySelector('.theme-icon.moon');
    
    // LocalStorage'dan tema tercihini oku
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Sayfa yüklendiğinde temayı uygula
    if (currentTheme === 'dark') {
        document.body.classList.add('dark-mode');
        if (sunIcon) sunIcon.style.display = 'none';
        if (moonIcon) moonIcon.style.display = 'block';
    }
    
    // Theme toggle butonuna tıklandığında
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            document.body.classList.toggle('dark-mode');
            
            // İkonları değiştir
            const isDark = document.body.classList.contains('dark-mode');
            if (sunIcon && moonIcon) {
                sunIcon.style.display = isDark ? 'none' : 'block';
                moonIcon.style.display = isDark ? 'block' : 'none';
            }
            
            // Tercihi localStorage'a kaydet
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }

    // --- 1. Mobil Menü Toggle ---
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const mainNav = document.querySelector('.main-nav');
    const header = document.querySelector('.site-header');

    if (menuToggle && mainNav && header) {
        menuToggle.addEventListener('click', function() {
            // Menüye 'active' sınıfı ekle/çıkar
            mainNav.classList.toggle('active');
            // Butona 'active' sınıfı ekle/çıkar (X ikonuna dönüşüm için)
            this.classList.toggle('active');
            // Header'a 'menu-open' sınıfı ekle (arka planı kaplaması için)
            header.classList.toggle('menu-open');
        });
    }

    // --- 2. Menü Dropdown (Mobil için) ---
    const dropdownLinks = document.querySelectorAll('.main-nav .dropdown > a');
    dropdownLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            // Sadece mobil ve tablet genişliğinde çalışsın
            if (window.innerWidth <= 992) {
                // Linkin varsayılan tıklama (#) eylemini engelle
                e.preventDefault();
                // Ebeveyn 'li' elementine 'open' sınıfı ekle/çıkar
                this.parentElement.classList.toggle('open');
            }
        });
    });

    // --- 3. Satın Alınan Video Oynatıcı (account/view_product.php) ---
    const mainVideoPlayer = document.getElementById('main-video-player');
    const playlistItems = document.querySelectorAll('.playlist-item');

    // Sadece video oynatıcı olan sayfada çalış
    if (mainVideoPlayer && playlistItems.length > 0) {
        playlistItems.forEach(item => {
            item.addEventListener('click', function() {
                // Tüm 'active' sınıflarını kaldır
                document.querySelector('.playlist-item.active')?.classList.remove('active');
                
                // Tıklanan öğeye 'active' sınıfı ekle
                this.classList.add('active');
                
                // Tıklanan öğenin video URL'sini al
                const videoUrl = this.getAttribute('data-stream-url');
                
                // Oynatıcının kaynağını (src) değiştir ve başlat
                mainVideoPlayer.src = videoUrl;
                mainVideoPlayer.play();
            });
        });
    }
}); // DOMContentLoaded sonu


// --- 4. Kaydırma (Scroll) Animasyonları ---
// İstediğin "şık webkit kullanımlı animasyonlar" için
// Bu fonksiyon, preloader.js tarafından çağrılır.
function initScrollAnimations() {
    
    // 'IntersectionObserver' API'si modern ve performanslı bir yoldur.
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Element göründüğünde 'is-visible' sınıfı ekle
                entry.target.classList.add('is-visible');
                // Animasyon bir kez çalışsın, gözlemlemeyi bırak
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1 // Elementin %10'u göründüğünde tetikle
    });

    // 'data-animation' niteliğine sahip tüm elementleri seç
    const animatedElements = document.querySelectorAll('[data-animation]');
    
    animatedElements.forEach(el => {
        // Gecikme (delay) ayarlanmışsa (örn: data-animation-delay="0.4s")
        const delay = el.getAttribute('data-animation-delay');
        if (delay) {
            el.style.transitionDelay = delay;
        }
        // Elementi gözlemlemeye başla
        observer.observe(el);
    });
}