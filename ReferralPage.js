import React, { useState, useEffect } from 'react';
import { 
  Users, Copy, Share2, Gift, TrendingUp, Check, 
  ArrowUpRight, DollarSign, UserPlus, BarChart
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ReferralPage = () => {
  const { user } = useAuthStore();
  const [referralStats, setReferralStats] = useState(null);
  const [referrals, setReferrals] = useState([]);
  const [copied, setCopied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    try {
      const response = await authAPI.getReferralStats();
      setReferralStats(response.data);
      setReferrals(response.data.referrals || []);
    } catch (error) {
      toast.error('Failed to load referral data');
      console.error('Referral data error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const copyReferralLink = () => {
    if (!referralStats?.referralLink) return;
    
    navigator.clipboard.writeText(referralStats.referralLink);
    setCopied(true);
    toast.success('Referral link copied to clipboard!');
    
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const shareReferralLink = async () => {
    if (!referralStats?.referralLink) return;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join PIGO Exchange',
          text: `Trade crypto on PIGO Exchange and get $5 signup bonus! Use my referral link:`,
          url: referralStats.referralLink,
        });
        toast.success('Shared successfully!');
      } catch (error) {
        console.error('Error sharing:', error);
      }
    } else {
      copyReferralLink();
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  const stats = referralStats?.stats || { totalBonus: 0, referralCount: 0 };
  const referralLink = referralStats?.referralLink || '#';

  return (
    <div className="min-h-screen bg-[#020617] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Users className="text-amber-500" /> Referral Program
          </h1>
          <p className="text-slate-400 mt-2">
            Invite friends to PIGO Exchange and earn $0.50 USDT for each successful referral
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-[#0f172a] to-teal-900/20 p-6 rounded-2xl border border-teal-900/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-slate-400 text-sm">Total Earned</p>
                <p className="text-3xl font-bold text-white mt-2">
                  ${stats.totalBonus?.toFixed(2) || '0.00'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center">
                <DollarSign className="text-teal-400" size={24} />
              </div>
            </div>
            <p className="text-sm text-slate-400">From referral bonuses</p>
          </div>

          <div className="bg-gradient-to-br from-[#0f172a] to-amber-900/20 p-6 rounded-2xl border border-amber-900/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-slate-400 text-sm">Total Referrals</p>
                <p className="text-3xl font-bold text-white mt-2">
                  {stats.referralCount || 0}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                <UserPlus className="text-amber-400" size={24} />
              </div>
            </div>
            <p className="text-sm text-slate-400">Successful signups</p>
          </div>

          <div className="bg-gradient-to-br from-[#0f172a] to-rose-900/20 p-6 rounded-2xl border border-rose-900/30">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-slate-400 text-sm">Bonus Per Referral</p>
                <p className="text-3xl font-bold text-white mt-2">$0.50</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center">
                <Gift className="text-rose-400" size={24} />
              </div>
            </div>
            <p className="text-sm text-slate-400">Instant bonus payout</p>
          </div>
        </div>

        {/* Referral Link Section */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Your Referral Link</h2>
              <p className="text-slate-400">
                Share this link with friends. When they sign up and verify their account, you'll both earn rewards!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full text-sm font-medium">
                Your Code: {user?.referralCode || 'N/A'}
              </span>
            </div>
          </div>

          <div className="relative mb-6">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 pr-32 text-white"
            />
            <div className="absolute right-2 top-2 flex gap-2">
              <button
                onClick={copyReferralLink}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-white transition-colors"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={shareReferralLink}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black font-medium rounded-lg transition-colors"
              >
                <Share2 size={16} />
                Share
              </button>
            </div>
          </div>

          {/* How It Works */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-teal-500/20 flex items-center justify-center">
                  <span className="text-teal-400 font-bold">1</span>
                </div>
                <h3 className="font-bold text-white">Share Your Link</h3>
              </div>
              <p className="text-sm text-slate-400">
                Send your unique referral link to friends via email, social media, or messaging apps.
              </p>
            </div>

            <div className="p-4 bg-slate-900/50 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <span className="text-amber-400 font-bold">2</span>
                </div>
                <h3 className="font-bold text-white">They Sign Up</h3>
              </div>
              <p className="text-sm text-slate-400">
                Your friend signs up using your link, verifies their account, and receives $5 welcome bonus.
              </p>
            </div>

            <div className="p-4 bg-slate-900/50 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center">
                  <span className="text-rose-400 font-bold">3</span>
                </div>
                <h3 className="font-bold text-white">Earn Rewards</h3>
              </div>
              <p className="text-sm text-slate-400">
                You instantly receive $0.50 USDT when your friend completes signup. No limit on referrals!
              </p>
            </div>
          </div>
        </div>

        {/* Referrals List */}
        <div className="bg-[#0f172a] border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-slate-800">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <TrendingUp size={20} /> Your Referrals ({referrals.length})
            </h2>
          </div>
          
          {referrals.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
                <Users className="text-slate-500" size={24} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No referrals yet</h3>
              <p className="text-slate-400 mb-6">
                Start sharing your referral link to earn rewards!
              </p>
              <button
                onClick={shareReferralLink}
                className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg"
              >
                <Share2 size={16} />
                Share Referral Link
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-slate-500 border-b border-slate-800">
                    <th className="p-4">Email</th>
                    <th className="p-4">Name</th>
                    <th className="p-4">Signup Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Bonus Earned</th>
                  </tr>
                </thead>
                <tbody>
                  {referrals.map((referral, index) => (
                    <tr 
                      key={index} 
                      className="border-b border-slate-800 hover:bg-slate-900/50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="text-white">{referral.email}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-white">
                          {referral.firstName} {referral.lastName}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-slate-300">
                          {new Date(referral.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm">
                          <Check size={12} />
                          Active
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-green-400">
                          <DollarSign size={16} />
                          <span className="font-bold">$0.50</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* FAQ Section */}
        <div className="mt-8 bg-[#0f172a] border border-slate-800 rounded-2xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Frequently Asked Questions</h2>
          
          <div className="space-y-4">
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <h3 className="font-bold text-white mb-2">How much do I earn per referral?</h3>
              <p className="text-slate-400">
                You earn $0.50 USDT for each successful referral. There's no limit to how many friends you can refer!
              </p>
            </div>
            
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <h3 className="font-bold text-white mb-2">When do I receive my referral bonus?</h3>
              <p className="text-slate-400">
                The $0.50 bonus is credited to your wallet instantly when your friend completes the signup process and verifies their account.
              </p>
            </div>
            
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <h3 className="font-bold text-white mb-2">What does my friend get?</h3>
              <p className="text-slate-400">
                Your friend receives a $5 USDT welcome bonus when they sign up using your referral link and verify their account.
              </p>
            </div>
            
            <div className="p-4 bg-slate-900/50 rounded-lg">
              <h3 className="font-bold text-white mb-2">Are there any restrictions?</h3>
              <p className="text-slate-400">
                Users cannot refer themselves. Each person can only use one referral code. We monitor for fraudulent activity.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-8 p-8 bg-gradient-to-r from-amber-900/20 to-teal-900/20 border border-amber-500/20 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Start Earning Today!
          </h2>
          <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
            Every friend you invite to PIGO Exchange earns you $0.50. Share your link on social media, forums, or with your crypto community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={shareReferralLink}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-bold rounded-lg"
            >
              <Share2 size={16} />
              Share Referral Link
            </button>
            <button
              onClick={() => window.open('https://twitter.com', '_blank')}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg border border-slate-700"
            >
              <ArrowUpRight size={16} />
              Share on Twitter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReferralPage;