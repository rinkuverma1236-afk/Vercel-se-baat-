import React, { useState, useEffect } from 'react';
import { 
  Wallet, TrendingUp, TrendingDown, Download, Upload, 
  Copy, Check, ExternalLink, History, CreditCard
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { walletAPI } from '../services/api';
import toast from 'react-hot-toast';

const WalletPage = () => {
  const { wallet, user } = useAuthStore();
  const [transactions, setTransactions] = useState([]);
  const [selectedAsset, setSelectedAsset] = useState('USDT');
  const [depositAmount, setDepositAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('assets');
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    setIsLoadingTransactions(true);
    try {
      const response = await walletAPI.getTransactions({
        limit: 20,
        offset: 0
      });
      // Handle different response formats
      const transactionsData = response.data?.transactions || 
                              response.data?.data?.transactions || 
                              response.data?.data?.list || 
                              [];
      setTransactions(Array.isArray(transactionsData) ? transactionsData : []);
    } catch (error) {
      toast.error('Failed to fetch transactions');
      setTransactions([]); // Ensure it's always an array
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const handleDeposit = async () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    try {
      const response = await walletAPI.deposit({
        currency: selectedAsset,
        amount: parseFloat(depositAmount)
      });

      if (response.data.success) {
        toast.success('Deposit request created');
        setDepositAmount('');
        fetchTransactions();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Deposit failed';
      toast.error(errorMessage);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!withdrawAddress) {
      toast.error('Please enter withdrawal address');
      return;
    }

    try {
      const response = await walletAPI.withdraw({
        currency: selectedAsset,
        amount: parseFloat(withdrawAmount),
        address: withdrawAddress
      });

      if (response.data.success) {
        toast.success('Withdrawal request created');
        setWithdrawAmount('');
        setWithdrawAddress('');
        fetchTransactions();
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Withdrawal failed';
      toast.error(errorMessage);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  const getAssetBalance = (symbol) => {
    // Debug logging
    console.log('🔍 WalletPage.getAssetBalance called for:', symbol);
    console.log('📦 Wallet object:', wallet);
    
    if (!wallet?.balances) {
      console.log('⚠️ No wallet balances found');
      return 0;
    }
    
    // Debug the type of balances
    console.log('📊 Balances type:', typeof wallet.balances);
    console.log('Is Map?', wallet.balances instanceof Map);
    console.log('Is Object?', typeof wallet.balances === 'object' && !Array.isArray(wallet.balances));
    
    // If it's a Map, log its contents
    if (wallet.balances instanceof Map) {
      console.log('🗺️ Map contents:', Array.from(wallet.balances.entries()));
    } else if (typeof wallet.balances === 'object') {
      console.log('📦 Object keys:', Object.keys(wallet.balances));
    }
    
    try {
      let balance;
      
      // Handle both Map and Object formats
      if (wallet.balances instanceof Map) {
        balance = wallet.balances.get(symbol);
        console.log(`🗺️ Map get(${symbol}):`, balance);
      } else if (typeof wallet.balances === 'object' && wallet.balances !== null) {
        balance = wallet.balances[symbol];
        console.log(`📦 Object[${symbol}]:`, balance);
      } else if (Array.isArray(wallet.balances)) {
        // Handle array format if needed
        balance = wallet.balances.find(b => b.currency === symbol || b.symbol === symbol);
        console.log(`📋 Array find(${symbol}):`, balance);
      } else {
        console.log('⚠️ Unknown balances type:', typeof wallet.balances);
        return 0;
      }
      
      // Extract available balance
      if (balance) {
        const available = balance.available || balance.balance || balance.amount || 0;
        console.log(`✅ Found balance for ${symbol}: ${available}`);
        return parseFloat(available);
      }
      
      console.log(`❌ No balance found for ${symbol}`);
      return 0;
    } catch (error) {
      console.error('❌ Error getting asset balance:', error);
      return 0;
    }
  };

  const formatAmount = (amount) => {
    // Handle null/undefined/NaN
    if (amount === null || amount === undefined || isNaN(amount)) {
      return '0.00';
    }
    
    // Handle very small numbers
    if (Math.abs(amount) < 0.000001) {
      return '0.00';
    }
    
    // Determine decimal places based on amount
    let maxFractionDigits = 8;
    if (amount >= 1000) maxFractionDigits = 2;
    else if (amount >= 100) maxFractionDigits = 4;
    else if (amount >= 1) maxFractionDigits = 6;
    
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: maxFractionDigits
    }).format(amount);
  };

  // Mock deposit address
  const depositAddress = "0x742d35Cc6634C0532925a3b844Bc9e2025bF7e2a";

  // Helper function to get asset price (for demo)
  const getAssetPrice = (asset) => {
    const prices = {
      'USDT': 1.00,
      'BTC': 44120.50,
      'ETH': 2240.10,
      'PIGO': 0.4521
    };
    return prices[asset] || 0;
  };

  // Safe transactions array
  const safeTransactions = transactions || [];

  return (
    <div className="min-h-screen bg-[#020617] p-4 md:p-8">
      
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Wallet className="text-amber-500" /> Wallet
          </h1>
          <p className="text-slate-400 mt-2">Manage your crypto assets and transactions</p>
        </div>

        {/* Total Balance Card */}
        <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] p-6 md:p-8 rounded-2xl border border-teal-900/30 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm">Total Balance</p>
              <p className="text-4xl md:text-5xl font-bold text-white mt-2 mb-1">
                ${wallet?.totalValueUSD?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
              </p>
              <p className="text-teal-400 text-sm flex items-center gap-1">
                <TrendingUp size={14} /> +$1,204.50 (24h)
              </p>
            </div>
            <div className="mt-6 md:mt-0 flex gap-4">
              <button
                onClick={() => setActiveTab('deposit')}
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-black px-6 py-3 rounded-lg font-bold transition-colors"
              >
                <Upload size={18} /> Deposit
              </button>
              <button
                onClick={() => setActiveTab('withdraw')}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-6 py-3 rounded-lg font-bold transition-colors"
              >
                <Download size={18} /> Withdraw
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 mb-8">
          {['assets', 'deposit', 'withdraw', 'history'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium text-sm transition-colors ${activeTab === tab ? 'text-amber-400 border-b-2 border-amber-400' : 'text-slate-400 hover:text-white'}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Content based on active tab */}
        <div className="bg-[#0f172a] rounded-2xl border border-slate-800 overflow-hidden">
          {activeTab === 'assets' && (
            <div>
              <div className="p-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white">Your Assets</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Showing {['USDT', 'BTC', 'ETH', 'PIGO'].length} assets
                </p>
              </div>
              <div className="divide-y divide-slate-800">
                {['USDT', 'BTC', 'ETH', 'PIGO'].map((asset) => {
                  const balance = getAssetBalance(asset);
                  const price = getAssetPrice(asset);
                  const valueInUSD = balance * price;
                  
                  return (
                    <div key={asset} className="p-6 hover:bg-slate-900/50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
                            asset === 'BTC' ? 'bg-orange-500' :
                            asset === 'ETH' ? 'bg-purple-500' :
                            asset === 'USDT' ? 'bg-teal-500' :
                            'bg-pink-500'
                          } text-white`}>
                            {asset[0]}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white">{asset}</h3>
                            <p className="text-slate-400 text-sm">
                              {asset === 'BTC' ? 'Bitcoin' :
                               asset === 'ETH' ? 'Ethereum' :
                               asset === 'USDT' ? 'Tether' :
                               'Pigo Token'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-white">{formatAmount(balance)} {asset}</p>
                          <p className="text-slate-400 text-sm">${formatAmount(valueInUSD)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'deposit' && (
            <div className="p-6">
              <div className="max-w-md mx-auto">
                <div className="text-center mb-8">
                  <CreditCard className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Deposit {selectedAsset}</h2>
                  <p className="text-slate-400">Send only {selectedAsset} to this address</p>
                  <p className="text-sm text-amber-400 mt-2">
                    Available: {formatAmount(getAssetBalance(selectedAsset))} {selectedAsset}
                  </p>
                </div>

                {/* Asset Selection */}
                <div className="mb-6">
                  <label className="block text-slate-400 mb-2">Select Asset</label>
                  <select
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="USDT">USDT (Tether)</option>
                    <option value="BTC">BTC (Bitcoin)</option>
                    <option value="ETH">ETH (Ethereum)</option>
                    <option value="PIGO">PIGO (Pigo Token)</option>
                  </select>
                </div>

                {/* Deposit Address */}
                <div className="mb-6">
                  <label className="block text-slate-400 mb-2">Deposit Address</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={depositAddress}
                      readOnly
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white pr-12 font-mono text-sm"
                    />
                    <button
                      onClick={() => copyToClipboard(depositAddress)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-white transition-colors"
                    >
                      {copied ? <Check size={20} /> : <Copy size={20} />}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Network: {selectedAsset === 'USDT' ? 'ERC20' : 
                             selectedAsset === 'BTC' ? 'Bitcoin' : 
                             selectedAsset === 'ETH' ? 'ERC20' : 'BEP20'}
                  </p>
                </div>

                {/* QR Code Placeholder */}
                <div className="bg-white p-4 rounded-lg mb-6 flex items-center justify-center">
                  <div className="text-center text-black">
                    <div className="w-48 h-48 bg-slate-200 flex items-center justify-center rounded mb-2">
                      <span className="text-slate-500">QR Code</span>
                    </div>
                    <p className="text-sm text-slate-600">Scan to deposit</p>
                  </div>
                </div>

                {/* Amount Input */}
                <div className="mb-6">
                  <label className="block text-slate-400 mb-2">Amount (Optional)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                      placeholder="0.00"
                      step="0.00000001"
                      min="0"
                    />
                    <span className="absolute right-3 top-3 text-slate-400">{selectedAsset}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Minimum deposit: {selectedAsset === 'BTC' ? '0.001' : 
                                     selectedAsset === 'ETH' ? '0.01' : 
                                     selectedAsset === 'PIGO' ? '10' : '10'} {selectedAsset}
                  </p>
                </div>

                {/* Deposit Button */}
                <button
                  onClick={handleDeposit}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black py-4 rounded-lg font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={!depositAmount || parseFloat(depositAmount) <= 0}
                >
                  Generate Deposit Request
                </button>

                {/* Important Notes */}
                <div className="mt-8 p-4 bg-slate-900/50 rounded-lg">
                  <h4 className="text-amber-400 font-bold mb-2">📌 Important Notes:</h4>
                  <ul className="text-sm text-slate-400 space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>Send only {selectedAsset} to this address</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>Minimum deposit: {
                        selectedAsset === 'BTC' ? '0.001 BTC' : 
                        selectedAsset === 'ETH' ? '0.01 ETH' : 
                        selectedAsset === 'PIGO' ? '10 PIGO' : '10 USDT'
                      }</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>Network confirmations required: {
                        selectedAsset === 'BTC' ? '3 blocks' : 
                        selectedAsset === 'ETH' ? '12 blocks' : 
                        selectedAsset === 'PIGO' ? '15 blocks' : '6 blocks'
                      }</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>Do not send other cryptocurrencies to this address</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'withdraw' && (
            <div className="p-6">
              <div className="max-w-md mx-auto">
                <div className="text-center mb-8">
                  <Download className="w-16 h-16 text-rose-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-white mb-2">Withdraw {selectedAsset}</h2>
                  <p className="text-slate-400">
                    Available: <span className="text-white font-bold">{formatAmount(getAssetBalance(selectedAsset))} {selectedAsset}</span>
                  </p>
                </div>

                {/* Asset Selection */}
                <div className="mb-6">
                  <label className="block text-slate-400 mb-2">Select Asset</label>
                  <select
                    value={selectedAsset}
                    onChange={(e) => setSelectedAsset(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="USDT">USDT (Tether)</option>
                    <option value="BTC">BTC (Bitcoin)</option>
                    <option value="ETH">ETH (Ethereum)</option>
                    <option value="PIGO">PIGO (Pigo Token)</option>
                  </select>
                </div>

                {/* Withdrawal Address */}
                <div className="mb-6">
                  <label className="block text-slate-400 mb-2">Withdrawal Address</label>
                  <input
                    type="text"
                    value={withdrawAddress}
                    onChange={(e) => setWithdrawAddress(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                    placeholder={`Enter your ${selectedAsset} address`}
                  />
                </div>

                {/* Amount */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-slate-400">Amount</label>
                    <button
                      onClick={() => setWithdrawAmount(getAssetBalance(selectedAsset).toString())}
                      className="text-xs text-amber-500 hover:text-amber-400 transition-colors"
                    >
                      Use Max
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type="number"
                      value={withdrawAmount}
                      onChange={(e) => {
                        const value = e.target.value;
                        const maxBalance = getAssetBalance(selectedAsset);
                        if (parseFloat(value) <= maxBalance) {
                          setWithdrawAmount(value);
                        }
                      }}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-amber-500"
                      placeholder="0.00"
                      step="0.00000001"
                      max={getAssetBalance(selectedAsset)}
                    />
                    <span className="absolute right-3 top-3 text-slate-400">{selectedAsset}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Available: {formatAmount(getAssetBalance(selectedAsset))} {selectedAsset}
                  </p>
                </div>

                {/* Network Fee */}
                <div className="mb-6 p-4 bg-slate-900/50 rounded-lg">
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-slate-400">Network Fee</span>
                    <span className="text-white">
                      {selectedAsset === 'USDT' ? '1.00' :
                       selectedAsset === 'BTC' ? '0.0005' :
                       selectedAsset === 'ETH' ? '0.01' : '5.00'} {selectedAsset}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">You will receive</span>
                    <span className="text-white font-bold">
                      {withdrawAmount ? 
                        formatAmount(Math.max(0, parseFloat(withdrawAmount) - 
                        (selectedAsset === 'USDT' ? 1.00 :
                         selectedAsset === 'BTC' ? 0.0005 :
                         selectedAsset === 'ETH' ? 0.01 : 5.00))) : '0.00'} {selectedAsset}
                    </span>
                  </div>
                </div>

                {/* Withdraw Button */}
                <button
                  onClick={handleWithdraw}
                  disabled={isLoading || !withdrawAmount || parseFloat(withdrawAmount) <= 0 || !withdrawAddress}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-lg font-bold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Processing...' : 'Withdraw'}
                </button>

                {/* Warning Message */}
                <div className="mt-8 p-4 bg-rose-900/20 border border-rose-700/30 rounded-lg">
                  <h4 className="text-rose-400 font-bold mb-2 flex items-center gap-2">
                    <span>⚠️</span> Important Warning
                  </h4>
                  <p className="text-sm text-slate-300">
                    Withdrawal functionality is currently being developed. Your request has been recorded and will be processed when withdrawals are enabled.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div>
              <div className="p-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white">Transaction History</h2>
                <p className="text-slate-400 text-sm mt-1">
                  Showing {safeTransactions.length} transactions
                </p>
              </div>
              
              {isLoadingTransactions ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto"></div>
                  <p className="text-slate-400 mt-4">Loading transactions...</p>
                </div>
              ) : safeTransactions.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="text-left text-sm text-slate-500">
                        <th className="p-4">Date</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Asset</th>
                        <th className="p-4">Amount</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {safeTransactions.map((tx) => (
                        <tr key={tx._id || tx.id} className="border-t border-slate-800 hover:bg-slate-900/50 transition-colors">
                          <td className="p-4">
                            <div className="text-sm text-white">
                              {new Date(tx.createdAt || tx.timestamp).toLocaleDateString()}
                            </div>
                            <div className="text-xs text-slate-500">
                              {new Date(tx.createdAt || tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs ${
                              tx.type === 'DEPOSIT' ? 'bg-teal-500/20 text-teal-400' :
                              tx.type === 'WITHDRAWAL' ? 'bg-rose-500/20 text-rose-400' :
                              tx.type === 'TRADE' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-blue-500/20 text-blue-400'
                            }`}>
                              {tx.type?.replace('_', ' ') || 'Unknown'}
                            </span>
                          </td>
                          <td className="p-4 text-white font-medium">{tx.currency || tx.asset || 'N/A'}</td>
                          <td className="p-4">
                            <div className={`font-mono ${
                              tx.type === 'BONUS' || tx.type === 'DEPOSIT' ? 'text-teal-400' :
                              tx.type === 'WITHDRAWAL' || tx.type === 'FEE' ? 'text-rose-400' :
                              'text-white'
                            }`}>
                              {(tx.type === 'BONUS' || tx.type === 'DEPOSIT') ? '+' : ''}
                              {(tx.type === 'WITHDRAWAL' || tx.type === 'FEE') ? '-' : ''}
                              {formatAmount(tx.amount || 0)} {tx.currency || tx.asset || ''}
                            </div>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs ${
                              tx.status === 'COMPLETED' ? 'bg-green-500/20 text-green-400' :
                              tx.status === 'PENDING' ? 'bg-amber-500/20 text-amber-400' :
                              'bg-rose-500/20 text-rose-400'
                            }`}>
                              {tx.status || 'PENDING'}
                            </span>
                          </td>
                          <td className="p-4">
                            <button className="text-slate-400 hover:text-white transition-colors">
                              <ExternalLink size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-12 text-center">
                  <History className="w-16 h-16 text-slate-700 mx-auto mb-4" />
                  <h3 className="text-lg text-slate-400 mb-2">No transactions yet</h3>
                  <p className="text-slate-500">Your transaction history will appear here</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WalletPage;