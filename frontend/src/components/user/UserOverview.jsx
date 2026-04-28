import React, { useState, useMemo } from 'react';
import { 
    ShieldCheck, Wallet, ArrowRight, Coins, TrendingUp, Award, 
    Zap, Users, History, ArrowUpRight, Copy, Check, PieChart as PieChartIcon, 
    TrendingDown, BarChart3, Activity, Info, Gift
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import AnimatedNumber from '../shared/AnimatedNumber';

const UserOverview = ({ userInfo, myRequests, myInvestments, globalCoins, totalSupply, setActiveTab, transactions }) => {
    const [copied, setCopied] = useState(false);

    // --- DATA CALCULATIONS ---
    const balances = useMemo(() => {
        const s = userInfo?.stakingBalance || 0;
        const st = userInfo?.interestBalance || 0;
        const r = userInfo?.commissionBalance || 0;
        const b = userInfo?.bonusBalance || 0;
        
        return {
            staked: s + st + r + b, // Consolidated Total for Main Balance
            staking: st,
            referral: r,
            bonus: b,
            withdrawn: (transactions || [])
                .filter(tx => tx.type === 'withdrawal' && tx.status === 'completed')
                .reduce((sum, tx) => sum + Math.abs(tx.amount), 0)
        };
    }, [userInfo, transactions]);

    const supplyData = useMemo(() => {
        const sold = totalSupply - globalCoins;
        const percent = (sold / totalSupply) * 100;
        return { sold, percent, remaining: globalCoins, value: sold * 0.25 };
    }, [globalCoins, totalSupply]);

    const investmentSummary = useMemo(() => {
        const active = (myInvestments || []).filter(inv => inv.status === 'active');
        const latest = active[0] || null;
        return {
            totalInvested: active.reduce((sum, inv) => sum + inv.planAmount, 0),
            totalBonus: active.reduce((sum, inv) => sum + (inv.coins - (inv.planAmount * 4)), 0),
            roi: latest ? (latest.stakingYears === 1 ? 3 : latest.stakingYears === 2 ? 4 : 5) : 0,
            nextDate: latest ? latest.nextRewardDate : null
        };
    }, [myInvestments]);

    // Calculate network qualification (mocked/estimated for UI)
    // In a real app, this would come from a specific 'referralStats' prop
    const networkStatus = { qualified: 4, total: 6 }; // Placeholder: 4/6 levels active

    const handleCopy = () => {
        navigator.clipboard.writeText(userInfo?.referralCode || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const chartData = useMemo(() => {
        // Mocking a growth curve for supply sales
        const points = 7;
        const base = supplyData.sold * 0.7;
        const growth = (supplyData.sold - base) / (points - 1);
        
        return Array.from({ length: points }, (_, i) => ({
            name: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
            coins: Math.round(base + (growth * i) + (Math.random() * growth * 0.2))
        }));
    }, [supplyData.sold]);

    const pieData = [
        { name: 'Sold', value: supplyData.sold },
        { name: 'Remaining', value: supplyData.remaining },
    ];

    const COLORS = ['#38bdf8', '#3b82f6']; // brand-primary, blue-500


    return (
        <div className="p-8 space-y-10 max-w-7xl mx-auto">
            {/* ROW 1: Financial Hub */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                    { label: 'Main Balance', val: balances.staked, icon: Wallet, color: 'text-brand-primary', bg: 'bg-brand-primary/10', glow: 'bg-brand-primary/5' },
                    { label: 'Staking Income', val: balances.staking, icon: TrendingUp, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10', glow: 'bg-brand-secondary/5' },
                    { label: 'Referral Income', val: balances.referral, icon: Users, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10', glow: 'bg-brand-secondary/5' },
                    { label: 'Bonus Income', val: balances.bonus, icon: Award, color: 'text-amber-500', bg: 'bg-amber-500/10', glow: 'bg-amber-500/5' },
                    { label: 'Total Withdrawn', val: balances.withdrawn, icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-500/10', glow: 'bg-red-500/5' },
                ].map((stat, i) => (
                    <div key={i} className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 relative overflow-hidden group hover:border-white/10 transition-all">
                        <div className={`absolute top-0 right-0 w-12 h-12 ${stat.glow} blur-xl`}></div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-2 rounded-lg ${stat.bg}`}>
                                <stat.icon className={`w-3.5 h-3.5 ${stat.color}`} />
                            </div>
                            <span className="text-[14px] text-slate-500 font-black uppercase tracking-[0.1em]">{stat.label}</span>
                        </div>
                        <div className="flex items-baseline gap-1.5">
                            <h4 className="text-3xl font-black text-white tracking-tighter">
                                <AnimatedNumber value={stat.val} />
                            </h4>
                            <span className="text-xs font-bold text-slate-500 uppercase">CC</span>
                        </div>
                        <p className="text-[14px] font-black text-brand-primary mt-2 flex items-center gap-1 opacity-60">
                            ≈ ${(stat.val/4).toLocaleString()} <span className="text-[10px] opacity-60 uppercase">USDT</span>
                        </p>
                    </div>
                ))}
            </div>

            {/* ROW 2: Network Intelligence Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Live Coin Supply */}
                <div className="lg:col-span-8 bg-brand-card border border-brand-border rounded-[2.5rem] p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    
                    <div className="flex items-center justify-between mb-8 relative z-10">
                        <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                            <Activity className="w-4 h-4 text-brand-primary shadow-[0_0_8px_rgba(56,189,248,0.4)]" />
                            Live Coin Supply
                        </h3>
                        <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg border border-white/5">
                            {['7D', '1M', '1Y'].map(t => (
                                <button key={t} className={`px-3 py-1 text-[10px] font-black rounded-md transition-all ${t === '7D' ? 'bg-brand-primary text-black' : 'text-slate-400 hover:text-white'}`}>{t}</button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                        {/* Doughnut Chart */}
                        <div className="md:col-span-5 h-[240px] relative">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%" cy="50%"
                                        innerRadius={60}
                                        outerRadius={85}
                                        paddingAngle={8}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip 
                                        contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                                        itemStyle={{ color: '#fff', fontWeight: 'bold' }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                <span className="text-2xl font-black text-white tracking-tighter">{supplyData.sold.toLocaleString()}</span>
                                <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest">Coins Sold</span>
                            </div>
                        </div>

                        {/* Line Chart */}
                        <div className="md:col-span-7 h-[240px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData}>
                                    <defs>
                                        <linearGradient id="colorCoins" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.03)" />
                                    <XAxis 
                                        dataKey="name" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{ fill: '#475569', fontSize: 9, fontWeight: 'bold' }} 
                                        dy={10}
                                    />
                                    <YAxis hide />
                                    <Tooltip 
                                        contentStyle={{ background: '#121826', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '10px' }}
                                        labelStyle={{ color: '#64748b', marginBottom: '4px' }}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="coins" 
                                        stroke="#38bdf8" 
                                        strokeWidth={3} 
                                        fillOpacity={1} 
                                        fill="url(#colorCoins)" 
                                        animationDuration={2000}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-white/5 pt-8">
                        {[
                            { name: 'Total Supply', value: '1,000,000', unit: 'CC', percent: 100, color: '#475569' },
                            { name: 'Coins Sold', value: supplyData.sold.toLocaleString(), unit: 'CC', percent: supplyData.percent, color: '#38bdf8' },
                            { name: 'Remaining', value: supplyData.remaining.toLocaleString(), unit: 'CC', percent: 100 - supplyData.percent, color: '#3b82f6' },
                            { name: 'Total Value', value: `$${supplyData.value.toLocaleString()}`, unit: 'USDT', percent: supplyData.percent, color: '#10b981' },
                        ].map((d, i) => (
                            <div key={i} className="flex flex-col">
                                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{d.name}</span>
                                <span className="text-sm font-black text-white leading-none">{d.value} <span className="text-[9px] text-slate-600 font-bold uppercase">{d.unit}</span></span>
                                <div className="h-1 w-full bg-white/5 rounded-full mt-2 overflow-hidden">
                                    <div className="h-full transition-all duration-1000" style={{ width: `${d.percent}%`, backgroundColor: d.color }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Active Investment Summary */}
                <div className="lg:col-span-4 bg-brand-card border border-brand-border rounded-[2.5rem] p-8 relative overflow-hidden group flex flex-col justify-between">
                    <div className="absolute bottom-0 right-0 w-64 h-64 bg-brand-primary/5 blur-[80px] -mb-32 -mr-32"></div>
                    
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex items-center gap-3">
                            <BarChart3 className="w-4 h-4 text-brand-primary" />
                            <h3 className="text-[12px] font-black text-white uppercase tracking-[0.2em]">Active Summary</h3>
                        </div>
                        <button onClick={() => setActiveTab('investments')} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[10px] font-black text-white uppercase hover:bg-white/10 transition-all">View</button>
                    </div>

                    <div className="flex items-center gap-6 flex-1">
                        <div className="space-y-4 flex-1">
                            {[
                                { label: 'Invested', val: investmentSummary.totalInvested.toLocaleString(), color: 'text-white' },
                                { label: 'Bonus', val: investmentSummary.totalBonus.toLocaleString(), color: 'text-brand-secondary' },
                                { label: 'Monthly', val: investmentSummary.roi + '%', color: 'text-orange-400' },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center bg-white/5 p-3 rounded-xl border border-white/5">
                                    <span className="text-[11px] text-slate-500 font-black uppercase">{item.label}</span>
                                    <h4 className={`text-base font-black tracking-tight ${item.color}`}>{item.val}</h4>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/5 flex justify-between items-center">
                        <div>
                            <p className="text-[10px] text-slate-500 font-black uppercase mb-0.5 tracking-widest">Next Credit</p>
                            <h4 className="text-base font-black text-white tracking-tighter">
                                {investmentSummary.nextDate ? new Date(investmentSummary.nextDate).toLocaleDateString(undefined, { day: '2-digit', month: 'short' }) : '---'}
                            </h4>
                        </div>
                        <div className="text-right">
                             <p className="text-[10px] text-slate-500 font-black uppercase mb-0.5 tracking-widest">Total Staked</p>
                             <h4 className="text-base font-black text-brand-primary tracking-tighter">
                                {(balances.staking + balances.staked).toLocaleString()} <span className="text-[10px] opacity-40">CC</span>
                             </h4>
                        </div>
                    </div>
                </div>
            </div>

            {/* ROW 3: Analytics Ternary Split */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* 1. Income Breakdown */}
                <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 flex flex-col h-full">
                    <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6">Income Breakdown</h3>
                    
                    <div className="flex items-center gap-7">
                        {/* Multi-segment Donut */}
                        <div className="relative w-32 h-32">
                            <svg className="w-full h-full transform -rotate-90">
                                <circle cx="50%" cy="50%" r="40%" className="stroke-white/5 fill-transparent" strokeWidth="12" />
                                {/* Staking Portion */}
                                <circle
                                    cx="50%" cy="50%" r="40%"
                                    className="stroke-brand-secondary fill-transparent transition-all duration-1000"
                                    strokeWidth="12"
                                    strokeDasharray={`${(balances.staking / (balances.staking + balances.referral + balances.bonus || 1)) * 100} 100`}
                                    pathLength="100"
                                />
                                {/* Referral Portion */}
                                <circle
                                    cx="50%" cy="50%" r="40%"
                                    className="stroke-blue-400 fill-transparent transition-all duration-1000"
                                    strokeWidth="12"
                                    strokeDasharray={`${(balances.referral / (balances.staking + balances.referral + balances.bonus || 1)) * 100} 100`}
                                    strokeDashoffset={`${-(balances.staking / (balances.staking + balances.referral + balances.bonus || 1)) * 100}`}
                                    pathLength="100"
                                />
                                {/* Bonus Portion */}
                                <circle
                                    cx="50%" cy="50%" r="40%"
                                    className="stroke-purple-400 fill-transparent transition-all duration-1000"
                                    strokeWidth="12"
                                    strokeDasharray={`${(balances.bonus / (balances.staking + balances.referral + balances.bonus || 1)) * 100} 100`}
                                    strokeDashoffset={`${-((balances.staking + balances.referral) / (balances.staking + balances.referral + balances.bonus || 1)) * 100}`}
                                    pathLength="100"
                                />
                            </svg>
                        </div>

                        {/* Legend */}
                        <div className="space-y-4">
                            {[
                                { label: 'Staking Income', val: balances.staking, color: 'bg-brand-secondary' },
                                { label: 'Referral Income', val: balances.referral, color: 'bg-blue-400' },
                                { label: 'Bonus Income', val: balances.bonus, color: 'bg-purple-400' },
                            ].map((item, i) => (
                                <div key={i}>
                                    <div className="flex items-center gap-2 mb-0.5">
                                        <div className={`w-2.5 h-2.5 rounded-full ${item.color}`}></div>
                                        <span className="text-sm text-white font-bold">{item.label}</span>
                                    </div>
                                    <p className="text-sm text-slate-500 font-bold pl-4 leading-none">{item.val.toLocaleString()}.00 Coins</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-auto pt-5 border-t border-white/5 flex justify-between items-center">
                        <span className="text-sm font-bold text-slate-500 uppercase">Total Income</span>
                        <span className="text-xl font-black text-brand-secondary">{(balances.staking + balances.referral + balances.bonus).toLocaleString()}.00 Coins</span>
                    </div>
                </div>

                {/* 2. Recent Activity */}
                <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 flex flex-col h-full">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider">Recent Activity</h3>
                        <button onClick={() => setActiveTab('transactions')} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-white uppercase hover:bg-white/10">View All</button>
                    </div>

                    <div className="space-y-4">
                        {(transactions || []).slice(0, 5).map((tx, i) => {
                            const isNegative = ['withdrawal', 'investment'].includes(tx.type);
                            const config = {
                                investment: { icon: TrendingDown, color: 'bg-green-500', label: 'Invested in Plan' },
                                reward: { icon: TrendingUp, color: 'bg-blue-500', label: 'Staking Income Credited' },
                                referral: { icon: Users, color: 'bg-purple-500', label: 'Referral Income Received' },
                                bonus: { icon: Gift, color: 'bg-orange-500', label: 'Bonus Income Received' },
                                withdrawal: { icon: TrendingDown, color: 'bg-red-500', label: 'Withdraw Request' }
                            }[tx.type] || { icon: Activity, color: 'bg-slate-500', label: tx.type };

                            return (
                                <div key={i} className="flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config.color} text-white shadow-lg shadow-black/20 shrink-0`}>
                                            <config.icon className="w-5 h-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[14px] font-black text-white leading-tight truncate">{config.label}</p>
                                            <p className="text-[11px] text-slate-500 font-bold mt-0.5">
                                                {new Date(tx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className={`text-sm font-black ${isNegative ? 'text-white' : 'text-brand-secondary'}`}>
                                            {isNegative ? '-' : '+'}{Math.abs(tx.amount).toLocaleString()}.00
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 3. Referral Overview */}
                <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 flex flex-col h-full">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-black text-white uppercase tracking-wider">Referral</h3>
                        <button onClick={() => setActiveTab('referral')} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-black text-white uppercase">View Team</button>
                    </div>

                    <div className="p-3 bg-brand-background/50 border border-dashed border-white/10 rounded-xl flex items-center justify-between mb-4">
                        <h4 className="text-lg font-black text-white tracking-widest uppercase">{userInfo?.referralCode}</h4>
                        <button onClick={handleCopy} className="p-1.5 transition-transform active:scale-95 text-slate-500 hover:text-brand-secondary">
                            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-2 mt-auto">
                        {[
                            { label: 'Total Referrals', val: userInfo?.referralCount || 0, icon: Users, color: 'text-green-500' },
                            { label: 'Active Referrals', val: userInfo?.referralCount || 0, icon: Users, color: 'text-blue-500' },
                            { label: 'Team Earnings', val: balances.referral.toLocaleString(), icon: Coins, color: 'text-purple-500' }
                        ].map((item, i) => (
                            <div key={i} className="flex justify-between items-center p-3 bg-white/5 border border-white/5 rounded-xl group hover:border-white/10 transition-all">
                                <div>
                                    <p className="text-[12px] text-slate-500 font-black uppercase mb-0.5">{item.label}</p>
                                    <h4 className="text-base font-black text-white tracking-tight">{item.val}</h4>
                                </div>
                                <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${item.color}`}>
                                    <item.icon className="w-4 h-4" />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserOverview;

