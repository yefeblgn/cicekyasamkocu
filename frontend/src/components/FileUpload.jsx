import React, { useRef, useState } from 'react';
import { Upload, ImageIcon, FileText, Video, X, CheckCircle2, Loader2, Link2 } from 'lucide-react';
import { api, getImageUrl } from '../services/api';

export const FileUpload = ({
  value = '',
  onChange,
  onDurationDetect,
  accept = 'image/*',
  variant = 'image',
  label = 'Dosya Seç',
  allowUrlPaste = true,
  previewSize = 'md',
  helperText = ''
}) => {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const iconMap = {
    image: <ImageIcon size={18} />,
    video: <Video size={18} />,
    pdf: <FileText size={18} />,
    document: <FileText size={18} />
  };

  const previewHeights = { sm: 100, md: 160, lg: 240 };
  const previewH = previewHeights[previewSize] || 160;

  const handleFile = async (file) => {
    if (!file) return;
    setError('');

    if (file.type && file.type.startsWith('video/')) {
      const tempVideo = document.createElement('video');
      tempVideo.preload = 'metadata';
      tempVideo.onloadedmetadata = () => {
        const secs = Math.round(tempVideo.duration);
        if (secs > 0) {
          onDurationDetect?.(secs);
        }
        window.URL.revokeObjectURL(tempVideo.src);
      };
      tempVideo.onerror = () => {
        window.URL.revokeObjectURL(tempVideo.src);
      };
      tempVideo.src = window.URL.createObjectURL(file);
    }

    setUploading(true);
    setProgress(15);
    try {
      const tick = setInterval(() => setProgress(p => Math.min(p + 12, 85)), 200);
      const result = await api.adminUploadFile(file);
      clearInterval(tick);
      setProgress(100);
      onChange?.(result.url);
      setTimeout(() => { setUploading(false); setProgress(0); }, 600);
    } catch (err) {
      setError(err.message || 'Yükleme başarısız.');
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleClear = () => {
    onChange?.('');
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const renderPreview = () => {
    if (!value) return null;
    const url = getImageUrl(value);

    if (variant === 'image') {
      return (
        <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <img src={url} alt="Önizleme" style={{ width: '100%', height: `${previewH}px`, objectFit: 'cover', display: 'block', background: '#000' }} />
          <button
            type="button"
            onClick={handleClear}
            title="Kaldır"
            style={{
              position: 'absolute', top: '8px', right: '8px',
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'rgba(11,9,13,0.75)', border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(6px)'
            }}
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    if (variant === 'video') {
      return (
        <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
          <video src={url} controls style={{ width: '100%', height: `${previewH}px`, background: '#000', objectFit: 'contain' }} />
          <button
            type="button"
            onClick={handleClear}
            title="Kaldır"
            style={{
              position: 'absolute', top: '8px', right: '8px',
              width: '28px', height: '28px', borderRadius: '50%',
              background: 'rgba(11,9,13,0.75)', border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              backdropFilter: 'blur(6px)'
            }}
          >
            <X size={14} />
          </button>
        </div>
      );
    }

    return (
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '14px 16px', borderRadius: '10px',
        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)'
      }}>
        <div style={{
          width: '42px', height: '42px', borderRadius: '8px',
          background: 'rgba(207, 168, 100, 0.12)', color: 'var(--accent-gold)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
        }}>
          {iconMap[variant] || <FileText size={20} />}
        </div>
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <span style={{ display: 'block', fontSize: '0.85rem', color: '#fff', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
            Dosya yüklendi
          </span>
          <a href={url} target="_blank" rel="noreferrer" style={{ fontSize: '0.72rem', color: 'var(--accent-gold)', textDecoration: 'none' }}>
            Önizle / Yeni sekmede aç
          </a>
        </div>
        <button
          type="button"
          onClick={handleClear}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
        >
          <X size={16} />
        </button>
      </div>
    );
  };

  const hasValue = !!value;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {hasValue && renderPreview()}

      {}
      {!hasValue && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: '10px',
            padding: '22px',
            borderRadius: '12px',
            border: '1.5px dashed rgba(207, 168, 100, 0.35)',
            background: 'linear-gradient(135deg, rgba(207,168,100,0.04), rgba(210,140,154,0.04))',
            cursor: uploading ? 'wait' : 'pointer',
            transition: 'all 0.25s ease',
            minHeight: '120px'
          }}
          onMouseEnter={(e) => {
            if (!uploading) {
              e.currentTarget.style.borderColor = 'var(--accent-gold)';
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(207,168,100,0.08), rgba(210,140,154,0.06))';
            }
          }}
          onMouseLeave={(e) => {
            if (!uploading) {
              e.currentTarget.style.borderColor = 'rgba(207, 168, 100, 0.35)';
              e.currentTarget.style.background = 'linear-gradient(135deg, rgba(207,168,100,0.04), rgba(210,140,154,0.04))';
            }
          }}
        >
          {uploading ? (
            <>
              <Loader2 size={28} className="spin-icon" style={{ color: 'var(--accent-gold)' }} />
              <div style={{ width: '100%', maxWidth: '280px' }}>
                <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, var(--accent-gold), var(--accent-rose))', transition: 'width 0.2s' }} />
                </div>
                <span style={{ display: 'block', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Yükleniyor… %{progress}
                </span>
              </div>
            </>
          ) : (
            <>
              <div style={{
                width: '44px', height: '44px', borderRadius: '50%',
                background: 'rgba(207, 168, 100, 0.12)', color: 'var(--accent-gold)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                {iconMap[variant] || <Upload size={18} />}
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.9rem', fontWeight: 600, color: '#fff', marginBottom: '4px' }}>
                  {label}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Buraya tıklayın ya da dosyanızı sürükleyip bırakın
                </span>
              </div>
            </>
          )}
        </div>
      )}

      {}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => handleFile(e.target.files?.[0])}
        style={{ display: 'none' }}
      />

      {}
      {hasValue && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              padding: '8px 14px', borderRadius: '8px',
              background: 'rgba(207, 168, 100, 0.08)', border: '1px solid rgba(207, 168, 100, 0.25)',
              color: 'var(--accent-gold)', fontSize: '0.78rem', fontWeight: 600,
              cursor: 'pointer', transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(207, 168, 100, 0.15)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(207, 168, 100, 0.08)'}
          >
            <Upload size={13} />
            <span>Dosyayı Değiştir</span>
          </button>

          {allowUrlPaste && (
            <button
              type="button"
              onClick={() => setShowUrlInput(s => !s)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                padding: '8px 14px', borderRadius: '8px',
                background: 'transparent', border: '1px solid rgba(255,255,255,0.08)',
                color: 'var(--text-muted)', fontSize: '0.78rem', fontWeight: 500,
                cursor: 'pointer', transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
            >
              <Link2 size={13} />
              <span>{showUrlInput ? 'URL Gizle' : 'URL ile Gir'}</span>
            </button>
          )}
        </div>
      )}

      {}
      {(allowUrlPaste && (showUrlInput || !hasValue)) && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
          <Link2 size={14} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            className="form-input"
            value={value}
            onChange={(e) => {
              const val = e.target.value;
              onChange?.(val);
              if (variant === 'video' && val && (val.startsWith('http') || val.startsWith('/'))) {
                const tempVideo = document.createElement('video');
                tempVideo.preload = 'metadata';
                tempVideo.onloadedmetadata = () => {
                  const secs = Math.round(tempVideo.duration);
                  if (secs > 0) {
                    onDurationDetect?.(secs);
                  }
                };
                tempVideo.src = getImageUrl(val);
              }
            }}
            placeholder="veya doğrudan URL yapıştırın: https://..."
            style={{ fontSize: '0.78rem', padding: '8px 12px', flex: 1, minWidth: 0 }}
          />
        </div>
      )}

      {helperText && (
        <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{helperText}</span>
      )}

      {error && (
        <span style={{ fontSize: '0.78rem', color: 'var(--accent-rose)' }}>⚠ {error}</span>
      )}

      <style>{`
        .spin-icon { animation: spin 1s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};
