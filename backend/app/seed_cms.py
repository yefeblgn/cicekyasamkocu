"""
CMS seed data - populates SiteContent and SiteSection tables with the default keys
the admin panel exposes for editing. Safe to run multiple times: it only inserts
missing rows, never overwrites existing values.
"""
from sqlalchemy.orm import Session
from . import models


DEFAULT_CONTENT = [
    ("site_name", "Çiçek Yaşam Koçu", "text", "site", "Sitenin başlığı (Logo yanı, sekmeler, footer)"),
    ("site_tagline", "Bilinçaltı dönüşüm rehberi", "text", "site", "Logo altı kısa slogan"),
    ("site_logo", "", "image", "site", "Sitenin logosu (Navbar ve footerda görünür)"),
    ("site_favicon", "", "image", "site", "Tarayıcı sekmesi simgesi"),
    ("site_description", "Bilinçaltı programlama, NLP ve mindfulness teknikleriyle profesyonel dönüşüm eğitimleri.", "textarea", "site", "SEO meta açıklaması"),

    ("color_primary", "#cfa864", "color", "theme", "Ana vurgu rengi (altın)"),
    ("color_primary_hover", "#dfbc7e", "color", "theme", "Ana renk hover tonu"),
    ("color_accent", "#d28c9a", "color", "theme", "İkincil vurgu (gül)"),
    ("color_accent_sage", "#91a28d", "color", "theme", "Adaçayı tonu"),
    ("color_bg_primary", "#100e12", "color", "theme", "Arka plan ana renk"),
    ("color_bg_secondary", "#17151a", "color", "theme", "İkincil arka plan"),
    ("color_text_main", "#f5f2f7", "color", "theme", "Ana metin rengi"),
    ("color_text_muted", "#9f99a6", "color", "theme", "Soluk metin rengi"),

    ("hero_eyebrow", "Hoş Geldiniz", "text", "hero", "Hero üst etiketi"),
    ("hero_title", "Ben Emine Çiçek", "text", "hero", "Hero ana başlık"),
    ("hero_subtitle", "NLP, Mindfulness, Bioenerji ve Yaşam Koçluğu alanlarında uzun yıllardır hem kendimde hem de danışanlarımda dönüşümler yaratan bir yolculuktayım.", "textarea", "hero", "Hero alt başlık (italik alıntı)"),
    ("hero_description", "Bu sayfada seni bekleyen şey; sadece bilgi değil, gerçek bir deneyim ve dönüşüm alanı. Çünkü inanıyorum ki; herkesin içinde saklı bir güç, keşfedilmeyi bekleyen bir potansiyel var.", "textarea", "hero", "Hero açıklama paragrafı"),
    ("hero_cta_text", "Eğitimlere Katıl", "text", "hero", "Hero buton yazısı"),
    ("hero_cta_url", "/store", "text", "hero", "Hero buton bağlantısı"),
    ("hero_image", "", "image", "hero", "Hero için isteğe bağlı görsel (opsiyonel)"),

    ("about_title", "Hakkımda", "text", "about", "Hakkımda sayfası başlığı"),
    ("about_subtitle", "Ben Emine Çiçek - Sertifikalı Yaşam Koçu", "text", "about", "Hakkımda alt başlığı"),
    ("about_main_image", "/uploads/eminecicek.jpg", "image", "about", "Hakkımda sayfası ana fotoğrafı"),
    ("about_intro", "15 yılı aşkın süredir insanların zihinsel dönüşüm yolculuklarına eşlik ediyorum. Bilinçaltı sınırlarını aşmak, hedeflere odaklanmak ve sağlıklı ilişkiler kurmak üzerine geliştirdiğim özel teknikler ile yüzlerce danışanımın hayatına dokundum.", "textarea", "about", "Hakkımda kısa tanıtım"),
    ("about_body", "Her insanın içinde açılmayı bekleyen bir çiçek, keşfedilmeyi bekleyen bir potansiyel olduğuna inanıyorum. Hazırladığım video kurslar ve e-kitaplar, zamandan bağımsız olarak kendi hızınızda bu dönüşümü başlatmanız için tasarlandı.", "html", "about", "Hakkımda detaylı içerik (HTML destekli)"),
    ("about_principles_title", "Temel İlke ve Yaklaşımlarım:", "text", "about", "İlkeler bölümü başlığı"),
    ("about_principles", "Bilimsel zihin programlama teknikleri ve NLP uygulamaları|Empati odaklı, yargısız ve güvenli dinleme alanı|Pratik, günlük hayata entegre edilebilir egzersiz şablonları", "textarea", "about", "İlke listesi (her madde | ile ayrılır)"),

    ("contact_email", "info@cicekyasamkocu.com", "text", "contact", "İletişim e-postası"),
    ("contact_phone", "+90 532 171 2829", "text", "contact", "İletişim telefonu"),
    ("contact_address", "İzmir, Türkiye", "text", "contact", "Ofis adresi"),
    ("contact_whatsapp", "+905321712829", "text", "contact", "WhatsApp numarası (uluslararası format)"),
    ("contact_form_title", "Mesaj Gönderin", "text", "contact", "İletişim form başlığı"),
    ("contact_intro", "Eğitim programlarımız, kurumsal koçluk talepleriniz veya iş birliği fırsatları hakkında sorularınız için bizimle her zaman iletişime geçebilirsiniz.", "textarea", "contact", "İletişim sayfası açıklaması"),

    ("social_instagram", "https://instagram.com", "url", "social", "Instagram URL'i"),
    ("social_youtube", "https://youtube.com", "url", "social", "YouTube URL'i"),
    ("social_facebook", "https://facebook.com", "url", "social", "Facebook URL'i"),
    ("social_twitter", "", "url", "social", "X/Twitter URL'i (opsiyonel)"),
    ("social_linkedin", "", "url", "social", "LinkedIn URL'i (opsiyonel)"),
    ("social_tiktok", "", "url", "social", "TikTok URL'i (opsiyonel)"),

    ("feature_chatbot", "true", "boolean", "features", "AI sohbet botu (sağ alt köşe)"),
    ("feature_notifications", "true", "boolean", "features", "Bildirim sistemi"),
    ("feature_wishlist", "true", "boolean", "features", "Favoriler / istek listesi"),
    ("feature_reviews", "true", "boolean", "features", "Eğitim yorumları"),
    ("feature_newsletter", "false", "boolean", "features", "Bülten kayıt formu"),
    ("feature_dark_mode_toggle", "false", "boolean", "features", "Aydınlık/Karanlık tema değiştirici"),
    ("feature_search_bar", "true", "boolean", "features", "Üst menüde arama"),
    ("feature_breadcrumbs", "true", "boolean", "features", "Sayfalarda yol haritası"),

    ("triggers_title", "Eğer sen de;", "text", "triggers", "Tetikleyici listesi başlığı"),
    ("triggers_items", "Zihnini sakinleştirmek,|Bilinçaltı kalıplarını dönüştürmek,|Bolluk ve bereket frekansına geçmek,|Daha farkında ve dengeli bir yaşam kurmak istiyorsan…", "textarea", "triggers", "Tetikleyici maddeler (| ile ayrılır)"),
    ("triggers_outro", "Burada seni bekleyen eğitimler, atölyeler, meditasyonlar ve günlük farkındalık çalışmalarıyla hayatına yepyeni bir sayfa açabilirsin.", "textarea", "triggers", "Tetikleyici altı paragraf"),

    ("certificates_title", "Sertifikalarım & Akreditasyonlar", "text", "certificates", "Sertifikalar bölüm başlığı"),
    ("certificates_eyebrow", "Güven ve Uzmanlık", "text", "certificates", "Sertifikalar üst etiketi"),
    ("certificates_description", "NLP, bioenerji ve uluslararası koçluk standartlarında akredite edilmiş, uzmanlığımı kanıtlayan sertifikalarım.", "textarea", "certificates", "Sertifikalar bölüm açıklaması"),

    ("courses_title", "Eğitimlerim", "text", "courses", "Eğitimler bölüm başlığı"),
    ("courses_eyebrow", "Dönüşüm Rehberleri", "text", "courses", "Eğitimler üst etiketi"),
    ("courses_description", "Kendi dönüşüm yolculuğumda edindiğim deneyimleri ve uzmanlıklarımı, şimdi seninle paylaşmak için eğitimler hazırladım.", "textarea", "courses", "Eğitimler bölüm açıklaması"),

    ("ebooks_title", "E-Kitaplarım", "text", "ebooks", "E-Kitap bölüm başlığı"),
    ("ebooks_eyebrow", "Dijital Rehberler", "text", "ebooks", "E-Kitap üst etiketi"),
    ("ebooks_description", "Kendi dönüşüm yolculuğunda sana eşlik edecek, pratik bilgiler ve uygulamalarla dolu dijital rehberler hazırladım.", "textarea", "ebooks", "E-Kitap bölüm açıklaması"),

    ("audio_title", "Affet ve Özgürleş Serisi", "text", "audio", "Ses serisi başlığı"),
    ("audio_eyebrow", "Sesli Rehber Serisi", "text", "audio", "Ses serisi üst etiketi"),
    ("audio_description", "Geçmişte yaşadığın kırgınlıklar, affedemediklerin ve taşıdığın duygusal yükler, hayatında fark etmeden ağır bir zincire dönüşebilir.", "textarea", "audio", "Ses serisi açıklaması"),

    ("quote_text", "Sen hangi eğitimle başlamak istersen, kapılarım sana açık. Her eğitimde sana eşlik etmek, dönüşüm yolculuğunda yanında olmak için buradayım.", "textarea", "quote", "Anasayfa kapanış alıntısı"),
    ("quote_cta_text", "Yolculuğa Başla", "text", "quote", "Kapanış buton yazısı"),

    ("footer_description", "Bilinçaltı programlama, ilişki koçluğu ve hedefe yönelik zihniyet teknikleri ile hayatınızın kontrolünü elinize alın.", "textarea", "footer", "Footer alt yazısı"),
    ("footer_copyright", "Tüm Hakları Saklıdır.", "text", "footer", "Telif yazısı"),
    ("footer_credit", "BLGN Studios tarafından hazırlanmıştır", "text", "footer", "Yapımcı kredisi"),
]


DEFAULT_SECTIONS = [
    ("hero", "Hoş Geldin Bölümü", "Sparkles", "Sayfanın üst başlık alanı (hero)"),
    ("certificates", "Sertifikalar", "Award", "Sertifika & akreditasyon galerisi"),
    ("triggers", "Tetikleyici Maddeler", "CheckCircle2", "‘Eğer sen de…’ bölümü"),
    ("courses", "Eğitim Programları", "BookOpen", "Detaylı kurs listesi"),
    ("ebooks", "E-Kitaplar", "FileText", "E-Kitap kartları"),
    ("audio", "Ses Rehberleri", "Volume2", "Sesli meditasyon serisi"),
    ("quote", "Kapanış Alıntısı", "Quote", "Anasayfa son CTA'sı"),
]


DEFAULT_CERTIFICATES = [
    ("/uploads/sertifika1.jpeg", "Uluslararası NLP Master Practitioner", "International NLP Association"),
    ("/uploads/sertifika2.jpeg", "Mindfulness Koçluk Uzmanlığı", "Mindfulness Institute"),
    ("/uploads/sertifika3.jpeg", "Bioenerji Uzmanlık Belgesi", "Bioenergy Healing Academy"),
    ("/uploads/sertifika4.jpeg", "Profesyonel Yaşam Koçluğu", "ICF Accredited Training"),
    ("/uploads/sertifika5.jpeg", "Zihinsel Dönüşüm Eğitmenliği", "Cognitive Alignment Academy"),
    ("/uploads/sertifika6.jpeg", "Kişisel Gelişim Liderliği", "Leadership & Coaching Academy"),
    ("/uploads/sertifika7.jpeg", "Uluslararası Akreditasyon Belgesi", "ICF Global Standards"),
]


def seed_certificates(db: Session) -> None:
    """Seed default certificates only if the table is completely empty."""
    if db.query(models.Certificate).count() > 0:
        return
    for order, (image_url, title, institute) in enumerate(DEFAULT_CERTIFICATES):
        db.add(models.Certificate(
            image_url=image_url,
            title=title,
            institute=institute,
            sort_order=order,
            is_active=True,
        ))
    db.commit()
    print(f"[seed_certificates] {len(DEFAULT_CERTIFICATES)} sertifika eklendi.")


def seed_cms_defaults(db: Session) -> None:
    """Insert any missing default content keys & sections. Idempotent."""
    for order, (key, value, ctype, category, desc) in enumerate(DEFAULT_CONTENT):
        existing = db.query(models.SiteContent).filter(
            models.SiteContent.content_key == key
        ).first()
        if existing is None:
            db.add(models.SiteContent(
                content_key=key,
                content_value=value,
                content_type=ctype,
                category=category,
                description=desc,
                sort_order=order
            ))
        else:
            updated = False
            if existing.category in (None, "general") and category != "general":
                existing.category = category
                updated = True
            if existing.description != desc and desc:
                existing.description = desc
                updated = True

    for order, (key, title, icon, desc) in enumerate(DEFAULT_SECTIONS):
        existing = db.query(models.SiteSection).filter(
            models.SiteSection.section_key == key
        ).first()
        if existing is None:
            db.add(models.SiteSection(
                section_key=key,
                title=title,
                icon=icon,
                description=desc,
                is_enabled=True,
                sort_order=order
            ))

    db.commit()
