import React from 'react';
import { Coins, LogOut } from 'lucide-react';

const UserSidebar = ({ activeTab, setActiveTab, menuCategories, handleLogout }) => {
    return (
        <aside className="w-64 bg-brand-card border-r border-brand-border flex flex-col z-30 relative shadow-2xl">
            <div className="p-8">
                <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('overview')}>
                    <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center shadow-lg shadow-brand-primary/20 transition-transform group-hover:scale-105">
                        <Coins className="text-brand-background w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-xl font-black tracking-tight text-white leading-none">CRYSTAL</h1>
                        <p className="text-[10px] text-brand-primary font-bold tracking-widest uppercase mt-1">Coin</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-4 py-2 space-y-8 overflow-y-auto custom-scrollbar">
                {menuCategories.map((section, idx) => (
                    <div key={idx} className="space-y-2">
                        {section.category && (
                            <div className="text-[10px] uppercase font-black text-slate-600 tracking-[0.2em] px-4 mb-2">
                                {section.category}
                            </div>
                        )}
                        <div className="space-y-1">
                            {section.items.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${activeTab === tab.id
                                            ? 'bg-brand-primary/10 text-brand-primary'
                                            : 'text-brand-subtext hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <div className="flex items-center flex-1">
                                        <tab.icon className={`w-4.5 h-4.5 mr-3 ${activeTab === tab.id ? 'text-brand-primary' : 'text-slate-500'}`} />
                                        {tab.label}
                                    </div>
                                    {tab.badge > 0 && (
                                        <span className="bg-brand-primary text-brand-background text-[8px] font-black px-1.5 py-0.5 rounded-full min-w-[1.1rem] text-center shadow-[0_0_10px_rgba(0,229,168,0.3)]">
                                            {tab.badge}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-6 border-t border-white/5">
                <button onClick={handleLogout} className="w-full flex items-center justify-center py-3 bg-white/5 hover:bg-red-500/10 text-slate-400 hover:text-red-500 rounded-xl transition-all font-bold text-xs uppercase tracking-widest border border-white/5 hover:border-red-500/20">
                    <LogOut className="w-4 h-4 mr-2" /> Log Out
                </button>
            </div>
        </aside>
    );
};

export default UserSidebar;
