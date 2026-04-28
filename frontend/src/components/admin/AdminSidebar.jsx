import React from 'react';
import { ShieldAlert, LogOut } from 'lucide-react';

const AdminSidebar = ({ activeTab, setActiveTab, menuCategories, handleLogout }) => {
    return (
        <aside className="w-64 bg-brand-card border-r border-brand-border flex flex-col pt-8 h-screen sticky top-0">
            <div className="px-6 mb-12">
                <h1 className="text-2xl font-bold text-white tracking-widest flex items-center cursor-pointer" onClick={() => setActiveTab('overview')}>
                    <ShieldAlert className="w-6 h-6 mr-2 text-red-500" /> ADMIN
                </h1>
            </div>
            <nav className="flex-1 px-4 overflow-y-auto custom-scrollbar pb-6">
                {menuCategories.map((section, idx) => (
                    <div key={idx} className="mb-2">
                        {section.category && (
                            <div className="text-[10px] uppercase tracking-widest text-brand-primary/70 font-bold mb-2 ml-4 mt-6">
                                {section.category}
                            </div>
                        )}
                        <div className="space-y-1">
                            {section.items.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id
                                            ? 'bg-brand-background text-brand-primary border border-brand-border'
                                            : 'hover:bg-brand-background/50 text-brand-subtext'
                                        }`}
                                >
                                    <tab.icon className={`w-5 h-5 mr-3 ${activeTab === tab.id ? 'text-brand-primary' : 'text-gray-500'}`} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </nav>

            <div className="p-4 border-t border-brand-border">
                <button onClick={handleLogout} className="w-full flex justify-center items-center py-2 text-red-500 hover:text-red-400 transition hover:bg-red-500/10 rounded-lg font-medium text-sm">
                    <LogOut className="w-4 h-4 mr-2" /> End Session
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
