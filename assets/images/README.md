# Görsel Dosyaları - Placeholder Guide

Bu klasöre aşağıdaki placeholder görsellerini eklemelisiniz.

## Gerekli Görseller

### 1. **logo.svg** (Logo)
- **Boyut:** Esnek (SVG format)
- **Önerilen:** 200x60px civarı
- **Açıklama:** Site logosu
- **Alternatif:** Canva.com'dan ücretsiz logo oluşturabilirsiniz

### 2. **favicon.png**
- **Boyut:** 32x32px veya 64x64px
- **Format:** PNG
- **Açıklama:** Browser sekmesinde görünen ikon

### 3. **placeholder-cover.jpg**
- **Boyut:** 800x600px
- **Format:** JPG
- **Açıklama:** Ürün kapak görseli yoksa gösterilecek placeholder
- **Örnek kaynak:** https://placehold.co/800x600/667eea/ffffff?text=Yakında

### 4. **placeholder-video.jpg**
- **Boyut:** 800x600px
- **Format:** JPG
- **Açıklama:** Video kurs placeholder görseli
- **Örnek kaynak:** https://placehold.co/800x600/007bff/ffffff?text=Video+Kurs

### 5. **placeholder-ebook.jpg**
- **Boyut:** 800x600px
- **Format:** JPG
- **Açıklama:** E-kitap placeholder görseli
- **Örnek kaynak:** https://placehold.co/800x600/28a745/ffffff?text=E-Kitap

### 6. **default-avatar.png**
- **Boyut:** 200x200px
- **Format:** PNG
- **Açıklama:** Kullanıcı profil fotoğrafı yoksa gösterilecek avatar
- **Örnek kaynak:** https://ui-avatars.com/api/?name=User&size=200&background=007bff&color=fff

### 7. **og-image.jpg** (Opsiyonel)
- **Boyut:** 1200x630px
- **Format:** JPG
- **Açıklama:** Sosyal medyada paylaşılırken görünecek görsel

---

## Hızlı Placeholder Oluşturma

### Online Araçlar:

1. **Placehold.co**
   - URL: https://placehold.co/
   - Kullanım: `https://placehold.co/800x600/667eea/ffffff?text=Metin`

2. **UI Avatars**
   - URL: https://ui-avatars.com/
   - Kullanım: `https://ui-avatars.com/api/?name=Kullanıcı&size=200`

3. **Unsplash (Ücretsiz Stok Fotoğraflar)**
   - URL: https://unsplash.com/
   - Kategoriler: business, motivation, workspace, education

4. **Pexels**
   - URL: https://www.pexels.com/
   - Ücretsiz, yüksek kaliteli görseller

---

## Alternatif Çözüm: URL Kullanımı

Eğer yerel görselleri yüklemek istemiyorsanız, `src/config.php` dosyasında varsayılan URL'leri kullanabilirsiniz:

```php
define('DEFAULT_COVER_IMAGE', 'https://images.unsplash.com/photo-1519834785169-98be25ec3f84?w=800&h=600&fit=crop');
define('DEFAULT_USER_AVATAR', 'https://ui-avatars.com/api/?name=User&size=200&background=007bff&color=fff');
define('DEFAULT_LOGO', SITE_URL . '/assets/images/logo.svg');
```

---

## Önerilen Görsel Boyutları

| Görsel Türü | Boyut | Oran | Format |
|-------------|-------|------|--------|
| Hero Background | 1920x1080px | 16:9 | JPG |
| Ürün Kapağı | 800x600px | 4:3 | JPG/WebP |
| Blog Thumbnail | 600x400px | 3:2 | JPG |
| Avatar | 200x200px | 1:1 | PNG |
| Logo | 200x60px | - | SVG/PNG |
| Favicon | 32x32px | 1:1 | PNG |

---

## Performans İpuçları

1. **WebP Formatı Kullanın:** Modern tarayıcılarda %30 daha küçük dosya boyutu
2. **Lazy Loading:** Görsellere `loading="lazy"` attribute'u ekleyin
3. **CDN Kullanımı:** Cloudflare, BunnyCDN gibi servisler
4. **Görsel Optimizasyonu:** TinyPNG, Squoosh gibi araçlar kullanın

---

## Görsel Yükleme

Placeholder görselleri şu klasöre yükleyin:
```
/assets/images/
```

Veya FTP/Plesk File Manager ile:
```
httpdocs/assets/images/
```
