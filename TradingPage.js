import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, AreaChart, Area, Bar, BarChart
} from 'recharts';
import { 
  TrendingUp, TrendingDown, ChevronDown, Layers, Activity,
  ArrowUpRight, ArrowDownLeft, Percent
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useSocketStore } from '../store/socketStore';
import { tradingAPI } from '../services/api';
import { subscribeToChannel, unsubscribeFromChannel } from '../services/socketService';
import toast from 'react-hot-toast';

const TradingPage = () => {
  const { pair: urlPair } = useParams();
  const [selectedPair, setSelectedPair] = useState(urlPair || 'PIGO/USDT');
  const [orderType, setOrderType] = useState('limit');
  const [side, setSide] = useState('buy');
  const [price, setPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [total, setTotal] = useState('');
  const [candleData, setCandleData] = useState([]);
  const [orderBook, setOrderBook] = useState({ bids: [], asks: [] });
  const [recentTrades, setRecentTrades] = useState([]);
  const [marketStats, setMarketStats] = useState({});
  const [openOrders, setOpenOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const { wallet } = useAuthStore();
  const { socket } = useSocketStore();

  // Fetch market data
  useEffect(() => {
    fetchMarketData();
    
    // Subscribe to WebSocket channels
    subscribeToChannel(`orderbook:${selectedPair}`);
    subscribeToChannel(`trades:${selectedPair}`);
    subscribeToChannel(`market:${selectedPair}`);
    
    // Set up WebSocket listeners
    if (socket) {
      socket.on('orderbook_update', (data) => {
        if (data.pair === selectedPair) {
          setOrderBook(data.orderBook || { bids: [], asks: [] });
        }
      });
      
      socket.on('new_trade', (data) => {
        if (data.pair === selectedPair) {
          setRecentTrades(prev => [data, ...(prev || []).slice(0, 49)]);
        }
      });
      
      socket.on('price_update', (data) => {
        if (data.pair === selectedPair) {
          // Update price if needed
        }
      });
    }
    
    return () => {
      unsubscribeFromChannel(`orderbook:${selectedPair}`);
      unsubscribeFromChannel(`trades:${selectedPair}`);
      unsubscribeFromChannel(`market:${selectedPair}`);
    };
  }, [selectedPair, socket]);

  const fetchMarketData = async () => {
    try {
      setIsLoading(true);
      
      // Fetch candlestick data
      const candlesResponse = await tradingAPI.getCandles({
        pair: selectedPair,
        interval: '1h',
        limit: 100
      });
      setCandleData(candlesResponse.data?.candles || []);
      
      // Fetch order book
      const orderBookResponse = await tradingAPI.getOrderBook({
        pair: selectedPair,
        depth: 20
      });
      setOrderBook(orderBookResponse.data?.orderBook || { bids: [], asks: [] });
      
      // Fetch recent trades
      const tradesResponse = await tradingAPI.getRecentTrades({
        pair: selectedPair,
        limit: 50
      });
      setRecentTrades(tradesResponse.data?.trades || []);
      
      // Fetch market stats
      const statsResponse = await tradingAPI.getMarketStats({
        pair: selectedPair,
        period: '24h'
      });
      setMarketStats(statsResponse.data?.stats || {});
      
      // Fetch open orders
      const ordersResponse = await tradingAPI.getOpenOrders({
        pair: selectedPair
      });
      setOpenOrders(ordersResponse.data?.orders || []);
      
    } catch (error) {
      toast.error('Failed to fetch market data');
      console.error('Fetch market data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (!price || !amount) {
      toast.error('Please enter price and amount');
      return;
    }
    
    try {
      const orderData = {
        pair: selectedPair,
        side: side.toUpperCase(),
        type: orderType.toUpperCase(),
        quantity: parseFloat(amount),
        price: orderType === 'limit' ? parseFloat(price) : undefined
      };
      
      const response = await tradingAPI.placeOrder(orderData);
      
      if (response.data.success) {
        toast.success(`Order placed successfully`);
        setPrice('');
        setAmount('');
        setTotal('');
        fetchMarketData(); // Refresh data
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to place order';
      toast.error(errorMessage);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const response = await tradingAPI.cancelOrder(orderId);
      
      if (response.data.success) {
        toast.success('Order cancelled successfully');
        fetchMarketData(); // Refresh data
      }
    } catch (error) {
      toast.error('Failed to cancel order');
    }
  };

  const calculateTotal = (value) => {
    if (price && value) {
      const totalValue = parseFloat(price) * parseFloat(value);
      setTotal(totalValue.toFixed(2));
    } else {
      setTotal('');
    }
  };

  // Get available balance for trading
  const getAvailableBalance = () => {
    if (!wallet || !wallet.balances) return 0;
    
    const [base, quote] = selectedPair.split('/');
    
    if (side === 'buy') {
      // Need quote currency (e.g., USDT) to buy
      const balance = wallet.balances.get?.(quote)?.available || 0;
      return balance;
    } else {
      // Need base currency (e.g., PIGO) to sell
      const balance = wallet.balances.get?.(base)?.available || 0;
      return balance;
    }
  };

  // Calculate amount percentages
  const handlePercentageClick = (percentage) => {
    const availableBalance = getAvailableBalance();
    const currentPrice = marketStats.lastPrice || 
      ((candleData || []).length > 0 ? candleData[candleData.length - 1]?.close : 0);
    
    if (side === 'buy') {
      const maxAmount = availableBalance / (orderType === 'market' ? currentPrice : parseFloat(price || currentPrice));
      const calculatedAmount = maxAmount * (percentage / 100);
      setAmount(calculatedAmount.toFixed(8));
      calculateTotal(calculatedAmount.toString());
    } else {
      const calculatedAmount = availableBalance * (percentage / 100);
      setAmount(calculatedAmount.toFixed(8));
      calculateTotal(calculatedAmount.toString());
    }
  };

  // Safe data access helpers
  const safeOrderBook = orderBook || { bids: [], asks: [] };
  const safeRecentTrades = recentTrades || [];
  const safeOpenOrders = openOrders || [];
  const safeCandleData = candleData || [];
  const safeMarketStats = marketStats || {};

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] flex flex-col lg:flex-row">
      {/* Left Panel - Order Book */}
      <div className="w-full lg:w-1/4 border-r border-slate-800 bg-[#0f172a]/50">
        <div className="p-4 border-b border-slate-800">
          <h3 className="text-lg font-semibold text-white">Order Book</h3>
          <div className="text-sm text-slate-400">{selectedPair}</div>
        </div>
        
        <div className="p-2">
          <div className="grid grid-cols-3 text-xs text-slate-500 mb-2 px-2">
            <span>Price</span>
            <span className="text-right">Amount</span>
            <span className="text-right">Total</span>
          </div>
          
          {/* Asks */}
          <div className="space-y-1 mb-4">
            {(safeOrderBook.asks || []).slice(0, 10).map((ask, index) => (
              <div key={index} className="grid grid-cols-3 text-sm hover:bg-slate-900/50 px-2 py-1 rounded cursor-pointer">
                <span className="text-rose-400">{(ask.price || 0).toFixed(2)}</span>
                <span className="text-right text-slate-300">{(ask.quantity || 0).toFixed(4)}</span>
                <span className="text-right text-slate-400">
                  {((ask.price || 0) * (ask.quantity || 0)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          
          {/* Market Price */}
          <div className="text-center py-3 border-y border-slate-800 my-4">
            <div className="text-2xl font-bold text-white">
              {(safeMarketStats.lastPrice || 0).toFixed(2)}
            </div>
            <div className={`text-sm ${(safeMarketStats.priceChangePercent || 0) >= 0 ? 'text-teal-400' : 'text-rose-400'}`}>
              {(safeMarketStats.priceChangePercent || 0).toFixed(2)}%
            </div>
          </div>
          
          {/* Bids */}
          <div className="space-y-1">
            {(safeOrderBook.bids || []).slice(0, 10).map((bid, index) => (
              <div key={index} className="grid grid-cols-3 text-sm hover:bg-slate-900/50 px-2 py-1 rounded cursor-pointer">
                <span className="text-teal-400">{(bid.price || 0).toFixed(2)}</span>
                <span className="text-right text-slate-300">{(bid.quantity || 0).toFixed(4)}</span>
                <span className="text-right text-slate-400">
                  {((bid.price || 0) * (bid.quantity || 0)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Recent Trades */}
        <div className="p-4 border-t border-slate-800">
          <h3 className="text-lg font-semibold text-white mb-3">Recent Trades</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {safeRecentTrades.map((trade, index) => (
              <div key={index} className="flex justify-between items-center text-sm">
                <span className={(trade.side || 'BUY') === 'BUY' ? 'text-teal-400' : 'text-rose-400'}>
                  {(trade.price || 0).toFixed(2)}
                </span>
                <span className="text-slate-300">{(trade.quantity || 0).toFixed(4)}</span>
                <span className="text-slate-500 text-xs">
                  {new Date(trade.timestamp || Date.now()).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Center Panel - Chart */}
      <div className="flex-1 flex flex-col">
        {/* Chart Header */}
        <div className="p-4 border-b border-slate-800 bg-[#0f172a]/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h2 className="text-xl font-bold text-white">{selectedPair}</h2>
              <div className={`px-2 py-1 rounded text-sm ${(safeMarketStats.priceChangePercent || 0) >= 0 ? 'bg-teal-500/20 text-teal-400' : 'bg-rose-500/20 text-rose-400'}`}>
                {(safeMarketStats.priceChangePercent || 0).toFixed(2)}%
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {['1m', '5m', '15m', '1h', '4h', '1d'].map(interval => (
                <button
                  key={interval}
                  className="px-3 py-1 text-sm rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  {interval}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Chart */}
        <div className="flex-1 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={safeCandleData}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis 
                dataKey="time" 
                stroke="#64748b"
                fontSize={12}
              />
              <YAxis 
                orientation="right" 
                stroke="#64748b"
                fontSize={12}
              />
              <RechartsTooltip
                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                labelStyle={{ color: '#cbd5e1' }}
              />
              <Area 
                type="monotone" 
                dataKey="close" 
                stroke="#14b8a6" 
                fillOpacity={1} 
                fill="url(#colorPrice)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        {/* Open Orders */}
        <div className="border-t border-slate-800">
          <div className="p-4">
            <h3 className="text-lg font-semibold text-white mb-3">Open Orders</h3>
            {safeOpenOrders.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <Layers className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No open orders</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-sm text-slate-500">
                      <th className="pb-2">Pair</th>
                      <th className="pb-2">Side</th>
                      <th className="pb-2">Price</th>
                      <th className="pb-2">Amount</th>
                      <th className="pb-2">Filled</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {safeOpenOrders.map(order => (
                      <tr key={order._id || order.id} className="border-t border-slate-800">
                        <td className="py-3">{order.pair}</td>
                        <td className={`py-3 ${(order.side || 'BUY') === 'BUY' ? 'text-teal-400' : 'text-rose-400'}`}>
                          {order.side || 'BUY'}
                        </td>
                        <td className="py-3">{(order.price || 0).toFixed(2) || 'Market'}</td>
                        <td className="py-3">{(order.quantity || 0).toFixed(4)}</td>
                        <td className="py-3">
                          {order.quantity && order.filledQuantity ? 
                            (((order.filledQuantity || 0) / (order.quantity || 1)) * 100).toFixed(1) : 
                            '0.0'}%
                        </td>
                        <td className="py-3">
                          <span className="px-2 py-1 rounded text-xs bg-amber-500/20 text-amber-400">
                            {order.status || 'PENDING'}
                          </span>
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => handleCancelOrder(order._id || order.id)}
                            className="px-3 py-1 text-xs bg-rose-600 hover:bg-rose-700 rounded"
                          >
                            Cancel
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Right Panel - Trading Form */}
      <div className="w-full lg:w-1/3 border-l border-slate-800 bg-[#0f172a]">
        <div className="p-6">
          {/* Buy/Sell Toggle */}
          <div className="flex mb-6">
            <button
              onClick={() => setSide('buy')}
              className={`flex-1 py-3 text-lg font-bold rounded-l-lg ${side === 'buy' ? 'bg-teal-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >
              Buy
            </button>
            <button
              onClick={() => setSide('sell')}
              className={`flex-1 py-3 text-lg font-bold rounded-r-lg ${side === 'sell' ? 'bg-rose-600 text-white' : 'bg-slate-800 text-slate-400'}`}
            >
              Sell
            </button>
          </div>
          
          {/* Order Type */}
          <div className="flex mb-6">
            {['limit', 'market'].map(type => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`flex-1 py-2 text-sm font-medium ${orderType === type ? 'text-amber-500 border-b-2 border-amber-500' : 'text-slate-400'}`}
              >
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </button>
            ))}
          </div>
          
          {/* Available Balance */}
          <div className="mb-4 p-3 bg-slate-900/50 rounded-lg">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Available</span>
              <span className="text-white font-mono">{getAvailableBalance().toFixed(2)}</span>
            </div>
          </div>
          
          {/* Price Input */}
          {orderType === 'limit' && (
            <div className="mb-4">
              <label className="block text-sm text-slate-400 mb-2">Price</label>
              <div className="relative">
                <input
                  type="number"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    calculateTotal(amount);
                  }}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  placeholder="0.00"
                  step="0.00000001"
                />
                <span className="absolute right-3 top-3 text-slate-400">USDT</span>
              </div>
            </div>
          )}
          
          {/* Amount Input */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm text-slate-400">Amount</label>
              <div className="flex space-x-1">
                {[25, 50, 75, 100].map(p => (
                  <button
                    key={p}
                    onClick={() => handlePercentageClick(p)}
                    className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 rounded"
                  >
                    {p}%
                  </button>
                ))}
              </div>
            </div>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  calculateTotal(e.target.value);
                }}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                placeholder="0.00"
                step="0.00000001"
              />
              <span className="absolute right-3 top-3 text-slate-400">
                {selectedPair.split('/')[0]}
              </span>
            </div>
          </div>
          
          {/* Total */}
          <div className="mb-6">
            <label className="block text-sm text-slate-400 mb-2">Total</label>
            <div className="relative">
              <input
                type="text"
                value={total}
                readOnly
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white"
              />
              <span className="absolute right-3 top-3 text-slate-400">USDT</span>
            </div>
          </div>
          
          {/* Place Order Button */}
          <button
            onClick={handlePlaceOrder}
            className={`w-full py-4 rounded-lg font-bold text-lg ${side === 'buy' ? 'bg-teal-600 hover:bg-teal-700' : 'bg-rose-600 hover:bg-rose-700'} transition-colors`}
          >
            {side === 'buy' ? 'Buy' : 'Sell'} {selectedPair.split('/')[0]}
          </button>
          
          {/* Market Info */}
          <div className="mt-8 space-y-4">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">24h High</span>
              <span className="text-white">{(safeMarketStats.high || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">24h Low</span>
              <span className="text-white">{(safeMarketStats.low || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">24h Volume</span>
              <span className="text-white">{(safeMarketStats.volume || 0).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TradingPage;