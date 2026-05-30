import { useEffect } from "react";

import useAuth from "../hooks/useAuth";
import { navigate } from "../lib/router";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate("/login", { replace: true });
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading || !isAuthenticated) {
    return (
      <section className="auth-status">
        <div className="auth-status__card">
          <p>{isLoading ? "Restoring your session..." : "Redirecting to login..."}</p>
        </div>
      </section>
    );
  }

  return children;
};

export default ProtectedRoute;
