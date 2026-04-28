import React, { useState } from 'react';
import { 
    Briefcase, Zap, CheckCircle, Award, TrendingUp, Calendar, 
    Timer, ShieldCheck, ArrowUpRight, BarChart3, Users, Gift, ChevronRight, Star
} from 'lucide-react';
import AnimatedNumber from '../shared/AnimatedNumber';

const MyInvestments = ({ myInvestments, myRequests, loadingInvestments, loadingRequests, transactions, stakingPlans, userInfo, setActiveTab }) => {
    const [activeTab, setActiveTabLocal] = useState('active');

    // Summary Calculations
    const activePlans = myInvestments.filter(inv => inv.status === 'active');
    const completedPlans = myInvestments.filter(inv => inv.status === 'completed');
    
    const totalInvestedCoins = myInvestments.reduce((acc, inv) => acc + (inv.planAmount * 4), 0);
    const totalBonusCoins = myInvestments.reduce((acc, inv) => acc + (inv.coins - (inv.planAmount * 4)), 0);
    
    // Summary Calculations: Total Returns (Sum of ALL earning streams)
    const totalReturns = (transactions || [])
        .filter(tx => ['reward', 'referral', 'bonus'].includes(tx.type) && tx.status === 'completed')
        .reduce((sum, tx) => sum + tx.amount, 0);
    
    // Sidebar Calculations (Granular Breakdown)
    const stakingIncome = (transactions || [])
        .filter(tx => tx.type === 'reward' && tx.status === 'completed')
        .reduce((sum, tx) => sum + tx.amount, 0);
    
    const referralIncome = (transactions || [])
        .filter(tx => tx.type === 'referral' && tx.status === 'completed')
        .reduce((sum, tx) => sum + tx.amount, 0);

    const bonusIncome = (transactions || [])
        .filter(tx => tx.type === 'bonus' && tx.status === 'completed')
        .reduce((sum, tx) => sum + tx.amount, 0);
    
    const totalEarned = stakingIncome + referralIncome + bonusIncome;

    // Helper: Calculate progress percentage
    const getProgress = (createdAt, stakingYears) => {
        const start = new Date(createdAt);
        const now = new Date();
        const totalMonths = stakingYears * 12;
        const elapsedMonths = Math.max(0, (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth()));
        const percent = Math.min(100, Math.floor((elapsedMonths / totalMonths) * 100));
        return { percent, current: elapsedMonths, total: totalMonths };
    };

    const getYield = (invId) => {
        return (transactions || [])
            .filter(tx => tx.investment === invId && tx.type === 'reward')
            .reduce((sum, tx) => sum + tx.amount, 0);
    };

    const getROI = (years) => {
        const p = (stakingPlans || []).find(sp => sp.duration === years);
        return p ? p.roi : (years === 1 ? 3 : years === 2 ? 4 : 5);
    };

    const PlanCard = ({ inv }) => {
        const progress = getProgress(inv.createdAt, inv.stakingYears);
        const roiPercent = getROI(inv.stakingYears);
        const monthlyCC = Math.floor(inv.coins * (roiPercent / 100));
        const totalYield = getYield(inv._id);

        return (
            <div className="bg-brand-card/30 border border-brand-border rounded-[1.5rem] p-6 group hover:border-brand-primary/40 transition-all mb-6">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center mb-6">
                    {/* Start Date (Moved to First) */}
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20 group-hover:scale-110 transition-transform">
                            <Calendar className="w-6 h-6 text-brand-primary" />
                        </div>
                        <div>
                            <p className="text-[11px] text-brand-subtext font-bold uppercase tracking-widest mb-1 opacity-60">Start Date</p>
                            <h4 className="text-sm font-black text-white">{new Date(inv.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</h4>
                        </div>
                    </div>

                    {/* Invested Amount */}
                    <div className="text-center md:text-left">
                        <p className="text-[11px] text-brand-subtext font-bold uppercase tracking-widest mb-1 opacity-60">Invested Amount</p>
                        <h4 className="text-xl font-black text-white tracking-tighter">{(inv.planAmount * 4).toLocaleString()}</h4>
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Coins</span>
                    </div>

                    {/* Return Rate */}
                    <div className="text-center md:text-left">
                        <p className="text-[11px] text-brand-subtext font-bold uppercase tracking-widest mb-1 opacity-60">Monthly Return</p>
                        <h4 className="text-xl font-black text-green-500 tracking-tighter">{roiPercent}%</h4>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">({monthlyCC} Coins)</span>
                    </div>

                    {/* Total Return */}
                    <div className="text-center md:text-left">
                        <p className="text-[11px] text-brand-subtext font-bold uppercase tracking-widest mb-1 opacity-60">Total Return</p>
                        <h4 className="text-xl font-black text-white tracking-tighter">{(inv.coins + totalYield).toLocaleString()}</h4>
                        <span className="text-[10px] text-slate-500 font-bold uppercase">Coins</span>
                    </div>

                    {/* Next Credit */}
                    <div className="text-center md:text-left">
                        <p className="text-[11px] text-brand-subtext font-bold uppercase tracking-widest mb-1 opacity-60">Next Credit</p>
                        <h4 className="text-sm font-black text-brand-primary">{new Date(inv.nextRewardDate).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</h4>
                        <p className="text-[10px] text-slate-600 font-bold uppercase mt-0.5">Scheduled</p>
                    </div>
                </div>

                {/* Progress Bar Area */}
                <div className="pt-4 border-t border-white/5">
                    <div className="flex justify-between items-center mb-3">
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[0.2em]">Plan Progress: <span className="text-white">Month {progress.current} of {progress.total}</span></p>
                        <span className="text-sm text-brand-primary font-black opacity-80">{progress.percent}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-gradient-to-r from-brand-primary/40 to-brand-primary transition-all duration-1000 shadow-[0_0_10px_rgba(56,189,248,0.3)]"
                            style={{ width: `${progress.percent}%` }}
                        ></div>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="animate-fade-in-up p-8 max-w-7xl mx-auto">
            {/* ROW 1: Metric Overview */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
                {[
                    { label: 'Total Invested', val: totalInvestedCoins, usd: totalInvestedCoins / 4, icon: Briefcase, color: 'brand-primary' },
                    { label: 'Total Bonus', val: totalBonusCoins, usd: totalBonusCoins / 4, icon: Gift, color: 'brand-secondary' },
                    { label: 'Total Returns', val: totalReturns, usd: totalReturns / 4, icon: TrendingUp, color: 'blue-400' },
                    { label: 'Active Plans', val: activePlans.length, plans: true, icon: BarChart3, color: 'brand-primary' },
                    { label: 'Total Completed', val: completedPlans.length, plans: true, icon: CheckCircle, color: 'red-400' }
                ].map((stat, i) => (
                    <div key={i} className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 relative overflow-hidden group">
                        <div className={`absolute top-4 right-4 w-10 h-10 rounded-xl bg-${stat.color}/10 flex items-center justify-center`}>
                            <stat.icon className={`w-5 h-5 text-${stat.color}`} />
                        </div>
                        <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mb-2">{stat.label}</p>
                        <div className="flex items-baseline gap-1.5">
                            <h4 className="text-3xl font-black text-white tracking-tighter">
                                <AnimatedNumber value={stat.val} />
                            </h4>
                            <span className="text-xs font-bold text-slate-500 uppercase">{stat.plans ? 'Plans' : 'Coins'}</span>
                        </div>
                        {stat.usd !== undefined && (
                            <p className="text-[11px] font-bold text-brand-primary mt-1 opacity-70">≈ ${stat.usd.toLocaleString()} USDT</p>
                        )}
                        {stat.plans && (
                            <p className={`text-[11px] font-bold text-${stat.color} mt-1 opacity-70`}>{stat.label === 'Active Plans' ? 'Total Running' : 'Completed'}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* ROW 2: Main Layout Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Plan Terminal (Tabs) */}
                <div className="lg:col-span-9">
                    <div className="flex items-center gap-8 mb-8 border-b border-white/5 pb-4">
                        {['active', 'completed'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTabLocal(tab)}
                                className={`text-[13px] font-black uppercase tracking-[0.2em] relative py-2 transition-all ${
                                    activeTab === tab ? 'text-brand-primary opacity-100' : 'text-slate-500 opacity-60 hover:opacity-100'
                                }`}
                            >
                                {tab} Plans
                                {activeTab === tab && (
                                    <div className="absolute bottom-[-1px] left-0 w-full h-0.5 bg-brand-primary shadow-[0_0_10px_rgba(56,189,248,0.5)]"></div>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="space-y-4">
                        {activeTab === 'active' ? (
                            loadingInvestments ? (
                                <div className="py-20 text-center text-slate-500 font-mono italic animate-pulse">Scanning blockchain nodes...</div>
                            ) : activePlans.length === 0 ? (
                                <div className="py-20 text-center bg-brand-card/10 border border-brand-border rounded-[2rem]">
                                    <BarChart3 className="w-12 h-12 text-slate-700 mx-auto mb-4 opacity-20" />
                                    <p className="text-slate-600 font-black uppercase tracking-widest text-[10px]">No active terminals connected.</p>
                                </div>
                            ) : activePlans.map(inv => <PlanCard key={inv._id} inv={inv} />)
                        ) : (
                            completedPlans.length === 0 ? (
                                <div className="py-20 text-center bg-brand-card/10 border border-brand-border rounded-[2rem]">
                                    <CheckCircle className="w-12 h-12 text-slate-700 mx-auto mb-4 opacity-20" />
                                    <p className="text-slate-600 font-black uppercase tracking-widest text-[10px]">No completed terms recorded.</p>
                                </div>
                            ) : completedPlans.map(inv => <PlanCard key={inv._id} inv={inv} />)
                        )}
                    </div>
                </div>

                {/* Right: Intelligence Sidebar */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Earnings Summary */}
                    <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 shadow-2xl">
                        <h4 className="text-xs font-black text-white uppercase tracking-widest mb-6">Earnings Summary</h4>
                        <div className="space-y-5 mb-8">
                            {[
                                { label: 'Staking Income', val: stakingIncome, icon: TrendingUp, color: 'text-green-500' },
                                { label: 'Referral Income', val: referralIncome, icon: Users, color: 'text-blue-400' },
                                { label: 'Bonus Income', val: bonusIncome, icon: Gift, color: 'text-purple-400' }
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center group">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center transition-colors group-hover:bg-brand-primary/10`}>
                                            <item.icon className="w-4 h-4 text-brand-subtext group-hover:text-brand-primary" />
                                        </div>
                                        <span className="text-[12px] text-slate-400 font-bold uppercase tracking-tight">{item.label}</span>
                                    </div>
                                    <span className={`text-[12px] font-black ${item.color}`}>{item.val.toFixed(2)} Coins</span>
                                </div>
                            ))}
                        </div>
                        <div className="pt-6 border-t border-white/5 flex justify-between items-baseline">
                            <span className="text-sm font-black text-white uppercase">Total Earned</span>
                            <span className="text-base font-black text-green-500">{totalEarned.toFixed(2)} Coins</span>
                        </div>
                    </div>

                    {/* Plan Benefits */}
                    <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6">
                         <h4 className="text-xs font-black text-white uppercase tracking-widest mb-6">Plan Benefits</h4>
                         <div className="space-y-4 mb-8">
                            {[
                                'Higher monthly returns',
                                'Get bonus on maturity',
                                'Priority network support',
                                'Flexible node withdrawals',
                                'Secure & transparent'
                            ].map((benefit, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-4 h-4 rounded-full bg-green-500/10 flex items-center justify-center">
                                        <CheckCircle className="w-2.5 h-2.5 text-green-500" />
                                    </div>
                                    <span className="text-[12px] text-slate-400 font-medium">{benefit}</span>
                                </div>
                            ))}
                         </div>
                         <button 
                            onClick={() => setActiveTab('availablePacks')}
                            className="w-full py-4 bg-gradient-to-r from-brand-primary to-brand-primary/80 rounded-2xl text-brand-background font-black text-[12px] uppercase tracking-widest hover:scale-[1.02] transition-all shadow-xl shadow-brand-primary/10 flex items-center justify-center gap-2"
                         >
                            Invest More <ArrowUpRight className="w-4 h-4" />
                         </button>
                    </div>

                    {/* Safety Banner */}
                    <div className="flex items-center gap-4 p-4 border border-brand-border rounded-2xl bg-white/5">
                        <ShieldCheck className="w-8 h-8 text-green-500/40" />
                        <p className="text-[10px] text-slate-500 leading-relaxed font-medium">Your investments are safe and secured with us. We use advanced node security to protect your crypto assets.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyInvestments;
