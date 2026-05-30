import "./App.css";

import AdminRoute from "./components/AdminRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import StoreLayout from "./components/StoreLayout";
import { AuthProvider } from "./context/AuthContext";
import { CommerceProvider } from "./context/CommerceContext";
import useAuth from "./hooks/useAuth";
import { useLocationState } from "./lib/router";
import AccountPage from "./pages/AccountPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import CartPage from "./pages/CartPage";
import HomePage from "./pages/HomePage";
import IntelligencePage from "./pages/IntelligencePage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import ProductDetailsPage from "./pages/ProductDetailsPage";
import ProductsPage from "./pages/ProductsPage";
import RegisterPage from "./pages/RegisterPage";
import WishlistPage from "./pages/WishlistPage";

const AppRoutes = () => {
  const { pathname } = useLocationState();
  const { isLoading } = useAuth();
  const productDetailMatch = pathname.match(/^\/products\/([^/]+)$/);
  const orderDetailMatch = pathname.match(/^\/orders\/([^/]+)$/);

  if ((pathname === "/login" || pathname === "/register") && isLoading) {
    return <div className="page-loader">Checking your session...</div>;
  }

  return (
    <StoreLayout>
      {pathname === "/" ? <HomePage /> : null}
      {pathname === "/products" ? <ProductsPage /> : null}
      {pathname === "/ai" ? <IntelligencePage /> : null}
      {productDetailMatch ? <ProductDetailsPage productId={productDetailMatch[1]} /> : null}
      {pathname === "/login" ? <LoginPage /> : null}
      {pathname === "/register" ? <RegisterPage /> : null}
      {pathname === "/cart" ? (
        <ProtectedRoute>
          <CartPage />
        </ProtectedRoute>
      ) : null}
      {pathname === "/wishlist" ? (
        <ProtectedRoute>
          <WishlistPage />
        </ProtectedRoute>
      ) : null}
      {pathname === "/orders" ? (
        <ProtectedRoute>
          <OrderHistoryPage />
        </ProtectedRoute>
      ) : null}
      {orderDetailMatch ? (
        <ProtectedRoute>
          <OrderDetailsPage orderId={orderDetailMatch[1]} />
        </ProtectedRoute>
      ) : null}
      {pathname === "/account" ? (
        <ProtectedRoute>
          <AccountPage />
        </ProtectedRoute>
      ) : null}
      {pathname === "/admin" ? (
        <AdminRoute>
          <AdminDashboardPage />
        </AdminRoute>
      ) : null}
      {!["/", "/products", "/ai", "/login", "/register", "/account", "/cart", "/wishlist", "/orders", "/admin"].includes(pathname) &&
      !productDetailMatch &&
      !orderDetailMatch ? (
        <NotFoundPage />
      ) : null}
    </StoreLayout>
  );
};

const App = () => (
  <AuthProvider>
    <CommerceProvider>
      <AppRoutes />
    </CommerceProvider>
  </AuthProvider>
);

export default App;
