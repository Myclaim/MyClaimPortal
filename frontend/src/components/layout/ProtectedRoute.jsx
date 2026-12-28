import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const CONTENT_EDITOR_HOME = '/super-admin/website-content';
const CONTENT_EDITOR_PATHS = [CONTENT_EDITOR_HOME, '/super-admin/blogs', '/super-admin/media'];
import useAuth from '../../hooks/useAuth';

const ProtectedRoute = ({ children, adminOnly = false, superAdminOnly = false, partnerAllowed = false, contentEditorAllowed = false }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;

  if (!user) {
    return <Navigate to="/login" />;
  }

  // Content editors only work on the website content pages
  // (the portal layout wraps every page, so the Website Content path itself must pass here too,
  // otherwise the redirect would loop)
  if (user.role === 'content_editor') {
    if (contentEditorAllowed || CONTENT_EDITOR_PATHS.some((p) => location.pathname.startsWith(p))) return children;
    return <Navigate to={CONTENT_EDITOR_HOME} replace />;
  }

  // Blocks anyone who is not admin or super_admin, unless partnerAllowed is true and user is partner
  if (adminOnly && !['admin', 'super_admin'].includes(user.role)) {
    return <Navigate to="/" />;
  }

  // Blocks regular admin — only super_admin can access (unless partnerAllowed)
  if (superAdminOnly && user.role !== 'super_admin') {
    if (partnerAllowed && user.role === 'partner') {
      // allow partner
    } else {
      return <Navigate to="/" />;
    }
  }

  return children;
};

export default ProtectedRoute;
