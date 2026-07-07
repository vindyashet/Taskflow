import React, { createContext, useState, useEffect, useContext } from 'react';
import API from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('taskflow_token') || null);
  const [loading, setLoading] = useState(true);
  const [isFallbackActive, setIsFallbackActive] = useState(false);

  // Sync token changes to API client and state
  useEffect(() => {
    const initializeAuth = async () => {
      if (token) {
        try {
          const response = await API.get('/auth/profile');
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch profile during auth initialization:', error);
          // If profile fetch fails (e.g. 401), token was already cleared by interceptor
          setUser(null);
          setToken(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    initializeAuth();
  }, [token]);

  // Bind custom events from Axios client
  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setToken(null);
    };

    const handleFallbackActive = (event) => {
      setIsFallbackActive(event.detail);
    };

    window.addEventListener('unauthorized-session-expired', handleSessionExpired);
    window.addEventListener('database-fallback-active', handleFallbackActive);

    return () => {
      window.removeEventListener('unauthorized-session-expired', handleSessionExpired);
      window.removeEventListener('database-fallback-active', handleFallbackActive);
    };
  }, []);

  const register = async (username, email, password) => {
    try {
      const response = await API.post('/auth/register', { username, email, password });
      const { token: receivedToken, user: receivedUser } = response.data;
      
      localStorage.setItem('taskflow_token', receivedToken);
      setToken(receivedToken);
      setUser(receivedUser);
      return { success: true };
    } catch (error) {
      console.error('Registration failed:', error);
      const errorsObj = error.response?.data?.errors || {};
      const errorMessage = error.response?.data?.message || 'Failed to register account';
      return { 
        success: false, 
        message: errorMessage,
        errors: errorsObj
      };
    }
  };

  const login = async (email, password) => {
    try {
      const response = await API.post('/auth/login', { email, password });
      const { token: receivedToken, user: receivedUser } = response.data;
      
      localStorage.setItem('taskflow_token', receivedToken);
      setToken(receivedToken);
      setUser(receivedUser);
      return { success: true };
    } catch (error) {
      console.error('Login failed:', error);
      const errorMessage = error.response?.data?.message || 'Invalid email or password combination';
      return { 
        success: false, 
        message: errorMessage 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('taskflow_token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (username) => {
    try {
      const response = await API.put('/auth/profile', { username });
      setUser(response.data);
      return { success: true };
    } catch (error) {
      console.error('Update profile failed:', error);
      const errorsObj = error.response?.data?.errors || {};
      const errorMessage = error.response?.data?.message || 'Failed to update username';
      return { 
        success: false, 
        message: errorMessage,
        errors: errorsObj
      };
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      loading,
      isFallbackActive,
      register,
      login,
      logout,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
