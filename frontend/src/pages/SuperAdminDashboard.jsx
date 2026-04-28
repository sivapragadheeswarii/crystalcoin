import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { LayoutDashboard, Users, Layers, Coins, Briefcase, UserCircle, Database, ShieldCheck, Gift, Settings, ShieldAlert, UserPlus, UserMinus, Shield, TrendingUp, Wallet, Award, Zap } from 'lucide-react';


// Shared Components
import AnimatedNumber from '../components/shared/AnimatedNumber';

// Admin/SuperAdmin Components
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
import AdminManagement from '../components/superadmin/AdminManagement';

const SuperAdminDashboard = () => {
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
    const [planRequests, setPlanRequests] = useState([]);

    const [loadingRequests, setLoadingRequests] = useState(false);
    const [allUsers, setAllUsers] = useState([]);
    const [admins, setAdmins] = useState([]);
    const [platformSettings, setPlatformSettings] = useState({ adminUPI: '', adminQR: '' });
    const [qrFile, setQrFile] = useState(null);
    const [qrPreview, setQrPreview] = useState('');
    const [updatingSettings, setUpdatingSettings] = useState(false);
    const [settingsMsg, setSettingsMsg] = useState({ text: '', type: '' });
    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        email: JSON.parse(localStorage.getItem('userInfo') || '{}').email || ''
    });
    const [passwordMsg, setPasswordMsg] = useState({ text: '', type: '' });
    const [pendingCount, setPendingCount] = useState(0);
    const [requestTab, setRequestTab] = useState('pending');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [showImageModal, setShowImageModal] = useState(false);
    const [adminMessage, setAdminMessage] = useState('');

    const [userInfo] = useState(JSON.parse(localStorage.getItem('userInfo') || '{}'));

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
            category: 'Super Control',
            items: [
                { id: 'overview', label: 'Dashboard Overview', icon: ShieldAlert },
                { id: 'adminManagement', label: 'Manage Admins', icon: Shield },
            ]
        },
        {
            category: 'Operations',
            items: [
                { id: 'planRequests', label: 'Plan Requests', icon: Briefcase },
                { id: 'allUsers', label: 'User Directory', icon: UserCircle },
            ]
        },
        {
            category: 'System Config',
            items: [
                { id: 'coinSupply', label: 'Global Coin Status', icon: Coins },
                { id: 'supplyControl', label: 'Manage Coin Supply', icon: Database },
                { id: 'platformSettings', label: 'System Settings', icon: Settings },
            ]
        },
        {
            category: 'Asset Management',
            items: [
                { id: 'managePlans', label: 'Investment Plans', icon: Layers },
                { id: 'manageStaking', label: 'Staking Settings', icon: ShieldCheck },
                { id: 'manageBonus', label: 'Bonus Settings', icon: Gift },
            ]
        }
    ];

    const fetchAdmins = async () => {
        try {
            const { data } = await api.get('/super/admins');
            setAdmins(data);
        } catch (error) {
            console.error("Error fetching admins", error);
        }
    };

    const fetchAllUsers = async () => {
        try {
            const { data } = await api.get('/super/all-users');
            setAllUsers(data);
        } catch (error) {
            console.error("Error fetching user directory", error);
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

    const fetchPlatformSettings = async () => {
        try {
            const res = await api.get('/system/settings');
            setPlatformSettings({
                adminUPI: res.data.adminUPI,
                adminQR: res.data.adminQR
            });
            setQrPreview(res.data.adminQR);
        } catch (err) {
            console.error('Error fetching platform settings:', err);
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

    const handleSettingsUpdate = async (e) => {
        e.preventDefault();
        setUpdatingSettings(true);
        setSettingsMsg({ text: '', type: '' });

        try {
            const formData = new FormData();
            formData.append('adminUPI', platformSettings.adminUPI);
            if (qrFile) {
                formData.append('adminQR', qrFile);
            }

            // Using /super/settings for Super Admin
            const res = await api.post('/super/settings', formData);

            setSettingsMsg({ text: res.data.message, type: 'success' });
            setPlatformSettings({
                adminUPI: res.data.system.adminUPI,
                adminQR: res.data.system.adminQR
            });9
            setQrPreview(res.data.system.adminQR);
            setQrFile(null);
        } catch (err) {
            console.error('Settings update error:', err);
            setSettingsMsg({
                text: err.response?.data?.message || err.message || 'Error updating settings',
                type: 'error'
            });
        } finally {
            setUpdatingSettings(false);
        }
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


    const getBaseURL = () => {
        try {
            return api.defaults.baseURL.split('/api')[0];
        } catch (e) {
            return 'http://127.0.0.1:5001';
        }
    };

    useEffect(() => {
        fetchDashboardStats();
        fetchAdmins();
        fetchAllUsers();
        fetchGlobalSupply();
        fetchPlatformSettings();
        const interval = setInterval(() => {
            fetchDashboardStats();
            fetchAdmins();
            fetchAllUsers();
            fetchGlobalSupply();
            fetchPendingCount();
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-brand-background w-full flex text-gray-100 font-sans">
            <AdminSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                menuCategories={MENU_CATEGORIES}
                handleLogout={handleLogout}
            />

            <main className="flex-1 p-8 overflow-y-auto h-screen admin-main-content">
                <div className="mb-8 flex justify-between items-center">
                    <div>
                        <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-brand-primary">Super Admin Mode</h2>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tight">System Core Dashboard</h1>
                    </div>
                </div>

                {activeTab === 'overview' && (
                    <div className="animate-fade-in-up">
                        <AdminOverview
                            stats={dashboardStats.stats}
                            distribution={dashboardStats.distribution}
                            chartData={dashboardStats.chartData}
                            recentTransactions={dashboardStats.recentTransactions}
                            recentTickets={dashboardStats.recentTickets}
                            loading={loadingStats}
                            setActiveTab={setActiveTab}
                        />
                    </div>
                )}

                {activeTab === 'adminManagement' && (
                    <AdminManagement
                        admins={admins}
                        allUsers={allUsers}
                        refreshData={() => { fetchAdmins(); fetchAllUsers(); }}
                    />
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

                {/* Other tabs leverage existing Admin components */}
                {activeTab === 'allUsers' && (
                    <AdminUserList
                        allUsers={allUsers}
                        setActiveTab={setActiveTab}
                    />
                )}

                {activeTab === 'coinSupply' && (
                    <div className="animate-fade-in-up space-y-8">
                        {/* Simplified Supply View */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="pro-card p-8 border-l-4 border-l-brand-primary">
                                <h3 className="text-brand-subtext text-[10px] uppercase font-black tracking-widest mb-1">Coin Reserve</h3>
                                <h4 className="text-4xl font-black text-white">{globalSupply.toLocaleString()}</h4>
                                <p className="mt-2 text-[9px] text-brand-primary font-bold uppercase">Ready for distribution</p>
                            </div>
                            <div className="pro-card p-8 border-l-4 border-l-[#F7931A]">
                                <h3 className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Total Supply</h3>
                                <h4 className="text-4xl font-black text-white">{totalSupply.toLocaleString()}</h4>
                                <p className="mt-2 text-[9px] text-[#F7931A] font-bold uppercase">Platform Hardcap</p>
                            </div>
                            <div className="pro-card p-8 border-l-4 border-l-blue-500">
                                <h3 className="text-gray-500 text-[10px] uppercase font-black tracking-widest mb-1">Total Sold / Used</h3>
                                <h4 className="text-4xl font-black text-white">{(totalSupply - globalSupply).toLocaleString()}</h4>
                                <p className="mt-2 text-[9px] text-blue-500 font-bold uppercase">Successfully Distributed</p>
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
                                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">Active Investments</p>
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
                                            <p className="text-[9px] text-brand-subtext font-black uppercase tracking-widest">Monthly Rewards</p>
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
                        </div>
                    </div>
                )}


                {activeTab === 'supplyControl' && <AdminSupplyControl globalSupply={globalSupply} totalSupply={totalSupply} fetchGlobalSupply={fetchGlobalSupply} />}
                {activeTab === 'managePlans' && <AdminPlanManagement />}
                {activeTab === 'manageStaking' && <AdminStakingManagement />}
                {activeTab === 'manageBonus' && <AdminBonusManagement />}

                {activeTab === 'platformSettings' && (
                    <AdminSettings
                        platformSettings={platformSettings}
                        setPlatformSettings={setPlatformSettings}
                        qrFile={qrFile}
                        setQrFile={setQrFile}
                        qrPreview={qrPreview}
                        setQrPreview={setQrPreview}
                        updatingSettings={updatingSettings}
                        handleSettingsUpdate={handleSettingsUpdate}
                        passwords={passwords}
                        setPasswords={setPasswords}
                        handleProfileUpdate={handleProfileUpdate}

                        getBaseURL={getBaseURL}
                        settingsMsg={settingsMsg}
                        passwordMsg={passwordMsg}
                        isSuperAdmin={true}
                    />

                )}
            </main>
        </div>
    );
};

export default SuperAdminDashboard;
