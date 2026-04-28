import React, { useState, useEffect } from 'react';
import { History, ArrowRightLeft, Clock, CheckCircle2, XCircle, Search } from 'lucide-react';
import api from '../../utils/api';

const WithdrawHistory = () => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);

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

    useEffect(() => {
        fetchHistory();
    }, []);

    const getStatusConfig = (status) => {
        switch (status) {
            case 'Pending':
                return { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Clock };
            case 'Approved':
                return { color: 'text-green-500', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle2 };
            case 'Rejected':
                return { color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: XCircle };
            default:
                return { color: 'text-slate-500', bg: 'bg-slate-500/10', border: 'border-slate-500/20', icon: Clock };
        }
    };

    return (
        <div className="animate-fade-in-up p-8 max-w-5xl mx-auto space-y-8 pb-24">
            <header className="mb-10">
                <div className="flex items-center gap-4 mb-2">
                    <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center">
                        <History className="w-6 h-6 text-slate-400" />
                    </div>
                    <div>
                        <h2 className="text-4xl font-black text-white uppercase tracking-tight">Withdrawal Ledger</h2>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Review your liquidity extraction history</p>
                    </div>
                </div>
            </header>

            <div className="pro-card p-0 overflow-hidden border-white/5">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-black/20 text-[9px] uppercase tracking-widest font-black text-slate-600">
                                <th className="px-6 py-5">Request ID</th>
                                <th className="px-6 py-5">Extracted Coins</th>
                                <th className="px-6 py-5">Net USDT Payable</th>
                                <th className="px-6 py-5">Destination Address</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5">Timeline</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <div className="w-6 h-6 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-3"></div>
                                        <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Fetching ledger records...</p>
                                    </td>
                                </tr>
                            ) : withdrawals.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-20 text-center">
                                        <ArrowRightLeft className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                                        <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">No extraction records found</p>
                                    </td>
                                </tr>
                            ) : (
                                withdrawals.map(record => {
                                    const StatusIcon = getStatusConfig(record.status).icon;
                                    const statusStyle = getStatusConfig(record.status);

                                    return (
                                        <React.Fragment key={record._id}>
                                            <tr className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="px-6 py-5">
                                                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-black/40 px-2 py-1 rounded border border-white/5">
                                                        {record.requestId}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="text-sm font-black text-white">{record.coins.toLocaleString()}</span>
                                                    <span className="text-[9px] font-bold text-slate-500 ml-1">CC</span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-black text-purple-500">${record.netUsdt.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                                                        <span className="text-[8px] font-bold text-slate-600 tracking-widest uppercase">inc. 5% tax</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="text-[10px] font-mono font-bold text-slate-400 truncate max-w-[150px] block">
                                                        {record.safePalId}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${statusStyle.bg} ${statusStyle.border} ${statusStyle.color}`}>
                                                        <StatusIcon className="w-3 h-3" />
                                                        {record.status}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <p className="text-xs font-medium text-slate-400">{new Date(record.createdAt).toLocaleDateString()}</p>
                                                    <p className="text-[9px] font-mono text-slate-600 mt-0.5">{new Date(record.createdAt).toLocaleTimeString()}</p>
                                                </td>
                                            </tr>
                                            {record.status === 'Rejected' && record.adminMessage && (
                                                <tr className="bg-red-500/[0.02] border-none group-hover:bg-red-500/[0.03] transition-colors">
                                                    <td colSpan="6" className="px-6 py-3">
                                                        <div className="flex items-start gap-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10 ml-6 relative">
                                                            <div className="absolute -left-[20px] top-1/2 w-4 h-px bg-red-500/20"></div>
                                                            <div className="absolute -left-[20px] top-[-20px] w-px h-[calc(50%+20px)] bg-red-500/20"></div>
                                                            <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                                                            <div>
                                                                <p className="text-[9px] text-red-500 font-black uppercase tracking-widest mb-1">Rejection Details & Refund</p>
                                                                <p className="text-xs text-slate-300 font-medium leading-relaxed">{record.adminMessage}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default WithdrawHistory;
