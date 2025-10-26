<?php
// Bu dosya layouts/main.php içine render edilecek
// $title ve $orders değişkenleri AccountController'dan geliyor.
?>

<style>
    /* Bu stilleri /public/assets/css/style.css dosyanıza taşıyabilirsiniz */
    .account-container { max-width: 1000px; margin: 2rem auto; padding: 2rem; background: #fff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .account-container h1 { margin-bottom: 2rem; border-bottom: 2px solid #f0f0f0; padding-bottom: 1rem; }
    .orders-table { width: 100%; border-collapse: collapse; }
    .orders-table th, .orders-table td { padding: 1rem; border-bottom: 1px solid #ddd; text-align: left; }
    .orders-table th { background-color: #f9f9f9; }
    
    /* Sipariş durumları için etiketler */
    .status-badge { padding: 0.25rem 0.6rem; border-radius: 12px; font-size: 0.8rem; font-weight: 600; color: #fff; }
    .status-completed { background-color: #28a745; } /* Yeşil */
    .status-pending { background-color: #ffc107; color: #333; } /* Sarı */
    .status-failed { background-color: #dc3545; } /* Kırmızı */
    
    @media (max-width: 768px) {
        .orders-table thead { display: none; }
        .orders-table tr { display: block; margin-bottom: 1rem; border: 1px solid #ddd; }
        .orders-table td { display: block; text-align: right; border-bottom: 1px solid #eee; }
        .orders-table td::before { content: attr(data-label); float: left; font-weight: bold; }
    }
</style>

<div class="account-container">
    <h1><?php echo htmlspecialchars($title); ?></h1>

    <?php if (empty($orders)): ?>
        
        <div class="empty-state">
            <p>Henüz kayıtlı bir siparişiniz bulunmuyor.</p>
        </div>

    <?php else: ?>

        <table class="orders-table">
            <thead>
                <tr>
                    <th>Sipariş No</th>
                    <th>Tarih</th>
                    <th>Tutar</th>
                    <th>Durum</th>
                    <th>İşlem ID</th>
                </tr>
            </thead>
            <tbody>
                <?php foreach ($orders as $order): ?>
                    <tr>
                        <td data-label="Sipariş No">#<?php echo $order['order_id']; ?></td>
                        <td data-label="Tarih"><?php echo date('d.m.Y H:i', strtotime($order['created_at'])); ?></td>
                        <td data-label="Tutar"><?php echo number_format((float)$order['total_amount'], 2, ',', '.'); ?> TL</td>
                        <td data-label="Durum">
                            <span class="status-badge status-<?php echo htmlspecialchars($order['status']); ?>">
                                <?php
                                    switch ($order['status']) {
                                        case 'completed': echo 'Tamamlandı'; break;
                                        case 'pending': echo 'Beklemede'; break;
                                        case 'failed': echo 'Başarısız'; break;
                                        default: echo htmlspecialchars(ucfirst($order['status']));
                                    }
                                ?>
                            </span>
                        </td>
                        <td data-label="İşlem ID"><?php echo htmlspecialchars($order['transaction_id'] ?? '-'); ?></td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>

    <?php endif; ?>
</div>