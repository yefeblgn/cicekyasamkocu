import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Key, Mail, User, Phone, CheckCircle, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';

export const Auth = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    try {
      const { user } = await api.login(loginEmail, loginPassword);
      onLoginSuccess(user);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Hatalı giriş bilgileri. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setInfo('');
    try {
      const { user } = await api.register(firstName, lastName, regEmail, regPhone, regPassword);
      onLoginSuccess(user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Kayıt işlemi başarısız oldu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      style={{
        paddingTop: 'calc(var(--header-height) + 60px)',
        minHeight: '90vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-accent-glow)'
      }}
    >
      <div
        className="glass-panel"
        style={{
          width: '450px',
          padding: '40px',
          borderRadius: '24px',
          border: '1px solid rgba(224, 90, 143, 0.2)',
          background: 'rgba(19, 15, 23, 0.75)'
        }}
      >
        {}
        <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.06)', marginBottom: '30px', paddingBottom: '10px' }}>
          <button
            onClick={() => { setIsLogin(true); setError(''); setInfo(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              color: isLogin ? 'var(--accent-rose)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '1.05rem',
              cursor: 'pointer',
              padding: '8px',
              borderBottom: isLogin ? '2px solid var(--accent-rose)' : '2px solid transparent',
              transition: 'all 0.2s',
              marginBottom: '-12px'
            }}
          >
            Giriş Yap
          </button>
          <button
            onClick={() => { setIsLogin(false); setError(''); setInfo(''); }}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              color: !isLogin ? 'var(--accent-rose)' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '1.05rem',
              cursor: 'pointer',
              padding: '8px',
              borderBottom: !isLogin ? '2px solid var(--accent-rose)' : '2px solid transparent',
              transition: 'all 0.2s',
              marginBottom: '-12px'
            }}
          >
            Kayıt Ol
          </button>
        </div>

        {}
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(224, 90, 143, 0.08)', border: '1px solid rgba(224, 90, 143, 0.2)', padding: '12px 16px', borderRadius: '12px', color: 'var(--accent-rose)', fontSize: '0.85rem', marginBottom: '24px' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(74, 222, 128, 0.08)', border: '1px solid rgba(74, 222, 128, 0.2)', padding: '12px 16px', borderRadius: '12px', color: '#4ade80', fontSize: '0.85rem', marginBottom: '24px' }}>
            <CheckCircle size={18} style={{ flexShrink: 0 }} />
            <span>{info}</span>
          </div>
        )}

        {}
        {isLogin ? (
          <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ position: 'relative' }}>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>E-posta Adresiniz</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Şifreniz</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
                <Key size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Adınız</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ahmet"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Soyadınız</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Yılmaz"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>E-posta Adresi</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  required
                />
                <Mail size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Telefon Numarası</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="5551234567"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                />
                <Phone size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Şifre Belirleyin</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="password"
                  className="form-input"
                  placeholder="En az 6 karakter"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  style={{ paddingLeft: '40px' }}
                  minLength="6"
                  required
                />
                <Key size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', padding: '14px', marginTop: '10px' }}
              disabled={loading}
            >
              {loading ? 'Kayıt Yapılıyor...' : 'Kayıt Ol'}
            </button>
          </form>
        )}

      </div>
    </motion.div>
  );
};
