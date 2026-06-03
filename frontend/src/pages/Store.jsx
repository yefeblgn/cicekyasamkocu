import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, SlidersHorizontal, BookOpen, Video, Package, BookMarked } from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import logoImg from '../assets/logo.png';

export const Store = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [sortOption, setSortOption] = useState('latest');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 2000 });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await api.getProducts({
        q: searchQuery,
        category: selectedCategory,
        type: selectedType,
        minPrice: priceRange.min || undefined,
        maxPrice: priceRange.max || undefined,
        sort: sortOption
      });
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, selectedType, sortOption, priceRange]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 100 } }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh', width: '100%' }}
    >
      <div className="container">
        
        {}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '12px' }} className="gradient-text">Eğitim & E-Kitap Mağazası</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '600px', margin: '0 auto' }}>
            Bilinçaltı kalıplarınızı şifrelemek, ilişkilerinizi şifalandırmak ve başarı bilinci oluşturmak için hazırlanan eğitim programlarımız.
          </p>
        </div>

        {}
        <div className="store-layout">

          {}
          <div
            className="glass-panel store-filter-panel"
            style={{
              padding: '24px',
              borderRadius: '16px',
              border: '1px solid rgba(255,255,255,0.04)',
              position: 'sticky',
              top: '120px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
              <SlidersHorizontal size={18} style={{ color: 'var(--accent-rose)' }} />
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Filtrele</h3>
            </div>

            {}
            <div style={{ marginBottom: '24px', position: 'relative' }}>
              <input
                type="text"
                placeholder="Eğitim veya kitap ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '40px', fontSize: '0.85rem' }}
              />
              <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>

            {}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', color: '#fff' }}>İçerik Türü</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {[
                  { value: '', label: 'Tüm İçerikler' },
                  { value: 'video', label: 'Video Kurslar' },
                  { value: 'ebook', label: 'E-Kitaplar' },
                  { value: 'bundle', label: 'Paket Programlar' }
                ].map(t => (
                  <button
                    key={t.value}
                    onClick={() => setSelectedType(t.value)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: selectedType === t.value ? 'rgba(224, 90, 143, 0.1)' : 'transparent',
                      border: 'none',
                      color: selectedType === t.value ? 'var(--accent-rose)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: selectedType === t.value ? 600 : 400,
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => {
                      if (selectedType !== t.value) e.currentTarget.style.color = '#fff';
                    }}
                    onMouseLeave={(e) => {
                      if (selectedType !== t.value) e.currentTarget.style.color = 'var(--text-muted)';
                    }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', color: '#fff' }}>Kategoriler</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button
                  onClick={() => setSelectedCategory('')}
                  style={{
                    textAlign: 'left',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: selectedCategory === '' ? 'rgba(224, 90, 143, 0.1)' : 'transparent',
                    border: 'none',
                    color: selectedCategory === '' ? 'var(--accent-rose)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '0.85rem',
                    fontWeight: selectedCategory === '' ? 600 : 400,
                    transition: 'all 0.2s'
                  }}
                >
                  Tüm Kategoriler
                </button>
                {categories.map(c => (
                  <button
                    key={c.category_id}
                    onClick={() => setSelectedCategory(c.slug)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      background: selectedCategory === c.slug ? 'rgba(224, 90, 143, 0.1)' : 'transparent',
                      border: 'none',
                      color: selectedCategory === c.slug ? 'var(--accent-rose)' : 'var(--text-muted)',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: selectedCategory === c.slug ? 600 : 400,
                      transition: 'all 0.2s'
                    }}
                  >
                    <span style={{ marginRight: '6px' }}>{c.icon}</span>
                    <span>{c.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {}
            <div>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', color: '#fff' }}>Sıralama</h4>
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: '#fff',
                  outline: 'none',
                  fontSize: '0.82rem'
                }}
              >
                <option value="latest" style={{ background: 'var(--bg-tertiary)' }}>En Yeniler</option>
                <option value="price_asc" style={{ background: 'var(--bg-tertiary)' }}>Fiyat: Düşükten Yükseğe</option>
                <option value="price_desc" style={{ background: 'var(--bg-tertiary)' }}>Fiyat: Yüksekten Düşüğe</option>
                <option value="sales" style={{ background: 'var(--bg-tertiary)' }}>Çok Satanlar</option>
                <option value="duration" style={{ background: 'var(--bg-tertiary)' }}>Süreye Göre (Video)</option>
              </select>
            </div>

          </div>

          {}
          <div>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(285px, 1fr))', gap: '24px' }}>
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div
                    key={i}
                    className="glass-panel"
                    style={{
                      borderRadius: '20px',
                      overflow: 'hidden',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      height: '380px'
                    }}
                  >
                    <div className="skeleton" style={{ width: '100%', height: '180px' }} />
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        <div className="skeleton" style={{ height: '12px', width: '30%', borderRadius: '4px', marginBottom: '10px' }} />
                        <div className="skeleton" style={{ height: '18px', width: '80%', borderRadius: '4px', marginBottom: '12px' }} />
                        <div className="skeleton" style={{ height: '10px', width: '95%', borderRadius: '3px', marginBottom: '6px' }} />
                        <div className="skeleton" style={{ height: '10px', width: '90%', borderRadius: '3px', marginBottom: '6px' }} />
                        <div className="skeleton" style={{ height: '10px', width: '55%', borderRadius: '3px', marginBottom: '16px' }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '14px' }}>
                        <div className="skeleton" style={{ height: '22px', width: '70px', borderRadius: '4px' }} />
                        <div className="skeleton" style={{ height: '34px', width: '90px', borderRadius: '10px' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div
                className="glass-panel"
                style={{
                  padding: '60px',
                  borderRadius: '20px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '20px'
                }}
              >
                <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-rose)' }}>
                  <Search size={32} />
                </div>
                <h3>Aradığınız kriterlere uygun içerik bulunamadı</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto' }}>
                  Farklı arama terimleri kullanabilir veya filtre seçeneklerini temizleyerek tekrar deneyebilirsiniz.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('');
                    setSelectedType('');
                    setPriceRange({ min: 0, max: 2000 });
                  }}
                  className="btn-secondary"
                  style={{ padding: '8px 24px', fontSize: '0.85rem' }}
                >
                  Filtreleri Temizle
                </button>
              </div>
            ) : (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(285px, 1fr))', gap: '24px' }}
              >
                {products.map(p => (
                  <motion.div
                    key={p.product_id}
                    variants={itemVariants}
                    className="glass-panel"
                    style={{
                      borderRadius: '20px',
                      overflow: 'hidden',
                      background: 'var(--bg-tertiary)',
                      border: '1px solid rgba(255,255,255,0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%'
                    }}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  >
                    {}
                    <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden' }}>
                      <img
                        src={getImageUrl(p.cover_image_url) || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"}
                        alt={p.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                      <img
                        src={logoImg}
                        alt="Watermark"
                        style={{
                          position: 'absolute',
                          bottom: '8px',
                          right: '8px',
                          height: '16px',
                          width: 'auto',
                          opacity: 0.6,
                          pointerEvents: 'none',
                          filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))'
                        }}
                      />
                      
                      {}
                      <div
                        style={{
                          position: 'absolute',
                          top: '12px',
                          left: '12px',
                          background: 'rgba(11, 9, 13, 0.85)',
                          padding: '4px 10px',
                          borderRadius: '12px',
                          fontSize: '0.72rem',
                          fontWeight: 600,
                          color: p.type === 'video' ? 'var(--accent-rose)' : p.type === 'ebook' ? 'var(--accent-gold)' : 'var(--accent-lavender)',
                          border: '1px solid rgba(255,255,255,0.08)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        {p.type === 'video' ? <Video size={12} /> : p.type === 'ebook' ? <BookOpen size={12} /> : <Package size={12} />}
                        <span>{p.type === 'video' ? 'Video Eğitim' : p.type === 'ebook' ? 'E-Kitap' : 'Paket'}</span>
                      </div>

                      {}
                      {p.is_demo === true && (
                        <div style={{ position: 'absolute', top: '12px', right: '12px', background: '#10b981', color: '#fff', padding: '3px 8px', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                          ÜCRETSİZ DEMO
                        </div>
                      )}
                    </div>

                    {}
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <div>
                        {}
                        {p.categories && p.categories.length > 0 && (
                          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                            {p.categories.slice(0, 2).map(cat => (
                              <span key={cat.category_id} style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                #{cat.name}
                              </span>
                            ))}
                          </div>
                        )}
                        <h3 style={{ fontSize: '1.08rem', fontWeight: 600, marginBottom: '8px', lineHeight: 1.3 }}>{p.title}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', lineHeight: 1.45, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {p.description}
                        </p>
                      </div>

                      {}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '14px' }}>
                        <div>
                          <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#fff' }}>
                            {p.price > 0 ? `₺${p.price}` : 'Ücretsiz'}
                          </span>
                          {p.price > 0 && p.duration_minutes > 0 && (
                            <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                              {Math.round(p.duration_minutes / 60)} saat içerik
                            </span>
                          )}
                        </div>

                        <Link
                          to={`/store/${p.slug}`}
                          className="btn-primary"
                          style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '0.8rem' }}
                        >
                          Eğitime Git
                        </Link>
                      </div>

                    </div>

                  </motion.div>
                ))}
              </motion.div>
            )}
          </div>

        </div>

      </div>
    </motion.div>
  );
};
