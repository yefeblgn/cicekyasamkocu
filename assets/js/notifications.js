/**
 * Bildirim Sistemi - Notification Manager
 * Real-time notifications with polling, badge counter, dropdown
 */

class NotificationManager {
    constructor() {
        this.bellIcon = null;
        this.badge = null;
        this.dropdown = null;
        this.notifications = [];
        this.unreadCount = 0;
        this.pollingInterval = null;
        this.pollingDelay = 30000; // 30 saniye
        this.isDropdownOpen = false;
        
        this.init();
    }
    
    init() {
        // DOM elementlerini bul
        this.bellIcon = document.getElementById('notification-bell');
        this.badge = document.getElementById('notification-badge');
        this.dropdown = document.getElementById('notification-dropdown');
        
        if (!this.bellIcon) {
            console.warn('Notification bell icon not found');
            return;
        }
        
        // Event listeners
        this.bellIcon.addEventListener('click', (e) => this.toggleDropdown(e));
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.notification-wrapper')) {
                this.closeDropdown();
            }
        });
        
        // İlk yükleme
        this.fetchUnread();
        
        // Polling başlat
        this.startPolling();
    }
    
    async fetchUnread() {
        try {
            const response = await fetch('/api/notifications/unread');
            const data = await response.json();
            
            if (data.success) {
                this.notifications = data.notifications;
                this.unreadCount = data.unread_count;
                this.updateBadge();
                
                if (this.isDropdownOpen) {
                    this.renderDropdown();
                }
            }
        } catch (error) {
            console.error('Fetch notifications error:', error);
        }
    }
    
    updateBadge() {
        if (!this.badge) return;
        
        if (this.unreadCount > 0) {
            this.badge.textContent = this.unreadCount > 99 ? '99+' : this.unreadCount;
            this.badge.style.display = 'flex';
            this.animateBadge();
        } else {
            this.badge.style.display = 'none';
        }
    }
    
    animateBadge() {
        if (!this.badge) return;
        
        this.badge.style.animation = 'none';
        setTimeout(() => {
            this.badge.style.animation = 'bounce 0.6s ease';
        }, 10);
    }
    
    toggleDropdown(e) {
        e.preventDefault();
        e.stopPropagation();
        
        if (this.isDropdownOpen) {
            this.closeDropdown();
        } else {
            this.openDropdown();
        }
    }
    
    openDropdown() {
        if (!this.dropdown) return;
        
        this.isDropdownOpen = true;
        this.dropdown.classList.add('show');
        this.renderDropdown();
    }
    
    closeDropdown() {
        if (!this.dropdown) return;
        
        this.isDropdownOpen = false;
        this.dropdown.classList.remove('show');
    }
    
    renderDropdown() {
        if (!this.dropdown) return;
        
        if (this.notifications.length === 0) {
            this.dropdown.innerHTML = `
                <div class="notification-header">
                    <h3>Bildirimler</h3>
                </div>
                <div class="notification-empty">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                        <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    </svg>
                    <p>Henüz bildiriminiz yok</p>
                </div>
            `;
            return;
        }
        
        const notificationsHTML = this.notifications.map(notification => 
            this.renderNotificationItem(notification)
        ).join('');
        
        this.dropdown.innerHTML = `
            <div class="notification-header">
                <h3>Bildirimler <span class="count">(${this.unreadCount})</span></h3>
                ${this.unreadCount > 0 ? `
                    <button class="mark-all-read-btn" onclick="notificationManager.markAllRead()">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="20 6 9 17 4 12"></polyline>
                        </svg>
                        Tümünü Okundu İşaretle
                    </button>
                ` : ''}
            </div>
            
            <div class="notification-list">
                ${notificationsHTML}
            </div>
            
            <div class="notification-footer">
                <a href="/account/notifications" class="view-all-link">
                    Tüm Bildirimleri Gör
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                </a>
            </div>
        `;
    }
    
    renderNotificationItem(notification) {
        const icon = this.getNotificationIcon(notification.type);
        const timeAgo = this.getTimeAgo(notification.created_at);
        const isUnread = notification.is_read == 0;
        
        return `
            <div class="notification-item ${isUnread ? 'unread' : ''}" 
                 data-id="${notification.notification_id}"
                 onclick="notificationManager.handleNotificationClick(${notification.notification_id})">
                
                <div class="notification-icon ${notification.type}">
                    ${icon}
                </div>
                
                <div class="notification-content">
                    <h4 class="notification-title">${this.escapeHtml(notification.title)}</h4>
                    <p class="notification-message">${this.escapeHtml(notification.message)}</p>
                    <span class="notification-time">${timeAgo}</span>
                </div>
                
                ${isUnread ? '<div class="unread-dot"></div>' : ''}
                
                <button class="notification-delete" 
                        onclick="event.stopPropagation(); notificationManager.deleteNotification(${notification.notification_id})"
                        title="Sil">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                </button>
            </div>
        `;
    }
    
    getNotificationIcon(type) {
        const icons = {
            order: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                <line x1="3" y1="6" x2="21" y2="6"></line>
                <path d="M16 10a4 4 0 0 1-8 0"></path>
            </svg>`,
            payment: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect>
                <line x1="1" y1="10" x2="23" y2="10"></line>
            </svg>`,
            system: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>`,
            message: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
            </svg>`
        };
        
        return icons[type] || icons.system;
    }
    
    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = Math.floor((now - time) / 1000); // saniye
        
        if (diff < 60) return 'Az önce';
        if (diff < 3600) return Math.floor(diff / 60) + ' dakika önce';
        if (diff < 86400) return Math.floor(diff / 3600) + ' saat önce';
        if (diff < 604800) return Math.floor(diff / 86400) + ' gün önce';
        
        return time.toLocaleDateString('tr-TR', { 
            day: 'numeric', 
            month: 'short',
            year: 'numeric'
        });
    }
    
    async handleNotificationClick(notificationId) {
        await this.markAsRead(notificationId);
    }
    
    async markAsRead(notificationId) {
        try {
            const response = await fetch('/api/notifications/mark-read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notification_id: notificationId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // UI güncelle
                const item = document.querySelector(`.notification-item[data-id="${notificationId}"]`);
                if (item) {
                    item.classList.remove('unread');
                    const dot = item.querySelector('.unread-dot');
                    if (dot) dot.remove();
                }
                
                // Badge güncelle
                this.unreadCount = Math.max(0, this.unreadCount - 1);
                this.updateBadge();
                
                // Dropdown header güncelle
                if (this.isDropdownOpen) {
                    this.renderDropdown();
                }
            }
        } catch (error) {
            console.error('Mark as read error:', error);
        }
    }
    
    async markAllRead() {
        try {
            const response = await fetch('/api/notifications/mark-all-read', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });
            
            const data = await response.json();
            
            if (data.success) {
                this.showToast('✅ Tüm bildirimler okundu olarak işaretlendi', 'success');
                this.fetchUnread();
            }
        } catch (error) {
            console.error('Mark all read error:', error);
            this.showToast('❌ İşlem başarısız', 'error');
        }
    }
    
    async deleteNotification(notificationId) {
        if (!confirm('Bu bildirimi silmek istediğinizden emin misiniz?')) {
            return;
        }
        
        try {
            const response = await fetch('/api/notifications/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notification_id: notificationId })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // UI'dan kaldır
                const item = document.querySelector(`.notification-item[data-id="${notificationId}"]`);
                if (item) {
                    item.style.animation = 'fadeOutRight 0.3s ease';
                    setTimeout(() => {
                        item.remove();
                        
                        // Liste boşsa yeniden render et
                        const list = document.querySelector('.notification-list');
                        if (list && list.children.length === 0) {
                            this.fetchUnread();
                        }
                    }, 300);
                }
                
                this.showToast('✅ Bildirim silindi', 'success');
            }
        } catch (error) {
            console.error('Delete notification error:', error);
            this.showToast('❌ Silme işlemi başarısız', 'error');
        }
    }
    
    startPolling() {
        this.pollingInterval = setInterval(() => {
            this.fetchUnread();
        }, this.pollingDelay);
    }
    
    stopPolling() {
        if (this.pollingInterval) {
            clearInterval(this.pollingInterval);
            this.pollingInterval = null;
        }
    }
    
    showToast(message, type = 'info') {
        // Toast notification (basit implementasyon)
        const toast = document.createElement('div');
        toast.className = `notification-toast notification-toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('show');
        }, 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize on page load
let notificationManager;

document.addEventListener('DOMContentLoaded', () => {
    // Sadece giriş yapmış kullanıcılar için
    const bellIcon = document.getElementById('notification-bell');
    if (bellIcon) {
        notificationManager = new NotificationManager();
    }
});

// Sayfa kapatılırken polling'i durdur
window.addEventListener('beforeunload', () => {
    if (notificationManager) {
        notificationManager.stopPolling();
    }
});
