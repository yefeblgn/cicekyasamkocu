<?php
// $title değişkeni Controller'dan gelir.
// Stiller için login.php'deki .auth-container kullanılabilir.
?>

<div class="auth-container" data-animation="fade-in">
    <form action="<?php echo SITE_URL; ?>/register-post" method="POST">
        <h2><?php echo htmlspecialchars($title); ?></h2>
        
        <?php
        // AuthController'dan yönlendirilen hata mesajlarını yakala
        if (isset($_GET['error'])):
            $errorMsg = 'Kayıt başarısız. Lütfen tekrar deneyin.';
            switch ($_GET['error']) {
                case 'empty_fields':
                    $errorMsg = 'Lütfen tüm alanları doldurun.';
                    break;
                case 'invalid_email':
                    $errorMsg = 'Geçersiz e-posta adresi.';
                    break;
                case 'password_length':
                    $errorMsg = 'Şifre en az 6 karakter olmalıdır.';
                    break;
                case 'password_match':
                    $errorMsg = 'Şifreler uyuşmuyor.';
                    break;
                case 'email_exists':
                    $errorMsg = 'Bu e-posta adresi zaten kayıtlı.';
                    break;
                case 'dberror':
                    $errorMsg = 'Veritabanı hatası. Lütfen tekrar deneyin.';
                    break;
            }
        ?>
            <div class="alert alert-danger">
                <?php echo htmlspecialchars($errorMsg); ?>
            </div>
        <?php endif; ?>

        <div class="auth-form-group">
            <label for="first_name">Adınız</label>
            <input type="text" id="first_name" name="first_name" required>
        </div>

        <div class="auth-form-group">
            <label for="last_name">Soyadınız</label>
            <input type="text" id="last_name" name="last_name" required>
        </div>
        
        <div class="auth-form-group">
            <label for="email">E-posta Adresi</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="auth-form-group">
            <label for="password">Şifre (En az 6 karakter)</label>
            <input type="password" id="password" name="password" required>
        </div>
        
        <div class="auth-form-group">
            <label for="password_confirm">Şifre (Tekrar)</label>
            <input type="password" id="password_confirm" name="password_confirm" required>
        </div>
        
        <button type="submit" class="btn btn-primary">Kayıt Ol</button>
        
        <div class="auth-switch-link">
            <p>Zaten üye misin? <a href="<?php echo SITE_URL; ?>/login">Giriş Yap</a></p>
        </div>
    </form>
</div>