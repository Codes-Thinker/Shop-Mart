import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("sm_user"));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (user) localStorage.setItem("sm_user", JSON.stringify(user));
    else localStorage.removeItem("sm_user");
  }, [user]);

  const login = (email) => {
    setUser({
      name: email.split("@")[0],
      email,
      role: email.startsWith("admin") ? "admin" : "user",
    });
  };

  const register = (name, email) => {
    setUser({ name, email, role: "user" });
  };

  const updateProfile = (data) => setUser((u) => (u ? { ...u, ...data } : u));

  const logout = () => setUser(null);

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn: !!user, login, register, updateProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);