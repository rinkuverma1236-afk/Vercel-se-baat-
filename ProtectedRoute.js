import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';
import { Shield, Loader2 } from 'lucide-react';

const ProtectedRoute = ({ children }) => {
  const { user, token, isLoading, isAuthenticated } = useAuthStore();
  const location = useLocation();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Simulate a small delay for better UX
    const timer = setTimeout(() => {
      setIsCheckingAuth(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // If not authenticated and not on login page, show toast
    if (!isLoading && !isCheckingAuth && !isAuthenticated() && location.pathname !== '/login') {
      toast.error('Please login to access this page', {
        id: 'auth-required',
        duration: 3000,
      });
    }
  }, [isLoading, isCheckingAuth, isAuthenticated, location.pathname]);

  // Show loading state while checking authentication
  if (isLoading || isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#020617] to-[#0f172a] flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-slate-800 rounded-full"></div>
          <div className="w-20 h-20 border-4 border-amber-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
          <Shield className="w-8 h-8 text-amber-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="mt-6 text-center">
          <h3 className="text-xl font-bold text-white mb-2">Checking Authentication</h3>
          <p className="text-slate-400">Verifying your session...</p>
          <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Loading secure content</span>
          </div>
        </div>
      </div>
    );
  }

  // Check if user is authenticated
  if (!isAuthenticated()) {
    console.log('🔒 ProtectedRoute: User not authenticated, redirecting to login');
    console.log('📊 Auth State:', {
      hasUser: !!user,
      hasToken: !!token,
      path: location.pathname
    });
    
    // Store the attempted location for redirect after login
    const from = location.pathname + location.search;
    sessionStorage.setItem('redirectAfterLogin', from);
    
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check if user email is verified (optional feature)
  if (user && user.emailVerified === false && location.pathname !== '/verify-email') {
    toast('Please verify your email to access all features', {
      icon: '✉️',
      duration: 4000,
    });
    return <Navigate to="/verify-email" state={{ from: location }} replace />;
  }

  // Check if user needs to complete KYC (optional feature)
  if (user && user.kycStatus === 'pending' && location.pathname !== '/kyc') {
    toast('Complete your KYC verification for full access', {
      icon: '📋',
      duration: 4000,
    });
    return <Navigate to="/kyc" state={{ from: location }} replace />;
  }

  // User is authenticated and verified, render the protected content
  console.log('✅ ProtectedRoute: User authenticated, rendering content');
  
  return (
    <>
      {children}
      
      {/* Security indicator for development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="flex items-center gap-2 bg-green-500/20 text-green-400 text-xs px-3 py-1.5 rounded-full border border-green-500/30">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Authenticated</span>
          </div>
        </div>
      )}
    </>
  );
};

// Higher Order Component version for class components
export const withProtectedRoute = (Component) => {
  return function WithProtectedRoute(props) {
    return (
      <ProtectedRoute>
        <Component {...props} />
      </ProtectedRoute>
    );
  };
};

// Utility function to check authentication
export const checkAuth = () => {
  const { isAuthenticated } = useAuthStore.getState();
  return isAuthenticated();
};

// Utility function to get auth status
export const getAuthStatus = () => {
  const { user, token } = useAuthStore.getState();
  return {
    isAuthenticated: !!user && !!token,
    user,
    token
  };
};

export default ProtectedRoute;