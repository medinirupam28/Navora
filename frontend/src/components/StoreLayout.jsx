import useAuth from "../hooks/useAuth";
import useCommerce from "../hooks/useCommerce";
import { navigate } from "../lib/router";
import AppLink from "./AppLink";

const StoreLayout = ({ children }) => {
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, wishlist } = useCommerce();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="store-app">
      <header className="site-header">
        <AppLink className="brand-mark" to="/">
          <span className="brand-mark__icon">N</span>
          <span>
            <strong>Navora</strong>
            <small>Discovery Store</small>
          </span>
        </AppLink>

        <nav className="site-nav">
          <AppLink className="site-nav__link" to="/">
            Home
          </AppLink>
          <AppLink className="site-nav__link" to="/products">
            Catalog
          </AppLink>
          <AppLink className="site-nav__link" to="/ai">
            AI Studio
          </AppLink>
          {isAuthenticated ? (
            <>
              <AppLink className="site-nav__link" to="/wishlist">
                Wishlist
                <span className="nav-count">{wishlist.count}</span>
              </AppLink>
              <AppLink className="site-nav__link" to="/cart">
                Cart
                <span className="nav-count">{cart.itemCount}</span>
              </AppLink>
              <AppLink className="site-nav__link" to="/account">
                Account
              </AppLink>
              {isAdmin ? (
                <AppLink className="site-nav__link" to="/admin">
                  Admin
                </AppLink>
              ) : null}
              <button className="site-nav__button" type="button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <AppLink className="site-nav__link" to="/login">
                Login
              </AppLink>
              <AppLink className="primary-link" to="/register">
                Register
              </AppLink>
            </>
          )}
        </nav>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <p>Curated product discovery with MongoDB-backed inventory, live search, and category browsing.</p>
      </footer>
    </div>
  );
};

export default StoreLayout;
