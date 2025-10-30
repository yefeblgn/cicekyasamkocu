<div class="auth-container">
    <div class="auth-card">
        <div class="auth-header">
            <div class="auth-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4m-5-4l-4-4 4-4m-4 4h12"></path>
                </svg>
            </div>
            <h1>Yeni Şifre Oluştur</h1>
            <p class="auth-subtitle">Hesabınız için güçlü bir şifre belirleyin</p>
            <div class="user-email">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <?php echo htmlspecialchars($email); ?>
            </div>
        </div>

        <?php if (isset($_GET['error'])): ?>
            <div class="alert alert-error">
                <?php if ($_GET['error'] === 'empty_fields'): ?>
                    ❌ Lütfen tüm alanları doldurun.
                <?php elseif ($_GET['error'] === 'password_mismatch'): ?>
                    ❌ Şifreler eşleşmiyor. Lütfen kontrol edin.
                <?php elseif ($_GET['error'] === 'password_short'): ?>
                    ❌ Şifre en az 8 karakter olmalıdır.
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <form method="POST" action="/reset-password-post" class="auth-form" id="resetForm">
            <input type="hidden" name="token" value="<?php echo htmlspecialchars($token); ?>">

            <div class="form-group">
                <label for="password">Yeni Şifre</label>
                <div class="password-input-wrapper">
                    <input 
                        type="password" 
                        id="password" 
                        name="password" 
                        class="form-control" 
                        placeholder="En az 8 karakter"
                        required 
                        minlength="8"
                        autocomplete="new-password"
                    >
                    <button type="button" class="toggle-password" onclick="togglePassword('password')">
                        <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                </div>
                <div class="password-strength" id="passwordStrength">
                    <div class="strength-bar">
                        <div class="strength-fill" id="strengthFill"></div>
                    </div>
                    <span class="strength-text" id="strengthText">Şifre gücü</span>
                </div>
            </div>

            <div class="form-group">
                <label for="confirm_password">Şifre Tekrar</label>
                <div class="password-input-wrapper">
                    <input 
                        type="password" 
                        id="confirm_password" 
                        name="confirm_password" 
                        class="form-control" 
                        placeholder="Şifrenizi tekrar girin"
                        required 
                        minlength="8"
                        autocomplete="new-password"
                    >
                    <button type="button" class="toggle-password" onclick="togglePassword('confirm_password')">
                        <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                    </button>
                </div>
                <div class="match-indicator" id="matchIndicator"></div>
            </div>

            <div class="password-requirements">
                <p><strong>Şifre gereksinimleri:</strong></p>
                <ul>
                    <li id="req-length">✓ En az 8 karakter</li>
                    <li id="req-uppercase">✓ En az 1 büyük harf (A-Z)</li>
                    <li id="req-lowercase">✓ En az 1 küçük harf (a-z)</li>
                    <li id="req-number">✓ En az 1 rakam (0-9)</li>
                </ul>
            </div>

            <button type="submit" class="btn btn-primary btn-block" id="submitBtn">
                🔒 Şifreyi Güncelle
            </button>
        </form>

        <div class="auth-footer">
            <p>Sorun mu yaşıyorsunuz?</p>
            <a href="/forgot-password" class="auth-link">🔄 Yeni bağlantı talep et</a>
        </div>

        <div class="security-notice">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <p>Güvenlik nedeniyle şifrenizi kimseyle paylaşmayın. Bu bağlantı 1 saat geçerlidir ve tek kullanımlıktır.</p>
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
    max-width: 520px;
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
    margin-bottom: 1rem;
}

.user-email {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.5rem 1rem;
    background: #edf2f7;
    border-radius: 8px;
    color: #4a5568;
    font-size: 0.9rem;
    font-weight: 500;
}

.alert {
    padding: 1rem;
    border-radius: 12px;
    margin-bottom: 1.5rem;
    font-size: 0.95rem;
}

.alert-error {
    background: #fee;
    color: #c53030;
    border: 1px solid #fc8181;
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

.password-input-wrapper {
    position: relative;
}

.form-control {
    width: 100%;
    padding: 0.875rem 3rem 0.875rem 1rem;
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

.toggle-password {
    position: absolute;
    right: 1rem;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #718096;
    padding: 0.25rem;
    transition: color 0.3s ease;
}

.toggle-password:hover {
    color: #667eea;
}

.password-strength {
    margin-top: 0.75rem;
}

.strength-bar {
    height: 4px;
    background: #e2e8f0;
    border-radius: 2px;
    overflow: hidden;
    margin-bottom: 0.5rem;
}

.strength-fill {
    height: 100%;
    width: 0%;
    transition: all 0.3s ease;
    border-radius: 2px;
}

.strength-text {
    font-size: 0.85rem;
    color: #718096;
    font-weight: 500;
}

.match-indicator {
    margin-top: 0.5rem;
    font-size: 0.85rem;
    font-weight: 500;
    min-height: 1.2rem;
}

.password-requirements {
    background: #f7fafc;
    border-radius: 12px;
    padding: 1rem;
    margin-bottom: 1.5rem;
}

.password-requirements p {
    color: #2d3748;
    font-weight: 600;
    margin-bottom: 0.5rem;
    font-size: 0.9rem;
}

.password-requirements ul {
    list-style: none;
    padding: 0;
    margin: 0;
}

.password-requirements li {
    color: #718096;
    font-size: 0.85rem;
    padding: 0.25rem 0;
    transition: color 0.3s ease;
}

.password-requirements li.met {
    color: #48bb78;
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

.btn-primary:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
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

.security-notice {
    display: flex;
    gap: 0.75rem;
    align-items: flex-start;
    margin-top: 1.5rem;
    padding: 1rem;
    background: #fff5f5;
    border-radius: 12px;
    border-left: 4px solid #fc8181;
}

.security-notice svg {
    flex-shrink: 0;
    color: #e53e3e;
    margin-top: 0.125rem;
}

.security-notice p {
    color: #742a2a;
    font-size: 0.85rem;
    line-height: 1.6;
    margin: 0;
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

    .user-email {
        background: #1a202c;
        color: #cbd5e0;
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

    .toggle-password {
        color: #a0aec0;
    }

    .strength-bar {
        background: #4a5568;
    }

    .strength-text {
        color: #a0aec0;
    }

    .password-requirements {
        background: #1a202c;
    }

    .password-requirements p {
        color: #f7fafc;
    }

    .password-requirements li {
        color: #a0aec0;
    }

    .auth-footer {
        border-top-color: #4a5568;
    }

    .auth-footer p {
        color: #a0aec0;
    }

    .security-notice {
        background: #742a2a;
        border-left-color: #fc8181;
    }

    .security-notice p {
        color: #feb2b2;
    }
}
</style>

<script>
// Toggle password visibility
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const button = input.parentElement.querySelector('.toggle-password');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = `
            <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
        `;
    } else {
        input.type = 'password';
        button.innerHTML = `
            <svg class="eye-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            </svg>
        `;
    }
}

// Password strength checker
document.getElementById('password').addEventListener('input', function(e) {
    const password = e.target.value;
    const strengthFill = document.getElementById('strengthFill');
    const strengthText = document.getElementById('strengthText');
    
    let strength = 0;
    const requirements = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password)
    };
    
    // Update requirement indicators
    document.getElementById('req-length').classList.toggle('met', requirements.length);
    document.getElementById('req-uppercase').classList.toggle('met', requirements.uppercase);
    document.getElementById('req-lowercase').classList.toggle('met', requirements.lowercase);
    document.getElementById('req-number').classList.toggle('met', requirements.number);
    
    // Calculate strength
    Object.values(requirements).forEach(met => {
        if (met) strength++;
    });
    
    // Special characters bonus
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    // Update strength bar
    const percentage = (strength / 5) * 100;
    strengthFill.style.width = percentage + '%';
    
    if (strength === 0) {
        strengthFill.style.background = '#e2e8f0';
        strengthText.textContent = 'Şifre gücü';
        strengthText.style.color = '#718096';
    } else if (strength <= 2) {
        strengthFill.style.background = '#fc8181';
        strengthText.textContent = 'Zayıf';
        strengthText.style.color = '#e53e3e';
    } else if (strength <= 3) {
        strengthFill.style.background = '#f6ad55';
        strengthText.textContent = 'Orta';
        strengthText.style.color = '#dd6b20';
    } else if (strength <= 4) {
        strengthFill.style.background = '#68d391';
        strengthText.textContent = 'İyi';
        strengthText.style.color = '#38a169';
    } else {
        strengthFill.style.background = '#48bb78';
        strengthText.textContent = 'Güçlü';
        strengthText.style.color = '#22543d';
    }
    
    checkPasswordMatch();
});

// Password match checker
document.getElementById('confirm_password').addEventListener('input', checkPasswordMatch);

function checkPasswordMatch() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    const matchIndicator = document.getElementById('matchIndicator');
    const submitBtn = document.getElementById('submitBtn');
    
    if (confirmPassword === '') {
        matchIndicator.textContent = '';
        submitBtn.disabled = false;
        return;
    }
    
    if (password === confirmPassword) {
        matchIndicator.textContent = '✓ Şifreler eşleşiyor';
        matchIndicator.style.color = '#48bb78';
        submitBtn.disabled = false;
    } else {
        matchIndicator.textContent = '✗ Şifreler eşleşmiyor';
        matchIndicator.style.color = '#e53e3e';
        submitBtn.disabled = true;
    }
}

// Form validation
document.getElementById('resetForm').addEventListener('submit', function(e) {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    
    if (password.length < 8) {
        e.preventDefault();
        alert('Şifre en az 8 karakter olmalıdır.');
        return;
    }
    
    if (password !== confirmPassword) {
        e.preventDefault();
        alert('Şifreler eşleşmiyor. Lütfen kontrol edin.');
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Güncelleniyor...';
});
</script>
