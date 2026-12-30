import { createContext, useCallback, useEffect, useState } from "react";
import { authService } from "../services/authService";
import { wishlistService } from "../services/travelServices";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem("dy_token"));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("dy_token")));
  const [authError, setAuthError] = useState(null);

  const clearSession = useCallback(() => {
    localStorage.removeItem("dy_token");
    setToken(null);
    setUser(null);
  }, []);

  // Rehydrate logged-in user on initial load if a token is saved
  useEffect(() => {
    let mounted = true;

    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (mounted) {
          setUser(res.data);
          setAuthError(null);
        }
      } catch (err) {
        if (mounted) {
          clearSession();
          setAuthError(err.status === 401 ? "Session expired. Please sign in again." : null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadUser();
    return () => {
      mounted = false;
    };
  }, [token, clearSession]);

  // Listen for global 401 events emitted by Axios interceptor
  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setAuthError("Your session expired. Please sign in again.");
    };

    window.addEventListener("dy:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("dy:unauthorized", handleUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    setAuthError(null);
    const res = await authService.login(credentials);
    const { token: newToken, user: loggedInUser } = res.data;
    localStorage.setItem("dy_token", newToken);
    setToken(newToken);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    setAuthError(null);
    const res = await authService.register(payload);
    const { token: newToken, user: createdUser } = res.data;
    localStorage.setItem("dy_token", newToken);
    setToken(newToken);
    setUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    clearSession();
    setAuthError(null);
  };

  const updateProfile = async (payload) => {
    const res = await authService.updateMe(payload);
    setUser(res.data);
    return res.data;
  };

  const toggleWishlist = async (packageId) => {
    const res = await wishlistService.toggle(packageId);
    setUser((prev) =>
      prev ? { ...prev, wishlist: res.data.wishlist || [] } : prev
    );
    return res.data;
  };

  const isSaved = (packageId) => {
    if (!user?.wishlist || !packageId) return false;
    return user.wishlist.some((id) =>
      typeof id === "string" ? id === packageId : id?._id === packageId
    );
  };

  const value = {
    user,
    token,
    loading,
    authError,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "admin",
    login,
    register,
    logout,
    updateProfile,
    toggleWishlist,
    isSaved,
    setAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
