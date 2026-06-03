import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Chatbot } from './components/Chatbot';
import { ToastContainer } from './components/ToastContainer';
import { toast } from './services/toast';
import { Home } from './pages/Home';
import { Store } from './pages/Store';
import { ProductDetail } from './pages/ProductDetail';
import { Library } from './pages/Library';
import { Cart } from './pages/Cart';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { AdminPanel } from './pages/AdminPanel';
import { api, getImageUrl } from './services/api';
import { SiteContentProvider, useSiteContent } from './services/siteContent';
import { Mail, Phone, MapPin, Send, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import eminecicekImg from './assets/eminecicek.jpg';

export default function App() {
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [authLoading, setAuthLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    
    const routeTitles = {
      '/': 'Ana Sayfa',
      '/store': 'Eğitim Mağazası',
      '/cart': 'Sepetim',
      '/auth': 'Giriş Yap / Üye Ol',
      '/dashboard': 'Üye Paneli',
      '/admin': 'Yönetici Paneli',
      '/about': 'Hakkımda',
      '/contact': 'İletişim'
    };
    
    let subTitle = routeTitles[location.pathname];
    if (!subTitle) {
      if (location.pathname.startsWith('/store/')) {
        subTitle = 'Eğitim Detayı';
      } else if (location.pathname.startsWith('/my-library/')) {
        subTitle = 'Eğitim Kütüphanem';
      } else {
        subTitle = 'Dönüşüm Yolculuğu';
      }
    }
    document.title = `Çiçek Yaşam Koçu - ${subTitle}`;
  }, [location.pathname]);

  useEffect(() => {
    window.alert = (msg) => {
      if (!msg) return;
      const lower = String(msg).toLowerCase();
      if (
        lower.includes('hata') ||
        lower.includes('error') ||
        lower.includes('başarısız') ||
        lower.includes('zorunludur') ||
        lower.includes('geçersiz') ||
        lower.includes('engellendi')
      ) {
        toast.error(msg);
      } else if (
        lower.includes('başarıyla') ||
        lower.includes('yüklendi') ||
        lower.includes('eklendi') ||
        lower.includes('güncellendi') ||
        lower.includes('silindi') ||
        lower.includes('tamamlandı') ||
        lower.includes('oluşturuldu') ||
        lower.includes('alındı')
      ) {
        toast.success(msg);
      } else {
        toast.info(msg);
      }
    };

    const initAuth = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profile = await api.getMe();
          setUser(profile);
          syncCounters(profile);
        } catch (e) {
          console.error("Token verification failed: ", e);
          api.logout();
          setUser(null);
        }
      }
      setAuthLoading(false);
    };

    initAuth();
  }, []);

  const syncCounters = async (currentUser) => {
    if (!currentUser) return;
    try {
      const cart = await api.getCart();
      setCartCount(cart.length);

      const wishlist = await api.getWishlist();
      setWishlistCount(wishlist.length);
    } catch (e) {
      console.error(e);
    }
  };

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser);
    syncCounters(loggedInUser);
  };

  const handleLogout = () => {
    api.logout();
    setUser(null);
    setCartCount(0);
    setWishlistCount(0);
  };

  const handleCartUpdate = () => {
    if (user) {
      api.getCart().then(items => setCartCount(items.length)).catch(console.error);
    }
  };

  const handleWishlistUpdate = () => {
    if (user) {
      api.getWishlist().then(items => setWishlistCount(items.length)).catch(console.error);
    }
  };

  if (authLoading) {
    return (
      <div style={{ background: '#0b090d', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: 'sans-serif' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid rgba(224,90,143,0.2)', borderTopColor: 'var(--accent-rose)', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
          <p style={{ fontSize: '0.9rem', color: '#a69cb0' }}>Çiçek Yaşam Koçu yükleniyor...</p>
        </div>
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          :root { --accent-rose: #e05a8f; }
        `}</style>
      </div>
    );
  }

  return (
    <SiteContentProvider>
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#0b090d', color: '#f5f0f8' }}>
        <ToastContainer />

        {}
        <Navbar
          cartCount={cartCount}
          wishlistCount={wishlistCount}
          user={user}
          onLogout={handleLogout}
        />

        {}
        <ChatbotIfEnabled />

        <main style={{ flex: 1 }}>
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<PageTransition><Home /></PageTransition>} />
              <Route path="/store" element={<PageTransition><Store /></PageTransition>} />
              <Route path="/store/:slug" element={<PageTransition><ProductDetail onAddToCart={handleCartUpdate} user={user} /></PageTransition>} />
              
              {}
              <Route path="/my-library/:slug" element={<PageTransition><Library user={user} /></PageTransition>} />
              
              <Route path="/cart" element={
                <PageTransition>
                  <Cart
                    cartCount={cartCount}
                    onCartUpdate={handleCartUpdate}
                    user={user}
                  />
                </PageTransition>
              } />
              
              <Route path="/auth" element={
                user ? <Navigate to="/dashboard" replace /> : <PageTransition><Auth onLoginSuccess={handleLoginSuccess} /></PageTransition>
              } />
              
              <Route path="/dashboard" element={
                user ? (
                  <PageTransition>
                    <Dashboard
                      user={user}
                      onUserUpdate={setUser}
                      onWishlistUpdate={handleWishlistUpdate}
                    />
                  </PageTransition>
                ) : <Navigate to="/auth" replace />
              } />
              
              <Route path="/admin" element={
                user?.role === 'admin' ? <PageTransition><AdminPanel user={user} /></PageTransition> : <Navigate to="/" replace />
              } />

              {}
              <Route path="/about" element={<PageTransition><AboutPage /></PageTransition>} />
              <Route path="/contact" element={<PageTransition><ContactPage /></PageTransition>} />
              
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </main>

        {}
        <Footer />

      </div>
    </SiteContentProvider>
  );
}

function ChatbotIfEnabled() {
  const { isEnabled, loading } = useSiteContent();
  if (loading) return null;
  if (!isEnabled('feature_chatbot', true)) return null;
  return <Chatbot />;
}

function AboutPage() {
  const { get, getImage, getList } = useSiteContent();
  const principles = getList('about_principles', [
    'Bilimsel zihin programlama teknikleri ve NLP uygulamaları',
    'Empati odaklı, yargısız ve güvenli dinleme alanı',
    'Pratik, günlük hayata entegre edilebilir egzersiz şablonları'
  ]);
  const aboutImg = getImage('about_main_image', '') || eminecicekImg;

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 50px)', minHeight: '80vh' }}>
      <div className="container" style={{ maxWidth: '800px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '24px' }} className="gradient-text">
          {get('about_title', 'Hakkımda')}
        </h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '40px', alignItems: 'center', marginBottom: '40px' }}>
          <img
            src={aboutImg}
            alt="Emine Çiçek"
            style={{ width: '100%', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', objectFit: 'cover' }}
          />
          <div>
            <h3 style={{ fontSize: '1.4rem', marginBottom: '14px', color: 'var(--accent-rose)' }}>
              {get('about_subtitle', 'Ben Emine Çiçek - Sertifikalı Yaşam Koçu')}
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6' }}>
              {get('about_intro', '15 yılı aşkın süredir insanların zihinsel dönüşüm yolculuklarına eşlik ediyorum.')}
            </p>
          </div>
        </div>
        <div style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: '1.7', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div dangerouslySetInnerHTML={{ __html: get('about_body', '') }} />
          <h4 style={{ fontSize: '1.1rem', marginTop: '20px', color: 'var(--accent-gold)' }}>
            {get('about_principles_title', 'Temel İlke ve Yaklaşımlarım:')}
          </h4>
          <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {principles.map((p, idx) => (<li key={idx}>{p}</li>))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setName('');
    setEmail('');
    setMsg('');
    setTimeout(() => setSent(false), 5000);
  };

  const { get } = useSiteContent();

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 50px)', minHeight: '80vh' }}>
      <div className="container contact-split-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '50px', alignItems: 'start' }}>

        {}
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '14px' }} className="gradient-text">İletişime Geçin</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '40px' }}>
            {get('contact_intro', 'Eğitim programlarımız, kurumsal koçluk talepleriniz veya iş birliği fırsatları hakkında sorularınız için bizimle her zaman iletişime geçebilirsiniz.')}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(224,90,143,0.1)', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Mail size={18} />
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>E-posta Adresimiz</span>
                <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{get('contact_email', 'info@cicekyasamkocu.com')}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(224,90,143,0.1)', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Phone size={18} />
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Telefon Numarası</span>
                <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{get('contact_phone', '+90 532 171 2829')}</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(224,90,143,0.1)', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MapPin size={18} />
              </div>
              <div>
                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' }}>Merkez Ofis</span>
                <span style={{ fontSize: '0.92rem', fontWeight: 600 }}>{get('contact_address', 'İzmir, Türkiye')}</span>
              </div>
            </div>
          </div>
        </div>

        {}
        <div className="glass-panel" style={{ padding: '35px', borderRadius: '24px', background: 'rgba(19, 15, 23, 0.6)' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <MessageSquare size={20} style={{ color: 'var(--accent-rose)' }} />
            <span>{get('contact_form_title', 'Mesaj Gönderin')}</span>
          </h3>

          {sent && (
            <div style={{ background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>
              Mesajınız başarıyla iletildi! En kısa sürede dönüş sağlayacağız.
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Adınız Soyadınız</label>
              <input
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn: Ahmet Yılmaz"
                required
              />
            </div>
            
            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>E-posta Adresiniz</label>
              <input
                type="email"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Örn: name@example.com"
                required
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Mesajınız</label>
              <textarea
                className="form-input"
                rows="4"
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
                placeholder="Sorunuzu buraya detaylıca yazın..."
                style={{ height: '100px', resize: 'none' }}
                required
              />
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '12px', display: 'flex', justifycenter: 'center', gap: '8px', justifyContent: 'center' }}>
              <Send size={16} />
              <span>Gönder</span>
            </button>
          </form>

        </div>

      </div>
    </div>
  );
}

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ width: '100%' }}
    >
      {children}
    </motion.div>
  );
}
