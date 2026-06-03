import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, ArrowRight, CheckCircle2, Play, Pause,
  BookOpen, Video, FileText, Send, Volume2, Star, Calendar, Users,
  Award, Eye, X, ZoomIn, ChevronLeft, ChevronRight, ExternalLink
} from 'lucide-react';
import { useSiteContent } from '../services/siteContent';
import { api, getImageUrl } from '../services/api';


const STATIC_AUDIO_TRACKS = [
  { audio_id: 'a1', title: "Anneyi affet, içindeki çocuğa sarıl.", duration_label: "18:40" },
  { audio_id: 'a2', title: "Babayı affet, kendi yolunu seç.", duration_label: "20:15" },
  { audio_id: 'a3', title: "Kardeşini affet, sevgiye yer aç.", duration_label: "15:30" },
  { audio_id: 'a4', title: "Kendini affet, yüklerinden kurtul.", duration_label: "22:10" },
  { audio_id: 'a5', title: "Aileyi onurlandır, hikâyeni yeniden yaz.", duration_label: "25:00" },
  { audio_id: 'a6', title: "Geçmişi bırak, özgürlüğe adım at.", duration_label: "19:45" }
];

export const Home = () => {
  const { get, getList, sectionsOrder } = useSiteContent();
  const enabledSections = sectionsOrder();
  const showSection = (key) => enabledSections.length === 0 || enabledSections.includes(key);

  const [certificates, setCertificates] = useState([]);
  const [audioTracks, setAudioTracks] = useState([]);

  useEffect(() => {
    api.getPublicCertificates().then(data => {
      if (data && data.length > 0) {
        setCertificates(data.map(c => ({ ...c, image_url: getImageUrl(c.image_url) })));
        setActiveCertIndex(null);
      }
    }).catch(() => {});
    api.getPublicAudioGuides().then(data => {
      if (data && data.length > 0) setAudioTracks(data);
    }).catch(() => {});
  }, []);

  const displayCertificates = certificates;
  const displayAudioTracks = audioTracks.length > 0 ? audioTracks : STATIC_AUDIO_TRACKS;

  const [activeTrack, setActiveTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [activeCertIndex, setActiveCertIndex] = useState(null);

  const toggleTrack = (trackIndex) => {
    if (activeTrack === trackIndex) {
      setIsPlaying(!isPlaying);
    } else {
      setActiveTrack(trackIndex);
      setIsPlaying(true);
    }
  };

  const handlePrevCert = (e) => {
    if (e) e.stopPropagation();
    setActiveCertIndex((prev) => (prev === 0 ? displayCertificates.length - 1 : prev - 1));
  };

  const handleNextCert = (e) => {
    if (e) e.stopPropagation();
    setActiveCertIndex((prev) => (prev === displayCertificates.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeCertIndex === null) return;
      if (e.key === 'ArrowRight') {
        handleNextCert();
      } else if (e.key === 'ArrowLeft') {
        handlePrevCert();
      } else if (e.key === 'Escape') {
        setActiveCertIndex(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCertIndex]);


  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      style={{ width: '100%', background: 'var(--bg-primary)', overflow: 'hidden' }}
    >
      
      {}
      {showSection('hero') && (
      <section
        className="hero-section"
        style={{
          position: 'relative',
          padding: '160px 0 100px',
          borderBottom: '1px solid var(--glass-border)',
          background: 'radial-gradient(circle at 50% -20%, rgba(207, 168, 100, 0.1), transparent 70%)'
        }}
      >
        <div className="container" style={{ maxWidth: '900px', textAlign: 'center' }}>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
          >
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '24px' }}>
              <Sparkles size={14} />
              <span>{get('hero_eyebrow', 'Hoş Geldiniz')}</span>
              <Sparkles size={14} />
            </span>

            <h1 style={{ fontSize: 'clamp(2.8rem, 6vw, 4.5rem)', fontWeight: 400, marginBottom: '28px', lineHeight: 1.1 }}>
              {get('hero_title', 'Ben Emine Çiçek')}
            </h1>

            <p style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.4rem, 2.5vw, 1.8rem)', color: 'var(--text-main)', lineHeight: '1.4', fontStyle: 'italic', marginBottom: '32px', padding: '0 20px' }}>
              "{get('hero_subtitle', 'NLP, Mindfulness, Bioenerji ve Yaşam Koçluğu alanlarında uzun yıllardır hem kendimde hem de danışanlarımda dönüşümler yaratan bir yolculuktayım.')}"
            </p>

            <div
              style={{
                width: '60px',
                height: '1px',
                background: 'var(--accent-gold)',
                margin: '0 auto 40px',
                opacity: 0.5
              }}
            />

            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: '1.7', maxWidth: '680px', margin: '0 auto 40px' }}>
              {get('hero_description', 'Bu sayfada seni bekleyen şey; sadece bilgi değil, gerçek bir deneyim ve dönüşüm alanı. Çünkü inanıyorum ki; herkesin içinde saklı bir güç, keşfedilmeyi bekleyen bir potansiyel var.')}
            </p>
          </motion.div>

        </div>
      </section>
      )}

      {}
      {showSection('certificates') && (
      <section style={{ padding: '100px 0', borderBottom: '1px solid var(--glass-border)', background: 'linear-gradient(180deg, rgba(0,0,0,0.1), rgba(23, 21, 26, 0.4))' }}>
        <div className="container">

          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '14px' }}>
              {get('certificates_eyebrow', 'Güven ve Uzmanlık')}
            </span>
            <h2 style={{ fontSize: '2.8rem', fontWeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <Award size={30} style={{ color: 'var(--accent-gold)' }} />
              <span>{get('certificates_title', 'Sertifikalarım & Akreditasyonlar')}</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '650px', margin: '14px auto 0', fontSize: '0.95rem', lineHeight: '1.6' }}>
              {get('certificates_description', 'NLP, bioenerji ve uluslararası koçluk standartlarında akredite edilmiş, uzmanlığımı kanıtlayan sertifikalarım.')}
            </p>
          </div>

          {}
          <div
            className="certificate-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '30px',
              justifyContent: 'center'
            }}
          >
            {displayCertificates.map((cert, index) => (
              <motion.div
                key={cert.certificate_id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.7 }}
                whileHover={{ y: -8 }}
                onClick={() => setActiveCertIndex(index)}
                className="glass-panel cert-card-container"
                style={{
                  background: 'var(--bg-secondary)',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: '1px solid var(--glass-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                  transition: 'border-color 0.4s, box-shadow 0.4s, transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
              >
                {}
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '1.41 / 1',
                    overflow: 'hidden',
                    background: '#121014',
                    padding: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <img
                    src={cert.image_url}
                    alt={cert.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.6)',
                      borderRadius: '2px',
                      border: '1px solid rgba(255, 255, 255, 0.05)'
                    }}
                    className="cert-thumbnail"
                  />
                  
                  {}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: 'rgba(16, 14, 18, 0.55)',
                      backdropFilter: 'blur(3px)',
                      opacity: 0,
                      transition: 'opacity 0.3s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    className="cert-overlay"
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '50%',
                        background: 'var(--accent-gold)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--bg-primary)',
                        boxShadow: '0 6px 20px rgba(207, 168, 100, 0.5)'
                      }}
                    >
                      <ZoomIn size={22} />
                    </div>
                  </div>
                </div>
                
                {}
                <div style={{ padding: '18px', borderTop: '1px solid rgba(255,255,255,0.03)', background: 'rgba(255,255,255,0.01)' }}>
                  <span style={{ fontSize: '0.95rem', fontWeight: 500, color: '#fff', display: 'block', marginBottom: '4px', letterSpacing: '0.01em' }}>
                    {cert.title}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>
                    {cert.institute}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>
      )}

      {}
      {showSection('triggers') && (
      <section style={{ padding: '80px 0', borderBottom: '1px solid var(--glass-border)', background: 'rgba(255, 255, 255, 0.01)' }}>
        <div className="container" style={{ maxWidth: '800px' }}>

          <h3 style={{ textAlign: 'center', fontFamily: 'var(--font-serif)', fontSize: '1.6rem', marginBottom: '40px', fontWeight: 400, color: 'var(--accent-gold)' }}>
            {get('triggers_title', 'Eğer sen de;')}
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
            {getList('triggers_items', [
              "Zihnini sakinleştirmek,",
              "Bilinçaltı kalıplarını dönüştürmek,",
              "Bolluk ve bereket frekansına geçmek,",
              "Daha farkında ve dengeli bir yaşam kurmak istiyorsan…"
            ]).map((text, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.15, duration: 0.5 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px',
                  borderBottom: '1px solid rgba(255,255,255,0.03)',
                  paddingBottom: '14px'
                }}
              >
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-gold)' }} />
                <span style={{ fontSize: '1.15rem', fontFamily: 'var(--font-serif)', fontStyle: 'italic' }}>{text}</span>
              </motion.div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <h4 style={{ fontSize: '1.4rem', fontFamily: 'var(--font-serif)', marginBottom: '24px', fontWeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <CheckCircle2 size={20} style={{ color: 'var(--accent-sage)' }} />
              <span>Doğru Yerdesiniz</span>
            </h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.6', marginBottom: '30px', maxWidth: '600px', margin: '0 auto 30px' }}>
              {get('triggers_outro', 'Burada seni bekleyen eğitimler, atölyeler, meditasyonlar ve günlük farkındalık çalışmalarıyla hayatına yepyeni bir sayfa açabilirsin.')}
            </p>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/store" className="btn-primary">
                <span>Eğitimlere Katıl</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

        </div>
      </section>
      )}

      {}
      {showSection('courses') && (
      <section style={{ padding: '120px 0', borderBottom: '1px solid var(--glass-border)' }}>
        <div className="container">

          <div style={{ textAlign: 'center', marginBottom: '80px' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '14px' }}>
              {get('courses_eyebrow', 'Dönüşüm Rehberleri')}
            </span>
            <h2 style={{ fontSize: '2.8rem', fontWeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <BookOpen size={30} style={{ color: 'var(--accent-rose)' }} />
              <span>{get('courses_title', 'Eğitimlerim')}</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '650px', margin: '14px auto 0', fontSize: '0.95rem', lineHeight: 1.6 }}>
              {get('courses_description', 'Kendi dönüşüm yolculuğumda edindiğim deneyimleri ve uzmanlıklarımı, şimdi seninle paylaşmak için eğitimler hazırladım.')}
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '100px' }}>
            
            {}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }} className="course-editorial-row">
              <div>
                <img
                  src="https://images.unsplash.com/photo-1552581234-26160f608093?w=800&h=600&fit=crop"
                  alt="NLP & Mindfulness"
                  style={{ width: '100%', borderRadius: '4px', filter: 'grayscale(15%)', border: '1px solid var(--glass-border)' }}
                />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>6 Haftalık Program</span>
                <h3 style={{ fontSize: '2rem', marginTop: '8px', marginBottom: '14px', fontWeight: 400 }}>NLP & Mindfulness Eğitimi</h3>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--accent-rose)', fontWeight: 400, fontSize: '1.2rem', marginBottom: '20px' }}>
                  "Zihinsel Özgürlük: NLP & Mindfulness ile Hayatını Yeniden Yaz!"
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Bu eğitimde, hem NLP teknikleriyle zihnini yeniden programlamayı hem de Mindfulness ile anda kalmayı öğreneceksiniz. Günlük hayatında uygulayabileceğin pratikler sayesinde zihinsel netlik, duygusal denge ve güçlü bir farkındalık kazanacaksın.
                </p>

                <div style={{ marginBottom: '24px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: '#fff' }}>📅 Eğitim İçeriği:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <div><strong>Hafta 1:</strong> NLP & Mindfulness’a Giriş</div>
                    <div><strong>Hafta 2:</strong> Temsil Sistemleri & Algılar</div>
                    <div><strong>Hafta 3:</strong> Kişilik Analizi & Kendini Tanıma</div>
                    <div><strong>Hafta 4:</strong> Duygu Yönetimi (Test)</div>
                    <div><strong>Hafta 5:</strong> İnançlar & Davranış Değiştirme</div>
                    <div><strong>Hafta 6:</strong> Güçlü Bir Zihin Geliştirme</div>
                  </div>
                </div>

                <div style={{ marginBottom: '30px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: 'var(--accent-gold)' }}>🎁 Sana Sunacaklarım:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div>• Zoom canlı dersler (kayıtlı)</div>
                    <div>• PDF çalışma dosyaları</div>
                    <div>• Meditasyon & ses kayıtları</div>
                    <div>• Telegram/WhatsApp destek</div>
                    <div>• Katılım belgesi</div>
                  </div>
                </div>

                <Link to="/store" className="btn-primary">Kursa Katıl</Link>
              </div>
            </div>

            {}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }} className="course-editorial-row">
              <div className="course-editorial-info-col course-col-right">
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>4 Haftalık Program</span>
                <h3 style={{ fontSize: '2rem', marginTop: '8px', marginBottom: '14px', fontWeight: 400 }}>Bilinçaltı İnanç Kalıpları & Frekanslar</h3>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--accent-rose)', fontWeight: 400, fontSize: '1.2rem', marginBottom: '20px' }}>
                  "Eski inançlarından kurtul, hayatını dönüştür ve frekansını yükselt!"
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Bilinçaltında kayıtlı olan kalıplar, çoğu zaman fark etmeden hayatımızı yönetir. Bu eğitim, o sınırlayıcı inançları fark edip dönüştürmeni ve yüksek frekanslı düşüncelerle zihnini yeniden programlamayı sağlar.
                </p>

                <div style={{ marginBottom: '24px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: '#fff' }}>📅 Eğitim İçeriği:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <div><strong>Hafta 1:</strong> Bilinçaltı ve Frekanslar</div>
                    <div><strong>Hafta 2:</strong> Kısıtlayıcı İnanç Keşfi</div>
                    <div><strong>Hafta 3:</strong> İnançları Dönüştürme Yolları</div>
                    <div><strong>Hafta 4:</strong> Yeni İnançları Yerleştirmek</div>
                  </div>
                </div>

                <div style={{ marginBottom: '30px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: 'var(--accent-gold)' }}>🎁 Sana Sunacaklarım:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div>• Zoom canlı dersler (kayıtlı)</div>
                    <div>• PDF çalışma dosyaları</div>
                    <div>• Frekans yükselten pratikler</div>
                    <div>• "Bilinçaltı Meditasyonu" hediye</div>
                    <div>• Telegram destek grubu</div>
                  </div>
                </div>

                <Link to="/store" className="btn-primary">Kursa Katıl</Link>
              </div>
              <div style={{ order: window.innerWidth > 768 ? 1 : 2 }}>
                <img
                  src="https://images.unsplash.com/photo-1506097425191-7ad538b29cef?w=800&h=600&fit=crop"
                  alt="Subconscious Transformation"
                  style={{ width: '100%', borderRadius: '4px', filter: 'grayscale(15%)', border: '1px solid var(--glass-border)' }}
                />
              </div>
            </div>

            {}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }} className="course-editorial-row">
              <div>
                <img
                  src="https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=800&h=600&fit=crop"
                  alt="Mind Diet Program"
                  style={{ width: '100%', borderRadius: '4px', filter: 'grayscale(15%)', border: '1px solid var(--glass-border)' }}
                />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-gold)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>4 Haftalık Program</span>
                <h3 style={{ fontSize: '2rem', marginTop: '8px', marginBottom: '14px', fontWeight: 400 }}>“Zihnini Diyete Sok” Programı</h3>
                <h4 style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--accent-rose)', fontWeight: 400, fontSize: '1.2rem', marginBottom: '20px' }}>
                  "Bu yaz sadece bedenini değil, zihnini de hafiflet!"
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>
                  Zihinsel yükler, olumsuz inançlar ve duygusal açlık; tıpkı fazlalık kilolar gibi seni ağırlaştırır. Bu program, zihnini hafifletip daha özgür, daha huzurlu ve daha dengeli bir yaşam için seni destekleyecek.
                </p>

                <div style={{ marginBottom: '24px' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: '#fff' }}>📅 Eğitim İçeriği:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    <div><strong>Hafta 1:</strong> Zihinsel Yükleri Fark Etme</div>
                    <div><strong>Hafta 2:</strong> Duygusal Açlığı Tanıma</div>
                    <div><strong>Hafta 3:</strong> İç Eleştirmeni Dönüştürme</div>
                    <div><strong>Hafta 4:</strong> Meditasyon & Yazı Çalışmaları</div>
                  </div>
                </div>

                <div style={{ marginBottom: '30px', padding: '16px', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--glass-border)' }}>
                  <span style={{ fontSize: '0.82rem', fontWeight: 600, display: 'block', marginBottom: '10px', color: 'var(--accent-gold)' }}>🎁 Sana Sunacaklarım:</span>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    <div>• Zoom canlı dersler (2 saat)</div>
                    <div>• Meditasyonlar & yazı çalışmaları</div>
                    <div>• PDF içerikler & ses kayıtları</div>
                    <div>• Telegram destek grubu</div>
                  </div>
                </div>

                <Link to="/store" className="btn-primary">Programa Katıl</Link>
              </div>
            </div>

          </div>

        </div>
      </section>
      )}

      {}
      {showSection('ebooks') && (
      <section style={{ padding: '100px 0', borderBottom: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.1)' }}>
        <div className="container">

          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span style={{ fontFamily: 'var(--font-sans)', fontSize: '0.8rem', fontWeight: 500, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--accent-gold)', display: 'block', marginBottom: '12px' }}>
              {get('ebooks_eyebrow', 'Dijital Rehberler')}
            </span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
              <BookOpen size={28} style={{ color: 'var(--accent-gold)' }} />
              <span>{get('ebooks_title', 'E-Kitaplarım')}</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '12px auto 0', fontSize: '0.9rem' }}>
              {get('ebooks_description', 'Kendi dönüşüm yolculuğunda sana eşlik edecek, pratik bilgiler ve uygulamalarla dolu dijital rehberler hazırladım.')}
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
            {[
              { title: "Duygusal Zekası Güçlü Çocuklar Yetiştirmek İçin 5 Adım", desc: "Çocuğunun duygularını anlamasına, yönetmesine ve sağlıklı ilişkiler kurmasına destek olacak bu rehber; anne-babalar için uygulanabilir, net ve kolay adımlar içerir." },
              { title: "Çocuklarda NLP ve Mindfulness ile Özgüven Gelişimi", desc: "Ebeveynler ve öğretmenler için hazırlanmış bu kitap, çocukların özgüvenini artırmaya, dikkatini geliştirmeye ve daha huzurlu bir içsel dünya kurmasına yardımcı olur." },
              { title: "Çakra Dengeleme (E-Kitap + Ses Kayıtları)", desc: "Enerjini yükseltmek, çakralarını dengelemek ve zihinsel-beden dengesini sağlamak için hazırlanmış özel rehber. PDF rehber ile birlikte meditasyon ses kayıtları içerir." }
            ].map((book, i) => (
              <div
                key={i}
                className="glass-panel"
                style={{ padding: '30px', borderRadius: '4px', background: 'var(--bg-secondary)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ width: '36px', height: '48px', background: 'rgba(207, 168, 100, 0.15)', borderLeft: '3px solid var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-gold)', marginBottom: '20px' }}>
                    <BookOpen size={16} />
                  </div>
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '12px', fontWeight: 400, lineHeight: 1.3 }}>{book.title}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '24px' }}>{book.desc}</p>
                </div>
                
                <Link to="/store" className="btn-secondary" style={{ padding: '10px', width: '100%', fontSize: '0.78rem', textAlign: 'center' }}>
                  Rehberi İncele
                </Link>
              </div>
            ))}
          </div>

        </div>
      </section>
      )}

      {}
      {showSection('audio') && (
      <section style={{ padding: '100px 0', background: 'var(--bg-primary)' }}>
        <div className="container audio-section-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '60px', alignItems: 'start' }}>

          <div>
            <span style={{ color: 'var(--accent-rose)', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
              {get('audio_eyebrow', 'Sesli Rehber Serisi')}
            </span>
            <h2 style={{ fontSize: '2.5rem', marginBottom: '24px', fontWeight: 400, display: 'flex', alignItems: 'center', gap: '12px' }} className="gradient-text">
              <Volume2 size={28} style={{ color: 'var(--accent-rose)', flexShrink: 0 }} />
              <span>{get('audio_title', 'Affet ve Özgürleş Serisi')}</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.7', marginBottom: '20px' }}>
              {get('audio_description', 'Geçmişte yaşadığın kırgınlıklar, affedemediklerin ve taşıdığın duygusal yükler, hayatında fark etmeden ağır bir zincire dönüşebilir.')}
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '30px' }}>
              Her kayıt farklı bir temayı işler ve seni adım adım duygusal şifaya taşır. Dilediğin an kulaklığını takıp dinleyebilir, kalbini affetmenin huzuruyla özgürleştirebilirsin.
            </p>
            <Link to="/store" className="btn-primary">Seriyi Satın Al</Link>
          </div>

          {}
          <div
            className="glass-panel"
            style={{
              padding: '30px',
              borderRadius: '12px',
              background: 'rgba(23, 21, 26, 0.65)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '20px', marginBottom: '20px' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--accent-rose), var(--accent-gold))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  boxShadow: '0 4px 15px rgba(207, 168, 100, 0.3)'
                }}
              >
                <Volume2 size={24} />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600 }}>Affet ve Özgürleş Meditasyonları</h4>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)' }}>
                  {activeTrack !== null ? `Çalınıyor: Bölüm ${activeTrack + 1}` : 'Oynatmak için seçin'}
                </span>
              </div>
            </div>

            {}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {displayAudioTracks.map((track, idx) => {
                const isCurrent = activeTrack === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => toggleTrack(idx)}
                    style={{
                      padding: '12px 16px',
                      borderRadius: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: isCurrent ? 'rgba(207, 168, 100, 0.08)' : 'rgba(255,255,255,0.02)',
                      border: isCurrent ? '1px solid rgba(207, 168, 100, 0.2)' : '1px solid transparent',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (!isCurrent) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isCurrent) e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <button
                        style={{
                          background: 'none',
                          border: 'none',
                          color: isCurrent ? 'var(--accent-gold)' : 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center'
                        }}
                      >
                        {isCurrent && isPlaying ? (
                          <Pause size={16} fill="var(--accent-gold)" />
                        ) : (
                          <Play size={16} fill={isCurrent ? "var(--accent-gold)" : "none"} />
                        )}
                      </button>
                      
                      <span
                        style={{
                          fontSize: '0.88rem',
                          color: isCurrent ? 'var(--accent-gold)' : '#fff',
                          fontWeight: isCurrent ? 600 : 400
                        }}
                      >
                        {track.title}
                      </span>
                    </div>

                    {isCurrent && isPlaying ? (
                      <div style={{ display: 'flex', gap: '3px', alignItems: 'flex-end', height: '12px' }}>
                        {[0.6, 0.9, 0.4, 0.7].map((height, i) => (
                          <motion.div
                            key={i}
                            animate={{ height: ['4px', '14px', '4px'] }}
                            transition={{ repeat: Infinity, duration: height + 0.5, delay: i * 0.1 }}
                            style={{ width: '2px', background: 'var(--accent-gold)' }}
                          />
                        ))}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{track.duration_label}</span>
                    )}

                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </section>
      )}

      {}
      {showSection('quote') && (
      <section
        style={{
          padding: '100px 0',
          borderTop: '1px solid var(--glass-border)',
          background: 'linear-gradient(rgba(11, 9, 13, 0.95), var(--bg-primary))',
          textAlign: 'center'
        }}
      >
        <div className="container" style={{ maxWidth: '700px' }}>
          <p style={{ fontFamily: 'var(--font-serif)', fontSize: '1.45rem', fontStyle: 'italic', lineHeight: 1.6, color: '#fff', marginBottom: '32px' }}>
            "{get('quote_text', 'Sen hangi eğitimle başlamak istersen, kapılarım sana açık. Her eğitimde sana eşlik etmek, dönüşüm yolculuğunda yanında olmak için buradayım.')}"
          </p>
          <Link to="/store" className="btn-primary">
            <span>{get('quote_cta_text', 'Yolculuğa Başla')}</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
      )}

      {}
      <AnimatePresence>
        {activeCertIndex !== null && displayCertificates[activeCertIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveCertIndex(null)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(10, 8, 12, 0.96)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 9999,
              padding: '20px'
            }}
          >
            {}
            <div
              style={{
                width: '100%',
                maxWidth: '900px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                zIndex: 10001
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  Sertifika {activeCertIndex + 1} / {displayCertificates.length}
                </span>
                <h4 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 500, color: '#fff' }}>
                  {displayCertificates[activeCertIndex].title}
                </h4>
              </div>
              
              <div style={{ display: 'flex', gap: '12px' }}>
                <a
                  href={displayCertificates[activeCertIndex].image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                  style={{ padding: '8px 16px', fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '6px', borderRadius: '2px', border: '1px solid rgba(255,255,255,0.1)' }}
                  title="Tam boyutta gör"
                >
                  <Eye size={14} />
                  <span>Tam Boyut</span>
                </a>
                <button
                  onClick={() => setActiveCertIndex(null)}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '2px',
                    color: '#fff',
                    cursor: 'pointer',
                    width: '38px',
                    height: '38px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.borderColor = 'var(--accent-gold)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                  }}
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                maxWidth: '900px',
                position: 'relative'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {}
              <button
                onClick={handlePrevCert}
                style={{
                  position: 'absolute',
                  left: '-70px',
                  background: 'rgba(23, 21, 26, 0.65)',
                  border: '1px solid var(--glass-border)',
                  color: '#fff',
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'var(--transition-fast)',
                  zIndex: 10002
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-gold)';
                  e.currentTarget.style.background = 'rgba(23, 21, 26, 0.9)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                  e.currentTarget.style.background = 'rgba(23, 21, 26, 0.65)';
                }}
                className="lightbox-nav-btn lightbox-nav-left"
              >
                <ChevronLeft size={24} />
              </button>

              {}
              <motion.div
                key={activeCertIndex}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="glass-panel"
                style={{
                  maxWidth: '900px',
                  width: '100%',
                  background: 'rgba(23, 21, 26, 0.8)',
                  border: '1px solid var(--accent-gold)',
                  borderRadius: '4px',
                  padding: '16px',
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.8)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
              >
                <img
                  src={displayCertificates[activeCertIndex].image_url}
                  alt={displayCertificates[activeCertIndex].title}
                  style={{
                    maxWidth: '100%',
                    maxHeight: '70vh',
                    objectFit: 'contain',
                    boxShadow: '0 4px 30px rgba(0,0,0,0.6)',
                    borderRadius: '2px',
                    border: '1px solid rgba(255,255,255,0.05)'
                  }}
                />
              </motion.div>

              {}
              <button
                onClick={handleNextCert}
                style={{
                  position: 'absolute',
                  right: '-70px',
                  background: 'rgba(23, 21, 26, 0.65)',
                  border: '1px solid var(--glass-border)',
                  color: '#fff',
                  width: '48px',
                  height: '48px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'var(--transition-fast)',
                  zIndex: 10002
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-gold)';
                  e.currentTarget.style.background = 'rgba(23, 21, 26, 0.9)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--glass-border)';
                  e.currentTarget.style.background = 'rgba(23, 21, 26, 0.65)';
                }}
                className="lightbox-nav-btn lightbox-nav-right"
              >
                <ChevronRight size={24} />
              </button>
            </div>

            {}
            <div
              style={{
                marginTop: '20px',
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: '0.85rem'
              }}
            >
              <span>Veren Kurum: <strong>{displayCertificates[activeCertIndex]?.institute}</strong></span>
              <span style={{ margin: '0 10px', opacity: 0.3 }}>|</span>
              <span style={{ fontStyle: 'italic' }}>Gezinmek için klavyenizdeki sol/sağ ok tuşlarını kullanabilirsiniz.</span>
            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
