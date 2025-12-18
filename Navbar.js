import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Bell, User, ChevronDown, LogOut } from 'lucide-react';
import { PigoLogo } from './Layout';

const Navbar = ({ activeTab, setActiveTab, user, onLogout, menuItems }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavigation = (path) => {
    navigate(path);
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="bg-[#020617] border-b border-teal-900/30 sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="cursor-pointer" onClick={() => handleNavigation('/')}>
            <PigoLogo />
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {menuItems.map(item => (
              <Link
                key={item.id}
                to={item.path}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  activeTab === item.id ? 'text-amber-400' : 'text-gray-400 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Notifications */}
                <button className="text-gray-400 hover:text-white p-1">
                  <Bell size={20} />
                </button>
                
                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center">
                      <User size={16} />
                    </div>
                    <ChevronDown size={16} />
                  </button>
                  
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-lg shadow-lg py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-800">
                        <p className="text-white text-sm font-medium">{user.email}</p>
                        <p className="text-slate-400 text-xs">Account</p>
                      </div>
                      <Link
                        to="/wallet"
                        className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        My Wallet
                      </Link>
                      <Link
                        to="/referral"
                        className="block px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Referral Program
                      </Link>
                      <button
                        onClick={() => {
                          onLogout();
                          setIsUserMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm text-rose-400 hover:bg-slate-800"
                      >
                        <LogOut size={14} className="inline mr-2" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate('/login')}
                  className="text-gray-400 hover:text-white px-4 py-2"
                >
                  Log In
                </button>
                <button
                  onClick={() => navigate('/signup')}
                  className="bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold px-6 py-2 rounded-lg hover:shadow-[0_0_15px_rgba(245,158,11,0.3)] transition-all"
                >
                  Sign Up
                </button>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden text-gray-400 hover:text-white p-1"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800">
          <div className="px-4 py-3 space-y-1">
            {menuItems.map(item => (
              <button
                key={item.id}
                onClick={() => handleNavigation(item.path)}
                className={`flex items-center gap-3 w-full p-3 rounded-lg text-left ${
                  activeTab === item.id ? 'bg-teal-900/20 text-amber-400' : 'text-gray-300 hover:bg-slate-800'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
            
            {user ? (
              <>
                <div className="h-px bg-slate-800 my-2"></div>
                <button
                  onClick={() => {
                    handleNavigation('/wallet');
                  }}
                  className="flex items-center gap-3 w-full p-3 rounded-lg text-gray-300 hover:bg-slate-800"
                >
                  <User size={18} />
                  My Account
                </button>
                <button
                  onClick={onLogout}
                  className="flex items-center gap-3 w-full p-3 rounded-lg text-rose-400 hover:bg-slate-800"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            ) : (
              <>
                <div className="h-px bg-slate-800 my-2"></div>
                <button
                  onClick={() => handleNavigation('/login')}
                  className="w-full text-center py-3 text-gray-300 font-medium hover:bg-slate-800 rounded-lg"
                >
                  Log In
                </button>
                <button
                  onClick={() => handleNavigation('/signup')}
                  className="w-full text-center py-3 bg-amber-500 text-black font-bold rounded-lg hover:bg-amber-400"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;