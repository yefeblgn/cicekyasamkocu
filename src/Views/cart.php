<?php
/**
 * Shopping Cart Page
 */
?>

<link rel="stylesheet" href="<?php echo SITE_URL; ?>/assets/css/cart.css">

<div class="cart-page-container">
    <div class="cart-items-section">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <h2>🛒 Sepetim</h2>
        </div>
        
        <div id="cart-items-container">
            <!-- Cart items will be rendered by JavaScript -->
            <div style="text-align: center; padding: 60px 20px; color: #636e72;">
                <div style="font-size: 40px; margin-bottom: 15px;">⏳</div>
                <p>Sepetiniz yükleniyor...</p>
            </div>
        </div>
    </div>
    
    <div class="cart-sidebar" id="cart-sidebar" style="display: none;">
        <h3>Sipariş Özeti</h3>
        
        <div class="cart-summary-row">
            <span>Ara Toplam:</span>
            <span id="cart-subtotal">0.00 TL</span>
        </div>
        
        <div class="cart-summary-row">
            <span>KDV (%18):</span>
            <span id="cart-tax">0.00 TL</span>
        </div>
        
        <div class="cart-summary-row total">
            <span>Toplam:</span>
            <span id="cart-total">0.00 TL</span>
        </div>
        
        <button class="checkout-btn" onclick="window.location.href='/payment/checkout'">
            💳 Ödemeye Geç
        </button>
        
        <a href="/store" class="continue-shopping-btn">
            ← Alışverişe Devam Et
        </a>
        
        <button id="clear-cart-btn">
            🗑️ Sepeti Temizle
        </button>
        
        <div style="margin-top: 20px; padding: 15px; background: #f0f9ff; border-radius: 8px; font-size: 13px; color: #636e72;">
            <strong>💡 Bilgi:</strong> Sepetinizdeki ürünler 7 gün boyunca saklanır.
        </div>
    </div>
</div>

<script src="<?php echo SITE_URL; ?>/assets/js/cart.js"></script>

<script>
// KDV hesaplama
function updateTaxAndTotal() {
    const subtotal = parseFloat(document.getElementById('cart-subtotal')?.textContent || 0);
    const tax = subtotal * 0.18;
    const total = subtotal + tax;
    
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');
    
    if (taxEl) taxEl.textContent = tax.toFixed(2) + ' TL';
    if (totalEl) totalEl.textContent = total.toFixed(2) + ' TL';
}

// Cart değişince KDV'yi güncelle
const originalUpdateCartSidebar = cart.updateCartSidebar;
cart.updateCartSidebar = function() {
    originalUpdateCartSidebar.call(this);
    updateTaxAndTotal();
};
</script>
