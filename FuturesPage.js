import React, { useState } from 'react';
import { 
  Activity, Zap, TrendingUp, TrendingDown, Percent, 
  BarChart3, Shield, Clock, DollarSign, Target,
  AlertTriangle, Users, Rocket, Lock, Globe
} from 'lucide-react';

const FuturesPage = () => {
  const [leverage, setLeverage] = useState(10);
  const [side, setSide] = useState('long');
  const [amount, setAmount] = useState('');
  const [entryPrice, setEntryPrice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const leverageOptions = [1, 2, 5, 10, 20, 50, 100, 125];

  const features = [
    {
      icon: Zap,
      title: "Up to 125x Leverage",
      description: "Amplify your trading power with industry-leading leverage ratios.",
      color: "text-amber-500",
      bgColor: "bg-amber-500/20"
    },
    {
      icon: BarChart3,
      title: "Advanced Charts",
      description: "Professional trading charts with advanced technical indicators.",
      color: "text-teal-500",
      bgColor: "bg-teal-500/20"
    },
    {
      icon: Shield,
      title: "Risk Management",
      description: "Auto-deleveraging system and liquidation protection.",
      color: "text-rose-500",
      bgColor: "bg-rose-500/20"
    },
    {
      icon: Clock,
      title: "24/7 Trading",
      description: "Trade crypto futures markets 24 hours a day, 7 days a week.",
      color: "text-blue-500",
      bgColor: "bg-blue-500/20"
    },
    {
      icon: Users,
      title: "Copy Trading",
      description: "Follow successful traders and copy their strategies automatically.",
      color: "text-purple-500",
      bgColor: "bg-purple-500/20"
    },
    {
      icon: Globe,
      title: "Global Markets",
      description: "Access futures markets from anywhere in the world.",
      color: "text-green-500",
      bgColor: "bg-green-500/20"
    }
  ];

  const calculateLiquidationPrice = () => {
    if (!entryPrice || !amount) return 0;
    const price = parseFloat(entryPrice);
    const maintenanceMargin = 0.005; // 0.5% maintenance margin
    const liquidationPrice = side === 'long' 
      ? price * (1 - (1 / leverage) + maintenanceMargin)
      : price * (1 + (1 / leverage) - maintenanceMargin);
    return liquidationPrice.toFixed(2);
  };

  const calculatePnL = () => {
    if (!entryPrice || !amount) return { profit: 0, loss: 0 };
    const price = parseFloat(entryPrice);
    const positionSize = parseFloat(amount) * leverage;
    const profit = positionSize * 0.1; // 10% price movement
    const loss = positionSize * 0.1; // 10% price movement
    return { profit: profit.toFixed(2), loss: loss.toFixed(2) };
  };

  const handlePlaceOrder = () => {
    if (!amount || !entryPrice) {
      alert('Please enter amount and entry price');
      return;
    }
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      alert('Futures trading coming soon! Join waitlist for early access.');
    }, 1000);
  };

  const pnl = calculatePnL();
  const liquidationPrice = calculateLiquidationPrice();

  return (
    <div className="min-h-screen bg-[#020617] p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/20 border border-amber-500/30 mb-6">
            <Zap className="text-amber-400" size={16} />
            <span className="text-amber-400 font-bold text-sm">COMING SOON</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Crypto <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-rose-500">Futures</span>
          </h1>
          
          <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10">
            Trade cryptocurrency futures with up to 125x leverage. Professional tools, 
            deep liquidity, and institutional-grade execution.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-4 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-xl text-lg transition-all hover:scale-105">
              Join Waitlist
            </button>
            <button className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-lg border border-slate-700 transition-colors">
              View Demo
            </button>
          </div>
        </div>

        {/* Trading Interface Preview */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 mb-12">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Futures Trading Preview</h2>
            <div className="text-teal-400 text-sm font-medium">
              <span className="bg-teal-500/20 px-3 py-1 rounded-full">Testnet Available Q2 2025</span>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Order Form */}
            <div className="lg:col-span-2">
              <div className="bg-slate-900/50 rounded-xl p-6">
                <div className="flex gap-4 mb-6">
                  <button
                    onClick={() => setSide('long')}
                    className={`flex-1 py-3 rounded-lg font-bold text-lg ${
                      side === 'long' 
                        ? 'bg-teal-600 text-white' 
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <TrendingUp className="inline mr-2" size={20} />
                    Long
                  </button>
                  <button
                    onClick={() => setSide('short')}
                    className={`flex-1 py-3 rounded-lg font-bold text-lg ${
                      side === 'short' 
                        ? 'bg-rose-600 text-white' 
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <TrendingDown className="inline mr-2" size={20} />
                    Short
                  </button>
                </div>
                
                {/* Leverage Selection */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-slate-300 font-medium">Leverage</label>
                    <span className="text-amber-400 font-bold text-lg">{leverage}x</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {leverageOptions.map(option => (
                      <button
                        key={option}
                        onClick={() => setLeverage(option)}
                        className={`px-4 py-2 rounded-lg font-medium ${
                          leverage === option
                            ? 'bg-amber-500 text-black'
                            : 'bg-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {option}x
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="125"
                    value={leverage}
                    onChange={(e) => setLeverage(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-500"
                  />
                </div>
                
                {/* Amount and Price Inputs */}
                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-slate-300 mb-2">Amount (USDT)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 text-slate-500" size={20} />
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500"
                        placeholder="100.00"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-slate-300 mb-2">Entry Price (USDT)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 text-slate-500" size={20} />
                      <input
                        type="number"
                        value={entryPrice}
                        onChange={(e) => setEntryPrice(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white focus:outline-none focus:border-amber-500"
                        placeholder="44,120.50"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Order Button */}
                <button
                  onClick={handlePlaceOrder}
                  disabled={isLoading}
                  className={`w-full py-4 rounded-lg font-bold text-lg ${
                    side === 'long' 
                      ? 'bg-teal-600 hover:bg-teal-700' 
                      : 'bg-rose-600 hover:bg-rose-700'
                  } text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isLoading ? 'Placing Order...' : `Place ${side === 'long' ? 'Long' : 'Short'} Order`}
                </button>
              </div>
            </div>
            
            {/* Right: Position Details */}
            <div className="space-y-6">
              <div className="bg-slate-900/50 rounded-xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">Position Details</h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Position Size</span>
                    <span className="text-white font-mono">
                      ${amount ? (parseFloat(amount) * leverage).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-slate-400">Margin</span>
                    <span className="text-white font-mono">
                      ${amount ? parseFloat(amount).toFixed(2) : '0.00'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between">
                    <span className="text-slate-400">Liquidation Price</span>
                    <span className="text-rose-400 font-mono">
                      ${liquidationPrice}
                    </span>
                  </div>
                  
                  <div className="pt-3 border-t border-slate-800">
                    <div className="flex justify-between mb-2">
                      <span className="text-slate-400">+10% PnL</span>
                      <span className="text-teal-400 font-bold">+${pnl.profit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">-10% PnL</span>
                      <span className="text-rose-400 font-bold">-${pnl.loss}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Risk Warning */}
              <div className="bg-rose-900/20 border border-rose-700/30 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="text-rose-400 mt-0.5" size={20} />
                  <div>
                    <h4 className="text-rose-400 font-bold mb-2">High Risk Warning</h4>
                    <p className="text-slate-300 text-sm">
                      Futures trading involves significant risk of loss. Leverage amplifies both profits and losses. 
                      Only trade with funds you can afford to lose.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-white text-center mb-10">
            Advanced Trading Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors group">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${feature.bgColor} group-hover:scale-110 transition-transform`}>
                  <feature.icon className={feature.color} size={24} />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Waitlist CTA */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8 text-center">
          <div className="max-w-2xl mx-auto">
            <Rocket className="w-16 h-16 text-amber-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-white mb-4">
              Be Among the First to Trade
            </h2>
            <p className="text-slate-400 mb-8">
              Join our exclusive waitlist for early access to PIGO Futures. 
              Get priority access, special bonuses, and personalized onboarding.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
              />
              <button className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg transition-colors">
                Join Waitlist
              </button>
            </div>
            
            <p className="text-sm text-slate-500 mt-4">
              By joining, you agree to receive updates about PIGO Futures. We respect your privacy.
            </p>
          </div>
        </div>

        {/* Timeline */}
        <div className="mt-12">
          <h2 className="text-3xl font-bold text-white text-center mb-10">Launch Timeline</h2>
          
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-gradient-to-b from-amber-500 via-teal-500 to-rose-500"></div>
            
            {/* Timeline items */}
            <div className="space-y-12">
              {[
                {
                  quarter: "Q1 2025",
                  title: "Development & Testing",
                  description: "Core platform development and internal testing phase.",
                  side: "left",
                  status: "completed"
                },
                {
                  quarter: "Q2 2025",
                  title: "Closed Beta",
                  description: "Invite-only beta testing with selected traders.",
                  side: "right",
                  status: "current"
                },
                {
                  quarter: "Q3 2025",
                  title: "Public Testnet",
                  description: "Open testnet with simulated trading environment.",
                  side: "left",
                  status: "upcoming"
                },
                {
                  quarter: "Q4 2025",
                  title: "Mainnet Launch",
                  description: "Full public launch with real trading.",
                  side: "right",
                  status: "upcoming"
                }
              ].map((item, index) => (
                <div key={index} className={`relative flex items-center ${item.side === 'left' ? 'justify-start pr-12 md:pr-0 md:justify-end' : 'justify-start pl-12 md:pl-0'}`}>
                  <div className={`w-full md:w-1/2 ${item.side === 'left' ? 'md:pr-12 text-right' : 'md:pl-12'}`}>
                    <div className={`p-6 rounded-2xl border ${
                      item.status === 'completed' ? 'border-teal-500/30 bg-teal-500/10' :
                      item.status === 'current' ? 'border-amber-500/30 bg-amber-500/10' :
                      'border-slate-800 bg-slate-900/50'
                    }`}>
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold mb-3 ${
                        item.status === 'completed' ? 'bg-teal-500/20 text-teal-400' :
                        item.status === 'current' ? 'bg-amber-500/20 text-amber-400' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {item.quarter}
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-slate-400">{item.description}</p>
                    </div>
                  </div>
                  
                  {/* Timeline dot */}
                  <div className={`absolute left-1/2 transform -translate-x-1/2 w-6 h-6 rounded-full border-4 ${
                    item.status === 'completed' ? 'border-teal-500 bg-teal-500/20' :
                    item.status === 'current' ? 'border-amber-500 bg-amber-500/20 animate-pulse' :
                    'border-slate-700 bg-slate-900'
                  }`}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuturesPage;