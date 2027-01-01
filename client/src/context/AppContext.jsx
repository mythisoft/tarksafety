import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../services/api';
import {
  DEFAULT_BRAND_SETTINGS,
  DEFAULT_CATALOGUE_CONTENT,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_FOOTER_CONTENT,
  DEFAULT_HOME_CONTENT,
  DEFAULT_NAV_LINKS,
  DEFAULT_WHATSAPP_GREETING,
  DEFAULT_WHATSAPP_NUMBER,
  FALLBACK_BANNERS,
  FALLBACK_CATEGORIES,
  FALLBACK_FEATURED_PRODUCTS,
  FALLBACK_PARTNERS,
  FALLBACK_TESTIMONIALS,
  INDUSTRIES_LIST,
} from '../config/siteConfig';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [partners, setPartners] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [totalProductsCount, setTotalProductsCount] = useState(0);
  const [settings, setSettings] = useState({});

  const refreshPublicData = useCallback(async () => {
    try {
      const [banRes, catsRes, featRes, allProdsRes, partRes, testRes, setRes, aboutRes] =
        await Promise.allSettled([
          apiRequest('/banners/active'),
          apiRequest('/categories'),
          apiRequest('/products?featured=true'),
          apiRequest('/products'),
          apiRequest('/partner-brands'),
          apiRequest('/testimonials'),
          apiRequest('/settings'),
          apiRequest('/about'),
        ]);

      if (banRes.status === 'fulfilled' && Array.isArray(banRes.value)) {
        setBanners(banRes.value);
      }

      if (catsRes.status === 'fulfilled' && Array.isArray(catsRes.value)) {
        setCategories(catsRes.value);
      }
      const featuredList =
        featRes.status === 'fulfilled' && Array.isArray(featRes.value) ? featRes.value : [];
      const allList =
        allProdsRes.status === 'fulfilled' && Array.isArray(allProdsRes.value)
          ? allProdsRes.value
          : [];

      if (allProdsRes.status === 'fulfilled' && Array.isArray(allProdsRes.value)) {
        setTotalProductsCount(allList.length);
      }

      if (
        (featRes.status === 'fulfilled' && Array.isArray(featRes.value)) ||
        (allProdsRes.status === 'fulfilled' && Array.isArray(allProdsRes.value))
      ) {
        const seen = new Set(featuredList.map((p) => p._id || p.slug));
        const merged = [
          ...featuredList,
          ...allList.filter((p) => !seen.has(p._id || p.slug)),
        ];
        setFeaturedProducts(merged.slice(0, 5));
      }
      if (partRes.status === 'fulfilled' && Array.isArray(partRes.value)) {
        setPartners(partRes.value);
      }
      if (testRes.status === 'fulfilled' && Array.isArray(testRes.value)) {
        setTestimonials(testRes.value);
      }
      if (setRes.status === 'fulfilled' && setRes.value) {
        setSettings(setRes.value);
      }
      if (aboutRes.status === 'fulfilled' && Array.isArray(aboutRes.value?.industries)) {
        setIndustries(aboutRes.value.industries);
      }
    } catch {
      // Fallback defaults already populated
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  return (
    <AppContext.Provider
      value={{
        banners,
        categories,
        featuredProducts,
        partners,
        testimonials,
        industries,
        totalProductsCount,
        settings,
        refreshPublicData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
