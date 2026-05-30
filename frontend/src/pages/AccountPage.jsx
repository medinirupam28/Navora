import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";
import AppLink from "../components/AppLink";

const AccountPage = () => {
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <section className="account-shell">
      <div className="account-card">
        <div className="account-card__header">
          <div>
            <p className="eyebrow">Protected Route</p>
            <h1>{user?.name || "Authenticated User"}</h1>
            <p className="account-card__subtitle">
              Your session is active, restored from storage when needed, and ready to support protected product management APIs.
            </p>
          </div>
          <button className="secondary-button" type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div className="account-grid">
          <article className="account-panel">
            <h2>Profile Snapshot</h2>
            <dl className="meta-list">
              <div>
                <dt>Name</dt>
                <dd>{user?.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user?.email}</dd>
              </div>
              <div>
                <dt>User ID</dt>
                <dd>{user?._id}</dd>
              </div>
            </dl>
            <div className="detail-actions">
              <AppLink className="primary-link" to="/products">
                Browse catalog
              </AppLink>
              <AppLink className="secondary-link" to="/orders">
                Order history
              </AppLink>
              {isAdmin ? (
                <AppLink className="secondary-link" to="/admin">
                  Open admin
                </AppLink>
              ) : null}
            </div>
          </article>

          <article className="account-panel account-panel--accent">
            <h2>What’s Working</h2>
            <ul className="status-list">
              <li>Registration creates a hashed user in MongoDB.</li>
              <li>Login returns a JWT and restores access after refresh.</li>
              <li>The current route stays protected until a valid session exists.</li>
              <li>Product creation, updates, and deletes are ready for authenticated requests.</li>
              <li>Logout clears local storage and sends you back to the storefront.</li>
              <li>{isAdmin ? "This account can access the admin dashboard." : "Admin access appears once the account has admin permissions."}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
};

export default AccountPage;
