import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Search, CheckCircle2, XCircle, Clock, X, Link2 } from 'lucide-react';
import api from '../../utils/api';

const AdminWithdrawals = () => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('Pending');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);
    const [processingId, setProcessingId] = useState(null);

    const fetchWithdrawals = async () => {
        try {
            const { data } = await api.get('/withdrawals/all');
            setWithdrawals(data);
        } catch (error) {
            console.error('Error fetching withdrawals:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWithdrawals();
        const interval = setInterval(fetchWithdrawals, 20000);
        return () => clearInterval(interval);
    }, []);

    const handleApprove = async (id) => {
        if (!window.confirm("Approve this withdrawal? Ensure you have sent the USDT manually before confirming.")) return;
        
        setProcessingId(id);
        try {
            await api.put(`/withdrawals/${id}/approve`);
            fetchWithdrawals();
        } catch (error) {
            alert(error.response?.data?.message || 'Error approving request');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (e) => {
        e.preventDefault();
        if (!rejectReason) return alert("Please provide a rejection reason");

        setActionLoading(true);
        try {
            await api.put(`/withdrawals/${selectedRequest._id}/reject`, { adminMessage: rejectReason });
            setRejectReason('');
            setSelectedRequest(null);
            fetchWithdrawals();
        } catch (error) {
            alert(error.response?.data?.message || 'Error rejecting request');
        } finally {
            setActionLoading(false);
        }
    };

    const filteredRequests = withdrawals.filter(req => {
        const matchesFilter = filter === 'All' || req.status === filter;
        const searchTarget = (req.requestId + (req.user?.name || '') + (req.user?.userId || '') + req.safePalId).toLowerCase();
        const matchesSearch = searchTarget.includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending': return 'bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20';
            case 'Approved': return 'bg-brand-primary/10 text-brand-primary border-brand-primary/20';
            case 'Rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-gray-500/10 text-brand-subtext border-gray-500/20';
        }
    };

    return (
        <div className="animate-fade-in-up space-y-8 max-w-7xl mx-auto">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                        <ArrowRightLeft className="w-8 h-8 text-brand-primary" />
                        Payout Control Center
                    </h2>
                    <p className="text-[10px] text-brand-subtext font-bold uppercase tracking-widest mt-1">Authorize user liquidity extractions</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative">
                        <Search className="w-4 h-4 text-brand-subtext absolute left-4 top-1/2 -translate-y-1/2" />
                        <input 
                            type="text" 
                            placeholder="Search requests..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-brand-card border border-brand-border rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-brand-primary/50 focus:ring-1 focus:ring-brand-primary/50 outline-none w-full sm:w-64 placeholder-slate-600 font-medium"
                        />
                    </div>
                    
                    <div className="flex bg-brand-card border border-brand-border rounded-xl p-1">
                        {['All', 'Pending', 'Approved', 'Rejected'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                                    filter === f ? 'bg-brand-primary text-brand-background' : 'text-brand-subtext hover:text-white'
                                }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>
            </header>

            <div className="pro-card p-0 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 text-slate-600 text-[10px] uppercase tracking-widest font-black bg-white/[0.02]">
                                <th className="px-6 py-5">Req ID & User</th>
                                <th className="px-6 py-5">Coins Mapping</th>
                                <th className="px-6 py-5">Net Payable USDT</th>
                                <th className="px-6 py-5">Target SafePal ID</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-8 py-24 text-center">
                                        <div className="w-8 h-8 border-2 border-slate-600 border-t-brand-primary rounded-full animate-spin mx-auto mb-4"></div>
                                        <p className="text-[10px] text-brand-subtext font-bold tracking-widest uppercase">Fetching extractions...</p>
                                    </td>
                                </tr>
                            ) : filteredRequests.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-8 py-24 text-center">
                                        <ArrowRightLeft className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                        <h3 className="text-white font-black uppercase mb-1">No Extractions Found</h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Queue is clear.</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredRequests.map((req) => (
                                    <tr key={req._id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-5">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="text-[9px] font-mono font-bold text-brand-subtext bg-black/40 px-2 py-0.5 rounded border border-brand-border">
                                                    {req.requestId}
                                                </span>
                                            </div>
                                            <p className="text-sm font-bold text-white group-hover:text-brand-primary transition-colors">{req.user?.name}</p>
                                            <p className="text-[9px] text-brand-subtext/60 font-mono tracking-widest">#{req.user?.userId}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="text-sm font-black text-white">{req.coins.toLocaleString()}</p>
                                            <p className="text-[9px] text-slate-500 font-bold tracking-widest uppercase mt-0.5">LOCKED CC</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-brand-primary">${req.netUsdt.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>
                                                <span className="text-[8px] font-bold text-brand-subtext/60 tracking-widest uppercase">Gross: ${req.usdtRequested} (Tax 5%)</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 max-w-[200px]">
                                            <div className="inline-flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-brand-border">
                                                <span className="text-[10px] font-mono font-bold text-brand-subtext/80 truncate">{req.safePalId}</span>
                                                <button 
                                                    onClick={() => {
                                                        navigator.clipboard.writeText(req.safePalId);
                                                        alert('Copied limit!');
                                                    }}
                                                    className="text-brand-subtext hover:text-brand-primary shrink-0"
                                                >
                                                    <Link2 className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(req.status)}`}>
                                                {req.status}
                                            </span>
                                            <p className="text-[9px] text-slate-600 font-medium mt-1">{new Date(req.createdAt).toLocaleDateString()}</p>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            {req.status === 'Pending' ? (
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => handleApprove(req._id)}
                                                        disabled={processingId === req._id}
                                                        className="p-2 rounded-lg bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-brand-background transition-all border border-brand-primary/20 disabled:opacity-50"
                                                        title="Approve & Dispatch"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setSelectedRequest(req)}
                                                        disabled={processingId === req._id}
                                                        className="p-2 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all border border-red-500/20 disabled:opacity-50"
                                                        title="Reject & Refund"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-[9px] font-black tracking-widest uppercase text-slate-500">Processed</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reject Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="animate-fade-in-up w-full max-w-md bg-brand-card border border-brand-border rounded-3xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-brand-border flex justify-between items-center bg-brand-background">
                            <h3 className="text-lg font-black text-white uppercase tracking-tight text-red-500">Reject Withdrawal</h3>
                            <button 
                                onClick={() => setSelectedRequest(null)}
                                className="p-2 text-brand-subtext hover:text-white hover:bg-white/5 rounded-full transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <form onSubmit={handleReject} className="p-6 space-y-6">
                            <div>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Target User</p>
                                <p className="text-white font-bold">{selectedRequest.user?.name}</p>
                            </div>
                            <div>
                                <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3 ml-1">Reason for Rejection</label>
                                <textarea
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    rows="3"
                                    className="w-full bg-black/60 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-red-500/50 focus:ring-1 focus:ring-red-500/50 transition-all text-sm placeholder-slate-700 resize-none"
                                    placeholder="Explain why the payout is rejected (Refunds user coins automatically)..."
                                    required
                                ></textarea>
                            </div>
                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedRequest(null)}
                                    className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all border border-transparent"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading || !rejectReason}
                                    className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all bg-red-600 hover:bg-red-500 text-white disabled:opacity-50"
                                >
                                    {actionLoading ? 'Processing...' : 'Reject & Refund CC'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminWithdrawals;
