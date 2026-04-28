// import React, { useState } from 'react';
// import { 
//     Send, CheckCircle2, Headset, AlertCircle, 
//     Plus, Minus, Lightbulb, ChevronRight, HelpCircle,
//     User, Mail, Hash
// } from 'lucide-react';
// import api from '../../utils/api';

// const CreateTicket = ({ userInfo, setActiveTab }) => {
//     const [subject, setSubject] = useState('');
//     const [message, setMessage] = useState('');
//     const [loading, setLoading] = useState(false);
//     const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
//     const [activeFaq, setActiveFaq] = useState(0);

//     const faqs = [
//         { q: "How can I withdraw my coins?", a: "You can withdraw your coins through the 'Withdraw Funds' section in the Payout Hub. Minimum withdrawal is 1000 Coins." },
//         { q: "Why is my payment pending?", a: "Payments are usually processed within 24-48 hours. If it takes longer, our team might be verifying the transaction details." },
//         { q: "What is the referral program?", a: "Our referral program allows you to earn commissions from your downline up to 6 levels deep. Visit the Network & Rewards section for details." },
//         { q: "How long does it take to verify my account?", a: "Account verification is usually completed within 12-24 hours after you submit the required documentation." }
//     ];

//     const handleSubmit = async (e) => {
//         e.preventDefault();
        
//         if (!subject || !message) {
//             setStatusMsg({ text: 'Please fill in all fields', type: 'error' });
//             return;
//         }

//         setLoading(true);
//         setStatusMsg({ text: '', type: '' });

//         try {
//             await api.post('/tickets', { subject, message });
//             setStatusMsg({ text: 'Ticket submitted successfully!', type: 'success' });
//             setSubject('');
//             setMessage('');
//             setTimeout(() => {
//                 setActiveTab('myTickets');
//             }, 1500);
//         } catch (error) {
//             console.error('Error creating ticket:', error);
//             setStatusMsg({ 
//                 text: error.response?.data?.message || 'Failed to submit ticket', 
//                 type: 'error' 
//             });
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="animate-fade-in p-4 md:p-8 space-y-8 pb-32">
//             <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                
//                 {/* Left Column: Contact Support Form */}
//                 <div className="lg:col-span-8 space-y-6">
//                     <div className="bg-brand-card border border-brand-border rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden">
//                         {/* Header Section */}
//                         <div className="flex items-center gap-4 mb-4">
//                             <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
//                                 <Headset className="w-5 h-5 text-emerald-400" />
//                             </div>
//                             <h2 className="text-2xl font-black text-white uppercase tracking-tight">Contact Support</h2>
//                         </div>
//                         <p className="text-sm text-slate-500 font-medium mb-10 max-w-2xl leading-relaxed">
//                             We're here to help. Please fill in the details below and our team will get back to you as soon as possible.
//                         </p>

//                         <div className="flex flex-col gap-6 items-start relative z-10">
//                             {/* Form Side */}
//                             <div className="flex-1 w-full space-y-6">
//                                 {statusMsg.text && (
//                                     <div className={`p-4 rounded-2xl flex items-center gap-3 border ${
//                                         statusMsg.type === 'success' 
//                                             ? 'bg-green-500/10 border-green-500/20 text-green-400' 
//                                             : 'bg-red-500/10 border-red-500/20 text-red-400'
//                                     }`}>
//                                         {statusMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
//                                         <p className="text-xs font-bold uppercase tracking-tight">{statusMsg.text}</p>
//                                     </div>
//                                 )}

//                                 <form onSubmit={handleSubmit} className="space-y-5">
//                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                                         <div className="space-y-2">
//                                             <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest pl-1 flex items-center gap-2">
//                                                 <User className="w-3 h-3" /> Your Name
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 readOnly
//                                                 value={userInfo?.name || ''}
//                                                 className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3.5 text-sm font-bold text-slate-400 outline-none cursor-not-allowed"
//                                             />
//                                         </div>
//                                         <div className="space-y-2">
//                                             <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest pl-1 flex items-center gap-2">
//                                                 <Mail className="w-3 h-3" /> Email Address
//                                             </label>
//                                             <input
//                                                 type="text"
//                                                 readOnly
//                                                 value={userInfo?.email || ''}
//                                                 className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3.5 text-sm font-bold text-slate-400 outline-none cursor-not-allowed"
//                                             />
//                                         </div>
//                                     </div>

//                                     <div className="space-y-2">
//                                         <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest pl-1 flex items-center gap-2">
//                                             <Hash className="w-3 h-3" /> User ID
//                                         </label>
//                                         <input
//                                             type="text"
//                                             readOnly
//                                             value={userInfo?.userId || ''}
//                                             className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-3.5 text-sm font-bold text-slate-400 outline-none cursor-not-allowed"
//                                         />
//                                     </div>

//                                     <div className="space-y-2">
//                                         <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest pl-1 flex items-center gap-2">
//                                             Subject
//                                         </label>
//                                         <select
//                                             value={subject}
//                                             onChange={(e) => setSubject(e.target.value)}
//                                             className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-3.5 text-sm font-bold text-white outline-none focus:border-emerald-500/50 appearance-none cursor-pointer transition-all"
//                                         >
//                                             <option value="">Select Category</option>
//                                             <option value="Deposit Issue">Deposit Issue</option>
//                                             <option value="Withdrawal Issue">Withdrawal Issue</option>
//                                             <option value="Staking Question">Staking Question</option>
//                                             <option value="Referral Reward">Referral Reward</option>
//                                             <option value="Account Security">Account Security</option>
//                                             <option value="Other Technical Issue">Other Technical Issue</option>
//                                         </select>
//                                     </div>

//                                     <div className="space-y-2">
//                                         <textarea
//                                             value={message}
//                                             onChange={(e) => setMessage(e.target.value)}
//                                             placeholder="Describe your issue in detail..."
//                                             rows="4"
//                                             className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-4 text-sm font-bold text-white outline-none focus:border-emerald-500/50 transition-all resize-none custom-scrollbar"
//                                         />
//                                     </div>

//                                     <button
//                                         type="submit"
//                                         disabled={loading || !subject || !message}
//                                         className="w-full py-4 bg-gradient-to-r from-emerald-500 via-blue-600 to-purple-600 hover:shadow-[0_0_25px_rgba(16,185,129,0.3)] text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-xl transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale group"
//                                     >
//                                         <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
//                                         {loading ? 'Submitting...' : 'Submit Request'}
//                                     </button>
//                                 </form>
//                             </div>
//                         </div>
//                     </div>
//                 </div>

//                 {/* Right Column: FAQ & Info */}
//                 <div className="lg:col-span-4 space-y-8">
//                     <div className="bg-brand-card border border-brand-border rounded-[2rem] p-8 overflow-hidden group">
//                         <div className="flex items-center gap-4 mb-6">
//                             <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
//                                 <Lightbulb className="w-5 h-5 text-amber-500" />
//                             </div>
//                             <div>
//                                 <h3 className="text-xl font-bold text-white uppercase tracking-tight">FAQs</h3>
//                                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Find Quick Answers</p>
//                             </div>
//                         </div>

//                         <div className="space-y-3">
//                             {faqs.map((faq, idx) => (
//                                 <div key={idx} className="border border-white/5 rounded-xl overflow-hidden transition-all bg-black/20">
//                                     <button 
//                                         onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
//                                         className="w-full px-5 py-4 flex items-center justify-between text-left group/btn"
//                                     >
//                                         <span className={`text-[11px] font-black uppercase tracking-tight transition-colors ${activeFaq === idx ? 'text-emerald-400' : 'text-slate-400'}`}>{faq.q}</span>
//                                         {activeFaq === idx ? (
//                                             <Minus className="w-4 h-4 text-emerald-500 shrink-0" />
//                                         ) : (
//                                             <Plus className="w-4 h-4 text-slate-600 group-hover/btn:text-white shrink-0" />
//                                         )}
//                                     </button>
//                                     {activeFaq === idx && (
//                                         <div className="px-5 pb-4">
//                                             <p className="text-[11px] text-slate-500 font-medium leading-relaxed border-t border-white/5 pt-4">
//                                                 {faq.a}
//                                             </p>
//                                         </div>
//                                     )}
//                                 </div>
//                             ))}
//                         </div>

//                         <button className="w-full mt-6 py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-[10px] text-slate-400 font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 group/more">
//                             View More FAQs
//                             <ChevronRight className="w-3 h-3 group-hover/more:translate-x-0.5 transition-transform" />
//                         </button>
//                     </div>

//                 </div>
//             </div>
//         </div>
//     );
// };

// export default CreateTicket;





import React, { useState } from 'react';
import {
    Send, CheckCircle2, Headset, AlertCircle,
    Plus, Minus, Lightbulb, ChevronRight,
    User, Mail, Hash, MessageSquare, Tag
} from 'lucide-react';
import api from '../../utils/api';

const CreateTicket = ({ userInfo, setActiveTab }) => {
    const [subject, setSubject] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
    const [activeFaq, setActiveFaq] = useState(0);
    const [focused, setFocused] = useState('');

    const faqs = [
        { q: "How can I withdraw my coins?", a: "You can withdraw your coins through the 'Withdraw Funds' section in the Payout Hub. Minimum withdrawal is 1000 Coins." },
        { q: "Why is my payment pending?", a: "Payments are usually processed within 24-48 hours. If it takes longer, our team might be verifying the transaction details." },
        { q: "What is the referral program?", a: "Our referral program allows you to earn commissions from your downline up to 6 levels deep. Visit the Network & Rewards section for details." },
        { q: "How long does it take to verify my account?", a: "Account verification is usually completed within 12-24 hours after you submit the required documentation." }
    ];

    const categories = [
        'Deposit Issue', 'Withdrawal Issue', 'Staking Question',
        'Referral Reward', 'Account Security', 'Other Technical Issue'
    ];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!subject || !message) {
            setStatusMsg({ text: 'Please fill in all fields', type: 'error' });
            return;
        }
        setLoading(true);
        setStatusMsg({ text: '', type: '' });
        try {
            await api.post('/tickets', { subject, message });
            setStatusMsg({ text: 'Ticket submitted successfully!', type: 'success' });
            setSubject('');
            setMessage('');
            setTimeout(() => setActiveTab('myTickets'), 1500);
        } catch (error) {
            setStatusMsg({ text: error.response?.data?.message || 'Failed to submit ticket', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const fieldClass = (name) =>
        `w-full bg-brand-background/60 border rounded-xl px-4 py-3.5 text-sm font-medium text-white outline-none transition-all duration-200 ${
            focused === name
                ? 'border-emerald-500/50 ring-2 ring-emerald-500/10'
                : 'border-brand-border hover:border-white/15'
        }`;

    const readonlyClass = 'w-full bg-black/30 border border-white/5 rounded-xl px-4 py-3.5 text-sm font-bold text-slate-500 outline-none cursor-not-allowed';

    return (
        <div className="animate-fade-in p-4 md:p-8 pb-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
 
                 {/* ── Left: Support Form ── */}
                 <div className="lg:col-span-7">
                     <div className="bg-brand-card border border-brand-border rounded-3xl overflow-hidden relative">
 
                         {/* top shimmer */}
                         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-emerald-500/30 to-transparent" />
 
                         <div className="p-6 md:p-8">

                            {/* Header */}
                            <div className="flex items-start gap-4 mb-7">
                                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <Headset className="w-4.5 h-4.5 w-4 h-4 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Support Center</p>
                                    <h2 className="text-xl font-black text-white uppercase tracking-tight leading-none">Contact Support</h2>
                                    <p className="text-xs text-slate-500 font-medium mt-1.5 leading-relaxed max-w-lg">
                                        Fill in the details below — our team will get back to you as soon as possible.
                                    </p>
                                </div>
                            </div>

                            {/* Status Message */}
                            {statusMsg.text && (
                                <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border mb-5 text-xs font-bold uppercase tracking-wide ${
                                    statusMsg.type === 'success'
                                        ? 'bg-green-500/8 border-green-500/20 text-green-400'
                                        : 'bg-red-500/8 border-red-500/20 text-red-400'
                                }`}>
                                    {statusMsg.type === 'success'
                                        ? <CheckCircle2 className="w-4 h-4 shrink-0" />
                                        : <AlertCircle className="w-4 h-4 shrink-0" />
                                    }
                                    {statusMsg.text}
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-5">

                                {/* Name + Email */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                            <User className="w-3 h-3" /> Your Name
                                        </label>
                                        <input type="text" readOnly value={userInfo?.name || ''} className={readonlyClass} />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="flex items-center gap-1.5 text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                            <Mail className="w-3 h-3" /> Email Address
                                        </label>
                                        <input type="text" readOnly value={userInfo?.email || ''} className={readonlyClass} />
                                    </div>
                                </div>

                                {/* User ID */}
                                <div className="space-y-1.5">
                                    <label className="flex items-center gap-1.5 text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                        <Hash className="w-3 h-3" /> User ID
                                    </label>
                                    <input type="text" readOnly value={userInfo?.userId || ''} className={readonlyClass} />
                                </div>

                                {/* Subject */}
                                <div className="space-y-1.5">
                                    <label className="flex items-center gap-1.5 text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                        <Tag className="w-3 h-3" /> Subject Category
                                    </label>
                                    <div className="relative">
                                        <div 
                                            onClick={() => setFocused(focused === 'subject_dropdown' ? '' : 'subject_dropdown')}
                                            className={`w-full bg-brand-background/60 border rounded-2xl px-4 py-3.5 text-sm font-medium text-white transition-all duration-200 cursor-pointer flex items-center justify-between ${
                                                focused === 'subject_dropdown'
                                                    ? 'border-emerald-500/50 ring-2 ring-emerald-500/10'
                                                    : 'border-brand-border hover:border-white/15'
                                            }`}
                                        >
                                            <span className={subject ? 'text-white' : 'text-slate-400'}>
                                                {subject || 'Select a category...'}
                                            </span>
                                            <ChevronRight className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${focused === 'subject_dropdown' ? '-rotate-90' : 'rotate-90'}`} />
                                        </div>

                                        {focused === 'subject_dropdown' && (
                                            <>
                                                <div className="fixed inset-0 z-40" onClick={() => setFocused('')} />
                                                <div className="absolute top-full left-0 right-0 mt-3 bg-[#0f172a]/95 backdrop-blur-3xl border border-white/10 rounded-[1.5rem] shadow-[0_25px_60px_rgba(0,0,0,0.6)] z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top">
                                                    <div className="p-2 space-y-1">
                                                        {categories.map((c) => (
                                                            <div
                                                                key={c}
                                                                onClick={() => {
                                                                    setSubject(c);
                                                                    setFocused('');
                                                                }}
                                                                className={`px-5 py-3.5 text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all rounded-xl flex items-center justify-between group ${
                                                                    subject === c 
                                                                        ? 'bg-emerald-500/15 text-emerald-400' 
                                                                        : 'text-slate-500 hover:bg-white/5 hover:text-white'
                                                                }`}
                                                            >
                                                                {c}
                                                                {subject === c && (
                                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                                )}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>

                                {/* Message */}
                                <div className="space-y-1.5">
                                    <label className="flex items-center gap-1.5 text-[9px] text-slate-500 font-black uppercase tracking-widest pl-1">
                                        <MessageSquare className="w-3 h-3" /> Your Message
                                    </label>
                                    <textarea
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        onFocus={() => setFocused('message')}
                                        onBlur={() => setFocused('')}
                                        placeholder="Describe your issue in detail..."
                                        rows={4}
                                        className={fieldClass('message') + ' resize-none custom-scrollbar placeholder-slate-600'}
                                    />
                                    <div className="flex justify-end">
                                        <span className={`text-[9px] font-bold uppercase tracking-widest ${message.length > 500 ? 'text-red-400' : 'text-slate-600'}`}>
                                            {message.length} / 1000
                                        </span>
                                    </div>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading || !subject || !message}
                                    className="w-full py-3.5 bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:shadow-[0_0_25px_rgba(16,185,129,0.25)] text-white font-black uppercase tracking-[0.2em] text-[10px] rounded-xl transition-all duration-200 flex items-center justify-center gap-3 disabled:opacity-40 disabled:grayscale group active:scale-[0.99]"
                                >
                                    {loading ? (
                                        <>
                                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                            Submit Request
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* ── Right: FAQ ── */}
                <div className="lg:col-span-5 space-y-4">

                    {/* Response time banner */}
                    <div className="flex items-center gap-3 px-4 py-3 bg-emerald-500/5 border border-emerald-500/15 rounded-2xl">
                        <span className="relative flex h-2 w-2 shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        <div>
                            <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Support Online</p>
                            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Avg. response · 24–48 hrs</p>
                        </div>
                    </div>

                    {/* FAQ Card */}
                    <div className="bg-brand-card border border-brand-border rounded-3xl p-6 relative overflow-hidden">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-px bg-gradient-to-r from-transparent via-amber-500/25 to-transparent" />

                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-9 h-9 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                <Lightbulb className="w-4 h-4 text-amber-400" />
                            </div>
                            <div>
                                <h3 className="text-sm font-black text-white uppercase tracking-tight leading-none">FAQs</h3>
                                <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Quick answers</p>
                            </div>
                        </div>

                        <div className="space-y-2">
                            {faqs.map((faq, idx) => (
                                <div
                                    key={idx}
                                    className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                                        activeFaq === idx
                                            ? 'border-emerald-500/20 bg-emerald-500/5'
                                            : 'border-white/5 bg-black/20 hover:border-white/10'
                                    }`}
                                >
                                    <button
                                        onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                                        className="w-full px-4 py-3.5 flex items-center justify-between text-left gap-3"
                                    >
                                        <span className={`text-[12px] font-black uppercase tracking-tight leading-snug transition-colors ${
                                            activeFaq === idx ? 'text-emerald-400' : 'text-slate-300'
                                        }`}>
                                            {faq.q}
                                        </span>
                                        <span className="shrink-0">
                                            {activeFaq === idx
                                                ? <Minus className="w-4 h-4 text-emerald-500" />
                                                : <Plus className="w-4 h-4 text-slate-600" />
                                            }
                                        </span>
                                    </button>
                                    {activeFaq === idx && (
                                        <div className="px-4 pb-4 border-t border-white/5 pt-3">
                                            <p className="text-[13px] text-slate-400 font-medium leading-relaxed">
                                                {faq.a}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <button className="w-full mt-4 py-3 bg-white/5 hover:bg-white/8 border border-white/5 hover:border-white/10 rounded-xl text-[9px] text-slate-500 hover:text-white font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 group">
                            View All FAQs
                            <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default CreateTicket;