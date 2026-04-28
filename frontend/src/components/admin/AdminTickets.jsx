import React, { useState, useEffect } from 'react';
import { LifeBuoy, Filter, CheckCircle2, XCircle, Search, MessageSquare, Send, X, ShieldCheck } from 'lucide-react';
import api from '../../utils/api';

const AdminTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const fetchTickets = async () => {
        try {
            const { data } = await api.get('/tickets/all');
            setTickets(data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
        const interval = setInterval(fetchTickets, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleReply = async (e) => {
        e.preventDefault();
        if (!replyMessage) return;

        setActionLoading(true);
        try {
            await api.put(`/tickets/${selectedTicket._id}/reply`, { adminMessage: replyMessage });
            setReplyMessage('');
            setSelectedTicket(null);
            fetchTickets();
        } catch (error) {
            alert(error.response?.data?.message || 'Error replying to ticket');
        } finally {
            setActionLoading(false);
        }
    };

    const handleCloseTicket = async (id) => {
        if (!window.confirm('Are you sure you want to close this ticket?')) return;
        
        try {
            await api.put(`/tickets/${id}/close`);
            fetchTickets();
        } catch (error) {
            alert(error.response?.data?.message || 'Error closing ticket');
        }
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchesFilter = filter === 'All' || ticket.status === filter;
        const searchTarget = (ticket.subject + ticket.ticketId + (ticket.user?.name || '') + (ticket.user?.userId || '')).toLowerCase();
        const matchesSearch = searchTarget.includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Open': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
            case 'Answered': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'Closed': return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
            default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
        }
    };

    return (
        <div className="animate-fade-in-up space-y-8 max-w-7xl mx-auto">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                        <LifeBuoy className="w-8 h-8 text-purple-500" />
                        Support Helpdesk
                    </h2>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Manage user queries and issues</p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative">
                        <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
                        <input 
                            type="text" 
                            placeholder="Search tickets or users..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 outline-none w-full sm:w-64 placeholder-slate-600 font-medium"
                        />
                    </div>
                    
                    <div className="flex bg-black/40 border border-white/10 rounded-xl p-1">
                        {['All', 'Open', 'Answered', 'Closed'].map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                                    filter === f ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : 'text-slate-500 hover:text-slate-300'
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
                                <th className="px-8 py-5">Ticket Info</th>
                                <th className="px-6 py-5">User</th>
                                <th className="px-6 py-5">Status</th>
                                <th className="px-6 py-5">Created</th>
                                <th className="px-8 py-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-24 text-center">
                                        <div className="w-8 h-8 border-2 border-slate-600 border-t-purple-500 rounded-full animate-spin mx-auto mb-4"></div>
                                        <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Fetching helpdesk data...</p>
                                    </td>
                                </tr>
                            ) : filteredTickets.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-8 py-24 text-center">
                                        <LifeBuoy className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                                        <h3 className="text-white font-black uppercase mb-1">No Tickets Found</h3>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{searchQuery ? 'Try adjusting your search' : 'Inbox is cleared'}</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredTickets.map((ticket) => (
                                    <tr key={ticket._id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-8 py-5 max-w-[250px]">
                                            <div className="flex items-center gap-3 mb-1">
                                                <span className="text-[9px] font-mono font-bold text-slate-400 bg-black/40 px-2 py-0.5 rounded border border-white/5">
                                                    {ticket.ticketId}
                                                </span>
                                            </div>
                                            <p className="text-sm font-bold text-white truncate group-hover:text-purple-400 transition-colors">{ticket.subject}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="text-sm font-bold text-white uppercase tracking-tight">{ticket.user?.name || 'Unknown'}</p>
                                            <p className="text-[9px] text-slate-500 font-mono tracking-widest mt-0.5">#{ticket.user?.userId}</p>
                                        </td>
                                        <td className="px-6 py-5">
                                            <span className={`inline-flex px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(ticket.status)}`}>
                                                {ticket.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-5">
                                            <p className="text-xs font-medium text-slate-400">{new Date(ticket.createdAt).toLocaleDateString()}</p>
                                            <p className="text-[9px] font-mono text-slate-600 mt-0.5">{new Date(ticket.createdAt).toLocaleTimeString()}</p>
                                        </td>
                                        <td className="px-8 py-5 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => setSelectedTicket(ticket)}
                                                    className="p-2 rounded-lg bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white transition-all border border-blue-500/20 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                                                    title="View / Reply"
                                                >
                                                    <MessageSquare className="w-4 h-4" />
                                                </button>
                                                {ticket.status !== 'Closed' && (
                                                    <button
                                                        onClick={() => handleCloseTicket(ticket._id)}
                                                        className="p-2 rounded-lg bg-slate-500/10 text-slate-400 hover:bg-slate-500 hover:text-white transition-all border border-slate-500/20"
                                                        title="Close Ticket"
                                                    >
                                                        <XCircle className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Reply Modal */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="animate-fade-in-up w-full max-w-2xl bg-[#121212] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#09090B]">
                            <div className="flex items-center gap-3">
                                <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                    <MessageSquare className="w-5 h-5 text-purple-500" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-white uppercase tracking-tight">Support Ticket</h3>
                                    <p className="text-[9px] text-slate-500 font-mono tracking-widest">{selectedTicket.ticketId}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setSelectedTicket(null)}
                                className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-full transition-all"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        
                        <div className="p-8 space-y-8">
                            {/* User details */}
                            <div className="flex space-x-6 text-sm">
                                <div>
                                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">User Info</p>
                                    <p className="text-white font-bold">{selectedTicket.user?.name}</p>
                                    <p className="text-slate-400 font-mono text-[10px] mt-0.5">{selectedTicket.user?.email}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-1">Status</p>
                                    <span className={`inline-flex px-2 py-1 rounded text-[9px] font-black uppercase tracking-widest border mt-1 ${getStatusStyle(selectedTicket.status)}`}>
                                        {selectedTicket.status}
                                    </span>
                                </div>
                            </div>

                            {/* Ticket Message */}
                            <div className="bg-black/40 p-5 rounded-2xl border border-white/5">
                                <h4 className="text-white font-bold mb-3 pb-3 border-b border-white/5">{selectedTicket.subject}</h4>
                                <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">{selectedTicket.message}</p>
                            </div>

                            {/* Previous Admin Reply */}
                            {selectedTicket.adminMessage && (
                                <div className="bg-green-500/5 p-5 rounded-2xl border border-green-500/10">
                                    <div className="flex items-center gap-2 mb-3 pb-3 border-b border-green-500/10">
                                        <ShieldCheck className="w-4 h-4 text-green-500" />
                                        <h4 className="text-green-500 font-bold uppercase tracking-tight text-xs">Current Admin Reply</h4>
                                    </div>
                                    <p className="text-green-500/90 text-sm leading-relaxed whitespace-pre-wrap">{selectedTicket.adminMessage}</p>
                                </div>
                            )}

                            {/* Reply Form */}
                            {selectedTicket.status !== 'Closed' && (
                                <form onSubmit={handleReply} className="space-y-4 pt-4 border-t border-white/5">
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest ml-1">Write Response</label>
                                    <textarea
                                        value={replyMessage}
                                        onChange={(e) => setReplyMessage(e.target.value)}
                                        rows="4"
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-5 py-4 text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/50 transition-all text-sm placeholder-slate-600 resize-none"
                                        placeholder="Type your official response here to resolve the issue..."
                                    ></textarea>
                                    <div className="flex justify-end gap-3 pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTicket(null)}
                                            className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 transition-all border border-transparent"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={actionLoading || !replyMessage}
                                            className="px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] border border-purple-500/50"
                                        >
                                            {actionLoading ? 'Sending...' : <><Send className="w-4 h-4" /> Send Reply</>}
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminTickets;
