import React, { useState, useEffect } from 'react';
import { toast } from '../services/toast';

import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play, Lock, Star, Clock, FileText, CheckCircle2,
  ShoppingBag, Library, MessageSquare, Plus, AlertCircle
} from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import { CustomVideoPlayer } from '../components/CustomVideoPlayer';
import logoImg from '../assets/logo.png';
import { formatDuration } from './Library';

export const ProductDetail = ({ onAddToCart, user }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [previewVideo, setPreviewVideo] = useState(null);
  const [activeChapterTitle, setActiveChapterTitle] = useState("Tanıtım Videosu");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewSubmitLoading, setReviewSubmitLoading] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');
  
  const [hasPurchased, setHasPurchased] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await api.getProduct(slug);
      setProduct(data);
      
      if (data.price === 0) {
        setHasPurchased(true);
      } else if (user) {
        try {
          const purchases = await api.getMyPurchases();
          const owned = purchases.some(p => p.product_id === data.product_id);
          setHasPurchased(owned);
        } catch (e) {
          console.error("Purchases fetch error: ", e);
        }
      }

      const reviewData = await api.getReviews(data.product_id);
      setReviews(reviewData);
      
      if (data.preview_video_url) {
        setPreviewVideo(data.preview_video_url);
      } else {
        const freeFile = data.files.find(f => f.is_free_preview);
        if (freeFile && freeFile.file_url !== '#LOCKED') {
          setPreviewVideo(freeFile.file_url);
          setActiveChapterTitle(freeFile.file_title);
        }
      }
      
    } catch (err) {
      setError(err.message || 'Ürün yüklenirken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [slug, user]);

  const handleAddToCartClick = async () => {
    if (!product) return;
    try {
      if (!user) {
        navigate('/auth');
        return;
      }
      await api.addToCart(product.product_id, 1);
      onAddToCart();
      toast.success(
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
          <span>Sepete eklendi!</span>
          <Link
            to="/cart"
            style={{
              color: 'var(--accent-gold)',
              textDecoration: 'none',
              fontWeight: '700',
              borderBottom: '1px solid var(--accent-gold)',
              fontSize: '0.82rem',
              cursor: 'pointer'
            }}
          >
            Sepete Git
          </Link>
        </div>
      );
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleChapterPlay = (chapter) => {
    if (chapter.file_url === '#LOCKED') {
      toast.info("Bu bölüme erişmek için eğitimi satın almanız gerekmektedir.");
      return;
    }
    setPreviewVideo(chapter.file_url);
    setActiveChapterTitle(chapter.file_title);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    setReviewSubmitLoading(true);
    setReviewMessage('');
    try {
      await api.addReview(product.product_id, rating, comment);
      setReviewMessage('Değerlendirmeniz başarıyla gönderildi ve yönetici onayına sunuldu. Teşekkürler!');
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewMessage(err.message || 'Yorum gönderilirken hata oluştu.');
    } finally {
      setReviewSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: 'calc(var(--header-height) + 30px)', minHeight: '100vh', width: '100%' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '50px', alignItems: 'start', marginBottom: '60px' }} className="product-detail-grid">
            
            {}
            <div>
              <div className="skeleton" style={{ height: '14px', width: '20%', borderRadius: '4px', marginBottom: '12px' }} />
              <div className="skeleton" style={{ height: '38px', width: '70%', borderRadius: '6px', marginBottom: '20px' }} />
              
              <div style={{ display: 'flex', gap: '16px', marginBottom: '30px' }}>
                <div className="skeleton" style={{ height: '16px', width: '150px', borderRadius: '4px' }} />
                <div className="skeleton" style={{ height: '16px', width: '120px', borderRadius: '4px' }} />
              </div>

              <div className="skeleton" style={{ width: '100%', aspectRatio: '16/9', borderRadius: '16px', marginBottom: '40px' }} />
              
              <div style={{ marginBottom: '40px' }}>
                <div className="skeleton" style={{ height: '24px', width: '200px', borderRadius: '4px', marginBottom: '16px' }} />
                <div className="skeleton" style={{ height: '14px', width: '100%', borderRadius: '4px', marginBottom: '8px' }} />
                <div className="skeleton" style={{ height: '14px', width: '90%', borderRadius: '4px', marginBottom: '8px' }} />
                <div className="skeleton" style={{ height: '14px', width: '60%', borderRadius: '4px' }} />
              </div>

              <div>
                <div className="skeleton" style={{ height: '24px', width: '240px', borderRadius: '4px', marginBottom: '20px' }} />
                {[1, 2, 3].map(i => (
                  <div key={i} className="glass-panel" style={{ padding: '16px 20px', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', background: 'rgba(255,255,255,0.01)', border: '1px solid rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                      <div className="skeleton" style={{ width: '16px', height: '16px', borderRadius: '4px' }} />
                      <div className="skeleton" style={{ height: '16px', width: '40%', borderRadius: '4px' }} />
                    </div>
                    <div className="skeleton" style={{ width: '60px', height: '16px', borderRadius: '4px' }} />
                  </div>
                ))}
              </div>
            </div>

            {}
            <div>
              <div className="glass-panel" style={{ padding: '30px', borderRadius: '24px', background: 'rgba(19, 15, 23, 0.6)', border: '1px solid rgba(255, 255, 255, 0.04)' }}>
                <div className="skeleton" style={{ width: '100%', height: '180px', borderRadius: '16px', marginBottom: '24px' }} />
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '24px' }}>
                  <div className="skeleton" style={{ height: '16px', width: '80px', borderRadius: '4px' }} />
                  <div className="skeleton" style={{ height: '32px', width: '110px', borderRadius: '6px' }} />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '30px' }}>
                  {[1, 2, 3].map(i => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div className="skeleton" style={{ width: '16px', height: '16px', borderRadius: '50%' }} />
                      <div className="skeleton" style={{ height: '14px', width: '70%', borderRadius: '4px' }} />
                    </div>
                  ))}
                </div>

                <div className="skeleton" style={{ height: '48px', width: '100%', borderRadius: '2px' }} />
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}>
        <div style={{ color: 'var(--accent-rose)', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <AlertCircle size={28} />
          <h2>Ürün Bulunamadı</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error || 'Aradığınız ürün yayından kaldırılmış veya silinmiş olabilir.'}</p>
        <Link to="/store" className="btn-primary">Mağazaya Geri Dön</Link>
      </div>
    );
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "5.0";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'calc(var(--header-height) + 30px)', minHeight: '100vh', width: '100%' }}
    >
      <div className="container">
        
        {}
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '50px', alignItems: 'start', marginBottom: '60px' }} className="product-detail-grid">
          
          {}
          <div>
            <span style={{ color: 'var(--accent-rose)', fontSize: '0.82rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '10px' }}>
              {product.type === 'video' ? 'Çevrimiçi Video Programı' : 'Elektronik Kitap / Rehber'}
            </span>
            <h1 style={{ fontSize: '2.3rem', marginBottom: '16px', lineHeight: 1.2 }}>{product.title}</h1>
            
            {}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-gold)' }}>
                <Star size={16} fill="var(--accent-gold)" />
                <span style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{averageRating}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({reviews.length} değerlendirme)</span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <Clock size={16} />
                <span>{product.duration_minutes > 0 ? `${Math.round(product.duration_minutes / 60)} Saat Müfredat` : 'Sınırsız Erişim'}</span>
              </div>
            </div>

            {}
            {previewVideo && (
              <div style={{ marginBottom: '40px' }}>
                <h4 style={{ fontSize: '1rem', marginBottom: '12px', color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Play size={16} fill="var(--accent-rose)" />
                  <span>Önizleme: {activeChapterTitle}</span>
                </h4>
                <CustomVideoPlayer src={previewVideo} title={activeChapterTitle} />
              </div>
            )}

            {}
            <div style={{ marginBottom: '40px' }}>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '14px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Eğitim Hakkında</h3>
              <p style={{ color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '16px' }}>{product.description}</p>
              <div
                style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6' }}
                dangerouslySetInnerHTML={{ __html: product.long_description || '' }}
              />
            </div>

            {}
            <div>
              <h3 style={{ fontSize: '1.4rem', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>Müfredat / Bölümler</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {product.files && product.files.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    Bu eğitim için henüz yüklenmiş bir dosya bulunmamaktadır.
                  </div>
                ) : (
                  product.files.map((file, idx) => {
                    const isLocked = file.file_url === '#LOCKED' && !hasPurchased;
                    return (
                      <div
                        key={file.file_id}
                        onClick={() => !isLocked && handleChapterPlay(file)}
                        className="glass-panel"
                        style={{
                          padding: '16px 20px',
                          borderRadius: '12px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: isLocked ? 'not-allowed' : 'pointer',
                          backgroundColor: isLocked ? 'rgba(255, 255, 255, 0.01)' : 'rgba(255, 255, 255, 0.03)',
                          transition: 'all 0.2s',
                          border: isLocked ? '1px dashed rgba(255, 255, 255, 0.05)' : '1px solid rgba(255, 255, 255, 0.04)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isLocked) {
                            e.currentTarget.style.borderColor = 'var(--accent-rose)';
                            e.currentTarget.style.transform = 'translateX(4px)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isLocked) {
                            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.04)';
                            e.currentTarget.style.transform = 'translateX(0)';
                          }
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontWeight: 'bold', width: '20px' }}>
                            {(idx + 1).toString().padStart(2, '0')}
                          </span>
                          <div>
                            <span style={{ fontSize: '0.92rem', fontWeight: 600, color: isLocked ? 'var(--text-muted)' : '#fff' }}>{file.file_title}</span>
                            {file.file_description && (
                              <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{file.file_description}</p>
                            )}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {file.duration_seconds > 0 && (
                            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {formatDuration(file.duration_seconds)}
                            </span>
                          )}
                          
                          {isLocked ? (
                            <Lock size={16} style={{ color: 'var(--text-muted)' }} />
                          ) : (
                            <div
                              style={{
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                background: 'rgba(224, 90, 143, 0.15)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--accent-rose)'
                              }}
                            >
                              <Play size={12} fill="var(--accent-rose)" style={{ marginLeft: '1px' }} />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

          {}
          <div style={{ position: 'sticky', top: '120px' }}>
            <div
              className="glass-panel"
              style={{
                padding: '30px',
                borderRadius: '24px',
                background: 'rgba(19, 15, 23, 0.6)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '16px', overflow: 'hidden', marginBottom: '24px' }}>
                <img
                  src={getImageUrl(product.cover_image_url) || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"}
                  alt={product.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                <img
                  src={logoImg}
                  alt="Watermark"
                  style={{
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    height: '16px',
                    width: 'auto',
                    opacity: 0.6,
                    pointerEvents: 'none',
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))'
                  }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Müfredat Fiyatı</span>
                <div>
                  <span style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
                    {product.price > 0 ? `₺${product.price}` : 'Ücretsiz'}
                  </span>
                </div>
              </div>

              {}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '30px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-rose)' }} />
                  <span>Sınırsız ömür boyu erişim</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-rose)' }} />
                  <span>Tüm mobil & PC cihazlarda tam optimize oynatıcı</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={16} style={{ color: 'var(--accent-rose)' }} />
                  <span>Sertifika / Bitirme Takibi</span>
                </div>
              </div>

              {}
              {hasPurchased ? (
                <Link
                  to={`/my-library/${product.slug}`}
                  className="btn-primary"
                  style={{ width: '100%', padding: '14px' }}
                >
                  <Library size={18} />
                  <span>Kütüphanemde İzle</span>
                </Link>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <button
                    onClick={handleAddToCartClick}
                    className="btn-primary"
                    style={{ width: '100%', padding: '14px' }}
                  >
                    <ShoppingBag size={18} />
                    <span>Sepete Ekle</span>
                  </button>
                  <p style={{ textAlign: 'center', fontSize: '0.78rem', color: 'var(--text-muted)', margin: 0 }}>
                    Güvenli Iyzico altyapısı ile kredi kartına taksit imkanı.
                  </p>
                </div>
              )}

            </div>
          </div>

        </div>

        {}
        <div style={{ marginTop: '80px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '60px' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '30px' }} className="gradient-text">Öğrenci Yorumları</h2>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '50px', alignItems: 'start' }} className="product-reviews-layout">
            
            {}
            <div>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '16px' }}>Bu Eğitimi Değerlendirin</h4>
              
              {user ? (
                <form onSubmit={handleReviewSubmit} className="glass-panel" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)' }}>
                  
                  {}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Puanınız</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          type="button"
                          key={val}
                          onClick={() => setRating(val)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: val <= rating ? 'var(--accent-gold)' : 'var(--text-muted)', transition: 'transform 0.1s' }}
                        >
                          <Star size={24} fill={val <= rating ? 'var(--accent-gold)' : 'none'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {}
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Yorumunuz</label>
                    <textarea
                      rows="4"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Eğitim hakkındaki görüşlerinizi yazın..."
                      className="form-input"
                      style={{ resize: 'none', height: '100px' }}
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-primary"
                    disabled={reviewSubmitLoading}
                    style={{ width: '100%', padding: '10px' }}
                  >
                    <MessageSquare size={16} />
                    <span>Değerlendirmeyi Gönder</span>
                  </button>

                  {reviewMessage && (
                    <p style={{ marginTop: '16px', fontSize: '0.82rem', color: 'var(--accent-gold)', lineHeight: 1.4 }}>
                      {reviewMessage}
                    </p>
                  )}

                </form>
              ) : (
                <div className="glass-panel" style={{ padding: '30px', borderRadius: '16px', textAlign: 'center', background: 'rgba(255,255,255,0.02)' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px' }}>Yorum yapabilmek için giriş yapmanız gerekmektedir.</p>
                  <Link to="/auth" className="btn-secondary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Giriş Yap</Link>
                </div>
              )}
            </div>

            {}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {reviews.length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', borderRadius: '16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                  Bu eğitime henüz onaylanmış bir yorum yapılmamış. İlk yorumu siz yapın!
                </div>
              ) : (
                reviews.map(r => (
                  <div
                    key={r.review_id}
                    className="glass-panel"
                    style={{ padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(224, 90, 143, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--accent-rose)' }}>
                          {r.user.first_name[0]}{r.user.last_name[0]}
                        </div>
                        <div>
                          <span style={{ fontSize: '0.88rem', fontWeight: 600, color: '#fff' }}>{r.user.first_name} {r.user.last_name}</span>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(r.created_at).toLocaleDateString('tr-TR')}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '2px', color: 'var(--accent-gold)' }}>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} size={14} fill={idx < r.rating ? 'var(--accent-gold)' : 'none'} style={{ color: idx < r.rating ? 'var(--accent-gold)' : 'var(--text-muted)' }} />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: 'var(--text-main)', fontSize: '0.88rem', lineHeight: '1.5', margin: 0 }}>
                      {r.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

          </div>
        </div>

      </div>
    </motion.div>
  );
};
