import React from 'react';
import { History, TrendingUp, ArrowUpRight, Clock, Box } from 'lucide-react';

const IncomeHistory = ({ transactions, loadingTransactions }) => {
    return (
        <div className="animate-fade-in-up p-8 max-w-7xl mx-auto space-y-12">
            <div>
                <header className="mb-10">
                    <h2 className="text-4xl font-black text-white uppercase tracking-tight">Income Terminal</h2>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Granular log of all network-generated rewards</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="pro-card p-8 bg-brand-primary/5 border border-brand-primary/10">
                        <TrendingUp className="text-brand-primary w-6 h-6 mb-4" />
                        <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-1">Total Yield</p>
                        <h4 className="text-2xl font-black text-white">
                            {transactions.filter(t => t.type === 'reward').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()} CC
                        </h4>
                    </div>
                </div>

                <div className="pro-card overflow-hidden border border-brand-border">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 text-brand-subtext text-[10px] uppercase tracking-widest font-bold">
                                    <th className="px-6 py-4">Transaction Hub</th>
                                    <th className="px-6 py-4">Protocol Type</th>
                                    <th className="px-6 py-4">Quantity</th>
                                    <th className="px-6 py-4">Execution Date</th>
                                    <th className="px-6 py-4">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loadingTransactions ? (
                                    <tr><td colSpan="5" className="text-center py-12 text-slate-500 font-mono italic">Synchronizing ledger data...</td></tr>
                                ) : transactions.length === 0 ? (
                                    <tr><td colSpan="5" className="text-center py-12 text-slate-600 uppercase tracking-widest text-[10px] font-black">No transaction records found in the network.</td></tr>
                                ) : transactions.filter(t => t.type === 'reward').map((tx) => (
                                    <tr key={tx._id} className="hover:bg-white/[0.02] transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center border border-white/5">
                                                    <Box className="w-5 h-5 text-slate-400" />
                                                </div>
                                                <div>
                                                    <p className="text-white text-xs font-bold leading-none mb-1">{tx.description || 'Staking Reward'}</p>
                                                    <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest font-mono">#{tx._id.slice(-8).toUpperCase()}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full ${tx.type === 'reward' ? 'bg-brand-primary' : 'bg-brand-secondary'}`}></div>
                                                <span className="text-[10px] text-brand-subtext font-black uppercase tracking-widest">{tx.type}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`text-sm font-black tracking-tight ${tx.type === 'reward' ? 'text-brand-primary' : 'text-slate-300'}`}>
                                                +{tx.amount.toLocaleString()} <span className="text-[9px] font-bold">CC</span>
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-brand-subtext/60">
                                                <Clock className="w-3.5 h-3.5" />
                                                <span className="text-[10px] font-medium font-mono">{new Date(tx.createdAt).toLocaleString()}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1.5 bg-brand-primary/10 text-brand-primary rounded-lg text-[9px] font-black uppercase tracking-widest border border-brand-primary/10 flex items-center gap-1 w-fit">
                                                <ArrowUpRight className="w-3 h-3" /> Settled
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default IncomeHistory;
