import { useState, useEffect, useContext, createContext } from 'react';
import { logout as apiLogout } from '../../api/auth'; 

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    const initAuth = () => {
      try {
        const saved = localStorage.getItem('mygames_admin_user');
        const parsed = saved ? JSON.parse(saved) : undefined;
        setUser(parsed || null);
      } catch (e) {
        console.warn('Failed to parse auth data', e);
        setUser(null);
      }
    };

    initAuth();
  }, []);

  const login = (userData) => {
    localStorage.setItem('mygames_admin_user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = async () => {
    setIsLoggingOut(true);
    try {
      await apiLogout(); 
    } catch (error) {
      console.warn('Logout request failed (token may be invalid/expired), proceeding with local logout:', error);
    } finally {
      localStorage.removeItem('mygames_admin_user');
      setUser(null);
      setIsLoggingOut(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggingOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
};