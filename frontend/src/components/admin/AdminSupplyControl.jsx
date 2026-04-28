import React, { useState } from 'react';
import { Database, PlusCircle, RefreshCw, AlertTriangle, TrendingUp, Info } from 'lucide-react';
import api from '../../utils/api';
import AnimatedNumber from '../shared/AnimatedNumber';

const AdminSupplyControl = ({ globalSupply, totalSupply, fetchGlobalSupply }) => {
    const [targetSupply, setTargetSupply] = useState(globalSupply || 0);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const distributed = (totalSupply - globalSupply) > 0 ? (totalSupply - globalSupply) : 0;

    // Sync state when props change
    React.useEffect(() => {
        setTargetSupply(globalSupply);
    }, [globalSupply]);

    const handleUpdateSupply = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            // Simplify: We set the new available reserve, 
            // and we set the total supply to (newReserve + alreadyDistributed) 
            // so the progress bar represents the "Total lifecycle" accurately.
            const newReserve = Number(targetSupply);
            const newTotal = newReserve + distributed;

            const { data } = await api.put('/admin/system/supply', {
                totalSupply: newTotal,
                totalCoins: newReserve
            });
            setMessage({ text: 'Supply level updated successfully', type: 'success' });
            fetchGlobalSupply();
        } catch (error) {
            setMessage({ text: error.response?.data?.message || 'Update failed', type: 'error' });
        } finally {
            setLoading(false);
            setTimeout(() => setMessage({ text: '', type: '' }), 3000);
        }
    };

    return (
        <div className="animate-fade-in-up space-y-8 max-w-4xl mx-auto">
            <header className="text-center mb-12">
                <h2 className="text-4xl font-black text-white uppercase tracking-tighter">Supply Management</h2>
                <p className="text-gray-500 mt-2 uppercase text-[10px] font-bold tracking-[0.3em]">Configure global coin availability for the network</p>
            </header>

            <div className="grid grid-cols-1 gap-8">
                {/* Simplified Status Card */}
                <div className="pro-card p-10 bg-brand-card border-brand-border relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary/5 blur-[100px] rounded-full -translate-y-32 translate-x-32"></div>

                    <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
                        <div className="text-center md:text-left">
                            <p className="text-[10px] text-brand-subtext uppercase font-bold tracking-widest mb-2">Available for Sale</p>
                            <p className="text-6xl font-black text-brand-primary tracking-tighter">
                                <AnimatedNumber value={globalSupply} />
                            </p>
                            <p className="text-[10px] text-brand-subtext/60 font-bold mt-2 uppercase">Coins currently in stock</p>
                        </div>

                        <div className="h-20 w-[1px] bg-white/5 hidden md:block"></div>

                        <div className="text-center md:text-right">
                            <p className="text-[10px] text-brand-subtext uppercase font-bold tracking-widest mb-2">Total Distributed</p>
                            <p className="text-4xl font-black text-white tracking-tighter">
                                <AnimatedNumber value={distributed} />
                            </p>
                            <p className="text-[10px] text-brand-secondary/50 font-bold mt-2 uppercase">Already Sold to Users</p>
                        </div>
                    </div>
                </div>

                {/* Simple Update Form */}
                <div className="pro-card p-10 border-brand-border bg-brand-background">
                    <form onSubmit={handleUpdateSupply} className="space-y-8">
                        <div>
                            <label className="block text-xs text-brand-subtext font-black uppercase tracking-[0.2em] mb-4 text-center">Set New Supply Level</label>
                            <div className="relative max-w-md mx-auto">
                                <Database className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-brand-primary" />
                                <input
                                    type="number"
                                    value={targetSupply}
                                    onChange={(e) => setTargetSupply(e.target.value)}
                                    className="w-full bg-brand-card/40 border-2 border-brand-border rounded-2xl py-6 pl-16 pr-8 text-3xl font-black text-white focus:outline-none focus:border-brand-primary/50 transition-all text-center tracking-tighter"
                                    placeholder="Enter coin amount..."
                                />
                            </div>
                            <p className="mt-6 text-[10px] text-brand-subtext text-center uppercase font-bold tracking-widest leading-relaxed">
                                This will update the "Available for Sale" coins. <br />
                                Users can only buy up to this amount.
                            </p>
                        </div>

                        {message.text && (
                            <div className={`p-4 rounded-xl text-xs font-bold uppercase tracking-widest text-center animate-pulse ${message.type === 'success' ? 'bg-brand-primary/10 text-brand-primary' : 'bg-red-500/10 text-red-500'
                                }`}>
                                {message.text}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full max-w-md mx-auto py-5 bg-brand-primary text-brand-background font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:scale-105 transition-all disabled:opacity-50 flex items-center justify-center gap-3 shadow-[0_10px_20px_-10px_rgba(0,229,168,0.3)]"
                        >
                            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : 'Update Network Supply'}
                        </button>
                    </form>
                </div>
            </div>

            <div className="text-center py-6">
                <p className="text-gray-600 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                    <Info className="w-4 h-4" />
                    System automatically blocks sales when available coins reach zero.
                </p>
            </div>
        </div>
    );
};
export default AdminSupplyControl;
