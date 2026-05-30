import { useEffect } from "react";

import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";

const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAdmin, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !isAdmin)) {
      navigate("/account", { replace: true });
    }
  }, [isAdmin, isAuthenticated, isLoading]);

  if (isLoading || !isAuthenticated || !isAdmin) {
    return (
      <section className="auth-status">
        <div className="auth-status__card">
          <p>{isLoading ? "Checking admin access..." : "Redirecting to your account..."}</p>
        </div>
      </section>
    );
  }

  return children;
};

export default AdminRoute;
