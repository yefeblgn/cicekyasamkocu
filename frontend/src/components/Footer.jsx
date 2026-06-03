import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Instagram, Youtube, Facebook, Heart } from 'lucide-react';
import { useSiteContent } from '../services/siteContent';
import logoImg from '../assets/logo.png';

export const Footer = () => {
  const { get, getImage } = useSiteContent();
  const siteName = get('site_name', 'Çiçek Yaşam Koçu');
  const dynamicLogo = getImage('site_logo', '') || logoImg;
  const description = get('footer_description', 'Bilinçaltı programlama, ilişki koçluğu ve hedefe yönelik zihniyet teknikleri ile hayatınızın kontrolünü elinize alın.');
  const email = get('contact_email', 'info@cicekyasamkocu.com');
  const phone = get('contact_phone', '+90 532 171 2829');
  const address = get('contact_address', 'İzmir, Türkiye');
  const instagram = get('social_instagram', '');
  const youtube = get('social_youtube', '');
  const facebook = get('social_facebook', '');
  const copyright = get('footer_copyright', 'Tüm Hakları Saklıdır.');
  const credit = get('footer_credit', 'BLGN Studios tarafından hazırlanmıştır');

  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-secondary)',
        borderTop: '1px solid rgba(224, 90, 143, 0.1)',
        padding: '60px 0 30px',
        marginTop: '100px'
      }}
    >
      <div className="container footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px', marginBottom: '40px' }}>
        
        {}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
            <img
              src={dynamicLogo}
              alt={`${siteName} Logo`}
              onError={(e) => { e.target.onerror = null; e.target.src = logoImg; }}
              style={{ width: '32px', height: '32px', objectFit: 'contain' }}
            />
            <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.25rem', color: '#fff' }}>
              {siteName}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', marginBottom: '20px' }}>
            {description}
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            {instagram && (
              <a href={instagram} target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--accent-rose)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>
                <Instagram size={20} />
              </a>
            )}
            {youtube && (
              <a href={youtube} target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--accent-rose)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>
                <Youtube size={20} />
              </a>
            )}
            {facebook && (
              <a href={facebook} target="_blank" rel="noreferrer" style={{ color: 'var(--text-muted)', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = 'var(--accent-rose)'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>
                <Facebook size={20} />
              </a>
            )}
          </div>
        </div>

        {}
        <div>
          <h4 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', marginBottom: '20px', color: '#fff' }}>Hızlı Menü</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem' }}>
            <li>
              <Link to="/" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>Anasayfa</Link>
            </li>
            <li>
              <Link to="/store" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>Eğitim Mağazası</Link>
            </li>
            <li>
              <Link to="/about" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>Hakkımda</Link>
            </li>
            <li>
              <Link to="/contact" style={{ color: 'var(--text-muted)', textDecoration: 'none', transition: 'color 0.2s' }} onMouseEnter={(e) => e.target.style.color = '#fff'} onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}>İletişim</Link>
            </li>
          </ul>
        </div>

        {}
        <div>
          <h4 style={{ fontFamily: 'Outfit', fontWeight: 600, fontSize: '1rem', marginBottom: '20px', color: '#fff' }}>İletişim Bilgileri</h4>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Mail size={16} style={{ color: 'var(--accent-rose)' }} />
              <span>{email}</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Phone size={16} style={{ color: 'var(--accent-rose)' }} />
              <span>{phone}</span>
            </li>
            <li style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <MapPin size={16} style={{ color: 'var(--accent-rose)' }} />
              <span>{address}</span>
            </li>
          </ul>
        </div>

      </div>

      {}
      <div
        style={{
          borderTop: '1px solid rgba(255,255,255,0.05)',
          paddingTop: '24px',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '4px'
        }}
      >
        <span>&copy; {new Date().getFullYear()} {siteName}. {copyright}</span>
        <span style={{ margin: '0 6px' }}>|</span>
        <a
          href="https://github.com/yefeblgn"
          target="_blank"
          rel="noreferrer"
          style={{ color: 'var(--accent-rose)', textDecoration: 'none', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          onMouseEnter={(e) => e.target.style.color = '#fff'}
          onMouseLeave={(e) => e.target.style.color = 'var(--accent-rose)'}
        >
          <span>{credit}</span>
        </a>
      </div>
    </footer>
  );
};
