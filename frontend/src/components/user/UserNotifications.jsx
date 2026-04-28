// import React from 'react';
// import { Bell, CheckCircle, Gift, Info, ShieldAlert, Trash2, Check, Clock, BellOff } from 'lucide-react';
// import api from '../../utils/api';

// const UserNotifications = ({ notifications, setNotifications, fetchNotifications }) => {
    
//     const markAllRead = async () => {
//         try {
//             await api.put('/notifications/mark-read');
//             // Optimistically update local state
//             setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
//             fetchNotifications(); // Sync with server backup
//         } catch (error) {
//             console.error("Failed to mark all as read", error);
//         }
//     };

//     const markSingleRead = async (id) => {
//         try {
//             await api.put(`/notifications/${id}/read`);
//             setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
//         } catch (error) {
//             console.error("Failed to mark as read", error);
//         }
//     };

//     const getIcon = (type) => {
//         switch (type) {
//             case 'success': return <CheckCircle className="w-5 h-5 text-brand-primary" />;
//             case 'reward': return <Clock className="w-5 h-5 text-brand-primary" />;
//             case 'bonus': return <Gift className="w-5 h-5 text-brand-secondary" />;
//             case 'alert': return <ShieldAlert className="w-5 h-5 text-red-500" />;
//             default: return <Info className="w-5 h-5 text-slate-500" />;
//         }
//     };

//     const getBgColor = (type) => {
//         switch (type) {
//             case 'success': return 'bg-brand-primary/10 border-brand-primary/20';
//             case 'reward': return 'bg-brand-primary/10 border-brand-primary/20';
//             case 'bonus': return 'bg-brand-secondary/10 border-brand-secondary/20';
//             case 'alert': return 'bg-red-500/10 border-red-500/20';
//             default: return 'bg-brand-card border-brand-border';
//         }
//     };

//     return (
//         <div className="animate-fade-in-up p-8 max-w-4xl mx-auto space-y-10 pb-24">
//             {/* Header */}
//             <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
//                 <div>
//                     <h2 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-4">
//                         <Bell className="w-10 h-10 text-brand-primary" />
//                         Signal Terminal
//                     </h2>
//                     <p className="text-[10px] text-brand-subtext font-bold uppercase tracking-widest mt-1">Synchronization of network signals and administrative protocol logs</p>
//                 </div>
//                 {notifications.some(n => !n.isRead) && (
//                     <button 
//                         onClick={markAllRead}
//                         className="px-6 py-3 bg-white/5 border border-white/5 text-white font-black uppercase tracking-widest text-[10px] rounded-xl hover:bg-white/10 transition-all flex items-center gap-2"
//                     >
//                         <Check className="w-4 h-4" /> Mark All Read
//                     </button>
//                 )}
//             </header>

//             {/* Notification List */}
//             <div className="space-y-4">
//                 {notifications.length === 0 ? (
//                     <div className="flex flex-col items-center justify-center py-24 text-center">
//                         <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
//                             <BellOff className="w-10 h-10 text-slate-800" />
//                         </div>
//                         <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">Terminal Quiet</h3>
//                         <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">No recent protocol signals detected in the architecture.</p>
//                     </div>
//                 ) : (
//                     notifications.map((notification) => (
//                         <div 
//                             key={notification._id}
//                             className={`flex gap-6 p-6 rounded-[2rem] border transition-all relative group ${
//                                 notification.isRead ? 'bg-black/40 border-white/5 opacity-60' : `${getBgColor(notification.type)} shadow-lg shadow-black/20`
//                             }`}
//                         >
//                              {/* Notification Entry */}
//                             {!notification.isRead && (
//                                 <div className="absolute top-6 right-6 w-2 h-2 bg-brand-primary rounded-full animate-pulse"></div>
//                             )}

//                             <div className="w-12 h-12 rounded-2xl bg-black/50 flex items-center justify-center shrink-0 border border-white/5">
//                                 {getIcon(notification.type)}
//                             </div>

//                             <div className="flex-1 space-y-2">
//                                 <div className="flex items-center justify-between">
//                                     <h4 className={`font-black uppercase tracking-tight ${notification.isRead ? 'text-slate-400' : 'text-white text-lg'}`}>
//                                         {notification.title}
//                                     </h4>
//                                     <span className="text-[9px] font-mono font-bold text-slate-600 uppercase tracking-widest">
//                                         {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                                     </span>
//                                 </div>
//                                 <p className={`text-sm font-medium leading-relaxed ${notification.isRead ? 'text-slate-500' : 'text-slate-300'}`}>
//                                     {notification.message}
//                                 </p>
//                                 <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest pt-2">
//                                     {new Date(notification.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
//                                 </p>
//                             </div>

//                             {!notification.isRead && (
//                                 <button 
//                                     onClick={() => markSingleRead(notification._id)}
//                                     className="absolute inset-x-0 inset-y-0 opacity-0 group-hover:bg-white/[0.02] cursor-pointer flex items-center justify-end pr-10"
//                                     title="Mark as read"
//                                 >
//                                     <div className="px-4 py-2 bg-white/10 rounded-xl text-[8px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
//                                         Dismiss Alert
//                                     </div>
//                                 </button>
//                             )}
//                         </div>
//                     ))
//                 )}
//             </div>
//         </div>
//     );
// };

// export default UserNotifications;











import React, { useState } from 'react';
import { Bell, CheckCircle, Gift, Info, ShieldAlert, BellOff, Check, Clock, Zap } from 'lucide-react';
import api from '../../utils/api';

const UserNotifications = ({ notifications, setNotifications, fetchNotifications }) => {

    const markAllRead = async () => {
        try {
            await api.put('/notifications/mark-read');
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            fetchNotifications();
        } catch (error) {
            console.error("Failed to mark all as read", error);
        }
    };

    const markSingleRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            console.error("Failed to mark as read", error);
        }
    };

    const typeConfig = {
        success: {
            icon: CheckCircle,
            iconColor: 'text-brand-primary',
            badge: 'bg-brand-primary/15 text-brand-primary border-brand-primary/30',
            bar: 'bg-brand-primary',
            label: 'Success',
        },
        reward: {
            icon: Clock,
            iconColor: 'text-brand-primary',
            badge: 'bg-brand-primary/15 text-brand-primary border-brand-primary/30',
            bar: 'bg-brand-primary',
            label: 'Reward',
        },
        bonus: {
            icon: Gift,
            iconColor: 'text-brand-secondary',
            badge: 'bg-brand-secondary/15 text-brand-secondary border-brand-secondary/30',
            bar: 'bg-brand-secondary',
            label: 'Bonus',
        },
        alert: {
            icon: ShieldAlert,
            iconColor: 'text-red-400',
            badge: 'bg-red-500/15 text-red-400 border-red-500/30',
            bar: 'bg-red-400',
            label: 'Alert',
        },
        default: {
            icon: Info,
            iconColor: 'text-slate-400',
            badge: 'bg-white/5 text-slate-400 border-white/10',
            bar: 'bg-slate-600',
            label: 'Info',
        },
    };

    const getConfig = (type) => typeConfig[type] || typeConfig.default;

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const formatTime = (date) =>
        new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const formatDate = (date) =>
        new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

    return (
        <div className="animate-fade-in-up max-w-3xl mx-auto px-4 py-8 pb-24 space-y-6">

            {/* ── Header ── */}
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                    {/* eyebrow */}
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
                        Notification Center
                    </p>
                    {/* title */}
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center">
                                <Bell className="w-4 h-4 text-brand-primary" />
                            </div>
                            {unreadCount > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-brand-primary rounded-full text-[8px] font-black text-brand-background flex items-center justify-center leading-none">
                                    {unreadCount}
                                </span>
                            )}
                        </div>
                        <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                            Signal Terminal
                        </h2>
                    </div>
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                        Network signals & admin protocol logs
                    </p>
                </div>

                {unreadCount > 0 && (
                    <button
                        onClick={markAllRead}
                        className="mt-2 flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[9px] font-black text-white uppercase tracking-widest hover:bg-white/10 hover:border-white/20 transition-all active:scale-95"
                    >
                        <Check className="w-3.5 h-3.5" />
                        Mark All Read
                    </button>
                )}
            </div>

            {/* ── Unread count strip ── */}
            {unreadCount > 0 && (
                <div className="flex items-center gap-3 px-4 py-3 bg-brand-primary/5 border border-brand-primary/15 rounded-xl">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-75" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary" />
                    </span>
                    <p className="text-[10px] font-black text-brand-primary uppercase tracking-widest">
                        {unreadCount} unread signal{unreadCount > 1 ? 's' : ''} pending
                    </p>
                </div>
            )}

            {/* ── Notification List ── */}
            {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-28 text-center space-y-5">
                    <div className="w-16 h-16 bg-white/5 border border-white/10 rounded-3xl flex items-center justify-center">
                        <BellOff className="w-7 h-7 text-slate-700" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-base font-black text-white uppercase tracking-tight">Terminal Quiet</h3>
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                            No protocol signals detected
                        </p>
                    </div>
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map((notification, idx) => {
                        const cfg = getConfig(notification.type);
                        const Icon = cfg.icon;
                        const isUnread = !notification.isRead;

                        return (
                            <div
                                key={notification._id}
                                className={`group relative rounded-2xl border transition-all duration-200 overflow-hidden ${
                                    isUnread
                                        ? 'bg-brand-card border-brand-border hover:border-white/15'
                                        : 'bg-black/20 border-white/5 opacity-50 hover:opacity-70'
                                }`}
                            >
                                {/* left accent bar */}
                                <div className={`absolute left-0 top-0 bottom-0 w-[3px] ${isUnread ? cfg.bar : 'bg-white/5'} rounded-l-2xl`} />

                                <div className="flex items-start gap-4 px-5 py-4 pl-6">

                                    {/* icon */}
                                    <div className={`mt-0.5 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                                        isUnread ? 'bg-brand-background/60 border-white/10' : 'bg-white/5 border-white/5'
                                    }`}>
                                        <Icon className={`w-4 h-4 ${isUnread ? cfg.iconColor : 'text-slate-600'}`} />
                                    </div>

                                    {/* content */}
                                    <div className="flex-1 min-w-0 space-y-1">
                                        {/* top row */}
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider border ${cfg.badge}`}>
                                                {cfg.label}
                                            </span>
                                            <span className="text-[9px] font-mono font-bold text-slate-600 tracking-widest ml-auto">
                                                {formatTime(notification.createdAt)}
                                            </span>
                                        </div>

                                        {/* title */}
                                        <h4 className={`font-black uppercase tracking-tight text-sm leading-snug ${
                                            isUnread ? 'text-white' : 'text-slate-500'
                                        }`}>
                                            {notification.title}
                                        </h4>

                                        {/* message */}
                                        <p className={`text-[12px] font-medium leading-relaxed ${
                                            isUnread ? 'text-slate-300' : 'text-slate-600'
                                        }`}>
                                            {notification.message}
                                        </p>

                                        {/* date + dismiss */}
                                        <div className="flex items-center justify-between pt-1">
                                            <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest">
                                                {formatDate(notification.createdAt)}
                                            </p>

                                            {isUnread && (
                                                <button
                                                    onClick={() => markSingleRead(notification._id)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 hover:bg-white/10 hover:text-white transition-all"
                                                >
                                                    <Check className="w-2.5 h-2.5" />
                                                    Dismiss
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* unread dot */}
                                    {isUnread && (
                                        <span className="relative flex h-2 w-2 mt-1.5 shrink-0">
                                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-primary opacity-60" />
                                            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-primary" />
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default UserNotifications;