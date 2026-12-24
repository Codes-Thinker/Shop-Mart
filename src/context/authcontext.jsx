import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { apiRequest } from "../api/client";
import { loginUser, logoutUser, refreshSession, registerUser } from "../api/auth";

const AuthContext = createContext(null);
const STORAGE_KEY = "sm_auth";

const readAuth = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

const toAuth = ({ session, user, profile }) => {
  if (!session) return null;

  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    user: {
      id: user.id,
      email: user.email,
      name: profile?.name ?? user.user_metadata?.name,
      phone: profile?.phone ?? "",
      role: profile?.role ?? "user",
    },
  };
};

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readAuth);
  const authRef = useRef(auth);
  const refreshing = useRef(null);
  const user = auth?.user ?? null;

  useEffect(() => {
    if (auth) localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
    else localStorage.removeItem(STORAGE_KEY);
  }, [auth]);

  const saveAuth = useCallback((next) => {
    authRef.current = next;
    setAuth(next);
  }, []);

  const refresh = useCallback(() => {
    if (!refreshing.current) {
      refreshing.current = refreshSession(authRef.current.refreshToken)
        .then((res) => {
          if (!authRef.current) throw new Error("Logged out");
          const session = res.data.session ?? res.data;
          saveAuth({
            ...authRef.current,
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
          });
          return session.access_token;
        })
        .finally(() => {
          refreshing.current = null;
        });
    }
    return refreshing.current;
  }, [saveAuth]);

  const authRequest = useCallback(
    async (path, options = {}) => {
      try {
        return await apiRequest(path, { ...options, token: authRef.current?.accessToken });
      } catch (error) {
        if (error.status !== 401 || !authRef.current) throw error;

        let token;
        try {
          token = await refresh();
        } catch (refreshError) {
          if (refreshError.status === 401) saveAuth(null);
          throw refreshError;
        }

        return apiRequest(path, { ...options, token });
      }
    },
    [refresh, saveAuth]
  );

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    return toAuth(res.data);
  };

  const register = async (name, email, password) => {
    const res = await registerUser({ name, email, password });
    return toAuth(res.data);
  };

  const signIn = (newAuth) => saveAuth(newAuth);

const updateProfile = useCallback(
  (data) => {
    const current = authRef.current;
    if (current) saveAuth({ ...current, user: { ...current.user, ...data } });
  },
  [saveAuth]
);

  const logout = () => {
    const token = authRef.current?.accessToken;
    saveAuth(null);
    if (token) logoutUser(token).catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        authRequest,
        login,
        register,
        signIn,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);