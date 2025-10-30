# 🚀 KURULUM KILAVUZU - Plesk Windows

## Adım Adım Kurulum

### 1. Dosyaları Yükleme

1. **Plesk'e Giriş Yapın**
   - Plesk admin panel URL'nizi açın
   - Kullanıcı adı ve şifrenizi girin

2. **Domain/Subdomain Seçin veya Oluşturun**
   - `Domains` menüsünden ilgili domain'i seçin
   - Veya `Add Domain` ile yeni domain ekleyin

3. **Dosyaları Yükleyin**
   - `File Manager` > `httpdocs` klasörüne gidin
   - Tüm proje dosyalarını yükleyin (zip ile yükleyip extract edebilirsiniz)
   - ⚠️ `.htaccess` dosyasının yüklendiğinden emin olun!

### 2. Veritabanı Kurulumu

1. **Veritabanı Oluşturun**
   ```
   Plesk > Databases > Add Database
   - Database Name: cicekyasamkocu_db
   - User: cicekyasamkocu_user
   - Password: [güçlü bir şifre oluşturun]
   ```

2. **SQL Dosyasını İçe Aktarın**
   - `phpMyAdmin` butonuna tıklayın
   - Sol taraftan `cicekyasamkocu_db` veritabanını seçin
   - `Import` sekmesine gidin
   - `database.sql` dosyasını seçin
   - `Go` butonuna tıklayın
   - ✅ Başarılı mesajı gelene kadar bekleyin

### 3. Config Ayarları

1. **config.php Dosyasını Düzenleyin**
   ```
   File Manager > httpdocs > src > config.php
   ```

2. **Şu Satırları Güncelleyin:**
   ```php
   // Veritabanı Bilgileri
   define('DB_HOST', 'localhost');
   define('DB_NAME', 'cicekyasamkocu_db');
   define('DB_USER', 'cicekyasamkocu_user');
   define('DB_PASS', 'sizin_db_sifreniz');
   
   // Site URL (domain adresiniz)
   define('SITE_URL', 'https://cicekyasamkocu.com');
   
   // Debug Mod (Canlıda false yapın!)
   define('DEBUG_MODE', true); // Test için true, canlıda false
   ```

### 4. PHP Ayarları

1. **PHP Versiyonu**
   ```
   Plesk > PHP Settings
   - PHP Version: 8.0 veya üzeri seçin
   ```

2. **PHP Extensionları (Açık Olmalı)**
   - ✅ pdo
   - ✅ pdo_mysql
   - ✅ mbstring
   - ✅ curl
   - ✅ gd
   - ✅ zip
   - ✅ json

3. **PHP Ayarları (Önerilen)**
   ```
   upload_max_filesize = 10M
   post_max_size = 12M
   max_execution_time = 300
   memory_limit = 256M
   ```

### 5. Composer Bağımlılıkları

1. **SSH/Terminal Erişimi Varsa:**
   ```bash
   cd /var/www/vhosts/cicekyasamkocu.com/httpdocs
   composer install
   ```

2. **SSH Yoksa:**
   - Yerel bilgisayarınızda `composer install` çalıştırın
   - `vendor` klasörünü de sunucuya yükleyin

### 6. Dizin İzinleri

Plesk File Manager'da:
```
uploads/ klasörü: 755 veya 777
logs/ klasörü: 755 veya 777
```

Veya SSH ile:
```bash
chmod 755 -R .
chmod 777 uploads/
chmod 777 logs/
```

### 7. SSL Sertifikası (Önerilen)

1. **Let's Encrypt (Ücretsiz)**
   ```
   Plesk > SSL/TLS Certificates
   - Let's Encrypt seçin
   - Install butonuna tıklayın
   - HTTPS'yi zorunlu yapın (Redirect HTTP to HTTPS)
   ```

2. **config.php'de HTTPS Kullanın**
   ```php
   define('SITE_URL', 'https://cicekyasamkocu.com');
   ```

### 8. Test Edin!

1. **Anasayfayı Açın**
   ```
   https://cicekyasamkocu.com
   ```

2. **Admin Girişi Yapın**
   ```
   https://cicekyasamkocu.com/login
   
   E-posta: admin@cicekyasamkocu.com
   Şifre: admin123
   ```

3. **⚠️ İlk İşlem: Şifreleri Değiştirin!**
   - Admin şifresini değiştirin
   - Database kullanıcı şifresini güçlü yapın

---

## 🔍 Sorun Giderme

### Problem: "500 Internal Server Error"

**Çözüm:**
1. `.htaccess` dosyasının doğru yüklendiğinden emin olun
2. PHP hata loglarını kontrol edin: `Plesk > Logs`
3. `DEBUG_MODE` true yapın ve hatayı görün

### Problem: "Database Connection Error"

**Çözüm:**
1. `src/config.php` içindeki DB bilgilerini kontrol edin
2. Veritabanı kullanıcısının izinlerini kontrol edin
3. `localhost` yerine `127.0.0.1` deneyin

### Problem: "404 Not Found - Sayfa Bulunamadı"

**Çözüm:**
1. `.htaccess` dosyasındaki `RewriteBase` satırını kontrol edin:
   ```apache
   # Ana domain için:
   RewriteBase /
   
   # Alt klasör için:
   # RewriteBase /cicekyasamkocu/
   ```
2. Apache `mod_rewrite` modülünün aktif olduğundan emin olun

### Problem: "Görseller Görünmüyor"

**Çözüm:**
1. `SITE_URL` sabitinin doğru olduğundan emin olun
2. Görsel dosyalarının yüklendiğini kontrol edin
3. Browser console'da hata var mı bakın (F12)

### Problem: "Composer Bağımlılıkları Eksik"

**Çözüm:**
1. SSH varsa: `composer install`
2. SSH yoksa: Yerel bilgisayarınızda çalıştırıp `vendor` klasörünü yükleyin

---

## ✅ Kontrol Listesi

Kurulumdan önce kontrol edin:

- [ ] PHP 8.0+ yüklü
- [ ] MySQL/MariaDB çalışıyor
- [ ] Composer kurulu
- [ ] SSL sertifikası (önerilen)
- [ ] Tüm dosyalar yüklendi
- [ ] `.htaccess` dosyası mevcut
- [ ] `database.sql` import edildi
- [ ] `config.php` düzenlendi
- [ ] PHP extensionları aktif
- [ ] Dizin izinleri ayarlandı
- [ ] Test edildi
- [ ] Admin şifresi değiştirildi

---

## 📞 Destek

Sorun yaşarsanız:

1. **Hata Loglarını Kontrol Edin:**
   ```
   Plesk > Logs > Error Log
   /logs/error.log (config.php'de belirtildi)
   ```

2. **Debug Modunu Açın:**
   ```php
   // config.php
   define('DEBUG_MODE', true);
   ```

3. **GitHub Issues:** [Sorun Bildir](https://github.com/yefeblgn/cicekyasamkocu/issues)

---

## 🎉 Kurulum Tamamlandı!

Site artık hazır. İyi çalışmalar! 🚀
