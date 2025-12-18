import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, Wallet, TrendingUp, Settings, LogOut, Menu, X, 
  ArrowUpRight, ArrowDownLeft, ChevronDown, Bell, User, Search, 
  CreditCard, ShieldCheck, Activity, Layers, Smartphone, Zap, Globe, Lock,
  Home, Users, BarChart3, Shield, AlertCircle
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import Navbar from './Navbar';
import toast from 'react-hot-toast';

// Logo Component
export const PigoLogo = ({ className = "w-8 h-8", withText = true }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="relative w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
        <defs>
          <linearGradient id="pigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" /> 
            <stop offset="100%" stopColor="#f43f5e" /> 
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path 
          d="M30 20 L70 20 L85 40 L70 60 L30 60 L30 90 L15 80 L15 20 Z" 
          fill="none" 
          stroke="url(#pigoGrad)" 
          strokeWidth="6"
          strokeLinejoin="round"
          filter="url(#glow)"
        />
        <path 
          d="M30 40 L70 40 M30 60 L50 40 M70 20 L50 40 L70 60" 
          fill="none" 
          stroke="url(#pigoGrad)" 
          strokeWidth="3"
          strokeOpacity="0.7"
        />
      </svg>
    </div>
    {withText && (
      <span className="font-bold text-xl sm:text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-400">
        PIGO
      </span>
    )}
  </div>
);

const Layout = () => {
  const { user, logout, wallet } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [securityStatus, setSecurityStatus] = useState('checking');

  // Update active tab based on route
  useEffect(() => {
    const path = location.pathname;
    if (path === '/') setActiveTab('home');
    else if (path === '/trade') setActiveTab('trade');
    else if (path === '/wallet') setActiveTab('wallet');
    else if (path === '/referral') setActiveTab('referral');
    else if (path === '/futures') setActiveTab('futures');
    else if (path === '/login' || path === '/signup') {
      // Don't set active tab for auth pages
    }
  }, [location]);

  // Security check on mount
  useEffect(() => {
    const checkSecurity = () => {
      const token = localStorage.getItem('auth-token') || sessionStorage.getItem('auth-token');
      if (token) {
        // Verify token format (basic check)
        const isValid = token.length > 10 && token.includes('.');
        if (isValid) {
          setSecurityStatus('secure');
        } else {
          setSecurityStatus('warning');
          if (user) {
            toast.error('Session security issue detected', {
              icon: '🔒',
              duration: 5000,
            });
          }
        }
      } else {
        setSecurityStatus('none');
      }
    };

    checkSecurity();
    const interval = setInterval(checkSecurity, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Logout failed. Please try again.');
    }
  };

  const menuItems = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'trade', label: 'Spot Trade', icon: TrendingUp, path: '/trade' },
    { id: 'wallet', label: 'Wallet', icon: Wallet, path: '/wallet' },
    { id: 'referral', label: 'Referrals', icon: Users, path: '/referral' },
    { id: 'futures', label: 'Futures', icon: BarChart3, path: '/futures' },
  ];

  // Don't show navbar/footer on auth pages
  const isAuthPage = ['/login', '/signup', '/forgot-password', '/reset-password'].includes(location.pathname);

  // Get total balance for display
  const totalBalance = wallet?.totalValueUSD?.toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  }) || '0.00';

  return (
    <div className="min-h-screen bg-[#020617] relative">
      {/* Security indicator */}
      {user && securityStatus !== 'checking' && (
        <div className={`fixed top-4 right-20 z-50 transition-all duration-300 ${
          securityStatus === 'warning' ? 'animate-pulse' : ''
        }`}>
          <div className={`flex items-center gap-2 text-xs px-3 py-1.5 rounded-full border ${
            securityStatus === 'secure' 
              ? 'bg-green-500/10 text-green-400 border-green-500/30' 
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}>
            {securityStatus === 'secure' ? (
              <Shield className="w-3 h-3" />
            ) : (
              <AlertCircle className="w-3 h-3" />
            )}
            <span>{securityStatus === 'secure' ? 'Secure' : 'Check Security'}</span>
          </div>
        </div>
      )}

      {!isAuthPage && (
        <Navbar 
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          user={user}
          totalBalance={totalBalance}
          onLogout={handleLogout}
          menuItems={menuItems}
          securityStatus={securityStatus}
        />
      )}
      
      <main className={`animate-fade-in ${!isAuthPage ? 'pt-16' : ''}`}>
        <Outlet />
      </main>

      {/* Footer - only show on non-auth pages */}
      {!isAuthPage && (
        <footer className="bg-[#020617] border-t border-slate-800/50 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <PigoLogo className="w-10 h-10" withText={false} />
                  <div>
                    <span className="font-bold text-2xl tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-400">
                      PIGO
                    </span>
                    <p className="text-xs text-slate-500">Exchange</p>
                  </div>
                </div>
                <p className="text-slate-400 text-sm">
                  Professional crypto trading platform with advanced tools.
                </p>
                <div className="mt-4 flex gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Activity className="w-3 h-3 text-green-500" />
                    <span>Uptime: 99.9%</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <ShieldCheck className="w-3 h-3 text-blue-500" />
                    <span>Secure</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" /> Products
                </h3>
                <ul className="space-y-3 text-sm text-slate-400">
                  <li>
                    <a 
                      href="/trade" 
                      className="hover:text-amber-400 transition-colors flex items-center gap-2"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/trade');
                      }}
                    >
                      <ArrowUpRight className="w-3 h-3" /> Spot Trading
                    </a>
                  </li>
                  <li>
                    <a 
                      href="/futures" 
                      className="hover:text-amber-400 transition-colors flex items-center gap-2"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate('/futures');
                      }}
                    >
                      <Layers className="w-3 h-3" /> Futures
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <Smartphone className="w-3 h-3" /> Mobile App
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <Zap className="w-3 h-3" /> Staking
                    </a>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Globe className="w-4 h-4" /> Resources
                </h3>
                <ul className="space-y-3 text-sm text-slate-400">
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <Activity className="w-3 h-3" /> API Documentation
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <CreditCard className="w-3 h-3" /> Trading Fees
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <User className="w-3 h-3" /> Help Center
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors flex items-center gap-2">
                      <Activity className="w-3 h-3" /> System Status
                    </a>
                  </li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Legal
                </h3>
                <ul className="space-y-3 text-sm text-slate-400">
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors">
                      Privacy Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors">
                      Terms of Service
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors">
                      Cookie Policy
                    </a>
                  </li>
                  <li>
                    <a href="#" className="hover:text-amber-400 transition-colors">
                      Risk Disclosure
                    </a>
                  </li>
                </ul>
              </div>
            </div>
            
            <div className="border-t border-slate-800/50 mt-8 pt-8 text-center">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="text-slate-500 text-sm">
                  <p>© {new Date().getFullYear()} PIGO Exchange. All rights reserved.</p>
                  <p className="mt-1 text-xs">Registered & Licensed</p>
                </div>
                
                <div className="flex gap-4">
                  <a href="#" className="text-slate-500 hover:text-amber-400 transition-colors">
                    <TwitterLogo />
                  </a>
                  <a href="#" className="text-slate-500 hover:text-amber-400 transition-colors">
                    <TelegramLogo />
                  </a>
                  <a href="#" className="text-slate-500 hover:text-amber-400 transition-colors">
                    <DiscordLogo />
                  </a>
                  <a href="#" className="text-slate-500 hover:text-amber-400 transition-colors">
                    <GitHubLogo />
                  </a>
                </div>
              </div>
              
              <div className="mt-4 text-xs text-slate-600">
                <p className="mb-1">Cryptocurrency trading involves significant risk. Only trade with funds you can afford to lose.</p>
                <p>This platform is for professional traders. Past performance is not indicative of future results.</p>
              </div>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
};

// Social Media Icons
const TwitterLogo = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
  </svg>
);

const TelegramLogo = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.461-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
  </svg>
);

const DiscordLogo = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515a.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0a12.64 12.64 0 00-.617-1.25a.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057a19.9 19.9 0 005.993 3.03a.078.078 0 00.084-.028a14.09 14.09 0 001.226-1.994a.076.076 0 00-.041-.106a13.107 13.107 0 01-1.872-.892a.077.077 0 01-.008-.128c.125-.094.251-.188.372-.285a.075.075 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.097.247.191.372.285a.077.077 0 01-.006.127a12.3 12.3 0 01-1.873.892a.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028a19.839 19.839 0 006.002-3.03a.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.956-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419c0-1.333.955-2.419 2.157-2.419c1.21 0 2.176 1.096 2.157 2.42c0 1.333-.946 2.418-2.157 2.418z" />
  </svg>
);

const GitHubLogo = () => (
  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
  </svg>
);

export default Layout;