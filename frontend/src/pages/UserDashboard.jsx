import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import {
    LayoutDashboard, History, Users, Trophy, LifeBuoy,
    Settings, LogOut, Briefcase, Boxes, WalletCards, LineChart,
    ArrowRightLeft, Link2, Network, Gift, Headset, UserCircle, Bell, FileText, Wallet
} from 'lucide-react';

// Shared Components
import AnimatedNumber from '../components/shared/AnimatedNumber';

// User Components
import UserSidebar from '../components/user/UserSidebar';
import UserHeader from '../components/user/UserHeader';
import UserOverview from '../components/user/UserOverview';
import AvailablePacks from '../components/user/AvailablePacks';
import MyInvestments from '../components/user/MyInvestments';
import UserWallet from '../components/user/UserWallet';
import PayoutWallet from '../components/user/PayoutWallet';
import Transactions from '../components/user/Transactions';
import UserRewards from '../components/user/UserRewards';
import UserNotifications from '../components/user/UserNotifications';
import PurchaseModal from '../components/user/PurchaseModal';
import DirectReferrals from '../components/user/DirectReferrals';
import TeamNetwork from '../components/user/TeamNetwork';
import CreateTicket from '../components/user/CreateTicket';
import MyTickets from '../components/user/MyTickets';
import WithdrawSection from '../components/user/WithdrawSection';
import UserSettings from '../components/user/UserSettings';

const UserDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [globalCoins, setGlobalCoins] = useState(0);
    const [totalSupply, setTotalSupply] = useState(1000000);
    const [loadingPack, setLoadingPack] = useState(false);
    const [showPurchaseModal, setShowPurchaseModal] = useState(false);
    const [selectedPack, setSelectedPack] = useState(null);
    const [purchaseStep, setPurchaseStep] = useState(1);
    const [selectedDuration, setSelectedDuration] = useState(null);
    const [paypalId, setPaypalId] = useState('');
    const [kycDetails, setKycDetails] = useState('');
    const [screenshot, setScreenshot] = useState(null);
    const [myRequests, setMyRequests] = useState([]);
    const [myInvestments, setMyInvestments] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loadingRequests, setLoadingRequests] = useState(false);
    const [loadingInvestments, setLoadingInvestments] = useState(false);
    const [loadingTransactions, setLoadingTransactions] = useState(false);
    const [systemSettings, setSystemSettings] = useState({ adminQR: '', adminUPI: '' });
    const [userInfo, setUserInfo] = useState(JSON.parse(localStorage.getItem('userInfo')));
    const [plans, setPlans] = useState([]);
    const [stakingPlans, setStakingPlans] = useState([]);

    const fetchProfile = async () => {
        try {
            const { data } = await api.get('/auth/me');
            const updatedUser = { ...userInfo, ...data };
            setUserInfo(updatedUser);
            localStorage.setItem('userInfo', JSON.stringify(updatedUser));
        } catch (error) {
            console.error("Failed to sync profile", error);
        }
    };

    const fetchGlobalCoins = async () => {
        try {
            const { data } = await api.get('/system/coins');
            setGlobalCoins(data.totalCoins);
            setTotalSupply(data.totalSupply || 1000000);
        } catch (error) {
            console.error("Failed to fetch global coins", error);
        }
    };

    const fetchMyRequests = async (isSilent = false) => {
        if (!isSilent) setLoadingRequests(true);
        try {
            const { data } = await api.get('/system/my-plan-requests');
            setMyRequests(data);
        } catch (error) {
            console.error("Failed to fetch my requests", error);
        } finally {
            if (!isSilent) setLoadingRequests(false);
        }
    };

    const fetchMyInvestments = async (isSilent = false) => {
        if (!isSilent) setLoadingInvestments(true);
        try {
            const { data } = await api.get('/system/my-investments');
            setMyInvestments(data);
        } catch (error) {
            console.error("Failed to fetch my investments", error);
        } finally {
            if (!isSilent) setLoadingInvestments(false);
        }
    };

    const fetchSystemSettings = async () => {
        try {
            const { data } = await api.get('/system/settings');
            setSystemSettings(data);
        } catch (error) {
            console.error("Failed to fetch system settings", error);
        }
    };

    const fetchMyTransactions = async (isSilent = false) => {
        if (!isSilent) setLoadingTransactions(true);
        try {
            const { data } = await api.get('/system/my-transactions');
            setTransactions(data);
        } catch (error) {
            console.error("Failed to fetch transactions", error);
        } finally {
            if (!isSilent) setLoadingTransactions(false);
        }
    };

    const fetchPlans = async () => {
        try {
            const { data } = await api.get('/plans');
            setPlans(data.map(p => p.amount));
        } catch (error) {
            console.error("Failed to fetch plans", error);
        }
    };

    const fetchStakingPlans = async () => {
        try {
            const { data } = await api.get('/staking-plans');
            setStakingPlans(data);
        } catch (error) {
            console.error("Failed to fetch staking plans", error);
        }
    };

    const fetchNotifications = async () => {
        try {
            const { data } = await api.get('/notifications');
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        }
    };

    const [unreadTicketsCount, setUnreadTicketsCount] = useState(0);

    const fetchUnreadTicketsCount = async () => {
        try {
            const { data } = await api.get('/tickets/my-tickets');
            const count = data.filter(t => t.status === 'Answered' && !t.isReadByUser).length;
            setUnreadTicketsCount(count);
        } catch (error) {
            console.error('Error fetching unread tickets count:', error);
        }
    };

    useEffect(() => {
        // Initial Full Load
        fetchProfile();
        fetchGlobalCoins();
        fetchMyRequests();
        fetchMyInvestments();
        fetchSystemSettings();
        fetchMyTransactions();
        fetchPlans();
        fetchStakingPlans();
        fetchNotifications();
        fetchUnreadTicketsCount();

        // High Priority Silent Refresh (10s) - Only dynamic data
        const fastInterval = setInterval(() => {
            fetchProfile(); // User profile (balances)
            fetchGlobalCoins(); // Distribution stats
            fetchNotifications(); // New alerts
            fetchUnreadTicketsCount(); // Check for new ticket replies
        }, 10000);

        // Lower Priority Silent Refresh (30s) - Semi-active data
        const mediumInterval = setInterval(() => {
            fetchMyRequests(true);
            fetchMyInvestments(true);
            fetchMyTransactions(true);
        }, 30000);

        return () => {
            clearInterval(fastInterval);
            clearInterval(mediumInterval);
        };
    }, []);

    const handleInvest = (amount) => {
        setSelectedPack(amount);
        setSelectedDuration(null);
        setPurchaseStep(1);
        setShowPurchaseModal(true);
    };

    const submitPackRequest = async () => {
        if (!paypalId) return alert("Please provide your SafePal UPI ID.");
        if (!screenshot) return alert("Please upload the payment screenshot as evidence.");

        setLoadingPack(true);
        try {
            const formData = new FormData();
            formData.append('planAmount', selectedPack);
            formData.append('stakingYears', selectedDuration);
            formData.append('paypalId', paypalId);
            formData.append('kycDetails', kycDetails);
            formData.append('screenshot', screenshot);

            const { data } = await api.post('/system/plan-request', formData);
            alert(data.message);
            setShowPurchaseModal(false);
            setPaypalId('');
            setScreenshot(null);
            fetchMyRequests();
            fetchMyInvestments();
        } catch (error) {
            alert(error.response?.data?.message || 'Error submitting plan request');
        } finally {
            setLoadingPack(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const MENU_CATEGORIES = [
        {
            category: '',
            items: [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
            ]
        },
        {
            category: 'Investment Hub',
            items: [
                { id: 'availablePacks', label: 'Available Packs', icon: Boxes },
                { id: 'investments', label: 'My Investments', icon: WalletCards },
            ]
        },
        {
            category: 'Wallet Management',
            items: [
                { id: 'myWallet', label: 'Earning Wallet', icon: WalletCards },
                { id: 'walletBalance', label: 'Payout Wallet', icon: Wallet },
                { id: 'transactions', label: 'Transactions', icon: History },
            ]
        },
        {
            category: 'Payout Hub',
            items: [
                { id: 'withdrawals', label: 'Withdraw Funds', icon: Wallet },
            ]
        },
        {
            category: 'Network & Rewards',
            items: [
                { id: 'direct', label: 'My Referrals', icon: Users },
                { id: 'team', label: 'My Team Tree', icon: Network },
                { id: 'rewards', label: 'My Rewards', icon: Gift },
            ]
        },
        {
            category: 'Account & System',
            items: [
                { id: 'profile', label: 'Profile & Settings', icon: UserCircle },
            ]
        },
        {
            category: 'Support Hub',
            items: [
                { id: 'createTicket', label: 'Contact Support', icon: Headset },
                { id: 'myTickets', label: 'Support History', icon: LifeBuoy, badge: unreadTicketsCount },
            ]
        }
    ];

    const currentTab = MENU_CATEGORIES.flatMap(cat => cat.items).find(t => t.id === activeTab);

    return (
        <div className="flex h-screen bg-brand-background overflow-hidden font-sans text-slate-200 selection:bg-brand-primary/30">
            <UserSidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                menuCategories={MENU_CATEGORIES}
                handleLogout={handleLogout}
            />

            <main className="flex-1 overflow-y-auto relative z-10 custom-scrollbar bg-brand-background">
                <UserHeader
                    activeTabLabel={currentTab?.label || 'Dashboard'}
                    userName={userInfo?.name}
                    userId={userInfo?.userId}
                    referralCode={userInfo?.referralCode}
                    joinedAt={userInfo?.createdAt}
                    notifications={notifications}
                    setActiveTab={setActiveTab}
                />

                <div className="content-container pb-20">
                    {activeTab === 'overview' && (
                        <UserOverview
                            userInfo={userInfo}
                            myRequests={myRequests}
                            myInvestments={myInvestments}
                            globalCoins={globalCoins}
                            totalSupply={totalSupply}
                            setActiveTab={setActiveTab}
                            transactions={transactions}
                        />
                    )}

                    {activeTab === 'availablePacks' && (
                        <AvailablePacks
                            plans={plans}
                            handleInvest={handleInvest}
                        />
                    )}

                    {activeTab === 'investments' && (
                        <MyInvestments
                            myInvestments={myInvestments}
                            myRequests={myRequests}
                            loadingInvestments={loadingInvestments}
                            loadingRequests={loadingRequests}
                            transactions={transactions}
                            stakingPlans={stakingPlans}
                            setActiveTab={setActiveTab}
                        />
                    )}


                    {activeTab === 'myWallet' && (
                        <UserWallet
                            userInfo={userInfo}
                            transactions={transactions}
                            loadingTransactions={loadingTransactions}
                            setActiveTab={setActiveTab}
                            fetchProfile={fetchProfile}
                        />
                    )}

                    {activeTab === 'walletBalance' && (
                        <PayoutWallet 
                            userInfo={userInfo}
                            setActiveTab={setActiveTab}
                        />
                    )}

                    {activeTab === 'rewards' && (
                        <UserRewards
                            userInfo={userInfo}
                            transactions={transactions}
                            loadingTransactions={loadingTransactions}
                        />
                    )}

                    {activeTab === 'notifications' && (
                        <UserNotifications
                            notifications={notifications}
                            setNotifications={setNotifications}
                            fetchNotifications={fetchNotifications}
                        />
                    )}

                    {activeTab === 'direct' && (
                        <DirectReferrals />
                    )}

                    {activeTab === 'team' && (
                        <TeamNetwork />
                    )}

                    {activeTab === 'createTicket' && (
                        <CreateTicket setActiveTab={setActiveTab} userInfo={userInfo} />
                    )}

                    {activeTab === 'myTickets' && (
                        <MyTickets userInfo={userInfo} setActiveTab={setActiveTab} />
                    )}

                    {['withdrawals', 'withdrawalWallet', 'withdrawRequest', 'withdrawHistory'].includes(activeTab) && (
                        <WithdrawSection userInfo={userInfo} fetchProfile={fetchProfile} />
                    )}

                    {activeTab === 'transactions' && (
                        <Transactions
                            transactions={transactions}
                            loadingTransactions={loadingTransactions}
                        />
                    )}

                    {activeTab === 'profile' && (
                        <UserSettings userInfo={userInfo} fetchProfile={fetchProfile} />
                    )}

                    {/* Placeholder content for other modules */}
                    {!['overview', 'availablePacks', 'investments', 'myWallet', 'walletBalance', 'rewards', 'notifications', 'direct', 'team', 'createTicket', 'myTickets', 'withdrawals', 'withdrawalWallet', 'withdrawRequest', 'withdrawHistory', 'transactions', 'profile'].includes(activeTab) && (
                        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8">
                            <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mb-6">
                                {currentTab?.icon && <currentTab.icon className="w-10 h-10 text-slate-600" />}
                            </div>
                            <h3 className="text-xl font-black text-white uppercase tracking-tight mb-2">{currentTab?.label} Section</h3>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Portal module is currently under maintenance or being synchronized.</p>
                        </div>
                    )}
                </div>
            </main>

            <PurchaseModal
                showPurchaseModal={showPurchaseModal}
                setShowPurchaseModal={setShowPurchaseModal}
                purchaseStep={purchaseStep}
                setPurchaseStep={setPurchaseStep}
                selectedPack={selectedPack}
                selectedDuration={selectedDuration}
                setSelectedDuration={setSelectedDuration}
                paypalId={paypalId}
                setPaypalId={setPaypalId}
                kycDetails={kycDetails}
                setKycDetails={setKycDetails}
                screenshot={screenshot}
                setScreenshot={setScreenshot}
                systemSettings={systemSettings}
                submitPackRequest={submitPackRequest}
                loadingPack={loadingPack}
                stakingPlans={stakingPlans}
            />
        </div>
    );
};

export default UserDashboard;




