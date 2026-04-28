import React, { useState, useEffect } from 'react';
import { 
    Wallet, TrendingUp, ArrowRightLeft, 
    Clock, ShieldCheck, Coins, Activity,
    History, Search, Filter, Download, ExternalLink,
    ArrowUpRight, ArrowDownLeft, CheckCircle2
} from 'lucide-react';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
    CartesianGrid, Tooltip 
} from 'recharts';
import api from '../../utils/api';
import AnimatedNumber from '../shared/AnimatedNumber';

const PayoutWallet = ({ userInfo, setActiveTab }) => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeRange, setActiveRange] = useState('1D');

    const totalWithdrawn = userInfo?.totalWithdrawn || 0;
    
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const { data } = await api.get('/withdrawals/my');
                setWithdrawals(data);
            } catch (error) {
                console.error('Error fetching withdrawal history:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    // Payout performance mock points (Traceable to real success events ideally)
    const chartData = (withdrawals || [])
        .filter(w => w.status === 'Approved')
        .slice(0, 10)
        .map((w, i) => ({
            time: new Date(w.createdAt).toLocaleDateString([], {day: 'numeric', month: 'short'}),
            value: w.netUsdt
        })).reverse();

    // Default graph if no payouts yet
    const displayData = chartData.length > 0 ? chartData : [
        {time: 'Jan', value: 0},
        {time: 'Feb', value: 0},
        {time: 'Mar', value: 0},
        {time: 'Now', value: 0},
    ];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
            case 'Pending': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
            case 'Rejected': return 'text-red-500 bg-red-500/10 border-red-500/20';
            default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
        }
    };

    const pendingAmount = withdrawals
        .filter(w => w.status === 'Pending')
        .reduce((sum, w) => sum + (w.netUsdt || 0), 0);

    const exportToCSV = () => {
        if (withdrawals.length === 0) return alert("No data to export");
        
        const headers = ["Request ID", "Destination", "Amount (USDT)", "Status", "Date"];
        const rows = withdrawals.map(w => [
            w.requestId || w._id,
            w.safePalId,
            w.netUsdt,
            w.status,
            new Date(w.createdAt).toLocaleString()
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `payout_history_${new Date().getTime()}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="p-4 md:p-8 space-y-8 animate-fade-in pb-20 max-w-[1600px] mx-auto">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Received', val: totalWithdrawn, color: 'emerald-500', icon: CheckCircle2, unit: 'USDT' },
                    { label: 'Pending Payouts', val: pendingAmount, color: 'yellow-500', icon: Clock, unit: 'USDT' },
                    { label: 'Total Requests', val: withdrawals.length, color: 'blue-500', icon: Activity, unit: 'LOGS' },
                    { label: 'Last Withdrawal', val: withdrawals[0]?.netUsdt || 0, color: 'purple-500', icon: ArrowUpRight, unit: 'USDT' },
                ].map((item, i) => (
                    <div key={i} className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 relative overflow-hidden group">
                        <div className={`absolute top-4 right-4 w-10 h-10 rounded-xl bg-${item.color}/10 flex items-center justify-center`}>
                            <item.icon className={`w-5 h-5 text-${item.color}`} />
                        </div>
                        <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mb-2">{item.label}</p>
                        <div className="flex items-baseline gap-1.5">
                            <h4 className="text-3xl font-black text-white tracking-tighter">
                                <AnimatedNumber value={item.val} />
                            </h4>
                            <span className="text-xs font-bold text-slate-500 uppercase">{item.unit}</span>
                        </div>
                        <p className={`text-[11px] font-bold text-${item.color} mt-1 opacity-70`}>Payout Verified</p>
                    </div>
                ))}
            </div>

            {/* Payout Analytics Chart */}
            <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                    <div>
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight mb-1">Payout Performance</h3>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">History of successfully received USDT funds</p>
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
                        <AreaChart data={displayData}>
                            <defs>
                                <linearGradient id="colorPayout" x1="0" y1="0" x2="0" y2="1">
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
                                domain={['dataMin', 'dataMax + 10']}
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
                                fill="url(#colorPayout)" 
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Received History Ledger */}
            <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                <div className="flex items-center justify-between mb-8">
                    <h3 className="text-lg font-bold text-white uppercase tracking-tight flex items-center gap-3">
                        <ArrowDownLeft className="w-5 h-5 text-emerald-500" />
                        Payout History Ledger
                    </h3>
                    <div className="flex items-center gap-3">
                        <button 
                            onClick={exportToCSV}
                            className="text-[10px] text-slate-500 font-black uppercase tracking-widest px-3 py-2 bg-white/5 rounded-lg hover:text-white hover:bg-white/10 transition-all border border-white/10 flex items-center gap-2"
                        >
                            <Download className="w-3.5 h-3.5" />
                            Export Data
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left min-w-[800px]">
                        <thead>
                            <tr className="border-b border-white/5 text-[9px] uppercase tracking-[0.2em] font-black text-slate-600 pb-4">
                                <th className="pb-4">Request ID</th>
                                <th className="pb-4">Destination</th>
                                <th className="pb-4">Amount (USDT)</th>
                                <th className="pb-4">Status</th>
                                <th className="pb-4 text-right">Date & Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr><td colSpan="5" className="py-20 text-center text-[10px] text-slate-500 font-bold uppercase">Reading ledger...</td></tr>
                            ) : withdrawals.length === 0 ? (
                                <tr><td colSpan="5" className="py-20 text-center text-[10px] text-slate-700 font-bold uppercase">No payouts recorded.</td></tr>
                            ) : (
                                withdrawals.slice(0, 10).map((w, i) => (
                                    <tr key={w._id || i} className="group hover:bg-white/[0.02] transition-all">
                                        <td className="py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-emerald-500 transition-colors">
                                                    <ShieldCheck className="w-4 h-4" />
                                                </div>
                                                <span className="text-[11px] font-mono font-bold text-slate-400 group-hover:text-white transition-colors">{w.requestId || w._id.slice(-8).toUpperCase()}</span>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <span className="text-[10px] text-slate-300 font-bold uppercase tracking-tight">{w.safePalId}</span>
                                            <p className="text-[9px] text-slate-600 font-bold uppercase">SafePal / PayPal</p>
                                        </td>
                                        <td className="py-5">
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="text-sm font-black text-white">
                                                    ${w.netUsdt.toLocaleString()}
                                                </span>
                                                <span className="text-[9px] text-slate-600 font-bold uppercase">USDT</span>
                                            </div>
                                        </td>
                                        <td className="py-5">
                                            <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(w.status)}`}>
                                                {w.status}
                                            </span>
                                        </td>
                                        <td className="py-5 text-right">
                                            <p className="text-[10px] font-bold text-slate-500">{new Date(w.updatedAt).toLocaleDateString([], {day: 'numeric', month: 'short'})}</p>
                                            <p className="text-[9px] text-slate-700 font-bold uppercase">{new Date(w.updatedAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</p>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PayoutWallet;
