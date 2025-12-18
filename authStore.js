import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';

// Helper function to safely get token from storage
export const getAuthToken = () => {
  try {
    const authStorage = localStorage.getItem('auth-storage');
    if (!authStorage) return null;
    
    // Check if it's the corrupted string
    if (authStorage === '[object Object]' || authStorage.includes('[object Object]')) {
      console.warn('⚠️ Found corrupted storage [object Object], clearing...');
      localStorage.removeItem('auth-storage');
      return null;
    }
    
    // Try to parse it
    try {
      const parsed = JSON.parse(authStorage);
      return parsed?.state?.token || null;
    } catch (parseError) {
      console.warn('⚠️ Could not parse auth storage, clearing:', parseError.message);
      localStorage.removeItem('auth-storage');
      return null;
    }
  } catch (error) {
    console.error('❌ Error getting auth token:', error);
    return null;
  }
};

// Helper function to convert balances object to Map
const balancesToMap = (balances) => {
  console.log('🔄 Converting balances to Map:', balances);
  
  if (!balances) {
    console.log('📭 No balances provided, returning empty Map');
    return new Map();
  }
  
  // If it's already a Map, return it
  if (balances instanceof Map) {
    console.log('✅ Already a Map, returning as-is');
    return balances;
  }
  
  // If it's an array, convert to Map
  if (Array.isArray(balances)) {
    console.log('📋 Processing array balances');
    const map = new Map();
    balances.forEach((item, index) => {
      if (item.currency) {
        map.set(item.currency, {
          available: item.available || item.balance || 0,
          locked: item.locked || 0,
          total: item.total || 0
        });
      }
    });
    console.log('✅ Converted array to Map with entries:', Array.from(map.entries()));
    return map;
  }
  
  // If it's an object (from localStorage), convert to Map
  if (typeof balances === 'object' && balances !== null) {
    console.log('📦 Processing object balances');
    const map = new Map();
    Object.entries(balances).forEach(([key, value]) => {
      map.set(key, {
        available: value?.available || value?.balance || 0,
        locked: value?.locked || 0,
        total: value?.total || 0
      });
    });
    console.log('✅ Converted object to Map with keys:', Array.from(map.keys()));
    return map;
  }
  
  console.log('⚠️ Unknown balances type, returning empty Map');
  return new Map();
};

// Helper function to convert Map to object for storage
const mapToObject = (map) => {
  console.log('🔄 Converting Map to object for storage');
  
  if (!map) {
    console.log('📭 No map provided, returning empty object');
    return {};
  }
  
  // If it's already an object (not a Map), return it
  if (!(map instanceof Map)) {
    console.log('⚠️ Not a Map, returning as-is:', typeof map);
    return map;
  }
  
  const obj = {};
  map.forEach((value, key) => {
    obj[key] = value;
  });
  
  console.log('✅ Converted Map to object with keys:', Object.keys(obj));
  return obj;
};

// FIXED: Custom storage handler with proper string conversion
const createCustomStorage = () => {
  const storage = {
    getItem: (name) => {
      try {
        // Direct localStorage access to avoid our own overrides
        const value = window.localStorage.getItem(name);
        console.log(`💾 GET from localStorage "${name}":`, value ? 'Found' : 'Not found');
        
        // Check for corrupted storage immediately
        if (value && (value === '[object Object]' || value.includes('[object Object]'))) {
          console.warn(`⚠️ Found corrupted storage for "${name}", clearing...`);
          window.localStorage.removeItem(name);
          return null;
        }
        
        return value;
      } catch (error) {
        console.error(`❌ GET localStorage error for "${name}":`, error);
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        // CRITICAL FIX: Ensure value is ALWAYS a string
        let stringValue;
        
        if (typeof value === 'string') {
          stringValue = value;
        } else {
          console.log(`💾 Converting ${typeof value} to string for storage`);
          try {
            stringValue = JSON.stringify(value);
          } catch (stringifyError) {
            console.error(`❌ Failed to stringify value for "${name}":`, stringifyError);
            stringValue = String(value);
          }
        }
        
        console.log(`💾 SET to localStorage "${name}":`, 'Value set');
        window.localStorage.setItem(name, stringValue);
      } catch (error) {
        console.error(`❌ SET localStorage error for "${name}":`, error);
      }
    },
    removeItem: (name) => {
      try {
        console.log(`🗑️ REMOVE from localStorage "${name}"`);
        window.localStorage.removeItem(name);
      } catch (error) {
        console.error(`❌ REMOVE localStorage error for "${name}":`, error);
      }
    }
  };
  
  return storage;
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      wallet: null,
      isLoading: false,
      error: null,
      lastUpdated: null,
      
      // Set token directly
      setToken: (token) => {
        console.log('🔧 Setting token in store');
        set({ token });
      },
      
      // Login action
      login: async (email, password) => {
        console.log('🔄 LOGIN ACTION STARTED:', { email });
        set({ isLoading: true, error: null });
        
        try {
          const response = await authAPI.login(email, password);
          
          console.log('✅ LOGIN API RESPONSE:', response.data);
          
          // Handle different response formats
          let responseData = response.data;
          if (response.data?.data) {
            responseData = response.data.data;
          } else if (response.data?.success && response.data?.data) {
            responseData = response.data.data;
          }
          
          console.log('📦 Response data to process:', responseData);
          
          // Transform wallet data
          const walletData = {
            balances: balancesToMap(responseData?.wallet?.balances),
            totalValueUSD: responseData?.wallet?.totalValueUSD || 0
          };
          
          console.log('💰 BALANCES AS MAP:', Array.from(walletData.balances.entries()));
          
          const user = responseData?.user || null;
          const token = responseData?.token || null;
          
          console.log('📝 SETTING AUTH STATE:', {
            user: user?.email,
            tokenPreview: token ? token.substring(0, 20) + '...' : 'No token',
            walletBalancesSize: walletData.balances.size
          });
          
          // IMPORTANT: Set all state at once
          set({
            user: user,
            token: token,
            wallet: walletData,
            isLoading: false,
            error: null,
            lastUpdated: new Date().toISOString()
          });
          
          console.log('🎯 LOGIN SUCCESS');
          return { success: true, data: responseData };
        } catch (error) {
          console.error('❌ LOGIN ACTION ERROR:', error);
          const errorMessage = error.response?.data?.message || 
                             error.response?.data?.error || 
                             error.message || 'Login failed';
          
          set({ 
            isLoading: false, 
            error: errorMessage,
            user: null,
            token: null,
            wallet: null,
            lastUpdated: null
          });
          
          return { success: false, error: errorMessage };
        }
      },
      
      // Signup action
      signup: async (userData) => {
        console.log('🔄 SIGNUP ACTION STARTED:', { email: userData.email });
        set({ isLoading: true, error: null });
        
        try {
          const response = await authAPI.signup(userData);
          console.log('✅ SIGNUP API RESPONSE:', response.data);
          
          // Handle different response formats
          let responseData = response.data;
          if (response.data?.data) {
            responseData = response.data.data;
          }
          
          console.log('📦 Signup response data to process:', responseData);
          
          // Transform wallet data
          const walletData = {
            balances: balancesToMap(responseData?.wallet?.balances),
            totalValueUSD: responseData?.wallet?.totalValueUSD || 0
          };
          
          const user = responseData?.user || null;
          const token = responseData?.token || null;
          
          set({
            user: user,
            token: token,
            wallet: walletData,
            isLoading: false,
            error: null,
            lastUpdated: new Date().toISOString()
          });
          
          console.log('🎯 SIGNUP SUCCESS');
          return { success: true, data: responseData };
        } catch (error) {
          console.error('❌ SIGNUP ACTION ERROR:', error);
          const errorMessage = error.response?.data?.message || 
                             error.response?.data?.error || 
                             error.message || 'Signup failed';
          
          set({ 
            isLoading: false, 
            error: errorMessage,
            user: null,
            token: null,
            wallet: null,
            lastUpdated: null
          });
          
          return { success: false, error: errorMessage };
        }
      },
      
      // Logout action
      logout: async () => {
        console.log('🔄 LOGOUT ACTION STARTED');
        
        // Clear local storage first
        window.localStorage.removeItem('auth-storage');
        console.log('🗑️ Local storage cleared');
        
        // Clear state immediately
        set({
          user: null,
          token: null,
          wallet: null,
          error: null,
          lastUpdated: null
        });
        
        console.log('👋 LOGOUT COMPLETE - State cleared');
        
        // Try API logout but don't wait for it
        try {
          await authAPI.logout();
          console.log('✅ Logout API call successful');
        } catch (error) {
          console.error('❌ Logout API error (non-critical):', error.message);
        }
      },
      
      // Get current user
      getCurrentUser: async () => {
        console.log('🔄 GET CURRENT USER ACTION STARTED');
        
        const state = get();
        const token = state.token || getAuthToken();
        
        // Don't try to fetch if we don't have a token
        if (!token) {
          console.log('⚠️ No token available for getCurrentUser');
          set({ isLoading: false });
          return { 
            success: false, 
            error: 'No authentication token',
            shouldRetry: false
          };
        }
        
        set({ isLoading: true });
        
        try {
          const response = await authAPI.getCurrentUser();
          console.log('✅ GET CURRENT USER API RESPONSE:', response.data);
          
          // Handle different response formats
          let responseData = response.data;
          if (response.data?.data) {
            responseData = response.data.data;
          } else if (response.data?.success && response.data?.data) {
            responseData = response.data.data;
          }
          
          // Transform wallet data
          const walletData = {
            balances: balancesToMap(responseData?.wallet?.balances),
            totalValueUSD: responseData?.wallet?.totalValueUSD || 0
          };
          
          set({
            user: responseData?.user || null,
            wallet: walletData,
            isLoading: false,
            error: null,
            lastUpdated: new Date().toISOString()
          });
          
          console.log('✅ GET CURRENT USER SUCCESS');
          return { success: true, data: responseData };
        } catch (error) {
          console.error('❌ GET CURRENT USER ACTION ERROR:', error);
          
          // Don't show error if it's just 401 during initialization
          const isInitialLoad = !state.user && !state.wallet;
          const errorMessage = error.response?.data?.message || 
                             error.response?.data?.error || 
                             error.message || 'Failed to get user';
          
          // Handle 401 Unauthorized
          if (error.response?.status === 401) {
            console.log('🔒 401 Unauthorized - Token may be invalid or expired');
            
            if (!isInitialLoad) {
              // Only clear on actual auth failure, not initial check
              window.localStorage.removeItem('auth-storage');
              set({ 
                user: null,
                token: null,
                wallet: null,
                isLoading: false, 
                error: 'Session expired. Please login again.',
                lastUpdated: null
              });
            } else {
              // Just reset state on initial load failure
              set({ 
                isLoading: false, 
                error: null 
              });
            }
          } else {
            set({ 
              isLoading: false, 
              error: isInitialLoad ? null : errorMessage 
            });
          }
          
          return { 
            success: false, 
            error: errorMessage,
            status: error.response?.status,
            shouldRetry: error.response?.status !== 401 // Don't retry 401
          };
        }
      },
      
      // Update wallet balance
      updateWallet: (walletData) => {
        console.log('🔄 UPDATE WALLET ACTION:', walletData);
        set({ 
          wallet: walletData,
          lastUpdated: new Date().toISOString()
        });
      },
      
      // Refresh wallet data
      refreshWallet: async () => {
        console.log('🔄 REFRESH WALLET ACTION');
        const state = get();
        
        if (!state.token) {
          console.log('⚠️ No token available for wallet refresh');
          return { success: false, error: 'No authentication token' };
        }
        
        try {
          const response = await authAPI.getCurrentUser();
          let responseData = response.data;
          if (response.data?.data) {
            responseData = response.data.data;
          }
          
          const walletData = {
            balances: balancesToMap(responseData?.wallet?.balances),
            totalValueUSD: responseData?.wallet?.totalValueUSD || 0
          };
          
          set({
            wallet: walletData,
            lastUpdated: new Date().toISOString()
          });
          
          console.log('✅ WALLET REFRESHED SUCCESS');
          return { success: true, data: walletData };
        } catch (error) {
          console.error('❌ WALLET REFRESH ERROR:', error);
          return { success: false, error: error.message };
        }
      },
      
      // Clear error
      clearError: () => {
        set({ error: null });
      },
      
      // Check if user is authenticated
      isAuthenticated: () => {
        const state = get();
        const hasToken = !!state.token || !!getAuthToken();
        const hasUser = !!state.user;
        
        console.log('🔍 AUTH CHECK:', { 
          hasToken, 
          hasUser, 
          isAuthenticated: hasToken && hasUser 
        });
        
        return hasToken && hasUser;
      },
      
      // Get balance for a specific currency
      getBalance: (symbol) => {
        const state = get();
        if (!state.wallet?.balances) {
          console.log('⚠️ No wallet balances found');
          return 0;
        }
        
        if (!(state.wallet.balances instanceof Map)) {
          console.log('⚠️ Balances is not a Map:', typeof state.wallet.balances);
          // Try to convert it
          state.wallet.balances = balancesToMap(state.wallet.balances);
        }
        
        const balance = state.wallet.balances.get(symbol);
        console.log(`💰 Get balance for ${symbol}:`, balance);
        return balance ? balance.available || 0 : 0;
      },
      
      // Get total balance
      getTotalBalance: () => {
        const state = get();
        return state.wallet?.totalValueUSD || 0;
      },
      
      // Debug function to clear storage
      clearStorage: () => {
        console.log('🧹 CLEARING STORAGE');
        window.localStorage.removeItem('auth-storage');
        set({
          user: null,
          token: null,
          wallet: null,
          error: null,
          lastUpdated: null
        });
        
        return { success: true, message: 'Storage cleared' };
      },
      
      // Force rehydrate from storage
      rehydrate: () => {
        console.log('🔄 FORCE REHYDRATE');
        const authStorage = window.localStorage.getItem('auth-storage');
        
        if (authStorage) {
          try {
            const parsed = JSON.parse(authStorage);
            const state = parsed?.state;
            
            if (state) {
              // Ensure balances are Map
              if (state.wallet?.balances && !(state.wallet.balances instanceof Map)) {
                state.wallet.balances = balancesToMap(state.wallet.balances);
              }
              
              set(state);
              console.log('✅ REHYDRATION SUCCESS');
              return { success: true, state };
            }
          } catch (error) {
            console.error('❌ REHYDRATION ERROR:', error);
          }
        }
        
        return { success: false, error: 'No valid storage found' };
      }
    }),
    {
      name: 'auth-storage',
      storage: createCustomStorage(),
      partialize: (state) => {
        console.log('💾 PARTIALIZING STATE:', {
          user: state.user?.email,
          hasToken: !!state.token,
          hasWallet: !!state.wallet
        });
        
        return { 
          user: state.user, 
          token: state.token,
          wallet: state.wallet ? {
            totalValueUSD: state.wallet.totalValueUSD,
            balances: mapToObject(state.wallet.balances)
          } : null,
          lastUpdated: state.lastUpdated
        };
      },
      onRehydrateStorage: () => {
        console.log('💾 REHYDRATION STARTING');
        return (state, error) => {
          if (error) {
            console.error('❌ REHYDRATION ERROR:', error);
          } else if (state) {
            console.log('💾 REHYDRATED STATE:', {
              user: state.user?.email,
              hasToken: !!state.token,
              hasWallet: !!state.wallet,
              lastUpdated: state.lastUpdated
            });
            
            // Ensure balances is a Map after rehydration
            if (state.wallet?.balances && !(state.wallet.balances instanceof Map)) {
              console.log('🔄 Converting rehydrated balances to Map');
              state.wallet.balances = balancesToMap(state.wallet.balances);
            }
          }
        };
      },
      version: 2,
      migrate: (persistedState, version) => {
        console.log(`🔄 MIGRATING STORAGE from version ${version} to 2`);
        
        if (version === 1) {
          return {
            ...persistedState,
            version: 2,
            lastUpdated: new Date().toISOString()
          };
        }
        
        return persistedState;
      }
    }
  )
);