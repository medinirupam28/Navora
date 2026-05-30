import {
  startTransition,
  useEffect,
  useState,
} from "react";

import { authApi } from "../lib/api";
import AuthContext from "./auth-context";

const AUTH_STORAGE_KEY = "aiecommerce_auth_token";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(AUTH_STORAGE_KEY));
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem(AUTH_STORAGE_KEY);

      if (!storedToken) {
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await authApi.getCurrentUser(storedToken);
        startTransition(() => {
          setToken(storedToken);
          setUser({
            ...currentUser,
            isAdmin: Boolean(currentUser.isAdmin),
          });
        });
      } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        startTransition(() => {
          setToken(null);
          setUser(null);
        });
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const setSession = (authResponse) => {
    localStorage.setItem(AUTH_STORAGE_KEY, authResponse.token);
    startTransition(() => {
      setToken(authResponse.token);
      setUser({
        _id: authResponse._id,
        name: authResponse.name,
        email: authResponse.email,
        isAdmin: Boolean(authResponse.isAdmin),
      });
    });
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    setSession(data);
    return data;
  };

  const login = async (payload) => {
    const data = await authApi.login(payload);
    setSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    startTransition(() => {
      setToken(null);
      setUser(null);
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isAdmin: Boolean(user?.isAdmin),
        isLoading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthProvider };
