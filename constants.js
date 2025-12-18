// API Constants
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://pigoexchange.com/api';
export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL;

// For development fallback
export const DEV_API_URL = 'http://localhost:5000/api';
export const DEV_SOCKET_URL = 'http://localhost:5000';

// App Constants
export const APP_NAME = 'PIGO Exchange';
export const APP_VERSION = '1.0.0';
export const APP_DESCRIPTION = 'Professional Cryptocurrency Trading Platform';
export const COMPANY_NAME = 'PIGO Technologies Ltd.';
export const SUPPORT_EMAIL = 'support@pigoexchange.com';
export const CONTACT_EMAIL = 'contact@pigoexchange.com';

// Trading Constants
export const SUPPORTED_PAIRS = [
  'PIGO/USDT',
  'BTC/USDT', 
  'ETH/USDT',
  'SOL/USDT',
  'BNB/USDT',
  'XRP/USDT',
  'ADA/USDT',
  'DOGE/USDT',
  'MATIC/USDT',
  'DOT/USDT',
  'LTC/USDT',
  'AVAX/USDT'
];

export const ORDER_TYPES = {
  MARKET: 'MARKET',
  LIMIT: 'LIMIT',
  STOP_LIMIT: 'STOP_LIMIT',
  STOP_MARKET: 'STOP_MARKET'
};

export const ORDER_SIDES = {
  BUY: 'BUY',
  SELL: 'SELL'
};

export const ORDER_STATUS = {
  PENDING: 'PENDING',
  OPEN: 'OPEN',
  PARTIALLY_FILLED: 'PARTIALLY_FILLED',
  FILLED: 'FILLED',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED'
};

export const TRADE_TYPES = {
  SPOT: 'SPOT',
  MARGIN: 'MARGIN',
  FUTURES: 'FUTURES'
};

// Wallet Constants
export const SUPPORTED_CURRENCIES = [
  { symbol: 'USDT', name: 'Tether', decimals: 2, network: 'ERC20', minDeposit: 10 },
  { symbol: 'BTC', name: 'Bitcoin', decimals: 8, network: 'Bitcoin', minDeposit: 0.001 },
  { symbol: 'ETH', name: 'Ethereum', decimals: 6, network: 'ERC20', minDeposit: 0.01 },
  { symbol: 'PIGO', name: 'Pigo Token', decimals: 2, network: 'BEP20', minDeposit: 10 }
];

export const CURRENCY_PRECISION = {
  'USDT': 2,
  'BTC': 8,
  'ETH': 6,
  'PIGO': 2,
  'SOL': 4,
  'BNB': 4,
  'XRP': 2,
  'ADA': 4,
  'DOGE': 2
};

// Network Fees
export const NETWORK_FEES = {
  'USDT': { withdrawal: 1.0, deposit: 0 },
  'BTC': { withdrawal: 0.0005, deposit: 0 },
  'ETH': { withdrawal: 0.01, deposit: 0 },
  'PIGO': { withdrawal: 5.0, deposit: 0 }
};

// Referral Constants
export const REFERRAL_BONUS = 0.5; // 0.5% of trading fees
export const SIGNUP_BONUS = 5; // $5 signup bonus
export const REFERRAL_LEVELS = [
  { level: 1, commission: 0.5, requiredReferrals: 0 },
  { level: 2, commission: 0.6, requiredReferrals: 10 },
  { level: 3, commission: 0.7, requiredReferrals: 50 },
  { level: 4, commission: 0.8, requiredReferrals: 100 }
];

// Time Intervals for Charts
export const CHART_INTERVALS = {
  '1m': { label: '1 Minute', value: '1m', ms: 60000 },
  '5m': { label: '5 Minutes', value: '5m', ms: 300000 },
  '15m': { label: '15 Minutes', value: '15m', ms: 900000 },
  '1h': { label: '1 Hour', value: '1h', ms: 3600000 },
  '4h': { label: '4 Hours', value: '4h', ms: 14400000 },
  '1d': { label: '1 Day', value: '1d', ms: 86400000 },
  '1w': { label: '1 Week', value: '1w', ms: 604800000 }
};

export const DEFAULT_CHART_INTERVAL = '1h';

// Trading Fees
export const TRADING_FEES = {
  MAKER: 0.001, // 0.1%
  TAKER: 0.001, // 0.1%
  VIP_TIERS: [
    { level: 'Basic', volume: 0, maker: 0.001, taker: 0.001 },
    { level: 'Silver', volume: 10000, maker: 0.0008, taker: 0.0009 },
    { level: 'Gold', volume: 50000, maker: 0.0006, taker: 0.0008 },
    { level: 'Platinum', volume: 100000, maker: 0.0004, taker: 0.0006 },
    { level: 'Diamond', volume: 500000, maker: 0.0002, taker: 0.0004 }
  ]
};

// Security Constants
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

// Session Constants
export const SESSION_TIMEOUT = 24 * 60 * 60 * 1000; // 24 hours
export const SESSION_REFRESH_INTERVAL = 30 * 60 * 1000; // 30 minutes
export const TOKEN_REFRESH_THRESHOLD = 5 * 60 * 1000; // 5 minutes before expiry

// Rate Limits
export const RATE_LIMITS = {
  API_REQUESTS: { window: 60000, max: 100 }, // 100 requests per minute
  LOGIN_ATTEMPTS: { window: 900000, max: 5 }, // 5 attempts per 15 minutes
  TRADES: { window: 60000, max: 50 } // 50 trades per minute
};

// Error Messages
export const ERROR_MESSAGES = {
  // Network Errors
  NETWORK_ERROR: 'Network error. Please check your internet connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT_ERROR: 'Request timeout. Please try again.',
  
  // Auth Errors
  AUTH_ERROR: 'Authentication failed. Please login again.',
  INVALID_TOKEN: 'Invalid or expired session. Please login again.',
  SESSION_EXPIRED: 'Your session has expired. Please login again.',
  INVALID_CREDENTIALS: 'Invalid email or password.',
  ACCOUNT_LOCKED: 'Account locked. Please contact support.',
  EMAIL_NOT_VERIFIED: 'Please verify your email address.',
  
  // Trading Errors
  INSUFFICIENT_BALANCE: 'Insufficient balance.',
  INVALID_ORDER: 'Invalid order parameters.',
  ORDER_REJECTED: 'Order rejected by exchange.',
  MARKET_CLOSED: 'Market is currently closed.',
  
  // Wallet Errors
  WITHDRAWAL_DISABLED: 'Withdrawals are currently disabled.',
  DEPOSIT_DISABLED: 'Deposits are currently disabled.',
  INVALID_ADDRESS: 'Invalid wallet address.',
  WITHDRAWAL_LIMIT_EXCEEDED: 'Withdrawal limit exceeded.',
  MINIMUM_DEPOSIT: 'Deposit amount below minimum.',
  MINIMUM_WITHDRAWAL: 'Withdrawal amount below minimum.',
  
  // General Errors
  CSRF_ERROR: 'Session expired. Please refresh the page.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please try again later.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.'
};

// Success Messages
export const SUCCESS_MESSAGES = {
  // Trading
  ORDER_PLACED: 'Order placed successfully.',
  ORDER_CANCELLED: 'Order cancelled successfully.',
  TRADE_EXECUTED: 'Trade executed successfully.',
  
  // Wallet
  DEPOSIT_SUCCESS: 'Deposit request submitted successfully.',
  WITHDRAWAL_SUCCESS: 'Withdrawal request submitted successfully.',
  DEPOSIT_RECEIVED: 'Deposit received successfully.',
  WITHDRAWAL_PROCESSED: 'Withdrawal processed successfully.',
  
  // Auth
  SIGNUP_SUCCESS: 'Account created successfully!',
  LOGIN_SUCCESS: 'Login successful! Welcome back.',
  LOGOUT_SUCCESS: 'Logged out successfully.',
  PASSWORD_CHANGED: 'Password changed successfully.',
  EMAIL_VERIFIED: 'Email verified successfully.',
  
  // Profile
  PROFILE_UPDATED: 'Profile updated successfully.',
  SETTINGS_SAVED: 'Settings saved successfully.',
  
  // Referral
  REFERRAL_CODE_COPIED: 'Referral code copied to clipboard.',
  REFERRAL_BONUS_RECEIVED: 'Referral bonus received!'
};

// Notification Types
export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error',
  TRADE: 'trade',
  WALLET: 'wallet',
  SECURITY: 'security',
  REFERRAL: 'referral'
};

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'pigo_auth_token',
  USER_DATA: 'pigo_user_data',
  TRADE_PREFERENCES: 'pigo_trade_prefs',
  THEME: 'pigo_theme',
  LANGUAGE: 'pigo_language',
  CHART_SETTINGS: 'pigo_chart_settings',
  WALLET_PREFERENCES: 'pigo_wallet_prefs',
  NOTIFICATION_SETTINGS: 'pigo_notification_settings'
};

// Theme Constants
export const THEMES = {
  DARK: 'dark',
  LIGHT: 'light',
  SYSTEM: 'system'
};

export const DEFAULT_THEME = 'dark';

// Language Constants
export const LANGUAGES = {
  EN: { code: 'en', name: 'English', flag: '🇺🇸' },
  ES: { code: 'es', name: 'Español', flag: '🇪🇸' },
  FR: { code: 'fr', name: 'Français', flag: '🇫🇷' },
  DE: { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  ZH: { code: 'zh', name: '中文', flag: '🇨🇳' },
  JA: { code: 'ja', name: '日本語', flag: '🇯🇵' },
  KO: { code: 'ko', name: '한국어', flag: '🇰🇷' },
  RU: { code: 'ru', name: 'Русский', flag: '🇷🇺' }
};

export const DEFAULT_LANGUAGE = 'en';

// WebSocket Channels
export const WS_CHANNELS = {
  ORDERBOOK: 'orderbook',
  TRADES: 'trades',
  TICKER: 'ticker',
  KLINE: 'kline',
  USER_ORDERS: 'user_orders',
  USER_WALLET: 'user_wallet',
  USER_TRADES: 'user_trades',
  MARKET_STATS: 'market_stats'
};

// WebSocket Events
export const WS_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',
  SUBSCRIBE: 'subscribe',
  UNSUBSCRIBE: 'unsubscribe',
  MESSAGE: 'message',
  ORDER_UPDATE: 'order_update',
  TRADE_UPDATE: 'trade_update',
  PRICE_UPDATE: 'price_update',
  BALANCE_UPDATE: 'balance_update'
};

// Transaction Types
export const TRANSACTION_TYPES = {
  DEPOSIT: 'DEPOSIT',
  WITHDRAWAL: 'WITHDRAWAL',
  TRADE: 'TRADE',
  FEE: 'FEE',
  BONUS: 'BONUS',
  REFERRAL: 'REFERRAL',
  REWARD: 'REWARD',
  TRANSFER: 'TRANSFER'
};

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  REJECTED: 'REJECTED'
};

// KYC Levels
export const KYC_LEVELS = {
  LEVEL_0: { level: 0, name: 'Unverified', limits: { deposit: 0, withdrawal: 0 } },
  LEVEL_1: { level: 1, name: 'Basic', limits: { deposit: 1000, withdrawal: 500 } },
  LEVEL_2: { level: 2, name: 'Verified', limits: { deposit: 10000, withdrawal: 5000 } },
  LEVEL_3: { level: 3, name: 'Enhanced', limits: { deposit: 50000, withdrawal: 25000 } }
};

// Environment detection
export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
export const IS_DEVELOPMENT = process.env.NODE_ENV === 'development';
export const IS_TEST = process.env.NODE_ENV === 'test';

// Feature Flags
export const FEATURE_FLAGS = {
  ENABLE_TRADING: true,
  ENABLE_WALLET: true,
  ENABLE_REFERRAL: true,
  ENABLE_KYC: false,
  ENABLE_FUTURES: false,
  ENABLE_MARGIN: false,
  ENABLE_STAKING: false,
  ENABLE_NFT: false
};

// Maintenance Settings
export const MAINTENANCE_SETTINGS = {
  SCHEDULED_MAINTENANCE: false,
  MAINTENANCE_START: null,
  MAINTENANCE_END: null,
  MAINTENANCE_MESSAGE: 'System maintenance in progress. Please check back later.'
};

// App Settings
export const APP_SETTINGS = {
  AUTO_LOGOUT_MINUTES: 30,
  REFRESH_INTERVAL_SECONDS: 30,
  PRICE_ALERTS_ENABLED: true,
  TWO_FACTOR_ENABLED: true,
  EMAIL_NOTIFICATIONS: true,
  PUSH_NOTIFICATIONS: true
};

// Date/Time Formats
export const DATE_FORMATS = {
  SHORT_DATE: 'MM/DD/YYYY',
  LONG_DATE: 'MMMM DD, YYYY',
  SHORT_TIME: 'HH:mm',
  LONG_TIME: 'HH:mm:ss',
  DATE_TIME: 'MM/DD/YYYY HH:mm',
  TIMESTAMP: 'YYYY-MM-DDTHH:mm:ss.SSSZ'
};

// Number Formats
export const NUMBER_FORMATS = {
  CURRENCY: {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  },
  PERCENTAGE: {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  },
  DECIMAL: {
    minimumFractionDigits: 2,
    maximumFractionDigits: 8
  }
};

// Cache Keys
export const CACHE_KEYS = {
  MARKETS: 'markets_cache',
  TICKERS: 'tickers_cache',
  ORDERBOOK: 'orderbook_cache',
  USER_DATA: 'user_data_cache',
  WALLET_DATA: 'wallet_data_cache'
};

// Cache Durations (in milliseconds)
export const CACHE_DURATIONS = {
  SHORT: 30000, // 30 seconds
  MEDIUM: 300000, // 5 minutes
  LONG: 1800000, // 30 minutes
  VERY_LONG: 3600000 // 1 hour
};

// API Endpoints (for reference)
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    REFRESH_TOKEN: '/auth/refresh',
    VERIFY_EMAIL: '/auth/verify-email',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password'
  },
  WALLET: {
    BALANCE: '/wallet/balance',
    TRANSACTIONS: '/wallet/transactions',
    DEPOSIT: '/wallet/deposit',
    WITHDRAW: '/wallet/withdraw',
    ADDRESS: '/wallet/address'
  },
  TRADING: {
    MARKETS: '/trading/markets',
    ORDERBOOK: '/trading/orderbook',
    PLACE_ORDER: '/trading/order',
    CANCEL_ORDER: '/trading/order',
    ORDERS: '/trading/orders',
    TRADES: '/trading/trades'
  },
  MARKET: {
    TICKERS: '/market/tickers',
    OHLCV: '/market/ohlcv',
    STATS: '/market/stats'
  }
};

// Validation Rules
export const VALIDATION_RULES = {
  ORDER_AMOUNT: {
    MIN: 0.00000001,
    MAX: 1000000000
  },
  ORDER_PRICE: {
    MIN: 0.00000001,
    MAX: 1000000000
  },
  WITHDRAWAL_AMOUNT: {
    MIN: 0.0001,
    MAX: 1000000
  },
  DEPOSIT_AMOUNT: {
    MIN: 0.0001,
    MAX: 1000000
  }
};

export default {
  // Export all constants for easy import
  API_BASE_URL,
  SOCKET_URL,
  APP_NAME,
  SUPPORTED_PAIRS,
  ORDER_TYPES,
  ORDER_SIDES,
  SUPPORTED_CURRENCIES,
  REFERRAL_BONUS,
  CHART_INTERVALS,
  TRADING_FEES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  THEMES,
  WS_CHANNELS,
  IS_PRODUCTION,
  IS_DEVELOPMENT
};