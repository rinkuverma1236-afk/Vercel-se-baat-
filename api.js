import axios from 'axios';

// Create axios instance with better error handling
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://pigoexchange.com/api',
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000,
});

// Helper function to safely get token
const getAuthToken = () => {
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
    console.error('❌ Error getting auth token:', error);
    return null;
  }
};

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    // DEBUG: Log all requests
    console.log('🚀 API REQUEST:', {
      method: config.method?.toUpperCase(),
      url: config.url,
      params: config.params,
      data: config.data,
    });
    
    // Get token and add to headers
    const token = getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('✅ Token added to request:', token.substring(0, 20) + '...');
    } else {
      console.log('⚠️ No token available for request');
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => {
    // Check if response is already parsed JSON
    let responseData = response.data;
    
    // Some PHP APIs return raw objects, not JSON strings
    if (typeof responseData === 'string' && responseData.trim().startsWith('{')) {
      try {
        responseData = JSON.parse(responseData);
        response.data = responseData;
      } catch (error) {
        console.warn('⚠️ Response looks like JSON but parse failed:', error.message);
      }
    }
    
    console.log('✅ API RESPONSE SUCCESS:', {
      status: response.status,
      url: response.config.url,
      data: responseData,
    });
    
    return response;
  },
  (error) => {
    // Handle response errors
    const errorData = {
      status: error.response?.status,
      statusText: error.response?.statusText,
      url: error.config?.url,
      message: error.message,
    };
    
    // Try to extract error message from various response formats
    if (error.response?.data) {
      const responseData = error.response.data;
      
      // Handle different response formats
      if (typeof responseData === 'string') {
        try {
          const parsed = JSON.parse(responseData);
          errorData.data = parsed;
        } catch {
          errorData.data = responseData;
        }
      } else if (typeof responseData === 'object') {
        errorData.data = responseData;
      }
    }
    
    console.error('❌ API RESPONSE ERROR:', errorData);
    
    // Handle 401 Unauthorized - don't redirect immediately, let components handle it
    if (error.response?.status === 401) {
      console.log('🔒 401 Unauthorized - Token may be invalid or expired');
      
      // Only clear storage and redirect if we're not on login page
      if (!window.location.pathname.includes('/login')) {
        setTimeout(() => {
          window.localStorage.removeItem('auth-storage');
          window.dispatchEvent(new Event('storage')); // Trigger storage event
          window.location.href = '/login';
        }, 100);
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API endpoints
export const authAPI = {
  login: (email, password) => {
    console.log('🔑 LOGIN API CALL:', { email, passwordLength: password?.length });
    return api.post('/index.php?url=auth/login', { email, password });
  },
  
  signup: (userData) => {
    console.log('📝 SIGNUP API CALL:', { 
      email: userData.email, 
      firstName: userData.firstName,
      lastName: userData.lastName,
    });
    return api.post('/index.php?url=auth/signup', userData);
  },
  
  logout: () => {
    console.log('🚪 LOGOUT API CALL');
    return api.post('/index.php?url=auth/logout');
  },
  
  getCurrentUser: () => {
    console.log('👤 GET CURRENT USER API CALL');
    return api.get('/index.php?url=auth/me');
  },
  
  getReferralStats: () => {
    console.log('📊 GET REFERRAL STATS API CALL');
    return api.get('/index.php?url=auth/referral-stats');
  },
  
  changePassword: (data) => {
    console.log('🔒 CHANGE PASSWORD API CALL');
    return api.post('/index.php?url=auth/change-password', data);
  }
};

// Wallet API endpoints
export const walletAPI = {
  getBalance: () => {
    console.log('💰 GET BALANCE API CALL');
    return api.get('/index.php?url=wallet/balance');
  },
  
  getTransactions: (params) => {
    console.log('📜 GET TRANSACTIONS API CALL:', params);
    return api.get('/index.php?url=wallet/transactions', { params });
  },
  
  deposit: (data) => {
    console.log('💳 DEPOSIT API CALL:', data);
    return api.post('/index.php?url=wallet/deposit', data);
  },
  
  withdraw: (data) => {
    console.log('🏧 WITHDRAW API CALL:', data);
    return api.post('/index.php?url=wallet/withdraw', data);
  },
  
  getCurrencies: () => {
    console.log('🌐 GET CURRENCIES API CALL');
    return api.get('/index.php?url=wallet/currencies');
  }
};

// Trading API endpoints
export const tradingAPI = {
  placeOrder: (orderData) => {
    console.log('📈 PLACE ORDER API CALL:', orderData);
    return api.post('/index.php?url=trade/order', orderData);
  },
  
  cancelOrder: (orderId) => {
    console.log('❌ CANCEL ORDER API CALL:', orderId);
    return api.post(`/index.php?url=trade/order/${orderId}/cancel`);
  },
  
  getOpenOrders: (params) => {
    console.log('📋 GET OPEN ORDERS API CALL:', params);
    return api.get('/index.php?url=trade/orders/open', { params });
  },
  
  getOrderHistory: (params) => {
    console.log('📊 GET ORDER HISTORY API CALL:', params);
    return api.get('/index.php?url=trade/orders/history', { params });
  },
  
  getRecentTrades: (params) => {
    console.log('🔁 GET RECENT TRADES API CALL:', params);
    return api.get('/index.php?url=trade/trades/recent', { params });
  },
  
  getOrderBook: (params) => {
    console.log('📚 GET ORDER BOOK API CALL:', params);
    return api.get('/index.php?url=trade/orderbook', { params });
  },
  
  getMarketStats: (params) => {
    console.log('📊 GET MARKET STATS API CALL:', params);
    return api.get('/index.php?url=trade/market/stats', { params });
  },
  
  getCandles: (params) => {
    console.log('🕯️ GET CANDLES API CALL:', params);
    return api.get('/index.php?url=trade/market/candles', { params });
  }
};

// Market API endpoints
export const marketAPI = {
  getTickers: () => {
    console.log('📈 GET TICKERS API CALL');
    return api.get('/index.php?url=market/tickers');
  },
  
  getPairs: () => {
    console.log('🔄 GET PAIRS API CALL');
    return api.get('/index.php?url=market/pairs');
  },
  
  getGlobalStats: () => {
    console.log('🌍 GET GLOBAL STATS API CALL');
    return api.get('/index.php?url=market/global-stats');
  },
  
  getDepth: (params) => {
    console.log('📊 GET DEPTH API CALL:', params);
    return api.get('/index.php?url=market/depth', { params });
  },
  
  getRecentTrades: (params) => {
    console.log('🔁 GET RECENT TRADES API CALL:', params);
    return api.get('/index.php?url=market/recent-trades', { params });
  },
  
  getOHLCV: (params) => {
    console.log('📉 GET OHLCV API CALL:', params);
    return api.get('/index.php?url=market/ohlcv', { params });
  },
  
  getPairStats: (params) => {
    console.log('📊 GET PAIR STATS API CALL:', params);
    return api.get('/index.php?url=market/pair-stats', { params });
  }
};

export default api;