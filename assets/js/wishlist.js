/**
 * ================================================================
 * WISHLIST SYSTEM
 * ================================================================
 * Favorite products management with localStorage sync
 */

class Wishlist {
    constructor() {
        this.apiBase = '/api/wishlist';
        this.items = [];
        this.init();
    }
    
    init() {
        // Load wishlist from server
        this.loadWishlist();
        
        // Attach event listeners
        this.attachEventListeners();
        
        // Update badge
        this.updateBadge();
        
        // Check current page products
        this.checkPageProducts();
    }
    
    /**
     * Wishlist'i sunucudan yükle
     */
    async loadWishlist() {
        try {
            const response = await fetch(this.apiBase);
            const data = await response.json();
            
            if (data.success) {
                this.items = data.items || [];
                this.updateBadge();
                
                // Wishlist sayfasındaysak, render et
                if (document.getElementById('wishlist-items-container')) {
                    this.renderWishlistPage();
                }
            }
        } catch (error) {
            console.error('Wishlist yüklenirken hata:', error);
        }
    }
    
    /**
     * Favorilere ekle/çıkar toggle
     */
    async toggle(productId) {
        try {
            const response = await fetch(`${this.apiBase}/toggle`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: productId })
            });
            
            const data = await response.json();
            
            if (response.status === 401) {
                // Giriş yapılmamış
                this.showNotification('❗ Favorilere eklemek için giriş yapın', 'warning');
                setTimeout(() => {
                    window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
                }, 1500);
                return false;
            }
            
            if (data.success) {
                await this.loadWishlist();
                
                // Heart icon'u güncelle
                const heartBtn = document.querySelector(`[data-product-id="${productId}"].wishlist-toggle`);
                if (heartBtn) {
                    if (data.in_wishlist) {
                        heartBtn.classList.add('active');
                        heartBtn.setAttribute('title', 'Favorilerden Çıkar');
                    } else {
                        heartBtn.classList.remove('active');
                        heartBtn.setAttribute('title', 'Favorilere Ekle');
                    }
                }
                
                // Notification
                if (data.action === 'added') {
                    this.showNotification('❤️ Favorilere eklendi!', 'success');
                } else {
                    this.showNotification('💔 Favorilerden çıkarıldı', 'info');
                }
                
                return data.in_wishlist;
            }
        } catch (error) {
            console.error('Wishlist toggle hatası:', error);
            this.showNotification('❌ Bağlantı hatası', 'error');
            return false;
        }
    }
    
    /**
     * Favorilerden ürün çıkar (wishlist sayfasında)
     */
    async remove(productId) {
        if (!confirm('Bu ürünü favorilerden çıkarmak istediğinize emin misiniz?')) {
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
                await this.loadWishlist();
                this.showNotification('🗑️ Favorilerden çıkarıldı', 'info');
                
                // Animate and remove
                const itemElement = document.querySelector(`[data-wishlist-product-id="${productId}"]`);
                if (itemElement) {
                    itemElement.style.animation = 'fadeOutLeft 0.3s ease';
                    setTimeout(() => {
                        itemElement.remove();
                        if (this.items.length === 0) {
                            this.renderWishlistPage();
                        }
                    }, 300);
                }
            }
        } catch (error) {
            console.error('Remove from wishlist error:', error);
        }
    }
    
    /**
     * Badge'i güncelle (header'daki kalp ikonu)
     */
    updateBadge() {
        const badge = document.getElementById('wishlist-badge');
        if (badge) {
            const count = this.items.length;
            badge.textContent = count;
            badge.style.display = count > 0 ? 'flex' : 'none';
        }
    }
    
    /**
     * Sayfadaki ürünlerin wishlist durumunu kontrol et
     */
    async checkPageProducts() {
        const heartButtons = document.querySelectorAll('.wishlist-toggle');
        
        heartButtons.forEach(async (btn) => {
            const productId = btn.dataset.productId;
            if (productId) {
                const inWishlist = this.items.some(item => item.product_id == productId);
                
                if (inWishlist) {
                    btn.classList.add('active');
                    btn.setAttribute('title', 'Favorilerden Çıkar');
                } else {
                    btn.classList.remove('active');
                    btn.setAttribute('title', 'Favorilere Ekle');
                }
            }
        });
    }
    
    /**
     * Wishlist sayfasını render et
     */
    renderWishlistPage() {
        const container = document.getElementById('wishlist-items-container');
        if (!container) return;
        
        if (this.items.length === 0) {
            container.innerHTML = `
                <div class="empty-wishlist-page">
                    <div class="empty-wishlist-icon">❤️</div>
                    <h2>Favori Listeniz Boş</h2>
                    <p>Henüz favori ürününüz yok. Beğendiğiniz ürünleri buraya ekleyebilirsiniz.</p>
                    <a href="/store" class="btn btn-primary btn-lg">Mağazayı Keşfet</a>
                </div>
            `;
            return;
        }
        
        let html = '<div class="wishlist-grid">';
        
        this.items.forEach(item => {
            html += `
                <div class="wishlist-card" data-wishlist-product-id="${item.product_id}">
                    <button class="wishlist-remove-btn" onclick="wishlist.remove(${item.product_id})" title="Favorilerden Çıkar">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                    
                    <a href="/store/product?id=${item.product_id}" class="wishlist-card-link">
                        <div class="wishlist-card-image">
                            <img src="${item.cover_image || '/assets/images/placeholder.jpg'}" alt="${item.title}">
                            <span class="wishlist-type-badge">${item.type === 'video' ? '📹 Video' : '📚 E-Kitap'}</span>
                        </div>
                        <div class="wishlist-card-content">
                            <h3>${item.title}</h3>
                            ${item.description ? `<p>${this.truncate(item.description, 80)}</p>` : ''}
                            <div class="wishlist-card-footer">
                                <span class="wishlist-price">${parseFloat(item.price).toFixed(2)} TL</span>
                                <span class="wishlist-date">Eklenme: ${this.formatDate(item.added_at)}</span>
                            </div>
                        </div>
                    </a>
                    
                    <div class="wishlist-card-actions">
                        <button class="btn-add-to-cart add-to-cart-btn" data-product-id="${item.product_id}">
                            <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M0 1.5A.5.5 0 0 1 .5 1H2a.5.5 0 0 1 .485.379L2.89 3H14.5a.5.5 0 0 1 .491.592l-1.5 8A.5.5 0 0 1 13 12H4a.5.5 0 0 1-.491-.408L2.01 3.607 1.61 2H.5a.5.5 0 0 1-.5-.5zM5 12a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm7 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4zm-7 1a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm7 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                            </svg>
                            Sepete Ekle
                        </button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    /**
     * Event listeners
     */
    attachEventListeners() {
        // Heart button clicks (product cards)
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('wishlist-toggle') || 
                e.target.closest('.wishlist-toggle')) {
                e.preventDefault();
                e.stopPropagation();
                
                const btn = e.target.closest('.wishlist-toggle') || e.target;
                const productId = btn.dataset.productId;
                
                if (productId) {
                    this.toggle(parseInt(productId));
                }
            }
        });
    }
    
    /**
     * Helper: Metin kısalt
     */
    truncate(text, length) {
        if (text.length <= length) return text;
        return text.substring(0, length) + '...';
    }
    
    /**
     * Helper: Tarih formatla
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('tr-TR', options);
    }
    
    /**
     * Notification göster
     */
    showNotification(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `wishlist-toast wishlist-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Global wishlist instance
const wishlist = new Wishlist();

// Window load
window.addEventListener('DOMContentLoaded', () => {
    wishlist.init();
});
