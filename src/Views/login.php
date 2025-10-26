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
        // AuthController'dan yönlendirilen hata mesajlarını yakala
        if (isset($_GET['error'])):
            $errorMsg = 'Giriş başarısız. Lütfen bilgilerinizi kontrol edin.';
            if ($_GET['error'] == '1') {
                $errorMsg = 'Kullanıcı adı veya şifre hatalı.';
            }
        ?>
            <div class="alert alert-danger">
                <?php echo $errorMsg; ?>
            </div>
        <?php endif; ?>
        
        <div class="auth-form-group">
            <label for="email">E-posta Adresi</label>
            <input type="email" id="email" name="email" required>
        </div>
        
        <div class="auth-form-group">
            <label for="password">Şifre</label>
            <input type="password" id="password" name="password" required>
        </div>
        
        <button type="submit" class="btn btn-primary">Giriş Yap</button>
        
        <div class="auth-switch-link">
            <p>Hesabın yok mu? <a href="<?php echo SITE_URL; ?>/register">Hemen Kayıt Ol</a></p>
        </div>
    </form>
</div>