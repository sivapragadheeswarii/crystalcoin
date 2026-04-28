import React from 'react';
import { Zap, ChevronRight, Clock, ShieldCheck } from 'lucide-react';

const AvailablePacks = ({ plans, handleInvest }) => {
    return (
        <div className="animate-fade-in-up p-8 max-w-7xl mx-auto">
            <header className="mb-10 text-center">
                <h2 className="text-4xl font-black text-white uppercase tracking-tight mb-2">Available Investment Plans</h2>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Select a plan to start growing your portfolio</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {plans.map((amount) => (
                    <div
                        key={amount}
                        className={`bg-brand-card border ${amount >= 500 ? 'border-brand-secondary/30 bg-brand-secondary/5 shadow-lg shadow-brand-secondary/5' : 'border-brand-border'} p-6 rounded-[2.5rem] hover:border-brand-primary/40 transition-all group relative overflow-hidden`}
                    >
                        {/* 30% Bonus Badge */}
                        {amount >= 500 && (
                            <div className="absolute top-4 right-4 bg-brand-secondary text-brand-background text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-tighter shadow-lg shadow-brand-secondary/20 z-20 animate-pulse">
                                30% Bonus
                            </div>
                        )}

                        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>

                        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                            <Zap className={`w-6 h-6 ${amount >= 500 ? 'text-brand-secondary' : 'text-brand-primary'}`} />
                        </div>

                        <div className="mb-8 relative z-10">
                            <p className="text-[10px] text-brand-subtext font-bold uppercase tracking-widest mb-1">Entry Amount</p>
                            <h4 className="text-3xl font-black text-white tracking-tighter">${amount.toLocaleString()}</h4>
                            <div className="flex items-center gap-2 mt-2">
                                <span className={`text-[11px] font-black ${amount >= 500 ? 'text-brand-secondary' : 'text-brand-primary'}`}>{(amount * 4).toLocaleString()} <span className="text-[9px] opacity-60">CC</span></span>
                                <div className="h-1 w-1 rounded-full bg-slate-600"></div>
                                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Base Nodes</span>
                            </div>
                        </div>

                        <div className="space-y-4 mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-white/5 rounded-lg">
                                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Flex Term</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-white/5 rounded-lg">
                                    <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                                </div>
                                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Secured Node</span>
                            </div>
                        </div>

                        <button
                            onClick={() => handleInvest(amount)}
                            className={`w-full py-4 ${amount >= 500 ? 'bg-brand-secondary text-brand-background' : 'bg-white/5 text-slate-200 group-hover:bg-brand-primary group-hover:text-brand-background'} rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 relative z-10 hover:scale-[1.02] shadow-xl`}
                        >
                            Activate Node <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AvailablePacks;
