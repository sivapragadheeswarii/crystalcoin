import React, { useEffect, useState, useMemo } from 'react';
import { 
    Users, Network, Target, Trophy, TrendingUp, Copy, Share2, 
    ArrowUpRight, Clock, User, ChevronRight, LayoutGrid, 
    Zap, Gem, Award, UserPlus, Link2, ExternalLink, GitMerge, ChevronDown
} from 'lucide-react';
import api from '../../utils/api';

const TeamNetwork = () => {
    const [data, setData] = useState({ 
        stats: { totalReferrals: 0, activeReferrals: 0, totalTeam: 0, totalLevels: 6, teamEarnings: 0 },
        network: [],
        levelStats: [],
        recentReferrals: [],
        topMembers: [],
        upline: null,
        userCode: '',
        userId: ''
    });
    const [loading, setLoading] = useState(true);
    const [copySuccess, setCopySuccess] = useState('');
    const [expandedNodes, setExpandedNodes] = useState(new Set(['root']));

    useEffect(() => {
        const fetchNetwork = async () => {
            try {
                const { data } = await api.get('/system/my-team-network');
                setData(data);
            } catch (error) {
                console.error('Error fetching team network', error);
            } finally {
                setLoading(false);
            }
        };
        fetchNetwork();
    }, []);

    // --- Build Hierarchical Tree ---
    const treeData = useMemo(() => {
        if (!data.network.length && !data.upline) return null;

        const userMap = {};
        const root = {
            id: 'root',
            name: 'You',
            userId: data.userId || 'Me',
            referralCode: data.userCode || '',
            children: [],
            level: 0,
            isActive: true
        };

        // Initialize map
        data.network.forEach(u => {
            userMap[u.referralCode] = { ...u, children: [] };
        });

        // Link users
        data.network.forEach(u => {
            if (u.referredBy === data.userCode) {
                root.children.push(userMap[u.referralCode]);
            } else if (userMap[u.referredBy]) {
                userMap[u.referredBy].children.push(userMap[u.referralCode]);
            }
        });

        return root;
    }, [data.network, data.upline]);

    const toggleNode = (id) => {
        setExpandedNodes(prev => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const copyToClipboard = (text, type) => {
        navigator.clipboard.writeText(text);
        setCopySuccess(type);
        setTimeout(() => setCopySuccess(''), 2000);
    };

    const referralLink = `${window.location.origin}/register?ref=${data.upline?.referralCode || 'PRO7F2K'}`;

    const levelColors = [
        'from-purple-500 to-indigo-600', // L1
        'from-blue-500 to-cyan-600',     // L2
        'from-emerald-500 to-teal-600',   // L3
        'from-amber-500 to-orange-600',   // L4
        'from-green-500 to-emerald-600',  // L5
        'from-pink-500 to-rose-600',      // L6
    ];

    // --- Recursive TreeNode Component ---
    const TreeNode = ({ node, isLast = false, isRoot = false }) => {
        const isExpanded = expandedNodes.has(node.id);
        const hasChildren = node.children && node.children.length > 0;

        return (
            <div className={`flex flex-col items-center relative ${isRoot ? '' : 'ml-0'}`}>
                {/* Connection Line Above */}
                {!isRoot && (
                    <div className="h-8 w-px bg-gradient-to-b from-emerald-500/20 to-emerald-500/50" />
                )}

                {/* Node Card */}
                <div 
                    onClick={() => hasChildren && toggleNode(node.id)}
                    className={`
                        relative z-10 px-4 py-3 rounded-2xl border transition-all duration-300 cursor-pointer
                        ${isRoot ? 'bg-emerald-500/10 border-emerald-500/40 shadow-lg shadow-emerald-500/10' : 'bg-slate-900 border-white/5 hover:border-white/20'}
                        min-w-[140px] flex flex-col items-center group
                    `}
                >
                    {node.isActive && (
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#070b14] shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                    )}
                    
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${isRoot ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-slate-400 group-hover:bg-white/10 group-hover:text-white transition-all'}`}>
                        <User className="w-5 h-5" />
                    </div>
                    
                    <p className="text-[10px] font-black text-white uppercase tracking-tight text-center truncate w-full">{node.name}</p>
                    <p className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">#{node.userId}</p>
                    
                    {hasChildren && (
                        <div className={`mt-2 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                            <ChevronDown className="w-3 h-3 text-slate-600" />
                        </div>
                    )}
                </div>

                {/* Children Section */}
                {isExpanded && hasChildren && (
                    <div className="relative pt-8">
                        {/* Horizontal Connection Line */}
                        {node.children.length > 1 && (
                            <div className="absolute top-0 left-[15%] right-[15%] h-px bg-white/10" />
                        )}
                        
                        <div className="flex gap-6 items-start">
                            {node.children.map((child, idx) => (
                                <div key={child.referralCode || idx} className="relative">
                                    {/* Vertical Line to Child */}
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-px h-8 bg-white/10" />
                                    <TreeNode 
                                        node={child} 
                                        isLast={idx === node.children.length - 1} 
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#070b14]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin"></div>
                    <p className="text-emerald-400 font-bold uppercase tracking-[0.2em] text-xs">Synchronizing Network Topology...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 bg-[#070b14] min-h-screen text-slate-300 font-sans selection:bg-emerald-500/30 pb-20">
            {/* --- Stats Header --- */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
                {[
                    { label: 'Total Referrals', val: data.stats.totalReferrals, sub: 'All Time', icon: Users, color: 'emerald' },
                    { label: 'Active Referrals', val: data.stats.activeReferrals, sub: 'Active', icon: User, color: 'blue' },
                    { label: 'Total Team', val: data.stats.totalTeam, sub: 'All Time', icon: Network, color: 'purple' },
                    { label: 'Total Levels', val: data.stats.totalLevels, sub: 'Max Depth', icon: LayoutGrid, color: 'amber' },
                    { label: 'Team Earnings', val: `${data.stats.teamEarnings.toLocaleString()}`, usd: `≈ $${(data.stats.teamEarnings * 0.1).toFixed(2)} USD`, sub: 'Coins', icon: Gem, color: 'emerald' }
                ].map((stat, i) => (
                    <div key={i} className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/5 p-5 rounded-2xl relative overflow-hidden group hover:border-white/10 transition-all">
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-500/10 blur-3xl rounded-full -mr-12 -mt-12 group-hover:bg-${stat.color}-500/20 transition-all`} />
                        <div className="flex items-center gap-4 mb-3">
                            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-500/10 border border-${stat.color}-500/20 flex items-center justify-center shadow-lg shadow-${stat.color}-500/5`}>
                                <stat.icon className={`w-5 h-5 text-${stat.color}-400`} />
                            </div>
                            <div>
                                <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">{stat.label}</p>
                                <h3 className="text-2xl font-black text-white tracking-tight">{stat.val}</h3>
                            </div>
                        </div>
                        <div className="flex items-center justify-between mt-auto">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{stat.sub}</p>
                            {stat.usd && <p className="text-[10px] text-emerald-400 font-mono font-bold">{stat.usd}</p>}
                        </div>
                    </div>
                ))}
            </div>

            {/* --- ROW 2: Full Width Connectivity Map --- */}
            <div className="mb-8">
                <div className="bg-[#0f172a]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 relative overflow-hidden flex flex-col h-[650px]">
                    <div className="absolute inset-0 bg-grid-white/[0.02] [mask-image:radial-gradient(white,transparent_85%)]" />
                    
                    <div className="relative z-10 flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <GitMerge className="w-5 h-5 text-purple-400" />
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Team Connectivity Tree (Multi-Generation)</h2>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-black/40 border border-white/5 rounded-full text-[8px] font-bold text-slate-500 uppercase">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Active Member
                            </div>
                        </div>
                    </div>

                    <div className="relative flex-1 overflow-auto custom-scrollbar-horizontal flex justify-center pt-8 bg-black/20 rounded-2xl border border-white/5">
                        <div className="inline-block min-w-full text-center p-4">
                            {treeData ? (
                                <TreeNode node={treeData} isRoot={true} />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full gap-4 text-slate-600">
                                    <Network className="w-12 h-12 opacity-20" />
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em]">Synchronization Required...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- ROW 3: Level Summary & Referral Portal --- */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Level Summary Grid (Vertical Cards) */}
                <div className="lg:col-span-8 bg-[#0f172a]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <Target className="w-6 h-6 text-emerald-400" />
                            <h2 className="text-xl font-bold text-white uppercase tracking-tight">Generational Summary</h2>
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full border border-white/10">6 Level Depth</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        {[...Array(6)].map((_, i) => {
                            const lStat = data.levelStats.find(ls => ls.level === i + 1) || { total: 0, active: 0, earnings: 0 };
                            return (
                                <div key={i} className="bg-black/40 border border-white/5 rounded-2xl p-5 flex flex-col items-center text-center group hover:border-emerald-500/30 transition-all hover:bg-emerald-500/[0.02]">
                                    {/* R1: Level Badge */}
                                    <div className={`mb-5 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-gradient-to-br ${levelColors[i]} text-white shadow-lg shadow-black/20 group-hover:scale-105 transition-transform`}>
                                        Level {i+1}
                                    </div>

                                    {/* R2: Members */}
                                    <div className="mb-4">
                                        <div className="flex items-center justify-center gap-1.5 text-slate-500 mb-0.5">
                                            <Users className="w-3 h-3" />
                                            <span className="text-[8px] font-black uppercase tracking-widest">Members</span>
                                        </div>
                                        <h4 className="text-xl font-black text-white">{lStat.total}</h4>
                                    </div>

                                    {/* R3: Active */}
                                    <div className="mb-4">
                                        <div className="flex items-center justify-center gap-1.5 text-slate-500 mb-0.5">
                                            <Zap className="w-3 h-3 text-amber-500" />
                                            <span className="text-[8px] font-black uppercase tracking-widest">Active</span>
                                        </div>
                                        <h4 className="text-lg font-black text-emerald-400">{lStat.active}</h4>
                                    </div>

                                    {/* R4: Earnings */}
                                    <div className="pt-4 border-t border-white/5 w-full">
                                        <div className="flex items-center justify-center gap-1.5 text-slate-600 mb-0.5">
                                            <Trophy className="w-3 h-3" />
                                            <span className="text-[8px] font-black uppercase tracking-widest">Income</span>
                                        </div>
                                        <h4 className="text-sm font-black text-emerald-500 font-mono tracking-tighter">
                                            {lStat.earnings > 0 ? lStat.earnings.toLocaleString() : '0'} CC
                                        </h4>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Referral Portal */}
                <div className="lg:col-span-4 bg-[#0f172a]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute -bottom-6 -right-6 p-4 opacity-5 group-hover:opacity-10 transition-all transform group-hover:scale-110">
                        <Share2 className="w-32 h-32 text-blue-400 rotate-12" />
                    </div>
                    
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                            <Share2 className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white uppercase tracking-tight leading-none mb-1">Referral Portal</h2>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Invite & Build Network</p>
                        </div>
                    </div>
                    
                    <div className="space-y-6 relative z-10">
                        <div className="relative">
                            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3 flex justify-between">
                                Your Unique Code
                                {copySuccess === 'code' && <span className="text-emerald-400 animate-pulse">Copied!</span>}
                            </p>
                            <div className="relative group/input">
                                <input 
                                    readOnly 
                                    value={data.userCode || '...'} 
                                    className="w-full bg-black/60 border border-white/10 rounded-2xl px-5 py-4 text-emerald-400 font-mono font-black tracking-[0.3em] text-xl outline-none focus:border-emerald-500/50 transition-all" 
                                />
                                <button 
                                    onClick={() => copyToClipboard(data.userCode || '', 'code')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-all border border-emerald-500/20"
                                >
                                    <Copy className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        <div className="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                                <Award className="w-5 h-5 text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-[11px] font-black text-white uppercase tracking-wider mb-1">Generational Bonus</p>
                                <p className="text-[10px] text-slate-500 leading-relaxed font-bold uppercase tracking-tight">
                                    Expand your multi-tier network across 6 levels to maximize passive CC generation.
                                </p>
                            </div>
                        </div>

                        <button 
                            onClick={() => copyToClipboard(referralLink, 'link')}
                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl transition-all flex items-center justify-center gap-3 group/btn"
                        >
                            <Link2 className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />
                            {copySuccess === 'link' ? 'Link Copied!' : 'Copy Invite Link'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TeamNetwork;
