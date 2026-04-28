import React from 'react';
import { ShieldCheck, ArrowUpRight, Clock, Info, ExternalLink, TrendingDown, Wallet, Activity } from 'lucide-react';
import AnimatedNumber from '../shared/AnimatedNumber';

const WithdrawalWallet = ({ userInfo }) => {
    const totalWithdrawn = userInfo?.totalWithdrawn || 0;

    return (
        <div className="bg-[#0A0A0B] min-h-[70vh] rounded-[2.5rem] p-8 md:p-16 border border-white/[0.03] shadow-2xl space-y-20 overflow-hidden relative">
            
            {/* Extremely Subtle Background Glow */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-primary/[0.02] blur-[150px] rounded-full pointer-events-none"></div>

            {/* Header: Professional Banking Style */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 border-b border-white/[0.05] pb-12">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 text-brand-primary">
                        <Wallet className="w-5 h-5 stroke-[1.5px]" />
                        <span className="text-[10px] font-bold uppercase tracking-[0.4em]">Liquidity Ledger</span>
                    </div>
                    <h2 className="text-4xl font-semibold text-white tracking-tight">Withdrawal Statistics</h2>
                    <p className="text-sm text-slate-500 max-w-md leading-relaxed">
                        A verified record of your lifetime liquidity extraction from the Crystal SMART Network to external USDT endpoints.
                    </p>
                </div>
                
                <div className="flex items-center gap-3 px-5 py-2.5 bg-brand-primary/[0.03] border border-brand-primary/10 rounded-full">
                    <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse"></div>
                    <span className="text-[10px] text-brand-primary font-bold uppercase tracking-widest">Network Synchronized</span>
                </div>
            </header>

            {/* Hero Section: The Clean Statement */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                <div className="lg:col-span-7 space-y-12">
                    <div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.5em] mb-6">Net Processed Extraction</p>
                        <div className="flex items-baseline gap-4">
                            <span className="text-4xl font-light text-slate-500">$</span>
                            <h3 className="text-8xl md:text-9xl font-bold text-white tracking-tighter tabular-nums">
                                <AnimatedNumber value={totalWithdrawn} />
                            </h3>
                            <span className="text-3xl font-medium text-slate-700">.00</span>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-8">
                        <div className="flex items-center gap-4 group cursor-default">
                            <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-green-500 group-hover:bg-green-500/10 transition-colors">
                                <ShieldCheck className="w-5 h-5 stroke-[2px]" />
                            </div>
                            <div>
                                <p className="text-[10px] text-white font-bold uppercase tracking-tight">Validated Pipeline</p>
                                <p className="text-[9px] text-slate-500 font-medium uppercase tracking-widest">Protocol V2.4</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 group cursor-default">
                            <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-brand-primary group-hover:bg-brand-primary/10 transition-colors">
                                <Activity className="w-5 h-5 stroke-[2px]" />
                            </div>
                            <div>
                                <p className="text-[10px] text-white font-bold uppercase tracking-tight">Express Delivery</p>
                                <p className="text-[9px] text-slate-500 font-medium uppercase tracking-widest">L2 Network Sync</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info Display: Structured Trust */}
                <div className="lg:col-span-5">
                    <div className="bg-white/[0.02] border border-white/[0.05] rounded-[2rem] p-10 space-y-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-8">
                            <Info className="w-12 h-12 text-white/[0.03]" />
                        </div>
                        
                        <div className="space-y-4">
                            <h4 className="text-lg font-semibold text-white tracking-tight">Protocol Overview</h4>
                            <p className="text-sm text-slate-500 leading-relaxed font-medium">
                                Your extraction value is computed based on net USDT delivery to your SafePal account. Internal processing follows a strict multi-tier audit before it is reflected on this terminal.
                            </p>
                        </div>

                        <div className="pt-8 border-t border-white/5 flex flex-col gap-4">
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest">
                                <span className="text-slate-500">Service Status</span>
                                <span className="text-green-500">Operational</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest">
                                <span className="text-slate-500">Ledger ID</span>
                                <span className="text-white">EXT-00{userInfo?.userId || '1'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Notes */}
            <footer className="pt-20 flex flex-col items-center gap-8 opacity-40">
                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
                <div className="flex flex-col md:flex-row items-center gap-10 text-[9px] font-black uppercase tracking-[0.4em] text-slate-600">
                    <p>© 2026 Crystal Smart Network</p>
                    <p>Financial Integrity Assured</p>
                    <p>Secured Terminal</p>
                </div>
            </footer>
        </div>
    );
};

export default WithdrawalWallet;
