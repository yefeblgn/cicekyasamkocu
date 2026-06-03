import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { registerToastCallback } from '../services/toast';

export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    registerToastCallback((message, type) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type }]);
      
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    });
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const icons = {
    success: <CheckCircle size={18} style={{ color: '#4ade80' }} />,
    error: <AlertCircle size={18} style={{ color: '#e05a8f' }} />, // var(--accent-rose)
    info: <Info size={18} style={{ color: '#cfa864' }} />, // var(--accent-gold)
    warning: <AlertCircle size={18} style={{ color: '#fbbf24' }} />
  };

  const borders = {
    success: '1px solid rgba(74, 222, 128, 0.25)',
    error: '1px solid rgba(224, 90, 143, 0.25)',
    info: '1px solid rgba(207, 168, 100, 0.25)',
    warning: '1px solid rgba(251, 191, 36, 0.25)'
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: '80px',
        right: '24px',
        zIndex: 99999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        pointerEvents: 'none',
        maxWidth: '380px',
        width: 'calc(100% - 48px)'
      }}
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: -20, scale: 0.9, x: 20 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: 30 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            style={{
              pointerEvents: 'auto',
              background: 'rgba(15, 11, 20, 0.88)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: borders[t.type] || '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.6)',
              borderRadius: '14px',
              padding: '14px 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              borderLeft: t.type === 'success' ? '4px solid #4ade80' :
                          t.type === 'error' ? '4px solid #e05a8f' :
                          t.type === 'info' ? '4px solid #cfa864' : '4px solid #fbbf24'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
              {icons[t.type]}
              <span style={{ fontSize: '0.85rem', color: '#fff', fontWeight: 500, lineHeight: '1.4', fontFamily: 'inherit' }}>
                {t.message}
              </span>
            </div>
            
            <button
              onClick={() => removeToast(t.id)}
              style={{
                background: 'none',
                border: 'none',
                color: 'rgba(255,255,255,0.4)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                padding: '4px',
                transition: 'color 0.2s',
                flexShrink: 0
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.4)'}
            >
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
