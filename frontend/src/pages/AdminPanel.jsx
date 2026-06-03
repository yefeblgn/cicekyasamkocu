import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  TrendingUp, Users, ShoppingCart, Video, FileText,
  Settings, Award, Plus, Trash2, Edit, Save, Globe, FolderTree, ArrowLeft,
  Image as ImageIcon, Palette, Layers, MessageCircle, ToggleLeft, Eye, EyeOff,
  GripVertical, Type, Phone, Mail, MapPin, User as UserIcon, Sparkles, Upload,
  Volume2, Music, X
} from 'lucide-react';
import { api, getImageUrl } from '../services/api';
import { FileUpload } from '../components/FileUpload';
import { CMSEditor } from '../components/CMSEditor';
import { toast } from '../services/toast';

export const AdminPanel = ({ user }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('stats');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [orders, setOrders] = useState([]);
  const [contents, setContents] = useState([]);

  const [editingContentKey, setEditingContentKey] = useState(null);
  const [editingContentValue, setEditingContentValue] = useState('');

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    title: '', slug: '', description: '', long_description: '',
    type: 'video', price: 0, cover_image_url: '', preview_video_url: '',
    is_demo: false, is_published: true, duration_minutes: 60
  });

  const [wizardStep, setWizardStep] = useState(1);

  const [selectedProductForFiles, setSelectedProductForFiles] = useState(null);
  const [chapterForm, setChapterForm] = useState({
    file_title: '', file_description: '', file_url: '',
    file_type: 'video', duration_seconds: 0, sort_order: 1, is_free_preview: false
  });

  const [filesList, setFilesList] = useState([]);
  const [contentFormat, setContentFormat] = useState('single_video');
  const [batchUrls, setBatchUrls] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);

  const [singleVideoUrl, setSingleVideoUrl] = useState('');
  const [singleVideoTitle, setSingleVideoTitle] = useState('');
  const [singleVideoDuration, setSingleVideoDuration] = useState('');
  const [singlePdfUrl, setSinglePdfUrl] = useState('');
  const [singlePdfTitle, setSinglePdfTitle] = useState('');

  const loadProductFilesIntoState = (prod) => {
    const files = prod.files || [];
    setFilesList(files);
    
    if (files.length > 0) {
      if (files[0].file_type === 'pdf') {
        setSinglePdfUrl(files[0].file_url);
        setSinglePdfTitle(files[0].file_title);
        setSingleVideoUrl('');
        setSingleVideoTitle('');
        setSingleVideoDuration('');
      } else {
        setSingleVideoUrl(files[0].file_url);
        setSingleVideoTitle(files[0].file_title);
        setSingleVideoDuration(files[0].duration_seconds);
        setSinglePdfUrl('');
        setSinglePdfTitle('');
      }
    } else {
      setSingleVideoUrl('');
      setSingleVideoTitle('');
      setSingleVideoDuration('');
      setSinglePdfUrl('');
      setSinglePdfTitle('');
    }

    if (files.length === 0) {
      if (prod.type === 'ebook') {
        setContentFormat('single_pdf');
      } else if (prod.type === 'bundle') {
        setContentFormat('multi_video');
      } else {
        setContentFormat('single_video');
      }
    } else if (files.length === 1) {
      if (files[0].file_type === 'pdf') {
        setContentFormat('single_pdf');
      } else {
        setContentFormat('single_video');
      }
    } else {
      const isAllImages = files.every(f =>
        (f.file_url && f.file_url.match(/\.(png|jpg|jpeg|webp|gif)/i)) || f.file_type === 'document'
      );
      if (isAllImages) {
        setContentFormat('pages_png');
      } else {
        setContentFormat('multi_video');
      }
    }
  };

  useEffect(() => {
    if (selectedProductForFiles) {
      const files = selectedProductForFiles.files || [];
      setFilesList(files);
      
      if (files.length > 0) {
        if (files[0].file_type === 'pdf') {
          setSinglePdfUrl(files[0].file_url);
          setSinglePdfTitle(files[0].file_title);
          setSingleVideoUrl('');
          setSingleVideoTitle('');
          setSingleVideoDuration('');
        } else {
          setSingleVideoUrl(files[0].file_url);
          setSingleVideoTitle(files[0].file_title);
          setSingleVideoDuration(files[0].duration_seconds);
          setSinglePdfUrl('');
          setSinglePdfTitle('');
        }
      } else {
        setSingleVideoUrl('');
        setSingleVideoTitle('');
        setSingleVideoDuration('');
        setSinglePdfUrl('');
        setSinglePdfTitle('');
      }

      if (files.length === 0) {
        if (selectedProductForFiles.type === 'ebook') {
          setContentFormat('single_pdf');
        } else if (selectedProductForFiles.type === 'bundle') {
          setContentFormat('multi_video');
        } else {
          setContentFormat('single_video');
        }
      } else if (files.length === 1) {
        if (files[0].file_type === 'pdf') {
          setContentFormat('single_pdf');
        } else {
          setContentFormat('single_video');
        }
      } else {
        const isAllImages = files.every(f =>
          f.file_url.match(/\.(png|jpg|jpeg|webp|gif)/i) || f.file_type === 'document'
        );
        if (isAllImages) {
          setContentFormat('pages_png');
        } else {
          setContentFormat('multi_video');
        }
      }
    }
  }, [selectedProductForFiles]);

  const [certificates, setCertificates] = useState([]);
  const [certForm, setCertForm] = useState({ title: '', institute: '', image_url: '' });
  const [editingCert, setEditingCert] = useState(null);

  const [audioGuides, setAudioGuides] = useState([]);
  const [audioForm, setAudioForm] = useState({ title: '', duration_label: '', description: '', audio_url: '', cover_image_url: '' });
  const [editingAudio, setEditingAudio] = useState(null);

  const [couponForm, setCouponForm] = useState({
    code: '', description: '', discount_type: 'percentage', discount_value: 10,
    min_purchase: 0, usage_limit: 100, is_active: true
  });

  const loadAdminData = async () => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    setLoading(true);
    try {
      const statsData = await api.getAdminStats();
      setStats(statsData);

      const prods = await api.getProducts({ sort: 'latest' });
      setProducts(prods);

      const cats = await api.getCategories();
      setCategories(cats);

      const coups = await api.adminGetCoupons();
      setCoupons(coups);

      const ords = await api.adminGetOrders();
      setOrders(ords);

      const cnts = await api.getAdminContent();
      setContents(cnts);

      const certs = await api.adminGetCertificates();
      setCertificates(certs);

      const audios = await api.adminGetAudioGuides();
      setAudioGuides(audios);
    } catch (err) {
      console.error("Admin load data error: ", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [user]);

  const handleSaveContent = async (key) => {
    try {
      await api.updateAdminContent(key, editingContentValue);
      setContents(prev => prev.map(c => c.content_key === key ? { ...c, content_value: editingContentValue } : c));
      setEditingContentKey(null);
      toast.success("İçerik başarıyla güncellendi! 🌸");
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleSaveProduct = async (e) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      if (editingProduct) {
        await api.adminUpdateProduct(editingProduct.product_id, productForm);
      } else {
        await api.adminCreateProduct(productForm);
      }
      setShowProductModal(false);
      setEditingProduct(null);
      setWizardStep(1);
      const prods = await api.getProducts({ sort: 'latest' });
      setProducts(prods);
      toast.success("İşlem başarıyla tamamlandı! 🌸");
    } catch (err) {
      toast.error("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditProductClick = async (prod) => {
    try {
      setLoading(true);
      const detailed = await api.getProduct(prod.slug);
      setEditingProduct(detailed);
      setProductForm({
        title: detailed.title,
        slug: detailed.slug,
        description: detailed.description || '',
        long_description: detailed.long_description || '',
        type: detailed.type,
        price: detailed.price,
        cover_image_url: detailed.cover_image_url || '',
        preview_video_url: detailed.preview_video_url || '',
        is_demo: detailed.is_demo,
        is_published: detailed.is_published,
        duration_minutes: detailed.duration_minutes
      });
      loadProductFilesIntoState(detailed);
      setWizardStep(1);
      setShowProductModal(true);
    } catch (err) {
      toast.error("Eğitim detayları yüklenemedi: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Bu eğitimi silmek istediğinizden emin misiniz? Tüm bağlı bölümler silinecektir.")) return;
    try {
      await api.adminDeleteProduct(id);
      setProducts(prev => prev.filter(p => p.product_id !== id));
      toast.success("Eğitim silindi.");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleNextStepFromStep1 = async (e) => {
    if (e) e.preventDefault();
    if (!productForm.title || !productForm.slug) {
      toast.warning("Lütfen Başlık ve Slug alanlarını doldurun.");
      return;
    }
    try {
      setLoading(true);
      let activeProductObj = null;
      if (editingProduct) {
        const updated = await api.adminUpdateProduct(editingProduct.product_id, productForm);
        const detailed = await api.getProduct(productForm.slug);
        setEditingProduct(detailed);
        loadProductFilesIntoState(detailed);
        activeProductObj = detailed;
      } else {
        const created = await api.adminCreateProduct(productForm);
        const detailed = await api.getProduct(created.slug);
        setEditingProduct(detailed);
        loadProductFilesIntoState(detailed);
        activeProductObj = detailed;
      }
      const prods = await api.getProducts({ sort: 'latest' });
      setProducts(prods);
      
      setFilesList(activeProductObj.files || []);

      setWizardStep(2);
    } catch (err) {
      toast.error("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddChapter = async (e) => {
    e.preventDefault();
    const activeProd = editingProduct || selectedProductForFiles;
    if (!activeProd) return;
    try {
      await api.adminAddProductFile(activeProd.product_id, {
        file_title: chapterForm.file_title,
        file_description: chapterForm.file_description,
        file_url: chapterForm.file_url,
        file_type: chapterForm.file_type,
        duration_seconds: parseInt(chapterForm.duration_seconds),
        sort_order: parseInt(chapterForm.sort_order),
        is_free_preview: chapterForm.is_free_preview,
        file_size_mb: 0.00
      });
      toast.success("Bölüm başarıyla eklendi!");
      setChapterForm({
        file_title: '', file_description: '', file_url: '',
        file_type: 'video', duration_seconds: 0, sort_order: filesList.length + 2, is_free_preview: false
      });
      const updatedProd = await api.getProduct(activeProd.slug);
      if (editingProduct) setEditingProduct(updatedProd);
      if (selectedProductForFiles) setSelectedProductForFiles(updatedProd);
      setFilesList(updatedProd.files || []);
      const prods = await api.getProducts({ sort: 'latest' });
      setProducts(prods);
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleDeleteChapter = async (fileId) => {
    if (!window.confirm("Bölümü silmek istediğinizden emin misiniz?")) return;
    const activeProd = editingProduct || selectedProductForFiles;
    if (!activeProd) return;
    try {
      await api.adminDeleteProductFile(fileId);
      toast.success("Bölüm silindi.");
      const updatedProd = await api.getProduct(activeProd.slug);
      if (editingProduct) setEditingProduct(updatedProd);
      if (selectedProductForFiles) setSelectedProductForFiles(updatedProd);
      setFilesList(updatedProd.files || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = async (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const activeProd = editingProduct || selectedProductForFiles;
    if (!activeProd) return;

    const list = [...filesList];
    const [draggedItem] = list.splice(draggedIndex, 1);
    list.splice(targetIndex, 0, draggedItem);

    const sortedList = list.map((item, idx) => ({
      ...item,
      sort_order: idx + 1
    }));

    setFilesList(sortedList);
    setDraggedIndex(null);

    try {
      const payload = sortedList.map(item => ({
        file_id: item.file_id,
        sort_order: item.sort_order
      }));
      await api.adminBulkSortProductFiles(activeProd.product_id, payload);
    } catch (err) {
      toast.error("Sıralama kaydedilemedi: " + err.message);
    }
  };

  const handleBatchAddPages = async (e) => {
    e.preventDefault();
    const activeProd = editingProduct || selectedProductForFiles;
    if (!batchUrls.trim() || !activeProd) return;

    const urls = batchUrls
      .split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0);

    if (urls.length === 0) return;

    try {
      setLoading(true);
      let currentMaxOrder = filesList.length > 0 ? Math.max(...filesList.map(f => f.sort_order)) : 0;

      for (let i = 0; i < urls.length; i++) {
        const pageNum = filesList.length + i + 1;
        await api.adminAddProductFile(activeProd.product_id, {
          file_title: `Sayfa ${pageNum}`,
          file_description: `Sayfa ${pageNum} görsel içeriği.`,
          file_url: urls[i],
          file_type: 'document',
          duration_seconds: 0,
          sort_order: currentMaxOrder + i + 1,
          is_free_preview: false,
          file_size_mb: 0.00
        });
      }

      toast.success(`${urls.length} adet sayfa başarıyla eklendi!`);
      setBatchUrls('');
      const updatedProd = await api.getProduct(activeProd.slug);
      if (editingProduct) setEditingProduct(updatedProd);
      if (selectedProductForFiles) setSelectedProductForFiles(updatedProd);
      setFilesList(updatedProd.files || []);
    } catch (err) {
      toast.error("Sayfalar eklenirken hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSingleContent = async (type) => {
    const activeProd = editingProduct || selectedProductForFiles;
    if (!activeProd) return;
    
    const urlInput = type === 'video' ? singleVideoUrl : singlePdfUrl;
    const titleInput = type === 'video' ? (singleVideoTitle || "Eğitim Videosu") : (singlePdfTitle || "E-Kitap PDF");
    const durationInput = type === 'video' ? parseInt(singleVideoDuration || 0) : 0;

    if (!urlInput) {
      toast.warning("Lütfen geçerli bir URL girin.");
      return;
    }

    try {
      setLoading(true);
      if (filesList.length > 0) {
        const targetFile = filesList[0];
        await api.adminUpdateProductFile(targetFile.file_id, {
          file_title: titleInput,
          file_description: targetFile.file_description || '',
          file_url: urlInput,
          file_type: type === 'video' ? 'video' : 'pdf',
          duration_seconds: durationInput,
          sort_order: 1,
          is_free_preview: false,
          file_size_mb: 0.00
        });
      } else {
        await api.adminAddProductFile(activeProd.product_id, {
          file_title: titleInput,
          file_description: '',
          file_url: urlInput,
          file_type: type === 'video' ? 'video' : 'pdf',
          duration_seconds: durationInput,
          sort_order: 1,
          is_free_preview: false,
          file_size_mb: 0.00
        });
      }
      toast.success("İçerik başarıyla kaydedildi!");
      const updatedProd = await api.getProduct(activeProd.slug);
      if (editingProduct) setEditingProduct(updatedProd);
      if (selectedProductForFiles) setSelectedProductForFiles(updatedProd);
      setFilesList(updatedProd.files || []);
    } catch (err) {
      toast.error("Hata: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        code: couponForm.code.toUpperCase(),
        description: couponForm.description,
        discount_type: couponForm.discount_type,
        discount_value: parseFloat(couponForm.discount_value),
        min_purchase: parseFloat(couponForm.min_purchase),
        usage_limit: parseInt(couponForm.usage_limit) || null,
        is_active: couponForm.is_active,
        valid_until: null
      };
      await api.adminCreateCoupon(payload);
      toast.info("Kupon oluşturuldu!");
      setCouponForm({
        code: '', description: '', discount_type: 'percentage', discount_value: 10,
        min_purchase: 0, usage_limit: 100, is_active: true
      });
      const coups = await api.adminGetCoupons();
      setCoupons(coups);
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleDeleteCoupon = async (id) => {
    if (!window.confirm("Kuponu silmek istiyor musunuz?")) return;
    try {
      await api.adminDeleteCoupon(id);
      setCoupons(prev => prev.filter(c => c.coupon_id !== id));
      toast.success("Kupon silindi.");
    } catch (err) {
      toast.error(err.message);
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
    { id: 'stats', label: 'Genel Bakış', icon: <TrendingUp size={16} /> },
    { id: 'products', label: 'Eğitim Yönetimi', icon: <Video size={16} /> },
    { id: 'certificates', label: 'Sertifikalar', icon: <Award size={16} /> },
    { id: 'audio', label: 'Ses Rehberleri', icon: <Volume2 size={16} /> },
    { id: 'coupons', label: 'Kupon Tanımları', icon: <Music size={16} /> },
    { id: 'content', label: 'Site İçerik Editörü', icon: <Sparkles size={16} /> },
    { id: 'orders', label: 'Sipariş Kayıtları', icon: <ShoppingCart size={16} /> }
  ];

  return (
    <div style={{ paddingTop: 'calc(var(--header-height) + 40px)', minHeight: '100vh' }}>
      <div className="container">
        <h1 style={{ fontSize: '2.2rem', marginBottom: '10px' }} className="gradient-text">Yönetici Paneli</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '40px' }}>Platform genel içerikleri, siparişler, istatistikler ve eğitim müfredatları yönetimi.</p>

        {}
        <div className="admin-tabs-bar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setSelectedProductForFiles(null); }}
              className={`admin-tab-btn${activeTab === tab.id ? ' active' : ''}`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {}
        <div className="glass-panel admin-panel-body" style={{ padding: '30px', borderRadius: '20px', minHeight: '400px' }}>
          
          {}
          {activeTab === 'stats' && stats && (
            <div>
              {}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                {[
                  { label: "Toplam Gelir", val: `₺${Number(stats.summary.total_revenue || 0).toFixed(2)}`, icon: <TrendingUp size={24} style={{ color: 'var(--accent-gold)' }} /> },
                  { label: "Aktif Öğrenciler", val: stats.summary.active_users, icon: <Users size={24} style={{ color: 'var(--accent-lavender)' }} /> },
                  { label: "Satış İşlemleri", val: stats.summary.completed_orders, icon: <ShoppingCart size={24} style={{ color: 'var(--accent-rose)' }} /> },
                  { label: "Yayınlanan Kurs", val: stats.summary.published_products, icon: <Video size={24} style={{ color: '#4ade80' }} /> }
                ].map((card, i) => (
                  <div key={i} className="glass-panel" style={{ padding: '20px', background: 'var(--bg-tertiary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>{card.label}</span>
                      <span style={{ fontSize: '1.4rem', fontWeight: 'bold' }}>{card.val}</span>
                    </div>
                    {card.icon}
                  </div>
                ))}
              </div>

              {}
              <div className="admin-charts-grid">
                
                {}
                <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-tertiary)' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '20px' }}>Son 30 Gün Satış Dağılımı</h4>
                  {stats.sales_chart.length === 0 ? (
                    <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>Veri bulunmuyor.</div>
                  ) : (
                    <svg viewBox="0 0 500 200" style={{ width: '100%', height: '200px', overflow: 'visible' }}>
                      <defs>
                        <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="var(--accent-rose)" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="var(--accent-rose)" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {}
                      <line x1="0" y1="180" x2="500" y2="180" stroke="rgba(255,255,255,0.06)" />
                      <line x1="0" y1="90" x2="500" y2="90" stroke="rgba(255,255,255,0.06)" />
                      
                      {}
                      {(() => {
                        const maxRev = Math.max(...stats.sales_chart.map(s => s.revenue), 100);
                        const points = stats.sales_chart.map((s, idx) => {
                          const x = (idx / (stats.sales_chart.length - 1 || 1)) * 480 + 10;
                          const y = 180 - (s.revenue / maxRev) * 150;
                          return { x, y, val: s.revenue };
                        });
                        
                        const pathD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                        const areaD = `${pathD} L ${points[points.length-1].x} 180 L ${points[0].x} 180 Z`;
                        
                        return (
                          <>
                            <path d={areaD} fill="url(#chartGrad)" />
                            <path d={pathD} fill="none" stroke="var(--accent-rose)" strokeWidth="3" />
                            {points.map((p, i) => (
                              <circle key={i} cx={p.x} cy={p.y} r="4" fill="var(--accent-gold)" />
                            ))}
                          </>
                        );
                      })()}
                    </svg>
                  )}
                </div>

                {}
                <div className="glass-panel" style={{ padding: '24px', background: 'var(--bg-tertiary)' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '20px' }}>En Çok Tercih Edilen Eğitimler</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    {stats.top_products.map((p, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '10px' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <span style={{ fontWeight: 'bold', color: 'var(--accent-rose)', fontSize: '0.9rem' }}>0{idx+1}</span>
                          <span style={{ fontSize: '0.85rem' }}>{p.title}</span>
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--accent-gold)' }}>{p.sales} Satış</span>
                      </div>
                    ))}
                    {stats.top_products.length === 0 && (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>Satış kaydı henüz bulunmuyor.</p>
                    )}
                  </div>
                </div>

              </div>
            </div>
          )}

          {}
          {activeTab === 'products' && (
            <div>
              {}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '1.25rem', margin: 0 }}>Platform Eğitimleri</h3>
                  <button
                    onClick={() => {
                      setEditingProduct(null);
                      setProductForm({
                        title: '', slug: '', description: '', long_description: '',
                        type: 'video', price: 0, cover_image_url: '', preview_video_url: '',
                        is_demo: false, is_published: true, duration_minutes: 60
                      });
                      setFilesList([]);
                      setWizardStep(1);
                      setShowProductModal(true);
                    }}
                    className="btn-primary"
                    style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                  >
                    <Plus size={16} />
                    <span>Yeni Eğitim Ekle</span>
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                  {products.map(p => (
                    <div key={p.product_id} className="glass-panel" style={{ overflow: 'hidden', background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column' }}>
                      <img src={getImageUrl(p.cover_image_url)} alt={p.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />
                      <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
                        <div>
                          <h4 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: '4px', lineHeight: 1.3 }}>{p.title}</h4>
                          <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', fontWeight: 'bold' }}>
                            ₺{Number(p.price || 0).toFixed(2)}
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={async () => {
                              try {
                                setLoading(true);
                                const detailed = await api.getProduct(p.slug);
                                setEditingProduct(detailed);
                                setProductForm({
                                  title: detailed.title,
                                  slug: detailed.slug,
                                  description: detailed.description || '',
                                  long_description: detailed.long_description || '',
                                  type: detailed.type,
                                  price: detailed.price,
                                  cover_image_url: detailed.cover_image_url || '',
                                  preview_video_url: detailed.preview_video_url || '',
                                  is_demo: detailed.is_demo,
                                  is_published: detailed.is_published,
                                  duration_minutes: detailed.duration_minutes
                                });
                                loadProductFilesIntoState(detailed);
                                setWizardStep(2);
                                setShowProductModal(true);
                              } catch (err) {
                                toast.error("Detaylar yüklenemedi: " + err.message);
                              } finally {
                                setLoading(false);
                              }
                            }}
                            className="btn-secondary"
                            style={{ flex: 1, padding: '6px', fontSize: '0.78rem' }}
                          >
                            Bölümler ({p.files?.length || 0})
                          </button>
                          <button
                            onClick={() => handleEditProductClick(p)}
                            className="btn-secondary"
                            style={{ padding: '6px', color: 'var(--accent-lavender)' }}
                          >
                            <Edit size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.product_id)}
                            className="btn-secondary"
                            style={{ padding: '6px', color: 'var(--accent-rose)' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {}
          {activeTab === 'certificates' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>Sertifika Galerisi</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '30px' }}>
                Anasayfada gösterilen sertifika görsellerini buradan ekleyin, düzenleyin veya kaldırın.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '40px', alignItems: 'start' }} className="admin-coupons-grid">

                {}
                <div className="glass-panel admin-sticky-form" style={{ padding: '24px', background: 'var(--bg-tertiary)', borderRadius: '16px' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '20px', color: editingCert ? 'var(--accent-gold)' : 'var(--accent-rose)' }}>
                    {editingCert ? 'Sertifikayı Düzenle' : 'Yeni Sertifika Ekle'}
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Sertifika Başlığı *</label>
                      <input
                        className="form-input"
                        value={certForm.title}
                        onChange={e => setCertForm(p => ({ ...p, title: e.target.value }))}
                        placeholder="Uluslararası NLP Master Practitioner"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Veren Kurum</label>
                      <input
                        className="form-input"
                        value={certForm.institute}
                        onChange={e => setCertForm(p => ({ ...p, institute: e.target.value }))}
                        placeholder="International NLP Association"
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Sertifika Görseli *</label>
                      <FileUpload
                        value={certForm.image_url}
                        onChange={url => setCertForm(p => ({ ...p, image_url: url }))}
                        accept="image/*"
                        variant="image"
                        label="Sertifika Görseli Yükle"
                        previewSize="sm"
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button
                        className="btn-primary"
                        style={{ flex: 1, padding: '10px' }}
                        onClick={async () => {
                          if (!certForm.title || !certForm.image_url) { toast.warning('Başlık ve görsel zorunludur.'); return; }
                          try {
                            if (editingCert) {
                              const updated = await api.adminUpdateCertificate(editingCert.certificate_id, certForm);
                              setCertificates(p => p.map(c => c.certificate_id === editingCert.certificate_id ? updated : c));
                            } else {
                              const created = await api.adminCreateCertificate({ ...certForm, sort_order: certificates.length });
                              setCertificates(p => [...p, created]);
                            }
                            setCertForm({ title: '', institute: '', image_url: '' });
                            setEditingCert(null);
                          } catch (err) { toast.error(err.message); }
                        }}
                      >
                        {editingCert ? 'Güncelle' : 'Ekle'}
                      </button>
                      {editingCert && (
                        <button
                          className="btn-secondary"
                          style={{ padding: '10px 16px' }}
                          onClick={() => { setEditingCert(null); setCertForm({ title: '', institute: '', image_url: '' }); }}
                        >
                          İptal
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {}
                <div>
                  {certificates.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.06)' }}>
                      <Award size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
                      <p style={{ margin: 0 }}>Henüz sertifika eklenmedi.<br />Soldaki formu kullanarak ekleyin.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {certificates.map((cert, idx) => (
                        <div
                          key={cert.certificate_id}
                          className="glass-panel"
                          style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 18px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}
                        >
                          <img
                            src={getImageUrl(cert.image_url)}
                            alt={cert.title}
                            style={{ width: '60px', height: '42px', objectFit: 'cover', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}
                            onError={e => { e.target.style.display = 'none'; }}
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{cert.title}</p>
                            {cert.institute && <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{cert.institute}</p>}
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                            <button
                              onClick={() => { setEditingCert(cert); setCertForm({ title: cert.title, institute: cert.institute || '', image_url: cert.image_url }); }}
                              className="btn-secondary"
                              style={{ padding: '6px 10px', fontSize: '0.78rem' }}
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={async () => {
                                if (!window.confirm('Bu sertifikayı silmek istiyor musunuz?')) return;
                                try {
                                  await api.adminDeleteCertificate(cert.certificate_id);
                                  setCertificates(p => p.filter(c => c.certificate_id !== cert.certificate_id));
                                } catch (err) { toast.error(err.message); }
                              }}
                              className="btn-secondary"
                              style={{ padding: '6px 10px', color: 'var(--accent-rose)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {}
          {activeTab === 'audio' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '6px' }}>Ses Rehberleri Yönetimi</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '30px' }}>
                "Affet ve Özgürleş" serisindeki ses kayıtlarını buradan ekleyin veya kaldırın.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: '40px', alignItems: 'start' }} className="admin-coupons-grid">

                {}
                <div className="glass-panel admin-sticky-form" style={{ padding: '24px', background: 'var(--bg-tertiary)', borderRadius: '16px' }}>
                  <h4 style={{ fontSize: '1rem', marginBottom: '20px', color: editingAudio ? 'var(--accent-gold)' : 'var(--accent-rose)' }}>
                    {editingAudio ? 'Ses Kaydını Düzenle' : 'Yeni Ses Kaydı Ekle'}
                  </h4>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Başlık *</label>
                      <input
                        className="form-input"
                        value={audioForm.title}
                        onChange={e => setAudioForm(p => ({ ...p, title: e.target.value }))}
                        placeholder="Anneyi affet, içindeki çocuğa sarıl."
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Süre (ör: 18:40)</label>
                      <input
                        className="form-input"
                        value={audioForm.duration_label}
                        onChange={e => setAudioForm(p => ({ ...p, duration_label: e.target.value }))}
                        placeholder="18:40"
                        style={{ maxWidth: '140px' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kısa Açıklama</label>
                      <textarea
                        className="form-input"
                        rows={2}
                        value={audioForm.description}
                        onChange={e => setAudioForm(p => ({ ...p, description: e.target.value }))}
                        placeholder="Bu ses kaydında..."
                        style={{ resize: 'vertical' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Ses Dosyası</label>
                      <FileUpload
                        value={audioForm.audio_url}
                        onChange={url => setAudioForm(p => ({ ...p, audio_url: url }))}
                        accept="audio/*,.mp3,.m4a,.wav,.ogg"
                        variant="document"
                        label="Ses Dosyası Yükle (.mp3 / .m4a)"
                        allowUrlPaste
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Kapak Görseli (opsiyonel)</label>
                      <FileUpload
                        value={audioForm.cover_image_url}
                        onChange={url => setAudioForm(p => ({ ...p, cover_image_url: url }))}
                        accept="image/*"
                        variant="image"
                        label="Kapak Görseli Seç"
                        previewSize="sm"
                      />
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                      <button
                        className="btn-primary"
                        style={{ flex: 1, padding: '10px' }}
                        onClick={async () => {
                          if (!audioForm.title) { toast.warning('Başlık zorunludur.'); return; }
                          try {
                            if (editingAudio) {
                              const updated = await api.adminUpdateAudioGuide(editingAudio.audio_id, audioForm);
                              setAudioGuides(p => p.map(a => a.audio_id === editingAudio.audio_id ? updated : a));
                            } else {
                              const created = await api.adminCreateAudioGuide({ ...audioForm, sort_order: audioGuides.length });
                              setAudioGuides(p => [...p, created]);
                            }
                            setAudioForm({ title: '', duration_label: '', description: '', audio_url: '', cover_image_url: '' });
                            setEditingAudio(null);
                          } catch (err) { toast.error(err.message); }
                        }}
                      >
                        {editingAudio ? 'Güncelle' : 'Ekle'}
                      </button>
                      {editingAudio && (
                        <button
                          className="btn-secondary"
                          style={{ padding: '10px 16px' }}
                          onClick={() => { setEditingAudio(null); setAudioForm({ title: '', duration_label: '', description: '', audio_url: '', cover_image_url: '' }); }}
                        >
                          İptal
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {}
                <div>
                  {audioGuides.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)', background: 'rgba(255,255,255,0.01)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.06)' }}>
                      <Volume2 size={32} style={{ marginBottom: '12px', opacity: 0.3 }} />
                      <p style={{ margin: 0 }}>Henüz ses kaydı eklenmedi.<br />Soldaki formu kullanarak ekleyin.</p>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {audioGuides.map((guide, idx) => (
                        <div
                          key={guide.audio_id}
                          className="glass-panel"
                          style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 18px', background: 'var(--bg-tertiary)', borderRadius: '12px' }}
                        >
                          <div
                            style={{
                              width: '42px', height: '42px', borderRadius: '50%', flexShrink: 0,
                              background: 'linear-gradient(135deg, var(--accent-rose), var(--accent-gold))',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                            }}
                          >
                            <Volume2 size={18} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{guide.title}</p>
                            <div style={{ display: 'flex', gap: '12px', marginTop: '2px' }}>
                              {guide.duration_label && (
                                <span style={{ fontSize: '0.72rem', color: 'var(--accent-gold)' }}>{guide.duration_label}</span>
                              )}
                              {guide.audio_url && (
                                <span style={{ fontSize: '0.72rem', color: 'var(--accent-sage)' }}>● Ses dosyası mevcut</span>
                              )}
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                            <button
                              onClick={() => {
                                setEditingAudio(guide);
                                setAudioForm({
                                  title: guide.title,
                                  duration_label: guide.duration_label || '',
                                  description: guide.description || '',
                                  audio_url: guide.audio_url || '',
                                  cover_image_url: guide.cover_image_url || ''
                                });
                              }}
                              className="btn-secondary"
                              style={{ padding: '6px 10px' }}
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={async () => {
                                if (!window.confirm('Bu ses kaydını silmek istiyor musunuz?')) return;
                                try {
                                  await api.adminDeleteAudioGuide(guide.audio_id);
                                  setAudioGuides(p => p.filter(a => a.audio_id !== guide.audio_id));
                                } catch (err) { toast.error(err.message); }
                              }}
                              className="btn-secondary"
                              style={{ padding: '6px 10px', color: 'var(--accent-rose)' }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {}
          {activeTab === 'coupons' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>İndirim Kuponu Yönetimi</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '40px', alignItems: 'start' }} className="admin-coupons-grid">
                {}
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {coupons.map(c => (
                      <div key={c.coupon_id} className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-tertiary)' }}>
                        <div>
                          <span style={{ fontSize: '1.05rem', fontWeight: 'bold', color: 'var(--accent-rose)' }}>{c.code}</span>
                          <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.description}</span>
                          <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                            Değer: {c.discount_type === 'percentage' ? `%${c.discount_value}` : `₺${c.discount_value}`} | Min Sepet: ₺{c.min_purchase}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteCoupon(c.coupon_id)}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
                          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {}
                <form onSubmit={handleCreateCoupon} className="glass-panel" style={{ padding: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.02)' }}>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '16px', color: 'var(--accent-rose)' }}>Yeni Kupon Kodu Tanımla</h4>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kupon Kodu</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="YENIYIL20"
                        value={couponForm.code}
                        onChange={(e) => setCouponForm(prev => ({ ...prev, code: e.target.value }))}
                        required
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kupon Açıklaması</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Tüm kurslarda %20 indirim"
                        value={couponForm.description}
                        onChange={(e) => setCouponForm(prev => ({ ...prev, description: e.target.value }))}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>İndirim Türü</label>
                        <select
                          className="form-input"
                          value={couponForm.discount_type}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, discount_type: e.target.value }))}
                        >
                          <option value="percentage">Yüzde (%)</option>
                          <option value="fixed">Sabit Tutar (₺)</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>İndirim Değeri</label>
                        <input
                          type="number"
                          className="form-input"
                          value={couponForm.discount_value}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, discount_value: e.target.value }))}
                          required
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Min Sepet Tutarı</label>
                        <input
                          type="number"
                          className="form-input"
                          value={couponForm.min_purchase}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, min_purchase: e.target.value }))}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kullanım Sınırı</label>
                        <input
                          type="number"
                          className="form-input"
                          value={couponForm.usage_limit}
                          onChange={(e) => setCouponForm(prev => ({ ...prev, usage_limit: e.target.value }))}
                        />
                      </div>
                    </div>

                    <button type="submit" className="btn-primary" style={{ width: '100%', padding: '10px' }}>
                      Kuponu Aktifleştir
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {}
          {activeTab === 'content' && (
            <CMSEditor />
          )}

          {}
          {activeTab === 'orders' && (
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '24px' }}>Platform Sipariş Kayıtları</h3>
              {orders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Sipariş kaydı bulunmuyor.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem', textAlign: 'left' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '12px' }}>Sipariş No</th>
                        <th style={{ padding: '12px' }}>Tarih</th>
                        <th style={{ padding: '12px' }}>Tutar</th>
                        <th style={{ padding: '12px' }}>Metot</th>
                        <th style={{ padding: '12px' }}>Ödeme Durumu</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map(o => (
                        <tr key={o.order_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '12px', fontWeight: 'bold' }}>{o.order_number}</td>
                          <td style={{ padding: '12px' }}>{new Date(o.created_at).toLocaleDateString('tr-TR')}</td>
                          <td style={{ padding: '12px', color: 'var(--accent-gold)' }}>₺{Number(o.total_amount || 0).toFixed(2)}</td>
                          <td style={{ padding: '12px' }}>{o.payment_method}</td>
                          <td style={{ padding: '12px' }}>
                            <select
                              value={o.payment_status}
                              onChange={async (e) => {
                                try {
                                  await api.adminUpdateOrderStatus(o.order_id, e.target.value);
                                  toast.info("Sipariş durumu güncellendi!");
                                  const ords = await api.adminGetOrders();
                                  setOrders(ords);
                                } catch (err) {
                                  toast.error(err.message);
                                }
                              }}
                              style={{
                                padding: '4px 8px',
                                borderRadius: '6px',
                                border: '1px solid rgba(255,255,255,0.1)',
                                background: 'var(--bg-tertiary)',
                                color: o.payment_status === 'completed' ? '#4ade80' : 'var(--accent-rose)',
                                fontSize: '0.75rem',
                                fontWeight: 'bold'
                              }}
                            >
                              <option value="pending">Beklemede</option>
                              <option value="completed">Tamamlandı</option>
                              <option value="failed">Başarısız</option>
                              <option value="refunded">İade Edildi</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {}
      {showProductModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
            backdropFilter: 'blur(8px)'
          }}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel modal-inner"
            style={{
              width: wizardStep === 2 ? '900px' : '560px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '30px',
              borderRadius: '24px',
              background: 'var(--bg-secondary)',
              border: '1px solid rgba(255,255,255,0.06)',
              transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
            }}
          >
            {}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
              <h3 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--accent-gold)' }}>
                {editingProduct ? 'Eğitimi Düzenle' : 'Yeni Eğitim Ekle'}
              </h3>
              <button
                onClick={() => { setShowProductModal(false); setEditingProduct(null); setWizardStep(1); }}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem' }}
                onMouseEnter={e => e.target.style.color = 'var(--accent-rose)'}
                onMouseLeave={e => e.target.style.color = 'var(--text-muted)'}
              >
                Kapat
              </button>
            </div>

            {}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '30px', gap: '8px' }}>
              {[
                { step: 1, label: 'Genel Bilgiler' },
                { step: 2, label: 'Eğitim İçeriği' },
                { step: 3, label: 'Yayınla & Bitir' }
              ].map((item, idx) => (
                <React.Fragment key={item.step}>
                  {idx > 0 && <div style={{ flex: 1, height: '2px', background: wizardStep >= item.step ? 'var(--accent-gold)' : 'rgba(255,255,255,0.06)', minWidth: '30px' }} />}
                  <button
                    type="button"
                    disabled={!editingProduct && item.step > 1}
                    onClick={() => setWizardStep(item.step)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: (!editingProduct && item.step > 1) ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      opacity: (!editingProduct && item.step > 1) ? 0.3 : 1
                    }}
                  >
                    <div style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      background: wizardStep === item.step ? 'var(--accent-rose)' : (wizardStep > item.step ? 'var(--accent-gold)' : 'var(--bg-tertiary)'),
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      border: '1px solid ' + (wizardStep === item.step ? 'var(--accent-rose)' : 'rgba(255,255,255,0.1)')
                    }}>
                      {item.step}
                    </div>
                    <span style={{ fontSize: '0.72rem', color: wizardStep === item.step ? 'var(--accent-rose)' : 'var(--text-muted)', fontWeight: 500 }}>
                      {item.label}
                    </span>
                  </button>
                </React.Fragment>
              ))}
            </div>

            {}
            {wizardStep === 1 && (
              <form onSubmit={handleNextStepFromStep1} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Eğitim Başlığı *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={productForm.title}
                      onChange={(e) => setProductForm(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="İleri Düzey Yaşam Koçluğu"
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Slug (URL Linki) *</label>
                    <input
                      type="text"
                      className="form-input"
                      value={productForm.slug}
                      onChange={(e) => setProductForm(prev => ({ ...prev, slug: e.target.value }))}
                      placeholder="ileri-duzey-yasam-koclugu"
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Fiyat (₺)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={productForm.price}
                      onChange={(e) => setProductForm(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
                      required
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Eğitim Türü</label>
                    <select
                      className="form-input"
                      value={productForm.type}
                      onChange={(e) => setProductForm(prev => ({ ...prev, type: e.target.value }))}
                    >
                      <option value="video">Video Eğitim</option>
                      <option value="ebook">E-Kitap</option>
                      <option value="bundle">Paket Program</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ImageIcon size={13} style={{ color: 'var(--accent-gold)' }} />
                    <span>Kapak Fotoğrafı</span>
                  </label>
                  <FileUpload
                    value={productForm.cover_image_url}
                    onChange={(url) => setProductForm(prev => ({ ...prev, cover_image_url: url }))}
                    accept="image/*"
                    variant="image"
                    label="Kapak Görselini Seç"
                    helperText="JPG, PNG veya WebP - 1200x800px önerilir"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Kısa Açıklama</label>
                  <input
                    type="text"
                    className="form-input"
                    value={productForm.description}
                    onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Eğitimin kısa özeti (Kartta görünecek)"
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Uzun Açıklama (HTML / Detaylı Müfredat)</label>
                  <textarea
                    className="form-input"
                    rows="4"
                    value={productForm.long_description}
                    onChange={(e) => setProductForm(prev => ({ ...prev, long_description: e.target.value }))}
                    placeholder="Eğitim detayları, müfredat hedefleri, kimler katılmalı..."
                    style={{ height: '100px', resize: 'vertical' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', paddingTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="checkbox"
                      id="isDemoStep1"
                      checked={productForm.is_demo}
                      onChange={(e) => setProductForm(prev => ({ ...prev, is_demo: e.target.checked }))}
                    />
                    <label htmlFor="isDemoStep1" style={{ fontSize: '0.8rem', cursor: 'pointer' }}>Demo Ürün</label>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Tahmini Süre (Dakika)</label>
                    <input
                      type="number"
                      className="form-input"
                      style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                      value={productForm.duration_minutes}
                      onChange={(e) => setProductForm(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) }))}
                      placeholder="Süre (dk)"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn-primary"
                  style={{ width: '100%', padding: '12px', marginTop: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                >
                  <span>Kaydet ve İçerik Adımına Geç</span>
                  <Plus size={16} />
                </button>
              </form>
            )}

            {}
            {wizardStep === 2 && editingProduct && (
              <div>
                <h4 style={{ fontSize: '1rem', marginBottom: '10px', color: 'var(--accent-rose)' }}>
                  Eğitim Formatı ve İçerik Dosyaları
                </h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: '20px' }}>
                  Eğitiminizin biçimini seçip dosyalarını yükleyin. Dosyaları sürükleyip bırakarak sıralayabilirsiniz.
                </p>

                {}
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px', padding: '4px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  {[
                    { id: 'single_video', label: '🎥 Tek Video' },
                    { id: 'multi_video', label: '📚 Bölümlü Dersler' },
                    { id: 'single_pdf', label: '📄 Tek PDF Dokümanı' },
                    { id: 'pages_png', label: '🖼️ Sayfa Sayfa Görsel' }
                  ].map(fmt => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => setContentFormat(fmt.id)}
                      style={{
                        flex: '1 1 calc(25% - 8px)',
                        padding: '8px 6px',
                        borderRadius: '6px',
                        border: 'none',
                        cursor: 'pointer',
                        textAlign: 'center',
                        fontSize: '0.78rem',
                        fontWeight: 'bold',
                        background: contentFormat === fmt.id ? 'var(--accent-rose)' : 'transparent',
                        color: '#fff',
                        transition: 'all 0.2s'
                      }}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>

                {}
                {contentFormat === 'single_video' && (
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '14px', background: 'rgba(255,255,255,0.01)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Video Ders Başlığı</label>
                          <input
                            type="text"
                            className="form-input"
                            value={singleVideoTitle}
                            onChange={(e) => setSingleVideoTitle(e.target.value)}
                            placeholder="Örn: Yaşam Koçluğuna Giriş"
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Süre (Saniye)</label>
                          <input
                            type="number"
                            className="form-input"
                            value={singleVideoDuration}
                            onChange={(e) => setSingleVideoDuration(e.target.value)}
                            placeholder="3600 (1 Saat)"
                          />
                        </div>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Video Dosyası Yükle</label>
                        <FileUpload
                          value={singleVideoUrl}
                          onChange={(url) => setSingleVideoUrl(url)}
                          onDurationDetect={(secs) => setSingleVideoDuration(secs)}
                          accept="video/*"
                          variant="video"
                          label="Video Seç ve Yükle"
                          previewSize="md"
                        />
                      </div>
                      <button
                        onClick={() => handleSaveSingleContent('video')}
                        className="btn-primary"
                        style={{ padding: '8px 18px', fontSize: '0.8rem', width: '150px' }}
                      >
                        Kaydet
                      </button>
                    </div>
                  </div>
                )}

                {contentFormat === 'single_pdf' && (
                  <div className="glass-panel" style={{ padding: '20px', borderRadius: '14px', background: 'rgba(255,255,255,0.01)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>PDF Başlığı</label>
                        <input
                          type="text"
                          className="form-input"
                          value={singlePdfTitle}
                          onChange={(e) => setSinglePdfTitle(e.target.value)}
                          placeholder="Örn: Çalışma Rehberi ve NLP Kılavuzu"
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px' }}>PDF Dosyası Yükle</label>
                        <FileUpload
                          value={singlePdfUrl}
                          onChange={(url) => setSinglePdfUrl(url)}
                          accept="application/pdf,.pdf"
                          variant="pdf"
                          label="PDF Dosyası Seç"
                        />
                      </div>
                      <button
                        onClick={() => handleSaveSingleContent('pdf')}
                        className="btn-primary"
                        style={{ padding: '8px 18px', fontSize: '0.8rem', width: '150px' }}
                      >
                        Kaydet
                      </button>
                    </div>
                  </div>
                )}

                {contentFormat === 'multi_video' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '20px' }}>
                    {}
                    <div className="glass-panel" style={{ padding: '20px', borderRadius: '14px', background: 'rgba(255,255,255,0.01)', border: '1px dashed rgba(224, 90, 143, 0.2)' }}>
                      <h5 style={{ margin: '0 0 12px 0', fontSize: '0.85rem', color: 'var(--accent-rose)' }}>Yeni Bölüm / Ders Ekle</h5>
                      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '14px', marginBottom: '14px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Bölüm Başlığı</label>
                          <input
                            type="text"
                            className="form-input"
                            value={chapterForm.file_title}
                            onChange={(e) => setChapterForm(p => ({ ...p, file_title: e.target.value }))}
                            placeholder="Giriş: Koçluk İlkeleri"
                            required
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Bölüm Türü</label>
                          <select
                            className="form-input"
                            value={chapterForm.file_type}
                            onChange={(e) => setChapterForm(p => ({ ...p, file_type: e.target.value }))}
                          >
                            <option value="video">Video Dosyası</option>
                            <option value="pdf">PDF E-Kitap/Rehber</option>
                          </select>
                        </div>
                      </div>

                      <div style={{ marginBottom: '14px' }}>
                        <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '6px' }}>Dosya Yükle</label>
                        <FileUpload
                          value={chapterForm.file_url}
                          onChange={(url) => setChapterForm(p => ({ ...p, file_url: url }))}
                          onDurationDetect={(secs) => setChapterForm(p => ({ ...p, duration_seconds: secs }))}
                          accept={chapterForm.file_type === 'video' ? 'video/*' : 'application/pdf,.pdf'}
                          variant={chapterForm.file_type === 'video' ? 'video' : 'pdf'}
                          label={chapterForm.file_type === 'video' ? 'Video Yükle' : 'PDF Yükle'}
                          previewSize="sm"
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                        {chapterForm.file_type === 'video' && (
                          <div>
                            <label style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Süre (Saniye)</label>
                            <input
                              type="number"
                              className="form-input"
                              value={chapterForm.duration_seconds}
                              onChange={(e) => setChapterForm(p => ({ ...p, duration_seconds: e.target.value }))}
                            />
                          </div>
                        )}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', paddingTop: '20px' }}>
                          <input
                            type="checkbox"
                            id="isFreeChapterModal"
                            checked={chapterForm.is_free_preview}
                            onChange={(e) => setChapterForm(p => ({ ...p, is_free_preview: e.target.checked }))}
                          />
                          <label htmlFor="isFreeChapterModal" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Ücretsiz Önizleme</label>
                        </div>
                      </div>

                      <button onClick={handleAddChapter} type="button" className="btn-primary" style={{ padding: '6px 14px', fontSize: '0.78rem' }}>
                        <Plus size={12} />
                        <span>Bölümü Kaydet</span>
                      </button>
                    </div>

                    {}
                    <div>
                      <h5 style={{ margin: '0 0 10px 0', fontSize: '0.85rem', color: 'var(--accent-gold)' }}>Bölümler ({filesList.length})</h5>
                      {filesList.length === 0 ? (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                          Henüz hiçbir bölüm eklenmedi. Yukarıdan ekleyin.
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '250px', overflowY: 'auto' }}>
                          {filesList.map((file, idx) => (
                            <div
                              key={file.file_id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, idx)}
                              onDragOver={handleDragOver}
                              onDrop={(e) => handleDrop(e, idx)}
                              className="glass-panel"
                              style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-tertiary)', border: '1px solid rgba(255,255,255,0.03)', opacity: draggedIndex === idx ? 0.4 : 1 }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span style={{ cursor: 'grab', color: 'var(--text-muted)', fontSize: '0.9rem' }}>☰</span>
                                <span style={{ fontWeight: 'bold', color: 'var(--accent-rose)', fontSize: '0.78rem' }}>#{idx+1}</span>
                                <div>
                                  <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{file.file_title}</span>
                                  <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-muted)' }}>Tür: {file.file_type === 'video' ? 'Video' : 'PDF'}</span>
                                </div>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                {file.is_free_preview && (
                                  <span style={{ background: '#10b981', color: '#fff', padding: '2px 4px', borderRadius: '3px', fontSize: '0.6rem', fontWeight: 'bold' }}>Önizleme</span>
                                )}
                                <button onClick={() => handleDeleteChapter(file.file_id)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {contentFormat === 'pages_png' && (
                  <div>
                    {}
                    <div className="glass-panel" style={{ padding: '20px', borderRadius: '14px', background: 'rgba(255,255,255,0.01)', border: '1px dashed rgba(207, 168, 100, 0.3)', marginBottom: '14px' }}>
                      <label
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                          padding: '16px', borderRadius: '8px', border: '1.5px dashed rgba(207,168,100,0.35)',
                          background: 'linear-gradient(135deg, rgba(207,168,100,0.04), rgba(210,140,154,0.04))',
                          cursor: 'pointer', transition: 'all 0.2s', textAlign: 'center'
                        }}
                      >
                        <Upload size={16} style={{ color: 'var(--accent-gold)' }} />
                        <span style={{ fontSize: '0.78rem', fontWeight: 600 }}>Kitap Sayfa Görsellerini Toplu Yükle (Çoklu Seçim)</span>
                        <input
                          type="file" accept="image/*" multiple style={{ display: 'none' }}
                          onChange={async (e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length === 0) return;
                            setLoading(true);
                            try {
                              let currentMaxOrder = filesList.length > 0 ? Math.max(...filesList.map(f => f.sort_order)) : 0;
                              for (let i = 0; i < files.length; i++) {
                                const uploadRes = await api.adminUploadFile(files[i]);
                                const pageNum = filesList.length + i + 1;
                                await api.adminAddProductFile(editingProduct.product_id, {
                                  file_title: `Sayfa ${pageNum}`,
                                  file_description: `Sayfa ${pageNum} görseli`,
                                  file_url: uploadRes.url,
                                  file_type: 'document',
                                  duration_seconds: 0,
                                  sort_order: currentMaxOrder + i + 1,
                                  is_free_preview: false,
                                  file_size_mb: 0.00
                                });
                              }
                              toast.success(`${files.length} sayfa yüklendi!`);
                              const updatedProd = await api.getProduct(editingProduct.slug);
                              setEditingProduct(updatedProd);
                              setFilesList(updatedProd.files || []);
                            } catch (err) {
                              toast.error("Toplu yükleme hatası: " + err.message);
                            } finally {
                              setLoading(false);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {}
                    <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '6px' }}>
                      {filesList.length === 0 ? (
                        <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center', padding: '30px' }}>Henüz kitap sayfası yüklenmedi.</p>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '14px' }}>
                          {filesList.map((file, idx) => (
                            <div
                              key={file.file_id} draggable
                              onDragStart={(e) => handleDragStart(e, idx)}
                              onDragOver={handleDragOver}
                              onDrop={(e) => handleDrop(e, idx)}
                              className="glass-panel"
                              style={{ padding: '8px', background: 'var(--bg-tertiary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', position: 'relative', opacity: draggedIndex === idx ? 0.3 : 1 }}
                            >
                              <span style={{ position: 'absolute', top: '2px', left: '4px', fontSize: '0.65rem', fontWeight: 'bold', color: 'var(--accent-gold)' }}>#{idx+1}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteChapter(file.file_id)}
                                style={{ position: 'absolute', top: '2px', right: '2px', border: 'none', background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: '3px', cursor: 'pointer', padding: '1px 3px' }}
                              >
                                <X size={10} />
                              </button>
                              <img src={getImageUrl(file.file_url)} alt={file.file_title} style={{ width: '100%', height: '80px', objectFit: 'contain', borderRadius: '4px', marginTop: '12px' }} />
                              <input
                                type="text" className="form-input" style={{ padding: '2px 4px', fontSize: '0.65rem', textAlign: 'center' }}
                                value={file.file_title}
                                onChange={async (e) => {
                                  const val = e.target.value;
                                  setFilesList(p => p.map(f => f.file_id === file.file_id ? { ...f, file_title: val } : f));
                                  try {
                                    await api.adminUpdateProductFile(file.file_id, { ...file, file_title: val });
                                  } catch(err) { console.error(err); }
                                }}
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {}
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '30px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button type="button" onClick={() => setWizardStep(1)} className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.8rem' }}>
                    ⬅ Geri Dön
                  </button>
                  <button type="button" onClick={() => setWizardStep(3)} className="btn-primary" style={{ padding: '8px 18px', fontSize: '0.8rem' }}>
                    Devam Et (Yayınlama) ➔
                  </button>
                </div>
              </div>
            )}

            {}
            {wizardStep === 3 && editingProduct && (
              <div>
                <h4 style={{ fontSize: '1rem', marginBottom: '16px', color: 'var(--accent-rose)' }}>Son Kontrol ve Yayına Alma</h4>
                
                {}
                <div className="glass-panel" style={{ display: 'flex', gap: '16px', padding: '16px', background: 'var(--bg-tertiary)', borderRadius: '16px', marginBottom: '24px' }}>
                  <img
                    src={getImageUrl(productForm.cover_image_url)}
                    alt={productForm.title}
                    style={{ width: '120px', height: '90px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)' }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h5 style={{ margin: '0 0 6px 0', fontSize: '0.95rem', fontWeight: 600 }}>{productForm.title}</h5>
                    <span style={{ fontSize: '0.78rem', color: 'var(--accent-gold)', fontWeight: 'bold', marginBottom: '4px' }}>₺{Number(productForm.price || 0).toFixed(2)}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Tür: {productForm.type === 'video' ? '🎥 Video Eğitim' : productForm.type === 'ebook' ? '📄 E-Kitap' : '📦 Paket Program'}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      İçerik: {
                        contentFormat === 'single_video' ? "1 Video Dersi" :
                        contentFormat === 'single_pdf' ? "1 PDF Dokümanı" :
                        contentFormat === 'pages_png' ? `${filesList.length} Görsel Sayfa` :
                        `${filesList.length} Bölüm Dersi`
                      }
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '30px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                      type="checkbox"
                      id="isPublishedStep3"
                      checked={productForm.is_published}
                      onChange={(e) => setProductForm(prev => ({ ...prev, is_published: e.target.checked }))}
                    />
                    <label htmlFor="isPublishedStep3" style={{ fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>Eğitimi Sitede Hemen Yayına Al</label>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '22px' }}>
                    Eğer yayına alma seçeneğini işaretlerseniz, bu eğitim anında Mağaza sayfasında kullanıcıların satın alımına açılacaktır.
                  </p>
                </div>

                {}
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button type="button" onClick={() => setWizardStep(2)} className="btn-secondary" style={{ padding: '8px 18px', fontSize: '0.8rem' }}>
                    ⬅ Geri Dön
                  </button>
                  <button type="button" onClick={handleSaveProduct} className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                    ✓ Kaydet ve Sihirbazı Bitir
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}

    </div>
  );
};
