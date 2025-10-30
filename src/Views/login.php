<?php
// $title değişkeni Controller'dan gelir.
?>

<style>
    .auth-container {
        max-width: 450px;
        margin: 3rem auto;
        padding: 2.5rem;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    }
    .auth-container h2 {
        text-align: center;
        margin-top: 0;
        margin-bottom: 1.5rem;
    }
    .auth-form-group {
        margin-bottom: 1.25rem;
    }
    .auth-form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 600;
    }
    .auth-form-group input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ccc;
        border-radius: 5px;
    }
    .auth-container .btn {
        width: 100%;
        padding: 0.8rem;
        font-size: 1.1rem;
    }
    .auth-switch-link {
        text-align: center;
        margin-top: 1.5rem;
    }
    .alert { padding: 1rem; border-radius: 5px; margin-bottom: 1rem; }
    .alert-danger { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
</style>

<div class="auth-container" data-animation="fade-in">
    <form action="<?php echo SITE_URL; ?>/login-post" method="POST">
        <h2><?php echo htmlspecialchars($title); ?></h2>
        
        <?php
        // Başarı mesajlarını göster
        if (isset($_GET['success'])):
            $successMsg = '';
            switch ($_GET['success']) {
                case 'password_reset':
                    $successMsg = '✅ Şifreniz başarıyla güncellendi! Artık yeni şifrenizle giriş yapabilirsiniz.';
                    break;
            }
            if ($successMsg):
        ?>
            <div class="alert" style="background: #f0fff4; color: #276749; border: 1px solid #9ae6b4;">
                <?php echo htmlspecialchars($successMsg); ?>
            </div>
        <?php 
            endif;
        endif; 
        ?>
        
        <?php
        // AuthController'dan yönlendirilen hata mesajlarını yakala
        if (isset($_GET['error'])):
            $errorMsg = 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.';
            switch ($_GET['error']) {
                case 'empty_fields':
                    $errorMsg = 'Lütfen tüm alanları doldurun.';
                    break;
                case 'invalid_email':
                    $errorMsg = 'Geçersiz e-posta adresi.';
                    break;
                case 'wrong_credentials':
                    $errorMsg = 'E-posta veya şifre hatalı.';
                    break;
                case 'invalid_token':
                    $errorMsg = '❌ Geçersiz sıfırlama bağlantısı.';
                    break;
                case 'invalid_or_expired_token':
                    $errorMsg = '❌ Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Lütfen yeni bir bağlantı talep edin.';
                    break;
            }
        ?>
            <div class="alert alert-danger">
                <?php echo htmlspecialchars($errorMsg); ?>
            </div>
        <?php endif; ?>
        
        <div class="auth-form-group">
            <label for="email">E-posta Adresi</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="auth-form-group">
            <label for="password">Şifre</label>
            <input type="password" id="password" name="password" required>
            <div style="text-align: right; margin-top: 0.5rem;">
                <a href="<?php echo SITE_URL; ?>/forgot-password" style="color: #667eea; font-size: 0.9rem; text-decoration: none;">Şifremi Unuttum?</a>
            </div>
        </div>
        
        <button type="submit" class="btn btn-primary">Giriş Yap</button>
        
        <div class="auth-switch-link">
            <p>Hesabın yok mu? <a href="<?php echo SITE_URL; ?>/register">Hemen Kayıt Ol</a></p>
        </div>
    </form>
</div>