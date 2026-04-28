import React, { useState } from 'react';
import { Shield, UserPlus, UserMinus, Search, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import api from '../../utils/api';

const AdminManagement = ({ admins, allUsers, refreshData }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [promoteEmail, setPromoteEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });

    const handlePromote = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMsg({ text: '', type: '' });
        try {
            const { data } = await api.post('/super/promote', { email: promoteEmail });
            setMsg({ text: data.message, type: 'success' });
            setPromoteEmail('');
            refreshData();
        } catch (error) {
            setMsg({ text: error.response?.data?.message || 'Error promoting user', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleDemote = async (email) => {
        if (!window.confirm(`Are you sure you want to remove Admin privileges for ${email}?`)) return;
        setLoading(true);
        try {
            const { data } = await api.post('/super/demote', { email });
            setMsg({ text: data.message, type: 'success' });
            refreshData();
        } catch (error) {
            setMsg({ text: error.response?.data?.message || 'Error demoting admin', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const filteredAdmins = admins.filter(admin => 
        admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admin.userId.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in-up space-y-10 max-w-6xl mx-auto pb-20">
            {/* Header Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="pro-card p-8 border-l-4 border-l-brand-primary">
                    <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest mb-1">Total Admin Crew</p>
                    <h4 className="text-4xl font-black text-white">{admins.length}</h4>
                    <p className="text-[9px] text-brand-primary font-bold uppercase mt-2 tracking-widest">Active System Operators</p>
                </div>
            </div>

            {/* Promote Logic */}
            <div className="pro-card p-10 relative overflow-hidden group border-t-4 border-t-brand-primary/50">
                <div className="relative z-10">
                    <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3 mb-6">
                        <UserPlus className="w-6 h-6 text-brand-primary" />
                        Authorize New Admin
                    </h3>
                    
                    {msg.text && (
                        <div className={`p-4 rounded-xl mb-6 text-xs font-bold uppercase tracking-widest border ${
                            msg.type === 'success' ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary' : 'bg-red-500/10 border-red-500/30 text-red-400'
                        }`}>
                            {msg.text}
                        </div>
                    )}

                    <form onSubmit={handlePromote} className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-subtext w-5 h-5 group-focus-within:text-brand-primary transition-colors" />
                            <input 
                                type="email"
                                placeholder="Enter user's email address"
                                className="pro-input pl-12"
                                value={promoteEmail}
                                onChange={(e) => setPromoteEmail(e.target.value)}
                                required
                            />
                        </div>
                        <button 
                            type="submit"
                            disabled={loading || !promoteEmail}
                            className="px-8 py-4 bg-brand-primary hover:bg-brand-primary/90 text-black font-black uppercase tracking-widest text-xs rounded-2xl transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-50"
                        >
                            {loading ? 'Authorizing...' : 'Grant Admin Rights'}
                        </button>
                    </form>
                </div>
            </div>

            {/* Admin Directory */}
            <div className="pro-card overflow-hidden">
                <div className="p-8 border-b border-brand-border flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h3 className="text-xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                            <Shield className="w-6 h-6 text-brand-primary" />
                            Executive Registry
                        </h3>
                        <p className="text-[9px] text-brand-subtext font-bold uppercase tracking-widest mt-1">Management of protocol level access</p>
                    </div>
                    <div className="relative w-full md:w-80">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 w-4 h-4" />
                        <input 
                            type="text"
                            placeholder="Search by name or email..."
                            className="w-full bg-white/[0.02] border border-brand-border rounded-xl pl-12 pr-4 py-3 text-sm font-medium focus:border-brand-primary transition-colors outline-none text-white"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/[0.01] text-[10px] text-gray-500 uppercase font-black tracking-[0.2em] border-b border-white/5">
                                <th className="px-8 py-5">Operator Info</th>
                                <th className="px-8 py-5">Clearance</th>
                                <th className="px-8 py-5">Status</th>
                                <th className="px-8 py-5 text-right">Operations</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredAdmins.map((admin) => (
                                <tr key={admin._id} className="hover:bg-white/[0.02] transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center text-white font-black text-sm uppercase">
                                                {admin.name.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-white font-black text-sm tracking-wide">{admin.name}</p>
                                                <p className="text-[10px] text-gray-500 font-bold tracking-tight uppercase">{admin.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border ${
                                            admin.role === 'superadmin' ? 'bg-brand-secondary/10 text-brand-secondary border-brand-secondary/20' : 'bg-brand-primary/10 text-brand-primary border-brand-primary/20'
                                        }`}>
                                            {admin.role}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse shadow-[0_0_8px_rgba(var(--brand-primary-rgb),0.5)]"></div>
                                            <span className="text-[10px] text-gray-400 font-black uppercase">Active</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        {admin.role !== 'superadmin' && (
                                            <button 
                                                onClick={() => handleDemote(admin.email)}
                                                className="p-3 bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                                                title="Revoke Admin Clearance"
                                            >
                                                <UserMinus className="w-5 h-5" />
                                            </button>
                                        )}
                                        {admin.role === 'superadmin' && (
                                            <div className="flex justify-end pr-4">
                                                <ShieldCheck className="w-6 h-6 text-purple-500/50" />
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminManagement;
