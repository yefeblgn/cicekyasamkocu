# 🌸 Çiçek Yaşam Koçu - Profesyonel E-Ticaret Platformu

Modern, güvenli ve kullanıcı dostu bir yaşam koçluğu e-ticaret platformu. PHP 8.0+, MySQL, ve modern web teknolojileri ile geliştirilmiştir.

---

## 📋 İçindekiler

- [Özellikler](#özellikler)
- [Gereksinimler](#gereksinimler)
- [Kurulum](#kurulum)
- [Plesk Windows Kurulumu](#plesk-windows-kurulumu)
- [Veritabanı Yapılandırması](#veritabanı-yapılandırması)
- [Kullanım](#kullanım)
- [Güvenlik](#güvenlik)
- [Lisans](#lisans)

---

## ✨ Özellikler

### 🎯 Genel Özellikler
- ✅ **Modern MVC Mimarisi** - Temiz ve sürdürülebilir kod yapısı
- ✅ **Responsive Tasarım** - Tüm cihazlarda mükemmel görünüm
- ✅ **Gelişmiş Animasyonlar** - GPU hızlandırmalı, smooth geçişler
- ✅ **SEO Uyumlu** - Arama motorları için optimize edilmiş
- ✅ **Güvenlik** - CSRF koruması, prepared statements, XSS koruması
- ✅ **Admin Paneli** - Kolay içerik yönetimi

### 🛍️ E-Ticaret Özellikleri
- Video kurslar ve e-kitap satışı
- Iyzico ödeme entegrasyonu
- Sipariş takip sistemi
- Kullanıcı kütüphanesi (satın alınan ürünler)
- Demo ürün desteği (ücretsiz içerikler)

### 🎨 Tasarım Özellikleri
- Glassmorphism efektleri
- Gradient animasyonları
- Parallax scrolling
- Skeleton loading ekranları
- Smooth page transitions
- Modern card hover efektleri

---

## 🖥️ Gereksinimler

- **PHP:** 8.0 veya üzeri
- **MySQL:** 5.7 veya üzeri / MariaDB 10.2+
- **Web Sunucusu:** Apache 2.4+ (mod_rewrite aktif)
- **Composer:** 2.0+ (bağımlılık yönetimi için)
- **SSL Sertifikası:** (Önerilen - ödeme işlemleri için)

### PHP Eklentileri
```
php-pdo
php-pdo_mysql
php-mbstring
php-json
php-curl
php-gd
php-zip
```

---

## 🚀 Kurulum

### 1. Projeyi İndirin

```bash
git clone https://github.com/yefeblgn/cicekyasamkocu.git
cd cicekyasamkocu
```

### 2. Composer Bağımlılıklarını Yükleyin

```bash
composer install
```

### 3. Veritabanını Oluşturun

- phpMyAdmin veya Plesk Database Manager'ı açın
- `database.sql` dosyasını import edin
- Veritabanı otomatik olarak oluşturulacak ve örnek veriler eklenecektir

### 4. Yapılandırma Dosyasını Düzenleyin

`src/config.php` dosyasını açın ve veritabanı bilgilerinizi girin:

```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'cicekyasamkocu_db');
define('DB_USER', 'veritabani_kullanici_adi');
define('DB_PASS', 'veritabani_sifresi');
define('SITE_URL', 'https://cicekyasamkocu.com');
```

### 5. Dizin İzinlerini Ayarlayın

```bash
chmod 755 -R .
chmod 777 uploads/
chmod 777 logs/
```

### 6. .htaccess Dosyasını Kontrol Edin

`RewriteBase` satırını projenizin konumuna göre ayarlayın:

```apache
# Ana domain için:
RewriteBase /

# Alt klasör için (örn: example.com/cicekyasamkocu):
# RewriteBase /cicekyasamkocu/
```

---

## 🔧 Plesk Windows Kurulumu

### Adım 1: Domain/Subdomain Oluşturun

1. Plesk'e giriş yapın
2. **Domains** > **Add Domain** veya **Add Subdomain**
3. Domain adınızı girin (örn: `cicekyasamkocu.com`)
4. Document Root'u belirleyin

### Adım 2: Dosyaları Yükleyin

1. Plesk File Manager'ı açın veya FTP kullanın
2. Tüm proje dosyalarını `httpdocs` klasörüne yükleyin
3. `.htaccess` dosyasının yüklendiğinden emin olun

### Adım 3: Veritabanı Oluşturun

1. **Databases** > **Add Database**
2. Veritabanı adı: `cicekyasamkocu_db`
3. Kullanıcı oluşturun ve şifre belirleyin
4. **phpMyAdmin** açın
5. `database.sql` dosyasını import edin

### Adım 4: PHP Ayarlarını Yapılandırın

1. **PHP Settings** bölümüne gidin
2. PHP versiyonunu **8.0 veya üzeri** seçin
3. Gerekli eklentileri aktif edin:
   - `pdo_mysql`
   - `mbstring`
   - `curl`
   - `gd`
   - `zip`

### Adım 5: IIS Rewrite Kuralı

Plesk Windows kullanıyorsanız, `.htaccess` dosyası otomatik olarak IIS rewrite kurallarına çevrilir. Eğer sorun yaşarsanız:

1. **IIS Manager** > **URL Rewrite** modülünü yükleyin
2. Plesk'te **Apache & nginx Settings** > **Additional directives** içine `.htaccess` kurallarını ekleyin

### Adım 6: SSL Sertifikası

1. **SSL/TLS Certificates** > **Install** (Let's Encrypt önerilir)
2. `src/config.php` içinde `SITE_URL`'yi `https://` ile güncelleyin

---

## 💾 Veritabanı Yapılandırması

### Tablolar

| Tablo | Açıklama |
|-------|----------|
| `users` | Kullanıcı hesapları (admin/user) |
| `products` | Ürünler (video kurslar, e-kitaplar) |
| `product_files` | Ürün içerikleri (video bölümleri, PDF dosyaları) |
| `orders` | Sipariş kayıtları |
| `order_items` | Sipariş detayları |
| `user_purchases` | Kullanıcı satın alımları (erişim kontrolü) |
| `site_content` | Dinamik site içerikleri (admin panelinden düzenlenebilir) |
| `reviews` | Ürün yorumları (opsiyonel) |

### Varsayılan Giriş Bilgileri

**Admin Hesabı:**
- E-posta: `admin@cicekyasamkocu.com`
- Şifre: `admin123`

**Test Kullanıcı:**
- E-posta: `test@example.com`
- Şifre: `test123`

> ⚠️ **ÖNEMLİ:** Canlıya almadan önce mutlaka varsayılan şifreleri değiştirin!

---

## 📱 Kullanım

### Kullanıcı İşlemleri

1. **Kayıt Ol:** `/register` sayfasından yeni hesap oluşturun
2. **Giriş Yap:** `/login` sayfasından giriş yapın
3. **Mağaza:** `/store` sayfasından ürünlere göz atın
4. **Satın Al:** Ürün detay sayfasından satın alma işlemi yapın (Iyzico)
5. **Kütüphanem:** `/account/library` - Satın aldığınız ürünleri görüntüleyin
6. **Siparişlerim:** `/account/orders` - Sipariş geçmişinizi görün

### Admin İşlemleri

1. **Admin Paneli:** `/admin` (Admin hesabıyla giriş yapın)
2. **Ürün Yönetimi:** Ürün ekle/düzenle/sil
3. **Sipariş Yönetimi:** Siparişleri görüntüle ve yönet
4. **İçerik Yönetimi:** Site içeriklerini düzenle (başlıklar, açıklamalar, görseller)

---

## 🔐 Güvenlik

### Uygulanan Güvenlik Önlemleri

✅ **SQL Injection Koruması** - Prepared statements kullanımı
✅ **XSS Koruması** - `htmlspecialchars()` ile output escaping
✅ **CSRF Koruması** - Token tabanlı form doğrulama
✅ **Password Hashing** - `password_hash()` ile şifreler güvenli şekilde saklanır
✅ **Session Güvenliği** - HTTPOnly cookies, session regeneration
✅ **File Upload Kontrolü** - MIME type ve extension validation
✅ **Error Handling** - Hassas bilgiler loglanır, kullanıcıya gösterilmez

### Canlıya Almadan Önce Yapılacaklar

1. **Debug Modunu Kapatın:**
   ```php
   // src/config.php
   define('DEBUG_MODE', false);
   ```

2. **Varsayılan Şifreleri Değiştirin:**
   - Admin hesabı şifresi
   - Veritabanı şifresi

3. **HTTPS Kullanın:**
   - SSL sertifikası yükleyin
   - HTTP'den HTTPS'ye yönlendirme yapın

4. **Hassas Dosyaları Koruyun:**
   ```apache
   # .htaccess içinde
   <Files "config.php">
       Order allow,deny
       Deny from all
   </Files>
   ```

5. **Dizin İzinlerini Kontrol Edin:**
   ```bash
   chmod 755 -R .
   chmod 777 uploads/
   chmod 777 logs/
   ```

---

## 🎨 Özelleştirme

### Renk Teması Değiştirme

`assets/css/style.css` dosyasında `:root` değişkenlerini düzenleyin:

```css
:root {
    --color-primary: #007bff;
    --color-secondary: #6c757d;
    --color-success: #28a745;
    /* ... */
}
```

### Logo ve Görseller

- Logo: `/assets/images/logo.svg`
- Placeholder görseller: `/assets/images/placeholder-*.jpg`
- Favicons: `/assets/images/favicon.ico`

### Animasyonları Özelleştirme

`assets/css/animations-new.css` dosyasını düzenleyin veya kendi animasyonlarınızı ekleyin.

---

## 🐛 Sorun Giderme

### Sayfa 404 Hatası Veriyor

- `.htaccess` dosyasının yüklendiğinden emin olun
- `mod_rewrite` modülünün aktif olduğunu kontrol edin
- `RewriteBase` değerini kontrol edin

### Veritabanı Bağlantı Hatası

- `src/config.php` içindeki DB bilgilerini kontrol edin
- MySQL servisinin çalıştığından emin olun
- Kullanıcının veritabanına erişim yetkisi olduğunu kontrol edin

### Görseller Görünmüyor

- `SITE_URL` sabitinin doğru tanımlandığından emin olun
- Görsel yollarının doğru olduğunu kontrol edin
- `uploads/` klasörünün yazma izninin olduğunu kontrol edin

### Animasyonlar Çalışmıyor

- `main.js` dosyasının yüklendiğini kontrol edin
- Browser console'da hata var mı kontrol edin
- `initScrollAnimations()` fonksiyonunun çağrıldığından emin olun

---

## 📞 Destek

Herhangi bir sorunla karşılaşırsanız:

- **GitHub Issues:** [github.com/yefeblgn/cicekyasamkocu/issues](https://github.com/yefeblgn/cicekyasamkocu/issues)
- **E-posta:** info@cicekyasamkocu.com

---

## 📄 Lisans

Bu proje özel lisans altındadır. Ticari kullanım için izin gereklidir.

---

## 🙏 Teşekkürler

- **Unsplash** - Ücretsiz görseller
- **Iyzico** - Ödeme altyapısı
- **PHP Community** - Sürekli gelişim

---

## 📊 Versiyon

**v1.0.0** - İlk stabil sürüm (2025)

---

**Geliştirici:** [@yefeblgn](https://github.com/yefeblgn)

**Son Güncelleme:** 30 Ekim 2025
