<div class="auth-container">
    <div class="auth-card">
        <div class="auth-header">
            <div class="auth-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a7 7 0 00-14 0v2"></path>
                </svg>
            </div>
            <h1>Şifremi Unuttum</h1>
            <p class="auth-subtitle">E-posta adresinize şifre sıfırlama bağlantısı göndereceğiz</p>
        </div>

        <?php if (isset($_GET['error'])): ?>
            <div class="alert alert-error">
                <?php if ($_GET['error'] === 'empty_email'): ?>
                    ❌ Lütfen e-posta adresinizi girin.
                <?php elseif ($_GET['error'] === 'invalid_email'): ?>
                    ❌ Geçersiz e-posta adresi.
                <?php elseif ($_GET['error'] === 'email_failed'): ?>
                    ❌ E-posta gönderilemedi. Lütfen tekrar deneyin.
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <?php if (isset($_GET['success'])): ?>
            <div class="alert alert-success">
                <?php if ($_GET['success'] === 'email_sent'): ?>
                    ✅ Şifre sıfırlama bağlantısı e-posta adresinize gönderildi. Lütfen gelen kutunuzu kontrol edin.
                    <br><small>(Spam klasörünü de kontrol etmeyi unutmayın)</small>
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <form method="POST" action="/forgot-password-post" class="auth-form">
            <div class="form-group">
                <label for="email">E-posta Adresi</label>
                <input 
                    type="email" 
                    id="email" 
                    name="email" 
                    class="form-control" 
                    placeholder="ornek@email.com"
                    required 
                    autocomplete="email"
                    value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>"
                >
                <small class="form-text">Kayıtlı e-posta adresinizi girin</small>
            </div>

            <button type="submit" class="btn btn-primary btn-block">
                📧 Sıfırlama Bağlantısı Gönder
            </button>
        </form>

        <div class="auth-footer">
            <p>Şifrenizi hatırladınız mı?</p>
            <a href="/login" class="auth-link">🔑 Giriş Yap</a>
        </div>

        <div class="auth-help">
            <p class="help-text">
                <strong>ℹ️ Yardım:</strong><br>
                • E-posta adresinizi girin<br>
                • Gelen kutunuzdaki sıfırlama bağlantısına tıklayın<br>
                • Yeni şifrenizi oluşturun<br>
                • Bağlantı 1 saat geçerlidir
            </p>
        </div>
    </div>
</div>

<style>
.auth-container {
    min-height: calc(100vh - 200px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.auth-card {
    background: white;
    border-radius: 20px;
    padding: 3rem;
    max-width: 480px;
    width: 100%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    animation: slideUp 0.5s ease;
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.auth-header {
    text-align: center;
    margin-bottom: 2rem;
}

.auth-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    color: white;
    margin-bottom: 1.5rem;
}

.auth-header h1 {
    color: #2d3748;
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
}

.auth-subtitle {
    color: #718096;
    font-size: 0.95rem;
    margin: 0;
}

.alert {
    padding: 1rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
    font-size: 0.95rem;
    line-height: 1.6;
}

.alert-error {
    background: #fee;
    color: #c53030;
    border: 1px solid #fc8181;
}

.alert-success {
    background: #f0fff4;
    color: #276749;
    border: 1px solid #9ae6b4;
}

.alert small {
    display: block;
    margin-top: 0.5rem;
    font-size: 0.85rem;
    opacity: 0.9;
}

.auth-form {
    margin-bottom: 1.5rem;
}

.form-group {
    margin-bottom: 1.5rem;
}

.form-group label {
    display: block;
    color: #2d3748;
    font-weight: 600;
    margin-bottom: 0.5rem;
    font-size: 0.95rem;
}

.form-control {
    width: 100%;
    padding: 0.875rem 1rem;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1rem;
    transition: all 0.3s ease;
    font-family: inherit;
}

.form-control:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-text {
    display: block;
    margin-top: 0.5rem;
    color: #718096;
    font-size: 0.85rem;
}

.btn {
    padding: 0.875rem 1.5rem;
    border: none;
    border-radius: 12px;
    font-size: 1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    font-family: inherit;
}

.btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.btn-block {
    display: block;
    width: 100%;
}

.auth-footer {
    text-align: center;
    padding-top: 1.5rem;
    border-top: 2px solid #e2e8f0;
}

.auth-footer p {
    color: #718096;
    margin-bottom: 0.75rem;
}

.auth-link {
    display: inline-block;
    color: #667eea;
    text-decoration: none;
    font-weight: 600;
    transition: all 0.3s ease;
}

.auth-link:hover {
    color: #764ba2;
    transform: translateX(3px);
}

.auth-help {
    margin-top: 1.5rem;
    padding: 1rem;
    background: #f7fafc;
    border-radius: 12px;
}

.help-text {
    color: #4a5568;
    font-size: 0.9rem;
    line-height: 1.8;
    margin: 0;
}

.help-text strong {
    color: #2d3748;
    display: block;
    margin-bottom: 0.5rem;
}

@media (max-width: 640px) {
    .auth-card {
        padding: 2rem 1.5rem;
    }

    .auth-header h1 {
        font-size: 1.5rem;
    }

    .auth-icon {
        width: 60px;
        height: 60px;
    }

    .auth-icon svg {
        width: 32px;
        height: 32px;
    }
}

/* Dark Mode */
@media (prefers-color-scheme: dark) {
    .auth-container {
        background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
    }

    .auth-card {
        background: #2d3748;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
    }

    .auth-header h1 {
        color: #f7fafc;
    }

    .auth-subtitle {
        color: #a0aec0;
    }

    .form-group label {
        color: #e2e8f0;
    }

    .form-control {
        background: #1a202c;
        border-color: #4a5568;
        color: #f7fafc;
    }

    .form-control:focus {
        border-color: #667eea;
    }

    .form-text {
        color: #a0aec0;
    }

    .auth-footer {
        border-top-color: #4a5568;
    }

    .auth-footer p {
        color: #a0aec0;
    }

    .auth-help {
        background: #1a202c;
    }

    .help-text {
        color: #cbd5e0;
    }

    .help-text strong {
        color: #f7fafc;
    }
}
</style>
