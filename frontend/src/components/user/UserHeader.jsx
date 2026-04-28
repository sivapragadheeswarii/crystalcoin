import React, { useState } from 'react';
import { UserCircle, Bell, BellRing, ChevronRight, Gift, TrendingUp, Users, Info, ShieldCheck } from 'lucide-react';

const UserHeader = ({ activeTabLabel, userId, referralCode, userName, joinedAt, notifications, setActiveTab }) => {
    const [showNotifications, setShowNotifications] = useState(false);
    const unreadCount = (notifications || []).filter(n => !n.isRead).length;

    const getIcon = (type) => {
        switch (type) {
            case 'bonus': return <Gift className="w-4 h-4 text-orange-400" />;
            case 'reward': return <TrendingUp className="w-4 h-4 text-green-400" />;
            case 'referral': return <Users className="w-4 h-4 text-blue-400" />;
            case 'alert': return <Info className="w-4 h-4 text-red-400" />;
            case 'success': return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
            default: return <Bell className="w-4 h-4 text-slate-400" />;
        }
    };

    return (
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-8 py-6 border-b border-brand-border bg-brand-background/50 backdrop-blur-xl sticky top-0 z-50">
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <div className="w-1 h-6 bg-brand-primary rounded-full"></div>
                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                        {activeTabLabel}
                    </h2>
                </div>
                <div className="flex items-center gap-2 ml-4">
                    <span className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse"></span>
                    <span className="text-[10px] text-brand-subtext font-bold uppercase tracking-widest">Network Online</span>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="hidden xl:flex items-center gap-3">
                    <div className="px-4 py-2 bg-white/5 rounded-xl border border-brand-border/30">
                        <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-widest leading-none mb-1">User ID</p>
                        <p className="text-xs font-mono font-bold text-white tracking-wider">{userId || 'USR-XXXX'}</p>
                    </div>
                    <div className="px-4 py-2 bg-white/5 rounded-xl border border-brand-border/30">
                        <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-widest leading-none mb-1">Referral Code</p>
                        <p className="text-xs font-mono font-bold text-brand-primary tracking-wider">{referralCode || 'CRC-XXXX'}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4 pl-6 border-l border-white/5 relative">
                    {/* Notification Bell (Direct Link) */}
                    <button 
                        onClick={() => setActiveTab('notifications')}
                        className="relative w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all hover:bg-white/10 hover:border-brand-primary/50 text-slate-400 hover:text-brand-primary"
                    >
                        {unreadCount > 0 ? <BellRing className="w-5 h-5 text-brand-primary" /> : <Bell className="w-5 h-5" />}
                        {unreadCount > 0 && (
                            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-[9px] font-black text-white flex items-center justify-center rounded-full border-2 border-brand-background shadow-lg">
                                {unreadCount}
                            </span>
                        )}
                    </button>

                    <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-bold text-white">{userName || 'User'}</p>
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                Age: {joinedAt ? Math.floor((new Date() - new Date(joinedAt)) / (1000 * 60 * 60 * 24)) : 0} Days
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400">
                            <UserCircle className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default UserHeader;
