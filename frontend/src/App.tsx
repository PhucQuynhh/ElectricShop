import { Outlet, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { CartProvider } from './contexts/CartContext'
import HomePage from './pages/HomePage'
import ProductListPage from './pages/ProductListPage'
import ProductDetailPage from './pages/ProductDetailPage'
import CartPage from './pages/CartPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import AccountPage from './pages/AccountPage'
import QuotePage from './pages/QuotePage'
import WarrantyPage from './pages/WarrantyPage'
import AdminLayout from './pages/admin/AdminLayout'
import DashboardPage from './pages/admin/DashboardPage'
import AdminProductsPage from './pages/admin/AdminProductsPage'
import AdminOrdersPage from './pages/admin/AdminOrdersPage'
import AdminQuotesPage from './pages/admin/AdminQuotesPage'
import AdminInvoicesPage from './pages/admin/AdminInvoicesPage'
import AdminSuppliersPage from './pages/admin/AdminSuppliersPage'
import ReceiptPage from './pages/admin/ReceiptPage'
import MovementsPage from './pages/admin/MovementsPage'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route path="/admin" element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
            <Route index element={<DashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="quotes" element={<AdminQuotesPage />} />
            <Route path="invoices" element={<AdminInvoicesPage />} />
            <Route path="suppliers" element={<AdminSuppliersPage />} />
            <Route path="inventory/import" element={<ReceiptPage key="import" type="import" />} />
            <Route path="inventory/export" element={<ReceiptPage key="export" type="export" />} />
            <Route path="inventory/movements" element={<MovementsPage />} />
          </Route>
          <Route element={<Layout><Outlet /></Layout>}>
            <Route path="/" element={<HomePage />} />
            <Route path="/products" element={<ProductListPage />} />
            <Route path="/products/:slug" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
            <Route path="/quote" element={<QuotePage />} />
            <Route path="/warranty" element={<WarrantyPage />} />
            <Route path="*" element={<div className="px-4 py-20 text-center">404 — Không tìm thấy trang</div>} />
          </Route>
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}
