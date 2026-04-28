import React, { useState, useMemo } from 'react';
import {
    History, Search, Download, ArrowDownLeft, ArrowUpRight,
    Users, Gift, TrendingUp, Wallet, ChevronLeft, ChevronRight,
    FileText, AlertCircle, Clock, Filter, X
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const Transactions = ({ transactions = [], loadingTransactions }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);
    const [isExporting, setIsExporting] = useState(false);
    const [searchFocused, setSearchFocused] = useState(false);
    const [filterDate, setFilterDate] = useState('');

    const handleExport = () => {
        setIsExporting(true);
        try {
            const doc = new jsPDF();
            doc.setFontSize(22);
            doc.setTextColor(0, 229, 168);
            doc.text('CRISTAL COIN', 14, 22);
            doc.setFontSize(12);
            doc.setTextColor(100);
            doc.text('Transaction History Report', 14, 30);
            doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 38);
            const tableData = filteredTransactions.map(tx => [
                new Date(tx.createdAt).toLocaleDateString(),
                tx.type, tx.description || '-',
                tx.amount.toLocaleString(), tx.status,
                tx.balanceAfter?.toLocaleString() || '-'
            ]);
            autoTable(doc, {
                startY: 45,
                head: [['Date', 'Type', 'Description', 'Amount', 'Status', 'Balance After']],
                body: tableData,
                theme: 'striped',
                headStyles: { fillColor: [0, 229, 168] },
                alternateRowStyles: { fillColor: [245, 245, 245] }
            });
            doc.save(`CristalCoin_Transactions_${new Date().getTime()}.pdf`);
        } catch (err) {
            console.error('Export failed:', err);
        } finally {
            setIsExporting(false);
        }
    };

    const stats = useMemo(() => {
        const sorted = [...transactions].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        let running = 0;
        const processed = sorted.map(tx => {
            running += tx.amount;
            return { ...tx, balanceAfter: running };
        }).reverse();

        const credited = transactions.filter(t => t.amount > 0).reduce((a, t) => a + t.amount, 0);
        const debited = Math.abs(transactions.filter(t => t.amount < 0).reduce((a, t) => a + t.amount, 0));

        const categories = transactions.reduce((acc, tx) => {
            const label = tx.description || tx.type || 'Other';
            if (!acc[label]) acc[label] = { amount: 0, count: 0 };
            acc[label].amount += Math.abs(tx.amount);
            acc[label].count += 1;
            return acc;
        }, {});

        return {
            processed,
            totalCount: transactions.length,
            credited, debited, net: credited - debited,
            creditedCount: transactions.filter(t => t.amount > 0).length,
            debitedCount: transactions.filter(t => t.amount < 0).length,
            sortedCategories: Object.entries(categories).sort((a, b) => b[1].amount - a[1].amount).slice(0, 5)
        };
    }, [transactions]);

    const filteredTransactions = useMemo(() => {
        return stats.processed.filter(tx => {
            const q = searchQuery.toLowerCase();
            const matchSearch = (tx.description?.toLowerCase() || '').includes(q)
                || (tx.type?.toLowerCase() || '').includes(q)
                || tx.amount.toString().includes(q);
            const matchType = filterType === 'All' || tx.type === filterType;
            const matchStatus = filterStatus === 'All' || tx.status === filterStatus;

            let matchDate = true;
            if (filterDate) {
                const txDate = new Date(tx.createdAt).toISOString().split('T')[0];
                matchDate = txDate === filterDate;
            }

            return matchSearch && matchType && matchStatus && matchDate;
        });
    }, [stats.processed, searchQuery, filterType, filterStatus, filterDate]);

    const totalPages = Math.ceil(filteredTransactions.length / itemsPerPage);

    const paginatedTxs = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredTransactions.slice(start, start + itemsPerPage);
    }, [filteredTransactions, currentPage, itemsPerPage]);

    const getTypeMeta = (type) => {
        const t = type?.toLowerCase();
        if (t?.includes('reward') || t?.includes('interest') || t?.includes('staking'))
            return { icon: TrendingUp, color: 'text-brand-primary', bg: 'bg-brand-primary/10', bar: 'bg-brand-primary' };
        if (t?.includes('referral') || t?.includes('commission'))
            return { icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10', bar: 'bg-blue-400' };
        if (t?.includes('bonus'))
            return { icon: Gift, color: 'text-brand-secondary', bg: 'bg-brand-secondary/10', bar: 'bg-brand-secondary' };
        if (t?.includes('withdraw'))
            return { icon: ArrowUpRight, color: 'text-red-400', bg: 'bg-red-400/10', bar: 'bg-red-400' };
        if (t?.includes('investment'))
            return { icon: Wallet, color: 'text-purple-400', bg: 'bg-purple-400/10', bar: 'bg-purple-400' };
        return { icon: History, color: 'text-slate-400', bg: 'bg-white/5', bar: 'bg-slate-500' };
    };

    const getStatusBadge = (status) => {
        const s = status?.toLowerCase();
        if (s === 'completed' || s === 'success' || s === 'approved')
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />
                    Done
                </span>
            );
        if (s === 'pending')
            return (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider">
                    <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse inline-block" />
                    Pending
                </span>
            );
        return (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg text-[9px] font-black uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
                Failed
            </span>
        );
    };

    if (loadingTransactions) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
                <div className="w-10 h-10 border-2 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                <p className="text-[9px] text-slate-500 font-black uppercase tracking-[0.3em] animate-pulse">Syncing Network Ledger...</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in-up p-4 md:p-8 max-w-[1600px] mx-auto space-y-6 pb-32">

            {/* ── Row 1: Stat Cards ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                    { label: 'Total Transactions', icon: History,       value: stats.totalCount,                      sub: 'activities', usd: null,                                         accent: '#38bdf8' },
                    { label: 'Total Credited',      icon: ArrowDownLeft, value: stats.credited.toLocaleString(),       sub: 'CC',         usd: `≈ $${(stats.credited/4).toLocaleString()}`,  accent: '#34d399' },
                    { label: 'Total Debited',       icon: ArrowUpRight,  value: stats.debited.toLocaleString(),        sub: 'CC',         usd: `≈ $${(stats.debited/4).toLocaleString()}`,   accent: '#f87171' },
                    { label: 'Net Balance',         icon: Wallet,        value: stats.net.toLocaleString(),            sub: 'CC',         usd: `≈ $${(stats.net/4).toLocaleString()}`,       accent: '#a78bfa' },
                ].map((s, i) => (
                    <div key={i} className="bg-brand-card border border-brand-border rounded-2xl p-5 relative overflow-hidden group hover:border-white/15 hover:-translate-y-0.5 transition-all duration-200">
                        <div className="absolute -top-5 -right-5 w-16 h-16 rounded-full opacity-10 blur-2xl pointer-events-none" style={{ background: s.accent }} />
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${s.accent}18` }}>
                                <s.icon className="w-3.5 h-3.5" style={{ color: s.accent }} />
                            </div>
                            <p className="text-[12px] font-black text-slate-300 uppercase tracking-widest">{s.label}</p>
                        </div>
                        <h4 className="text-2xl font-black text-white tracking-tighter leading-none mb-1">
                            {s.value}
                            <span className="text-[9px] text-slate-600 font-bold ml-1 align-middle uppercase">{s.sub}</span>
                        </h4>
                        {s.usd && (
                            <p className="text-[10px] font-bold mt-2" style={{ color: s.accent }}>
                                {s.usd} <span className="text-[8px] text-slate-600">USDT</span>
                            </p>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex flex-col xl:flex-row gap-5">

                {/* ── Main Column ── */}
                <div className="flex-1 space-y-4 min-w-0">

                    {/* Filter Bar */}
                    <div className="bg-brand-card border border-brand-border rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
                        {/* Search */}
                        <div className={`relative flex-1 w-full transition-all duration-200`}>
                            <Search className={`absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors ${searchFocused ? 'text-brand-primary' : 'text-slate-600'}`} />
                            <input
                                type="text"
                                placeholder="Search by type, amount..."
                                className={`w-full bg-brand-background/60 border rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 font-medium outline-none transition-all ${
                                    searchFocused ? 'border-brand-primary/50 ring-2 ring-brand-primary/10' : 'border-brand-border hover:border-white/15'
                                }`}
                                value={searchQuery}
                                onChange={e => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                                onFocus={() => setSearchFocused(true)}
                                onBlur={() => setSearchFocused(false)}
                            />
                        </div>

                        <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
                            <HoverDropdown
                                label="Type"
                                value={filterType}
                                icon={Filter}
                                options={['All', 'reward', 'investment', 'withdrawal', 'referral', 'bonus']}
                                onChange={val => { setFilterType(val); setCurrentPage(1); }}
                            />

                            <HoverDropdown
                                label="Status"
                                value={filterStatus}
                                icon={TrendingUp}
                                isStatus
                                options={['All', 'completed', 'pending', 'failed']}
                                onChange={val => { setFilterStatus(val); setCurrentPage(1); }}
                            />

                            {/* Date Filter */}
                            <div className="flex items-center gap-1.5 bg-brand-background/60 border border-brand-border rounded-xl px-3 py-1.5 hover:border-white/15 transition-colors relative group">
                                <Clock className="w-3 h-3 text-slate-600 group-hover:text-brand-primary transition-colors" />
                                <input
                                    type="date"
                                    value={filterDate}
                                    onChange={e => { setFilterDate(e.target.value); setCurrentPage(1); }}
                                    className="bg-transparent text-[11px] text-slate-300 font-black uppercase tracking-widest outline-none cursor-pointer [color-scheme:dark] w-[110px]"
                                />
                                {filterDate && (
                                    <button
                                        onClick={() => setFilterDate('')}
                                        className="p-1 hover:bg-white/10 rounded-md transition-colors"
                                    >
                                        <X className="w-2.5 h-2.5 text-slate-500" />
                                    </button>
                                )}
                            </div>

                            {/* Export */}
                            <button
                                onClick={handleExport}
                                disabled={isExporting}
                                className="flex items-center gap-1.5 px-3 py-2 bg-brand-primary/10 border border-brand-primary/25 text-brand-primary rounded-xl hover:bg-brand-primary/20 disabled:opacity-50 transition-all font-black uppercase text-[11px] tracking-widest"
                            >
                                <Download className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce' : ''}`} />
                                {isExporting ? 'Exporting...' : 'Export'}
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[760px]">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        {['Date & Time', 'Type', 'Activity', 'Amount', 'Status', 'Balance After'].map((h, i) => (
                                            <th key={i} className={`px-5 py-4 text-[11px] font-black text-slate-400 uppercase tracking-[0.15em] ${i >= 3 ? 'text-right' : ''} ${i === 4 ? 'text-center' : ''}`}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedTxs.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="px-5 py-24 text-center">
                                                <div className="flex flex-col items-center gap-3 opacity-20">
                                                    <AlertCircle className="w-10 h-10" />
                                                    <p className="text-xs font-black uppercase tracking-widest">No matching activities found</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : paginatedTxs.map((tx, idx) => {
                                        const meta = getTypeMeta(tx.description || tx.type);
                                        const Icon = meta.icon;
                                        const isPos = tx.amount > 0;
                                        return (
                                            <tr
                                                key={tx._id}
                                                className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors group relative"
                                            >
                                                {/* left accent on hover */}
                                                <td className="px-5 py-4 relative">
                                                    <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-brand-primary opacity-0 group-hover:opacity-100 transition-opacity rounded-r" />
                                                    <p className="text-[11px] text-white font-black ">
                                                        {new Date(tx.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                    </p>
                                                    <p className="text-[10px] text-slate-600 font-bold uppercase mt-0.5">
                                                        {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span className={`px-3 py-1 ${meta.bg} ${meta.color} border border-white/5 rounded-lg text-[10px] font-black uppercase tracking-widest`}>
                                                        {tx.type}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <p className="text-[12px] text-white font-black capitalize tracking-tight leading-none">
                                                        {tx.description || tx.type}
                                                    </p>
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <span className={`text-[14px] font-black tracking-tighter ${isPos ? 'text-brand-primary' : 'text-red-400'}`}>
                                                        {isPos ? '+' : ''}{tx.amount.toLocaleString()}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-center">
                                                    {getStatusBadge(tx.status)}
                                                </td>
                                                <td className="px-5 py-4 text-right">
                                                    <span className="text-[13px] text-slate-400 font-bold">
                                                        {tx.balanceAfter.toLocaleString()}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="px-5 py-4 border-t border-white/5 flex items-center justify-between">
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">
                                {Math.min((currentPage - 1) * itemsPerPage + 1, filteredTransactions.length)}–{Math.min(currentPage * itemsPerPage, filteredTransactions.length)} of {filteredTransactions.length}
                            </p>
                            <div className="flex items-center gap-1">
                                <PageBtn onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                                    <ChevronLeft className="w-4 h-4" />
                                </PageBtn>
                                {[...Array(Math.min(5, totalPages))].map((_, i) => {
                                    const page = i + 1;
                                    return (
                                        <PageBtn key={page} active={currentPage === page} onClick={() => setCurrentPage(page)}>
                                            {page}
                                        </PageBtn>
                                    );
                                })}
                                {totalPages > 5 && <span className="text-slate-700 text-xs px-1">…</span>}
                                <PageBtn onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                                    <ChevronRight className="w-4 h-4" />
                                </PageBtn>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Sidebar ── */}
                <div className="w-full xl:w-[320px] space-y-4 shrink-0">

                    {/* Activity Split Donut */}
                    <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Activity Split</h3>
                            <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{stats.totalCount} total</span>
                        </div>
                        <div className="relative w-36 h-36 mx-auto mb-5">
                            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                                <circle cx="50" cy="50" r="35" fill="none" stroke="#ef4444" strokeWidth="9" opacity="0.15" />
                                <circle cx="50" cy="50" r="35" fill="none" stroke="#ef4444" strokeWidth="9"
                                    strokeDasharray={2 * Math.PI * 35}
                                    strokeDashoffset={2 * Math.PI * 35 * (1 - (stats.debitedCount / (stats.totalCount || 1)))}
                                    strokeLinecap="round" className="transition-all duration-1000" />
                                <circle cx="50" cy="50" r="35" fill="none" stroke="#00E5A8" strokeWidth="9"
                                    strokeDasharray={2 * Math.PI * 35}
                                    strokeDashoffset={2 * Math.PI * 35 * (1 - (stats.creditedCount / (stats.totalCount || 1)))}
                                    strokeLinecap="round" className="transition-all duration-1000" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-2xl font-black text-white leading-none">{stats.totalCount}</span>
                                <span className="text-[9px] text-slate-500 font-black uppercase tracking-wider mt-0.5">Activities</span>
                            </div>
                        </div>
                        <div className="space-y-2.5">
                            {[
                                { dot: 'bg-brand-primary', label: 'Credited', count: stats.creditedCount, total: stats.totalCount },
                                { dot: 'bg-red-400',       label: 'Debited',  count: stats.debitedCount,  total: stats.totalCount },
                            ].map((row, i) => {
                                const pct = row.total > 0 ? ((row.count / row.total) * 100).toFixed(1) : 0;
                                return (
                                    <div key={i} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${row.dot}`} />
                                            <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider">{row.label}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-xs font-black text-white">{row.count}</span>
                                            <span className="text-[9px] text-slate-600 font-bold ml-1">({pct}%)</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Asset Distribution */}
                    <div className="bg-brand-card border border-brand-border rounded-2xl p-6">
                        <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em] mb-5">Asset Distribution</h3>
                        <div className="space-y-5">
                            {stats.sortedCategories.map(([label, data], idx) => {
                                const total = stats.credited + stats.debited;
                                const pct = total > 0 ? (data.amount / total) * 100 : 0;
                                const meta = getTypeMeta(label);
                                return (
                                    <div key={idx}>
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-6 h-6 ${meta.bg} rounded-lg flex items-center justify-center`}>
                                                    <meta.icon className={`w-3 h-3 ${meta.color}`} />
                                                </div>
                                                <span className="text-[10px] text-slate-300 font-black uppercase tracking-tight">{label}</span>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-[11px] text-white font-black">{data.amount.toLocaleString()}</span>
                                                <span className="text-[9px] text-slate-600 font-bold ml-1">({pct.toFixed(1)}%)</span>
                                            </div>
                                        </div>
                                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${meta.bar} transition-all duration-700`}
                                                style={{ width: `${Math.min(100, pct)}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Download Report */}
                    <div className="bg-brand-card border border-brand-border rounded-2xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-28 h-28 bg-brand-primary/5 blur-[40px] pointer-events-none" />
                        <div className="relative z-10 space-y-1 mb-5">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="w-7 h-7 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center">
                                    <FileText className="w-3.5 h-3.5 text-brand-primary" />
                                </div>
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Download Report</h3>
                            </div>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                Full audit log as PDF
                            </p>
                        </div>
                        <button
                            onClick={handleExport}
                            disabled={isExporting}
                            className="w-full py-3 bg-brand-primary/10 hover:bg-brand-primary/20 disabled:opacity-50 text-brand-primary border border-brand-primary/25 rounded-xl flex items-center justify-center gap-2 transition-all font-black uppercase text-[10px] tracking-widest"
                        >
                            <Download className={`w-3.5 h-3.5 ${isExporting ? 'animate-bounce' : ''}`} />
                            {isExporting ? 'Generating...' : 'Download PDF'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PageBtn = ({ children, active, disabled, onClick }) => (
    <button
        disabled={disabled}
        onClick={onClick}
        className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black transition-all ${
            active
                ? 'bg-brand-primary text-brand-background'
                : 'bg-brand-background border border-brand-border text-slate-500 hover:text-white hover:border-white/15'
        } ${disabled ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer hover:scale-105 active:scale-95'}`}
    >
        {children}
    </button>
);

const HoverDropdown = ({ value, options, onChange, icon: Icon, isStatus }) => (
    <div className="group relative">
        <div className="flex items-center gap-2 bg-brand-background/60 border border-brand-border rounded-xl px-4 py-2 hover:border-white/15 transition-all cursor-pointer">
            {isStatus && (
                <div className={`w-1.5 h-1.5 rounded-full ${value === 'completed' ? 'bg-green-400' : value === 'pending' ? 'bg-orange-400 animate-pulse' : value === 'failed' ? 'bg-red-400' : 'bg-slate-500'}`} />
            )}
            <span className="text-[11px] text-slate-300 font-black uppercase tracking-widest">
                {isStatus ? value : (value === 'All' ? 'Type' : value)}
            </span>
        </div>
        
        {/* Dropdown Content - Added pt-2 to bridge the gap and ensures it stays open during mouse transit */}
        <div className="absolute top-full left-0 pt-2 w-48 opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-200 z-[100]">
            <div className="p-1.5 bg-[#0D1117]/98 backdrop-blur-3xl border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] space-y-0.5">
                {options.map(opt => (
                    <button
                        key={opt}
                        onClick={() => onChange(opt)}
                        className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${
                            value === opt
                                ? 'bg-brand-primary text-brand-background shadow-lg shadow-brand-primary/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white hover:pl-4 focus:bg-white/5 outline-none'
                        }`}
                    >
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

export default Transactions;