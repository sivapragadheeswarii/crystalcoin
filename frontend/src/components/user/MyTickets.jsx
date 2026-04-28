import React, { useState, useEffect, useRef } from 'react';
import { 
    Search, Filter, Eye, Plus, ChevronLeft, ChevronRight, 
    Clock, CheckCircle2, Ticket, MessageSquare, 
    User, Mail, Calendar, HelpCircle, LayoutGrid,
    MoreHorizontal, Headset, ShieldCheck, Zap, ChevronDown
} from 'lucide-react';
import api from '../../utils/api';

const MyTickets = ({ userInfo, setActiveTab }) => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [categoryFilter, setCategoryFilter] = useState('All Categories');
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const ticketsPerPage = 8;

    // Custom Dropdown States
    const [isStatusOpen, setIsStatusOpen] = useState(false);
    const [isCategoryOpen, setIsCategoryOpen] = useState(false);
    const statusRef = useRef(null);
    const categoryRef = useRef(null);

    const fetchTickets = async () => {
        try {
            const { data } = await api.get('/tickets/my-tickets');
            setTickets(data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTickets();
        
        // Handle outside click to close dropdowns
        const handleClickOutside = (event) => {
            if (statusRef.current && !statusRef.current.contains(event.target)) setIsStatusOpen(false);
            if (categoryRef.current && !categoryRef.current.contains(event.target)) setIsCategoryOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAsRead = async (ticketId) => {
        try {
            await api.put(`/tickets/${ticketId}/read`);
            setTickets(prev => prev.map(t => 
                t._id === ticketId ? { ...t, isReadByUser: true } : t
            ));
        } catch (error) {
            console.error('Error marking ticket as read:', error);
        }
    };

    const getStatusConfig = (status) => {
        switch (status) {
            case 'Open':
                return { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
            case 'Answered':
                return { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' };
            case 'In Progress':
                return { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
            case 'Resolved':
                return { color: 'text-teal-400', bg: 'bg-teal-500/10', border: 'border-teal-500/20' };
            case 'Closed':
                return { color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/20' };
            default:
                return { color: 'text-brand-primary', bg: 'bg-brand-primary/10', border: 'border-brand-primary/20' };
        }
    };

    const getCategoryStyles = (category) => {
        const cat = category?.toLowerCase() || '';
        if (cat.includes('withdraw')) return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        if (cat.includes('deposit')) return 'bg-teal-500/10 text-teal-400 border-teal-500/20';
        if (cat.includes('plan')) return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        if (cat.includes('referral')) return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        return 'bg-slate-800/50 text-slate-400 border-white/5';
    };

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = 
            ticket.ticketId.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ticket.subject.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'All Status' || ticket.status === statusFilter;
        const matchesCategory = categoryFilter === 'All Categories' || ticket.subject.toLowerCase().includes(categoryFilter.toLowerCase());
        
        return matchesSearch && matchesStatus && matchesCategory;
    });

    const unreadCount = tickets.filter(t => t.status === 'Answered' && !t.isReadByUser).length;

    const indexOfLastTicket = currentPage * ticketsPerPage;
    const indexOfFirstTicket = indexOfLastTicket - ticketsPerPage;
    const currentTickets = filteredTickets.slice(indexOfFirstTicket, indexOfLastTicket);
    const totalPages = Math.ceil(filteredTickets.length / ticketsPerPage);

    const STATUS_OPTIONS = ['All Status', 'Open', 'Answered', 'In Progress', 'Resolved', 'Closed'];
    const CATEGORY_OPTIONS = ['All Categories', 'Deposit', 'Withdraw', 'Plans', 'Referral', 'Account'];

    return (
        <div className="animate-fade-in p-4 md:p-8 space-y-6 pb-32">
            
            {/* ── Header Area ── */}
            <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <LayoutGrid className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="flex items-center gap-3">
                    <h2 className="text-xl font-black text-white uppercase tracking-tight">My Support Ticket History</h2>
                    {unreadCount > 0 && (
                        <span className="flex h-6 px-3 items-center justify-center bg-red-500/20 border border-red-500/30 text-red-500 text-[10px] font-black rounded-full animate-in zoom-in duration-300">
                            {unreadCount} NEW REPLY
                        </span>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6 items-start">
                
                {/* ── HISTORY TABLE (Full Width) ── */}
                <div className="space-y-6">
                    
                    {/* Filter Bar */}
                    <div className="flex flex-wrap items-center gap-4 bg-brand-card/50 border border-brand-border p-4 rounded-2xl backdrop-blur-sm shadow-xl relative z-[60]">
                        <div className="relative flex-1 min-w-[200px]">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                            <input 
                                type="text"
                                placeholder="Search by subject or ticket ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/40 border border-white/5 rounded-xl pl-12 pr-4 py-2.5 text-sm font-medium text-white focus:border-emerald-500/50 transition-all outline-none"
                            />
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-3">
                            {/* Custom Status Dropdown */}
                            <div className="relative" ref={statusRef}>
                                <button 
                                    onClick={() => {
                                        setIsStatusOpen(!isStatusOpen);
                                        setIsCategoryOpen(false);
                                    }}
                                    className="bg-black/40 border border-white/5 rounded-xl px-5 py-2.5 text-xs font-bold text-slate-400 flex items-center gap-3 hover:border-white/10 hover:text-white transition-all min-w-[140px] justify-between"
                                >
                                    <span>{statusFilter}</span>
                                    <ChevronDown className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${isStatusOpen ? 'rotate-180' : ''}`} />
                                </button>
                                
                                {isStatusOpen && (
                                    <div className="absolute top-full left-0 mt-2 w-full bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200 z-[70]">
                                        <div className="py-2">
                                            {STATUS_OPTIONS.map(status => (
                                                <button
                                                    key={status}
                                                    onClick={() => {
                                                        setStatusFilter(status);
                                                        setIsStatusOpen(false);
                                                    }}
                                                    className={`w-full text-left px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all ${statusFilter === status ? 'text-emerald-400 bg-emerald-500/5' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                                >
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Custom Category Dropdown */}
                            <div className="relative" ref={categoryRef}>
                                <button 
                                    onClick={() => {
                                        setIsCategoryOpen(!isCategoryOpen);
                                        setIsStatusOpen(false);
                                    }}
                                    className="bg-black/40 border border-white/5 rounded-xl px-5 py-2.5 text-xs font-bold text-slate-400 flex items-center gap-3 hover:border-white/10 hover:text-white transition-all min-w-[160px] justify-between"
                                >
                                    <span>{categoryFilter}</span>
                                    <ChevronDown className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${isCategoryOpen ? 'rotate-180' : ''}`} />
                                </button>
                                
                                {isCategoryOpen && (
                                    <div className="absolute top-full left-0 mt-2 w-full bg-[#0f172a] border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-200 z-[70]">
                                        <div className="py-2">
                                            {CATEGORY_OPTIONS.map(cat => (
                                                <button
                                                    key={cat}
                                                    onClick={() => {
                                                        setCategoryFilter(cat);
                                                        setIsCategoryOpen(false);
                                                    }}
                                                    className={`w-full text-left px-5 py-2.5 text-[11px] font-bold uppercase tracking-widest transition-all ${categoryFilter === cat ? 'text-blue-400 bg-blue-500/5' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                                                >
                                                    {cat}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button 
                                onClick={() => setActiveTab('createTicket')}
                                className="bg-gradient-to-r from-emerald-500 to-blue-600 h-[42px] px-6 rounded-xl text-[10px] text-white font-black uppercase tracking-[0.1em] flex items-center gap-2 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all active:scale-95 whitespace-nowrap"
                            >
                                <Plus className="w-4 h-4" /> New Ticket
                            </button>
                        </div>
                    </div>

                    {/* Table View */}
                    <div className="bg-brand-card/30 border border-brand-border rounded-[2rem] overflow-hidden backdrop-blur-sm relative z-10">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="bg-[#0f172a]/50 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] border-b border-white/5">
                                    <tr>
                                        <th className="px-6 py-5">Date & Time</th>
                                        <th className="px-6 py-5">Subject</th>
                                        <th className="px-6 py-5">Category</th>
                                        <th className="px-6 py-5 text-center">Status</th>
                                        <th className="px-6 py-5 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="py-20 text-center">
                                                <div className="w-8 h-8 border-2 border-slate-700 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4" />
                                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Synchronizing history...</p>
                                            </td>
                                        </tr>
                                    ) : currentTickets.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="py-32 text-center">
                                                <Ticket className="w-12 h-12 text-slate-800 mx-auto mb-4" />
                                                <h3 className="text-white font-bold uppercase tracking-tight">No Tickets Found</h3>
                                                <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mt-1">Refine your filters or create a new ticket</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        currentTickets.map((ticket) => {
                                            const status = getStatusConfig(ticket.status);
                                            const categoryStyles = getCategoryStyles(ticket.subject);
                                            const isUnread = ticket.status === 'Answered' && !ticket.isReadByUser;
                                            
                                            return (
                                                <tr 
                                                    key={ticket._id} 
                                                    onClick={() => {
                                                        setSelectedTicket(ticket);
                                                        setIsModalOpen(true);
                                                        if (isUnread) handleMarkAsRead(ticket._id);
                                                    }}
                                                    className={`group hover:bg-white/[0.02] cursor-pointer transition-colors ${isUnread ? 'bg-blue-500/[0.03]' : ''}`}
                                                >
                                                    <td className="px-6 py-5 text-nowrap">
                                                        <div className="flex flex-col">
                                                            <span className={`text-[11px] font-black group-hover:text-emerald-400 transition-colors uppercase ${isUnread ? 'text-blue-400' : 'text-white'}`}>
                                                                {new Date(ticket.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                                            </span>
                                                            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                                                                {new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 max-w-[240px]">
                                                        <div className="flex flex-col gap-1">
                                                            <p className={`text-sm font-bold truncate group-hover:text-emerald-400 transition-colors ${isUnread ? 'text-blue-400' : 'text-white'}`}>{ticket.subject}</p>
                                                            <p className="text-[10px] text-slate-500 font-medium truncate italic leading-none overflow-hidden text-ellipsis whitespace-nowrap">"{ticket.message}"</p>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5">
                                                        <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border ${categoryStyles}`}>
                                                            {ticket.subject.split(' ')[0]}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-5 text-center relative">
                                                        <div className="flex flex-col items-center gap-1.5">
                                                            <span className={`text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-lg border flex items-center gap-2 ${status.bg} ${status.border} ${status.color}`}>
                                                                {isUnread && (
                                                                    <span className="relative flex h-2 w-2">
                                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                                                                    </span>
                                                                )}
                                                                {ticket.status}
                                                            </span>
                                                            {isUnread && (
                                                                <span className="text-[7px] font-black text-blue-400 uppercase tracking-widest animate-pulse">New Reply</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-5 text-center">
                                                        <button 
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all border border-transparent active:scale-90 ${isUnread ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-white/5 text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/20'}`}
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        <div className="bg-[#0f172a]/30 px-6 py-5 flex items-center justify-between border-t border-white/5">
                            <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest">
                                Showing {indexOfFirstTicket + 1} to {Math.min(indexOfLastTicket, filteredTickets.length)} of {filteredTickets.length} tickets
                            </p>
                            <div className="flex items-center gap-2">
                                <button 
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => p - 1)}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                {[...Array(totalPages)].map((_, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-8 h-8 rounded-lg text-[10px] font-black transition-all ${currentPage === i + 1 ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-white/5 text-slate-500 hover:bg-white/10 hover:text-white'}`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                                <button 
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => p + 1)}
                                    className="w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* ── Ticket Detail Modal ── */}
            {isModalOpen && selectedTicket && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 lg:p-8">
                    {/* Backdrop */}
                    <div 
                        className="absolute inset-0 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
                        onClick={() => setIsModalOpen(false)}
                    />
                    
                    {/* Modal Content */}
                    <div className="w-full max-w-2xl bg-brand-card border border-brand-border rounded-[2.5rem] p-8 md:p-10 relative z-10 shadow-[0_30px_100px_rgba(0,0,0,0.8)] animate-in zoom-in-95 fade-in duration-300 overflow-hidden text-left">
                        
                        {/* Shimmer line */}
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />

                        <div className="absolute top-8 right-8">
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 hover:text-white transition-all active:scale-90"
                            >
                                <Plus className="w-6 h-6 rotate-45" />
                            </button>
                        </div>

                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                                <Ticket className="w-4.5 h-4.5 text-emerald-400" />
                            </div>
                            <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-[0.2em]">Inquiry Analysis</h3>
                        </div>

                        <div className="space-y-7">
                            <div>
                                <h4 className="text-2xl font-black text-white leading-tight uppercase tracking-tight pr-12">{selectedTicket.subject}</h4>
                                <div className="flex items-center gap-3 mt-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500/20 to-blue-500/20 flex items-center justify-center border border-white/10">
                                        <User className="w-5 h-5 text-emerald-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-white uppercase tracking-tight">{userInfo?.name || 'User Account'}</p>
                                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5 whitespace-nowrap">Member ID: {userInfo?.userId || 'N/A'}</p>
                                    </div>
                                    <div className="h-6 w-px bg-white/10 mx-2" />
                                    <div className="text-right">
                                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-tight">#{selectedTicket.ticketId}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                {/* Inquiry */}
                                <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-6 relative">
                                    <div className="absolute -left-[1px] top-6 w-[3px] h-6 bg-blue-500 rounded-r-full" />
                                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <MessageSquare className="w-3.5 h-3.5" /> Your Inquiry
                                    </p>
                                    <p className="text-[14px] text-slate-300 leading-relaxed font-medium">
                                        {selectedTicket.message}
                                    </p>
                                </div>

                                {/* Support Reply */}
                                {selectedTicket.adminMessage ? (
                                    <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-2xl p-6 relative overflow-hidden">
                                        <div className="absolute -left-[1px] top-6 w-[3px] h-6 bg-emerald-500 rounded-r-full" />
                                        <div className="absolute top-0 right-0 p-6 opacity-[0.03]">
                                            <ShieldCheck className="w-20 h-20 text-emerald-400 rotate-12" />
                                        </div>
                                        <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                                            <Headset className="w-3.5 h-3.5" /> Support Response
                                        </p>
                                        <p className="text-[14px] text-slate-200 font-bold leading-relaxed">
                                            {selectedTicket.adminMessage}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-6 flex flex-col items-center justify-center gap-3 border-dashed">
                                        <div className="w-12 h-12 rounded-full bg-amber-500/5 flex items-center justify-center">
                                            <Clock className="w-6 h-6 text-amber-500/30 animate-pulse" />
                                        </div>
                                        <p className="text-[10px] text-amber-500/50 font-black uppercase tracking-widest text-center">Our support team is currently reviewing your inquiry.<br/>Please check back soon.</p>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/5 pt-6 mt-2">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl border ${getStatusConfig(selectedTicket.status).bg} ${getStatusConfig(selectedTicket.status).border} ${getStatusConfig(selectedTicket.status).color}`}>
                                            {selectedTicket.status}
                                        </span>
                                    </div>
                                    <div className="h-6 w-px bg-white/5" />
                                    <div className="flex flex-col">
                                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-0.5">Application Date</p>
                                        <p className="text-[10px] text-slate-300 font-bold uppercase tracking-tight">
                                            {new Date(selectedTicket.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} at {new Date(selectedTicket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-8 py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[10px] text-white font-black uppercase tracking-widest transition-all active:scale-95 ml-auto"
                                >
                                    Dismiss Detailed View
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default MyTickets;
