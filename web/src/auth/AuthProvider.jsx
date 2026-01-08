import { useEffect, useMemo, useRef, useState } from "react";
import { api, setAuthToken } from "../api/http";
import { clearToken, getToken, saveToken } from "./authStorage";
import { AuthContext } from "./AuthContext";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const didBoot = useRef(false);

  async function fetchMe() {
    const res = await api.get("/auth/me");
    setUser(res.data.user);
  }

  async function login(username, password) {
    const res = await api.post("/auth/login", { username, password });
    saveToken(res.data.token);
    setAuthToken(res.data.token);
    setUser(res.data.user);
    return res.data;
  }

  function logout() {
    clearToken();
    setAuthToken(null);
    setUser(null);
  }

  async function changePassword(currentPassword, newPassword) {
    const res = await api.post("/auth/change-password", { currentPassword, newPassword });
    setUser(res.data.user);
    return res.data;
  }

  useEffect(() => {
    if (didBoot.current) return;
    didBoot.current = true;

    (async () => {
      try {
        const token = getToken();
        if (token) {
          setAuthToken(token);
          await fetchMe();
        }
      } catch {
        logout();
      } finally {
        setBooting(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = api.interceptors.response.use(
      (r) => r,
      (err) => {
        const status = err?.response?.status;
        if (status === 401 || status === 403) logout();
        return Promise.reject(err);
      }
    );
    return () => api.interceptors.response.eject(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(
    () => ({ user, booting, login, logout, changePassword }),
    [user, booting]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
