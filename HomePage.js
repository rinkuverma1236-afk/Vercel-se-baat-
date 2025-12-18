import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, 
  ResponsiveContainer, AreaChart, Area
} from 'recharts';
import { 
  ArrowUpRight, Zap, Smartphone, Layers, ShieldCheck, 
  TrendingUp, TrendingDown, Percent, Users, Globe, Lock
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { marketAPI } from '../services/api';

const HomePage = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [tickerData, setTickerData] = useState([]);
  const [marketData, setMarketData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data for demonstration
  const INITIAL_MARKET_DATA = [
    { time: '10:00', price: 42000, volume: 120 },
    { time: '11:00', price: 42150, volume: 150 },
    { time: '12:00', price: 41800, volume: 180 },
    { time: '13:00', price: 42400, volume: 200 },
    { time: '14:00', price: 42900, volume: 250 },
    { time: '15:00', price: 42750, volume: 190 },
    { time: '16:00', price: 43100, volume: 300 },
    { time: '17:00', price: 43500, volume: 280 },
    { time: '18:00', price: 43200, volume: 220 },
    { time: '19:00', price: 43800, volume: 350 },
    { time: '20:00', price: 44100, volume: 400 },
    { time: '21:00', price: 43950, volume: 310 },
  ];

  const TICKER_DATA = [
    { pair: 'PIGO/USDT', price: '0.4521', change: '+12.5%', isUp: true },
    { pair: 'BTC/USDT', price: '44,120.50', change: '+2.4%', isUp: true },
    { pair: 'ETH/USDT', price: '2,240.10', change: '-1.1%', isUp: false },
    { pair: 'SOL/USDT', price: '98.45', change: '+5.2%', isUp: true },
  ];

  useEffect(() => {
    // In a real app, fetch data from API
    setTickerData(TICKER_DATA);
    setMarketData(INITIAL_MARKET_DATA);
    setIsLoading(false);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] relative overflow-hidden">
      {/* Geometric Background */}
      <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full border border-teal-500/20 animate-pulse-slow"></div>
        <div className="absolute top-[10%] right-[10%] w-[400px] h-[400px] rounded-full border border-rose-500/20"></div>
        <div className="absolute bottom-[0%] left-[-10%] w-[500px] h-[500px] bg-teal-900/20 blur-[100px]"></div>
      </div>

      {/* Ticker */}
      <div className="bg-[#0f172a]/50 border-b border-teal-900/30 py-2 overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap">
          {tickerData.map((item, i) => (
            <span key={i} className="inline-flex items-center gap-2 mx-6 text-sm">
              <span className="font-bold text-gray-200">{item.pair}</span>
              <span className={item.isUp ? 'text-green-400' : 'text-red-400'}>{item.price}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded ${item.isUp ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                {item.change}
              </span>
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-24 relative z-10">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-900/30 border border-teal-500/30 text-teal-400 text-xs font-bold mb-6 tracking-wide uppercase">
            <Zap size={14} className="fill-current" /> PIGO V2.0 is Live
          </div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Trade Crypto with <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-amber-400 to-rose-500">
              Precision & Speed
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 leading-relaxed">
            The next-gen exchange platform for professional traders. Deep liquidity, advanced charts, and bank-grade security.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              // If user is logged in, show "Go to Trading" button
              <button 
                onClick={() => navigate('/trade')}
                className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-lg flex items-center justify-center gap-2 transition-transform hover:scale-105"
              >
                Go to Trading <ArrowUpRight size={20} />
              </button>
            ) : (
              // If user is not logged in, show both buttons
              <>
                <button 
                  onClick={() => navigate('/trade')}
                  className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-lg flex items-center justify-center gap-2 transition-transform hover:scale-105"
                >
                  Trade Now <ArrowUpRight size={20} />
                </button>
                <button 
                  onClick={() => navigate('/signup')}
                  className="px-8 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-lg border border-slate-700 transition-colors"
                >
                  Get Started Free
                </button>
              </>
            )}
          </div>
        </div>

        {/* Market Chart */}
        <div className="mt-16 bg-[#0f172a]/50 border border-slate-800 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">PIGO/USDT Live Chart</h2>
            <div className="flex gap-2">
              {['1D', '1W', '1M', '1Y'].map(period => (
                <button key={period} className="px-3 py-1 text-sm rounded bg-slate-800 hover:bg-slate-700 text-slate-300">
                  {period}
                </button>
              ))}
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={marketData}>
                <defs>
                  <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f766e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0f766e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="time" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <YAxis orientation="right" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
                <RechartsTooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                  itemStyle={{ color: '#2dd4bf' }}
                />
                <Area type="monotone" dataKey="price" stroke="#14b8a6" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { 
              icon: Smartphone, 
              title: "Mobile App", 
              desc: "Native iOS & Android apps with full trading capabilities.",
              gradient: "from-amber-500 to-orange-500"
            },
            { 
              icon: Layers, 
              title: "Staking Hub", 
              desc: "Earn up to 12% APY on your idle assets with flexible staking.",
              gradient: "from-teal-500 to-emerald-500"
            },
            { 
              icon: ShieldCheck, 
              title: "Proof of Reserves", 
              desc: "Real-time on-chain verification of all user funds for complete transparency.",
              gradient: "from-blue-500 to-cyan-500"
            },
            { 
              icon: Globe, 
              title: "Global Access", 
              desc: "Trade from anywhere in the world with multi-language support.",
              gradient: "from-purple-500 to-pink-500"
            },
            { 
              icon: Percent, 
              title: "Low Fees", 
              desc: "Competitive trading fees starting from 0.1% with maker rebates.",
              gradient: "from-green-500 to-lime-500"
            },
            { 
              icon: Lock, 
              title: "Security First", 
              desc: "Bank-grade security with 2FA, cold storage, and insurance coverage.",
              gradient: "from-rose-500 to-red-500"
            }
          ].map((feat, i) => (
            <div key={i} className="bg-[#0f172a] p-6 rounded-2xl border border-slate-800 hover:border-slate-700 transition-colors group hover:transform hover:-translate-y-1">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 bg-gradient-to-r ${feat.gradient} group-hover:scale-110 transition-transform`}>
                <feat.icon className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{feat.title}</h3>
              <p className="text-slate-400">{feat.desc}</p>
            </div>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-24 bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">$2.4B+</div>
              <div className="text-slate-400">24h Trading Volume</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">500K+</div>
              <div className="text-slate-400">Active Traders</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">99.9%</div>
              <div className="text-slate-400">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-white mb-2">150+</div>
              <div className="text-slate-400">Trading Pairs</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-24 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">Ready to Start Trading?</h2>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
            Join thousands of traders who trust PIGO Exchange for their cryptocurrency trading needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {user ? (
              // If user is logged in, show "Dashboard" button
              <button 
                onClick={() => navigate('/trade')}
                className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-lg transition-all hover:scale-105"
              >
                Go to Dashboard
              </button>
            ) : (
              // If user is not logged in, show signup and demo buttons
              <>
                <button 
                  onClick={() => navigate('/signup')}
                  className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-lg transition-all hover:scale-105"
                >
                  Create Free Account
                </button>
                <button 
                  onClick={() => navigate('/trade')}
                  className="px-8 py-4 bg-transparent border-2 border-amber-500 text-amber-500 hover:bg-amber-500/10 font-bold rounded-xl text-lg transition-colors"
                >
                  Try Demo Trading
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;