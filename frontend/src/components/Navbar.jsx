import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingBag, Heart, Bell, User, LogOut, Shield, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../services/api';
import { useSiteContent } from '../services/siteContent';
import logoImg from '../assets/logo.png';

export const Navbar = ({ cartCount, wishlistCount, user, onLogout }) => {
  const navigate = useNavigate();
  const { get, getImage, isEnabled } = useSiteContent();
  const siteName = get('site_name', 'Çiçek Yaşam Koçu');
  const dynamicLogo = getImage('site_logo', '') || logoImg;
  const showNotif = isEnabled('feature_notifications', true);
  const showWishlist = isEnabled('feature_wishlist', true);
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const timer = setInterval(fetchNotifications, 45000);
      return () => clearInterval(timer);
    }
  }, [user]);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.notification_id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--header-height)',
        display: 'flex',
        alignItems: 'center',
        zIndex: 900,
        transition: 'var(--transition-smooth)',
        backgroundColor: scrolled ? 'rgba(11, 9, 13, 0.85)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(224, 90, 143, 0.12)' : '1px solid transparent',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            textDecoration: 'none'
          }}
        >
          <img
            src={dynamicLogo}
            alt={`${siteName} Logo`}
            onError={(e) => { e.target.onerror = null; e.target.src = logoImg; }}
            style={{
              width: '40px',
              height: '40px',
              objectFit: 'contain'
            }}
          />
          <span
            className="gradient-text brand-text-desktop"
            style={{
              fontFamily: 'Outfit',
              fontWeight: 800,
              fontSize: '1.4rem',
              letterSpacing: '-0.03em'
            }}
          >
            {siteName}
          </span>
        </Link>

        {}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '32px',
          }}
          className="nav-links-desktop"
        >
          {['/', '/store', '/about', '/contact'].map((path) => {
            const label = path === '/' ? 'Anasayfa' : path === '/store' ? 'Eğitimler' : path === '/about' ? 'Hakkımda' : 'İletişim';
            return (
              <Link
                key={path}
                to={path}
                style={{
                  textDecoration: 'none',
                  color: 'var(--text-main)',
                  fontWeight: 500,
                  fontSize: '0.92rem',
                  transition: 'color 0.2s',
                  position: 'relative'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-main)'}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {}
          {user && showWishlist && (
            <Link
              to="/dashboard?tab=wishlist"
              style={{ color: '#fff', position: 'relative', display: 'flex', alignItems: 'center' }}
              title="Favorilerim"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: '-6px',
                    right: '-8px',
                    background: 'var(--accent-rose)',
                    color: '#fff',
                    borderRadius: '50%',
                    width: '16px',
                    height: '16px',
                    fontSize: '0.65rem',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          {}
          <Link
            to="/cart"
            style={{ color: '#fff', position: 'relative', display: 'flex', alignItems: 'center' }}
            title="Sepetim"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && (
              <span
                style={{
                  position: 'absolute',
                  top: '-6px',
                  right: '-8px',
                  background: 'var(--accent-gold)',
                  color: '#000',
                  borderRadius: '50%',
                  width: '16px',
                  height: '16px',
                  fontSize: '0.65rem',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {cartCount}
              </span>
            )}
          </Link>

          {}
          {user && showNotif && (
            <div
              style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
              onMouseEnter={() => { setNotificationsOpen(true); setUserDropdownOpen(false); }}
              onMouseLeave={() => setNotificationsOpen(false)}
            >
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-6px',
                      right: '-8px',
                      background: 'var(--accent-rose)',
                      borderRadius: '50%',
                      width: '16px',
                      height: '16px',
                      fontSize: '0.65rem',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                  <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                    style={{
                      position: 'absolute',
                      top: '40px',
                      right: '-40px',
                      width: '320px',
                      maxHeight: '380px',
                      overflowY: 'auto',
                      borderRadius: '14px',
                      padding: '12px 0',
                      zIndex: 100,
                      transformOrigin: 'top right'
                    }}
                  >
                    <div style={{ padding: '0 16px 8px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Bildirimler</span>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAllRead} style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', fontSize: '0.78rem', cursor: 'pointer' }}>
                          Tümünü Oku
                        </button>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <div style={{ padding: '24px', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        Bildirim bulunmuyor.
                      </div>
                    ) : (
                      notifications.map(n => (
                        <div
                          key={n.notification_id}
                          style={{
                            padding: '12px 16px',
                            borderBottom: '1px solid rgba(255,255,255,0.03)',
                            backgroundColor: n.is_read ? 'transparent' : 'rgba(224, 90, 143, 0.04)',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px'
                          }}
                          onClick={() => { setNotificationsOpen(false); navigate(n.action_url || '/dashboard'); }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
                            <span style={{ fontSize: '0.85rem', fontWeight: n.is_read ? '500' : 'bold' }}>{n.title}</span>
                            {!n.is_read && (
                              <button
                                onClick={(e) => handleMarkRead(n.notification_id, e)}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '0.75rem', cursor: 'pointer' }}
                                onMouseEnter={(e) => e.target.style.color = '#fff'}
                                onMouseLeave={(e) => e.target.style.color = 'var(--text-muted)'}
                              >
                                Okundu
                              </button>
                            )}
                          </div>
                          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>{n.message}</p>
                        </div>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {}
          {user ? (
            <div
              style={{ position: 'relative', display: 'flex', alignItems: 'center' }}
              onMouseEnter={() => { setUserDropdownOpen(true); setNotificationsOpen(false); }}
              onMouseLeave={() => setUserDropdownOpen(false)}
            >
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'none',
                  border: 'none',
                  color: '#fff',
                  cursor: 'pointer'
                }}
              >
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="Profile" style={{ width: '28px', height: '28px', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <User size={16} />
                  </div>
                )}
              </button>

              <AnimatePresence>
                {userDropdownOpen && (
                  <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ type: 'spring', damping: 15, stiffness: 200 }}
                    style={{
                      position: 'absolute',
                      top: '40px',
                      right: 0,
                      width: '200px',
                      borderRadius: '12px',
                      padding: '8px 0',
                      zIndex: 100,
                      transformOrigin: 'top right'
                    }}
                  >
                    <div style={{ padding: '6px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <p style={{ fontSize: '0.85rem', fontWeight: 'bold', margin: 0 }}>{user.first_name} {user.last_name}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</p>
                    </div>
                    
                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', color: '#fff', textDecoration: 'none', fontSize: '0.85rem' }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                      >
                        <Shield size={16} style={{ color: 'var(--accent-rose)' }} />
                        <span>Yönetici Paneli</span>
                      </Link>
                    )}
                    
                    <Link
                      to="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', color: '#fff', textDecoration: 'none', fontSize: '0.85rem' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      <BookOpen size={16} />
                      <span>Eğitimlerim</span>
                    </Link>

                    <button
                      onClick={() => { setUserDropdownOpen(false); onLogout(); }}
                      style={{ width: '100%', border: 'none', background: 'none', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', color: 'var(--accent-rose)', textAlign: 'left', fontSize: '0.85rem', cursor: 'pointer' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                    >
                      <LogOut size={16} />
                      <span>Çıkış Yap</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/auth"
              className="btn-primary"
              style={{ padding: '8px 20px', fontSize: '0.85rem' }}
            >
              Giriş Yap
            </Link>
          )}

          {}
          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: 'none',
              border: 'none',
              width: '24px',
              height: '24px',
              position: 'relative',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 0,
              zIndex: 901
            }}
          >
            <div style={{
              width: '20px',
              height: '12px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              position: 'relative'
            }}>
              <span style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: '#fff',
                borderRadius: '2px',
                transition: 'transform 0.3s ease, top 0.3s ease',
                position: 'absolute',
                top: mobileMenuOpen ? '5px' : '0px',
                transform: mobileMenuOpen ? 'rotate(45deg)' : 'none',
              }} />
              <span style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: '#fff',
                borderRadius: '2px',
                transition: 'opacity 0.3s ease',
                position: 'absolute',
                top: '5px',
                opacity: mobileMenuOpen ? 0 : 1,
              }} />
              <span style={{
                display: 'block',
                width: '20px',
                height: '2px',
                backgroundColor: '#fff',
                borderRadius: '2px',
                transition: 'transform 0.3s ease, top 0.3s ease',
                position: 'absolute',
                top: mobileMenuOpen ? '5px' : '10px',
                transform: mobileMenuOpen ? 'rotate(-45deg)' : 'none',
              }} />
            </div>
          </button>

        </div>
      </div>

      {}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className="glass-panel mobile-drawer"
            initial={{ opacity: 0, height: 0, y: -10 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -10 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            style={{
              position: 'fixed',
              top: 'var(--header-height)',
              left: 0,
              right: 0,
              background: 'rgba(11, 9, 13, 0.98)',
              borderTop: '1px solid rgba(224, 90, 143, 0.12)',
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              zIndex: 899,
              overflow: 'hidden'
            }}
          >
            {['/', '/store', '/about', '/contact'].map((path) => {
              const label = path === '/' ? 'Anasayfa' : path === '/store' ? 'Eğitimler' : path === '/about' ? 'Hakkımda' : 'İletişim';
              return (
                <Link
                  key={path}
                  to={path}
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ textDecoration: 'none', color: '#fff', fontWeight: 600, fontSize: '1.1rem' }}
                >
                  {label}
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
