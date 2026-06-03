import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, ShoppingBag, Heart, Settings, User,
  Phone, Key, Calendar, ShieldCheck, Play, Trash2, HeartOff
} from 'lucide-react';
import { api, getImageUrl } from '../services/api';

export const Dashboard = ({ user, onUserUpdate, onWishlistUpdate }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get('tab') || 'courses';
  const [activeTab, setActiveTab] = useState(defaultTab);
  
  const [purchases, setPurchases] = useState([]);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const [firstName, setFirstName] = useState(user?.first_name || '');
  const [lastName, setLastName] = useState(user?.last_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [password, setPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [searchParams, user]);

  const loadDashboardData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const owned = await api.getMyPurchases();
      setPurchases(owned);

      const pastOrders = await api.getMyOrders();
      setOrders(pastOrders);

      const favs = await api.getWishlist();
      setWishlist(favs);
    } catch (err) {
      console.error("Dashboard load error: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    try {
      const updatePayload = {
        first_name: firstName,
        last_name: lastName,
        phone: phone || null
      };
      if (password) {
        updatePayload.password = password;
      }
      const updatedUser = await api.updateProfile(updatePayload);
      onUserUpdate(updatedUser);
      setProfileMsg('Profiliniz başarıyla güncellendi! 🌸');
      setPassword('');
    } catch (err) {
      setProfileError(err.message || 'Güncelleme başarısız.');
    }
  };

  const handleRemoveWishlist = async (productId) => {
    try {
      await api.toggleWishlist(productId);
      const favs = await api.getWishlist();
      setWishlist(favs);
      onWishlistUpdate();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '300px', borderRadius: '16px' }} />
      </div>
    );
  }

  const tabs = [
    { id: 'courses', label: 'Eğitimlerim', icon: <BookOpen size={16} /> },
    { id: 'orders', label: 'Siparişlerim', icon: <ShoppingBag size={16} /> },
    { id: 'wishlist', label: 'Favorilerim', icon: <Heart size={16} /> },
    { id: 'settings', label: 'Profil Ayarları', icon: <Settings size={16} /> }
  ];

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh' }}>
      <div className="container">
        
        {}
        <div
          className="glass-panel"
          style={{
            padding: '30px',
            borderRadius: '20px',
            background: 'var(--bg-secondary)',
            marginBottom: '40px',
            display: 'flex',
            alignItems: 'center',
            gap: '24px',
            flexWrap: 'wrap'
          }}
        >
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-rose), var(--accent-lavender))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', fontWeight: 'bold' }}>
            {user.first_name[0]}{user.last_name[0]}
          </div>
          <div>
            <h2 style={{ fontSize: '1.6rem', marginBottom: '6px' }}>Merhaba, {user.first_name} {user.last_name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', margin: 0 }}>
              Üyelik Rolü: {user.role === 'admin' ? 'Yönetici' : 'Öğrenci'} | Kayıt Tarihi: {new Date(user.created_at).toLocaleDateString('tr-TR')}
            </p>
          </div>
        </div>

        {}
        <div className="dashboard-layout">

          {}
          <div className="dashboard-sidebar">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px 16px',
                  borderRadius: '10px',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: '0.9rem',
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  background: activeTab === tab.id ? 'rgba(210,140,154,0.15)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--accent-rose)' : 'var(--text-muted)',
                  transition: 'all 0.2s',
                  flexShrink: 0
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {}
          <div className="glass-panel" style={{ padding: '30px', borderRadius: '20px', minHeight: '400px' }}>
            
            {}
            {activeTab === 'courses' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Kayıtlı Eğitim Programlarım</h3>
                {purchases.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0' }}>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Kütüphanenizde henüz satın alınmış bir eğitim bulunmamaktadır.</p>
                    <Link to="/store" className="btn-primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Eğitim Satın Al</Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                    {purchases.map(item => (
                      <div key={item.product_id} className="glass-panel" style={{ overflow: 'hidden', background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column' }}>
                        <img src={getImageUrl(item.cover_image_url) || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"} alt={item.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '14px', lineHeight: 1.3 }}>{item.title}</h4>
                          <Link to={`/my-library/${item.slug}`} className="btn-primary" style={{ width: '100%', padding: '8px', fontSize: '0.8rem' }}>
                            <Play size={12} fill="#fff" />
                            <span>İzlemeye Başla</span>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {}
            {activeTab === 'orders' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Geçmiş Siparişlerim</h3>
                {orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    Henüz bir sipariş kaydınız bulunmuyor.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {orders.map(o => (
                      <div
                        key={o.order_id}
                        className="glass-panel"
                        style={{
                          padding: '18px 20px',
                          background: 'rgba(255, 255, 255, 0.01)',
                          border: '1px solid rgba(255, 255, 255, 0.04)',
                          borderRadius: '14px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '12px'
                        }}
                      >
                        {}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Sipariş No</span>
                            <span style={{ fontSize: '0.88rem', fontWeight: 'bold', color: '#fff', letterSpacing: '0.02em' }}>{o.order_number}</span>
                          </div>
                          
                          <span style={{
                            padding: '4px 10px',
                            borderRadius: '8px',
                            fontSize: '0.72rem',
                            fontWeight: 'bold',
                            backgroundColor: o.payment_status === 'completed' ? 'rgba(74, 222, 128, 0.12)' : o.payment_status === 'failed' ? 'rgba(224, 90, 143, 0.12)' : 'rgba(226, 171, 85, 0.12)',
                            color: o.payment_status === 'completed' ? '#4ade80' : o.payment_status === 'failed' ? 'var(--accent-rose)' : 'var(--accent-gold)',
                            border: o.payment_status === 'completed' ? '1px solid rgba(74, 222, 128, 0.2)' : o.payment_status === 'failed' ? '1px solid rgba(224, 90, 143, 0.2)' : '1px solid rgba(226, 171, 85, 0.2)'
                          }}>
                            {o.payment_status === 'completed' ? 'Tamamlandı' : o.payment_status === 'failed' ? 'Başarısız' : 'Beklemede'}
                          </span>
                        </div>

                        {}
                        <div style={{ height: '1px', background: 'rgba(255, 255, 255, 0.06)', width: '100%' }} />

                        {}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Tarih</span>
                            <span style={{ fontSize: '0.85rem', color: '#e3dfeb' }}>{new Date(o.created_at).toLocaleDateString('tr-TR')}</span>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'block', marginBottom: '2px' }}>Tutar</span>
                            <span style={{ fontSize: '1rem', color: 'var(--accent-gold)', fontWeight: 700 }}>₺{Number(o.total_amount || 0).toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {}
            {activeTab === 'wishlist' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Favori Eğitimlerim</h3>
                {wishlist.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
                    Favorilerinize eklenmiş bir ürün bulunmuyor.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
                    {wishlist.map(fav => (
                      <div key={fav.wishlist_id} className="glass-panel" style={{ overflow: 'hidden', background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column' }}>
                        <img src={getImageUrl(fav.product.cover_image_url) || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"} alt={fav.product.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                          <h4 style={{ fontSize: '0.9rem', fontWeight: 600, margin: 0 }}>{fav.product.title}</h4>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <Link to={`/store/${fav.product.slug}`} className="btn-primary" style={{ flex: 1, padding: '8px', fontSize: '0.78rem' }}>
                              Detay
                            </Link>
                            <button
                              onClick={() => handleRemoveWishlist(fav.product.product_id)}
                              className="btn-secondary"
                              style={{ padding: '8px', color: 'var(--accent-rose)' }}
                              title="Favorilerden Çıkar"
                            >
                              <HeartOff size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {}
            {activeTab === 'settings' && (
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Profil Bilgilerini Düzenle</h3>
                
                {profileMsg && <div style={{ background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>{profileMsg}</div>}
                {profileError && <div style={{ background: 'rgba(224, 90, 143, 0.1)', color: 'var(--accent-rose)', padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem' }}>{profileError}</div>}

                <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '480px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Adınız</label>
                      <input
                        type="text"
                        className="form-input"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Soyadınız</label>
                      <input
                        type="text"
                        className="form-input"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Telefon Numarası</label>
                    <input
                      type="tel"
                      className="form-input"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Şifre Değiştir (İsteğe Bağlı)</label>
                    <input
                      type="password"
                      className="form-input"
                      placeholder="Yeni şifre belirleyin..."
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn-primary" style={{ alignSelf: 'start', padding: '10px 24px' }}>
                    Değişiklikleri Kaydet
                  </button>
                </form>
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
