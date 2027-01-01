import { Routes, Route, Navigate } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from '../components/admin/ProtectedRoute';

import Home from '../pages/customer/Home';
import Products from '../pages/customer/Products';
import ProductDetails from '../pages/customer/ProductDetails';
import Categories from '../pages/customer/Categories';
import Industries from '../pages/customer/Industries';
import Resources from '../pages/customer/Resources';
import AboutUs from '../pages/customer/AboutUs';
import ContactUs from '../pages/customer/ContactUs';
import { PrivacyPolicy, Terms } from '../pages/customer/Legal';
import TaxonomyDetails from '../pages/customer/TaxonomyDetails';

import Login from '../pages/admin/Login';
import Dashboard from '../pages/admin/Dashboard';
import AdminProducts from '../pages/admin/Products';
import AdminCategories from '../pages/admin/Categories';
import AdminIndustries from '../pages/admin/Industries';
import Banners from '../pages/admin/Banners';
import Logos from '../pages/admin/Logos';
import FeaturedProducts from '../pages/admin/FeaturedProducts';
import AdminResources from '../pages/admin/Resources';
import WebsiteContent from '../pages/admin/WebsiteContent';
import AboutUsAdmin from '../pages/admin/AboutUsAdmin';
import ContactInfoAdmin from '../pages/admin/ContactInfoAdmin';
import ContactMessages from '../pages/admin/ContactMessages';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Customer public routes */}
      <Route element={<CustomerLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetails />} />
        <Route path="/product" element={<Navigate to="/products" replace />} />
        
        <Route path="/categories" element={<Categories />} />
        <Route path="/categories/:slug" element={<TaxonomyDetails kind="category" />} />
        <Route path="/category" element={<Navigate to="/categories" replace />} />
        <Route path="/category/:slug" element={<TaxonomyDetails kind="category" />} />

        <Route path="/industries" element={<Industries />} />
        <Route path="/industries/:slug" element={<TaxonomyDetails kind="industry" />} />
        <Route path="/industry" element={<Navigate to="/industries" replace />} />
        <Route path="/industry/:slug" element={<TaxonomyDetails kind="industry" />} />

        <Route path="/resources" element={<Resources />} />
        <Route path="/resource" element={<Navigate to="/resources" replace />} />

        <Route path="/about" element={<AboutUs />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/talk-to-us" element={<ContactUs />} />
        <Route path="/talk" element={<Navigate to="/contact" replace />} />

        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<Terms />} />
      </Route>

      {/* Admin routes */}
      <Route path="/admin/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/products" element={<AdminProducts />} />
        <Route path="/admin/categories" element={<AdminCategories />} />
        <Route path="/admin/industries" element={<AdminIndustries />} />
        <Route path="/admin/banners" element={<Banners />} />
        <Route path="/admin/logos" element={<Logos />} />
        <Route path="/admin/featured" element={<FeaturedProducts />} />
        <Route path="/admin/resources" element={<AdminResources />} />
        <Route path="/admin/about" element={<AboutUsAdmin />} />
        <Route path="/admin/contact-info" element={<ContactInfoAdmin />} />
        <Route path="/admin/content" element={<WebsiteContent />} />
        <Route path="/admin/messages" element={<ContactMessages />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Home />} />
    </Routes>
  );
}

