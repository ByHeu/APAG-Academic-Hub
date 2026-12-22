// ==========================================================================
// APAG-SIS-Unified | Role & RBAC Route Guard
// ==========================================================================

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { RbacPermission, UserRole } from '../../types';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  requiredPermission?: RbacPermission;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ allowedRoles, requiredPermission }) => {
  const { user, isLoading, hasPermission } = useAuth();
  const location = useLocation();

  if (isLoading) return null;
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const hasRole = allowedRoles.includes(user.role);
  const hasPerm = requiredPermission ? hasPermission(requiredPermission) : false;

  if (!hasRole && !hasPerm) {
    const fallbackPath =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'advisor'
          ? '/advisor/dashboard'
          : '/student/dashboard';
    return <Navigate to={fallbackPath} replace />;
  }

  return <Outlet />;
};
