import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";

const NotFoundPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section className="auth-status">
      <div className="auth-status__card">
        <p className="eyebrow">404</p>
        <h1>That page drifted outside the catalog grid.</h1>
        <p>We can send you back to the storefront or your account in one click.</p>
        <button
          className="primary-button"
          type="button"
          onClick={() => navigate(isAuthenticated ? "/account" : "/", { replace: true })}
        >
          Go back
        </button>
      </div>
    </section>
  );
};

export default NotFoundPage;
