# 🚀 Şifre Sıfırlama Sistemi - Kurulum Tamamlandı

## ✅ Tamamlanan İşlemler

### 1. Backend (AuthController.php)
4 yeni method eklendi:
- `forgotPassword()` - Şifremi unuttum formunu gösterir
- `sendResetLink()` - Token oluşturur ve e-posta gönderir
- `resetPassword()` - Token doğrular ve yeni şifre formunu gösterir
- `updatePassword()` - Yeni şifreyi günceller ve token'ı kullanıldı olarak işaretler

### 2. Views (Görünüm Dosyaları)
- ✅ `src/Views/forgot_password.php` - Şifremi unuttum sayfası
- ✅ `src/Views/reset_password.php` - Yeni şifre oluşturma sayfası
  - Şifre gücü göstergesi (zayıf/orta/iyi/güçlü)
  - Şifre gereksinimleri kontrolü
  - Şifre eşleşme kontrolü
  - Göz ikonuyla şifre göster/gizle

### 3. Routes (Yönlendirme)
4 yeni route eklendi (index.php):
- `GET /forgot-password` → forgotPassword()
- `POST /forgot-password-post` → sendResetLink()
- `GET /reset-password?token=xxx` → resetPassword()
- `POST /reset-password-post` → updatePassword()

### 4. Database (Veritabanı)
- ✅ `password_resets` tablosu `database-updates.sql` içinde
- Token: 64 karakter unique
- Geçerlilik: 1 saat
- Tek kullanımlık (used flag)

### 5. Email Service
- ✅ `src/Services/EmailService.php` - PHPMailer wrapper
- ✅ `sendPasswordResetEmail()` method hazır
- ✅ HTML template (kırmızı header, reset linki, uyarı kutusu)

### 6. UI İyileştirmeleri
- ✅ Login sayfasına "Şifremi Unuttum?" linki eklendi
- ✅ Başarılı şifre sıfırlamada login sayfasında başarı mesajı gösterilir

---

## 📋 Kullanıcının Yapması Gerekenler

### ADIM 1: PHPMailer Kurulumu
**İki yöntemden birini seçin:**

#### Yöntem A: Composer ile (ÖNERİLEN)
```bash
cd c:\Users\ucark\site\cicekyasamkocu
composer require phpmailer/phpmailer
```

#### Yöntem B: Manuel Kurulum
1. İndirdiğiniz `phpmailer` klasörünü şu konuma taşıyın:
   ```
   c:\Users\ucark\site\cicekyasamkocu\vendor\phpmailer\phpmailer\
   ```

2. Klasör yapısı şöyle olmalı:
   ```
   vendor/
     └── phpmailer/
           └── phpmailer/
                 ├── src/
                 │   ├── PHPMailer.php
                 │   ├── SMTP.php
                 │   └── Exception.php
                 └── ... (diğer dosyalar)
   ```

---

### ADIM 2: SMTP Şifresi Güncelleme

**Dosya:** `src/config.php`

**Satır:** ~80 (SMTP Configuration bölümü)

```php
// E-posta Ayarları (SMTP Configuration)
define('SMTP_PASSWORD', 'your_smtp_password_here'); // ← BURAYA GERÇEKLEŞTİRİN
```

#### Gmail Kullanıyorsanız:
1. Google hesabınıza gidin: https://myaccount.google.com/
2. **Güvenlik** → **2 Adımlı Doğrulama** → **Uygulama şifreleri**
3. "Uygulama seç" → **Mail**, "Cihaz seç" → **Windows Bilgisayar**
4. Oluşturulan 16 haneli şifreyi kopyalayın (örnek: `abcd efgh ijkl mnop`)
5. `config.php`'de şöyle yazın:
   ```php
   define('SMTP_PASSWORD', 'abcdefghijklmnop'); // Boşluksuz
   ```

#### SendGrid Kullanıyorsanız:
```php
define('SMTP_HOST', 'smtp.sendgrid.net');
define('SMTP_PORT', 587);
define('SMTP_USERNAME', 'apikey'); // Değiştirmeyin
define('SMTP_PASSWORD', 'SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'); // API Key
```

---

### ADIM 3: Veritabanı Tablosunu Oluştur

**phpMyAdmin** veya **MySQL client** üzerinden aşağıdaki SQL'i çalıştırın:

```sql
CREATE TABLE password_resets (
    reset_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    token VARCHAR(64) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    used TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Veya** tek komutla:
```bash
mysql -u root -p cicekyasamkocu_db < database-updates.sql
```

---

## 🧪 Test Etme

### Test 1: Şifremi Unuttum
1. Tarayıcıda açın: `http://localhost/forgot-password` (veya canlı domain)
2. Kayıtlı bir e-posta adresi girin
3. "Sıfırlama Bağlantısı Gönder" butonuna tıklayın
4. **Kontrol edin:**
   - ✅ Başarı mesajı göründü mü?
   - ✅ E-posta kutunuza mail geldi mi? (Spam'e de bakın)
   - ✅ Email içinde reset linki var mı?

### Test 2: Şifre Sıfırlama
1. E-postadaki linke tıklayın (örnek: `http://localhost/reset-password?token=abc123...`)
2. Yeni şifre girin (en az 8 karakter)
3. Şifre tekrarını girin
4. **Kontrol edin:**
   - ✅ Şifre gücü göstergesi çalışıyor mu? (zayıf → güçlü)
   - ✅ Şifre gereksinimleri yeşil olarak işaretleniyor mu?
   - ✅ "Şifreleri eşleşiyor" mesajı göründü mü?
5. "Şifreyi Güncelle" butonuna tıklayın
6. **Kontrol edin:**
   - ✅ Login sayfasına yönlendirildiniz mi?
   - ✅ "Şifreniz başarıyla güncellendi!" mesajı göründü mü?
7. Yeni şifre ile giriş yapmayı deneyin

### Test 3: Token Güvenliği
1. Aynı reset linkini tekrar kullanmayı deneyin → ❌ "Token geçersiz veya süresi dolmuş" hatası görmeli
2. 1 saat bekleyin, eski linki kullanın → ❌ "Süresi dolmuş" hatası görmeli
3. Sahte bir token ile `/reset-password?token=fake123` açın → ❌ Login sayfasına yönlendirilmeli

---

## 🔧 Sorun Giderme

### Problem 1: E-posta Gönderilmiyor
**Sebep:** SMTP ayarları hatalı

**Çözüm:**
1. `src/config.php` dosyasındaki ayarları kontrol edin:
   ```php
   define('SMTP_HOST', 'smtp.gmail.com'); // Doğru mu?
   define('SMTP_PORT', 587); // TLS için 587, SSL için 465
   define('SMTP_SECURE', 'tls'); // veya 'ssl'
   define('SMTP_USERNAME', 'no-reply@cicekyasamkocu.com'); // Email adresi
   define('SMTP_PASSWORD', 'xxxxxxxxxxxx'); // Uygulama şifresi
   ```

2. Debug modunu açın (config.php):
   ```php
   define('DEBUG_MODE', true); // false ise true yapın
   ```

3. `EmailService.php` dosyasındaki error_log çıktısını kontrol edin:
   - Windows: `C:\xampp\apache\logs\error.log`
   - Linux: `/var/log/apache2/error.log`

### Problem 2: "Class 'PHPMailer' not found" Hatası
**Sebep:** PHPMailer yüklenmemiş

**Çözüm:**
```bash
cd c:\Users\ucark\site\cicekyasamkocu
composer require phpmailer/phpmailer
```

### Problem 3: "Table 'password_resets' doesn't exist"
**Sebep:** Veritabanı tablosu oluşturulmamış

**Çözüm:**
```bash
mysql -u root -p cicekyasamkocu_db < database-updates.sql
```

### Problem 4: Token Geçersiz Hatası
**Sebep:** URL'deki token doğru kopyalanmamış (boşluk veya kesme)

**Çözüm:**
- E-postadaki linke **direkt tıklayın**, kopyala-yapıştır yapmayın
- Token'ın tamamının URL'de olduğundan emin olun

### Problem 5: Gmail "Daha az güvenli uygulamalara izin ver" Hatası
**Sebep:** Gmail artık bu özelliği kaldırdı

**Çözüm:**
1. **2 Adımlı Doğrulama** açık olmalı
2. **Uygulama şifresi** oluşturun (yukarıda anlatıldığı gibi)
3. Normal Gmail şifrenizi DEĞİL, uygulama şifresini kullanın

---

## 📊 Sistem Akışı

```
[Kullanıcı] → Şifremi Unuttum
     ↓
[Form] Email gir → Submit
     ↓
[AuthController::sendResetLink()]
     ↓
Token oluştur (64 char) → DB'ye kaydet (1 saat geçerli)
     ↓
[EmailService::sendPasswordResetEmail()]
     ↓
PHPMailer → SMTP → Gmail/SendGrid → Kullanıcı e-postası
     ↓
[Kullanıcı] Email'deki linke tıklar
     ↓
[AuthController::resetPassword()] Token doğrula
     ↓
Token OK? → Form göster | Token yok/süresi dolmuş? → Hata
     ↓
[Form] Yeni şifre gir → Submit
     ↓
[AuthController::updatePassword()]
     ↓
Token tekrar doğrula → Şifreyi hashle → users tablosunda güncelle
     ↓
password_resets tablosunda used=1 yap (tek kullanımlık)
     ↓
Login sayfasına yönlendir (başarı mesajı ile)
```

---

## 🔒 Güvenlik Özellikleri

✅ **Token Güvenliği:**
- 64 karakter uzunluğunda rastgele hex token
- Veritabanında UNIQUE constraint
- 1 saat geçerlilik süresi
- Tek kullanımlık (used flag)

✅ **Şifre Güvenliği:**
- Minimum 8 karakter
- `password_hash()` ile PASSWORD_DEFAULT algoritması
- Şifre gücü kontrolü (büyük/küçük harf, rakam, özel karakter)

✅ **E-posta Güvenliği:**
- Email bulunamasa bile "Email gönderildi" mesajı (email harvesting önleme)
- no-reply@cicekyasamkocu.com gönderici
- info@cicekyasamkocu.com yanıt adresi
- TLS/SSL şifreleme

✅ **Rate Limiting:**
- Aynı IP'den çok fazla istek varsa engellenebilir (ileride eklenebilir)

---

## 📁 Oluşturulan Dosyalar

```
src/
  Controllers/
    AuthController.php                  (GÜNCELLENDİ: +140 satır)
  Views/
    forgot_password.php                 (YENİ: 220 satır)
    reset_password.php                  (YENİ: 450 satır)
    login.php                           (GÜNCELLENDİ: +başarı mesajı)
  Services/
    EmailService.php                    (MEVCUT: 300+ satır)
  config.php                            (GÜNCELLENDİ: +SMTP ayarları)

index.php                               (GÜNCELLENDİ: +4 route)
database-updates.sql                    (GÜNCELLENDİ: +password_resets tablosu)
```

---

## 🎯 Sonraki Adımlar

### ÖNCELİK 1: E-posta Otomasyonu Entegrasyonu
- [ ] `AuthController::store()` (kayıt) → Welcome email gönder
- [ ] `PaymentController::callback()` (ödeme) → Order confirmation email gönder

### ÖNCELİK 2: Arama Sistemi Frontend
- [ ] `assets/js/search.js` oluştur (debounced input, AJAX)
- [ ] `assets/css/search.css` oluştur (dropdown, filter sidebar)
- [ ] Header'a search bar ekle
- [ ] SearchController route'larını index.php'ye ekle

### ÖNCELİK 3: Bildirim Sistemi
- [ ] `NotificationController.php` oluştur
- [ ] `assets/js/notifications.js` oluştur (polling/SSE)
- [ ] Header'a bell icon ekle

---

## 📞 Destek

Herhangi bir sorun yaşarsanız:
1. `config.php` → `DEBUG_MODE = true` yapın
2. Apache error loglarını kontrol edin
3. PHPMailer debug çıktısını inceleyin
4. Token'ın veritabanında oluştuğunu kontrol edin:
   ```sql
   SELECT * FROM password_resets ORDER BY created_at DESC LIMIT 5;
   ```

---

## ✨ Özellikler

- 🎨 Modern gradient tasarım (mor-mavi)
- 📱 Responsive (mobil uyumlu)
- 🌙 Dark mode desteği
- 💪 Şifre gücü göstergesi (zayıf → güçlü)
- 👁️ Şifre göster/gizle butonu
- ✅ Gerçek zamanlı form validasyonu
- 🔒 Bank-level güvenlik
- 📧 Profesyonel HTML email templateler

---

**Hazırlayan:** GitHub Copilot  
**Tarih:** <?php echo date('Y-m-d H:i'); ?>  
**Durum:** ✅ Backend tamamlandı, test edilmeye hazır
