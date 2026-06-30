// src/context/AuthContext.tsx
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import api from '../services/api';

// ---------- Types ----------
export interface User {
  id: string;
  email: string;
  display_name: string;
  phone: string;
  role: 'admin' | 'landlord' | 'customer';
  fayda_fin?: string;
  cbe_bank_account?: string;
  telebirr_phone?: string;
  cbe_birr_phone?: string;
  id_front?: string | null;
  id_back?: string | null;
  avatar?: string | null;
  is_profile_complete?: boolean;
  pending_changes?: any;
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

// ---------- Context ----------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ---------- Provider ----------
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [appMode, setAppMode] = useState<'demo' | 'api'>('demo');

  // ---------- Load user ----------
  const loadUser = async () => {
    try {
      const token = await SecureStore.getItemAsync('access_token');
      if (token) {
        console.log('[Auth] Token found, fetching user...');
        const userData = await api.getMe();
        setUser(userData);
        console.log('[Auth] User loaded:', userData.display_name);
      } else {
        console.log('[Auth] No token found, user not logged in');
      }
    } catch (err: any) {
      console.log('[Auth] Load user error:', err?.message || err);
      // If token invalid, clear it
      if (err?.response?.status === 401) {
        await SecureStore.deleteItemAsync('access_token');
        await SecureStore.deleteItemAsync('refresh_token');
      }
    } finally {
      setLoading(false);
      console.log('[Auth] Loading finished');
    }
  };

  // ---------- Mount ----------
  useEffect(() => {
    loadUser();

    // Safety net: force loading to false after 5 seconds
    const timeout = setTimeout(() => {
      if (loading) {
        console.warn('[Auth] Load timeout – forcing loading false');
        setLoading(false);
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, []);

  // ---------- Login ----------
  const login = async (credentials: { email: string; password: string }): Promise<User> => {
    setError(null);
    try {
      const { user, access, refresh } = await api.login(credentials);
      await SecureStore.setItemAsync('access_token', access);
      await SecureStore.setItemAsync('refresh_token', refresh);
      setUser(user);
      return user;
    } catch (err: any) {
      const msg = err?.message || 'Login failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  // ---------- Register ----------
  const register = async (payload: any): Promise<User> => {
    setError(null);
    try {
      const { user, access, refresh } = await api.register(payload);
      await SecureStore.setItemAsync('access_token', access);
      await SecureStore.setItemAsync('refresh_token', refresh);
      setUser(user);
      return user;
    } catch (err: any) {
      const msg = err?.message || 'Registration failed';
      setError(msg);
      throw new Error(msg);
    }
  };

  // ---------- Logout ----------
  const logout = async () => {
    await SecureStore.deleteItemAsync('access_token');
    await SecureStore.deleteItemAsync('refresh_token');
    setUser(null);
  };

  // ---------- Update profile ----------
  const updateProfile = async (data: any): Promise<boolean> => {
    setError(null);
    try {
      const updated = await api.updateProfile(data);
      setUser(updated);
      return true;
    } catch (err: any) {
      const msg = err?.message || 'Update failed';
      setError(msg);
      return false;
    }
  };

  // ---------- Clear error ----------
  const clearError = () => setError(null);

  // ---------- Render ----------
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