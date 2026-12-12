import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AdminLayout } from './components/layout/AdminLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SmartMatcherPage } from './pages/matcher/SmartMatcherPage';
import { DailyRoutinePage } from './pages/wellness/DailyRoutinePage';
import { ProductDiscoveryPage } from './pages/wellness/ProductDiscoveryPage';
import { ProductComparisonPage } from './pages/intelligence/ProductComparisonPage';
import { ProductDetailPage } from './pages/wellness/ProductDetailPage';
import { KnowledgeHubPage } from './pages/wellness/KnowledgeHubPage';
import { SavedItemsPage } from './pages/wellness/SavedItemsPage';
import { AccountPage } from './pages/account/AccountPage';
import { AdminProductsPage } from './pages/admin/AdminProductsPage';

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            {/* 9 Required Pages */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/matcher" element={<SmartMatcherPage />} />
            <Route path="/routine" element={<DailyRoutinePage />} />
            <Route path="/explorer" element={<ProductDiscoveryPage />} />
            <Route path="/compare" element={<ProductComparisonPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/knowledge" element={<KnowledgeHubPage />} />
            <Route path="/saved" element={<SavedItemsPage />} />
            <Route path="/account" element={<AccountPage />} />

            {/* Auth convenience routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Legacy path redirects */}
            <Route path="/discover" element={<Navigate to="/explorer" replace />} />
            <Route path="/profile" element={<Navigate to="/account" replace />} />
            <Route path="/dashboard" element={<Navigate to="/routine" replace />} />
            <Route path="/application-guide" element={<Navigate to="/knowledge" replace />} />

            {/* Admin Product Catalog Management */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRole="ADMIN">
                  <AdminLayout>
                    <AdminProductsPage />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute allowedRole="ADMIN">
                  <AdminLayout>
                    <AdminProductsPage />
                  </AdminLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
