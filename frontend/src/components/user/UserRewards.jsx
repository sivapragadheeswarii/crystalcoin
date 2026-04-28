import React from 'react';
import { Gift, Award, TrendingUp, History, Star, Zap, Info } from 'lucide-react';
import AnimatedNumber from '../shared/AnimatedNumber';

const UserRewards = ({ userInfo, transactions, loadingTransactions }) => {
    // Filter transactions for rewards/bonuses
    // Note: In our system, both staking interest and welcome bonuses might have type 'reward'.
    // We differentiate by description or amount source. 
    // For this specific view, we'll focus on 'Reward' type transactions.
    const rewards = transactions.filter(tx => tx.type === 'reward').sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    const totalRewards = rewards.reduce((sum, tx) => sum + tx.amount, 0);
    const welcomeBonuses = rewards.filter(tx => tx.description.toLowerCase().includes('welcome bonus') || tx.description.toLowerCase().includes('bonus'));
    const totalBonus = welcomeBonuses.reduce((sum, tx) => sum + tx.amount, 0);

    return (
        <div className="animate-fade-in-up p-8 max-w-7xl mx-auto space-y-10 pb-24">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tight">Reward Terminal</h2>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Synchronization of administrative incentives and network achievement yields</p>
                </div>
                <div className="bg-white/5 border border-white/5 px-6 py-4 rounded-2xl flex items-center gap-4">
                    <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center border border-brand-primary/20">
                        <Award className="w-5 h-5 text-brand-primary" />
                    </div>
                    <div>
                        <p className="text-[8px] text-brand-subtext font-black uppercase tracking-widest mb-0.5">Net Rewards Claimed</p>
                        <p className="text-xl font-black text-white tracking-tight">{totalRewards.toLocaleString()} <span className="text-[10px] text-brand-subtext">CC</span></p>
                    </div>
                </div>
            </header>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-brand-card border border-brand-border rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary/5 blur-3xl rounded-full"></div>
                    <Gift className="w-8 h-8 text-brand-secondary mb-6" />
                    <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2">Welcome Bonuses</p>
                    <h3 className="text-4xl font-black text-white tracking-tighter">
                        <AnimatedNumber value={userInfo?.bonusBalance || 0} />
                    </h3>
                    <p className="text-[8px] text-brand-secondary/70 font-bold uppercase tracking-widest mt-4">One-time node activation rewards</p>
                </div>

                <div className="bg-brand-card border border-brand-border rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-3xl rounded-full"></div>
                    <TrendingUp className="w-8 h-8 text-brand-primary mb-6" />
                    <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2">Staking Yields</p>
                    <h3 className="text-4xl font-black text-white tracking-tighter">
                        <AnimatedNumber value={userInfo?.stakingBalance || 0} />
                    </h3>
                    <p className="text-[8px] text-brand-primary/70 font-bold uppercase tracking-widest mt-4">Recurring network participation yields</p>
                </div>

                <div className="bg-brand-card border border-brand-border rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary/5 blur-3xl rounded-full"></div>
                    <Zap className="w-8 h-8 text-brand-secondary mb-6" />
                    <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2">Total Combined</p>
                    <h3 className="text-4xl font-black text-white tracking-tighter">
                        <AnimatedNumber value={(userInfo?.stakingBalance || 0) + (userInfo?.bonusBalance || 0)} />
                    </h3>
                    <p className="text-[8px] text-brand-secondary/70 font-bold uppercase tracking-widest mt-4">Aggregate achievement magnitude</p>
                </div>
            </div>

            {/* Reward History */}
            <div className="space-y-6">
                <header className="flex items-center justify-between">
                    <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                        <History className="w-5 h-5 text-slate-500" />
                        Incentive Ledger
                    </h3>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                        <Info className="w-3 h-3" /> System automatically credits rewards
                    </div>
                </header>

                <div className="bg-brand-card border border-brand-border rounded-[2.5rem] overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/[0.02] text-[10px] text-brand-subtext font-black uppercase tracking-widest">
                                    <th className="px-10 py-6">Achievement Source</th>
                                    <th className="px-10 py-6">Magnitude</th>
                                    <th className="px-10 py-6">Protocol Status</th>
                                    <th className="px-10 py-6 text-right">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loadingTransactions ? (
                                    <tr><td colSpan="4" className="px-10 py-20 text-center text-slate-600 italic font-mono font-bold tracking-widest uppercase">Reading achievement data...</td></tr>
                                ) : rewards.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-24 text-center">
                                            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                                <Star className="w-8 h-8 text-slate-700" />
                                            </div>
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Your achievement ledger is currently empty</p>
                                            <p className="text-slate-700 text-[8px] font-bold uppercase tracking-widest mt-2">Initialize nodes to trigger network rewards</p>
                                        </td>
                                    </tr>
                                ) : (
                                    rewards.map((tx) => (
                                        <tr key={tx._id} className="hover:bg-white/[0.01] transition-colors group">
                                            <td className="px-10 py-7">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                                                        tx.description.toLowerCase().includes('bonus') 
                                                        ? 'bg-brand-secondary/10 border-brand-secondary/20 text-brand-secondary' 
                                                        : 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                                                    }`}>
                                                        {tx.description.toLowerCase().includes('bonus') ? <Gift className="w-5 h-5" /> : <TrendingUp className="w-5 h-5" />}
                                                    </div>
                                                    <div>
                                                        <p className="text-white text-xs font-black uppercase tracking-tight">{tx.description}</p>
                                                        <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Network Incentive Distributed</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-7">
                                                <div className="flex items-baseline gap-1.5">
                                                    <span className="text-white font-black text-xl tracking-tighter">+{tx.amount.toLocaleString()}</span>
                                                    <span className="text-[10px] text-slate-600 font-black uppercase">CC</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-7">
                                                <span className="px-3 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary border border-brand-primary/20 text-[8px] font-black uppercase tracking-widest">
                                                    Finalized
                                                </span>
                                            </td>
                                            <td className="px-10 py-7 text-right">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-xs font-black text-slate-300 uppercase tracking-tight">{new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                    <span className="text-[9px] text-slate-600 font-bold uppercase mt-0.5">{new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserRewards;
