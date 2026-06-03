import React, { useState, useEffect } from 'react';
import { toast } from '../services/toast';

import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, ShoppingBag, Plus, Minus, Tag, CreditCard,
  MapPin, CheckCircle, ShieldAlert, Award, AlertCircle
} from 'lucide-react';
import { api } from '../services/api';

export const Cart = ({ cartCount, onCartUpdate, user }) => {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [billingName, setBillingName] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const fetchCart = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await api.getCart();
      setCartItems(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
    if (user) {
      setBillingName(`${user.first_name} ${user.last_name}`);
    }
  }, [user]);

  const handleRemove = async (productId) => {
    try {
      await api.removeFromCart(productId);
      onCartUpdate();
      fetchCart();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponCode.trim()) return;
    try {
      const cartTotal = cartItems.reduce((acc, item) => acc + parseFloat(item.subtotal), 0);
      const couponResponse = await requestCouponValidation(couponCode, cartTotal);
      setAppliedCoupon(couponResponse);
    } catch (err) {
      setCouponError(err.message || 'Kupon uygulanamadı.');
    }
  };

  const requestCouponValidation = async (code, total) => {
    const list = await api.adminGetCoupons().catch(() => []);
    const matching = list.find(c => c.code.toUpperCase() === code.toUpperCase() && c.is_active);
    if (!matching) {
      throw new Error("Geçersiz veya süresi dolmuş kupon.");
    }
    if (total < parseFloat(matching.min_purchase)) {
      throw new Error(`Minimum sepet tutarı ₺${matching.min_purchase} olmalıdır.`);
    }
    return matching;
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + parseFloat(item.subtotal), 0);
  };

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0;
    const subtotal = calculateSubtotal();
    if (appliedCoupon.discount_type === 'percentage') {
      return subtotal * (parseFloat(appliedCoupon.discount_value) / 100);
    }
    return Math.min(parseFloat(appliedCoupon.discount_value), subtotal);
  };

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount();
  };

  const handleStartCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!billingAddress.trim()) {
      setCheckoutError('Lütfen fatura adresini doldurun.');
      return;
    }
    setCheckoutError('');
    
    try {
      const order = await api.checkout(billingAddress, appliedCoupon?.code || null);
      setActiveOrder(order);
      setShowPaymentModal(true);
    } catch (err) {
      setCheckoutError(err.message || 'Sipariş oluşturulurken hata oluştu.');
    }
  };

  const handleCompleteMockPayment = async (e) => {
    e.preventDefault();
    if (!activeOrder) return;
    if (!cardNumber || !cardExpiry || !cardCvv) {
      toast.warning("Lütfen tüm kart alanlarını doldurunuz.");
      return;
    }

    setPaymentLoading(true);
    try {
      const result = await api.callbackPayment(activeOrder.order_id, 'success');
      toast.success("Ödemeniz başarıyla alındı! Kütüphanenize yönlendiriliyorsunuz. 🌸");
      onCartUpdate();
      navigate('/dashboard');
    } catch (err) {
      toast.error("Ödeme kaydı başarısız: " + err.message);
    } finally {
      setPaymentLoading(false);
      setShowPaymentModal(false);
    }
  };

  if (!user) {
    return (
      <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}>
        <div style={{ color: 'var(--accent-rose)', display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <ShoppingBag size={32} />
          <h2>Giriş Yapmalısınız</h2>
        </div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Sepetinizdeki ürünleri yönetmek ve satın almak için öncelikle üye girişi yapın.</p>
        <Link to="/auth" className="btn-primary">Giriş / Üye Ol</Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '150px', textAlign: 'center' }}>
        <div className="skeleton" style={{ height: '200px', borderRadius: '16px', marginBottom: '20px' }} />
        <div className="skeleton" style={{ height: '40px', width: '50%' }} />
      </div>
    );
  }

  const subtotal = calculateSubtotal();
  const discount = calculateDiscount();
  const total = calculateTotal();

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh' }}>
      <div className="container">
        <h1 style={{ fontSize: '2.2rem', marginBottom: '40px' }} className="gradient-text">Alışveriş Sepetim</h1>

        {cartItems.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', borderRadius: '20px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '12px' }}>Sepetiniz şu anda boş</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '24px' }}>Hayatınızı dönüştürecek koçluk eğitimleri ve e-kitaplara mağazamızdan ulaşabilirsiniz.</p>
            <Link to="/store" className="btn-primary">Eğitimleri Keşfet</Link>
          </div>
        ) : (
          <div className="cart-layout-grid" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '40px', alignItems: 'start' }}>
            
            {}
            <div>
              {}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '40px' }}>
                {cartItems.map(item => (
                  <div
                    key={item.product_id}
                    className="glass-panel"
                    style={{
                      padding: '20px',
                      borderRadius: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'var(--bg-tertiary)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <img
                        src={item.cover_image_url || "https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=600&fit=crop"}
                        alt={item.product_title}
                        style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '4px' }}>{item.product_title}</h4>
                        <span style={{ fontSize: '0.8rem', color: 'var(--accent-rose)' }}>₺{item.price}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemove(item.product_id)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '6px' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
                      onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {}
              <form onSubmit={handleStartCheckout} className="glass-panel" style={{ padding: '30px', borderRadius: '16px', background: 'rgba(255, 255, 255, 0.02)' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MapPin size={20} style={{ color: 'var(--accent-rose)' }} />
                  <span>Fatura & Teslimat Bilgileri</span>
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Ad Soyad</label>
                    <input
                      type="text"
                      className="form-input"
                      value={billingName}
                      onChange={(e) => setBillingName(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Fatura Adresi</label>
                    <textarea
                      className="form-input"
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      placeholder="Mahalle, sokak, no, il, ilçe..."
                      style={{ height: '90px', resize: 'none' }}
                      required
                    />
                  </div>
                </div>
              </form>

            </div>

            {}
            <div style={{ position: 'sticky', top: '120px' }}>
              <div
                className="glass-panel"
                style={{
                  padding: '30px',
                  borderRadius: '20px',
                  background: 'rgba(19, 15, 23, 0.6)'
                }}
              >
                <h3 style={{ fontSize: '1.2rem', marginBottom: '24px' }}>Sipariş Özeti</h3>

                {}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px', fontSize: '0.9rem', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Ara Toplam</span>
                    <span>₺{subtotal.toFixed(2)}</span>
                  </div>
                  
                  {appliedCoupon && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4ade80' }}>
                      <span>Kupon İndirimi ({appliedCoupon.code})</span>
                      <span>-₺{discount.toFixed(2)}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', fontWeight: 'bold', paddingTop: '10px' }}>
                    <span>Toplam Ödenecek</span>
                    <span className="gradient-text">₺{total.toFixed(2)}</span>
                  </div>
                </div>

                {}
                <div style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
                  <div style={{ position: 'relative', flex: 1 }}>
                    <input
                      type="text"
                      placeholder="İndirim Kodu"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="form-input"
                      style={{ paddingLeft: '36px', fontSize: '0.85rem' }}
                      disabled={!!appliedCoupon}
                    />
                    <Tag size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  </div>
                  <button
                    onClick={handleApplyCoupon}
                    className="btn-secondary"
                    style={{ padding: '0 20px', fontSize: '0.85rem' }}
                    type="button"
                    disabled={!!appliedCoupon}
                  >
                    Uygula
                  </button>
                </div>
                {couponError && <p style={{ color: 'var(--accent-rose)', fontSize: '0.78rem', marginTop: '-20px', marginBottom: '20px' }}>{couponError}</p>}
                {appliedCoupon && <p style={{ color: '#4ade80', fontSize: '0.78rem', marginTop: '-20px', marginBottom: '20px' }}>Kupon başarıyla uygulandı!</p>}

                {}
                <button
                  onClick={handleStartCheckout}
                  className="btn-primary"
                  style={{ width: '100%', padding: '14px', fontSize: '0.95rem' }}
                >
                  <CreditCard size={18} />
                  <span>Güvenli Ödeme Aşamasına Geç</span>
                </button>
                {checkoutError && <p style={{ color: 'var(--accent-rose)', fontSize: '0.8rem', marginTop: '12px', textAlign: 'center' }}>{checkoutError}</p>}

              </div>
            </div>

          </div>
        )}
      </div>

      {}
      {showPaymentModal && activeOrder && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.8)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel"
            style={{
              width: '420px',
              padding: '30px',
              borderRadius: '20px',
              background: 'var(--bg-secondary)',
              border: '1px solid var(--accent-rose)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle size={18} style={{ color: 'var(--accent-rose)' }} />
                <h3 style={{ fontSize: '1.1rem' }}>iyzico Korumalı Ödeme</h3>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                Kapat
              </button>
            </div>

            <div style={{ marginBottom: '20px', padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Sipariş No:</span>
                <span style={{ fontWeight: 'bold' }}>{activeOrder.order_number}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Tutar:</span>
                <span style={{ fontWeight: 'bold', color: 'var(--accent-gold)' }}>₺{parseFloat(activeOrder.total_amount).toFixed(2)}</span>
              </div>
            </div>

            <form onSubmit={handleCompleteMockPayment} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kart Sahibi</label>
                <input
                  type="text"
                  placeholder="Ad Soyad"
                  className="form-input"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kart Numarası</label>
                <input
                  type="text"
                  maxLength="19"
                  placeholder="xxxx xxxx xxxx xxxx"
                  className="form-input"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>S. K. Tarihi</label>
                  <input
                    type="text"
                    maxLength="5"
                    placeholder="AA/YY"
                    className="form-input"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>CVC / CVV</label>
                  <input
                    type="password"
                    maxLength="3"
                    placeholder="xxx"
                    className="form-input"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', padding: '12px', marginTop: '10px' }}
                disabled={paymentLoading}
              >
                {paymentLoading ? 'Ödeme İşleniyor...' : 'Ödemeyi Tamamla'}
              </button>
            </form>

          </motion.div>
        </div>
      )}

    </div>
  );
};
