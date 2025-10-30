<div class="admin-dashboard">
    <!-- İstatistik Kartları -->
    <div class="stats-grid">
        <div class="stat-card">
            <div class="stat-icon users">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
            </div>
            <div class="stat-content">
                <h3><?php echo $userCount; ?></h3>
                <p>Toplam Kullanıcı</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon orders">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                    <line x1="3" y1="6" x2="21" y2="6"></line>
                    <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
            </div>
            <div class="stat-content">
                <h3><?php echo $orderCount; ?></h3>
                <p>Toplam Sipariş</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon revenue">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="12" y1="1" x2="12" y2="23"></line>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                </svg>
            </div>
            <div class="stat-content">
                <h3>₺<?php echo $totalRevenue; ?></h3>
                <p>Toplam Gelir</p>
            </div>
        </div>

        <div class="stat-card">
            <div class="stat-icon average">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                </svg>
            </div>
            <div class="stat-content">
                <h3>₺<?php echo $avgOrderValue; ?></h3>
                <p>Ortalama Sipariş</p>
            </div>
        </div>
    </div>

    <!-- Grafikler -->
    <div class="charts-grid">
        <!-- Satış Grafiği -->
        <div class="chart-card">
            <div class="chart-header">
                <h3>Son 30 Gün Satışları</h3>
            </div>
            <div class="chart-container">
                <canvas id="salesChart"></canvas>
            </div>
        </div>

        <!-- Sipariş Durumları -->
        <div class="chart-card">
            <div class="chart-header">
                <h3>Sipariş Durumları</h3>
            </div>
            <div class="chart-container">
                <canvas id="ordersChart"></canvas>
            </div>
        </div>

        <!-- En Çok Satan Ürünler -->
        <div class="chart-card full-width">
            <div class="chart-header">
                <h3>En Çok Satan 5 Ürün</h3>
            </div>
            <div class="chart-container">
                <canvas id="productsChart"></canvas>
            </div>
        </div>
    </div>
</div>
