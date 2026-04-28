import React, { useState, useEffect } from 'react';
import { 
    ArrowRightLeft, Wallet, Clock, CheckCircle2, XCircle, 
    ChevronRight, Info, History, ShieldCheck, CreditCard,
    DollarSign, Eye, Download, Send, AlertCircle
} from 'lucide-react';
import api from '../../utils/api';
import AnimatedNumber from '../shared/AnimatedNumber';

const WithdrawSection = ({ userInfo, fetchProfile }) => {
    const [withdrawals, setWithdrawals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [coinAmount, setCoinAmount] = useState('');
    const [paymentId, setPaymentId] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('PayPal');
    
    // Derived values
    const commission = userInfo?.commissionBalance || 0;
    const bonus = userInfo?.bonusBalance || 0;
    const staking = userInfo?.stakingBalance || 0;
    const interest = userInfo?.interestBalance || 0;
    const totalAvailable = commission + bonus + staking + interest;
    const mainBalance = totalAvailable; // Main Balance is the sum of all coin pools
    const totalWithdrawn = userInfo?.totalWithdrawn || 0;

    const mappedCoins = Number(coinAmount) || 0;
    const usdtEquivalent = mappedCoins / 4;
    const taxDeduction = usdtEquivalent * 0.05; // 5% flat fee
    const netUsdt = usdtEquivalent - taxDeduction;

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

    const pendingWithdrawAmount = withdrawals
        .filter(w => w.status === 'Pending')
        .reduce((acc, curr) => acc + curr.coins, 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (mappedCoins < 1000) {
            return alert('Minimum withdrawal amount is 1000 Coins');
        }
        if (mappedCoins > totalAvailable) {
            return alert('Insufficient total coin balance');
        }
        if (!paymentId) {
            return alert(`Please provide your ${paymentMethod} ID`);
        }

        setSubmitting(true);
        try {
            const { data } = await api.post('/withdrawals/request', {
                coins: mappedCoins,
                safePalId: paymentId // Backend expects safePalId but we can label it PayPal for UI consistency if needed
            });
            alert('Withdrawal request submitted successfully!');
            setCoinAmount('');
            setPaymentId('');
            fetchHistory();
            if (fetchProfile) fetchProfile();
        } catch (error) {
            console.error('Withdrawal error:', error);
            alert(error.response?.data?.message || 'Error processing withdrawal');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Pending': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
            case 'Approved': return 'bg-green-500/10 text-green-500 border-green-500/20';
            case 'Rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
            default: return 'bg-slate-500/10 text-slate-500 border-slate-500/20';
        }
    };

    const StatsCard = ({ icon: Icon, title, amount, color, usdtValue }) => (
        <div className="bg-brand-card border border-brand-border rounded-[1.5rem] p-6 relative overflow-hidden group text-left">
            <div className={`absolute top-4 right-4 w-10 h-10 rounded-xl bg-${color}-500/10 flex items-center justify-center`}>
                <Icon className={`w-5 h-5 text-${color}-500`} />
            </div>
            <p className="text-[11px] text-slate-500 font-black uppercase tracking-[0.2em] mb-2">{title}</p>
            <div className="flex items-baseline gap-1.5">
                <h4 className="text-3xl font-black text-white tracking-tighter">
                    <AnimatedNumber value={amount} />
                </h4>
                <span className="text-xs font-bold text-slate-500 uppercase">Coins</span>
            </div>
            <p className="text-[11px] font-bold text-brand-primary mt-1 opacity-70">≈ ${usdtValue.toLocaleString(undefined, {minimumFractionDigits: 2})} USDT</p>
        </div>
    );

    return (
        <div className="p-4 md:p-8 space-y-8 animate-fade-in pb-20">
            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard 
                    icon={Wallet} 
                    title="Main Balance" 
                    amount={mainBalance} 
                    color="green" 
                    usdtValue={mainBalance / 4}
                />
                <StatsCard 
                    icon={Download} 
                    title="Withdrawable Balance" 
                    amount={totalAvailable} 
                    color="blue" 
                    usdtValue={totalAvailable / 4}
                />
                <StatsCard 
                    icon={History} 
                    title="Total Withdrawn" 
                    amount={totalWithdrawn * 4} // totalWithdrawn is in USDT from the backend profile, converting back to coins for display or just show USD
                    color="purple" 
                    usdtValue={totalWithdrawn}
                />
                <StatsCard 
                    icon={Clock} 
                    title="Pending Withdraw" 
                    amount={pendingWithdrawAmount} 
                    color="yellow" 
                    usdtValue={pendingWithdrawAmount / 4}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left Column: Withdraw Funds Form */}
                <div className="lg:col-span-5 space-y-8">
                    <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white uppercase tracking-tight">Withdraw Funds</h3>
                            <span className="bg-green-500/10 text-green-500 text-[10px] font-black px-3 py-1 rounded-full border border-green-500/20 flex items-center gap-1.5">
                                Minimum Withdraw : 1000 Coins <Info className="w-3 h-3" />
                            </span>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Available Balance</label>
                                    <span className="text-[10px] text-white font-black">{totalAvailable.toLocaleString()} Coins</span>
                                </div>
                                <div className="relative">
                                    <input 
                                        type="number" 
                                        readOnly
                                        value={totalAvailable}
                                        className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3 text-sm font-bold text-slate-400 outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Withdraw Amount (Coins)</label>
                                <div className="relative flex items-center">
                                    <input 
                                        type="number" 
                                        value={coinAmount}
                                        onChange={(e) => setCoinAmount(e.target.value)}
                                        placeholder="Enter amount"
                                        className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-4 text-white font-bold outline-none focus:border-brand-primary/50 transition-all pr-16"
                                    />
                                    <button 
                                        type="button"
                                        onClick={() => setCoinAmount(totalAvailable)}
                                        className="absolute right-2 bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 font-black px-3 py-2 rounded-lg transition-all"
                                    >
                                        All
                                    </button>
                                </div>
                                <p className="text-[9px] text-slate-600 font-bold mt-2 uppercase tracking-tight">Minimum 1000 Coins</p>
                            </div>

                            <div>
                                <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">Payment Method</label>
                                <select 
                                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-4 text-white font-bold outline-none appearance-none cursor-pointer"
                                    value={paymentMethod}
                                    onChange={(e) => setPaymentMethod(e.target.value)}
                                >
                                    <option value="PayPal">PayPal</option>
                                    <option value="SafePal">SafePal</option>
                                    <option value="UPI">UPI ID</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">{paymentMethod} {paymentMethod === 'UPI' ? 'ID' : 'Email'}</label>
                                <input 
                                    type="text" 
                                    value={paymentId}
                                    onChange={(e) => setPaymentId(e.target.value)}
                                    placeholder={`Enter your ${paymentMethod} ${paymentMethod === 'UPI' ? 'ID' : 'email'}`}
                                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-4 text-white font-bold outline-none focus:border-brand-primary/50 transition-all"
                                />
                            </div>

                            {mappedCoins >= 1000 && (
                                <div className="bg-brand-primary/5 border border-brand-primary/10 rounded-xl p-4 flex items-start gap-4">
                                    <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary shrink-0">
                                        <Info className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest mb-1">Fee Calculation</p>
                                        <p className="text-[11px] text-slate-400 font-medium">
                                            Gross: <span className="text-white">${usdtEquivalent.toFixed(2)}</span> | 
                                            Tax (5%): <span className="text-red-500">-${taxDeduction.toFixed(2)}</span> | 
                                            Net: <span className="text-green-500 font-bold">${netUsdt.toFixed(2)} USDT</span>
                                        </p>
                                    </div>
                                </div>
                            )}

                            <div className="bg-blue-500/5 border border-blue-500/10 rounded-xl p-4 flex items-start gap-3">
                                <Info className="w-4 h-4 text-blue-500 shrink-0" />
                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                                    Withdrawal requests are processed within 24-48 hours. Make sure your payment details are correct.
                                </p>
                            </div>

                            <button 
                                type="submit"
                                disabled={submitting || mappedCoins < 1000 || mappedCoins > totalAvailable}
                                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)] text-white font-black uppercase tracking-widest text-xs rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:grayscale"
                            >
                                <Send className="w-4 h-4" />
                                {submitting ? 'Processing...' : 'Request Withdraw'}
                            </button>
                        </form>
                    </div>

                    <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8 overflow-hidden relative group">
                        <div className="absolute -bottom-6 -right-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Wallet className="w-32 h-32 text-green-500" />
                        </div>
                        <div className="flex items-center gap-3 mb-4">
                            <AlertCircle className="w-5 h-5 text-green-500" />
                            <h4 className="text-sm font-bold text-white uppercase tracking-tight">Important Notes</h4>
                        </div>
                        <ul className="space-y-3 relative z-10">
                            {[
                                "Minimum withdraw amount is 1000 Coins.",
                                "Withdrawals are processed within 24-48 hours.",
                                "Ensure your payment details are correct before requesting."
                            ].map((note, i) => (
                                <li key={i} className="flex items-start gap-2 text-[10px] text-slate-500 font-bold uppercase tracking-tight">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500/50 mt-1 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>
                                    {note}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Column: Process & History */}
                <div className="lg:col-span-7 space-y-8">
                    {/* Withdraw Process */}
                    <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight mb-8">Withdraw Process</h3>
                        <div className="grid grid-cols-4 gap-4 relative">
                            {/* Connector Line */}
                            <div className="absolute top-8 left-[12%] right-[12%] h-[1px] bg-white/5"></div>
                            
                            {[
                                { step: 1, label: 'Request', desc: 'Submit withdrawal request', icon: Download, color: 'blue' },
                                { step: 2, label: 'Review', desc: 'Admin reviews your request', icon: History, color: 'yellow' },
                                { step: 3, label: 'Approve', desc: 'Request Approved', icon: CheckCircle2, color: 'purple' },
                                { step: 4, label: 'Completed', desc: 'USDT Sent to Address', icon: Send, color: 'green' }
                            ].map((item, i) => (
                                <div key={i} className="flex flex-col items-center text-center group">
                                    <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-${item.color}-500/10 border border-${item.color}-500/20 mb-4 transition-all group-hover:scale-110 relative z-10 bg-[#0D0E12]`}>
                                        <item.icon className={`w-6 h-6 text-${item.color}-500`} />
                                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-black border border-white/10 rounded-full flex items-center justify-center text-[10px] font-black text-white">{item.step}</div>
                                    </div>
                                    <h4 className="text-[11px] font-black text-white uppercase tracking-wider mb-1">{item.label}</h4>
                                    <p className="text-[9px] text-slate-500 font-bold leading-tight">{item.desc}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10 bg-green-500/5 border border-green-500/10 rounded-2xl p-6 flex items-center gap-4">
                            <ShieldCheck className="w-10 h-10 text-green-500 stroke-[1px]" />
                            <div>
                                <p className="text-xs text-slate-300 font-medium italic">"Please do not create multiple requests. Duplicate requests may cause delays."</p>
                            </div>
                        </div>
                    </div>

                    {/* Withdraw History */}
                    <div className="bg-[#0D0E12] border border-white/5 rounded-3xl p-8">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold text-white uppercase tracking-tight">Withdraw History</h3>
                            <button className="text-[10px] text-slate-500 font-black uppercase tracking-widest hover:text-white transition-colors">View All</button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead>
                                    <tr className="border-b border-white/5 text-[9px] uppercase tracking-[0.2em] font-black text-slate-600">
                                        <th className="pb-4">Date</th>
                                        <th className="pb-4">Amount (Coins)</th>
                                        <th className="pb-4">Details</th>
                                        <th className="pb-4">Status</th>
                                        <th className="pb-4 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="py-10 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                Synchronizing History...
                                            </td>
                                        </tr>
                                    ) : withdrawals.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="py-10 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                No History Found
                                            </td>
                                        </tr>
                                    ) : (
                                        withdrawals.slice(0, 5).map((record) => (
                                            <tr key={record._id} className="group hover:bg-white/[0.02] transition-colors">
                                                <td className="py-5">
                                                    <p className="text-xs font-bold text-white mb-1">{new Date(record.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                                                    <p className="text-[9px] text-slate-500 font-bold uppercase">{new Date(record.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                                                </td>
                                                <td className="py-5">
                                                    <p className="text-sm font-black text-white">{record.coins.toLocaleString()}</p>
                                                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">≈ ${record.netUsdt.toFixed(2)} USDT</p>
                                                </td>
                                                <td className="py-5">
                                                    <p className="text-[10px] font-mono text-slate-400 truncate max-w-[120px]">{record.safePalId}</p>
                                                </td>
                                                <td className="py-5">
                                                    <span className={`inline-flex px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${getStatusStyle(record.status)}`}>
                                                        {record.status}
                                                    </span>
                                                </td>
                                                <td className="py-5 text-right">
                                                    <button className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white transition-all">
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination placeholder */}
                        {withdrawals.length > 5 && (
                            <div className="flex items-center justify-center gap-2 mt-8">
                                <button className="p-2 bg-white/5 border border-white/5 rounded-lg text-slate-500"><ChevronRight className="w-4 h-4 rotate-180" /></button>
                                <button className="w-8 h-8 bg-brand-primary text-white text-[10px] font-black rounded-lg">1</button>
                                <button className="w-8 h-8 bg-white/5 text-[10px] font-black text-slate-500 rounded-lg">2</button>
                                <button className="p-2 bg-white/5 border border-white/5 rounded-lg text-slate-500"><ChevronRight className="w-4 h-4" /></button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WithdrawSection;
