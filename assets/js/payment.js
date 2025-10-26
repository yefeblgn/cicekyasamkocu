/*
 * payment.js
 * Açıklama: Ödeme sayfalarıyla ilgili JavaScript kodları.
 * (Kupon kodu doğrulama, sepet güncelleme vb. için)
 */

document.addEventListener('DOMContentLoaded', function() {

    // Örnek: Kupon Kodu Formu
    const couponForm = document.getElementById('coupon-form');
    
    if (couponForm) {
        couponForm.addEventListener('submit', function(e) {
            e.preventDefault(); // Formun normal gönderilmesini engelle
            
            const couponCode = document.getElementById('coupon-code-input').value;
            
            // 'fetch' ile sunucuya kuponu kontrol etme isteği atılabilir
            /*
            fetch('/payment/check-coupon', {
                method: 'POST',
                body: JSON.stringify({ code: couponCode }),
                headers: { 'Content-Type': 'application/json' }
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Toplam fiyatı güncelle
                } else {
                    // Hata göster
                }
            });
            */
            console.log('Kupon kodu gönderildi (simülasyon):', couponCode);
        });
    }

    // Not: Mevcut Iyzico akışımızda (Checkout Form) bu dosya
    // doğrudan bir rol oynamamaktadır. Iyzico kendi script'ini
    // controller tarafından basılan forma enjekte eder.
    
});