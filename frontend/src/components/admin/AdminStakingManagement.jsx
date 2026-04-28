import React, { useState, useEffect } from 'react';
import { ShieldCheck, Plus, Edit2, Trash2, Check, X, Loader2, AlertCircle, Clock, Percent, Power, AlertTriangle } from 'lucide-react';
import api from '../../utils/api';

const AdminStakingManagement = () => {
    const [plans, setPlans] = useState([]);
    const [systemSettings, setSystemSettings] = useState(null);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newPlan, setNewPlan] = useState({ duration: '', roi: '' });
    const [editingPlan, setEditingPlan] = useState(null);
    const [editForm, setEditForm] = useState({ duration: '', roi: '' });
    const [deletingPlan, setDeletingPlan] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [plansRes, settingsRes] = await Promise.all([
                api.get('/staking-plans?admin=true'),
                api.get('/admin/settings')
            ]);
            setPlans(plansRes.data);
            setSystemSettings(settingsRes.data.system);
        } catch (error) {
            setMessage({ text: 'Error fetching staking data', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const toggleGlobalStaking = async () => {
        if (!systemSettings) return;
        setActionLoading(true);
        try {
            const newStatus = !systemSettings.stakingRewardsEnabled;
            await api.put('/admin/settings', { stakingRewardsEnabled: newStatus });
            setSystemSettings({ ...systemSettings, stakingRewardsEnabled: newStatus });
            setMessage({ 
                text: `Global staking protocol ${newStatus ? 'ENABLED' : 'HALTED'} successfully.`, 
                type: newStatus ? 'success' : 'alert' 
            });
        } catch (error) {
            setMessage({ text: 'Failed to update global protocol status', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleAddPlan = async (e) => {
        e.preventDefault();
        if (!newPlan.duration || !newPlan.roi) return;
        setActionLoading(true);
        try {
            await api.post('/staking-plans', { 
                duration: Number(newPlan.duration), 
                roi: Number(newPlan.roi) 
            });
            setMessage({ text: 'Staking plan added successfully', type: 'success' });
            setNewPlan({ duration: '', roi: '' });
            setShowAddModal(false);
            fetchData();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error adding plan', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdatePlan = async (e) => {
        e.preventDefault();
        if (!editForm.duration || !editForm.roi) return;
        setActionLoading(true);
        try {
            await api.put(`/staking-plans/${editingPlan._id}`, { 
                duration: Number(editForm.duration), 
                roi: Number(editForm.roi) 
            });
            setMessage({ text: 'Staking plan updated successfully', type: 'success' });
            setEditingPlan(null);
            fetchData();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error updating plan', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeletePlan = async () => {
        if (!deletingPlan) return;
        setActionLoading(true);
        try {
            await api.delete(`/staking-plans/${deletingPlan._id}`);
            setMessage({ text: 'Staking plan deleted successfully', type: 'success' });
            setDeletingPlan(null);
            fetchData();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error deleting plan', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const toggleStatus = async (plan) => {
        setActionLoading(true);
        try {
            await api.put(`/staking-plans/${plan._id}`, { active: !plan.active });
            fetchPlans();
        } catch (error) {
            setMessage({ text: 'Error updating status', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            {/* Main Content Area (Animated) */}
            <div className="animate-fade-in-up space-y-8">
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2 flex items-center gap-3">
                            <ShieldCheck className="w-8 h-8 text-[#A855F7]" />
                            Staking Yield Protocol
                        </h2>
                        <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Configure computational node ROI and lock-up parameters</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-[#A855F7] text-black px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_20px_rgba(168,85,247,0.2)]"
                    >
                        <Plus className="w-4 h-4" /> Initialize Tier
                    </button>
                </header>

                {/* GLOBAL KILL SWITCH */}
                <div className={`p-8 rounded-[2.5rem] border transition-all duration-500 ${systemSettings?.stakingRewardsEnabled ? 'bg-green-500/5 border-green-500/20' : 'bg-red-500/5 border-red-500/20'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                        <div className="flex items-center gap-6">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border transition-all ${systemSettings?.stakingRewardsEnabled ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                                <Power className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                                    Global Protocol Status
                                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${systemSettings?.stakingRewardsEnabled ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                                        {systemSettings?.stakingRewardsEnabled ? 'Operational' : 'Halted'}
                                    </span>
                                </h3>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-1">Master switch for all monthly staking automated distributions</p>
                            </div>
                        </div>
                        <button
                            onClick={toggleGlobalStaking}
                            disabled={actionLoading}
                            className={`px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center gap-3 ${
                                systemSettings?.stakingRewardsEnabled 
                                ? 'bg-white/5 text-red-500 border border-red-500/20 hover:bg-red-500 hover:text-white' 
                                : 'bg-green-600 text-white shadow-[0_0_20px_rgba(34,197,94,0.3)] hover:scale-105'
                            }`}
                        >
                            {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : systemSettings?.stakingRewardsEnabled ? <AlertTriangle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                            {systemSettings?.stakingRewardsEnabled ? 'Halt All Payouts' : 'Resume Protocol'}
                        </button>
                    </div>
                </div>

                {message.text && (
                    <div className={`p-4 rounded-2xl flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : message.type === 'alert' ? 'bg-[#A855F7]/10 border-[#A855F7]/20 text-[#A855F7]' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                        {message.type === 'success' ? <Check className="w-5 h-5" /> : message.type === 'alert' ? <AlertTriangle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        <span className="text-xs font-bold uppercase tracking-widest">{message.text}</span>
                        <button onClick={() => setMessage({ text: '', type: '' })} className="ml-auto opacity-50 hover:opacity-100">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                <div className="bg-[#121212] border border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
                    <div className="overflow-x-auto text-slate-200">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-white/5 bg-white/[0.02]">
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] w-[30%]">Duration</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] w-[25%]">Monthly ROI</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] w-[20%]">Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] w-[25%] text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-[#A855F7] animate-spin mx-auto mb-2" />
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Synchronizing Reward Tiers...</p>
                                        </td>
                                    </tr>
                                ) : plans.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">No staking tiers initialized</p>
                                        </td>
                                    </tr>
                                ) : (
                                    plans.map((plan) => (
                                        <tr key={plan._id} className="hover:bg-white/[0.01] transition-colors group">
                                            <td className="px-10 py-7">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-[#A855F7]/10 flex items-center justify-center text-[#A855F7] border border-[#A855F7]/20">
                                                        <Clock className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-black text-xl leading-none">{plan.duration} Year{plan.duration > 1 ? 's' : ''}</p>
                                                        <p className="text-[8px] text-slate-600 font-black uppercase tracking-widest mt-1">Commitment Period</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-7">
                                                <div className="flex items-center gap-3">
                                                    <Percent className="w-4 h-4 text-green-500/50" />
                                                    <span className="text-white font-black text-lg">{plan.roi}%</span>
                                                </div>
                                            </td>
                                            <td className="px-10 py-7">
                                                <button
                                                    onClick={() => toggleStatus(plan)}
                                                    disabled={actionLoading}
                                                    className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${plan.active ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'}`}
                                                >
                                                    {plan.active ? 'Operational' : 'Disabled'}
                                                </button>
                                            </td>
                                            <td className="px-10 py-7 text-right">
                                                <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => {
                                                            setEditingPlan(plan);
                                                            setEditForm({ duration: plan.duration, roi: plan.roi });
                                                        }}
                                                        className="p-3 rounded-xl bg-white/5 hover:bg-[#A855F7] hover:text-black text-slate-300 transition-all border border-white/5"
                                                        title="Edit Staking Plan"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingPlan(plan)}
                                                        className="p-3 rounded-xl bg-red-500/5 hover:bg-red-600 hover:text-white text-red-400 transition-all border border-red-500/10"
                                                        title="Delete Staking Plan"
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
            
            {/* Add Staking Plan Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-[#121212] border-white/10 animate-fade-in-up">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-3">
                            <Plus className="w-6 h-6 text-[#A855F7]" />
                            Add Reward Tier
                        </h3>
                        <form onSubmit={handleAddPlan} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Duration (Years)</label>
                                    <input
                                        type="number"
                                        value={newPlan.duration}
                                        onChange={(e) => setNewPlan({ ...newPlan, duration: e.target.value })}
                                        placeholder="e.g. 5"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none transition-all"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Monthly ROI (%)</label>
                                    <input
                                        type="number"
                                        value={newPlan.roi}
                                        onChange={(e) => setNewPlan({ ...newPlan, roi: e.target.value })}
                                        placeholder="e.g. 10"
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-[#A855F7] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest"
                                >
                                    {actionLoading ? 'Initializing...' : 'Confirm Tier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Staking Plan Modal */}
            {editingPlan && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditingPlan(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-[#121212] border-white/10 animate-fade-in-up">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-3">
                            <Edit2 className="w-6 h-6 text-[#A855F7]" />
                            Modulate Tier
                        </h3>
                        <form onSubmit={handleUpdatePlan} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Duration (Years)</label>
                                    <input
                                        type="number"
                                        value={editForm.duration}
                                        onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2 block">Monthly ROI (%)</label>
                                    <input
                                        type="number"
                                        value={editForm.roi}
                                        onChange={(e) => setEditForm({ ...editForm, roi: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingPlan(null)}
                                    className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-[#A855F7] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest"
                                >
                                    {actionLoading ? 'Updating...' : 'Update Tier'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Staking Plan Modal */}
            {deletingPlan && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeletingPlan(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-[#121212] border-red-500/20 animate-fade-in-up">
                        <h3 className="text-xl font-black text-red-500 uppercase tracking-tight mb-4 flex items-center gap-3">
                            <Trash2 className="w-6 h-6" />
                            Decommission Tier?
                        </h3>
                        <p className="text-slate-400 text-xs font-medium mb-8 leading-relaxed">
                            Are you certain you want to remove the <span className="text-white font-black">{deletingPlan.duration} Year</span> reward node? 
                            This action will prevent new network participants from selecting this staking period.
                        </p>
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setDeletingPlan(null)}
                                className="flex-1 py-4 bg-white/5 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest"
                            >
                                Abort
                            </button>
                            <button
                                onClick={handleDeletePlan}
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

export default AdminStakingManagement;
