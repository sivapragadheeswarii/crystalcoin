import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { LayoutDashboard, Users, Layers, Coins, ArrowDownToLine, ArrowRightLeft, History, Trophy, LifeBuoy, FileText, FileDown, Settings, BadgePlus, Briefcase, UserCircle, Database, ShieldCheck, Gift, TrendingUp, Wallet, Award, Zap } from 'lucide-react';


// Shared Components
import AnimatedNumber from '../components/shared/AnimatedNumber';

// Admin Components
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import AdminOverview from '../components/admin/AdminOverview';
import AdminPlanRequests from '../components/admin/AdminPlanRequests';
import AdminSettings from '../components/admin/AdminSettings';
import AdminUserList from '../components/admin/AdminUserList';
import AdminSupplyControl from '../components/admin/AdminSupplyControl';
import AdminPlanManagement from '../components/admin/AdminPlanManagement';
import AdminStakingManagement from '../components/admin/AdminStakingManagement';
import AdminBonusManagement from '../components/admin/AdminBonusManagement';
import AdminTickets from '../components/admin/AdminTickets';
import AdminWithdrawals from '../components/admin/AdminWithdrawals';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [globalSupply, setGlobalSupply] = useState(0);
    const [totalSupply, setTotalSupply] = useState(1000000);
    const [distributionBreakdown, setDistributionBreakdown] = useState({
        principal: 0,
        referral: 0,
        yields: 0,
        bonuses: 0
    });

    const [passwords, setPasswords] = useState({ 
        currentPassword: '', 
        newPassword: '',
        email: JSON.parse(localStorage.getItem('userInfo') || '{}').email || ''
    });
    const [passwordMsg, setPasswordMsg] = useState({ text: '', type: '' });

    const [planRequests, setPlanRequests] = useState([]);
    const [loadingRequests, setLoadingRequests] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showImageModal, setShowImageModal] = useState(false);
    const [adminMessage, setAdminMessage] = useState('');
    const [pendingCount, setPendingCount] = useState(0);
    const [requestTab, setRequestTab] = useState('pending');
    const [allUsers, setAllUsers] = useState([]);
    const [selectedUserFullDetails, setSelectedUserFullDetails] = useState(null);
    const [loadingUserDetails, setLoadingUserDetails] = useState(false);

    // New Dashboard Analytics State
    const [dashboardStats, setDashboardStats] = useState({
        stats: {
            totalUsers: 0,
            pendingInvestorsCount: 0,
            verifiedUsersCount: 0,
            totalDeposits: 0,
            totalWithdrawn: 0,
            totalReferralEarnings: 0,
            totalTickets: 0,
            openTickets: 0
        },
        distribution: { principal: 0, referral: 0, bonuses: 0, yields: 0 },
        chartData: [],
        recentTransactions: [],
        recentTickets: []
    });
    const [loadingStats, setLoadingStats] = useState(true);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const MENU_CATEGORIES = [
        {
            category: '',
            items: [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                { id: 'planRequests', label: 'Plan Requests', icon: Briefcase },
            ]
        },
        {
            category: 'Users',
            items: [
                { id: 'allUsers', label: 'User Directory', icon: UserCircle },
            ]
        },
        {
            category: 'Plans',
            items: [
                { id: 'managePlans', label: 'Manage Plans', icon: Layers },
                { id: 'manageStaking', label: 'Manage Staking', icon: ShieldCheck },
                { id: 'manageBonus', label: 'Manage Bonus', icon: Gift },
            ]
        },
        {
            category: 'Network Assets',
            items: [
                { id: 'coinSupply', label: 'Coin Supply', icon: Coins },
                { id: 'supplyControl', label: 'Supply Control', icon: Database },
            ]
        },
        {
            category: 'System',
            items: [
                { id: 'platformSettings', label: 'Profile Settings', icon: Settings },
            ]
        },
        {
            category: 'Finance Control',
            items: [
                { id: 'withdrawals', label: 'Payout Requests', icon: ArrowRightLeft },
            ]
        },
        {
            category: 'Support',
            items: [
                { id: 'manageTickets', label: 'Manage Tickets', icon: LifeBuoy },
            ]
        }
    ];


    const restrictedAction = (e) => {
        e.preventDefault();
        alert('Access Denied: This action is restricted to Super Admin protocols.');
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        setPasswordMsg({ text: '', type: '' });
        try {
            const res = await api.put('/admin/update-profile', {
                currentPassword: passwords.currentPassword,
                newPassword: passwords.newPassword,
                newEmail: passwords.email
            });

            // Update local storage with new info
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
            userInfo.email = res.data.user.email;
            localStorage.setItem('userInfo', JSON.stringify(userInfo));

            setPasswordMsg({ text: 'Profile updated successfully', type: 'success' });
            setPasswords(prev => ({ ...prev, currentPassword: '', newPassword: '' }));
        } catch (err) {
            setPasswordMsg({
                text: err.response?.data?.message || 'Error updating profile',
                type: 'error'
            });
        }
    };


    const fetchPendingCount = async () => {
        setLoadingRequests(true);
        try {
            const { data } = await api.get('/admin/plan-requests');
            const sorted = [...data].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setPlanRequests(sorted);
            const pending = data.filter(r => r.status?.toLowerCase().trim() === 'pending');
            setPendingCount(pending.length);
        } catch (error) {
            console.error("Error fetching pending count", error);
        } finally {
            setLoadingRequests(false);
        }
    };

    const fetchGlobalSupply = async () => {
        try {
            const res = await api.get('/system/coins');
            setGlobalSupply(res.data.totalCoins);
            setTotalSupply(res.data.totalSupply || 1000000);
            if (res.data.breakdown) {
                setDistributionBreakdown(res.data.breakdown);
            }
        } catch (error) {

            console.error("Error fetching global supply", error);
        }
    };

    const fetchAllUsers = async () => {
        try {
            const { data } = await api.get('/admin/all-users');
            setAllUsers(data);
        } catch (error) {
            console.error("Error fetching user directory", error);
        }
    };
    
    const fetchUserDetails = async (userId) => {
        setLoadingUserDetails(true);
        try {
            const { data } = await api.get(`/admin/user-details/${userId}`);
            setSelectedUserFullDetails(data);
        } catch (error) {
            console.error("Error fetching user details", error);
            alert("Failed to fetch user details.");
        } finally {
            setLoadingUserDetails(false);
        }
    };

    const fetchDashboardStats = async () => {
        try {
            const { data } = await api.get('/admin/dashboard-stats');
            setDashboardStats(data);
        } catch (error) {
            console.error("Error fetching dashboard stats", error);
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        fetchDashboardStats();
        fetchPendingCount();
        fetchGlobalSupply();
        fetchAllUsers();
        // fetchPlatformSettings(); // Standard admin no longer fetches this
        const interval = setInterval(() => {
            fetchDashboardStats();
            fetchPendingCount();
            fetchGlobalSupply();
            fetchAllUsers();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const handleRequestStatus = async (id, status) => {
        if (status === 'rejected' && !adminMessage) {
            alert('Please provide a reason for rejection.');
            return;
        }
        try {
            await api.put(`/admin/plan-requests/${id}`, { status, adminMessage });
            fetchPendingCount();
            fetchAllUsers();
            fetchGlobalSupply();
            setAdminMessage('');
            setSelectedRequest(null);
        } catch (error) {
            alert(error.response?.data?.message || 'Error updating request');
        }
    };

    const getBaseURL = () => {
        try {
            return api.defaults.baseURL.split('/api')[0];
        } catch (e) {
            return 'http://127.0.0.1:5001';
        }
    };

    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');

    return (
        <div className="min-h-screen bg-brand-background w-full flex text-gray-100 font-sans">
            <AdminSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                menuCategories={MENU_CATEGORIES}
                handleLogout={handleLogout}
            />

            <main className="flex-1 p-8 overflow-y-auto h-screen admin-main-content">
                {activeTab === 'overview' && (
                    <div className="animate-fade-in-up">
                        <AdminHeader
                            title="System Overview"
                            subtitle="Manage platform operations and user accounts"
                            userEmail={userInfo.email}
                            userRole={userInfo.role}
                        />
                        <AdminOverview
                            stats={dashboardStats.stats}
                            distribution={dashboardStats.distribution}
                            chartData={dashboardStats.chartData}
                            recentTransactions={dashboardStats.recentTransactions}
                            recentTickets={dashboardStats.recentTickets}
                            loading={loadingStats}
                            setActiveTab={setActiveTab}
                            setActiveModule={setActiveTab} // For compatibility if child needs it
                        />
                    </div>
                )}

                {activeTab === 'planRequests' && (
                    <AdminPlanRequests
                        planRequests={planRequests}
                        requestTab={requestTab}
                        setRequestTab={setRequestTab}
                        loadingRequests={loadingRequests}
                        selectedRequest={selectedRequest}
                        setSelectedRequest={setSelectedRequest}
                        showImageModal={showImageModal}
                        setShowImageModal={setShowImageModal}
                        adminMessage={adminMessage}
                        setAdminMessage={setAdminMessage}
                        handleRequestStatus={handleRequestStatus}
                        getBaseURL={getBaseURL}
                    />
                )}

                {activeTab === 'allUsers' && (
                    <AdminUserList
                        allUsers={allUsers}
                        pendingCount={pendingCount}
                        planRequests={planRequests}
                        fetchUserDetails={fetchUserDetails}
                        selectedUserFullDetails={selectedUserFullDetails}
                        setSelectedUserFullDetails={setSelectedUserFullDetails}
                        loadingUserDetails={loadingUserDetails}
                        setActiveTab={setActiveTab}
                    />
                )}

                {activeTab === 'platformSettings' && (
                    <AdminSettings
                        platformSettings={{}} // Unused for standard admin
                        setPlatformSettings={() => {}}
                        qrFile={null}
                        setQrFile={() => {}}
                        qrPreview={''}
                        setQrPreview={() => {}}
                        updatingSettings={false}
                        handleSettingsUpdate={restrictedAction}
                        passwords={passwords}
                        setPasswords={setPasswords}
                        handleProfileUpdate={handleProfileUpdate}
                        getBaseURL={getBaseURL}
                        settingsMsg={{}}
                        passwordMsg={passwordMsg}
                        isSuperAdmin={false}
                    />

                )}


                {activeTab === 'coinSupply' && (
                    <div className="animate-fade-in-up space-y-8 max-w-6xl">
                        <AdminHeader
                            title="Coin Supply Architecture"
                            subtitle="Global ledger distribution and reserve status"
                            userEmail={userInfo.email}
                            userRole={userInfo.role}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Total Supply */}
                            <div className="pro-card p-8 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl rounded-full -translate-y-16 translate-x-16 group-hover:bg-white/10 transition-all"></div>
                                <h3 className="text-brand-subtext text-[10px] uppercase font-black tracking-widest mb-1">Total Coin Capacity</h3>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <h4 className="text-4xl font-black text-white">{totalSupply.toLocaleString()}</h4>
                                    <span className="text-xs text-brand-subtext font-bold">Base</span>
                                </div>
                                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-white w-full opacity-20"></div>
                                </div>
                                <p className="mt-4 text-[9px] text-gray-600 uppercase font-bold tracking-tight">Hard-capped network capacity</p>
                            </div>

                            {/* Coins Sold / Distributed */}
                            <div className="pro-card p-8 relative overflow-hidden group border-l-4 border-l-brand-secondary">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-secondary/5 blur-3xl rounded-full -translate-y-16 translate-x-16 group-hover:bg-brand-secondary/10 transition-all"></div>
                                <h3 className="text-brand-subtext text-[10px] uppercase font-black tracking-widest mb-1">Coins Distributed</h3>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <h4 className="text-4xl font-black text-white">
                                        <AnimatedNumber value={totalSupply - globalSupply} />
                                    </h4>
                                    <span className="text-xs text-brand-secondary font-bold">Sold</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-brand-secondary transition-all duration-1000 shadow-[0_0_10px_rgba(79,140,255,0.5)]"
                                        style={{ width: `${((totalSupply - globalSupply) / totalSupply) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="mt-4 text-[9px] text-brand-secondary/60 font-black uppercase tracking-tight">Active liquidity in circulation</p>
                            </div>

                            {/* Remaining Reserve */}
                            <div className="pro-card p-8 relative overflow-hidden group border-l-4 border-l-brand-primary">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/5 blur-3xl rounded-full -translate-y-16 translate-x-16 group-hover:bg-brand-primary/10 transition-all"></div>
                                <h3 className="text-brand-subtext text-[10px] uppercase font-black tracking-widest mb-1">Current Reserve</h3>
                                <div className="flex items-baseline gap-2 mb-4">
                                    <h4 className="text-4xl font-black text-brand-primary">
                                        <AnimatedNumber value={globalSupply} />
                                    </h4>
                                    <span className="text-xs text-brand-primary/50 font-bold">Reserve</span>
                                </div>
                                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-brand-primary transition-all duration-1000 shadow-[0_0_10px_rgba(0,229,168,0.5)]"
                                        style={{ width: `${(globalSupply / totalSupply) * 100}%` }}
                                    ></div>
                                </div>
                                <p className="mt-4 text-[9px] text-brand-primary/60 font-black uppercase tracking-tight">Available for new network nodes</p>
                            </div>
                        </div>

                        {/* Distribution Breakdown Section */}
                        <div className="pro-card p-8">
                            <h3 className="text-white font-black uppercase tracking-[0.2em] text-[10px] mb-8 flex items-center gap-2">
                                <TrendingUp className="w-3 h-3 text-brand-primary" />
                                Reserve Distribution Analytics
                            </h3>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                {/* Principal */}
                                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                            <Wallet className="w-4 h-4 text-blue-500" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Staked Principal</p>
                                            <p className="text-white text-sm font-black">{distributionBreakdown.principal.toLocaleString()} CC</p>
                                        </div>
                                    </div>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-blue-500" 
                                            style={{ width: `${(distributionBreakdown.principal / (totalSupply - globalSupply)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Staking Yields */}
                                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-brand-primary/10 flex items-center justify-center border border-brand-primary/20">
                                            <Zap className="w-4 h-4 text-brand-primary" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-brand-subtext font-black uppercase tracking-widest">System Yields</p>
                                            <p className="text-white text-sm font-black">{distributionBreakdown.yields.toLocaleString()} CC</p>
                                        </div>
                                    </div>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-brand-primary" 
                                            style={{ width: `${(distributionBreakdown.yields / (totalSupply - globalSupply)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Referral Chain */}
                                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center border border-purple-500/20">
                                            <Users className="w-4 h-4 text-purple-500" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Referral Chain</p>
                                            <p className="text-white text-sm font-black">{distributionBreakdown.referral.toLocaleString()} CC</p>
                                        </div>
                                    </div>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-purple-500" 
                                            style={{ width: `${(distributionBreakdown.referral / (totalSupply - globalSupply)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>

                                {/* Welcome Bonuses */}
                                <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                            <Award className="w-4 h-4 text-emerald-500" />
                                        </div>
                                        <div>
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Network Bonuses</p>
                                            <p className="text-white text-sm font-black">{distributionBreakdown.bonuses.toLocaleString()} CC</p>
                                        </div>
                                    </div>
                                    <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div 
                                            className="h-full bg-emerald-500" 
                                            style={{ width: `${(distributionBreakdown.bonuses / (totalSupply - globalSupply)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 p-6 rounded-[2rem] bg-black/40 border border-[#A855F7]/10">
                                <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
                                    * Note: Reserve analytics are aggregated in real-time derived from cryptographically immutable transaction logs. Principal distribution accounts for upfront pool allocation (4x base plan).
                                </p>
                            </div>
                        </div>


                        <div className="pro-card p-12 bg-gradient-to-br from-[#121212] via-[#09090B] to-black border-[#27272A]/50">
                            <div className="flex flex-col md:flex-row items-center gap-12">
                                <div className="relative shrink-0">
                                    <div className="absolute inset-0 bg-brand-primary/10 blur-[50px] rounded-full animate-pulse"></div>
                                    <svg className="w-48 h-48 transform -rotate-90 relative z-10">
                                        <circle cx="50%" cy="50%" r="45%" className="stroke-white/5 fill-transparent" strokeWidth="12" />
                                        <circle
                                            cx="50%" cy="50%" r="45%"
                                            className="stroke-brand-primary fill-transparent"
                                            strokeWidth="12"
                                            strokeDasharray="283"
                                            strokeDashoffset={283 - (283 * ((totalSupply - globalSupply) / totalSupply))}
                                            strokeLinecap="round"
                                            style={{ transition: 'stroke-dashoffset 2s ease-out' }}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                        <span className="text-2xl font-black text-white">{(((totalSupply - globalSupply) / totalSupply) * 100).toFixed(1)}%</span>
                                        <span className="text-[8px] text-brand-subtext font-black uppercase tracking-widest">Distributed</span>
                                    </div>
                                </div>
                                <div className="flex-1 space-y-6">
                                    <div>
                                        <h4 className="text-white font-black uppercase tracking-[0.2em] text-sm mb-4">Protocol Distribution Integrity</h4>
                                        <p className="text-gray-400 text-xs leading-relaxed font-medium">
                                            All coin distributions are cryptographically secured and bound to verified computational nodes.
                                            The current reserve of <span className="text-brand-primary font-bold">{globalSupply?.toLocaleString()} coins</span> is
                                            available for acquisition by authorized participants within the network parameters.
                                        </p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">Burn Mechanism</p>
                                            <p className="text-white text-xs font-black">Inactive (v1.0)</p>
                                        </div>
                                        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">Circulating Logic</p>
                                            <p className="text-white text-xs font-black">Staked (1-3Y)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'supplyControl' && (
                    <AdminSupplyControl
                        globalSupply={globalSupply}
                        totalSupply={totalSupply}
                        fetchGlobalSupply={fetchGlobalSupply}
                    />
                )}

                {activeTab === 'managePlans' && (
                    <AdminPlanManagement />
                )}
                {activeTab === 'manageStaking' && (
                    <AdminStakingManagement />
                )}
                {activeTab === 'manageBonus' && (
                    <AdminBonusManagement />
                )}
                {activeTab === 'manageTickets' && (
                    <AdminTickets />
                )}
                {activeTab === 'withdrawals' && (
                    <AdminWithdrawals />
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
