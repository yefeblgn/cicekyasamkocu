/**
 * Admin Dashboard Grafikleri
 * Chart.js kullanarak satış, sipariş ve ürün istatistiklerini görselleştirir.
 */

class AdminDashboard {
    constructor() {
        this.charts = {
            sales: null,
            orders: null,
            products: null
        };
        
        this.init();
    }

    init() {
        // Sayfa yüklendiğinde tüm grafikleri oluştur
        this.loadSalesChart();
        this.loadOrdersChart();
        this.loadProductsChart();
    }

    /**
     * Son 30 günün satış grafiğini yükler (Line Chart)
     */
    async loadSalesChart() {
        const canvas = document.getElementById('salesChart');
        if (!canvas) return;

        try {
            const response = await fetch('/api/admin/sales-data');
            const result = await response.json();

            if (result.success && result.data) {
                const data = result.data;
                
                // Tarih ve gelir verilerini ayır
                const labels = data.map(item => {
                    const date = new Date(item.date);
                    return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
                });
                const revenues = data.map(item => parseFloat(item.revenue));

                // Chart.js ile line chart oluştur
                this.charts.sales = new Chart(canvas, {
                    type: 'line',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Günlük Gelir (₺)',
                            data: revenues,
                            borderColor: 'rgb(102, 126, 234)',
                            backgroundColor: 'rgba(102, 126, 234, 0.1)',
                            borderWidth: 3,
                            fill: true,
                            tension: 0.4,
                            pointRadius: 4,
                            pointHoverRadius: 6,
                            pointBackgroundColor: 'rgb(102, 126, 234)',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: true,
                                position: 'top',
                                labels: {
                                    font: {
                                        size: 13,
                                        weight: '600'
                                    },
                                    color: '#2d3748',
                                    usePointStyle: true,
                                    padding: 15
                                }
                            },
                            tooltip: {
                                backgroundColor: 'rgba(45, 55, 72, 0.95)',
                                titleColor: '#fff',
                                bodyColor: '#fff',
                                padding: 12,
                                cornerRadius: 8,
                                displayColors: false,
                                callbacks: {
                                    label: function(context) {
                                        return '₺' + context.parsed.y.toFixed(2);
                                    }
                                }
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    callback: function(value) {
                                        return '₺' + value;
                                    },
                                    font: {
                                        size: 12
                                    },
                                    color: '#718096'
                                },
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.05)'
                                }
                            },
                            x: {
                                ticks: {
                                    font: {
                                        size: 12
                                    },
                                    color: '#718096'
                                },
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Satış verileri yüklenirken hata:', error);
            this.showError(canvas, 'Satış verileri yüklenemedi');
        }
    }

    /**
     * Sipariş durumları grafiğini yükler (Pie Chart)
     */
    async loadOrdersChart() {
        const canvas = document.getElementById('ordersChart');
        if (!canvas) return;

        try {
            const response = await fetch('/api/admin/order-stats');
            const result = await response.json();

            if (result.success && result.data) {
                const data = result.data;
                
                // Durum etiketlerini Türkçeleştir
                const statusLabels = {
                    'completed': 'Tamamlandı',
                    'pending': 'Beklemede',
                    'failed': 'Başarısız',
                    'cancelled': 'İptal'
                };
                
                const labels = data.map(item => statusLabels[item.status] || item.status);
                const counts = data.map(item => parseInt(item.count));
                
                // Renkler
                const colors = [
                    'rgba(67, 233, 123, 0.8)',  // Tamamlandı - Yeşil
                    'rgba(251, 146, 60, 0.8)',   // Beklemede - Turuncu
                    'rgba(239, 68, 68, 0.8)',    // Başarısız - Kırmızı
                    'rgba(156, 163, 175, 0.8)'   // İptal - Gri
                ];

                this.charts.orders = new Chart(canvas, {
                    type: 'doughnut',
                    data: {
                        labels: labels,
                        datasets: [{
                            data: counts,
                            backgroundColor: colors,
                            borderWidth: 2,
                            borderColor: '#fff',
                            hoverOffset: 8
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: true,
                                position: 'bottom',
                                labels: {
                                    font: {
                                        size: 13,
                                        weight: '600'
                                    },
                                    color: '#2d3748',
                                    padding: 15,
                                    usePointStyle: true
                                }
                            },
                            tooltip: {
                                backgroundColor: 'rgba(45, 55, 72, 0.95)',
                                titleColor: '#fff',
                                bodyColor: '#fff',
                                padding: 12,
                                cornerRadius: 8,
                                callbacks: {
                                    label: function(context) {
                                        const label = context.label || '';
                                        const value = context.parsed || 0;
                                        const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                        const percentage = ((value / total) * 100).toFixed(1);
                                        return `${label}: ${value} (%${percentage})`;
                                    }
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Sipariş verileri yüklenirken hata:', error);
            this.showError(canvas, 'Sipariş verileri yüklenemedi');
        }
    }

    /**
     * En çok satan ürünler grafiğini yükler (Bar Chart)
     */
    async loadProductsChart() {
        const canvas = document.getElementById('productsChart');
        if (!canvas) return;

        try {
            const response = await fetch('/api/admin/top-products');
            const result = await response.json();

            if (result.success && result.data) {
                const data = result.data;
                
                const labels = data.map(item => this.truncateText(item.title, 30));
                const salesCounts = data.map(item => parseInt(item.sales_count));

                this.charts.products = new Chart(canvas, {
                    type: 'bar',
                    data: {
                        labels: labels,
                        datasets: [{
                            label: 'Satış Adedi',
                            data: salesCounts,
                            backgroundColor: [
                                'rgba(102, 126, 234, 0.8)',
                                'rgba(245, 87, 108, 0.8)',
                                'rgba(79, 172, 254, 0.8)',
                                'rgba(67, 233, 123, 0.8)',
                                'rgba(251, 146, 60, 0.8)'
                            ],
                            borderColor: [
                                'rgb(102, 126, 234)',
                                'rgb(245, 87, 108)',
                                'rgb(79, 172, 254)',
                                'rgb(67, 233, 123)',
                                'rgb(251, 146, 60)'
                            ],
                            borderWidth: 2,
                            borderRadius: 8
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        plugins: {
                            legend: {
                                display: false
                            },
                            tooltip: {
                                backgroundColor: 'rgba(45, 55, 72, 0.95)',
                                titleColor: '#fff',
                                bodyColor: '#fff',
                                padding: 12,
                                cornerRadius: 8,
                                callbacks: {
                                    label: function(context) {
                                        return 'Satış: ' + context.parsed.y + ' adet';
                                    }
                                }
                            }
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    stepSize: 1,
                                    font: {
                                        size: 12
                                    },
                                    color: '#718096'
                                },
                                grid: {
                                    color: 'rgba(0, 0, 0, 0.05)'
                                }
                            },
                            x: {
                                ticks: {
                                    font: {
                                        size: 12
                                    },
                                    color: '#718096'
                                },
                                grid: {
                                    display: false
                                }
                            }
                        }
                    }
                });
            }
        } catch (error) {
            console.error('Ürün verileri yüklenirken hata:', error);
            this.showError(canvas, 'Ürün verileri yüklenemedi');
        }
    }

    /**
     * Uzun metinleri kısaltır
     */
    truncateText(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    }

    /**
     * Hata durumunda canvas'a mesaj gösterir
     */
    showError(canvas, message) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '14px Arial';
        ctx.fillStyle = '#718096';
        ctx.textAlign = 'center';
        ctx.fillText(message, canvas.width / 2, canvas.height / 2);
    }
}

// Sayfa yüklendiğinde dashboard'u başlat
document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.admin-dashboard')) {
        window.adminDashboard = new AdminDashboard();
    }
});
