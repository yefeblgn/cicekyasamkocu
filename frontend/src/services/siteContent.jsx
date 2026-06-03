import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getImageUrl } from './api';

const SiteContentContext = createContext({
  content: {},
  sections: [],
  loading: true,
  get: () => '',
  getList: () => [],
  getImage: () => '',
  isEnabled: () => true,
  sectionsOrder: () => [],
  refresh: () => {}
});

export const SiteContentProvider = ({ children }) => {
  const [content, setContent] = useState({});
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const data = await api.getPublicSiteContent();
      setContent(data.content || {});
      setSections(data.sections || []);
    } catch (err) {
      console.warn('Site content load failed:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const get = (key, fallback = '') => {
    const v = content[key];
    return (v === undefined || v === null || v === '') ? fallback : v;
  };

  const getList = (key, fallback = []) => {
    const raw = content[key];
    if (!raw) return fallback;
    return raw.split('|').map(s => s.trim()).filter(Boolean);
  };

  const getImage = (key, fallback = '') => {
    const v = content[key];
    if (!v) return fallback;
    return getImageUrl(v);
  };

  const isEnabled = (key, fallback = true) => {
    const v = content[key];
    if (v === undefined) return fallback;
    return v === 'true' || v === true || v === '1';
  };

  const sectionsOrder = () => sections
    .filter(s => s.is_enabled)
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(s => s.section_key);

  return (
    <SiteContentContext.Provider value={{
      content, sections, loading, get, getList, getImage, isEnabled, sectionsOrder, refresh: load
    }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
