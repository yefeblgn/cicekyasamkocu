<?php
// $title ve $user değişkenleri Controller'dan gelir
?>

<style>
.profile-container {
    max-width: 900px;
    margin: 2rem auto;
    padding: 0 2rem;
}

.profile-header {
    text-align: center;
    margin-bottom: 3rem;
}

.profile-avatar-large {
    width: 120px;
    height: 120px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--color-primary), var(--color-primary-dark));
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    font-weight: 700;
    margin: 0 auto 1rem;
    box-shadow: 0 8px 24px rgba(0, 123, 255, 0.3);
}

.profile-header h1 {
    margin-bottom: 0.5rem;
}

.profile-header p {
    color: var(--color-text-light);
}

.profile-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
    gap: 2rem;
}

.profile-card {
    background: var(--color-white);
    border-radius: 12px;
    padding: 2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.profile-card h2 {
    margin-top: 0;
    margin-bottom: 1.5rem;
    padding-bottom: 0.75rem;
    border-bottom: 2px solid var(--color-border);
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.profile-card h2 svg {
    width: 24px;
    height: 24px;
    color: var(--color-primary);
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-group label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
    color: var(--color-text);
}

.form-group input {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid var(--color-border);
    border-radius: 8px;
    font-size: 1rem;
    transition: border-color 0.3s ease;
}

.form-group input:focus {
    outline: none;
    border-color: var(--color-primary);
}

.btn-full {
    width: 100%;
    padding: 0.9rem;
    font-size: 1.05rem;
}

@media (max-width: 768px) {
    .profile-grid {
        grid-template-columns: 1fr;
    }
}
</style>

<div class="profile-container">
    <?php echo show_flash_message(); ?>
    
    <div class="profile-header" data-animation="fade-in">
        <div class="profile-avatar-large">
            <?php 
            $initials = strtoupper(substr($user['first_name'], 0, 1) . substr($user['last_name'], 0, 1));
            echo htmlspecialchars($initials);
            ?>
        </div>
        <h1><?php echo htmlspecialchars($user['first_name'] . ' ' . $user['last_name']); ?></h1>
        <p><?php echo htmlspecialchars($user['email']); ?></p>
    </div>
    
    <div class="profile-grid">
        
        <!-- Profil Bilgileri Formu -->
        <div class="profile-card" data-animation="fade-in-left">
            <h2>
                <svg fill="currentColor" viewBox="0 0 16 16">
                    <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                </svg>
                Profil Bilgilerim
            </h2>
            
            <form action="<?php echo SITE_URL; ?>/account/update-profile" method="POST">
                <input type="hidden" name="csrf_token" value="<?php echo generate_csrf_token(); ?>">
                
                <div class="form-group">
                    <label for="first_name">Adınız *</label>
                    <input type="text" id="first_name" name="first_name" value="<?php echo htmlspecialchars($user['first_name']); ?>" required>
                </div>
                
                <div class="form-group">
                    <label for="last_name">Soyadınız *</label>
                    <input type="text" id="last_name" name="last_name" value="<?php echo htmlspecialchars($user['last_name']); ?>" required>
                </div>
                
                <div class="form-group">
                    <label for="email">E-posta Adresi *</label>
                    <input type="email" id="email" name="email" value="<?php echo htmlspecialchars($user['email']); ?>" required>
                </div>
                
                <div class="form-group">
                    <label for="phone">Telefon</label>
                    <input type="tel" id="phone" name="phone" value="<?php echo htmlspecialchars($user['phone'] ?? ''); ?>" placeholder="+90 5XX XXX XX XX">
                </div>
                
                <button type="submit" class="btn btn-primary btn-full">Bilgileri Güncelle</button>
            </form>
        </div>
        
        <!-- Şifre Değiştirme Formu -->
        <div class="profile-card" data-animation="fade-in-right">
            <h2>
                <svg fill="currentColor" viewBox="0 0 16 16">
                    <path d="M8 1a2 2 0 0 1 2 2v4H6V3a2 2 0 0 1 2-2zm3 6V3a3 3 0 0 0-6 0v4a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
                </svg>
                Şifre Değiştir
            </h2>
            
            <form action="<?php echo SITE_URL; ?>/account/change-password" method="POST">
                <input type="hidden" name="csrf_token" value="<?php echo generate_csrf_token(); ?>">
                
                <div class="form-group">
                    <label for="current_password">Mevcut Şifre *</label>
                    <input type="password" id="current_password" name="current_password" required>
                </div>
                
                <div class="form-group">
                    <label for="new_password">Yeni Şifre * (En az 6 karakter)</label>
                    <input type="password" id="new_password" name="new_password" required>
                </div>
                
                <div class="form-group">
                    <label for="confirm_password">Yeni Şifre (Tekrar) *</label>
                    <input type="password" id="confirm_password" name="confirm_password" required>
                </div>
                
                <button type="submit" class="btn btn-primary btn-full">Şifreyi Değiştir</button>
            </form>
        </div>
        
    </div>
</div>
