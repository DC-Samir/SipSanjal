import { useEffect, useRef, useState } from "react";
import { AuthContext } from "./AuthContext";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth";
export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profilePhotoVersion, setProfilePhotoVersion] = useState(0);
  const loginCompleted = useRef(false);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((data) => {
        if (active && !loginCompleted.current) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (active && !loginCompleted.current) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active && !loginCompleted.current) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function login(credentials) {
    const data = await loginUser(credentials);
    loginCompleted.current = true;
    setUser(data.user);
    setLoading(false);
  }
  async function register(details) {
    const data = await registerUser(details);
    loginCompleted.current = true;
    setUser(data.user);
    setLoading(false);
  }
  async function logout() {
    await logoutUser();
    setUser(null);
  }
  function refreshProfilePhoto() {
    setProfilePhotoVersion((version) => version + 1);
  }
  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      register,
      logout,
      profilePhotoVersion,
      refreshProfilePhoto,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
