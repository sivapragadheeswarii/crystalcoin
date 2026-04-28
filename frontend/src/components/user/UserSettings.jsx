import React, { useState, useEffect } from 'react';
import { 
    User, Mail, Phone, Lock, Eye, EyeOff, ShieldCheck, Key, Save, Loader2, 
    UserCircle, Share2, Calendar, MapPin, Globe, Camera, Pencil, CheckCircle2,
    BellRing, AlertCircle
} from 'lucide-react';
import api from '../../utils/api';

const InfoRow = ({ icon: Icon, label, value }) => (
    <div className="flex items-start gap-4 py-3">
        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 text-slate-400" />
        </div>
        <div className="flex flex-col">
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{label}</span>
            <span className="text-sm text-slate-200 font-medium break-all">{value || 'Not Set'}</span>
        </div>
    </div>
);

const SettingsInput = ({ label, icon: Icon, name, type, value, onChange, placeholder, required }) => (
    <div className="space-y-2">
        <label className="text-[11px] text-slate-400 font-semibold ml-1">{label}</label>
        <div className="relative group">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors">
                <Icon className="w-4 h-4" />
            </div>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                className="w-full bg-[#121826]/40 border border-white/5 rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500/30 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-slate-700 shadow-inner"
            />
        </div>
    </div>
);

const SecurityRow = ({ icon: Icon, label, value, subActionLabel, onClick }) => (
    <div className="flex items-center justify-between p-4 bg-[#121826]/30 border border-white/5 rounded-xl hover:bg-[#121826]/50 transition-colors group">
        <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Icon className="w-5 h-5" />
            </div>
            <div>
                <h4 className="text-xs font-bold text-white tracking-wide">{label}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">{value}</p>
            </div>
        </div>
        <button 
            type="button" 
            onClick={onClick}
            className="px-4 py-1.5 border border-white/10 rounded-lg text-[10px] font-bold text-slate-300 hover:bg-white/5 hover:text-white hover:border-white/20 transition-all"
        >
            {subActionLabel}
        </button>
    </div>
);

const UserSettings = ({ userInfo, fetchProfile }) => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });
    const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });

    const [formData, setFormData] = useState({
        name: userInfo?.name || '',
        email: userInfo?.email || '',
        phone: userInfo?.phone || '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    useEffect(() => {
        if (userInfo) {
            setFormData(prev => ({
                ...prev,
                name: userInfo.name || '',
                email: userInfo.email || '',
                phone: userInfo.phone || '',
            }));
        }
    }, [userInfo]);

    // Auto-clear status message after 5 seconds
    useEffect(() => {
        if (message.text) {
            const timer = setTimeout(() => {
                setMessage({ text: '', type: '' });
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleUpdateProfile = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
            setMessage({ text: 'New passwords do not match', type: 'error' });
            setLoading(false);
            return;
        }

        try {
            const updateData = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
            };

            if (formData.newPassword) {
                updateData.currentPassword = formData.currentPassword;
                updateData.newPassword = formData.newPassword;
            }

            const { data } = await api.put('/auth/update-profile', updateData);
            
            setMessage({ text: data.message, type: 'success' });
            fetchProfile(); // Sync global state
            
            // Clear passwords
            setFormData(prev => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
        } catch (error) {
            setMessage({ 
                text: error.response?.data?.message || 'Error updating profile', 
                type: 'error' 
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
                {/* LEFT SIDEBAR - PROFILE CARD */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden shadow-2xl">
                        {/* Subtle background glow */}
                        <div className="absolute -top-24 -left-24 w-48 h-48 bg-purple-600/10 blur-[80px] rounded-full"></div>
                        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-blue-600/10 blur-[80px] rounded-full"></div>

                        <div className="relative flex flex-col items-center">
                            <div className="relative mb-6">
                                <div className="w-32 h-32 rounded-full border-4 border-white/10 p-1 shadow-2xl">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-slate-800">
                                        <img 
                                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${userInfo?.name || 'User'}&backgroundColor=0b1018&fontSize=35`} 
                                            alt="Profile"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                </div>
                                <button className="absolute bottom-1 right-1 w-9 h-9 rounded-full bg-[#7c3aed] border-4 border-[#0b1018] flex items-center justify-center text-white shadow-lg hover:scale-110 active:scale-95 transition-all">
                                    <Camera className="w-4 h-4" />
                                </button>
                            </div>

                            <h2 className="text-xl font-bold text-white mb-2">{userInfo?.name || 'User Name'}</h2>
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-8">
                                <CheckCircle2 className="w-3 h-3" />
                                Active Member
                            </div>

                            <div className="w-full space-y-2 border-t border-white/5 pt-6">
                                <InfoRow icon={Key} label="User ID" value={userInfo?.userId} />
                                <InfoRow icon={Mail} label="Email" value={userInfo?.email} />
                                <InfoRow icon={Phone} label="Phone" value={userInfo?.phone} />
                                <InfoRow icon={Calendar} label="Joined On" value={userInfo?.createdAt ? new Date(userInfo.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '---'} />
                                <InfoRow icon={Share2} label="Sponsor ID" value={userInfo?.referredBy || 'Direct'} />
                            </div>

                            <button 
                                onClick={() => document.getElementById('personal-info-form')?.scrollIntoView({ behavior: 'smooth' })}
                                className="mt-8 w-full py-3.5 border border-white/10 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-slate-300 hover:bg-white/5 hover:text-white hover:border-purple-500/30 transition-all group"
                            >
                                <Pencil className="w-3.5 h-3.5 group-hover:text-purple-400" />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT CONTENT - SETTINGS FORMS */}
                <div className="lg:col-span-8 space-y-8">
                    
                    {/* PERSONAL INFORMATION CARD */}
                    <div id="personal-info-form" className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 shadow-2xl relative">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-base font-bold text-white flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-emerald-500 rounded-full"></span>
                                Personal Information
                            </h3>
                        </div>

                        <form onSubmit={handleUpdateProfile} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <SettingsInput 
                                    label="Full Name" 
                                    icon={User} 
                                    name="name" 
                                    type="text" 
                                    value={formData.name} 
                                    onChange={handleChange}
                                    placeholder="Enter your full name" 
                                    required 
                                />
                                <SettingsInput 
                                    label="Email Address" 
                                    icon={Mail} 
                                    name="email" 
                                    type="email" 
                                    value={formData.email} 
                                    onChange={handleChange}
                                    placeholder="Enter email address" 
                                    required 
                                />
                                <SettingsInput 
                                    label="Phone Number" 
                                    icon={Phone} 
                                    name="phone" 
                                    type="text" 
                                    value={formData.phone} 
                                    onChange={handleChange}
                                    placeholder="+91 XXXXX XXXXX" 
                                    required 
                                />
                            </div>

                            {message.text && message.type === 'success' && (
                                <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center gap-3 text-emerald-500">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <p className="text-xs font-bold uppercase tracking-wider">{message.text}</p>
                                </div>
                            )}

                            {message.text && message.type === 'error' && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-500">
                                    <AlertCircle className="w-4 h-4" />
                                    <p className="text-xs font-bold uppercase tracking-wider">{message.text}</p>
                                </div>
                            )}

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-purple-600 text-white rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-lg hover:shadow-emerald-500/20 hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-3"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                    {loading ? 'Processing...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* SECURITY SETTINGS CARD */}
                    <div className="bg-[#0b1018] border border-white/5 rounded-[2rem] p-8 shadow-2xl">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-base font-bold text-white flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
                                Security Settings
                            </h3>
                        </div>

                        <div className="space-y-4">
                            <SecurityRow 
                                icon={Lock} 
                                label="Login Password" 
                                value="**********" 
                                subActionLabel="Change"
                                onClick={() => {}} // Could trigger modal
                            />
                            
                            {/* Simple Password Update Form within Security Row Area if needed or just a modal trigger */}
                            <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-6 mt-4 space-y-6">
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Update Password Credentials</p>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    <div className="relative">
                                        <SettingsInput 
                                            label="Current Password" 
                                            icon={Lock} 
                                            name="currentPassword" 
                                            type={showPasswords.current ? "text" : "password"} 
                                            value={formData.currentPassword} 
                                            onChange={handleChange}
                                            placeholder="Current password" 
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords({ ...showPasswords, current: !showPasswords.current })}
                                            className="absolute right-4 bottom-3 text-slate-600 hover:text-white transition-colors"
                                        >
                                            {showPasswords.current ? <EyeOff className="w-4 -h4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <SettingsInput 
                                            label="New Password" 
                                            icon={Key} 
                                            name="newPassword" 
                                            type={showPasswords.new ? "text" : "password"} 
                                            value={formData.newPassword} 
                                            onChange={handleChange}
                                            placeholder="New password" 
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })}
                                            className="absolute right-4 bottom-3 text-slate-600 hover:text-white transition-colors"
                                        >
                                            {showPasswords.new ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                    <div className="relative">
                                        <SettingsInput 
                                            label="Confirm Password" 
                                            icon={ShieldCheck} 
                                            name="confirmPassword" 
                                            type={showPasswords.confirm ? "text" : "password"} 
                                            value={formData.confirmPassword} 
                                            onChange={handleChange}
                                            placeholder="Confirm password" 
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })}
                                            className="absolute right-4 bottom-3 text-slate-600 hover:text-white transition-colors"
                                        >
                                            {showPasswords.confirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button 
                                        onClick={() => handleUpdateProfile()}
                                        disabled={loading || !formData.currentPassword || !formData.newPassword || !formData.confirmPassword}
                                        className="px-8 py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.1em] text-white hover:bg-white/10 disabled:opacity-50 transition-all border-glow"
                                    >
                                        Update Credentials
                                    </button>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default UserSettings;
