/**
 * ================================================================
 * SHOPPING CART SYSTEM
 * ================================================================
 * SessionStorage + Database Hybrid Cart Management
 * Features: Add/Remove items, Update quantity, Real-time total
 */

class ShoppingCart {
    constructor() {
        this.apiBase = '/api/cart';
        this.items = [];
        this.total = 0;
        this.init();
    }
    
    init() {
        // Load cart from server
        this.loadCart();
        
        // Event listeners
        this.attachEventListeners();
        
        // Update badge on load
        this.updateBadge();
        
        // Mini cart toggle
        this.initMiniCart();
    }
    
    /**
     * Sepeti sunucudan yükle
     */
    async loadCart() {
        try {
            const response = await fetch(this.apiBase);
            const data = await response.json();
            
            if (data.success) {
                this.items = data.items || [];
                this.total = data.total || 0;
                this.updateBadge();
                this.updateMiniCart();
                
                // Eğer cart sayfasındaysak, render et
                if (document.getElementById('cart-items-container')) {
                    this.renderCartPage();
                }
            }
        } catch (error) {
            console.error('Sepet yüklenirken hata:', error);
        }
    }
    
    /**
     * Sepete ürün ekle
     */
    async addToCart(productId, quantity = 1) {
        try {
            const response = await fetch(`${this.apiBase}/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId, quantity })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Sepeti yeniden yükle
                await this.loadCart();
                
                // Success notification
                this.showNotification('✅ Ürün sepete eklendi!', 'success');
                
                // Animate badge
                this.animateBadge();
                
                return true;
            } else {
                this.showNotification('❌ ' + (data.error || 'Hata oluştu'), 'error');
                return false;
            }
        } catch (error) {
            console.error('Sepete eklenirken hata:', error);
            this.showNotification('❌ Bağlantı hatası', 'error');
            return false;
        }
    }
    
    /**
     * Sepetten ürün çıkar
     */
    async removeFromCart(productId) {
        if (!confirm('Bu ürünü sepetten çıkarmak istediğinize emin misiniz?')) {
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBase}/remove`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                await this.loadCart();
                this.showNotification('🗑️ Ürün sepetten çıkarıldı', 'info');
                
                // Cart sayfasındaysak item'ı animate et
                const itemElement = document.querySelector(`[data-product-id="${productId}"]`);
                if (itemElement) {
                    itemElement.style.animation = 'slideOutRight 0.3s ease';
                    setTimeout(() => itemElement.remove(), 300);
                }
            }
        } catch (error) {
            console.error('Sepetten çıkarılırken hata:', error);
        }
    }
    
    /**
     * Miktar güncelle
     */
    async updateQuantity(productId, quantity) {
        if (quantity < 1) {
            this.removeFromCart(productId);
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBase}/update`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId, quantity })
            });
            
            const data = await response.json();
            
            if (data.success) {
                await this.loadCart();
            }
        } catch (error) {
            console.error('Miktar güncellenirken hata:', error);
        }
    }
    
    /**
     * Sepeti temizle
     */
    async clearCart() {
        if (!confirm('Sepetteki tüm ürünleri temizlemek istediğinize emin misiniz?')) {
            return;
        }
        
        try {
            const response = await fetch(`${this.apiBase}/clear`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.items = [];
                this.total = 0;
                this.updateBadge();
                this.updateMiniCart();
                this.renderCartPage();
                this.showNotification('🗑️ Sepet temizlendi', 'info');
            }
        } catch (error) {
            console.error('Sepet temizlenirken hata:', error);
        }
    }
    
    /**
     * Badge'i güncelle
     */
    updateBadge() {
        const badge = document.getElementById('cart-badge');
        if (badge) {
            const count = this.items.reduce((sum, item) => sum + item.quantity, 0);
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }
    
    /**
     * Badge animasyonu
     */
    animateBadge() {
        const badge = document.getElementById('cart-badge');
        if (badge) {
            badge.classList.add('badge-bounce');
            setTimeout(() => badge.classList.remove('badge-bounce'), 500);
        }
    }
    
    /**
     * Mini cart'ı güncelle (header dropdown)
     */
    updateMiniCart() {
        const miniCart = document.getElementById('mini-cart-items');
        if (!miniCart) return;
        
        if (this.items.length === 0) {
            miniCart.innerHTML = `
                <div class="empty-cart">
                    <p>🛒 Sepetiniz boş</p>
                </div>
            `;
            return;
        }
        
        let html = '';
        this.items.slice(0, 3).forEach(item => {
            html += `
                <div class="mini-cart-item" data-product-id="${item.product_id}">
                    <img src="${item.cover_image || '/assets/images/placeholder.jpg'}" alt="${item.title}">
                    <div class="mini-item-info">
                        <h4>${item.title}</h4>
                        <p>${item.quantity}x ${parseFloat(item.price_at_add).toFixed(2)} TL</p>
                    </div>
                    <button class="mini-remove-btn" onclick="cart.removeFromCart(${item.product_id})">×</button>
                </div>
            `;
        });
        
        if (this.items.length > 3) {
            html += `<p class="mini-cart-more">+${this.items.length - 3} ürün daha...</p>`;
        }
        
        html += `
            <div class="mini-cart-footer">
                <div class="mini-cart-total">
                    <strong>Toplam:</strong>
                    <strong>${this.total.toFixed(2)} TL</strong>
                </div>
                <a href="/cart" class="btn btn-primary btn-block">Sepete Git</a>
            </div>
        `;
        
        miniCart.innerHTML = html;
    }
    
    /**
     * Mini cart toggle
     */
    initMiniCart() {
        const cartIcon = document.getElementById('cart-icon');
        const miniCartDropdown = document.getElementById('mini-cart-dropdown');
        
        if (cartIcon && miniCartDropdown) {
            cartIcon.addEventListener('click', (e) => {
                e.preventDefault();
                miniCartDropdown.classList.toggle('show');
            });
            
            // Dışarı tıklanınca kapat
            document.addEventListener('click', (e) => {
                if (!cartIcon.contains(e.target) && !miniCartDropdown.contains(e.target)) {
                    miniCartDropdown.classList.remove('show');
                }
            });
        }
    }
    
    /**
     * Cart sayfasını render et
     */
    renderCartPage() {
        const container = document.getElementById('cart-items-container');
        if (!container) return;
        
        if (this.items.length === 0) {
            container.innerHTML = `
                <div class="empty-cart-page">
                    <div class="empty-cart-icon">🛒</div>
                    <h2>Sepetiniz Boş</h2>
                    <p>Henüz sepetinize ürün eklemediniz.</p>
                    <a href="/store" class="btn btn-primary btn-lg">Alışverişe Başla</a>
                </div>
            `;
            
            // Sidebar'ı gizle
            const sidebar = document.getElementById('cart-sidebar');
            if (sidebar) sidebar.style.display = 'none';
            
            return;
        }
        
        let html = '';
        this.items.forEach(item => {
            const subtotal = item.price_at_add * item.quantity;
            html += `
                <div class="cart-item" data-product-id="${item.product_id}">
                    <div class="cart-item-image">
                        <img src="${item.cover_image || '/assets/images/placeholder.jpg'}" alt="${item.title}">
                    </div>
                    <div class="cart-item-details">
                        <h3>${item.title}</h3>
                        <p class="cart-item-type">${item.type === 'video' ? '📹 Video Kurs' : '📚 E-Kitap'}</p>
                        <p class="cart-item-price">${parseFloat(item.price_at_add).toFixed(2)} TL</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.product_id}, ${item.quantity - 1})">-</button>
                        <input type="number" value="${item.quantity}" min="1" max="99" 
                               onchange="cart.updateQuantity(${item.product_id}, parseInt(this.value))">
                        <button class="qty-btn" onclick="cart.updateQuantity(${item.product_id}, ${item.quantity + 1})">+</button>
                    </div>
                    <div class="cart-item-subtotal">
                        <strong>${subtotal.toFixed(2)} TL</strong>
                    </div>
                    <button class="cart-item-remove" onclick="cart.removeFromCart(${item.product_id})" title="Sepetten Çıkar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>
            `;
        });
        
        container.innerHTML = html;
        
        // Sidebar'ı güncelle
        this.updateCartSidebar();
    }
    
    /**
     * Cart sidebar (özet)
     */
    updateCartSidebar() {
        const sidebar = document.getElementById('cart-sidebar');
        if (!sidebar) return;
        
        sidebar.style.display = 'block';
        
        const subtotalEl = document.getElementById('cart-subtotal');
        const totalEl = document.getElementById('cart-total');
        
        if (subtotalEl) subtotalEl.textContent = this.total.toFixed(2) + ' TL';
        if (totalEl) totalEl.textContent = this.total.toFixed(2) + ' TL';
    }
    
    /**
     * Event listeners
     */
    attachEventListeners() {
        // "Sepete Ekle" butonları
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart-btn') || 
                e.target.closest('.add-to-cart-btn')) {
                e.preventDefault();
                const btn = e.target.closest('.add-to-cart-btn') || e.target;
                const productId = btn.dataset.productId;
                if (productId) {
                    this.addToCart(parseInt(productId));
                }
            }
        });
        
        // Sepeti temizle butonu
        const clearBtn = document.getElementById('clear-cart-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearCart());
        }
    }
    
    /**
     * Notification göster
     */
    showNotification(message, type = 'info') {
        // Basit toast notification
        const toast = document.createElement('div');
        toast.className = `cart-toast cart-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Global cart instance
const cart = new ShoppingCart();

// Window load event
window.addEventListener('DOMContentLoaded', () => {
    cart.init();
});
