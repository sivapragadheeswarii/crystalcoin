import React from 'react';
import { Settings, Save, Upload, ShieldAlert, CheckCircle, Eye, EyeOff } from 'lucide-react';



const AdminSettings = ({
    platformSettings,
    setPlatformSettings,
    qrFile,
    setQrFile,
    qrPreview,
    setQrPreview,
    updatingSettings,
    handleSettingsUpdate,
    getBaseURL,
    settingsMsg,
    passwordMsg,
    passwords,
    setPasswords,
    handleProfileUpdate,
    isSuperAdmin
}) => {

    const [showCurrentPassword, setShowCurrentPassword] = React.useState(false);
    const [showNewPassword, setShowNewPassword] = React.useState(false);

    return (

        <div className="animate-fade-in-up max-w-4xl">
            <header className="mb-8">
                <h2 className="text-3xl font-bold text-white uppercase tracking-tight">System Configuration</h2>
                <p className="text-gray-400 mt-1 uppercase text-xs font-bold tracking-widest">Update network payment gateways and security parameters</p>
            </header>

            <div className={`grid grid-cols-1 ${isSuperAdmin ? 'md:grid-cols-2' : ''} gap-8`}>
                {isSuperAdmin && (
                    <div className="pro-card p-8">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-[#A855F7]/10 flex items-center justify-center border border-[#A855F7]/20">
                                <Settings className="text-[#A855F7] w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-white tracking-tight">Main Payment Gateway</h3>
                        </div>

                        <form onSubmit={handleSettingsUpdate} className="space-y-6">
                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3 ml-1">Platform UPI Address</label>
                                <input
                                    type="text"
                                    value={platformSettings.adminUPI}
                                    onChange={(e) => setPlatformSettings(prev => ({ ...prev, adminUPI: e.target.value }))}
                                    className="w-full bg-black border border-[#27272A] rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-[#A855F7]/30 transition-all font-mono"
                                    placeholder="e.g. merchant@icici"
                                />
                                <p className="mt-2 text-[9px] text-gray-600 uppercase font-bold tracking-tighter ml-1">This ID will be shown to all users during purchase</p>
                            </div>

                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3 ml-1">Merchant Payment QR</label>
                                <div className="relative group">
                                    <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-[#27272A] rounded-[2rem] cursor-pointer hover:bg-[#A855F7]/5 hover:border-[#A855F7]/30 transition-all group overflow-hidden bg-black/40">
                                        {qrPreview ? (
                                            <div className="relative w-full h-full flex items-center justify-center p-4">
                                                <img
                                                    src={qrPreview.startsWith('data:') ? qrPreview : `${getBaseURL()}${qrPreview.startsWith('/') ? '' : '/'}${qrPreview.replace(/\\/g, '/')}`}
                                                    alt="QR Preview"
                                                    className="h-full object-contain drop-shadow-2xl"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://placehold.co/400x400?text=QR+Preview+Error';
                                                    }}
                                                />
                                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                                    <Upload className="w-8 h-8 text-[#A855F7]" />
                                                    <span className="ml-3 text-white font-black uppercase text-[10px] tracking-widest">Replace Image</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                                <Upload className="w-10 h-10 text-gray-600 mb-4 group-hover:text-[#A855F7] transition-colors" />
                                                <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Upload Merchant QR</p>
                                            </div>
                                        )}
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    setQrFile(file);
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => setQrPreview(reader.result);
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>

                            {settingsMsg.text && (
                                <div className={`p-4 rounded-2xl flex items-center gap-3 border ${settingsMsg.type === 'success'
                                    ? 'bg-green-500/10 border-green-500/20 text-green-500'
                                    : 'bg-red-500/10 border-red-500/20 text-red-500'
                                    }`}>
                                    {settingsMsg.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                                    <span className="text-[10px] uppercase font-black tracking-widest leading-none">{settingsMsg.text}</span>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={updatingSettings}
                                className={`w-full py-4 bg-[#A855F7] text-black font-black uppercase tracking-widest text-[10px] rounded-2xl hover:bg-[#C084FC] transition-all shadow-[0_10px_30px_rgba(168,85,247,0.15)] flex items-center justify-center gap-2 ${updatingSettings ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {updatingSettings ? (
                                    <>
                                        <span className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin"></span>
                                        Synchronizing...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" /> Save Gateway Configuration
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                )}

                <div className="space-y-6">
                    <div className="pro-card p-8 bg-gradient-to-br from-[#121212] to-[#09090B]">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                <ShieldAlert className="text-blue-500 w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-white tracking-tight">Account Architecture</h3>
                        </div>


                        <form onSubmit={handleProfileUpdate} className="space-y-6">
                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3 ml-1">Administrator Email</label>
                                <input
                                    type="email"
                                    value={passwords.email}
                                    onChange={(e) => setPasswords(prev => ({ ...prev, email: e.target.value }))}
                                    className="w-full bg-black border border-[#27272A] rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-blue-500/30 transition-all font-mono"
                                    placeholder="Enter active email address"
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3 ml-1">Current Password</label>
                                <div className="relative">

                                    <input
                                        type={showCurrentPassword ? "text" : "password"}
                                        value={passwords.currentPassword}
                                        onChange={(e) => setPasswords(prev => ({ ...prev, currentPassword: e.target.value }))}
                                        className="w-full bg-black border border-[#27272A] rounded-2xl p-4 pr-12 text-sm text-white focus:outline-none focus:border-blue-500/30 transition-all"
                                        placeholder="Enter active credential"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3 ml-1">New Access Key</label>
                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={passwords.newPassword}
                                        onChange={(e) => setPasswords(prev => ({ ...prev, newPassword: e.target.value }))}
                                        className="w-full bg-black border border-[#27272A] rounded-2xl p-4 pr-12 text-sm text-white focus:outline-none focus:border-blue-500/30 transition-all"
                                        placeholder="Define new security key"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>


                            <button
                                type="submit"
                                className="w-full py-4 bg-white/5 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl border border-white/10 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all"
                            >
                                Re-verify & Update Security
                            </button>

                            {passwordMsg.text && (
                                <div className={`p-4 rounded-2xl flex items-center gap-3 border ${passwordMsg.type === 'success'
                                    ? 'bg-green-500/10 border-green-500/20 text-green-500'
                                    : 'bg-red-500/10 border-red-500/20 text-red-500'
                                    }`}>
                                    {passwordMsg.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                                    <span className="text-[10px] uppercase font-black tracking-widest leading-none">{passwordMsg.text}</span>
                                </div>
                            )}
                        </form>
                    </div>

                    <div className="pro-card p-8 bg-[#09090B] border border-white/5">
                        <h4 className="text-[10px] uppercase font-black tracking-widest text-gray-500 mb-6 flex items-center gap-2">
                            <span className="w-1 h-1 bg-blue-500 rounded-full"></span> Admin security Notification
                        </h4>
                        <div className="space-y-4">
                            <p className="text-sm text-gray-300 leading-relaxed font-medium">
                                Changes made here are instant and affect all users globally. Ensure the UPI ID and QR code are verified before saving.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;
