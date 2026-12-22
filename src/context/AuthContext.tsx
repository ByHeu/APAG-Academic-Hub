// ==========================================================================
// APAG-SIS-Unified | Auth Context & RBAC Hook
// ==========================================================================

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AuthService } from '../services/authService';
import { useUnifiedStore } from '../store/useUnifiedStore';
import type { RbacPermission, User } from '../types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSysAdmin: boolean;
  hasPermission: (perm: RbacPermission) => boolean;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  changePassword: (oldPassword: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const staffMembers = useUnifiedStore((s) => s.staffMembers);

  useEffect(() => {
    const session = AuthService.getSession();
    if (session) {
      setUser(session);
    }
    setIsLoading(false);
  }, []);

  const isSysAdmin = Boolean(
    user?.role === 'admin' &&
      (user.isSysAdmin ||
        String(user.username || '').toUpperCase() === 'KHOA01' ||
        String(user.username || '').toLowerCase() === 'admin')
  );

  const hasPermission = useCallback(
    (perm: RbacPermission): boolean => {
      if (!user) return false;
      if (isSysAdmin) return true;
      const staffMatch = staffMembers.find(
        (m) => m.username.toLowerCase() === user.username.toLowerCase()
      );
      if (staffMatch) {
        return staffMatch.permissions.includes(perm);
      }
      if (Array.isArray(user.permissions)) {
        return user.permissions.includes(perm);
      }
      if (user.role === 'advisor') return perm === 'advisor.portal';
      if (user.role === 'admin') return true;
      return false;
    },
    [user, isSysAdmin, staffMembers]
  );

  const login = async (username: string, password: string, rememberMe: boolean = true) => {
    const res = await AuthService.login(username, password);
    if (res.data) {
      setUser(res.data);
      AuthService.setSession(res.data, rememberMe);
      return { success: true };
    }
    return { success: false, error: res.error?.message || 'Đăng nhập không thành công' };
  };

  const logout = () => {
    AuthService.clearSession();
    setUser(null);
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    AuthService.setSession(updated);
  };

  const changePassword = async (oldPassword: string, newPassword: string) => {
    if (!user) return { success: false, message: 'Chưa đăng nhập.' };
    const res = await AuthService.changePassword(user.username, oldPassword, newPassword);
    if (res.success && user.mustChangePassword) {
      updateUser({ mustChangePassword: false });
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isSysAdmin, hasPermission, login, logout, updateUser, changePassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
