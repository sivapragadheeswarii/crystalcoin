import React from 'react';
import { Eye, CheckCircle, ShieldAlert, XCircle } from 'lucide-react';

const AdminPlanRequests = ({
    planRequests,
    requestTab,
    setRequestTab,
    loadingRequests,
    selectedRequest,
    setSelectedRequest,
    showImageModal,
    setShowImageModal,
    adminMessage,
    setAdminMessage,
    handleRequestStatus,
    getBaseURL
}) => {
    return (
        <div className="animate-fade-in-up">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-white uppercase tracking-tight">Investment Plan Requests</h2>
                    <p className="text-gray-400 mt-1 uppercase text-xs font-bold tracking-widest">Verify and approve user investment plans</p>
                </div>
            </header>

            <div className="flex gap-4 mb-8">
                {['pending', 'approved', 'rejected'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setRequestTab(tab)}
                        className={`px-8 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all border ${requestTab === tab
                                ? 'bg-brand-primary text-brand-background border-brand-primary shadow-[0_0_20px_rgba(0,229,168,0.2)]'
                                : 'bg-brand-card/50 text-brand-subtext border-brand-border hover:text-white'
                            }`}
                    >
                        {tab} Requests
                    </button>
                ))}
            </div>

            <div className="pro-card overflow-hidden border border-brand-border">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-brand-border text-brand-subtext text-[10px] uppercase tracking-widest font-bold">
                                <th className="px-6 py-4">User Details</th>
                                <th className="px-6 py-4">Selected Plan</th>
                                <th className="px-6 py-4">PayPal ID</th>
                                <th className="px-6 py-4">Proof</th>
                                {requestTab !== 'pending' && <th className="px-6 py-4">Reason</th>}
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#27272A]">
                            {loadingRequests ? (
                                <tr><td colSpan="6" className="text-center py-12 text-gray-500 font-mono italic">Loading requests...</td></tr>
                            ) : planRequests.filter(r => r.status === requestTab).length === 0 ? (
                                <tr><td colSpan="6" className="text-center py-12 text-gray-500 uppercase tracking-widest text-[10px] font-bold">No {requestTab} requests found.</td></tr>
                            ) : planRequests.filter(r => r.status === requestTab).map((req) => (
                                <tr key={req._id} className="hover:bg-[#18181B]/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-white font-medium">{req.user?.name || 'Unknown User'}</span>
                                            <span className="text-[10px] text-brand-primary font-mono font-bold tracking-tight">ID: {req.user?.userId || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-white font-black">{req.planAmount?.toLocaleString() || '0'} USDT</span>
                                            <span className="text-[9px] text-brand-primary font-bold uppercase tracking-tight">{req.stakingYears || '?'} Year Staking Duration</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="text-gray-300 font-mono text-xs">{req.paypalId}</span>
                                            {req.kycDetails && (
                                                <span className="text-[9px] text-gray-500 truncate max-w-[150px]" title={req.kycDetails}>KYC: {req.kycDetails}</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button
                                            onClick={() => { setSelectedRequest(req); setShowImageModal(true); }}
                                            className="flex items-center text-brand-primary group-hover:underline text-[10px] font-black uppercase tracking-tighter"
                                        >
                                            <Eye className="w-4 h-4 mr-1" /> View proof
                                        </button>
                                    </td>
                                    {requestTab !== 'pending' && (
                                        <td className="px-6 py-4">
                                            <span className="text-xs text-gray-400 font-medium italic">"{req.adminMessage || 'No message provided'}"</span>
                                        </td>
                                    )}
                                    <td className="px-6 py-4 text-center">
                                        {req.status !== 'approved' ? (
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => { setSelectedRequest(req); setAdminMessage(req.adminMessage || ''); }}
                                                    className="p-2.5 bg-brand-primary/10 hover:bg-brand-primary/30 text-brand-primary rounded-xl border border-brand-primary/20 transition-all"
                                                    title="Review & Approve"
                                                >
                                                    <CheckCircle className="w-5 h-5" />
                                                </button>
                                            </div>
                                        ) : (
                                            <span className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-tighter border bg-brand-primary/10 text-brand-primary border-brand-primary/20">
                                                {req.status}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Process Request Modal */}
            {selectedRequest && !showImageModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-brand-background border border-brand-border w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl shadow-brand-primary/5">
                        <div className="p-8">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center">
                                    <div className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center mr-4 border border-brand-primary/20">
                                        <ShieldAlert className="text-brand-primary w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-white tracking-tight">Review & Approve</h3>
                                        <p className="text-brand-subtext text-xs font-medium">Check payment and approve plan</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSelectedRequest(null)}
                                    className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-white/5 hover:text-white transition-all"
                                >
                                    <XCircle className="w-6 h-6" />
                                </button>
                            </div>

                            <div className="space-y-4 mb-8">
                                <div className="bg-brand-card/50 p-5 rounded-2xl border border-brand-border flex justify-between items-center">
                                    <div>
                                        <p className="text-[10px] text-brand-subtext uppercase font-black tracking-widest mb-1">User & ID</p>
                                        <p className="text-white font-bold">{selectedRequest.user?.name}</p>
                                        <p className="text-[10px] text-brand-primary font-mono font-black italic">{selectedRequest.user?.userId}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] text-brand-subtext uppercase font-black tracking-widest mb-1">Plan & Duration</p>
                                        <p className="text-white font-black">{selectedRequest.planAmount.toLocaleString()} USDT</p>
                                        <p className="text-[10px] text-brand-primary font-bold uppercase mt-1">{selectedRequest.stakingYears} Year Staking</p>
                                    </div>
                                </div>

                                <div className="bg-brand-card/50 p-5 rounded-2xl border border-brand-border">
                                    <div className="mb-4">
                                        <p className="text-[10px] text-brand-subtext uppercase font-black tracking-widest mb-1">PayPal Identification</p>
                                        <p className="text-white font-mono text-sm">{selectedRequest.paypalId}</p>
                                    </div>
                                    {selectedRequest.kycDetails && (
                                        <div>
                                            <p className="text-[10px] text-brand-subtext uppercase font-black tracking-widest mb-1">KYC Information</p>
                                            <p className="text-gray-300 text-xs font-medium leading-relaxed">{selectedRequest.kycDetails}</p>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-[10px] text-brand-subtext uppercase font-black tracking-widest mb-3 ml-1">Admin Resolution Note</label>
                                    <textarea
                                        value={adminMessage}
                                        onChange={(e) => setAdminMessage(e.target.value)}
                                        placeholder="Enter approval note or rejection reason..."
                                        className="w-full bg-brand-background border border-brand-border rounded-2xl p-4 text-sm text-white focus:outline-none focus:border-brand-primary/30 transition-all min-h-[100px]"
                                    />
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => handleRequestStatus(selectedRequest._id, 'approved')}
                                    className="flex-1 py-4 bg-brand-primary text-brand-background font-black uppercase tracking-widest text-[10px] rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-brand-primary/10"
                                >
                                    Approve Access
                                </button>
                                <button
                                    onClick={() => handleRequestStatus(selectedRequest._id, 'rejected')}
                                    className="flex-1 py-4 bg-red-500 text-white font-black uppercase tracking-widest text-[10px] rounded-2xl hover:opacity-90 transition-all shadow-lg shadow-red-500/10"
                                >
                                    Reject Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Proof View Modal */}
            {selectedRequest && showImageModal && (
                <div className="fixed inset-0 bg-black/95 backdrop-blur-xl z-[110] flex flex-col items-center justify-center p-6 animate-fade-in">
                    <button
                        onClick={() => setShowImageModal(false)}
                        className="absolute top-8 right-8 w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-white hover:bg-white/10 transition-all border border-white/5"
                    >
                        <XCircle className="w-8 h-8" />
                    </button>

                    <div className="max-w-[90vw] max-h-[70vh] overflow-auto rounded-[2rem] border-4 border-white/5 shadow-2xl shadow-black relative group">
                        <img
                            src={`${getBaseURL()}/${selectedRequest.screenshot.replace(/\\/g, '/')}`}
                            alt="Payment Proof"
                            className="object-contain max-w-full"
                        />
                    </div>

                    <div className="mt-12 flex flex-col items-center gap-6">
                        <div className="text-center">
                            <h4 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Payment Verification</h4>
                            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Verify the transaction screenshot carefully</p>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={() => setShowImageModal(false)}
                                className="px-8 py-3 bg-white/5 text-gray-400 font-black text-[10px] uppercase tracking-[0.2em] rounded-xl border border-white/5 hover:text-white transition-all"
                            >
                                Back to Dashboard
                            </button>
                            <a
                                href={`${getBaseURL()}/${selectedRequest.screenshot.replace(/\\/g, '/')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="px-8 py-3 bg-brand-primary text-brand-background font-black text-[10px] uppercase tracking-[0.2em] rounded-xl hover:shadow-[0_0_20px_rgba(0,229,168,0.3)] transition-all"
                            >
                                Open Original File
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPlanRequests;
