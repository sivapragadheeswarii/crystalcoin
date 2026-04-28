import React, { useState, useEffect } from 'react';
import { Layers, Plus, Edit2, Trash2, Check, X, Loader2, AlertCircle } from 'lucide-react';
import api from '../../utils/api';

const AdminPlanManagement = () => {
    const [plans, setPlans] = useState([]);
    const [loading, setLoading] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newPlanAmount, setNewPlanAmount] = useState('');
    const [editingPlan, setEditingPlan] = useState(null);
    const [editAmount, setEditAmount] = useState('');
    const [deletingPlan, setDeletingPlan] = useState(null);
    const [message, setMessage] = useState({ text: '', type: '' });

    const fetchPlans = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/plans?admin=true');
            setPlans(data);
        } catch (error) {
            setMessage({ text: 'Error fetching plans', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlans();
    }, []);

    const handleAddPlan = async (e) => {
        e.preventDefault();
        if (!newPlanAmount) return;
        setActionLoading(true);
        try {
            await api.post('/plans', { amount: Number(newPlanAmount) });
            setMessage({ text: 'Plan added successfully', type: 'success' });
            setNewPlanAmount('');
            setShowAddModal(false);
            fetchPlans();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error adding plan', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const handleUpdatePlan = async (e) => {
        e.preventDefault();
        if (!editAmount) return;
        setActionLoading(true);
        try {
            await api.put(`/plans/${editingPlan._id}`, { amount: Number(editAmount) });
            setMessage({ text: 'Plan updated successfully', type: 'success' });
            setEditingPlan(null);
            fetchPlans();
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
            await api.delete(`/plans/${deletingPlan._id}`);
            setMessage({ text: 'Plan deleted successfully', type: 'success' });
            setDeletingPlan(null);
            fetchPlans();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Error deleting plan', type: 'error' });
        } finally {
            setActionLoading(false);
        }
    };

    const toggleStatus = async (plan) => {
        setActionLoading(true);
        try {
            await api.put(`/plans/${plan._id}`, { active: !plan.active });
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
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-brand-border">
                    <div>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tight mb-2 flex items-center gap-3">
                            <Layers className="w-8 h-8 text-brand-primary" />
                            Plan Architecture
                        </h2>
                        <p className="text-brand-subtext font-bold uppercase tracking-widest text-[10px]">Define and modulate network investment tiers</p>
                    </div>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-2 bg-brand-primary text-brand-background px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_20px_rgba(0,229,168,0.2)]"
                    >
                        <Plus className="w-4 h-4" /> Add New Plan
                    </button>
                </header>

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
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[40%]">Tier Amount</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[20%]">Status</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[20%]">Created</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-brand-subtext uppercase tracking-[0.2em] w-[20%] text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-brand-border">
                                {loading ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <Loader2 className="w-8 h-8 text-brand-primary animate-spin mx-auto mb-2" />
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Synchronizing Ledger...</p>
                                        </td>
                                    </tr>
                                ) : plans.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="px-10 py-20 text-center">
                                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">No plans initialized</p>
                                        </td>
                                    </tr>
                                ) : (
                                    plans.map((plan) => (
                                        <tr key={plan._id} className="hover:bg-brand-primary/5 transition-colors group">
                                            <td className="px-10 py-7">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary border border-brand-primary/20">
                                                        <Layers className="w-5 h-5" />
                                                    </div>
                                                    <div>
                                                        <p className="text-white font-black text-xl leading-none">${plan.amount.toLocaleString()}</p>
                                                        <p className="text-[8px] text-brand-subtext/60 font-black uppercase tracking-widest mt-1">Network Node</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-10 py-7">
                                                <button
                                                    onClick={() => toggleStatus(plan)}
                                                    disabled={actionLoading}
                                                    className={`px-4 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${plan.active ? 'bg-green-500/10 border-green-500/20 text-green-400 hover:bg-green-500/20 shadow-[0_0_15px_rgba(34,197,94,0.1)]' : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'}`}
                                                >
                                                    {plan.active ? 'Operational' : 'Deactivated'}
                                                </button>
                                            </td>
                                            <td className="px-10 py-7">
                                                <span className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                                                    {new Date(plan.createdAt).toLocaleDateString()}
                                                </span>
                                            </td>
                                            <td className="px-10 py-7 text-right">
                                                <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => {
                                                            setEditingPlan(plan);
                                                            setEditAmount(plan.amount);
                                                        }}
                                                        className="p-3 rounded-xl bg-brand-background hover:bg-brand-primary hover:text-brand-background text-brand-subtext transition-all border border-brand-border hover:border-brand-primary"
                                                        title="Edit Plan"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setDeletingPlan(plan)}
                                                        className="p-3 rounded-xl bg-red-500/10 hover:bg-red-600 hover:text-white text-red-500 transition-all border border-red-500/20"
                                                        title="Delete Plan"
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

            {/* Modals Outside Animated Wrapper to Ensure Fixed Viewport Positioning */}
            
            {/* Add Plan Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-brand-background border-brand-border animate-fade-in-up">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-3">
                            <Plus className="w-6 h-6 text-brand-primary" />
                            Initialize New Tier
                        </h3>
                        <form onSubmit={handleAddPlan} className="space-y-6">
                            <div>
                                <label className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2 block">
                                    Tier Amount ($)
                                </label>
                                <input
                                    type="number"
                                    value={newPlanAmount}
                                    onChange={(e) => setNewPlanAmount(e.target.value)}
                                    placeholder="e.g. 1000"
                                    className="w-full bg-brand-card/40 border border-brand-border rounded-2xl px-6 py-4 text-white font-black focus:border-brand-primary/50 outline-none transition-all placeholder:text-slate-700"
                                    required
                                />
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-brand-primary text-brand-background rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all disabled:opacity-50"
                                >
                                    {actionLoading ? 'Initializing...' : 'Confirm Node'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Plan Modal */}
            {editingPlan && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setEditingPlan(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-brand-background border-brand-border animate-fade-in-up">
                        <h3 className="text-xl font-black text-white uppercase tracking-tight mb-6 flex items-center gap-3">
                            <Edit2 className="w-6 h-6 text-brand-primary" />
                            Modulate Tier
                        </h3>
                        <form onSubmit={handleUpdatePlan} className="space-y-6">
                            <div>
                                <label className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-2 block">
                                    New Tier Amount ($)
                                </label>
                                <input
                                    type="number"
                                    value={editAmount}
                                    onChange={(e) => setEditAmount(e.target.value)}
                                    placeholder="e.g. 1500"
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white font-black focus:border-[#A855F7]/50 outline-none transition-all"
                                    required
                                />
                            </div>
                            <div className="flex items-center gap-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingPlan(null)}
                                    className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={actionLoading}
                                    className="flex-1 py-4 bg-[#A855F7] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all disabled:opacity-50"
                                >
                                    {actionLoading ? 'Updating...' : 'Update Node'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deletingPlan && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setDeletingPlan(null)}></div>
                    <div className="pro-card relative z-[110] w-full max-w-md p-8 bg-[#121212] border-red-500/20 animate-fade-in-up shadow-[0_0_50px_rgba(220,38,38,0.1)]">
                        <h3 className="text-xl font-black text-red-500 uppercase tracking-tight mb-4 flex items-center gap-3">
                            <Trash2 className="w-6 h-6" />
                            Decommission Tier?
                        </h3>
                        <p className="text-slate-400 text-xs font-medium mb-8 leading-relaxed">
                            Are you certain you want to remove the <span className="text-white font-black">${deletingPlan.amount.toLocaleString()}</span> investment node? 
                            This action will prevent new network participants from selecting this tier.
                        </p>
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setDeletingPlan(null)}
                                className="flex-1 py-4 bg-white/5 hover:bg-white/10 text-slate-400 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all"
                            >
                                Abort
                            </button>
                            <button
                                onClick={handleDeletePlan}
                                disabled={actionLoading}
                                className="flex-1 py-4 bg-red-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(220,38,38,0.2)]"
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

export default AdminPlanManagement;
