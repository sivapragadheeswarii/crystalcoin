import React, { useState } from 'react';
import { ArrowRightLeft, ShieldAlert, CheckCircle, Clock, Wallet } from 'lucide-react';
import api from '../../utils/api';

const WithdrawRequest = ({ userInfo, fetchProfile }) => {
    const commission = userInfo?.commissionBalance || 0;
    const bonus = userInfo?.bonusBalance || 0;
    const staking = userInfo?.stakingBalance || 0;
    const totalAvailable = commission + bonus + staking;

    const [coinAmount, setCoinAmount] = useState('');
    const [safePalId, setSafePalId] = useState('');
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);

    // Calculations based on 1 CC = 0.25 USDT
    const mappedCoins = Number(coinAmount) || 0;
    const usdtEquivalent = mappedCoins / 4;
    const taxDeduction = usdtEquivalent * 0.05; // 5% flat fee
    const netUsdt = usdtEquivalent - taxDeduction;

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (mappedCoins < 1000) {
            return alert('Minimum withdrawal amount is 1000 Coins');
        }
        if (mappedCoins > totalAvailable) {
            return alert('Insufficient total coin balance');
        }
        if (!safePalId) {
            return alert('Please provide your SafePal UPI ID');
        }

        setLoading(true);
        try {
            const { data } = await api.post('/withdrawals/request', {
                coins: mappedCoins,
                safePalId
            });
            setStep(2);
            if (fetchProfile) fetchProfile(); // Sync new locked balance
        } catch (error) {
            console.error('Withdrawal error:', error);
            alert(error.response?.data?.message || 'Error processing withdrawal');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in-up p-8 max-w-4xl mx-auto space-y-8 pb-24">
            <header className="mb-10">
                <div className="flex items-center gap-4 mb-2">
                    <div className="w-12 h-12 bg-purple-500/10 border border-purple-500/20 rounded-2xl flex items-center justify-center">
                        <ArrowRightLeft className="w-6 h-6 text-purple-500" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black text-white uppercase tracking-tight">Withdraw Assets</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Convert your protocol yields to native USDT</p>
                    </div>
                </div>
            </header>

            {step === 1 && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-[#121212] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[50px] rounded-full point-events-none"></div>
                            
                            <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                <div>
                                    <div className="flex justify-between items-end mb-3">
                                        <label className="block text-[10px] uppercase text-slate-500 font-black tracking-widest">Withdrawal Amount (Coins)</label>
                                        <p className="text-[9px] uppercase tracking-widest font-bold text-slate-600">Min. Limit: <span className="text-purple-500">1,000 CC</span></p>
                                    </div>
                                    <div className="relative">
                                        <Wallet className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                        <input
                                            type="number"
                                            value={coinAmount}
                                            onChange={(e) => setCoinAmount(e.target.value)}
                                            placeholder="Enter coin magnitude (e.g. 5000)"
                                            className="w-full bg-black/60 border border-white/10 rounded-2xl pl-14 pr-24 py-4 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-bold tracking-widest outline-none placeholder:text-slate-700"
                                        />
                                        <button 
                                            type="button" 
                                            onClick={() => setCoinAmount(totalAvailable)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2 bg-white/5 text-slate-400 hover:text-white font-black text-[9px] uppercase tracking-widest rounded-xl transition-colors"
                                        >
                                            Max
                                        </button>
                                    </div>
                                </div>

                                {mappedCoins >= 1000 ? (
                                    <div className="animate-fade-in-up space-y-6 border-t border-white/5 pt-6 mt-6">
                                        <div>
                                            <label className="block text-[10px] uppercase text-slate-500 font-black tracking-widest mb-3">Target SafePal UPI Identification</label>
                                            <input
                                                type="text"
                                                value={safePalId}
                                                onChange={(e) => setSafePalId(e.target.value)}
                                                placeholder="Enter SafePal Wallet Address / ID"
                                                className="w-full bg-black/60 border border-white/10 rounded-2xl px-6 py-4 text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all font-bold tracking-widest font-mono outline-none placeholder:text-slate-700"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={loading || mappedCoins > totalAvailable || !safePalId}
                                            className="w-full py-4 bg-purple-500 hover:bg-purple-400 text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl transition-all shadow-[0_0_20px_rgba(168,85,247,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            {loading ? 'Processing Sync...' : 'Confirm External Payout'}
                                        </button>
                                    </div>
                                ) : (
                                    <div className="p-6 border border-dashed border-white/10 rounded-2xl text-center mt-6">
                                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Enter a magnitude of at least 1,000 Coins to unlock target destination.</p>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="pro-card p-6 border-white/5 bg-[#121212]/80">
                            <h4 className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                <ShieldAlert className="w-4 h-4 text-purple-500" />
                                Liquidity Estimation
                            </h4>
                            
                            <div className="space-y-4">
                                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Selected Coins</span>
                                    <span className="text-sm font-black text-white">{mappedCoins.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Gross USDT Value</span>
                                    <span className="text-sm font-black text-slate-300">${usdtEquivalent.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                                </div>
                                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                                    <span className="text-[10px] text-red-500/70 font-bold uppercase tracking-widest">Platform Tax (5%)</span>
                                    <span className="text-sm font-black text-red-500/90">-${taxDeduction.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                                </div>
                                <div className="flex justify-between items-center pt-2">
                                    <span className="text-[11px] text-purple-500 font-black uppercase tracking-widest">Net Payable USDT</span>
                                    <span className="text-2xl font-black text-white">${netUsdt.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                                </div>
                            </div>
                        </div>

                        <div className="p-6 rounded-2xl bg-purple-500/5 border border-purple-500/10">
                            <p className="text-[10px] text-purple-500/70 font-black uppercase tracking-widest mb-2">Available to Withdraw</p>
                            <h3 className="text-2xl font-black text-purple-500">{totalAvailable.toLocaleString()} <span className="text-xs">CC</span></h3>
                            <p className="text-[8px] text-slate-500 uppercase tracking-widest mt-2 font-bold leading-relaxed">
                                Funds are deducted sequentially from Commission, Bonus, and Staking balances.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {step === 2 && (
                <div className="pro-card py-20 text-center animate-fade-in border border-green-500/20 bg-green-500/5">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-500" />
                    </div>
                    <h3 className="text-3xl font-black text-white uppercase tracking-tight mb-2">Request Enqueued</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest max-w-md mx-auto leading-relaxed mb-8">
                        Your extraction request for {netUsdt.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} USDT has been forwarded to administration. Your CC balance reflects the mapped lock.
                    </p>
                    <button 
                        onClick={() => { setStep(1); setCoinAmount(''); setSafePalId(''); }}
                        className="px-8 py-4 bg-white/5 border border-white/10 text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-xl hover:bg-white/10 transition-all"
                    >
                        Initiate Another Transfer
                    </button>
                </div>
            )}
        </div>
    );
};

export default WithdrawRequest;
