// src/context/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  display_name: string;
  phone: string;
  role: 'admin' | 'landlord' | 'customer';
  avatar?: string;
  id_front?: string;
  id_back?: string;
  fayda_fin?: string;
  cbe_bank_account?: string;
  telebirr_phone?: string;
  cbe_birr_phone?: string;
  is_profile_complete: boolean;
  // add other fields as needed
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  appMode: 'demo' | 'api';
  login: (credentials: { email: string; password: string }) => Promise<User>;
  register: (payload: any) => Promise<User>;
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<boolean>;
  clearError: () => void;
  setAppMode: (mode: 'demo' | 'api') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appMode, setAppMode] = useState<'demo' | 'api'>('demo');

  // ---- Load user from token ----
  const loadUser = async () => {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) {
        const userData = await api.getMe();
        setUser(userData);
      }
    } catch (err: any) {
      console.log('Load user error:', err);
      // If token invalid, clear it
      if (err.response?.status === 401) {
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUser();
  }, []);

  // ---- Login ----
  const login = async (credentials: { email: string; password: string }): Promise<User> => {
    setError(null);
    try {
      const { user, access, refresh } = await api.login(credentials);
      await SecureStore.setItemAsync('access_token', access);
      await SecureStore.setItemAsync('refresh_token', refresh);
      setUser(user);
      return user;
    } catch (err: any) {
      setError(err?.message || 'Login failed');
      throw err;
    }
  };

  // ---- Register ----
  const register = async (payload: any): Promise<User> => {
    setError(null);
    try {
      const { user, access, refresh } = await api.register(payload);
      await SecureStore.setItemAsync('access_token', access);
      await SecureStore.setItemAsync('refresh_token', refresh);
      setUser(user);
      return user;
    } catch (err: any) {
      setError(err?.message || 'Registration failed');
      throw err;
    }
  };

  // ---- Logout ----
  const logout = async () => {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
    setUser(null);
  };

 const updateProfile = async (data: any): Promise<boolean> => {
  setError(null);
  try {
    await api.updateProfile(data);
    // ✅ Re‑fetch user data
    await loadUser();
    return true;
  } catch (err: any) {
    setError(err?.message || 'Update failed');
    return false;
  }
};

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        appMode,
        login,
        register,
        logout,
        updateProfile,
        clearError,
        setAppMode,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};