// src/components/BrandDashboard.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaBuilding,
    FaHandshake,
    FaMoneyBillWave,
    FaUserFriends,
    FaChartPie,
    FaBell,
    FaSpinner,
    FaSync,
    FaExclamationTriangle,
    FaCalendarAlt,
    FaChartBar,
    FaStar,
    FaClock,
    FaCheckCircle,
    FaListAlt,
    FaBullseye,
    FaRocket,
    FaPercentage,
    FaCalendarCheck,
    FaClipboardCheck,
    FaTags,
    FaFilter,
    FaSearch,
    FaUsers,
    FaInstagram,
    FaYoutube,
    FaTiktok,
    FaTwitter,
    FaFacebook,
    FaLinkedin
} from 'react-icons/fa';
import { MdDashboard, MdTrendingUp, MdInsights } from 'react-icons/md';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import Sidebar from '../Sidebar';

const BrandDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [dashboardData, setDashboardData] = useState(null);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [selectedPeriod, setSelectedPeriod] = useState('30d');

    const fetchDashboardData = async (isRefresh = false) => {
        try {
            if (!isRefresh) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }
            setError(null);

            // Fetch dashboard data
            const dashboardResponse = await axiosInstance.get('/auth/v1/brand/dashboard');
            const analyticsResponse = await axiosInstance.get(`/auth/v1/brand/analytics?period=${selectedPeriod}`);

            console.log('Brand Dashboard Data:', dashboardResponse.data);
            console.log('Brand Analytics Data:', analyticsResponse.data);

            setDashboardData(dashboardResponse.data?.data || {});
            setAnalyticsData(analyticsResponse.data || {});

        } catch (err) {
            console.error('Error fetching brand dashboard data:', err);
            setError(err.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [selectedPeriod]);

    const handleRefresh = () => {
        fetchDashboardData(true);
    };

    const handlePeriodChange = (period) => {
        setSelectedPeriod(period);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount, currency = 'INR') => {
        if (!amount) return `${currency} 0`;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    };

    const formatNumber = (num) => {
        return num?.toLocaleString() || '0';
    };

    const getStatusColor = (status) => {
        const colors = {
            'completed': 'bg-green-100 text-green-700',
            'in_progress': 'bg-blue-100 text-blue-700',
            'pending': 'bg-orange-100 text-orange-700',
            'accepted': 'bg-purple-100 text-purple-700',
            'rejected': 'bg-red-100 text-red-700',
            'cancelled': 'bg-gray-100 text-gray-700',
            'Active': 'bg-green-100 text-green-700',
            'Pending': 'bg-orange-100 text-orange-700',
            'Blocked': 'bg-red-100 text-red-700',
            'Verified': 'bg-blue-100 text-blue-700'
        };
        return colors[status] || 'bg-gray-100 text-gray-700';
    };

    const getPlatformIcon = (platform) => {
        const icons = {
            'Instagram': <FaInstagram className="text-pink-500" />,
            'YouTube': <FaYoutube className="text-red-500" />,
            'TikTok': <FaTiktok className="text-black" />,
            'Twitter': <FaTwitter className="text-blue-400" />,
            'Facebook': <FaFacebook className="text-blue-600" />,
            'LinkedIn': <FaLinkedin className="text-blue-700" />
        };
        return icons[platform] || <FaUsers className="text-gray-500" />;
    };

    if (loading && !refreshing) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                    <p className="text-blue-600">Loading your brand dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-blue-200">
                    <FaExclamationTriangle className="text-5xl text-blue-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Dashboard</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition flex items-center gap-2 mx-auto"
                    >
                        <FaSync /> Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
            {/* Sidebar */}
            <Sidebar
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                userType="BRAND"
            />

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-6 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-4 mb-2">
                            {dashboardData?.brand?.logo && (
                                <img
                                    src={dashboardData.brand.logo}
                                    alt={dashboardData.brand.brandName}
                                    className="w-12 h-12 rounded-xl object-cover border-2 border-blue-100"
                                />
                            )}
                            <div>
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                    <span className="bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">
                                        {dashboardData?.brand?.brandName || 'Brand'} Dashboard
                                    </span>
                                </h1>
                                <p className="text-gray-600 mt-1">Manage your influencer collaborations</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        {/* Period Selector */}
                        <div className="flex items-center bg-white border border-gray-200 rounded-xl p-1">
                            {['7d', '30d', '90d', '1y', 'all'].map((period) => (
                                <button
                                    key={period}
                                    onClick={() => handlePeriodChange(period)}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${selectedPeriod === period
                                        ? 'bg-blue-500 text-white'
                                        : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                                        }`}
                                >
                                    {period}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition disabled:opacity-50 shadow-sm"
                        >
                            <FaSync className={`${refreshing ? 'animate-spin' : ''} text-blue-500`} />
                        </button>

                        <button className="relative p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition shadow-sm">
                            <FaBell className="text-blue-500" />
                            {dashboardData?.upcomingDeliverables?.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center">
                                    {dashboardData.upcomingDeliverables.length}
                                </span>
                            )}
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                                <FaBuilding className="text-white" />
                            </div>
                            <div className="hidden md:block">
                                <p className="text-sm font-medium text-gray-900">Brand Account</p>
                                <p className="text-xs text-gray-500">{dashboardData?.brand?.accountStatus || 'Active'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Quick Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Collaborations */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaHandshake className="text-blue-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber(analyticsData?.summary?.totalCollaborations || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Collaborations</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {analyticsData?.summary?.completionRate || 0}% completion rate
                            </span>
                            <span className="text-xs font-medium text-blue-600">
                                {formatNumber(analyticsData?.statusDistribution?.find(s => s.status === 'active')?.count || 0)} active
                            </span>
                        </div>
                    </motion.div>

                    {/* Total Budget Spent */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaMoneyBillWave className="text-blue-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatCurrency(analyticsData?.summary?.totalBudgetSpent || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Budget Spent</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                Avg: {formatCurrency(analyticsData?.summary?.averageBudgetPerCollaboration || 0)}
                            </span>
                            <span className="text-xs font-medium text-blue-600">
                                {formatCurrency(analyticsData?.roiInsights?.recentSpend || 0)} recent
                            </span>
                        </div>
                    </motion.div>

                    {/* Profile Completion */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaClipboardCheck className="text-blue-500 text-xl" />
                            </div>
                            <div className="relative">
                                <svg className="w-16 h-16" viewBox="0 0 36 36">
                                    <path
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="#E5E7EB"
                                        strokeWidth="3"
                                    />
                                    <path
                                        d="M18 2.0845
                                        a 15.9155 15.9155 0 0 1 0 31.831
                                        a 15.9155 15.9155 0 0 1 0 -31.831"
                                        fill="none"
                                        stroke="#3B82F6"
                                        strokeWidth="3"
                                        strokeDasharray={`${dashboardData?.quickStats?.profileCompletion || 0}, 100`}
                                    />
                                </svg>
                                <span className="absolute inset-0 flex items-center justify-center text-lg font-bold text-gray-900">
                                    {dashboardData?.quickStats?.profileCompletion || 0}%
                                </span>
                            </div>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Profile Completion</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {dashboardData?.quickStats?.verificationStatus || 'Not Verified'}
                            </span>
                            <button className="text-xs font-medium text-blue-600 hover:text-blue-700">
                                Complete Profile →
                            </button>
                        </div>
                    </motion.div>

                    {/* ROI Performance */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaPercentage className="text-blue-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {analyticsData?.roiInsights?.averageROI || 0}%
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Average ROI</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                Based on {analyticsData?.roiInsights?.analyzedCollaborations || 0} collabs
                            </span>
                            <span className={`text-xs font-medium ${(analyticsData?.roiInsights?.averageROI || 0) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {(analyticsData?.roiInsights?.averageROI || 0) > 0 ? <FiTrendingUp className="inline" /> : <FiTrendingDown className="inline" />}
                            </span>
                        </div>
                    </motion.div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Collaboration Overview */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <FaChartBar className="text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Collaboration Overview</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-500">Overall Progress:</span>
                                <span className="text-lg font-bold text-blue-600">{dashboardData?.overview?.overallProgress || '0%'}</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Collaboration Status */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Status Distribution</h3>
                                {analyticsData?.statusDistribution?.map((statusItem, index) => (
                                    <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700 capitalize">{statusItem.status}</span>
                                            <span className="text-lg font-bold text-gray-900">{statusItem.count}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                                                style={{ width: `${(statusItem.count / (analyticsData?.summary?.totalCollaborations || 1)) * 100}%` }}
                                            ></div>
                                        </div>
                                        <div className="text-xs text-gray-500 mt-1">
                                            {formatCurrency(statusItem.totalBudget)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Recent Collaborations */}
                            <div className="md:col-span-2">
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Recent Collaborations</h3>
                                <div className="space-y-3">
                                    {dashboardData?.recentCollaborations?.slice(0, 3).map((collab, index) => (
                                        <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition">
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h4 className="font-medium text-gray-900">{collab.title}</h4>
                                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(collab.status)}`}>
                                                            {collab.status}
                                                        </span>
                                                    </div>
                                                    {collab.influencer && (
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-100">
                                                                {collab.influencer.image ? (
                                                                    <img
                                                                        src={collab.influencer.image}
                                                                        alt={collab.influencer.name}
                                                                        className="w-full h-full object-cover"
                                                                    />
                                                                ) : (
                                                                    <FaUserFriends className="w-full h-full p-1 text-gray-400" />
                                                                )}
                                                            </div>
                                                            <span className="text-sm text-gray-700">{collab.influencer.name}</span>
                                                        </div>
                                                    )}
                                                    <div className="flex items-center justify-between text-sm">
                                                        <span className="text-gray-600">{collab.dateRange}</span>
                                                        <span className="font-medium text-gray-900">{collab.budget}</span>
                                                    </div>
                                                    <div className="mt-2">
                                                        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                                                            <span>Progress</span>
                                                            <span>{collab.progress}%</span>
                                                        </div>
                                                        <div className="w-full bg-gray-100 rounded-full h-2">
                                                            <div
                                                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                                                                style={{ width: `${collab.progress}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Quick Insights */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <MdInsights className="text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Quick Insights</h2>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Active Campaigns */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                                    <FaRocket className="text-blue-500" /> Active Campaigns
                                </h3>
                                <div className="space-y-2">
                                    {dashboardData?.activeCampaigns?.map((campaign, index) => (
                                        <div key={index} className="p-3 border border-gray-200 rounded-lg hover:bg-blue-50/30 transition">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-gray-900 truncate">
                                                    {campaign.campaignName}
                                                </span>
                                                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                    {campaign.influencerCount} influencers
                                                </span>
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {campaign.dateRange} • {formatCurrency(campaign.budget)}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Recent Influencers */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3 flex items-center gap-2">
                                    <FaUserFriends className="text-blue-500" /> Recent Influencers
                                </h3>
                                <div className="space-y-2">
                                    {dashboardData?.recentInfluencers?.map((influencer, index) => (
                                        <div key={index} className="flex items-center gap-3 p-2 hover:bg-blue-50/30 rounded-lg transition">
                                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-100">
                                                {influencer.image ? (
                                                    <img
                                                        src={influencer.image}
                                                        alt={influencer.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <FaUserFriends className="w-full h-full p-2 text-gray-400" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-gray-900 truncate">{influencer.name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-xs text-gray-500">@{influencer.username}</span>
                                                    {influencer.averageRating > 0 && (
                                                        <span className="flex items-center gap-1 text-xs text-yellow-600">
                                                            <FaStar className="text-yellow-500" /> {influencer.averageRating.toFixed(1)}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Upcoming Deliverables */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <FaCalendarCheck className="text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Upcoming Deliverables</h2>
                            </div>
                            <button
                                onClick={() => window.location.href = '/brand/collaborations'}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                            >
                                View All
                            </button>
                        </div>

                        <div className="space-y-4">
                            {dashboardData?.upcomingDeliverables?.slice(0, 5).map((deliverable, index) => (
                                <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition">
                                    <div className="flex items-center justify-between mb-2">
                                        <h4 className="font-medium text-gray-900 truncate">{deliverable.collaborationTitle}</h4>
                                        <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(deliverable.status)}`}>
                                            {deliverable.status}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 mb-3">{deliverable.deliverable}</p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm text-gray-500">
                                            <FaCalendarAlt />
                                            <span>Due in {deliverable.daysRemaining} days</span>
                                        </div>
                                        <span className="text-sm text-gray-500">
                                            {formatDate(deliverable.deadline)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Top Performing Influencers */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                    <FaStar className="text-blue-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Top Performing Influencers</h2>
                            </div>
                            <button
                                onClick={() => window.location.href = '/brand/influencers'}
                                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
                            >
                                View All
                            </button>
                        </div>

                        <div className="space-y-4">
                            {analyticsData?.topInfluencers?.map((influencer, index) => (
                                <div key={index} className="flex items-center gap-4 p-3 border border-gray-200 rounded-xl hover:border-blue-200 hover:bg-blue-50/30 transition">
                                    <div className="relative">
                                        <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
                                            {influencer.image ? (
                                                <img
                                                    src={influencer.image}
                                                    alt={influencer.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <FaUserFriends className="w-full h-full p-2 text-gray-400" />
                                            )}
                                        </div>
                                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 text-white text-xs rounded-full flex items-center justify-center">
                                            #{index + 1}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-medium text-gray-900">{influencer.name}</h4>
                                            <span className="text-sm font-bold text-blue-600">
                                                {formatCurrency(influencer.totalBudget)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <span className="text-xs text-gray-500">@{influencer.username}</span>
                                            <span className="text-xs flex items-center gap-1 text-yellow-600">
                                                <FaStar /> {influencer.averageRating.toFixed(1)}
                                            </span>
                                            {influencer.platform && (
                                                <span className="text-xs text-gray-500">
                                                    {getPlatformIcon(influencer.platform)}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-xs">
                                            <span className="text-gray-600">
                                                {influencer.collaborationCount} collaborations
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Quick Actions */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6"
                >
                    <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <button
                            onClick={() => window.location.href = '/brand/influencers'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition text-center group"
                        >
                            <FaUserFriends className="text-blue-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Find Influencers</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/brand/collaborations/new'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition text-center group"
                        >
                            <FaHandshake className="text-blue-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">New Collaboration</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/brand/campaigns'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition text-center group"
                        >
                            <FaBullseye className="text-blue-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Manage Campaigns</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/brand/analytics'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-lg transition text-center group"
                        >
                            <FaChartBar className="text-blue-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Advanced Analytics</p>
                        </button>
                    </div>
                </motion.div>

                {/* Footer Info */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                        <div>
                            Data generated at: {formatDate(dashboardData?.timestamp)}
                        </div>
                        <div className="flex items-center gap-4 mt-2 md:mt-0">
                            <span className="flex items-center gap-1">
                                <FaHandshake className="text-blue-500" /> {analyticsData?.summary?.totalCollaborations || 0} Total Collaborations
                            </span>
                            <span className="flex items-center gap-1">
                                <FaMoneyBillWave className="text-blue-500" /> {formatCurrency(analyticsData?.summary?.totalBudgetSpent || 0)} Spent
                            </span>
                            <span className="flex items-center gap-1">
                                <FaPercentage className="text-blue-500" /> {analyticsData?.roiInsights?.averageROI || 0}% Average ROI
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BrandDashboard;