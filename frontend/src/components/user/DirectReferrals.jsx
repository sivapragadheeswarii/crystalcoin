import React, { useEffect, useState } from 'react';
import { 
    Users, Mail, Phone, Calendar, Hash, Activity, 
    TrendingUp, Award, Copy, Share2, Zap, LayoutGrid, 
    ArrowUpRight, Info, CheckCircle2, UserPlus, Gift, TrendingDown 
} from 'lucide-react';
import api from '../../utils/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const DirectReferrals = () => {
    const [data, setData] = useState({
        summary: { totalCount: 0, activeCount: 0, inactiveCount: 0, totalEarnings: 0, referralRewards: 0 },
        referrals: [],
        chartData: []
    });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [copySuccess, setCopySuccess] = useState(false);
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const referralLink = `${window.location.origin}/register?ref=${userInfo?.referralCode}`;

    useEffect(() => {
        const fetchReferralDash = async () => {
            try {
                const { data } = await api.get('/system/my-direct-referrals');
                setData(data);
            } catch (error) {
                console.error('Error fetching referral dashboard', error);
            } finally {
                setLoading(false);
            }
        };
        fetchReferralDash();
    }, []);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(referralLink);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">Synchronizing Network Data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in-up p-4 lg:p-8 max-w-[1600px] mx-auto space-y-8 pb-24">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Direct Referrals', value: data.summary.totalCount, sub: 'All Time', icon: Users, color: 'emerald' },
                    { label: 'Active Referrals', value: data.summary.activeCount, sub: 'Yielding', icon: UserPlus, color: 'blue' },
                    { label: 'Inactive Referrals', value: data.summary.inactiveCount, sub: 'Pending', icon: Activity, color: 'slate' },
                    { label: 'Total Earnings', value: data.summary.totalEarnings.toLocaleString(), sub: 'Coins', icon: TrendingUp, color: 'amber', usd: (data.summary.totalEarnings / 4).toFixed(2) },
                ].map((stat, i) => (
                    <div key={i} className="pro-card p-6 group hover:border-white/10 transition-all">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-500/10 flex items-center justify-center`}>
                                <stat.icon className={`w-5 h-5 text-${stat.color}-500`} />
                            </div>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{stat.sub}</span>
                        </div>
                        <h3 className="text-3xl font-black text-white mb-1">{stat.value}</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                            {stat.label}
                            {stat.usd && <span className={`ml-auto text-emerald-500 animate-pulse`}>≈ ${stat.usd} USD</span>}
                        </p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Referrals List */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="pro-card p-0 overflow-hidden">
                        <div className="p-8 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight">Direct Referrals List</h3>
                            <div className="flex items-center gap-4">
                                <div className="relative">
                                    <input 
                                        placeholder="Search ID..." 
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-[10px] uppercase font-bold text-white w-48 focus:border-white/20 outline-none transition-all pr-10" 
                                    />
                                    <Hash className="w-4 h-4 text-slate-600 absolute right-3 top-2" />
                                </div>
                            </div>
                        </div>
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-slate-600 text-[10px] uppercase tracking-widest font-black border-b border-white/5">
                                    <th className="px-8 py-5">User Details</th>
                                    <th className="px-8 py-5">User ID</th>
                                    <th className="px-8 py-5">Joined On</th>
                                    <th className="px-8 py-5">Status</th>
                                    <th className="px-8 py-5 text-right">Earning</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {data.referrals.filter(ref => 
                                    ref.userId.toLowerCase().includes(searchTerm.toLowerCase())
                                ).length === 0 ? (
                                    <tr><td colSpan="5" className="px-8 py-20 text-center text-slate-700 font-black uppercase tracking-widest text-[10px]">No matches found for "{searchTerm}"</td></tr>
                                ) : (
                                    data.referrals
                                        .filter(ref => ref.userId.toLowerCase().includes(searchTerm.toLowerCase()))
                                        .map((ref, idx) => (
                                        <tr key={ref._id} className="group hover:bg-white/[0.02] transition-colors">
                                            <td className="px-8 py-5">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 font-black text-xs text-white uppercase group-hover:scale-110 transition-all">
                                                        {ref.name.substring(0, 2)}
                                                    </div>
                                                    <div>
                                                        <p className="text-white text-sm font-black uppercase tracking-tight">{ref.name}</p>
                                                        <p className="text-[9px] text-slate-500 font-bold truncate max-w-[150px]">{ref.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/5 px-2 py-1 rounded border border-emerald-500/10 uppercase">
                                                    {ref.userId}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5">
                                                <p className="text-[10px] text-slate-400 font-bold uppercase">{new Date(ref.joinDate).toLocaleDateString()}</p>
                                            </td>
                                            <td className="px-8 py-5">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter ${
                                                    ref.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-500 text-opacity-50'
                                                }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${ref.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                                                    {ref.status}
                                                </span>
                                            </td>
                                            <td className="px-8 py-5 text-right">
                                                <p className={`text-sm font-black ${ref.earnings > 0 ? 'text-emerald-400' : 'text-slate-700'}`}>
                                                    {ref.earnings || '0.00'}
                                                </p>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                        <div className="p-6 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-white/[0.01]">
                            <p>Showing 1 to {data.referrals.length} of {data.summary.totalCount} referrals</p>
                            <div className="flex items-center gap-2">
                                <button className="p-2 h-8 w-8 rounded bg-white/5 text-slate-400 hover:bg-white/10 transition-all flex items-center justify-center">1</button>
                            </div>
                        </div>
                    </div>

                    {/* Bonus Structure */}
                    <div className="pro-card p-8">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-8">Referral Bonus Structure</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-blue-500/20 transition-all group">
                                <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all shrink-0">
                                    <Users className="w-6 h-6 text-blue-500" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Step 01</p>
                                    <h4 className="text-lg font-black text-white">Invite Friends</h4>
                                    <p className="text-[10px] text-slate-600 font-bold mt-1 uppercase">Share your unique link with your network</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 transition-all group">
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all shrink-0">
                                    <UserPlus className="w-6 h-6 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Step 02</p>
                                    <h4 className="text-lg font-black text-white">New Registration</h4>
                                    <p className="text-[10px] text-slate-600 font-bold mt-1 uppercase">User signs up using your referral code</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 p-6 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-amber-500/20 transition-all group">
                                <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all shrink-0">
                                    <Award className="w-6 h-6 text-amber-500" />
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Step 03</p>
                                    <h4 className="text-lg font-black text-white">Earn Commission</h4>
                                    <p className="text-[10px] text-slate-600 font-bold mt-1 uppercase">Get 5% from their active staking plan</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-4 space-y-8">
                    {/* Chart Card */}
                    <div className="pro-card p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-lg font-black text-white uppercase tracking-tight">Earnings Overview</h3>
                            <span className="text-[10px] text-slate-500 font-black uppercase tracking-widest flex items-center gap-1 bg-white/5 px-3 py-1 rounded-full">
                                This Month
                            </span>
                        </div>
                        
                        <div className="h-[250px] w-full mt-4">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={data.chartData}>
                                    <defs>
                                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                    <XAxis 
                                        dataKey="date" 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#475569', fontSize: 10, fontWeight: 800}}
                                        minTickGap={20}
                                    />
                                    <YAxis hide />
                                    <Tooltip 
                                        contentStyle={{backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px'}}
                                        labelStyle={{color: '#94a3b8', fontSize: '10px', fontWeight: 900, textTransform: 'uppercase'}}
                                        itemStyle={{color: '#10b981', fontSize: '14px', fontWeight: 900}}
                                    />
                                    <Area 
                                        type="monotone" 
                                        dataKey="earnings" 
                                        stroke="#10b981" 
                                        strokeWidth={4} 
                                        fillOpacity={1} 
                                        fill="url(#colorEarnings)" 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* How You Earn */}
                    <div className="pro-card p-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tight mb-8">How You Earn</h3>
                        <div className="space-y-6">
                            {[
                                { text: 'When someone joins using your referral link, you earn referral rewards.', icon: UserPlus, color: 'blue' },
                                { text: 'Your earnings are added to your wallet automatically.', icon: Zap, color: 'amber' },
                                { text: 'Active referrals who invest will help you earn more.', icon: Award, color: 'emerald' },
                            ].map((step, i) => (
                                <div key={i} className="flex gap-4">
                                    <div className={`w-10 h-10 rounded-xl bg-${step.color}-500/10 flex items-center justify-center shrink-0`}>
                                        <step.icon className={`w-5 h-5 text-${step.color}-500`} />
                                    </div>
                                    <p className="text-[11px] text-slate-500 font-bold uppercase tracking-tight leading-relaxed pt-1">{step.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DirectReferrals;
