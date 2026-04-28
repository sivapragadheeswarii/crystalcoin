import React, { useState, useEffect } from 'react';
import { 
    Wallet, TrendingUp, Users, Gift, ArrowRightLeft, 
    ArrowUpRight, Info, Eye, Clock, ShieldCheck,
    Coins, Send, ExternalLink, Activity, ChevronRight,
    Search, Filter, Download
} from 'lucide-react';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
    CartesianGrid, Tooltip 
} from 'recharts';
import api from '../../utils/api';
import AnimatedNumber from '../shared/AnimatedNumber';

const UserWallet = ({ userInfo, transactions, loadingTransactions, setActiveTab, fetchProfile }) => {
    const [coinAmount, setCoinAmount] = useState('');
    const [paypalEmail, setPaypalEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [activeRange, setActiveRange] = useState('1D');

    // Balances
    const stakingIncome = userInfo?.interestBalance || 0;
    const referralIncome = userInfo?.commissionBalance || 0;
    const bonusIncome = userInfo?.bonusBalance || 0;
    const stakingBalance = userInfo?.stakingBalance || 0;
    const totalWithdrawn = userInfo?.totalWithdrawn || 0;
    const mainBalance = stakingIncome + referralIncome + bonusIncome + stakingBalance;
    const totalIncome = stakingIncome + referralIncome + bonusIncome;

    // Generate Dynamic Historical Chart Data
    const generateChartData = () => {
        if (!transactions || transactions.length === 0) {
            // If no history, show a flat line of the current balance
            return Array(7).fill(0).map((_, i) => ({
                time: `${i * 4}h`,
                value: mainBalance
            }));
        }

        // Sort by date (oldest first) to calculate cumulative balance
        const sorted = [...transactions].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        
        let rollingBalance = mainBalance;
        // Start from current balance and work backwards to find historical points
        const reverseTX = [...transactions].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        const points = [];
        let currentIterativeBalance = mainBalance;
        
        // Add current point
        points.push({
            time: 'Now',
            value: currentIterativeBalance
        });

        // Add historical points
        reverseTX.slice(0, 10).forEach(tx => {
            currentIterativeBalance -= tx.amount;
            points.push({
                time: new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                value: currentIterativeBalance
            });
        });

        return points.reverse(); // Newest last for the chart
    };

    const yieldData = generateChartData();

    // Calculate Dynamic 24h Yield
    const now = new Date();
    const last24h = new Date(now.getTime() - (24 * 60 * 60 * 1000));
    
    const yield24h = (transactions || [])
        .filter(tx => ['reward', 'referral', 'bonus', 'refund'].includes(tx.type) && tx.amount > 0 && new Date(tx.createdAt) >= last24h)
        .reduce((sum, tx) => sum + tx.amount, 0);
    
    const yieldPercentage = mainBalance > 0 ? ((yield24h / (mainBalance - yield24h)) * 100) : 0;

    const handleQuickWithdraw = async (e) => {
        e.preventDefault();
        const amount = Number(coinAmount);
        if (amount < 1000) return alert('Minimum withdrawal is 1000 Coins');
        if (amount > totalIncome) return alert('Insufficient income balance');
        if (!paypalEmail) return alert('Please provide your PayPal email');

        setIsSubmitting(true);
        try {
            await api.post('/withdrawals/request', {
                coins: amount,
                safePalId: paypalEmail
            });
            alert('Withdrawal request submitted!');
            setCoinAmount('');
            setPaypalEmail('');
            if (fetchProfile) fetchProfile();
            // Refresh history
            const { data } = await api.get('/withdrawals/my');
            setWithdrawals(data);
        } catch (error) {
            alert(error.response?.data?.message || 'Error processing withdrawal');
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'Pending': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
            case 'Rejected': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
        }
    };

    const stakingPercent = totalIncome > 0 ? (stakingIncome / totalIncome) * 100 : 0;
    const referralPercent = totalIncome > 0 ? (referralIncome / totalIncome) * 100 : 0;
    const bonusPercent = totalIncome > 0 ? (bonusIncome / totalIncome) * 100 : 0;

    const radius = 35;
    const circumference = 2 * Math.PI * radius;

    return (
        <div className="p-4 md:p-8 space-y-8 animate-fade-in pb-20 max-w-[1600px] mx-auto">
            {/* Top Stat Cards (5 Cards) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'Main Balance', val: mainBalance, color: 'emerald-500', icon: Wallet },
                    { label: 'Staking Income', val: stakingIncome, color: 'blue-500', icon: Activity },
                    { label: 'Referral Income', val: referralIncome, color: 'purple-500', icon: Users },
                    { label: 'Bonus Income', val: bonusIncome, color: 'orange-500', icon: Gift },
                    { label: 'Total Withdrawn', val: totalWithdrawn * 4, isUSD: true, usd: totalWithdrawn, color: 'red-400', icon: ArrowRightLeft },
                ].map((item, i) => (
                    <div key={i} className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 relative overflow-hidden group">
                        <div className={`absolute top-4 right-4 w-10 h-10 rounded-xl bg-${item.color}/10 flex items-center justify-center`}>
                            <item.icon className={`w-5 h-5 text-${item.color}`} />
                        </div>
                        <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mb-2">{item.label}</p>
                        <div className="flex items-baseline gap-1.5">
                            <h4 className="text-3xl font-black text-white tracking-tighter">
                                <AnimatedNumber value={item.isUSD ? item.usd : item.val} />
                            </h4>
                            <span className="text-xs font-bold text-slate-500 uppercase">
                                {item.isUSD ? 'USDT' : 'Coins'}
                            </span>
                        </div>
                        {item.isUSD ? (
                            <p className="text-[11px] font-bold text-red-400 mt-1 opacity-70">Payout History</p>
                        ) : (
                            <p className="text-[11px] font-bold text-brand-primary mt-1 opacity-70">≈ ${(item.val / 4).toLocaleString()} USDT</p>
                        )}
                    </div>
                ))}
            </div>

            {/* CC Protocol Yield Analysis Chart (Advanced Analytics) */}
            <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                                <Activity className="w-4 h-4 text-emerald-500" />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase">Total CC Assets</p>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-black text-white">{mainBalance.toLocaleString()} CC</span>
                                    <span className="text-[10px] text-emerald-500 font-black">≈ ${(mainBalance * 0.25).toLocaleString()} USDT</span>
                                </div>
                            </div>
                       </div>
                        <div className="hidden md:block h-8 w-[1px] bg-white/10"></div>
                        <div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase mb-1">Last 24h Yield</p>
                            <p className="text-sm font-black text-white">
                                {yield24h.toLocaleString()} CC 
                                <span className={`ml-2 ${yield24h >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                                    ({yield24h >= 0 ? '+' : ''}{yieldPercentage.toFixed(2)}%)
                                </span>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-white/5 p-1 rounded-xl border border-white/10">
                        {['1H', '4H', '1D', '1W', '1M', '6M'].map(range => (
                            <button
                                key={range}
                                onClick={() => setActiveRange(range)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${activeRange === range ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:text-white'}`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                </header>

                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={yieldData}>
                            <defs>
                                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#1A1B23" vertical={false} />
                            <XAxis 
                                dataKey="time" 
                                axisLine={false} 
                                tickLine={false} 
                                tick={{fill: '#475569', fontSize: 10, fontWeight: 700}} 
                                dy={10}
                            />
                            <YAxis 
                                hide 
                                domain={['dataMin - 100', 'dataMax + 100']}
                            />
                            <Tooltip 
                                contentStyle={{backgroundColor: '#0D0E12', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px'}}
                                itemStyle={{color: '#10B981', fontWeight: 900}}
                            />
                            <Area 
                                type="monotone" 
                                dataKey="value" 
                                stroke="#10B981" 
                                strokeWidth={3}
                                fillOpacity={1} 
                                fill="url(#colorValue)" 
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Middle Section: Income Details & Quick Withdraw */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Income Details */}
                <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight mb-8">Income Details</h3>
                    <div className="flex flex-col md:flex-row items-center gap-12">
                        {/* Donut Chart */}
                        <div className="relative w-48 h-48 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#1A1B23" strokeWidth="12" />
                                <circle 
                                    cx="50" cy="50" r={radius} fill="transparent" stroke="#3B82F6" strokeWidth="12" 
                                    strokeDasharray={`${(stakingPercent / 100) * circumference} ${circumference}`} 
                                    strokeDashoffset="0"
                                    strokeLinecap={stakingPercent > 0 ? 'round' : 'butt'}
                                />
                                <circle 
                                    cx="50" cy="50" r={radius} fill="transparent" stroke="#A855F7" strokeWidth="12" 
                                    strokeDasharray={`${(referralPercent / 100) * circumference} ${circumference}`} 
                                    strokeDashoffset={`${-(stakingPercent / 100) * circumference}`}
                                    strokeLinecap={referralPercent > 0 ? 'round' : 'butt'}
                                />
                                <circle 
                                    cx="50" cy="50" r={radius} fill="transparent" stroke="#F59E0B" strokeWidth="12" 
                                    strokeDasharray={`${(bonusPercent / 100) * circumference} ${circumference}`} 
                                    strokeDashoffset={`${-((stakingPercent + referralPercent) / 100) * circumference}`}
                                    strokeLinecap={bonusPercent > 0 ? 'round' : 'butt'}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <p className="text-[10px] text-slate-500 font-bold uppercase">Total Income</p>
                                <p className="text-xl font-black text-white">{totalIncome.toLocaleString()}</p>
                                <p className="text-[9px] text-slate-600 font-bold uppercase">Coins</p>
                            </div>
                        </div>

                        {/* Legend Table */}
                        <div className="flex-1 w-full space-y-4">
                            {[
                                { label: 'Staking Income', val: stakingIncome, color: '#3B82F6', pct: stakingPercent },
                                { label: 'Referral Income', val: referralIncome, color: '#A855F7', pct: referralPercent },
                                { label: 'Bonus Income', val: bonusIncome, color: '#F59E0B', pct: bonusPercent },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                                        <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wide group-hover:text-white transition-colors">{item.label}</span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-black text-white">{item.val.toLocaleString()} <span className="text-[10px] text-slate-500">Coins</span></p>
                                        <p className="text-[9px] text-slate-600 font-bold">{item.pct.toFixed(1)}%</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick Withdraw */}
                <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute -bottom-8 -right-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Wallet className="w-48 h-48 text-cyan-500" />
                    </div>
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-lg font-bold text-white uppercase tracking-tight">Quick Withdraw</h3>
                        <span className="text-[10px] text-green-500 font-black uppercase tracking-widest">Min. Withdraw : 1000 Coins</span>
                    </div>

                    <form onSubmit={handleQuickWithdraw} className="space-y-6 relative z-10">
                        <div>
                            <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Amount (Coins)</label>
                            <div className="relative">
                                <input 
                                    type="number" 
                                    className="w-full bg-black/60 border border-white/10 rounded-xl py-4 pl-4 pr-12 text-white font-bold outline-none focus:border-cyan-500/50 transition-all"
                                    placeholder="Enter amount"
                                    value={coinAmount}
                                    onChange={(e) => setCoinAmount(e.target.value)}
                                />
                                <Coins className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">PayPal Email</label>
                            <div className="relative">
                                <input 
                                    type="email" 
                                    className="w-full bg-black/60 border border-white/10 rounded-xl py-4 pl-4 pr-12 text-white font-bold outline-none focus:border-cyan-500/50 transition-all"
                                    placeholder="Enter your PayPal email"
                                    value={paypalEmail}
                                    onChange={(e) => setPaypalEmail(e.target.value)}
                                />
                                <Send className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 rotate-45" />
                            </div>
                        </div>

                        <button 
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all disabled:opacity-50"
                        >
                            {isSubmitting ? 'Processing...' : 'Request Withdraw'}
                        </button>
                    </form>
                </div>
            </div>

        </div>
    );
};

export default UserWallet;
