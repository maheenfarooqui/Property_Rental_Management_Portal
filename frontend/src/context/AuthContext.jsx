import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api, { clearToken, getErrorMessage, getToken, saveToken } from "../api/client.js";
import { useToast } from "./ToastContext.jsx";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getToken()));
  const [connectionError, setConnectionError] = useState("");

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
  }, []);

  // After a page refresh only the token is left, so ask the backend who it belongs to
  const restoreSession = useCallback(async () => {
    if (!getToken()) return setChecking(false);
    setChecking(true);
    setConnectionError("");
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.user);
    } catch (error) {
      // An invalid session is handled by the "session-ended" event. Anything else is a server problem.
      if (getToken()) setConnectionError(getErrorMessage(error));
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    const onSessionEnded = (event) => {
      logout();
      toast.error(event.detail || "Please login again");
    };
    window.addEventListener("session-ended", onSessionEnded);
    return () => window.removeEventListener("session-ended", onSessionEnded);
  }, [logout, toast]);

  const value = useMemo(() => {
    const authenticate = async (path, body) => {
      const { data } = await api.post(path, body);
      saveToken(data.token);
      setUser(data.user);
    };
    return {
      user,
      setUser,
      checking,
      connectionError,
      restoreSession,
      logout,
      login: (body) => authenticate("/auth/login", body),
      demoLogin: (role) => authenticate("/auth/demo", { role }),
      register: (body) => authenticate("/auth/register", body),
    };
  }, [user, checking, connectionError, restoreSession, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
