import React from 'react';
import { 
    Users, TrendingUp, ArrowDownCircle, ArrowUpCircle, 
    MessageSquare, CheckCircle2, AlertCircle, Clock, 
    ChevronRight, MoreHorizontal, Wallet, LayoutDashboard,
    UserPlus, Ban, Search, ShieldCheck, Activity, Plus
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import AnimatedNumber from '../shared/AnimatedNumber';

const AdminOverview = ({ 
    stats = {}, 
    distribution = { principal: 0, yields: 0, referral: 0, bonuses: 0 }, 
    chartData = [], 
    recentTransactions = [], 
    recentTickets = [], 
    loading, 
    setActiveTab 
}) => {
    
    if (loading || !stats) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest animate-pulse">Initializing Data Streams...</p>
                </div>
            </div>
        );
    }

    const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b']; // emerald, blue, purple, amber

    const pieData = [
        { name: 'Principal', value: distribution.principal },
        { name: 'Yields', value: distribution.yields },
        { name: 'Referral', value: distribution.referral },
        { name: 'Bonuses', value: distribution.bonuses },
    ].filter(d => d.value > 0);

    const MetricCard = ({ title, value, secondary, icon: Icon, color, subtext }) => (
        <div className="bg-[#0b1018] border border-white/5 rounded-2xl p-5 relative overflow-hidden group hover:border-white/10 transition-all shadow-xl">
            <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 blur-3xl rounded-full translate-x-12 -translate-y-12 group-hover:bg-${color}-500/10 transition-all`}></div>
            <div className="relative z-10 flex flex-col gap-4">
                <div className="flex justify-between items-start">
                    <div className={`w-10 h-10 rounded-xl bg-${color}-500/10 border border-${color}-500/20 flex items-center justify-center text-${color}-500 shadow-inner`}>
                        <Icon className="w-5 h-5" />
                    </div>
                </div>
                <div>
                    <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{title}</h3>
                    <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-black text-white tracking-tight">
                            {typeof value === 'number' ? value.toLocaleString() : value}
                        </span>
                        {secondary && <span className="text-[10px] font-bold text-slate-400">{subtext}</span>}
                    </div>
                    {secondary && (
                        <p className={`text-[10px] mt-1 font-bold text-${color}-500 flex items-center gap-1`}>
                            ≈ ${((value || 0) * 0.25).toLocaleString()} <span className="text-slate-600">USD</span>
                        </p>
                    )}
                    {!secondary && subtext && (
                         <p className="text-[10px] mt-1 font-bold text-slate-600 uppercase tracking-wider">{subtext}</p>
                    )}
                </div>
            </div>
        </div>
    );

    const TableBadge = ({ status }) => {
        const styles = {
            completed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
            pending: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
            failed: 'bg-red-500/10 text-red-500 border-red-500/20',
            open: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
            closed: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
            answered: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
        };
        const activeStyle = styles[status?.toLowerCase()] || styles.pending;
        return (
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter border ${activeStyle}`}>
                {status}
            </span>
        );
    };

    return (
        <div className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header row stats - 5 cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <MetricCard 
                    title="Total Users" 
                    value={stats.totalUsers} 
                    icon={Users} 
                    color="emerald" 
                    subtext="All Time"
                />
                <MetricCard 
                    title="Total Deposits" 
                    value={stats.totalDeposits} 
                    secondary 
                    icon={ArrowDownCircle} 
                    color="blue" 
                    subtext="Coins"
                />
                <MetricCard 
                    title="Total Withdrawn" 
                    value={stats.totalWithdrawn} 
                    secondary 
                    icon={ArrowUpCircle} 
                    color="purple" 
                    subtext="Coins"
                />
                <MetricCard 
                    title="Referral Earnings" 
                    value={stats.totalReferralEarnings} 
                    secondary 
                    icon={TrendingUp} 
                    color="amber" 
                    subtext="Coins"
                />
                <MetricCard 
                    title="Support Tickets" 
                    value={stats.totalTickets} 
                    icon={MessageSquare} 
                    color="rose" 
                    subtext={`${stats.openTickets} Open`}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Main Investment Overview Center */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
                        
                        <div className="flex items-center justify-between mb-8 relative z-10">
                            <h3 className="text-sm font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                                <Activity className="w-4 h-4 text-emerald-500" />
                                Investment Overview
                            </h3>
                            <div className="flex items-center gap-2 bg-white/5 p-1 rounded-lg border border-white/5">
                                {['7D', '1M', '1Y'].map(t => (
                                    <button key={t} className={`px-3 py-1 text-[10px] font-black rounded-md transition-all ${t === '7D' ? 'bg-emerald-500 text-black' : 'text-slate-400 hover:text-white'}`}>{t}</button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                            {/* Doughnut Chart */}
                            <div className="md:col-span-5 h-[280px] relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            cx="50%" cy="50%"
                                            innerRadius={70}
                                            outerRadius={95}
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
                                    <span className="text-2xl font-black text-white">{stats.totalDeposits.toLocaleString()}</span>
                                    <span className="text-[8px] text-slate-500 uppercase font-black tracking-widest">Total Coins</span>
                                </div>
                            </div>

                            {/* Line Chart */}
                            <div className="md:col-span-7 h-[280px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colorCoins" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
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
                                            stroke="#10b981" 
                                            strokeWidth={3} 
                                            fillOpacity={1} 
                                            fill="url(#colorCoins)" 
                                            animationDuration={2000}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="mt-8 grid grid-cols-4 gap-4 border-t border-white/5 pt-8">
                            {pieData.map((d, i) => (
                                <div key={d.name} className="flex flex-col">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">{d.name}</span>
                                    <span className="text-sm font-black text-white">{d.value.toLocaleString()} <span className="text-[9px] text-slate-600">CC</span></span>
                                    <div className="h-1 w-full bg-white/5 rounded-full mt-2 overflow-hidden">
                                        <div className="h-full bg-emerald-500" style={{ width: `${(d.value / stats.totalDeposits) * 100}%`, backgroundColor: COLORS[i] }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Sidebar Column */}
                <div className="lg:col-span-4 space-y-8">
                    {/* User Management Section */}
                    <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-6 shadow-2xl relative">
                        <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                             User Management
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <Clock className="w-4 h-4" />
                                    </div>
                                    <span className="text-xs font-bold text-slate-300">Pending Users</span>
                                </div>
                                <span className="text-sm font-black text-white px-2 py-1 bg-white/5 rounded-lg border border-white/10">{stats.pendingInvestorsCount}</span>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                        <ShieldCheck className="w-4 h-4" />
                                    </div>
                                    <span className="text-xs font-bold text-slate-300">Verified Users</span>
                                </div>
                                <span className="text-sm font-black text-white px-2 py-1 bg-white/5 rounded-lg border border-white/10">{stats.verifiedUsersCount}</span>
                            </div>
                        </div>
                        <div className="mt-8 grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => setActiveTab('allUsers')}
                                className="py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase text-slate-300 hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-2"
                            >
                                <Users className="w-3 h-3" />
                                View All
                            </button>
                            <button 
                                onClick={() => setActiveTab('supplyControl')}
                                className="py-3 bg-emerald-500 text-black rounded-xl text-[10px] font-black uppercase hover:bg-emerald-400 transition-all flex items-center justify-center gap-2"
                            >
                                <Plus className="w-3 h-3" />
                                Add Coins
                            </button>
                        </div>
                    </div>

                    {/* Support Snippet Card */}
                    <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-6 shadow-2xl relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-6">
                             <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em]">Support Tickets</h3>
                             <button onClick={() => setActiveTab('manageTickets')} className="text-[8px] text-emerald-500 font-bold hover:underline">View All Tickets</button>
                        </div>
                        
                        {recentTickets.length > 0 ? (
                            <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-[10px] font-black text-slate-500 uppercase">#{(recentTickets[0].ticketId || 'TCK-0000').toUpperCase()}</span>
                                    <span className="text-[9px] font-bold text-slate-400">{(recentTickets[0].user?.name || 'User').split(' ')[0]}</span>
                                </div>
                                <h4 className="text-xs font-black text-white mb-2 line-clamp-1">{recentTickets[0].subject}</h4>
                                <p className="text-[10px] text-slate-500 mb-4 line-clamp-2 leading-relaxed italic">"{recentTickets[0].message}"</p>
                                <div className="flex items-center gap-2">
                                    <button 
                                        onClick={() => setActiveTab('manageTickets')}
                                        className="flex-1 py-2 rounded-lg bg-white/5 border border-white/5 text-[9px] font-black text-slate-300 hover:bg-white/10"
                                    >
                                        Close Ticket
                                    </button>
                                    <button className="flex-1 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-500 hover:bg-emerald-500/20">
                                        + Add New User
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-[10px] text-slate-600 text-center py-4">No active tickets</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Bottom Tables Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Transaction Overiew */}
                <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                             <Activity className="w-4 h-4 text-blue-500" />
                             Current Coin Overview
                        </h3>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-white/5">
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Date & Time</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">User</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Activity</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.02]">
                                {recentTransactions.map((tx, i) => (
                                    <tr key={tx._id || i} className="group hover:bg-white/[0.01] transition-all">
                                        <td className="py-4 text-[10px] text-slate-400 font-bold">
                                            {tx.createdAt ? new Date(tx.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '---'}
                                        </td>
                                        <td className="py-4 text-[11px] text-white font-black">{tx.user?.name || 'System'}</td>
                                        <td className="py-4 text-[10px] text-slate-500 font-medium">
                                            <span className="flex items-center gap-1.5 capitalize">
                                                <div className={`w-1 h-1 rounded-full ${tx.type === 'investment' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
                                                {tx.description || tx.type}
                                            </span>
                                        </td>
                                        <td className="py-4 text-right">
                                            <TableBadge status={tx.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {recentTransactions.length === 0 && <p className="text-center text-xs text-slate-600 py-8">Initializng Activity Ledger...</p>}
                </div>

                {/* Support Tickets Table */}
                <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                             <MessageSquare className="w-4 h-4 text-purple-500" />
                             Support Tickets
                        </h3>
                        <button onClick={() => setActiveTab('manageTickets')} className="text-[9px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-1 hover:gap-2 transition-all">
                            View All Tickets <ChevronRight className="w-3 h-3" />
                        </button>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="text-left border-b border-white/5">
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Ticket ID</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">User</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest">Subject</th>
                                    <th className="pb-4 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/[0.02]">
                                {recentTickets.map((tk, i) => (
                                    <tr key={tk._id || i} className="group hover:bg-white/[0.01] transition-all cursor-pointer" onClick={() => setActiveTab('manageTickets')}>
                                        <td className="py-4 text-[10px] text-slate-400 font-bold">
                                            {(tk.ticketId || `TK-${i}`).toUpperCase()}
                                        </td>
                                        <td className="py-4 text-[11px] text-white font-black">{tk.user?.name || 'Client'}</td>
                                        <td className="py-4 text-[10px] text-slate-500 font-medium truncate max-w-[150px]">{tk.subject}</td>
                                        <td className="py-4 text-right">
                                            <TableBadge status={tk.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {recentTickets.length === 0 && <p className="text-center text-xs text-slate-600 py-8">All protocols clear. No active tickets.</p>}
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
