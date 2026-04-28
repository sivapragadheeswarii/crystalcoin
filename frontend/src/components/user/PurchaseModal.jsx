// import React from 'react';
// import { Zap, ShieldAlert, Link2, CheckCircle, WalletCards, Loader2, Clock } from 'lucide-react';
// import api from '../../utils/api';

// const PurchaseModal = ({
//     showPurchaseModal,
//     setShowPurchaseModal,
//     purchaseStep,
//     setPurchaseStep,
//     selectedPack,
//     selectedDuration,
//     setSelectedDuration,
//     paypalId,
//     setPaypalId,
//     kycDetails,
//     setKycDetails,
//     screenshot,
//     setScreenshot,
//     systemSettings,
//     submitPackRequest,
//     loadingPack,
//     stakingPlans = []
// }) => {
//     if (!showPurchaseModal) return null;

//     return (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
//             <div className="absolute inset-0 bg-black/90 backdrop-blur-xl animate-fade-in" onClick={() => setShowPurchaseModal(false)}></div>

//             <div className="bg-brand-background w-full max-w-2xl rounded-[3rem] border border-brand-border shadow-2xl relative z-10 overflow-hidden animate-zoom-in">
//                 <div className="p-8 border-b border-brand-border/30 flex justify-between items-center bg-white/[0.02]">
//                     <div>
//                         <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Portal Access #{purchaseStep}</h3>
//                         <div className="flex gap-1.5 mt-2">
//                             {[1, 2, 3, 4, 5].map(s => (
//                                 <div key={s} className={`h-1 rounded-full transition-all duration-500 ${purchaseStep >= s ? 'w-6 bg-brand-primary' : 'w-2 bg-white/10'}`}></div>
//                             ))}
//                         </div>
//                     </div>
//                     <button onClick={() => setShowPurchaseModal(false)} className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-500 hover:bg-red-500/10 hover:text-red-500 transition-all text-2xl font-light">&times;</button>
//                 </div>

//                 <div className="p-10">
//                     {purchaseStep === 1 && (
//                         <div className="space-y-8 animate-fade-in-right">
//                             <div className="text-center">
//                                 <div className="w-20 h-20 bg-brand-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-brand-primary/20">
//                                     <Zap className="w-10 h-10 text-brand-primary" />
//                                 </div>
//                                 <h4 className="text-brand-subtext text-[10px] font-black uppercase tracking-[0.3em] mb-2">Selected Engagement</h4>
//                                 <p className="text-5xl font-black text-white tracking-widest">{selectedPack?.toLocaleString()}</p>
//                                 <p className="text-brand-primary text-xs font-black uppercase tracking-widest mt-2">USDT NODE PORTAL</p>
//                             </div>
//                             <button
//                                 onClick={() => setPurchaseStep(2)}
//                                 className="w-full py-5 bg-brand-primary text-brand-background font-black rounded-2xl hover:shadow-[0_0_30_rgba(0,229,168,0.3)] transition-all uppercase tracking-[0.3em] text-xs border-b-4 border-brand-primary/70 active:border-b-0 active:translate-y-1"
//                             >
//                                 Confirm & Continue
//                             </button>
//                         </div>
//                     )}

//                     {purchaseStep === 2 && (
//                         <div className="space-y-8 animate-fade-in-right">
//                             <div className="text-center mb-6">
//                                 <h4 className="text-white font-black uppercase tracking-widest mb-1">Select Staking Duration</h4>
//                                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Choose how long you want to secure your assets</p>
//                             </div>

//                             <div className="grid grid-cols-1 gap-4">
//                                 {stakingPlans.length === 0 ? (
//                                     <div className="p-10 text-center border-2 border-dashed border-brand-border/30 rounded-2xl">
//                                         <Loader2 className="w-8 h-8 text-brand-primary animate-spin mx-auto mb-2" />
//                                         <p className="text-[10px] text-brand-subtext font-black uppercase tracking-widest">Synchronizing Reward Tiers...</p>
//                                     </div>
//                                 ) : (
//                                     stakingPlans.map(plan => (
//                                         <button
//                                             key={plan._id}
//                                             onClick={() => setSelectedDuration(plan.duration)}
//                                             className={`p-6 rounded-2xl border-2 transition-all flex justify-between items-center group ${selectedDuration === plan.duration ? 'border-brand-primary bg-brand-primary/10' : 'border-brand-border bg-white/[0.02] hover:border-brand-border/40'}`}
//                                         >
//                                             <div className="text-left">
//                                                 <p className={`text-lg font-black tracking-tight ${selectedDuration === plan.duration ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>{plan.duration} Year{plan.duration > 1 ? 's' : ''} Staking</p>
//                                                 <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest mt-0.5">{plan.roi}% Monthly Interest Rate</p>
//                                             </div>
//                                             <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${selectedDuration === plan.duration ? 'border-brand-primary bg-brand-primary' : 'border-brand-border/50'}`}>
//                                                 {selectedDuration === plan.duration && <div className="w-2.5 h-2.5 bg-brand-background rounded-full"></div>}
//                                             </div>
//                                         </button>
//                                     ))
//                                 )}
//                             </div>

//                             <div className="flex gap-4">
//                                 <button onClick={() => setPurchaseStep(1)} className="flex-1 py-4 bg-white/5 text-brand-subtext font-black border border-brand-border rounded-2xl hover:text-white transition-all text-[10px] uppercase tracking-widest">Back</button>
//                                 <button
//                                     onClick={() => {
//                                         if (!selectedDuration) return alert("Select duration first");
//                                         setPurchaseStep(3);
//                                     }}
//                                     className="flex-[2] py-4 bg-brand-primary text-brand-background font-black rounded-2xl uppercase tracking-[0.2em] text-[10px] disabled:opacity-30"
//                                     disabled={!selectedDuration}
//                                 >
//                                     Next Stage
//                                 </button>
//                             </div>
//                         </div>
//                     )}

//                     {purchaseStep === 3 && (
//                         <div className="space-y-8 animate-fade-in-right">
//                             <div className="space-y-6">
//                                 <div className="flex items-center gap-3 mb-2">
//                                     <ShieldAlert className="w-5 h-5 text-brand-primary" />
//                                     <h4 className="text-sm font-black text-white uppercase tracking-widest">KYC Protocol Sync</h4>
//                                 </div>

//                                 <div className="space-y-4">
//                                     <div>
//                                         <label className="block text-[10px] uppercase text-brand-subtext font-black tracking-widest mb-3 ml-1">SafePal UPI Identification</label>
//                                         <input
//                                             type="text"
//                                             value={paypalId}
//                                             onChange={(e) => setPaypalId(e.target.value)}
//                                             placeholder="example@safepal-id"
//                                             className="w-full bg-brand-background/60 border border-brand-border rounded-2xl px-6 py-4 text-sm text-white focus:border-brand-primary/30 focus:outline-none transition-all placeholder:text-slate-800 font-bold font-mono"
//                                         />
//                                     </div>
//                                     <div>
//                                         <label className="block text-[10px] uppercase text-brand-subtext font-black tracking-widest mb-3 ml-1">Additional KYC Details</label>
//                                         <textarea
//                                             value={kycDetails}
//                                             onChange={(e) => setKycDetails(e.target.value)}
//                                             placeholder="Full name, address, or other identification details..."
//                                             className="w-full bg-brand-background/60 border border-brand-border rounded-2xl px-6 py-4 text-sm text-white focus:border-brand-primary/30 focus:outline-none transition-all placeholder:text-slate-800 font-bold min-h-[100px] resize-none"
//                                         />
//                                     </div>
//                                 </div>
//                             </div>
//                             <div className="flex gap-4">
//                                 <button onClick={() => setPurchaseStep(2)} className="flex-1 py-4 bg-white/5 text-brand-subtext font-black border border-brand-border rounded-2xl hover:text-white transition-all text-[10px] uppercase tracking-widest">Back</button>
//                                 <button
//                                     onClick={() => {
//                                         if (!paypalId) return alert("Identification required");
//                                         setPurchaseStep(4);
//                                     }}
//                                     className="flex-[2] py-4 bg-brand-primary text-brand-background font-black rounded-2xl uppercase tracking-[0.2em] text-[10px]"
//                                 >
//                                     Next Stage
//                                 </button>
//                             </div>
//                         </div>
//                     )}

//                     {purchaseStep === 4 && (
//                         <div className="space-y-8 animate-fade-in-right">
//                             <div className="bg-white/5 p-6 rounded-3xl border border-brand-border/30 text-center">
//                                 <div className="w-48 h-48 bg-white p-3 rounded-3xl mx-auto mb-6 shadow-2xl shadow-brand-primary/10 group flex items-center justify-center">
//                                     {systemSettings.adminQR ? (
//                                         <img
//                                             src={systemSettings.adminQR.startsWith('http') ? systemSettings.adminQR : `${api.defaults.baseURL.replace('/api', '')}${systemSettings.adminQR}`}
//                                             alt="Admin QR"
//                                             className="w-full h-full mix-blend-multiply opacity-90 group-hover:opacity-100 transition-opacity object-contain"
//                                         />
//                                     ) : (
//                                         <div className="w-full h-full bg-gray-100 rounded-3xl flex items-center justify-center animate-pulse">
//                                             <ShieldAlert className="w-12 h-12 text-gray-200" />
//                                         </div>
//                                     )}
//                                 </div>
//                                 <p className="text-[10px] text-brand-primary font-black uppercase tracking-widest mb-2 text-center">Admin Transfer Address</p>
//                                 <div className="inline-flex items-center gap-3 bg-brand-background/40 px-6 py-3 rounded-xl border border-brand-border max-w-full">
//                                     <p className="text-white text-[11px] font-mono font-bold truncate">{systemSettings.adminUPI || 'crystaladmin@upi'}</p>
//                                     <button
//                                         onClick={() => {
//                                             navigator.clipboard.writeText(systemSettings.adminUPI || 'crystaladmin@upi');
//                                             alert("ID Copied!");
//                                         }}
//                                         className="text-brand-subtext hover:text-brand-primary transition-colors"
//                                     >
//                                         <Link2 className="w-4 h-4" />
//                                     </button>
//                                 </div>
//                                 <p className="text-[9px] text-brand-subtext font-bold mt-4 italic uppercase">Scan via SafePal or any UPI app to send USDT</p>
//                             </div>
//                             <div className="flex gap-4">
//                                 <button onClick={() => setPurchaseStep(3)} className="flex-1 py-4 bg-white/5 text-brand-subtext font-black border border-brand-border rounded-2xl hover:text-white transition-all text-[10px] uppercase tracking-widest">Back</button>
//                                 <button onClick={() => setPurchaseStep(5)} className="flex-[2] py-4 bg-brand-primary text-brand-background font-black rounded-2xl uppercase tracking-[0.2em] text-[10px]">Payment Sent</button>
//                             </div>
//                         </div>
//                     )}

//                     {purchaseStep === 5 && (
//                         <div className="space-y-8 animate-fade-in-right">
//                             <div className="text-center mb-6">
//                                 <div className="w-16 h-16 bg-brand-secondary/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-brand-secondary/20">
//                                     <CheckCircle className="w-8 h-8 text-brand-secondary" />
//                                 </div>
//                                 <h4 className="text-white font-black uppercase tracking-widest">Verification Evidence</h4>
//                                 <p className="text-[10px] text-slate-500 font-bold mt-1 uppercase">Upload your payment screenshot for approval</p>
//                             </div>

//                             <div className="relative group">
//                                 <input
//                                     type="file"
//                                     accept="image/*"
//                                     onChange={(e) => setScreenshot(e.target.files[0])}
//                                     className="absolute inset-0 opacity-0 cursor-pointer z-10"
//                                 />
//                                 <div className={`w-full border-2 border-dashed rounded-[2rem] p-10 transition-all flex items-center justify-center ${screenshot ? 'border-brand-primary/50 bg-brand-primary/5' : 'border-brand-border bg-white/[0.02] group-hover:border-brand-primary/30'}`}>
//                                     <div className="text-center">
//                                         <WalletCards className={`w-12 h-12 mx-auto mb-4 ${screenshot ? 'text-brand-primary' : 'text-slate-600'}`} />
//                                         <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
//                                             {screenshot ? screenshot.name : 'Select Screenshot Evidence'}
//                                         </p>
//                                     </div>
//                                 </div>
//                             </div>

//                             <div className="flex gap-4">
//                                 <button onClick={() => setPurchaseStep(4)} className="flex-1 py-4 bg-white/5 text-brand-subtext font-black border border-brand-border rounded-2xl hover:text-white transition-all text-[10px] uppercase tracking-widest">Back</button>
//                                 <button
//                                     onClick={submitPackRequest}
//                                     disabled={loadingPack}
//                                     className="flex-[2] py-4 bg-brand-primary text-brand-background font-black rounded-2xl uppercase tracking-[0.3em] text-[10px] shadow-lg shadow-brand-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
//                                 >
//                                     {loadingPack ? 'Authenticating...' : (screenshot ? 'Submit Evidence' : 'Upload Evidence First')}
//                                 </button>
//                             </div>
//                         </div>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default PurchaseModal;



import React from 'react';
import {
    Zap, ShieldAlert, Link2, CheckCircle, WalletCards,
    Loader2, Clock, ArrowRight, Copy, Check, Upload
} from 'lucide-react';
import api from '../../utils/api';

const PurchaseModal = ({
    showPurchaseModal,
    setShowPurchaseModal,
    purchaseStep,
    setPurchaseStep,
    selectedPack,
    selectedDuration,
    setSelectedDuration,
    paypalId,
    setPaypalId,
    kycDetails,
    setKycDetails,
    screenshot,
    setScreenshot,
    systemSettings,
    submitPackRequest,
    loadingPack,
    stakingPlans = []
}) => {
    const [copied, setCopied] = React.useState(false);

    if (!showPurchaseModal) return null;

    const stepLabels = ['Amount', 'Duration', 'KYC', 'Payment', 'Verify'];

    const handleCopy = () => {
        navigator.clipboard.writeText(systemSettings.adminUPI || 'crystaladmin@upi');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    /* ── shared nav button styles ── */
    const btnBack = "flex-1 py-3.5 bg-white/5 text-slate-400 font-black border border-brand-border rounded-xl hover:bg-white/8 hover:text-white hover:border-white/15 transition-all text-[9px] uppercase tracking-widest";
    const btnNext = "flex-[2] py-3.5 bg-brand-primary text-brand-background font-black rounded-xl uppercase tracking-[0.2em] text-[9px] hover:shadow-[0_0_20px_rgba(0,229,168,0.25)] transition-all active:scale-[0.99] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2 group";

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 lg:p-8">
            {/* backdrop */}
            <div
                className="absolute inset-0 bg-black/85 backdrop-blur-xl animate-fade-in"
                onClick={() => setShowPurchaseModal(false)}
            />

            {/* modal */}
            <div className="bg-brand-background w-full max-w-lg rounded-3xl border border-brand-border shadow-2xl relative z-10 overflow-hidden animate-zoom-in">

                {/* top shimmer */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-56 h-px bg-gradient-to-r from-transparent via-brand-primary/40 to-transparent" />

                {/* ── Header ── */}
                <div className="px-7 pt-7 pb-5 flex items-start justify-between border-b border-white/5">
                    <div>
                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em] mb-1">
                            Step {purchaseStep} of 5
                        </p>
                        <h3 className="text-lg font-black text-white uppercase tracking-tight leading-none">
                            {stepLabels[purchaseStep - 1]}
                        </h3>

                        {/* progress dots */}
                        <div className="flex items-center gap-1.5 mt-3">
                            {[1, 2, 3, 4, 5].map(s => (
                                <div
                                    key={s}
                                    className={`rounded-full transition-all duration-500 ${
                                        purchaseStep === s
                                            ? 'w-5 h-1.5 bg-brand-primary'
                                            : purchaseStep > s
                                            ? 'w-1.5 h-1.5 bg-brand-primary/40'
                                            : 'w-1.5 h-1.5 bg-white/10'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => setShowPurchaseModal(false)}
                        className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20 text-xl font-light mt-0.5"
                    >
                        &times;
                    </button>
                </div>

                {/* ── Body ── */}
                <div className="p-7">

                    {/* ── Step 1: Confirm Amount ── */}
                    {purchaseStep === 1 && (
                        <div className="space-y-7 animate-fade-in-right">
                            <div className="flex flex-col items-center py-4">
                                <div className="relative mb-5">
                                    <div className="w-16 h-16 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl flex items-center justify-center">
                                        <Zap className="w-7 h-7 text-brand-primary" />
                                    </div>
                                    <div className="absolute inset-0 rounded-2xl border border-brand-primary/15 scale-110 animate-pulse" />
                                </div>

                                <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">
                                    Selected Node Portal
                                </p>
                                <h4 className="text-5xl font-black text-white tracking-tighter leading-none">
                                    {selectedPack?.toLocaleString()}
                                </h4>
                                <span className="mt-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full text-[9px] font-black text-brand-primary uppercase tracking-widest">
                                    USDT Node Portal
                                </span>
                            </div>

                            {/* info strip */}
                            <div className="grid grid-cols-2 gap-3">
                                {[
                                    { label: 'Coin Value', val: '0.25 USDT' },
                                    { label: 'Network', val: 'Crystal Chain' },
                                ].map((item, i) => (
                                    <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-3.5 text-center">
                                        <p className="text-[8px] text-slate-600 font-black uppercase tracking-widest mb-1">{item.label}</p>
                                        <p className="text-xs font-black text-white">{item.val}</p>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => setPurchaseStep(2)}
                                className={btnNext + ' w-full flex-none py-4'}
                            >
                                Confirm & Continue
                                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </div>
                    )}

                    {/* ── Step 2: Staking Duration ── */}
                    {purchaseStep === 2 && (
                        <div className="space-y-5 animate-fade-in-right">
                            <div className="mb-1">
                                <h4 className="text-sm font-black text-white uppercase tracking-tight">Select Staking Duration</h4>
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                                    Choose how long you want to secure your assets
                                </p>
                            </div>

                            <div className="space-y-2.5">
                                {stakingPlans.length === 0 ? (
                                    <div className="p-10 text-center border border-dashed border-brand-border rounded-2xl">
                                        <Loader2 className="w-6 h-6 text-brand-primary animate-spin mx-auto mb-2" />
                                        <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Synchronizing Reward Tiers...</p>
                                    </div>
                                ) : stakingPlans.map(plan => {
                                    const active = selectedDuration === plan.duration;
                                    return (
                                        <button
                                            key={plan._id}
                                            onClick={() => setSelectedDuration(plan.duration)}
                                            className={`w-full p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${
                                                active
                                                    ? 'border-brand-primary bg-brand-primary/8'
                                                    : 'border-brand-border bg-white/[0.02] hover:border-white/15'
                                            }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-brand-primary/20 border border-brand-primary/30' : 'bg-white/5 border border-white/5'}`}>
                                                    <Clock className={`w-3.5 h-3.5 ${active ? 'text-brand-primary' : 'text-slate-600'}`} />
                                                </div>
                                                <div className="text-left">
                                                    <p className={`text-sm font-black tracking-tight ${active ? 'text-white' : 'text-slate-400 group-hover:text-white'} transition-colors`}>
                                                        {plan.duration} Year{plan.duration > 1 ? 's' : ''} Staking
                                                    </p>
                                                    <p className="text-[9px] text-brand-primary font-black uppercase tracking-widest">
                                                        {plan.roi}% Monthly ROI
                                                    </p>
                                                </div>
                                            </div>
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${active ? 'border-brand-primary bg-brand-primary' : 'border-white/20'}`}>
                                                {active && <div className="w-2 h-2 bg-brand-background rounded-full" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button onClick={() => setPurchaseStep(1)} className={btnBack}>Back</button>
                                <button
                                    onClick={() => { if (selectedDuration) setPurchaseStep(3); }}
                                    disabled={!selectedDuration}
                                    className={btnNext}
                                >
                                    Next Stage
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 3: KYC ── */}
                    {purchaseStep === 3 && (
                        <div className="space-y-5 animate-fade-in-right">
                            <div className="flex items-center gap-3 pb-1">
                                <div className="w-8 h-8 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center">
                                    <ShieldAlert className="w-4 h-4 text-brand-primary" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-white uppercase tracking-tight leading-none">KYC Protocol</h4>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Identity verification</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-1.5">
                                    <label className="block text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                        SafePal UPI Identification
                                    </label>
                                    <input
                                        type="text"
                                        value={paypalId}
                                        onChange={e => setPaypalId(e.target.value)}
                                        placeholder="example@safepal-id"
                                        className="w-full bg-brand-background/60 border border-brand-border rounded-xl px-4 py-3.5 text-sm text-white font-mono font-bold placeholder-slate-700 focus:border-brand-primary/40 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all hover:border-white/15"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                        Additional KYC Details
                                    </label>
                                    <textarea
                                        value={kycDetails}
                                        onChange={e => setKycDetails(e.target.value)}
                                        placeholder="Full name, address, or other identification details..."
                                        rows={3}
                                        className="w-full bg-brand-background/60 border border-brand-border rounded-xl px-4 py-3.5 text-sm text-white font-medium placeholder-slate-700 focus:border-brand-primary/40 focus:ring-2 focus:ring-brand-primary/10 outline-none transition-all resize-none hover:border-white/15"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button onClick={() => setPurchaseStep(2)} className={btnBack}>Back</button>
                                <button
                                    onClick={() => { if (paypalId) setPurchaseStep(4); }}
                                    disabled={!paypalId}
                                    className={btnNext}
                                >
                                    Next Stage
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 4: QR Payment ── */}
                    {purchaseStep === 4 && (
                        <div className="space-y-5 animate-fade-in-right">
                            <div className="text-center">
                                <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-4">
                                    Scan to Send Payment
                                </p>

                                {/* QR wrapper */}
                                <div className="inline-block p-3 bg-white rounded-2xl shadow-lg shadow-black/40 mb-4">
                                    {systemSettings.adminQR ? (
                                        <img
                                            src={systemSettings.adminQR.startsWith('http')
                                                ? systemSettings.adminQR
                                                : `${api.defaults.baseURL.replace('/api', '')}${systemSettings.adminQR}`}
                                            alt="Admin QR"
                                            className="w-40 h-40 object-contain rounded-xl mix-blend-multiply"
                                        />
                                    ) : (
                                        <div className="w-40 h-40 bg-gray-100 rounded-xl flex items-center justify-center animate-pulse">
                                            <ShieldAlert className="w-10 h-10 text-gray-300" />
                                        </div>
                                    )}
                                </div>

                                {/* UPI address */}
                                <div className="flex items-center gap-2 bg-brand-background/60 border border-brand-border rounded-xl px-4 py-3 max-w-xs mx-auto hover:border-white/15 transition-colors">
                                    <p className="flex-1 text-white text-xs font-mono font-bold truncate text-left">
                                        {systemSettings.adminUPI || 'crystaladmin@upi'}
                                    </p>
                                    <button onClick={handleCopy} className="shrink-0 text-slate-500 hover:text-brand-primary transition-colors">
                                        {copied ? <Check className="w-4 h-4 text-brand-primary" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>

                                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-3">
                                    Scan via SafePal or any UPI app to send USDT
                                </p>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button onClick={() => setPurchaseStep(3)} className={btnBack}>Back</button>
                                <button onClick={() => setPurchaseStep(5)} className={btnNext}>
                                    Payment Sent
                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* ── Step 5: Screenshot Upload ── */}
                    {purchaseStep === 5 && (
                        <div className="space-y-5 animate-fade-in-right">
                            <div className="flex items-center gap-3 pb-1">
                                <div className="w-8 h-8 rounded-xl bg-brand-secondary/10 border border-brand-secondary/20 flex items-center justify-center">
                                    <CheckCircle className="w-4 h-4 text-brand-secondary" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-black text-white uppercase tracking-tight leading-none">Verification Evidence</h4>
                                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Upload payment screenshot</p>
                                </div>
                            </div>

                            {/* Drop zone */}
                            <div className="relative group">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => setScreenshot(e.target.files[0])}
                                    className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                />
                                <div className={`w-full border-2 border-dashed rounded-2xl p-8 transition-all flex flex-col items-center justify-center gap-3 ${
                                    screenshot
                                        ? 'border-brand-primary/40 bg-brand-primary/5'
                                        : 'border-brand-border bg-white/[0.02] group-hover:border-brand-primary/25 group-hover:bg-white/[0.03]'
                                }`}>
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
                                        screenshot
                                            ? 'bg-brand-primary/15 border-brand-primary/25'
                                            : 'bg-white/5 border-white/10 group-hover:border-brand-primary/20'
                                    }`}>
                                        {screenshot
                                            ? <CheckCircle className="w-5 h-5 text-brand-primary" />
                                            : <Upload className="w-5 h-5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                                        }
                                    </div>
                                    <div className="text-center">
                                        <p className={`text-[10px] font-black uppercase tracking-widest ${screenshot ? 'text-brand-primary' : 'text-slate-500'}`}>
                                            {screenshot ? screenshot.name : 'Click to Upload Screenshot'}
                                        </p>
                                        {!screenshot && (
                                            <p className="text-[9px] text-slate-700 font-bold uppercase tracking-widest mt-1">
                                                PNG, JPG up to 10MB
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-1">
                                <button onClick={() => setPurchaseStep(4)} className={btnBack}>Back</button>
                                <button
                                    onClick={submitPackRequest}
                                    disabled={loadingPack || !screenshot}
                                    className={btnNext}
                                >
                                    {loadingPack ? (
                                        <>
                                            <span className="w-3.5 h-3.5 border-2 border-brand-background/30 border-t-brand-background rounded-full animate-spin" />
                                            Authenticating...
                                        </>
                                    ) : (
                                        <>
                                            {screenshot ? 'Submit Evidence' : 'Upload First'}
                                            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default PurchaseModal;