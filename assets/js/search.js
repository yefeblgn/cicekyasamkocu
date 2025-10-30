/**
 * Arama Sistemi - Live Search with Filters
 * Debounced search, AJAX results, autocomplete
 */

class SearchBox {
    constructor() {
        this.searchInput = null;
        this.resultsContainer = null;
        this.suggestionsContainer = null;
        this.searchTimeout = null;
        this.currentQuery = '';
        this.filters = {
            type: 'all',
            min_price: '',
            max_price: '',
            sort: 'newest'
        };
        
        this.init();
    }
    
    init() {
        // DOM elementlerini bul
        this.searchInput = document.getElementById('search-input');
        this.resultsContainer = document.getElementById('search-results');
        this.suggestionsContainer = document.getElementById('search-suggestions');
        
        if (!this.searchInput) return;
        
        // Event listeners
        this.searchInput.addEventListener('input', (e) => this.handleInput(e));
        this.searchInput.addEventListener('focus', () => this.showSuggestions());
        this.searchInput.addEventListener('blur', () => this.hideSuggestions());
        
        // Filter listeners
        this.initFilters();
        
        // Click outside to close
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSuggestions();
            }
        });
        
        // Enter key to search
        this.searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.performFullSearch();
            }
        });
    }
    
    initFilters() {
        // Type filter
        const typeRadios = document.querySelectorAll('input[name="search-type"]');
        typeRadios.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.filters.type = e.target.value;
                this.performSearch();
            });
        });
        
        // Price filters
        const minPrice = document.getElementById('min-price');
        const maxPrice = document.getElementById('max-price');
        
        if (minPrice) {
            minPrice.addEventListener('change', (e) => {
                this.filters.min_price = e.target.value;
                this.performSearch();
            });
        }
        
        if (maxPrice) {
            maxPrice.addEventListener('change', (e) => {
                this.filters.max_price = e.target.value;
                this.performSearch();
            });
        }
        
        // Sort dropdown
        const sortSelect = document.getElementById('search-sort');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                this.filters.sort = e.target.value;
                this.performSearch();
            });
        }
    }
    
    handleInput(e) {
        const query = e.target.value.trim();
        this.currentQuery = query;
        
        // Clear previous timeout
        clearTimeout(this.searchTimeout);
        
        if (query.length === 0) {
            this.hideSuggestions();
            return;
        }
        
        // Debounce: 300ms bekle
        this.searchTimeout = setTimeout(() => {
            if (query.length >= 2) {
                this.fetchSuggestions(query);
            }
        }, 300);
    }
    
    async fetchSuggestions(query) {
        try {
            const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
            const data = await response.json();
            
            if (data.success && data.suggestions.length > 0) {
                this.renderSuggestions(data.suggestions);
            } else {
                this.hideSuggestions();
            }
        } catch (error) {
            console.error('Suggestion fetch error:', error);
        }
    }
    
    renderSuggestions(suggestions) {
        if (!this.suggestionsContainer) return;
        
        this.suggestionsContainer.innerHTML = suggestions.map(item => `
            <div class="suggestion-item" data-query="${this.escapeHtml(item.title)}">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <path d="m21 21-4.35-4.35"></path>
                </svg>
                <span>${this.highlightMatch(item.title, this.currentQuery)}</span>
            </div>
        `).join('');
        
        // Suggestion click event
        this.suggestionsContainer.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const query = item.getAttribute('data-query');
                this.searchInput.value = query;
                this.currentQuery = query;
                this.performFullSearch();
            });
        });
        
        this.showSuggestions();
    }
    
    highlightMatch(text, query) {
        const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
        return text.replace(regex, '<strong>$1</strong>');
    }
    
    showSuggestions() {
        if (this.suggestionsContainer && this.suggestionsContainer.children.length > 0) {
            this.suggestionsContainer.classList.add('show');
        }
    }
    
    hideSuggestions() {
        setTimeout(() => {
            if (this.suggestionsContainer) {
                this.suggestionsContainer.classList.remove('show');
            }
        }, 200);
    }
    
    async performSearch() {
        const query = this.currentQuery;
        
        if (query.length < 2) {
            this.clearResults();
            return;
        }
        
        this.showLoadingState();
        
        try {
            const params = new URLSearchParams({
                q: query,
                type: this.filters.type,
                sort: this.filters.sort
            });
            
            if (this.filters.min_price) params.append('min_price', this.filters.min_price);
            if (this.filters.max_price) params.append('max_price', this.filters.max_price);
            
            const response = await fetch(`/api/search?${params.toString()}`);
            const data = await response.json();
            
            if (data.success) {
                this.renderResults(data.results, data.total, query);
            } else {
                this.showError('Arama sırasında bir hata oluştu.');
            }
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Bağlantı hatası. Lütfen tekrar deneyin.');
        }
    }
    
    performFullSearch() {
        this.hideSuggestions();
        this.performSearch();
    }
    
    renderResults(results, total, query) {
        if (!this.resultsContainer) return;
        
        if (results.length === 0) {
            this.resultsContainer.innerHTML = `
                <div class="no-results">
                    <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                        <circle cx="11" cy="11" r="8"></circle>
                        <path d="m21 21-4.35-4.35"></path>
                    </svg>
                    <h3>"${this.escapeHtml(query)}" için sonuç bulunamadı</h3>
                    <p>Farklı anahtar kelimeler veya filtreler deneyebilirsiniz.</p>
                </div>
            `;
            return;
        }
        
        const resultsHTML = `
            <div class="search-results-header">
                <h2>${total} sonuç bulundu</h2>
                <p class="search-query">Arama: "<strong>${this.escapeHtml(query)}</strong>"</p>
            </div>
            
            <div class="search-results-grid">
                ${results.map(product => this.renderProductCard(product)).join('')}
            </div>
        `;
        
        this.resultsContainer.innerHTML = resultsHTML;
        this.resultsContainer.classList.add('show');
    }
    
    renderProductCard(product) {
        const priceFormatted = new Intl.NumberFormat('tr-TR', {
            style: 'currency',
            currency: 'TRY'
        }).format(product.price);
        
        const typeLabel = product.content_type === 'video' ? 'Video' : 'E-Kitap';
        const typeClass = product.content_type === 'video' ? 'type-video' : 'type-ebook';
        
        return `
            <div class="search-result-card" data-product-id="${product.product_id}">
                <div class="product-image">
                    <img src="${product.cover_image || '/assets/images/placeholder.jpg'}" alt="${this.escapeHtml(product.title)}">
                    <span class="product-type ${typeClass}">${typeLabel}</span>
                </div>
                
                <div class="product-info">
                    <h3 class="product-title">${this.escapeHtml(product.title)}</h3>
                    <p class="product-description">${this.truncate(product.description, 100)}</p>
                    
                    <div class="product-footer">
                        <span class="product-price">${priceFormatted}</span>
                        <a href="/store/product?id=${product.product_id}" class="btn-view-product">
                            Detayları Gör
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="5" y1="12" x2="19" y2="12"></line>
                                <polyline points="12 5 19 12 12 19"></polyline>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
        `;
    }
    
    showLoadingState() {
        if (this.resultsContainer) {
            this.resultsContainer.innerHTML = `
                <div class="search-loading">
                    <div class="spinner"></div>
                    <p>Aranıyor...</p>
                </div>
            `;
            this.resultsContainer.classList.add('show');
        }
    }
    
    clearResults() {
        if (this.resultsContainer) {
            this.resultsContainer.innerHTML = '';
            this.resultsContainer.classList.remove('show');
        }
    }
    
    showError(message) {
        if (this.resultsContainer) {
            this.resultsContainer.innerHTML = `
                <div class="search-error">
                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                    <p>${this.escapeHtml(message)}</p>
                </div>
            `;
        }
    }
    
    // Utility functions
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    escapeRegex(text) {
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    
    truncate(text, length) {
        if (!text) return '';
        if (text.length <= length) return this.escapeHtml(text);
        return this.escapeHtml(text.substring(0, length)) + '...';
    }
}

// Popular Searches Widget
class PopularSearches {
    constructor() {
        this.container = document.getElementById('popular-searches');
        if (this.container) {
            this.load();
        }
    }
    
    async load() {
        try {
            const response = await fetch('/api/search/popular');
            const data = await response.json();
            
            if (data.success && data.popular.length > 0) {
                this.render(data.popular);
            }
        } catch (error) {
            console.error('Popular searches error:', error);
        }
    }
    
    render(searches) {
        const html = `
            <h3>Popüler Aramalar</h3>
            <div class="popular-searches-list">
                ${searches.map((search, index) => `
                    <button class="popular-search-tag" data-query="${this.escapeHtml(search.query)}">
                        <span class="rank">${index + 1}</span>
                        ${this.escapeHtml(search.query)}
                        <span class="count">${search.search_count}</span>
                    </button>
                `).join('')}
            </div>
        `;
        
        this.container.innerHTML = html;
        
        // Click events
        this.container.querySelectorAll('.popular-search-tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                const query = tag.getAttribute('data-query');
                const searchInput = document.getElementById('search-input');
                if (searchInput) {
                    searchInput.value = query;
                    searchInput.focus();
                    if (window.searchBox) {
                        window.searchBox.currentQuery = query;
                        window.searchBox.performFullSearch();
                    }
                }
            });
        });
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    window.searchBox = new SearchBox();
    new PopularSearches();
});
