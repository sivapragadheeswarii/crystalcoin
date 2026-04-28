import React, { useState, useEffect } from 'react';
import { Gift, Plus, Edit2, Trash2, Check, X, Loader2, AlertCircle, TrendingUp, Coins, Settings, Shield, Zap } from 'lucide-react';
import api from '../../utils/api';

const AdminBonusManagement = () => {
    const [rules, setRules] = useState([]);
    const [systemSettings, setSystemSettings] = useState({
        highTierBonusThreshold: 500,
        highTierBonusPercentage: 30
    });
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [updatingSystem, setUpdatingSystem] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newRule, setNewRule] = useState({ threshold: '', bonusAmount: '' });
    const [editingRule, setEditingRule] = useState(null);
    const [editForm, setEditForm] = useState({ threshold: '', bonusAmount: '' });
    const [deletingRule, setDeletingRule] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    const fetchRules = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/bonus/rules');
            setRules(data);
        } catch (error) {
            setMessage({ text: 'Error fetching bonus rules', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fetchSystemSettings = async () => {
        try {
            const { data } = await api.get('/admin/settings');
            if (data.system) {
                setSystemSettings({
                    highTierBonusThreshold: data.system.highTierBonusThreshold || 500,
                    highTierBonusPercentage: data.system.highTierBonusPercentage || 30
                });
            }
        } catch (error) {
            console.error('Error fetching system settings:', error);
        }
    };

    useEffect(() => {
        fetchRules();
        fetchSystemSettings();
    }, []);

    const handleUpdateSystemSettings = async (e) => {
        e.preventDefault();
        setUpdatingSystem(true);
        try {
            await api.put('/admin/settings', systemSettings);
            setMessage({ text: 'Global bonus parameters synchronized successfully', type: 'success' });
        } catch (error) {
            setMessage({ text: 'Error updating global parameters', type: 'error' });
        } finally {
            setUpdatingSystem(false);
        }
    };

    const handleAddRule = async (e) => {
        e.preventDefault();
        if (!newRule.threshold || !newRule.bonusAmount) return;
        setActionLoading(true);
        try {
            await api.post('/bonus/rules', { 
                threshold: Number(newRule.threshold), 
                bonusAmount: Number(newRule.bonusAmount) 
            });
            setMessage({ text: 'Bonus rule created successfully', type: 'success' });
            setNewRule({ threshold: '', bonusAmount: '' });
            setShowAddModal(false);
            fetchRules();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error creating rule', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdateRule = async (e) => {
        e.preventDefault();
        if (!editForm.threshold || !editForm.bonusAmount) return;
        setActionLoading(true);
        try {
            await api.put(`/bonus/rules/${editingRule._id}`, { 
                threshold: Number(editForm.threshold), 
                bonusAmount: Number(editForm.bonusAmount) 
            });
            setMessage({ text: 'Bonus rule updated successfully', type: 'success' });
            setEditingRule(null);
            fetchRules();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error updating rule', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteRule = async () => {
        if (!deletingRule) return;
        setActionLoading(true);
        try {
            await api.delete(`/bonus/rules/${deletingRule._id}`);
            setMessage({ text: 'Bonus rule removed successfully', type: 'success' });
            setDeletingRule(null);
            fetchRules();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error deleting rule', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const toggleStatus = async (rule) => {
        setActionLoading(true);
        try {
            await api.put(`/bonus/rules/${rule._id}`, { active: !rule.active });
            fetchRules();
        } catch (error) {
            setMessage({ text: 'Error updating status', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="animate-fade-in-up space-y-8">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2 flex items-center gap-3">
                            <Gift className="w-8 h-8 text-brand-primary" />
                            Reward Architecture
                        </h2>
                        <p className="text-brand-subtext font-bold uppercase tracking-widest text-[10px]">Define multi-tier welcome sequences and liquidity bonuses</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-brand-primary text-brand-background px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,229,168,0.2)]"
                    >
                        <Plus className="w-4 h-4" /> Initialize Rule
                    </button>
                </header>

                {/* Global Bonus Configuration */}
                <section className="bg-brand-card border border-brand-border rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Settings className="w-32 h-32 text-brand-primary" />
                    </div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20">
                                <Shield className="w-5 h-5 text-brand-primary" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-white uppercase tracking-widest">Global Reward Directives</h3>
                                <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-[0.2em]">High-tier performance parameters</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateSystemSettings} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-[9px] text-brand-subtext font-black uppercase tracking-widest ml-1">Activation Threshold (USDT)</label>
                                <div className="relative">
                                    <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtext/60" />
                                    <input 
                                        type="number"
                                        value={systemSettings.highTierBonusThreshold}
                                        onChange={(e) => setSystemSettings({...systemSettings, highTierBonusThreshold: e.target.value})}
                                        className="w-full bg-brand-background/40 border border-brand-border rounded-2xl pl-12 pr-4 py-4 text-white font-black text-xs focus:border-brand-primary/30 outline-none transition-all"
                                        placeholder="500"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[9px] text-brand-subtext font-black uppercase tracking-widest ml-1">Bonus Percentage (%)</label>
                                <div className="relative">
                                    <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-subtext/60" />
                                    <input 
                                        type="number"
                                        value={systemSettings.highTierBonusPercentage}
                                        onChange={(e) => setSystemSettings({...systemSettings, highTierBonusPercentage: e.target.value})}
                                        className="w-full bg-brand-background/40 border border-brand-border rounded-2xl pl-12 pr-4 py-4 text-white font-black text-xs focus:border-brand-primary/30 outline-none transition-all"
                                        placeholder="30"
                                    />
                                </div>
                            </div>
                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    disabled={updatingSystem}
                                    className="w-full bg-brand-card hover:bg-brand-primary text-brand-primary hover:text-brand-background border border-brand-border hover:border-brand-primary py-4 rounded-2xl font-black text-[9px] uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3"
                                >
                                    {updatingSystem ? <Loader2 className="w-4 h-4 animate-spin text-brand-background" /> : <Check className="w-4 h-4" />}
                                    {updatingSystem ? 'Syncing...' : 'Update Directives'}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>

                {message.text && (
                    <div className={`p-4 rounded-2xl flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                        {message.type === 'success' ? <Check className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        <span className="text-xs font-bold uppercase tracking-widest">{message.text}</span>
                        <button onClick={() => setMessage({ text: '', type: '' })} className="ml-auto opacity-50 hover:opacity-100">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <div className="bg-brand-card border border-brand-border rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto text-slate-200">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-brand-border bg-white/[0.02]">
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[40%]">Investment Threshold</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[25%]">Bonus Coins</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[15%] text-center">Protocol Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[20%] text-right">Modulate</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-brand-primary animate-spin mx-auto mb-2" />
                                            <p className="text-brand-subtext text-[10px] font-black uppercase tracking-widest">Synchronizing Reward Clusters...</p>
                                        </td>
                                    </tr>
                                ) : rules.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">No reward rules detected in the architecture</p>
                                        </td>
                                    </tr>
                                ) : (
                                    rules.map((rule) => (
                                        <tr key={rule._id} className="hover:bg-brand-primary/5 transition-colors group">
                                            <td className="px-10 py-8">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary border border-brand-primary/20">
                                                        <TrendingUp className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <div className="flex items-baseline gap-1.5">
                                                            <span className="text-white font-black text-2xl tracking-tighter">{rule.threshold.toLocaleString()}</span>
                                                            <span className="text-[10px] text-brand-primary font-black uppercase tracking-widest">USDT+</span>
                                                        </div>
                                                        <p className="text-[8px] text-brand-subtext/60 font-bold uppercase tracking-widest mt-1">Activation Threshold</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className="flex items-center gap-3 text-brand-primary">
                                                    <Coins className="w-4 h-4" />
                                                    <span className="text-white font-black text-xl">{rule.bonusAmount.toLocaleString()}</span>
                                                    <span className="text-[9px] font-black uppercase tracking-widest">CC Bonus</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-8 text-center">
                                                <button
                                                    onClick={() => toggleStatus(rule)}
                                                    disabled={actionLoading}
                                                    className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${rule.active ? 'bg-brand-primary/10 border-brand-primary/20 text-brand-primary' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}
                                                >
                                                    {rule.active ? 'Operational' : 'Halted'}
                                                </button>
                                            </td>
                                            <td className="px-10 py-8 text-right">
                                                <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => {
                                                            setEditingRule(rule);
                                                            setEditForm({ threshold: rule.threshold, bonusAmount: rule.bonusAmount });
                                                        }}
                                                        className="p-3 rounded-xl bg-white/5 hover:bg-brand-primary hover:text-black text-slate-300 transition-all border border-white/5"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingRule(rule)}
                                                        className="p-3 rounded-xl bg-red-500/5 hover:bg-red-600 hover:text-white text-red-400 transition-all border border-red-500/10"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-brand-background border-brand-border animate-fade-in-up">
                        <header className="mb-8">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2 flex items-center gap-3">
                                <Plus className="w-6 h-6 text-brand-primary" />
                                New Reward Node
                            </h3>
                            <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-widest">Construct a high-liquidity incentive tier</p>
                        </header>
                        <form onSubmit={handleAddRule} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2 block">Threshold Magnitude (USDT)</label>
                                    <input
                                        type="number"
                                        value={newRule.threshold}
                                        onChange={(e) => setNewRule({ ...newRule, threshold: e.target.value })}
                                        placeholder="e.g. 500"
                                        className="w-full bg-brand-card/40 border border-brand-border rounded-2xl px-6 py-4 text-white font-black focus:border-brand-primary/50 outline-none transition-all placeholder:text-slate-800"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2 block">Bonus Payload (CC)</label>
                                    <input
                                        type="number"
                                        value={newRule.bonusAmount}
                                        onChange={(e) => setNewRule({ ...newRule, bonusAmount: e.target.value })}
                                        placeholder="e.g. 600"
                                        className="w-full bg-brand-card/40 border border-brand-border rounded-2xl px-6 py-4 text-white font-black focus:border-brand-primary/50 outline-none transition-all placeholder:text-slate-800"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-4 bg-brand-card text-brand-subtext rounded-2xl font-black text-[10px] uppercase tracking-widest border border-brand-border hover:text-white"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-brand-primary text-brand-background rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(0,229,168,0.2)]"
                                >
                                    {actionLoading ? 'Initializing...' : 'Confirm Node'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {editingRule && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditingRule(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-brand-background border-brand-border animate-fade-in-up">
                        <header className="mb-8">
                            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2 flex items-center gap-3">
                                <Edit2 className="w-6 h-6 text-brand-primary" />
                                Modulate Tier
                            </h3>
                            <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-widest">Adjust reward magnitude for current cluster</p>
                        </header>
                        <form onSubmit={handleUpdateRule} className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2 block">Threshold Magnitude (USDT)</label>
                                    <input
                                        type="number"
                                        value={editForm.threshold}
                                        onChange={(e) => setEditForm({ ...editForm, threshold: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Bonus Payload (CC)</label>
                                    <input
                                        type="number"
                                        value={editForm.bonusAmount}
                                        onChange={(e) => setEditForm({ ...editForm, bonusAmount: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingRule(null)}
                                    className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-[#A855F7] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                                >
                                    {actionLoading ? 'Updating...' : 'Update Node'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {deletingRule && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeletingRule(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-[#121212] border-red-500/20 animate-fade-in-up">
                        <h3 className="text-xl font-black text-red-500 uppercase tracking-tight mb-4 flex items-center gap-3">
                            <Trash2 className="w-6 h-6" />
                            Decommission Node?
                        </h3>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-8 leading-relaxed">
                            Terminate current reward protocol for threshold <span className="text-white font-black">{deletingRule.threshold.toLocaleString()} USDT</span>?
                        </p>
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setDeletingRule(null)}
                                className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                            >
                                Abort
                            </button>
                            <button
                                onClick={handleDeleteRule}
                                disabled={actionLoading}
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-[0_0_20px_rgba(220,38,38,0.2)]"
                            >
                                {actionLoading ? 'Terminating...' : 'Confirm Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminBonusManagement;
