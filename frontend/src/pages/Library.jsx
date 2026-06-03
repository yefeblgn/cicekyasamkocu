import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Play, CheckCircle, FileText, ArrowLeft, Download,
  Menu, BookOpen, Clock, ChevronRight, Award, FolderLock,
  Maximize, Minimize
} from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import { CustomVideoPlayer } from '../components/CustomVideoPlayer';
import logoImg from '../assets/logo.png';

export const formatDuration = (seconds) => {
  if (seconds === undefined || seconds === null || isNaN(seconds)) return '0 sn';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  if (mins > 0) {
    return secs > 0 ? `${mins} dk ${secs} sn` : `${mins} dk`;
  }
  return `${secs} sn`;
};

export const Library = ({ user }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [purchases, setPurchases] = useState([]);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [selectedFile, setSelectedFile] = useState(null);
  const [completedChapters, setCompletedChapters] = useState({});

  const [zoomLevel, setZoomLevel] = useState(1);
  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.25, 0.5));
  const handleResetZoom = () => setZoomLevel(1);

  const [pdfPage, setPdfPage] = useState(1);
  const pdfContainerRef = React.useRef(null);
  const [isPdfFullscreen, setIsPdfFullscreen] = useState(false);

  const togglePdfFullscreen = () => {
    if (!pdfContainerRef.current) return;
    if (!isPdfFullscreen) {
      if (pdfContainerRef.current.requestFullscreen) {
        pdfContainerRef.current.requestFullscreen();
      } else if (pdfContainerRef.current.webkitRequestFullscreen) {
        pdfContainerRef.current.webkitRequestFullscreen();
      }
      setIsPdfFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsPdfFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsPdfFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    setPdfPage(1);
  }, [selectedFile]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    const loadLibraryData = async () => {
      setLoading(true);
      try {
        const ownedItems = await api.getMyPurchases();
        setPurchases(ownedItems);

        if (slug) {
          const isOwned = ownedItems.some(item => item.slug === slug);
          if (!isOwned && user.role !== 'admin') {
            setError("Bu eğitime erişim yetkiniz bulunmamaktadır. Lütfen satın alın.");
            return;
          }

          const courseDetails = await api.getProduct(slug);
          setProduct(courseDetails);
          
          if (courseDetails.files && courseDetails.files.length > 0) {
            setSelectedFile(courseDetails.files[0]);
          }
        }
      } catch (err) {
        setError(err.message || "Kütüphane verileri yüklenirken bir hata oluştu.");
      } finally {
        setLoading(false);
      }
    };

    loadLibraryData();
  }, [slug, user]);

  const handleChapterSelect = (file) => {
    setSelectedFile(file);
  };

  const handleNextChapter = () => {
    if (!product || !selectedFile) return;
    const currentIndex = product.files.findIndex(f => f.file_id === selectedFile.file_id);
    if (currentIndex < product.files.length - 1) {
      setSelectedFile(product.files[currentIndex + 1]);
    }
  };

  const handlePrevChapter = () => {
    if (!product || !selectedFile) return;
    const currentIndex = product.files.findIndex(f => f.file_id === selectedFile.file_id);
    if (currentIndex > 0) {
      setSelectedFile(product.files[currentIndex - 1]);
    }
  };

  const toggleChapterComplete = (fileId, e) => {
    e.stopPropagation();
    setCompletedChapters(prev => ({
      ...prev,
      [fileId]: !prev[fileId]
    }));
  };

  const isPngBook = product && product.files && product.files.length > 0 && product.files.every(f =>
    f.file_url.match(/\.(png|jpg|jpeg|webp|gif)/i) || f.file_type === 'document'
  );

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPngBook || !selectedFile) return;
      const totalFiles = product.files.length;
      const currentIndex = product.files.findIndex(f => f.file_id === selectedFile.file_id);
      const hasNext = currentIndex < totalFiles - 1;
      const hasPrev = currentIndex > 0;
      
      if (e.key === 'ArrowLeft' && hasPrev) {
        handlePrevChapter();
      } else if (e.key === 'ArrowRight' && hasNext) {
        handleNextChapter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedFile, product, isPngBook]);

  if (loading) {
    if (slug) {
      return (
        <div style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: 'var(--bg-primary)' }}>
          <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid rgba(255,255,255,0.04)', padding: '16px 0' }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div className="skeleton" style={{ height: '16px', width: '100px', borderRadius: '4px' }} />
              <div className="skeleton" style={{ height: '20px', width: '250px', borderRadius: '4px' }} />
              <div className="skeleton" style={{ height: '16px', width: '80px', borderRadius: '4px' }} />
            </div>
          </div>
          <div style={{ padding: '30px 0' }}>
            <div className="container library-split-grid" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '30px' }}>
              <div>
                <div className="skeleton" style={{ width: '100%', aspectRatio: '16/9', borderRadius: '16px' }} />
                <div style={{ marginTop: '24px' }}>
                  <div className="skeleton" style={{ height: '24px', width: '40%', borderRadius: '4px', marginBottom: '12px' }} />
                  <div className="skeleton" style={{ height: '14px', width: '100%', borderRadius: '4px', marginBottom: '8px' }} />
                  <div className="skeleton" style={{ height: '14px', width: '90%', borderRadius: '4px' }} />
                </div>
              </div>
              <div className="glass-panel" style={{ borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div className="skeleton" style={{ height: '20px', width: '60%', borderRadius: '4px', marginBottom: '10px' }} />
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div className="skeleton" style={{ width: '18px', height: '18px', borderRadius: '50%' }} />
                    <div style={{ flex: 1 }}>
                      <div className="skeleton" style={{ height: '16px', width: '80%', borderRadius: '4px', marginBottom: '6px' }} />
                      <div className="skeleton" style={{ height: '10px', width: '30%', borderRadius: '4px' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    } else {
      return (
        <div style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh' }}>
          <div className="container">
            <div className="skeleton" style={{ height: '36px', width: '250px', borderRadius: '4px', marginBottom: '12px' }} />
            <div className="skeleton" style={{ height: '16px', width: '400px', borderRadius: '4px', marginBottom: '40px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="glass-panel" style={{ borderRadius: '16px', overflow: 'hidden', background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column', height: '280px' }}>
                  <div className="skeleton" style={{ width: '100%', height: '160px' }} />
                  <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div className="skeleton" style={{ height: '18px', width: '70%', borderRadius: '4px', marginBottom: '8px' }} />
                      <div className="skeleton" style={{ height: '12px', width: '40%', borderRadius: '4px' }} />
                    </div>
                    <div className="skeleton" style={{ height: '38px', width: '100%', borderRadius: '4px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }
  }

  if (error) {
    return (
      <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}>
        <div style={{ color: 'var(--accent-rose)', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <FolderLock size={32} />
          <h2>Erişim Engellendi</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>{error}</p>
        <Link to="/store" className="btn-primary">Eğitim Mağazasına Git</Link>
      </div>
    );
  }

  if (product && selectedFile) {
    const totalFiles = product.files.length;
    const completedCount = Object.values(completedChapters).filter(Boolean).length;
    const progressPercent = Math.round((completedCount / (totalFiles || 1)) * 100);

    const hasNext = product.files.findIndex(f => f.file_id === selectedFile.file_id) < product.files.length - 1;
    const hasPrev = product.files.findIndex(f => f.file_id === selectedFile.file_id) > 0;

    if (isPngBook) {
      const currentPageIndex = product.files.findIndex(f => f.file_id === selectedFile.file_id);
      
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: 'var(--bg-primary)' }}
        >
          {}
          <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid rgba(255,255,255,0.04)', padding: '16px 0' }}>
            <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <Link
                to="/dashboard"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
              >
                <ArrowLeft size={16} />
                <span>Kütüphaneme Dön</span>
              </Link>
              
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 600, margin: 0 }}>{product.title}</h3>
                <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', fontWeight: 'bold' }}>
                  Sayfa {currentPageIndex + 1} / {totalFiles} — {selectedFile.file_title}
                </span>
              </div>

              {}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={handleZoomOut} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}>Büyüteç -</button>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: '40px', textAlign: 'center' }}>%{Math.round(zoomLevel * 100)}</span>
                <button onClick={handleZoomIn} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}>Büyüteç +</button>
                <button onClick={handleResetZoom} className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}>Sıfırla</button>
              </div>
            </div>
          </div>

          {}
          <div style={{ padding: '30px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            <div
              className="glass-panel"
              style={{
                width: '100%',
                maxWidth: '850px',
                height: '70vh',
                overflow: 'auto',
                background: '#070508',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.03)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                padding: '20px'
              }}
            >
              {}
              {hasPrev && (
                <button
                  onClick={handlePrevChapter}
                  style={{
                    position: 'absolute',
                    left: '15px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(16, 14, 18, 0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff',
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    zIndex: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-rose)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                  title="Önceki Sayfa"
                >
                  ◀
                </button>
              )}

              {}
              {hasNext && (
                <button
                  onClick={handleNextChapter}
                  style={{
                    position: 'absolute',
                    right: '15px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'rgba(16, 14, 18, 0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#fff',
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    cursor: 'pointer',
                    zIndex: 10,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-rose)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                  title="Sonraki Sayfa"
                >
                  ▶
                </button>
              )}

              {}
              <div style={{ transition: 'transform 0.2s ease', transform: `scale(${zoomLevel})` }}>
                <img
                  src={getImageUrl(selectedFile.file_url)}
                  alt={selectedFile.file_title}
                  style={{ maxHeight: '65vh', maxWidth: '100%', objectFit: 'contain', display: 'block', pointerEvents: 'none' }}
                />
              </div>

              {}
              <img
                src={logoImg}
                alt="Watermark"
                style={{
                  position: 'absolute',
                  bottom: '20px',
                  right: '20px',
                  height: '24px',
                  width: 'auto',
                  opacity: 0.6,
                  pointerEvents: 'none',
                  zIndex: 5,
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))'
                }}
              />
            </div>

            {}
            <div
              style={{
                width: '100%',
                maxWidth: '850px',
                display: 'flex',
                gap: '10px',
                overflowX: 'auto',
                padding: '10px',
                borderTop: '1px solid rgba(255,255,255,0.04)',
                background: 'rgba(255,255,255,0.01)',
                borderRadius: '8px'
              }}
            >
              {product.files.map((file, idx) => {
                const isActive = file.file_id === selectedFile.file_id;
                return (
                  <div
                    key={file.file_id}
                    onClick={() => { handleChapterSelect(file); setZoomLevel(1); }}
                    style={{
                      flex: '0 0 70px',
                      height: '90px',
                      background: '#000',
                      borderRadius: '6px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: isActive ? '2px solid var(--accent-rose)' : '2px solid transparent',
                      transition: 'all 0.2s',
                      opacity: isActive ? 1 : 0.4
                    }}
                    onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.opacity = 0.8; }}
                    onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.opacity = 0.4; }}
                  >
                    <img
                      src={getImageUrl(file.file_url)}
                      alt={`Thumb ${idx + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        style={{ paddingTop: 'var(--header-height)', minHeight: '100vh', background: 'var(--bg-primary)' }}
      >
        {}
        <div
          style={{
            background: 'var(--bg-secondary)',
            borderBottom: '1px solid rgba(255,255,255,0.04)',
            padding: '16px 0'
          }}
        >
          <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link
              to="/dashboard"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
            >
              <ArrowLeft size={16} />
              <span>Paneline Dön</span>
            </Link>

            <h3 style={{ fontSize: '1.1rem', fontWeight: 600, margin: 0 }}>{product.title}</h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Award size={18} style={{ color: 'var(--accent-gold)' }} />
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>İlerleme: %{progressPercent}</span>
            </div>
          </div>
        </div>

        {}
        <div style={{ padding: '30px 0' }}>
          <div className="container library-split-grid" style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: '30px' }}>
            
            {}
            <div>
              {selectedFile.file_type === 'video' ? (
                <CustomVideoPlayer
                  src={getImageUrl(selectedFile.file_url)}
                  title={selectedFile.file_title}
                  onNext={handleNextChapter}
                  onPrev={handlePrevChapter}
                  hasNext={hasNext}
                  hasPrev={hasPrev}
                />
              ) : (
                <div
                  ref={pdfContainerRef}
                  className="glass-panel"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    background: 'rgba(15, 11, 20, 0.55)',
                    borderRadius: '20px',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    boxShadow: '0 30px 70px -15px rgba(0, 0, 0, 0.9)',
                    overflow: 'hidden',
                    width: '100%',
                    height: isPdfFullscreen ? '100vh' : 'auto',
                    position: isPdfFullscreen ? 'fixed' : 'relative',
                    top: isPdfFullscreen ? 0 : 'auto',
                    left: isPdfFullscreen ? 0 : 'auto',
                    right: isPdfFullscreen ? 0 : 'auto',
                    bottom: isPdfFullscreen ? 0 : 'auto',
                    zIndex: isPdfFullscreen ? 99999 : 'auto',
                    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                  }}
                >
                  {}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '16px 24px',
                      background: 'rgba(25, 20, 30, 0.85)',
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                      flexWrap: 'wrap',
                      gap: '12px'
                    }}
                  >
                    {}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <BookOpen size={20} style={{ color: 'var(--accent-rose)' }} />
                      <span style={{ fontSize: '1rem', fontWeight: 600, color: '#fff' }}>
                        {selectedFile.file_title}
                      </span>
                      <span
                        style={{
                          fontSize: '0.72rem',
                          background: 'rgba(207, 168, 100, 0.15)',
                          color: 'var(--accent-gold)',
                          padding: '3px 8px',
                          borderRadius: '12px',
                          border: '1px solid rgba(207, 168, 100, 0.25)',
                          fontWeight: 600
                        }}
                      >
                        Bespoke E-Okuyucu
                      </span>
                    </div>

                    {}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(0,0,0,0.2)', padding: '6px 16px', borderRadius: '30px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <button
                        onClick={() => setPdfPage(p => Math.max(p - 1, 1))}
                        disabled={pdfPage <= 1}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: pdfPage <= 1 ? 'rgba(255,255,255,0.2)' : '#fff',
                          cursor: pdfPage <= 1 ? 'not-allowed' : 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        ◀ Önceki
                      </button>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)' }}>
                        <span>Sayfa</span>
                        <input
                          type="number"
                          value={pdfPage}
                          min="1"
                          onChange={(e) => {
                            const val = parseInt(e.target.value);
                            if (val > 0) setPdfPage(val);
                          }}
                          style={{
                            width: '46px',
                            background: 'rgba(255,255,255,0.08)',
                            border: '1px solid rgba(255,255,255,0.15)',
                            color: '#fff',
                            textAlign: 'center',
                            borderRadius: '6px',
                            padding: '3px 6px',
                            fontSize: '0.8rem',
                            fontWeight: 'bold',
                            outline: 'none'
                          }}
                        />
                      </div>

                      <button
                        onClick={() => setPdfPage(p => p + 1)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        Sonraki ▶
                      </button>
                    </div>

                    {}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        onClick={togglePdfFullscreen}
                        className="btn-secondary"
                        style={{
                          padding: '8px 14px',
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'rgba(255, 255, 255, 0.02)',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff',
                          cursor: 'pointer'
                        }}
                        title={isPdfFullscreen ? "Normal Ekrana Dön" : "Tam Ekran Yap"}
                      >
                        {isPdfFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
                        <span>{isPdfFullscreen ? "Küçült" : "Tam Ekran"}</span>
                      </button>

                      <a
                        href={getImageUrl(selectedFile.file_url)}
                        download
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary"
                        style={{
                          textDecoration: 'none',
                          padding: '8px 14px',
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          background: 'rgba(255, 255, 255, 0.02)',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: '#fff',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.borderColor = 'var(--accent-rose)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                          e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.06)';
                        }}
                      >
                        <Download size={14} style={{ color: 'var(--accent-gold)' }} />
                        <span>İndir</span>
                      </a>
                    </div>
                  </div>

                  {}
                  <div style={{ position: 'relative', width: '100%', height: isPdfFullscreen ? 'calc(100vh - 74px)' : '65vh', background: '#0e0b10', transition: 'height 0.3s' }}>
                    <iframe
                      key={`${selectedFile.file_id}_${pdfPage}`}
                      src={`${getImageUrl(selectedFile.file_url)}#page=${pdfPage}&toolbar=0&navpanes=0&scrollbar=1`}
                      title={selectedFile.file_title}
                      style={{
                        width: '100%',
                        height: '100%',
                        border: 'none',
                        background: '#0e0b10'
                      }}
                    />
                    
                    {}
                    <img
                      src={logoImg}
                      alt="Watermark"
                      style={{
                        position: 'absolute',
                        bottom: '24px',
                        right: '24px',
                        height: '38px',
                        width: 'auto',
                        opacity: 0.5,
                        pointerEvents: 'none',
                        zIndex: 5,
                        filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.6))'
                      }}
                    />
                  </div>
                </div>
              )}

              {}
              <div style={{ marginTop: '24px' }}>
                <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>{selectedFile.file_title}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                  {selectedFile.file_description || "Bu bölüm için henüz detaylı bir çalışma yönergesi girilmemiştir."}
                </p>
              </div>
            </div>

            {}
            <div
              className="glass-panel"
              style={{
                borderRadius: '16px',
                background: 'rgba(19, 15, 23, 0.4)',
                border: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '520px',
                overflow: 'hidden'
              }}
            >
              <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <h4 style={{ margin: 0, fontSize: '1rem' }}>Eğitim İçeriği ({totalFiles} Bölüm)</h4>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {product.files.map((file, idx) => {
                  const isActive = file.file_id === selectedFile.file_id;
                  const isCompleted = !!completedChapters[file.file_id];
                  
                  return (
                    <div
                      key={file.file_id}
                      onClick={() => handleChapterSelect(file)}
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        background: isActive ? 'rgba(224, 90, 143, 0.1)' : 'transparent',
                        marginBottom: '4px',
                        border: isActive ? '1px solid rgba(224, 90, 143, 0.15)' : '1px solid transparent',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, marginRight: '10px' }}>
                        {}
                        <button
                          onClick={(e) => toggleChapterComplete(file.file_id, e)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: isCompleted ? '#4ade80' : 'var(--text-muted)',
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          <CheckCircle size={18} fill={isCompleted ? 'rgba(74, 222, 128, 0.2)' : 'none'} />
                        </button>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', overflow: 'hidden' }}>
                          <span
                            style={{
                              fontSize: '0.85rem',
                              fontWeight: isActive ? 600 : 500,
                              color: isActive ? 'var(--accent-rose)' : '#fff',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {file.file_title}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            {file.file_type === 'video' ? <Clock size={10} /> : <BookOpen size={10} />}
                            <span>{file.file_type === 'video' ? formatDuration(file.duration_seconds) : 'PDF E-Kitap'}</span>
                          </span>
                        </div>
                      </div>

                      <ChevronRight size={16} style={{ color: 'var(--text-muted)', opacity: isActive ? 1 : 0.4 }} />
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh' }}
    >
      <div className="container">
        <h1 style={{ fontSize: '2.2rem', marginBottom: '10px' }} className="gradient-text">Eğitim Kütüphanem</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '40px' }}>Satın almış olduğunuz tüm eğitim ve dokümanlara bu panelden erişebilirsiniz.</p>

        {purchases.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', borderRadius: '20px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '10px' }}>Kütüphanenizde henüz ürün bulunmuyor</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>Eğitim programlarımıza göz atarak kendinizi geliştirmeye hemen başlayabilirsiniz.</p>
            <Link to="/store" className="btn-primary">Eğitim Mağazasına Git</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px' }}>
            {purchases.map(item => (
              <div
                key={item.product_id}
                className="glass-panel"
                style={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  background: 'var(--bg-tertiary)',
                  display: 'flex',
                  flexDirection: 'column'
                }}
              >
                <div style={{ position: 'relative', width: '100%', height: '160px', overflow: 'hidden' }}>
                  <img
                    src={item.cover_image_url || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"}
                    alt={item.title}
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
                </div>
                
                <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div style={{ marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '6px' }}>{item.title}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Tür: {item.type === 'video' ? 'Video Eğitim' : 'E-Kitap'}
                    </span>
                  </div>

                  <Link
                    to={`/my-library/${item.slug}`}
                    className="btn-primary"
                    style={{ width: '100%', padding: '10px', fontSize: '0.85rem' }}
                  >
                    <Play size={14} fill="#fff" />
                    <span>Eğitime Başla</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};
