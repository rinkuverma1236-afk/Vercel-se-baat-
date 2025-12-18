import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store/authStore';
import { useSocketStore } from './store/socketStore';

// Layout Components
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import TradingPage from './pages/TradingPage';
import WalletPage from './pages/WalletPage';
import ReferralPage from './pages/ReferralPage';
import FuturesPage from './pages/FuturesPage';

// Services
import { initializeSocket, disconnectSocket } from './services/socketService';

// Helper to get token from localStorage
const getTokenFromStorage = () => {
  try {
    const authStorage = window.localStorage.getItem('auth-storage');
    if (!authStorage) return null;
    
    // Check if it's the corrupted string
    if (authStorage === '[object Object]' || authStorage.includes('[object Object]')) {
      console.warn('⚠️ Found corrupted storage [object Object], clearing...');
      window.localStorage.removeItem('auth-storage');
      return null;
    }
    
    // Try to parse it
    try {
      const parsed = JSON.parse(authStorage);
      return parsed?.state?.token || null;
    } catch (parseError) {
      console.warn('⚠️ Could not parse auth storage, clearing:', parseError.message);
      window.localStorage.removeItem('auth-storage');
      return null;
    }
  } catch (error) {
    console.error('❌ Error parsing auth storage:', error);
    return null;
  }
};

function App() {
  const { user, getCurrentUser, logout, setToken } = useAuthStore();
  const { setSocket } = useSocketStore();
  const [isInitializing, setIsInitializing] = useState(true);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const initializeApp = async () => {
      console.log('🚀 Initializing application...');
      
      try {
        // Check if we have a token
        const token = getTokenFromStorage();
        
        if (token) {
          console.log('🔑 Token found, attempting to fetch user data...');
          
          // IMPORTANT: First set the token in the store if it's not already set
          const currentState = useAuthStore.getState();
          if (!currentState.token) {
            console.log('🔧 Setting token in auth store');
            setToken(token);
          }
          
          const result = await getCurrentUser();
          
          if (result.success) {
            console.log('✅ User data loaded successfully');
          } else if (result.status === 401) {
            console.log('⚠️ Token expired or invalid');
            // Clear invalid token
            window.localStorage.removeItem('auth-storage');
            // Clear store state
            logout();
          } else {
            console.log('⚠️ Failed to load user data:', result.error);
          }
        } else {
          console.log('🔒 No token found');
        }
      } catch (error) {
        console.error('❌ App initialization error:', error);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeApp();
  }, [getCurrentUser, logout, setToken, retryCount]);

  useEffect(() => {
    // Initialize socket connection if user is authenticated
    const token = getTokenFromStorage();
    
    if (token && user) {
      console.log('🔌 Initializing socket connection...');
      const socket = initializeSocket(token);
      setSocket(socket);
      
      return () => {
        console.log('🔌 Disconnecting socket...');
        disconnectSocket();
        setSocket(null);
      };
    }
  }, [user, setSocket]);

  // Handle retry mechanism
  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  // Show loading state while initializing
  if (isInitializing) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#020617] to-[#0f172a] flex flex-col items-center justify-center p-4">
        <div className="relative">
          <div className="w-24 h-24 border-4 border-slate-800 rounded-full"></div>
          <div className="w-24 h-24 border-4 border-amber-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
        </div>
        <div className="mt-6 text-center">
          <h3 className="text-xl font-bold text-white mb-2">Loading PIGO Exchange</h3>
          <p className="text-slate-400">Initializing application...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-[#020617] text-white">
        <Toaster 
          position="top-right"
          toastOptions={{
            style: {
              background: '#0f172a',
              color: '#fff',
              border: '1px solid #334155',
              borderRadius: '0.5rem',
              padding: '12px 16px',
              fontSize: '14px'
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff'
              },
              style: {
                background: '#064e3b',
                border: '1px solid #10b981'
              }
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff'
              },
              style: {
                background: '#7f1d1d',
                border: '1px solid #ef4444'
              }
            },
            duration: 4000
          }}
        />
        
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="signup" element={<SignupPage />} />
            <Route path="trade" element={
              <ProtectedRoute>
                <TradingPage />
              </ProtectedRoute>
            } />
            <Route path="wallet" element={
              <ProtectedRoute>
                <WalletPage />
              </ProtectedRoute>
            } />
            <Route path="referral" element={
              <ProtectedRoute>
                <ReferralPage />
              </ProtectedRoute>
            } />
            <Route path="futures" element={<FuturesPage />} />
          </Route>
        </Routes>
        
        {/* Debug/Retry button for development */}
        {process.env.NODE_ENV === 'development' && (
          <button
            onClick={handleRetry}
            className="fixed bottom-4 right-4 bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-lg text-sm z-50"
          >
            Retry Init
          </button>
        )}
      </div>
    </Router>
  );
}

export default App;