import React, { useEffect, useMemo, useState } from 'react';
import { toast } from '../services/toast';

import { motion, AnimatePresence } from 'framer-motion';
import {
  Save, Search, Palette, Image as ImageIcon, Type, ToggleLeft, ToggleRight,
  Layers, Globe, User as UserIcon, Phone, Sparkles, MessageCircle, FileText,
  Award, BookOpen, Volume2, Quote, GripVertical, Eye, EyeOff, Plus, Trash2,
  ChevronRight, AlertCircle, CheckCircle2, Settings, Share2, Tag, Info, Menu, X
} from 'lucide-react';
import { api } from '../services/api';
import { FileUpload } from './FileUpload';


const CATEGORY_TABS = [
  { id: 'site', label: 'Site Ayarları', icon: Globe, hint: 'Logo, ad, açıklama, favicon' },
  { id: 'theme', label: 'Renk Paleti', icon: Palette, hint: 'Marka renkleri & teması' },
  { id: 'sections', label: 'Anasayfa Bölümleri', icon: Layers, hint: 'Sürükle-bırak sıralama & aç/kapat' },
  { id: 'hero', label: 'Hero Bölümü', icon: Sparkles, hint: 'Karşılama başlığı ve CTA' },
  { id: 'about', label: 'Hakkımda', icon: UserIcon, hint: 'Tanıtım metni ve görseller' },
  { id: 'contact', label: 'İletişim', icon: Phone, hint: 'E-posta, telefon, adres' },
  { id: 'social', label: 'Sosyal Medya', icon: Share2, hint: 'Instagram, YouTube...' },
  { id: 'features', label: 'Özellikler', icon: ToggleLeft, hint: 'Chatbot, bildirim vb. aç/kapat' },
  { id: 'triggers', label: 'Tetikleyiciler', icon: Tag, hint: '"Eğer sen de..." maddeleri' },
  { id: 'certificates', label: 'Sertifikalar', icon: Award, hint: 'Sertifika bölüm metinleri' },
  { id: 'courses', label: 'Eğitimler', icon: BookOpen, hint: 'Kurs bölüm metinleri' },
  { id: 'ebooks', label: 'E-Kitaplar', icon: FileText, hint: 'E-Kitap bölüm metinleri' },
  { id: 'audio', label: 'Ses Rehberleri', icon: Volume2, hint: 'Ses serisi metinleri' },
  { id: 'quote', label: 'Kapanış Alıntısı', icon: Quote, hint: 'Anasayfa son CTA' },
  { id: 'footer', label: 'Footer', icon: Type, hint: 'Alt menü yazıları' },
];

const SECTION_ICONS = {
  Sparkles, Award, BookOpen, FileText, Volume2, Quote,
  CheckCircle2, Layers, Globe, UserIcon, Phone, MessageCircle
};

export const CMSEditor = () => {
  const [contents, setContents] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('site');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [draggedSectionIdx, setDraggedSectionIdx] = useState(null);
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionForm, setNewSectionForm] = useState({ section_key: '', title: '', icon: 'Layers' });
  const [showAddField, setShowAddField] = useState(false);
  const [newFieldForm, setNewFieldForm] = useState({
    content_key: '', content_value: '', content_type: 'text', category: 'site', description: ''
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([api.getAdminContent(), api.adminGetSections()]);
      setContents(c);
      setSections(s);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const getDraftValue = (key) => {
    if (drafts.hasOwnProperty(key)) return drafts[key];
    const row = contents.find(c => c.content_key === key);
    return row?.content_value ?? '';
  };

  const setDraft = (key, value) => {
    setDrafts(prev => ({ ...prev, [key]: value }));
  };

  const dirty = Object.keys(drafts).length > 0;

  const visibleFields = useMemo(() => {
    let list = contents.filter(c => c.category === activeTab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.content_key.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
      );
    }
    return list.sort((a, b) => a.sort_order - b.sort_order);
  }, [contents, activeTab, search]);

  const handleSaveAll = async () => {
    if (!dirty) return;
    setSaving(true);
    try {
      const items = Object.entries(drafts).map(([content_key, content_value]) => ({
        content_key,
        content_value: content_value ?? ''
      }));
      await api.bulkUpdateAdminContent(items);
      setContents(prev => prev.map(c =>
        drafts.hasOwnProperty(c.content_key) ? { ...c, content_value: drafts[c.content_key] } : c
      ));
      setDrafts({});
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 2200);
    } catch (err) {
      toast.error("Kaydetme hatası: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    if (!dirty) return;
    if (window.confirm("Yaptığınız değişiklikler kaybolacak. Emin misiniz?")) {
      setDrafts({});
    }
  };

  const handleToggleSection = async (section) => {
    try {
      const updated = await api.adminUpdateSection(section.section_id, { is_enabled: !section.is_enabled });
      setSections(prev => prev.map(s => s.section_id === section.section_id ? updated : s));
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleDeleteSection = async (id) => {
    if (!window.confirm("Bu bölümü silmek istediğinize emin misiniz?")) return;
    try {
      await api.adminDeleteSection(id);
      setSections(prev => prev.filter(s => s.section_id !== id));
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleAddSection = async (e) => {
    e.preventDefault();
    try {
      const created = await api.adminCreateSection({
        section_key: newSectionForm.section_key.toLowerCase().replace(/\s+/g, '_'),
        title: newSectionForm.title,
        icon: newSectionForm.icon,
        is_enabled: true,
        sort_order: sections.length
      });
      setSections(prev => [...prev, created]);
      setShowAddSection(false);
      setNewSectionForm({ section_key: '', title: '', icon: 'Layers' });
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleSectionDragStart = (idx) => setDraggedSectionIdx(idx);

  const handleSectionDrop = async (targetIdx) => {
    if (draggedSectionIdx === null || draggedSectionIdx === targetIdx) {
      setDraggedSectionIdx(null);
      return;
    }
    const list = [...sections];
    const [dragged] = list.splice(draggedSectionIdx, 1);
    list.splice(targetIdx, 0, dragged);
    const sorted = list.map((s, idx) => ({ ...s, sort_order: idx }));
    setSections(sorted);
    setDraggedSectionIdx(null);
    try {
      await api.adminSortSections(sorted.map(s => ({ section_id: s.section_id, sort_order: s.sort_order })));
    } catch (err) {
      toast.error("Sıralama kaydedilemedi: " + err.message);
    }
  };

  const handleAddField = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createAdminContent({
        ...newFieldForm,
        category: activeTab !== 'sections' ? activeTab : newFieldForm.category,
        sort_order: visibleFields.length
      });
      setContents(prev => [...prev, created]);
      setShowAddField(false);
      setNewFieldForm({ content_key: '', content_value: '', content_type: 'text', category: 'site', description: '' });
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  const handleDeleteField = async (key) => {
    if (!window.confirm(`"${key}" alanını silmek istediğinize emin misiniz?`)) return;
    try {
      await api.deleteAdminContent(key);
      setContents(prev => prev.filter(c => c.content_key !== key));
      const newDrafts = { ...drafts };
      delete newDrafts[key];
      setDrafts(newDrafts);
    } catch (err) {
      toast.error("Hata: " + err.message);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '60px', textAlign: 'center', color: 'var(--text-muted)' }}>
        <div className="skeleton" style={{ height: '60px', borderRadius: '10px', marginBottom: '14px' }} />
        <div className="skeleton" style={{ height: '180px', borderRadius: '10px', marginBottom: '14px' }} />
        <div className="skeleton" style={{ height: '180px', borderRadius: '10px' }} />
      </div>
    );
  }

  const activeTabMeta = CATEGORY_TABS.find(t => t.id === activeTab);

  return (
    <div>
      {}
      <div style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '14px', marginBottom: '14px' }}>
          <div>
            <h3 style={{ fontSize: '1.6rem', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '10px' }} className="gradient-text">
              <Sparkles size={22} style={{ color: 'var(--accent-gold)' }} />
              <span>Landing Page İçerik Editörü</span>
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', maxWidth: '640px' }}>
              Sitenizin tüm metinleri, görselleri, renkleri ve sosyal medya bilgilerini buradan yönetin.
              Sol menüden bir kategori seçin, alanları düzenleyin, “Tümünü Kaydet” deyin.
            </p>
          </div>

          {}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            {savedFlash && (
              <motion.span
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '6px 12px', borderRadius: '8px',
                  background: 'rgba(74, 222, 128, 0.1)', color: '#4ade80',
                  fontSize: '0.78rem', fontWeight: 600
                }}
              >
                <CheckCircle2 size={14} /> Kaydedildi
              </motion.span>
            )}
            {dirty && (
              <button
                onClick={handleDiscardChanges}
                style={{
                  padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.08)',
                  background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.78rem'
                }}
              >
                İptal
              </button>
            )}
            <button
              onClick={handleSaveAll}
              disabled={!dirty || saving}
              className="btn-primary"
              style={{
                padding: '10px 22px', fontSize: '0.8rem',
                opacity: (!dirty || saving) ? 0.4 : 1, cursor: (!dirty || saving) ? 'not-allowed' : 'pointer'
              }}
            >
              <Save size={14} />
              <span>{saving ? 'Kaydediliyor...' : `Tümünü Kaydet${dirty ? ` (${Object.keys(drafts).length})` : ''}`}</span>
            </button>
          </div>
        </div>

        {}
        <div style={{ position: 'relative', maxWidth: '420px' }}>
          <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Alan adı veya açıklama ile ara..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ paddingLeft: '40px' }}
          />
        </div>
      </div>

      {}
      <button
        className="cms-sidebar-toggle"
        onClick={() => setMobileSidebarOpen(v => !v)}
        style={{
          display: 'flex',
          alignItems: 'center', gap: '8px',
          padding: '10px 16px', marginBottom: '14px',
          borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)',
          background: 'rgba(255,255,255,0.04)', color: '#fff',
          cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500
        }}
      >
        {mobileSidebarOpen ? <X size={16} /> : <Menu size={16} />}
        <span>{mobileSidebarOpen ? 'Kapat' : 'Kategori Seç'}</span>
      </button>

      {}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileSidebarOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              zIndex: 9998,
              pointerEvents: 'auto'
            }}
          />
        )}
      </AnimatePresence>

      {}
      <div className="cms-layout">

        {}
        <aside
          className={`cms-sidebar${mobileSidebarOpen ? ' open' : ''}`}
          style={{
            position: 'sticky', top: 'calc(var(--header-height) + 20px)',
            display: 'flex', flexDirection: 'column', gap: '4px',
            padding: '10px', borderRadius: '14px',
            background: 'rgba(255,255,255,0.015)',
            border: '1px solid rgba(255,255,255,0.04)'
          }}>
          {CATEGORY_TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const count = tab.id === 'sections'
              ? sections.length
              : contents.filter(c => c.category === tab.id).length;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setMobileSidebarOpen(false); }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 12px', borderRadius: '10px',
                  background: isActive ? 'linear-gradient(135deg, rgba(207,168,100,0.18), rgba(210,140,154,0.10))' : 'transparent',
                  border: isActive ? '1px solid rgba(207,168,100,0.35)' : '1px solid transparent',
                  color: '#fff', cursor: 'pointer', textAlign: 'left',
                  transition: 'all 0.2s',
                  fontSize: '0.82rem'
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <Icon size={15} style={{ color: isActive ? 'var(--accent-gold)' : 'var(--text-muted)', flexShrink: 0 }} />
                <span style={{ flex: 1, fontWeight: isActive ? 600 : 400 }}>{tab.label}</span>
                <span style={{
                  fontSize: '0.68rem', padding: '2px 7px', borderRadius: '8px',
                  background: isActive ? 'rgba(207,168,100,0.2)' : 'rgba(255,255,255,0.04)',
                  color: isActive ? 'var(--accent-gold)' : 'var(--text-muted)'
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </aside>

        {}
        <main style={{ minWidth: 0 }}>
          {}
          <div className="glass-panel" style={{ padding: '20px 24px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            {activeTabMeta && <activeTabMeta.icon size={22} style={{ color: 'var(--accent-gold)' }} />}
            <div style={{ flex: 1 }}>
              <h4 style={{ fontSize: '1.1rem', marginBottom: '2px' }}>{activeTabMeta?.label}</h4>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{activeTabMeta?.hint}</p>
            </div>
            {activeTab !== 'sections' && (
              <button
                onClick={() => { setShowAddField(true); setNewFieldForm(f => ({ ...f, category: activeTab })); }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '6px',
                  padding: '8px 14px', borderRadius: '8px',
                  background: 'rgba(207,168,100,0.1)', border: '1px solid rgba(207,168,100,0.25)',
                  color: 'var(--accent-gold)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600
                }}
              >
                <Plus size={13} />
                <span>Yeni Alan Ekle</span>
              </button>
            )}
          </div>

          {}
          {activeTab === 'sections' && (
            <SectionsManager
              sections={sections}
              draggedIdx={draggedSectionIdx}
              onDragStart={handleSectionDragStart}
              onDrop={handleSectionDrop}
              onToggle={handleToggleSection}
              onDelete={handleDeleteSection}
              onAddClick={() => setShowAddSection(true)}
            />
          )}

          {}
          {activeTab !== 'sections' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {visibleFields.length === 0 ? (
                <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Info size={28} style={{ color: 'var(--accent-gold)', marginBottom: '10px' }} />
                  <p style={{ fontSize: '0.9rem' }}>Bu kategoride henüz alan bulunmuyor.</p>
                  <p style={{ fontSize: '0.78rem', marginTop: '6px' }}>Sağ üstteki “Yeni Alan Ekle” butonu ile alan oluşturabilirsiniz.</p>
                </div>
              ) : (
                visibleFields.map(field => (
                  <ContentFieldEditor
                    key={field.content_key}
                    field={field}
                    value={getDraftValue(field.content_key)}
                    isDirty={drafts.hasOwnProperty(field.content_key)}
                    onChange={(val) => setDraft(field.content_key, val)}
                    onDelete={() => handleDeleteField(field.content_key)}
                  />
                ))
              )}
            </div>
          )}
        </main>
      </div>

      {}
      {activeTab === 'theme' && (
        <ThemePreview contents={contents} drafts={drafts} />
      )}

      {}
      <AnimatePresence>
        {showAddSection && (
          <Modal onClose={() => setShowAddSection(false)} title="Yeni Bölüm Ekle">
            <form onSubmit={handleAddSection} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Field label="Bölüm Anahtarı (kebab/snake_case)">
                <input
                  type="text" className="form-input" required
                  value={newSectionForm.section_key}
                  onChange={(e) => setNewSectionForm(s => ({ ...s, section_key: e.target.value }))}
                  placeholder="newsletter, partners, testimonials..."
                />
              </Field>
              <Field label="Görünen Başlık">
                <input
                  type="text" className="form-input" required
                  value={newSectionForm.title}
                  onChange={(e) => setNewSectionForm(s => ({ ...s, title: e.target.value }))}
                  placeholder="Bültenimize Katıl"
                />
              </Field>
              <Field label="İkon">
                <select
                  className="form-input"
                  value={newSectionForm.icon}
                  onChange={(e) => setNewSectionForm(s => ({ ...s, icon: e.target.value }))}
                >
                  {Object.keys(SECTION_ICONS).map(k => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </Field>
              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                <Plus size={14} />
                <span>Bölümü Ekle</span>
              </button>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      {}
      <AnimatePresence>
        {showAddField && (
          <Modal onClose={() => setShowAddField(false)} title="Yeni İçerik Alanı Ekle">
            <form onSubmit={handleAddField} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <Field label="Anahtar (snake_case)">
                <input
                  type="text" className="form-input" required
                  value={newFieldForm.content_key}
                  onChange={(e) => setNewFieldForm(s => ({ ...s, content_key: e.target.value.toLowerCase().replace(/\s+/g, '_') }))}
                  placeholder="custom_text_field"
                />
              </Field>
              <Field label="Açıklama (Editörde görünür)">
                <input
                  type="text" className="form-input"
                  value={newFieldForm.description}
                  onChange={(e) => setNewFieldForm(s => ({ ...s, description: e.target.value }))}
                  placeholder="Ne için kullanılacağına dair kısa açıklama"
                />
              </Field>
              <Field label="Alan Tipi">
                <select
                  className="form-input"
                  value={newFieldForm.content_type}
                  onChange={(e) => setNewFieldForm(s => ({ ...s, content_type: e.target.value }))}
                >
                  <option value="text">Kısa Metin</option>
                  <option value="textarea">Uzun Metin</option>
                  <option value="html">HTML</option>
                  <option value="url">URL/Bağlantı</option>
                  <option value="number">Sayı</option>
                  <option value="image">Görsel</option>
                  <option value="color">Renk</option>
                  <option value="boolean">Açık/Kapalı (Switch)</option>
                </select>
              </Field>
              <Field label="Kategori">
                <select
                  className="form-input"
                  value={newFieldForm.category}
                  onChange={(e) => setNewFieldForm(s => ({ ...s, category: e.target.value }))}
                >
                  {CATEGORY_TABS.filter(t => t.id !== 'sections').map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </Field>
              <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
                <Plus size={14} />
                <span>Alanı Oluştur</span>
              </button>
            </form>
          </Modal>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 900px) {
          .cms-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};


const ContentFieldEditor = ({ field, value, isDirty, onChange, onDelete }) => {
  const t = field.content_type;

  return (
    <div
      className="glass-panel"
      style={{
        padding: '18px 20px',
        background: isDirty ? 'rgba(207, 168, 100, 0.04)' : 'var(--bg-tertiary)',
        border: isDirty ? '1px solid rgba(207, 168, 100, 0.25)' : '1px solid rgba(255,255,255,0.04)',
        transition: 'all 0.25s'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '14px', marginBottom: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#fff' }}>
              {field.description || field.content_key}
            </span>
            {isDirty && (
              <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(207,168,100,0.18)', color: 'var(--accent-gold)', fontWeight: 700 }}>
                DEĞİŞTİ
              </span>
            )}
          </div>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
            {field.content_key} <span style={{ opacity: 0.5 }}>•</span> {t}
          </span>
        </div>
        <button
          onClick={onDelete}
          title="Bu alanı sil"
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', flexShrink: 0 }}
          onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
          onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
        >
          <Trash2 size={14} />
        </button>
      </div>

      {}
      {t === 'text' && (
        <input type="text" className="form-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {t === 'number' && (
        <input type="number" className="form-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      {t === 'url' && (
        <input type="url" className="form-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://" />
      )}
      {(t === 'textarea' || t === 'html') && (
        <textarea
          className="form-input"
          rows={t === 'html' ? 8 : 4}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ resize: 'vertical', fontFamily: t === 'html' ? 'monospace' : 'inherit', fontSize: t === 'html' ? '0.82rem' : '0.9rem' }}
        />
      )}
      {t === 'image' && (
        <FileUpload value={value} onChange={onChange} accept="image/*" variant="image" label="Görsel Seç" previewSize="md" />
      )}
      {t === 'color' && <ColorPicker value={value} onChange={onChange} />}
      {t === 'boolean' && <SwitchToggle value={value === 'true' || value === true} onChange={(v) => onChange(v ? 'true' : 'false')} />}
    </div>
  );
};


const ColorPicker = ({ value, onChange }) => {
  const safe = value && /^#[0-9a-fA-F]{3,8}$/.test(value) ? value : '#cfa864';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div
        style={{
          width: '52px', height: '40px', borderRadius: '8px',
          border: '2px solid rgba(255,255,255,0.08)', overflow: 'hidden', position: 'relative', cursor: 'pointer'
        }}
      >
        <input
          type="color"
          value={safe}
          onChange={(e) => onChange(e.target.value)}
          style={{
            position: 'absolute', inset: '-4px', width: 'calc(100% + 8px)', height: 'calc(100% + 8px)',
            border: 'none', cursor: 'pointer', background: 'transparent'
          }}
        />
      </div>
      <input
        type="text"
        className="form-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="#cfa864"
        style={{ flex: 1, fontFamily: 'monospace' }}
      />
      <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: value, border: '2px solid rgba(255,255,255,0.05)' }} />
    </div>
  );
};


const SwitchToggle = ({ value, onChange, size = 'lg' }) => {
  const w = size === 'sm' ? 36 : 48;
  const h = size === 'sm' ? 20 : 26;
  const knob = size === 'sm' ? 14 : 20;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <button
        type="button"
        onClick={() => onChange(!value)}
        style={{
          position: 'relative',
          width: `${w}px`, height: `${h}px`,
          borderRadius: `${h}px`,
          background: value ? 'linear-gradient(135deg, var(--accent-gold), var(--accent-rose))' : 'rgba(255,255,255,0.08)',
          border: 'none', cursor: 'pointer',
          transition: 'all 0.25s ease',
          padding: '3px', display: 'inline-flex', alignItems: 'center',
          boxShadow: value ? '0 0 12px rgba(207, 168, 100, 0.4)' : 'none'
        }}
      >
        <span
          style={{
            display: 'block',
            width: `${knob}px`, height: `${knob}px`,
            borderRadius: '50%',
            background: '#fff',
            transform: value ? `translateX(${w - knob - 6}px)` : 'translateX(0)',
            transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.3)'
          }}
        />
      </button>
      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: value ? 'var(--accent-gold)' : 'var(--text-muted)' }}>
        {value ? 'Açık' : 'Kapalı'}
      </span>
    </div>
  );
};


const SectionsManager = ({ sections, draggedIdx, onDragStart, onDrop, onToggle, onDelete, onAddClick }) => {
  return (
    <div className="glass-panel" style={{ padding: '20px', background: 'rgba(255,255,255,0.01)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h4 style={{ fontSize: '1rem', marginBottom: '4px' }}>Anasayfa Bölümleri</h4>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Sürükleyip bırakarak sıralayın. Anasayfada görüntülenmesini istemediklerinizi kapatın.
          </p>
        </div>
        <button
          onClick={onAddClick}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            padding: '8px 14px', borderRadius: '8px',
            background: 'rgba(207,168,100,0.1)', border: '1px solid rgba(207,168,100,0.25)',
            color: 'var(--accent-gold)', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600
          }}
        >
          <Plus size={13} />
          <span>Bölüm Ekle</span>
        </button>
      </div>

      {sections.length === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
          Henüz bölüm eklenmemiş.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {sections.map((section, idx) => {
            const Icon = SECTION_ICONS[section.icon] || Layers;
            return (
              <div
                key={section.section_id}
                draggable
                onDragStart={() => onDragStart(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => onDrop(idx)}
                style={{
                  display: 'flex', alignItems: 'center', gap: '14px',
                  padding: '14px 16px', borderRadius: '10px',
                  background: section.is_enabled ? 'var(--bg-tertiary)' : 'rgba(255,255,255,0.01)',
                  border: `1px solid ${draggedIdx === idx ? 'var(--accent-gold)' : 'rgba(255,255,255,0.04)'}`,
                  opacity: draggedIdx === idx ? 0.4 : 1,
                  cursor: 'grab',
                  transition: 'all 0.2s'
                }}
              >
                <GripVertical size={16} style={{ color: 'var(--text-muted)', cursor: 'grab' }} />

                <div style={{
                  width: '36px', height: '36px', borderRadius: '8px',
                  background: section.is_enabled ? 'rgba(207,168,100,0.12)' : 'rgba(255,255,255,0.03)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Icon size={16} style={{ color: section.is_enabled ? 'var(--accent-gold)' : 'var(--text-muted)' }} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 600, color: section.is_enabled ? '#fff' : 'var(--text-muted)' }}>
                      {section.title}
                    </span>
                    {!section.is_enabled && (
                      <span style={{ fontSize: '0.65rem', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)' }}>
                        Gizli
                      </span>
                    )}
                  </div>
                  <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {section.description || section.section_key}
                  </span>
                </div>

                <SwitchToggle value={section.is_enabled} onChange={() => onToggle(section)} size="sm" />

                <button
                  onClick={() => onDelete(section.section_id)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-rose)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-muted)'}
                  title="Bölümü sil"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};


const ThemePreview = ({ contents, drafts }) => {
  const getVal = (key, fallback) => {
    if (drafts.hasOwnProperty(key)) return drafts[key] || fallback;
    const row = contents.find(c => c.content_key === key);
    return row?.content_value || fallback;
  };

  const primary = getVal('color_primary', '#cfa864');
  const accent = getVal('color_accent', '#d28c9a');
  const bg = getVal('color_bg_primary', '#100e12');
  const text = getVal('color_text_main', '#f5f2f7');

  return (
    <div className="glass-panel" style={{ marginTop: '20px', padding: '24px' }}>
      <h4 style={{ fontSize: '0.95rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Eye size={16} style={{ color: 'var(--accent-gold)' }} /> Canlı Önizleme
      </h4>
      <div style={{
        padding: '30px', borderRadius: '14px',
        background: bg, color: text,
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
        <h2 style={{ fontFamily: 'var(--font-serif)', color: primary, marginBottom: '12px' }}>Başlık Önizlemesi</h2>
        <p style={{ marginBottom: '18px', opacity: 0.85 }}>
          Bu, sitenizin temel arkaplan ve metin renklerini gösteren canlı bir önizlemedir.
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button style={{
            padding: '10px 22px', border: `1px solid ${primary}`, background: 'transparent',
            color: text, borderRadius: '2px', fontSize: '0.82rem', cursor: 'pointer',
            textTransform: 'uppercase', letterSpacing: '0.1em'
          }}>
            Birincil Buton
          </button>
          <button style={{
            padding: '10px 22px', border: 'none', background: accent,
            color: '#fff', borderRadius: '2px', fontSize: '0.82rem', cursor: 'pointer',
            textTransform: 'uppercase', letterSpacing: '0.1em'
          }}>
            Vurgu Buton
          </button>
        </div>
      </div>
    </div>
  );
};


const Modal = ({ onClose, title, children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center',
      justifyContent: 'center', zIndex: 10000, padding: '20px'
    }}
  >
    <motion.div
      initial={{ scale: 0.92, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      onClick={(e) => e.stopPropagation()}
      className="glass-panel"
      style={{ width: '480px', maxWidth: '100%', padding: '28px', background: 'var(--bg-secondary)' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '12px' }}>
        <h4 style={{ fontSize: '1.1rem' }}>{title}</h4>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem' }}>Kapat</button>
      </div>
      {children}
    </motion.div>
  </motion.div>
);


const Field = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '6px' }}>{label}</label>
    {children}
  </div>
);
