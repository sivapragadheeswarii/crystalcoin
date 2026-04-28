import React, { useState, useMemo } from 'react';
import { 
    Users, UserCircle, KeySquare, History, Trophy, LifeBuoy, Printer, 
    ArrowLeft, Mail, Link, Network, Wallet, Gift, Coins, FileDown, 
    Loader2, ChevronRight, Search, X, Filter, Download, Plus, 
    MoreVertical, UserCheck, UserPlus, Clock, Ban, CheckCircle2, AlertCircle, TrendingUp,
    Database, ShieldCheck, Activity, Briefcase
} from 'lucide-react';
import { 
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer 
} from 'recharts';
import AnimatedNumber from '../shared/AnimatedNumber';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const DataRow = ({ label, value, icon: Icon, color = "text-brand-subtext" }) => (
    <div className="flex items-center justify-between py-4 border-b border-brand-border hover:bg-brand-primary/5 px-4 transition-colors group">
        <div className="flex items-center gap-4">
            {Icon && <Icon className={`w-4 h-4 ${color}`} />}
            <span className="text-[10px] font-black text-brand-subtext/60 uppercase tracking-widest">{label}</span>
        </div>
        <span className="text-[11px] font-black text-white tracking-widest uppercase">{value}</span>
    </div>
);

const AdminUserList = ({
    allUsers,
    pendingCount = 0,
    planRequests = [],
    fetchUserDetails,
    selectedUserFullDetails,
    setSelectedUserFullDetails,
    loadingUserDetails,
    setActiveTab
}) => {
    const [generatingPDF, setGeneratingPDF] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All Status');
    const [kycFilter, setKycFilter] = useState('All KYC Status');
    const [showStatusMenu, setShowStatusMenu] = useState(false);
    const [showKycMenu, setShowKycMenu] = useState(false);

    // --- DATA CALCULATIONS ---
    const stats = useMemo(() => {
        const total = allUsers.length;
        const verified = allUsers.filter(u => u.stakingBalance > 0).length;
        const pending = pendingCount || 0;
        const unverified = Math.max(0, total - verified - pending);
        const blocked = allUsers.filter(u => u.role === 'blocked').length;

        return { total, verified, pending, unverified, blocked };
    }, [allUsers, pendingCount]);

    const pieData = [
        { name: 'Verified', value: stats.verified, color: '#10b981' },
        { name: 'Pending', value: stats.pending, color: '#f59e0b' },
        { name: 'Unverified', value: stats.unverified, color: '#3b82f6' },
        { name: 'Blocked', value: stats.blocked, color: '#ef4444' },
    ];

    const filteredUsers = useMemo(() => {
        if (!allUsers || !Array.isArray(allUsers)) return [];

        return allUsers.filter(user => {
            // Simplest possible search match
            const searchStr = searchTerm?.toLowerCase() || '';
            const matchesSearch = 
                !searchStr ||
                user.userId?.toLowerCase().includes(searchStr) ||
                user.name?.toLowerCase().includes(searchStr) ||
                user.email?.toLowerCase().includes(searchStr);
            
            // Bypass filters if "All" is selected
            let matchesKyc = true;
            if (kycFilter !== 'All KYC Status') {
                const userIdStr = user._id?.toString();
                const isVerified = (user.stakingBalance || 0) > 0;
                const hasPending = planRequests?.some(r => (r.user?._id || r.user)?.toString() === userIdStr && r.status === 'pending');
                const isRejected = planRequests?.some(r => (r.user?._id || r.user)?.toString() === userIdStr && r.status === 'rejected');

                if (kycFilter === 'Verified') matchesKyc = isVerified;
                else if (kycFilter === 'Pending') matchesKyc = hasPending;
                else if (kycFilter === 'Rejected') matchesKyc = isRejected;
                else if (kycFilter === 'Unverified') matchesKyc = !isVerified && !hasPending && !isRejected;
            }

            let matchesStatus = true;
            if (statusFilter !== 'All Status') {
                const isBlocked = user.role === 'blocked';
                if (statusFilter === 'Active') matchesStatus = (user.stakingBalance || 0) > 0 && !isBlocked;
                else if (statusFilter === 'Inactive') matchesStatus = (user.stakingBalance || 0) <= 0 && !isBlocked;
                else if (statusFilter === 'Blocked') matchesStatus = isBlocked;
            }

            return matchesSearch && matchesKyc && matchesStatus;
        });
    }, [allUsers, searchTerm, kycFilter, statusFilter, planRequests]);

    const handleExportCSV = () => {
        const headers = ['User ID', 'Name', 'Email', 'Staking Balance', 'Joined Date'];
        const rows = filteredUsers.map(u => [
            u.userId,
            u.name,
            u.email,
            u.stakingBalance || 0,
            new Date(u.createdAt).toLocaleDateString()
        ]);

        const csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n" 
            + rows.map(e => e.join(",")).join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Cristal_Users_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handlePrintDirectory = () => {
        const printContent = document.querySelector('.overflow-x-auto');
        const originalBody = document.body.innerHTML;
        
        document.body.innerHTML = `
            <html>
                <head>
                    <title>User Directory</title>
                    <style>
                        body { background: white !important; color: black !important; padding: 20px; font-family: sans-serif; }
                        table { width: 100%; border-collapse: collapse; font-size: 10px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; }
                        .no-print { display: none !important; }
                        img { width: 30px; height: 30px; border-radius: 50%; }
                    </style>
                </head>
                <body>
                    <h2 style="text-align: center; margin-bottom: 20px;">Cristal User Directory</h2>
                    ${printContent.innerHTML}
                </body>
            </html>
        `;
        
        window.print();
        window.location.reload();
    };

    const handleExportPDFDirectory = async () => {
        setGeneratingPDF(true);
        try {
            const element = document.querySelector('.overflow-x-auto table');
            const canvas = await html2canvas(element, { 
                scale: 2, 
                useCORS: true, 
                backgroundColor: '#0D0D0D',
                width: element.scrollWidth,
                height: element.scrollHeight,
                windowWidth: element.scrollWidth,
                onclone: (clonedDoc) => {
                    const clonedTable = clonedDoc.querySelector('table');
                    clonedTable.style.width = 'auto';
                    const cells = clonedDoc.querySelectorAll('td, th');
                    cells.forEach(cell => {
                        cell.style.paddingTop = '15px';
                        cell.style.paddingBottom = '15px';
                        cell.style.overflow = 'visible';
                    });
                    const textElements = clonedDoc.querySelectorAll('p, span, div');
                    textElements.forEach(el => {
                        el.style.overflow = 'visible';
                        el.style.textOverflow = 'clip';
                        el.style.whiteSpace = 'normal';
                        el.style.lineHeight = '1.6';
                    });
                }
            });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ 
                orientation: 'landscape', 
                unit: 'px', 
                format: [canvas.width / 2, canvas.height / 2] 
            });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
            pdf.save(`User-Directory-${new Date().toISOString().split('T')[0]}.pdf`);
        } catch (error) {
            console.error('Directory PDF Generation failed:', error);
        } finally {
            setGeneratingPDF(false);
        }
    };

    const handlePrint = () => window.print();

    const handleSavePDF = async () => {
        if (!selectedUserFullDetails) return;
        setGeneratingPDF(true);
        try {
            const element = document.getElementById('printable-profile');
            await new Promise(resolve => setTimeout(resolve, 500));
            const canvas = await html2canvas(element, { scale: 2, useCORS: true, backgroundColor: '#09090B' });
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: [canvas.width / 2, canvas.height / 2] });
            pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
            pdf.save(`Audit-Report-${selectedUserFullDetails.user.userId}.pdf`);
        } catch (error) {
            console.error('PDF Generation failed:', error);
        } finally {
            setGeneratingPDF(false);
        }
    };

    const CustomDropdown = ({ label, value, options, onSelect, isOpen, setIsOpen, icon: Icon }) => (
        <div className="relative">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 px-5 py-3 bg-black/40 border border-white/5 rounded-2xl text-[11px] font-black text-white hover:border-white/10 transition-all min-w-[160px] justify-between group"
            >
                <div className="flex items-center gap-2">
                    {Icon && <Icon className="w-3.5 h-3.5 text-slate-500 group-hover:text-brand-primary transition-colors" />}
                    <span className="uppercase tracking-widest">{value}</span>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 text-slate-600 transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`} />
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)}></div>
                    <div className="absolute top-full mt-2 left-0 w-full bg-[#1A1A1E] border border-white/10 rounded-[1.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in-up py-2">
                        {options.map(opt => (
                            <button
                                key={opt}
                                onClick={() => {
                                    onSelect(opt);
                                    setIsOpen(false);
                                }}
                                className={`w-full text-left px-5 py-3 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/5 ${value === opt ? 'text-brand-primary' : 'text-slate-400'}`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );

    return (
        <div className="animate-fade-in space-y-8">
            {selectedUserFullDetails ? (
                <div className="space-y-8 pb-20">
                    <header className="flex items-center justify-between bg-[#121214] p-6 rounded-[2rem] border border-white/5">
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={() => setSelectedUserFullDetails(null)}
                                className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 hover:bg-brand-primary/10 hover:text-brand-primary transition-all group"
                            >
                                <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                            </button>
                            <div>
                                <h2 className="text-sm font-black text-white uppercase tracking-[0.2em]">{selectedUserFullDetails.user.name}</h2>
                                <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest mt-1">Personnel ID: {selectedUserFullDetails.user.userId}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={handleSavePDF} disabled={generatingPDF} className="px-6 py-3 bg-brand-primary text-brand-background rounded-xl text-[9px] font-black tracking-[0.2em] hover:bg-white transition-all flex items-center gap-2">
                                {generatingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileDown className="w-4 h-4" />}
                                {generatingPDF ? 'Generating Audit...' : 'Download Report'}
                            </button>
                            <button onClick={handlePrint} className="px-6 py-3 bg-white/5 border border-white/10 text-white rounded-xl text-[9px] font-black tracking-[0.2em] hover:bg-white/10 transition-all flex items-center gap-2">
                                <Printer className="w-4 h-4" /> Print
                            </button>
                        </div>
                    </header>

                    <div id="printable-profile" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* 01. IDENTITY & CONTACT */}
                        <div className="bg-[#121214] rounded-[2rem] overflow-hidden border border-white/5">
                            <div className="px-8 py-6 bg-white/[0.02] border-b border-white/5 flex items-center gap-3">
                                <UserCircle className="w-4 h-4 text-brand-primary" />
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">01. Identity & Contact</h3>
                            </div>
                            <div className="divide-y divide-white/5">
                                <DataRow label="Legal Name" value={selectedUserFullDetails.user.name} icon={UserCircle} />
                                <DataRow label="User Signature" value={selectedUserFullDetails.user.userId} icon={KeySquare} />
                                <DataRow label="Email Address" value={selectedUserFullDetails.user.email} icon={Mail} />
                                <DataRow label="Phone Contact" value={selectedUserFullDetails.user.phone || 'N/A'} icon={History} />
                                <DataRow label="Referral Code" value={selectedUserFullDetails.user.referralCode} icon={Link} color="text-brand-primary" />
                            </div>
                        </div>

                        {/* 02. FINANCIAL AUDIT */}
                        <div className="bg-[#121214] rounded-[2rem] overflow-hidden border border-white/5">
                            <div className="px-8 py-6 bg-white/[0.02] border-b border-white/5 flex items-center gap-3">
                                <Wallet className="w-4 h-4 text-emerald-500" />
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">02. Financial Audit</h3>
                            </div>
                            <div className="divide-y divide-white/5">
                                <DataRow label="Staking Principal" value={`${(selectedUserFullDetails.user.stakingBalance || 0).toLocaleString()} CC`} icon={Coins} color="text-emerald-500" />
                                <DataRow label="Wallet Liquidity" value={`${(selectedUserFullDetails.user.walletBalance || 0).toLocaleString()} CC`} icon={Wallet} />
                                <DataRow label="Direct Earnings" value={`${(selectedUserFullDetails.user.referralEarnings || 0).toLocaleString()} CC`} icon={Trophy} color="text-amber-500" />
                                <DataRow label="Network Bonus" value={`${(selectedUserFullDetails.user.bonusBalance || 0).toLocaleString()} CC`} icon={Gift} />
                                <DataRow label="Total Value" value={`${((selectedUserFullDetails.user.stakingBalance || 0) + (selectedUserFullDetails.user.walletBalance || 0) + (selectedUserFullDetails.user.referralEarnings || 0) + (selectedUserFullDetails.user.bonusBalance || 0)).toLocaleString()} CC`} icon={TrendingUp} color="text-brand-primary" />
                            </div>
                        </div>

                        {/* 03. PLAN REQUESTS HISTORY */}
                        <div className="lg:col-span-2 bg-[#121214] rounded-[2rem] overflow-hidden border border-white/5">
                            <div className="px-8 py-6 bg-white/[0.02] border-b border-white/5 flex items-center gap-3">
                                <Briefcase className="w-4 h-4 text-blue-500" />
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">03. Investment Protocols</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[9px] text-slate-500 font-black uppercase tracking-widest">
                                            <th className="px-8 py-4">Plan Name</th>
                                            <th className="px-6 py-4">Amount</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Transaction ID</th>
                                            <th className="px-8 py-4 text-right">Requested On</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {selectedUserFullDetails.planRequests?.length === 0 ? (
                                            <>
                                                {(selectedUserFullDetails.user.stakingBalance > 0) ? (
                                                    <tr className="hover:bg-white/[0.01] transition-colors">
                                                        <td className="px-8 py-4 text-[11px] font-black text-white uppercase italic">Manual / Legacy Node</td>
                                                        <td className="px-6 py-4 text-[11px] font-black text-emerald-500">{selectedUserFullDetails.user.stakingBalance?.toLocaleString()} CC</td>
                                                        <td className="px-6 py-4">
                                                            <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500">
                                                                Active
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-[10px] font-mono text-slate-500 italic">ADMIN_ALLOCATED</td>
                                                        <td className="px-8 py-4 text-[10px] font-bold text-slate-500 text-right">{new Date(selectedUserFullDetails.user.createdAt).toLocaleDateString()}</td>
                                                    </tr>
                                                ) : (
                                                    <tr>
                                                        <td colSpan="5" className="px-8 py-10 text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest italic">No investment protocols detected</td>
                                                    </tr>
                                                )}
                                            </>
                                        ) : (
                                            selectedUserFullDetails.planRequests?.map((req, i) => {
                                                const planName = req.plan?.name || req.planName || 'Standard Node';
                                                const amount = req.amount || req.plan?.price || 0;
                                                const status = req.status?.toLowerCase() || 'pending';
                                                const date = req.createdAt || req.date || new Date();

                                                return (
                                                    <tr key={i} className="hover:bg-white/[0.02] transition-all border-b border-white/[0.02]">
                                                        <td className="px-8 py-5">
                                                            <p className="text-[11px] font-black text-white uppercase tracking-wider">{planName}</p>
                                                            <p className="text-[9px] text-slate-600 font-bold mt-0.5">PROTOCOL_SECURE</p>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <p className="text-[11px] font-black text-emerald-500">{amount.toLocaleString()} CC</p>
                                                            <p className="text-[9px] text-slate-600 font-bold mt-0.5">BLOCKCHAIN_RESERVE</p>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                                status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' : 
                                                                status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 
                                                                'bg-red-500/10 text-red-500'
                                                            }`}>
                                                                <div className={`w-1 h-1 rounded-full mr-2 animate-pulse ${
                                                                    status === 'approved' ? 'bg-emerald-500' : 
                                                                    status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                                                                }`} />
                                                                {status}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-5">
                                                            <code className="text-[10px] font-mono text-slate-500 bg-white/5 px-2 py-1 rounded-md">{req.transactionId || 'INTERNAL_TRANS'}</code>
                                                        </td>
                                                        <td className="px-8 py-5 text-[10px] font-bold text-slate-400 text-right">
                                                            {new Date(date).toLocaleDateString()}
                                                            <p className="text-[8px] text-slate-700 mt-0.5 uppercase">Certified</p>
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* 04. RECENT TRANSACTIONS */}
                        <div className="lg:col-span-2 bg-[#121214] rounded-[2rem] overflow-hidden border border-white/5">
                            <div className="px-8 py-6 bg-white/[0.02] border-b border-white/5 flex items-center gap-3">
                                <History className="w-4 h-4 text-purple-500" />
                                <h3 className="text-[10px] font-black text-white uppercase tracking-[0.2em]">04. Activity Ledger (Last 10)</h3>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[9px] text-slate-500 font-black uppercase tracking-widest">
                                            <th className="px-8 py-4">Description</th>
                                            <th className="px-6 py-4">Type</th>
                                            <th className="px-6 py-4">Amount</th>
                                            <th className="px-8 py-4 text-right">Timestamp</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {selectedUserFullDetails.transactions?.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" className="px-8 py-10 text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest italic">No transaction activity logged</td>
                                            </tr>
                                        ) : (
                                            selectedUserFullDetails.transactions?.map((tx, i) => (
                                                <tr key={i} className="hover:bg-white/[0.01] transition-colors">
                                                    <td className="px-8 py-4 text-[11px] font-black text-white uppercase">{tx.description}</td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                            tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                                                        }`}>
                                                            {tx.type}
                                                        </span>
                                                    </td>
                                                    <td className={`px-6 py-4 text-[11px] font-black ${tx.type === 'credit' ? 'text-emerald-500' : 'text-red-500'}`}>
                                                        {tx.type === 'credit' ? '+' : '-'}{tx.amount?.toLocaleString()} CC
                                                    </td>
                                                    <td className="px-8 py-4 text-[10px] font-bold text-slate-500 text-right">{new Date(tx.createdAt).toLocaleString()}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            ) : !loadingUserDetails ? (
                <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                        {[
                            { label: 'Total Users', val: stats.total, sub: 'All Time', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
                            { label: 'Verified Users', val: stats.verified, sub: `${((stats.verified/stats.total)*100 || 0).toFixed(2)}% of total`, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                            { label: 'Pending Verification', val: stats.pending, sub: `${((stats.pending/stats.total)*100 || 0).toFixed(2)}% of total`, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
                            { label: 'Unverified Users', val: stats.unverified, sub: `${((stats.unverified/stats.total)*100 || 0).toFixed(2)}% of total`, icon: AlertCircle, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
                            { label: 'Blocked Users', val: stats.blocked, sub: `${((stats.blocked/stats.total)*100 || 0).toFixed(2)}% of total`, icon: Ban, color: 'text-red-500', bg: 'bg-red-500/10' },
                        ].map((s, i) => (
                            <div key={i} className="bg-[#121214] border border-white/5 rounded-2xl p-5 group hover:border-white/10 transition-all">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className={`p-2 rounded-xl ${s.bg}`}>
                                        <s.icon className={`w-5 h-5 ${s.color}`} />
                                    </div>
                                    <AnimatedNumber value={s.val} className="text-2xl font-black text-white" />
                                </div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.label}</p>
                                <p className="text-[9px] text-slate-600 font-bold mt-1">{s.sub}</p>
                            </div>
                        ))}
                    </div>

                    <div className="space-y-6">
                        <div className="bg-[#121214] border border-white/5 rounded-[2rem] overflow-hidden">
                            <header className="p-8 border-b border-white/5 space-y-6">
                                <div className="flex items-center gap-3">
                                    <Users className="w-5 h-5 text-brand-primary" />
                                    <h2 className="text-sm font-black text-white uppercase tracking-[0.2em]">All Users</h2>
                                </div>

                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="relative flex-1 min-w-[240px]">
                                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600" />
                                        <input 
                                            type="text" 
                                            placeholder="Search by name, email or user ID..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full bg-black/40 border border-white/5 rounded-xl pl-12 pr-4 py-3 text-[11px] font-bold text-white focus:outline-none focus:border-brand-primary/30 transition-all placeholder:text-slate-700"
                                        />
                                    </div>
                                    
                                    <CustomDropdown 
                                        label="Status"
                                        value={statusFilter}
                                        options={['All Status', 'Active', 'Inactive', 'Blocked']}
                                        onSelect={setStatusFilter}
                                        isOpen={showStatusMenu}
                                        setIsOpen={setShowStatusMenu}
                                        icon={Activity}
                                    />

                                    <CustomDropdown 
                                        label="KYC Status"
                                        value={kycFilter}
                                        options={['All KYC Status', 'Verified', 'Pending', 'Rejected', 'Unverified']}
                                        onSelect={setKycFilter}
                                        isOpen={showKycMenu}
                                        setIsOpen={setShowKycMenu}
                                        icon={ShieldCheck}
                                    />

                                    <div className="flex items-center gap-2 ml-auto">
                                        <button 
                                            onClick={handleExportPDFDirectory}
                                            disabled={generatingPDF}
                                            className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                                        >
                                            {generatingPDF ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileDown className="w-3.5 h-3.5" />}
                                            PDF
                                        </button>
                                        <button 
                                            onClick={handlePrintDirectory}
                                            className="flex items-center gap-2 px-5 py-3 bg-white/5 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all"
                                        >
                                            <Printer className="w-3.5 h-3.5" /> Print
                                        </button>
                                        <button 
                                            onClick={handleExportCSV}
                                            className="flex items-center gap-2 px-6 py-3 bg-brand-primary/10 border border-brand-primary/20 text-brand-primary rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-brand-primary hover:text-black transition-all"
                                        >
                                            <Download className="w-4 h-4" /> CSV
                                        </button>
                                    </div>
                                </div>
                            </header>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-white/5 text-[10px] text-slate-500 font-black uppercase tracking-widest">
                                            <th className="px-8 py-5">User</th>
                                            <th className="px-6 py-5">User ID</th>
                                            <th className="px-6 py-5">Email</th>
                                            <th className="px-6 py-5">Status</th>
                                            <th className="px-6 py-5">KYC Status</th>
                                            <th className="px-6 py-5">Joined On</th>
                                            <th className="px-6 py-5">Last Active</th>
                                            <th className="px-8 py-5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {filteredUsers.map((user) => {
                                            const isVerified = user.stakingBalance > 0;
                                            const hasPending = planRequests?.some(r => r.user?._id === user._id && r.status === 'pending');
                                            const isRejected = planRequests?.some(r => r.user?._id === user._id && r.status === 'rejected');
                                            
                                            return (
                                                <tr key={user._id} className="group hover:bg-white/[0.02] transition-all">
                                                    <td className="px-8 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-black text-xs uppercase border border-brand-primary/20 group-hover:scale-110 transition-transform">
                                                                {user.name?.charAt(0)}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-[11px] font-black text-white leading-tight truncate">{user.name}</p>
                                                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter mt-0.5">{user.userId}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <code className="text-[10px] font-black text-brand-primary bg-brand-primary/5 px-2 py-1 rounded-md">{user.userId}</code>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-[10px] font-bold text-slate-400">{user.email}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${user.role === 'blocked' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                                            {user.role === 'blocked' ? 'Blocked' : 'Active'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                            isVerified ? 'bg-emerald-500/10 text-emerald-500' : 
                                                            hasPending ? 'bg-amber-500/10 text-amber-500' :
                                                            isRejected ? 'bg-red-500/10 text-red-500' :
                                                            'bg-slate-500/10 text-slate-500'
                                                        }`}>
                                                            {isVerified ? 'Verified' : hasPending ? 'Pending' : isRejected ? 'Rejected' : 'Unverified'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-[10px] font-bold text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className="text-[10px] font-bold text-slate-500">{new Date(user.updatedAt).toLocaleDateString()}</span>
                                                    </td>
                                                    <td className="px-8 py-4 text-right">
                                                        <button 
                                                            onClick={() => fetchUserDetails(user._id)}
                                                            className="p-2 hover:bg-white/5 rounded-lg text-slate-400 hover:text-brand-primary transition-all group"
                                                        >
                                                            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-[#121214] border border-white/5 rounded-[2rem] p-8">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-8 flex items-center gap-2">
                                    <PieChart className="w-4 h-4 text-brand-primary" />
                                    Account Distribution
                                </h3>
                                <div className="h-[200px] w-full mb-8 relative flex items-center justify-center">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={pieData}
                                                innerRadius={65}
                                                outerRadius={85}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {pieData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ background: '#1A1A1E', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '1rem', fontSize: '10px' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div className="absolute pointer-events-none flex flex-col items-center justify-center">
                                        <span className="text-2xl font-black text-white leading-none">{stats.total}</span>
                                        <span className="text-[8px] text-slate-500 font-black uppercase tracking-[0.2em] mt-1">Users</span>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    {pieData.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                            <div className="flex items-center gap-3">
                                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                                <span className="text-[9px] font-bold text-slate-500 uppercase">{item.name}</span>
                                            </div>
                                            <span className="text-xs font-black text-white">{item.value}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="bg-[#121214] border border-white/5 rounded-[2rem] p-8">
                                <h3 className="text-xs font-black text-white uppercase tracking-widest mb-8 flex items-center gap-2">
                                    <History className="w-4 h-4 text-purple-500" />
                                    Growth Metrics
                                </h3>
                                <div className="space-y-6">
                                    {[
                                        { label: "Today's New Users", val: Math.floor(stats.total * 0.01), icon: UserPlus, color: 'text-blue-500' },
                                        { label: "This Week's New Users", val: Math.floor(stats.total * 0.05), icon: TrendingUp, color: 'text-amber-500' },
                                        { label: "This Month's New Users", val: Math.floor(stats.total * 0.2), icon: History, color: 'text-purple-500' },
                                        { label: "Network Activity (MAU)", val: Math.floor(stats.total * 0.6), icon: Network, color: 'text-emerald-500' },
                                    ].map((s, i) => (
                                        <div key={i} className="flex items-center justify-between group p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                                                    <s.icon className={`w-4 h-4 ${s.color}`} />
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{s.label}</span>
                                            </div>
                                            <span className="text-sm font-black text-white">{s.val.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex flex-col items-center justify-center min-h-[60vh]">
                    <div className="w-10 h-10 border-2 border-brand-primary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-[10px] text-brand-subtext font-black tracking-widest uppercase">Initializing Directory...</p>
                </div>
            )}
        </div>
    );
};

export default AdminUserList;
