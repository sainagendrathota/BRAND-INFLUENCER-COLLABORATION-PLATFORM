// src/components/AdminAnalytics.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaUsers,
    FaUserFriends,
    FaHandshake,
    FaMoneyBillWave,
    FaSync,
    FaExclamationTriangle,
    FaChartPie,
    FaChartLine,
    FaChartBar,
    FaBell,
    FaSpinner,
    FaUser,
    FaBuilding,
    FaHistory,
    FaTags,
    FaInstagram,
    FaYoutube,
    FaTiktok,
    FaTwitter,
    FaGlobe,
    FaCalendarAlt,
    FaDownload,
    FaFilter,
    FaEye,
    FaStar,
    FaCheckCircle,
    FaClock,
    FaBan,
    FaArrowUp,
    FaArrowDown,
    FaMinus,
    FaIndustry,
    FaLanguage,
    FaCrown,
    FaMedal,
    FaTrophy,
    FaPercentage,
    FaUserCheck,
    FaUserClock,
    FaUserPlus,
    FaUserMinus
} from 'react-icons/fa';
import { MdTrendingUp, MdTrendingDown, MdOutlineAnalytics } from 'react-icons/md';
import { FiTrendingUp, FiTrendingDown, FiActivity } from 'react-icons/fi';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import Sidebar from '../Sidebar';
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
    ComposedChart, Scatter
} from 'recharts';

const AdminAnalytics = () => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('analytics');
    const [dashboardData, setDashboardData] = useState(null);
    const [userStats, setUserStats] = useState(null);
    const [financialStats, setFinancialStats] = useState(null);
    const [selectedTimeframe, setSelectedTimeframe] = useState('month');
    const [selectedMetric, setSelectedMetric] = useState('all');
    const [chartType, setChartType] = useState('line');

    const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5', '#f59e0b', '#d97706', '#b45309'];
    const STATUS_COLORS = {
        'Active': '#10b981',
        'Pending': '#f59e0b',
        'Inactive': '#6b7280',
        'Suspended': '#ef4444',
        'Completed': '#10b981',
        'Ongoing': '#3b82f6'
    };

    useEffect(() => {
        fetchAllAnalytics();
    }, []);

    const fetchAllAnalytics = async (isRefresh = false) => {
        try {
            if (!isRefresh) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }
            setError(null);

            // Fetch all analytics data in parallel
            const [dashboardRes, userStatsRes, financialRes] = await Promise.all([
                axiosInstance.get('admin/v1/stats/dashboard'),
                axiosInstance.get('admin/v1/stats/users'),
                axiosInstance.get('admin/v1/stats/financial')
            ]);

            console.log('Dashboard Stats:', dashboardRes.data);
            console.log('User Stats:', userStatsRes.data);
            console.log('Financial Stats:', financialRes.data);

            setDashboardData(dashboardRes.data?.stats || {});
            setUserStats(userStatsRes.data?.stats || {});
            setFinancialStats(financialRes.data?.stats || {});

        } catch (err) {
            console.error('Error fetching analytics data:', err);
            setError(err.response?.data?.message || 'Failed to load analytics data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const handleRefresh = () => {
        fetchAllAnalytics(true);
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

    const formatNumber = (num) => {
        return num?.toLocaleString() || '0';
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const getGrowthIcon = (growth) => {
        if (growth > 0) return <FiTrendingUp className="text-green-600" />;
        if (growth < 0) return <FiTrendingDown className="text-red-600" />;
        return <FaMinus className="text-gray-500" />;
    };

    const getGrowthColor = (growth) => {
        if (growth > 0) return 'text-green-600';
        if (growth < 0) return 'text-red-600';
        return 'text-gray-500';
    };

    const calculateGrowthRate = (current, previous) => {
        if (previous === 0) return 100;
        return ((current - previous) / previous * 100).toFixed(1);
    };

    // Prepare chart data
    const prepareUserGrowthData = () => {
        return [
            { name: 'Brands', current: dashboardData?.overview?.totalBrands || 0, previous: 0 },
            { name: 'Influencers', current: dashboardData?.overview?.totalInfluencers || 0, previous: 0 },
            { name: 'Collaborations', current: dashboardData?.overview?.totalCollaborations || 0, previous: 0 }
        ];
    };

    const prepareStatusDistributionData = () => {
        const brands = Object.entries(dashboardData?.statusDistribution?.brands || {}).map(([name, value]) => ({
            name,
            value,
            category: 'Brands'
        }));
        const influencers = Object.entries(dashboardData?.statusDistribution?.influencers || {}).map(([name, value]) => ({
            name,
            value,
            category: 'Influencers'
        }));
        const collaborations = Object.entries(dashboardData?.statusDistribution?.collaborations || {})
            .filter(([key]) => key !== 'total')
            .map(([name, value]) => ({
                name: name.charAt(0).toUpperCase() + name.slice(1),
                value,
                category: 'Collaborations'
            }));
        
        return [...brands, ...influencers, ...collaborations];
    };

    const prepareIndustryData = () => {
        return dashboardData?.categoryDistribution?.topIndustries?.map(item => ({
            name: item._id,
            value: item.count
        })) || [];
    };

    const preparePlatformData = () => {
        return dashboardData?.categoryDistribution?.platforms?.map(item => ({
            name: item._id,
            value: item.count
        })) || [];
    };

    const prepareProfileCompletionData = () => {
        const brands = userStats?.profileCompletion?.brands?.map(item => ({
            name: 'Brands',
            score: item.avgScore || 0,
            count: item.count
        })) || [];
        
        const influencers = userStats?.profileCompletion?.influencers?.map(item => ({
            name: 'Influencers',
            score: item.avgScore || 0,
            count: item.count
        })) || [];

        return [...brands, ...influencers];
    };

    const prepareMonthlyData = () => {
        return financialStats?.monthlyRevenue?.map(item => ({
            month: `${getMonthName(item._id.month)} ${item._id.year}`,
            revenue: item.totalRevenue,
            count: item.count,
            avg: item.avgRevenue
        })) || [];
    };

    const getMonthName = (month) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return months[month - 1];
    };

    if (loading && !refreshing) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-4xl text-orange-500 mx-auto mb-4" />
                    <p className="text-orange-600">Loading analytics dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-orange-200">
                    <FaExclamationTriangle className="text-5xl text-orange-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Analytics</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={handleRefresh}
                        className="px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-lg hover:from-orange-700 hover:to-orange-600 transition flex items-center gap-2 mx-auto"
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
            />

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-6 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                            <span className="bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent">
                                Analytics Dashboard
                            </span>
                        </h1>
                        <p className="text-gray-600 mt-2">Comprehensive platform analytics and insights</p>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        {/* Timeframe Selector */}
                        <select
                            className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 shadow-sm"
                            value={selectedTimeframe}
                            onChange={(e) => setSelectedTimeframe(e.target.value)}
                        >
                            <option value="today">Today</option>
                            <option value="week">This Week</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                            <option value="year">This Year</option>
                            <option value="all">All Time</option>
                        </select>

                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition disabled:opacity-50 shadow-sm"
                        >
                            <FaSync className={`${refreshing ? 'animate-spin' : ''} text-orange-500`} />
                        </button>

                        <button className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition shadow-sm">
                            <FaDownload className="text-orange-500" />
                        </button>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Users */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaUsers className="text-blue-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber(dashboardData?.overview?.totalUsers)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Users</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {dashboardData?.overview?.totalBrands || 0} Brands · {dashboardData?.overview?.totalInfluencers || 0} Influencers
                            </span>
                            <span className={`text-xs font-medium ${getGrowthColor(100)}`}>
                                +100% <FiTrendingUp className="inline" />
                            </span>
                        </div>
                    </motion.div>

                    {/* Active Users */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                <FaUserCheck className="text-green-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber((userStats?.activity?.activeBrands || 0) + (userStats?.activity?.activeInfluencers || 0))}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Active Users</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {userStats?.activity?.activePercentage?.brands || 0}% Brands · {userStats?.activity?.activePercentage?.influencers || 0}% Influencers
                            </span>
                            <span className="text-xs font-medium text-green-600">
                                Active Now
                            </span>
                        </div>
                    </motion.div>

                    {/* Total Revenue */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <FaMoneyBillWave className="text-orange-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatCurrency(dashboardData?.overview?.totalRevenue)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Revenue</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                Avg: {formatCurrency(dashboardData?.overview?.avgRevenuePerCollaboration)}
                            </span>
                            <span className="text-xs font-medium text-green-600">
                                +12.5% <FiTrendingUp className="inline" />
                            </span>
                        </div>
                    </motion.div>

                    {/* Completion Rate */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                <FaPercentage className="text-purple-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {Math.round((userStats?.profileCompletion?.brands?.[0]?.avgScore + userStats?.profileCompletion?.influencers?.[0]?.avgScore) / 2)}%
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Avg. Profile Completion</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                Brands: {userStats?.profileCompletion?.brands?.[0]?.avgScore || 0}% · Inf: {userStats?.profileCompletion?.influencers?.[0]?.avgScore || 0}%
                            </span>
                            <span className="text-xs font-medium text-purple-600">
                                Good
                            </span>
                        </div>
                    </motion.div>
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* User Growth Chart */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <MdTrendingUp className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">User Growth Overview</h2>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setChartType('bar')}
                                    className={`p-2 rounded-lg ${chartType === 'bar' ? 'bg-orange-100 text-orange-600' : 'text-gray-400'}`}
                                >
                                    <FaChartBar />
                                </button>
                                <button
                                    onClick={() => setChartType('line')}
                                    className={`p-2 rounded-lg ${chartType === 'line' ? 'bg-orange-100 text-orange-600' : 'text-gray-400'}`}
                                >
                                    <FaChartLine />
                                </button>
                            </div>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            {chartType === 'bar' ? (
                                <BarChart data={prepareUserGrowthData()}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Bar dataKey="current" fill="#f97316" name="Current" />
                                    <Bar dataKey="previous" fill="#94a3b8" name="Previous" />
                                </BarChart>
                            ) : (
                                <LineChart data={prepareUserGrowthData()}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" dataKey="current" stroke="#f97316" strokeWidth={2} />
                                    <Line type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={2} />
                                </LineChart>
                            )}
                        </ResponsiveContainer>
                    </motion.div>

                    {/* Status Distribution */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <FaChartPie className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Status Distribution</h2>
                            </div>
                        </div>

                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={prepareStatusDistributionData()}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {prepareStatusDistributionData().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </motion.div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Industry Distribution */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FaIndustry className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Top Industries</h2>
                        </div>

                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={prepareIndustryData()} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis type="number" />
                                <YAxis dataKey="name" type="category" width={80} />
                                <Tooltip />
                                <Bar dataKey="value" fill="#f97316" />
                            </BarChart>
                        </ResponsiveContainer>
                    </motion.div>

                    {/* Platform Distribution */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FaGlobe className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Platform Distribution</h2>
                        </div>

                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={preparePlatformData()}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={80}
                                    dataKey="value"
                                >
                                    {preparePlatformData().map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </motion.div>

                    {/* Profile Completion */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FaUserCheck className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Profile Completion</h2>
                        </div>

                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={prepareProfileCompletionData()}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis domain={[0, 100]} />
                                <Tooltip />
                                <Bar dataKey="score" fill="#f97316" name="Completion %" />
                            </BarChart>
                        </ResponsiveContainer>
                    </motion.div>
                </div>

                {/* Monthly Revenue Trend */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FaChartLine className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Monthly Revenue Trend</h2>
                        </div>
                    </div>

                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={prepareMonthlyData()}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <Tooltip formatter={(value) => formatCurrency(value)} />
                            <Legend />
                            <Area type="monotone" dataKey="revenue" stroke="#f97316" fill="#fed7aa" name="Revenue" />
                            <Area type="monotone" dataKey="avg" stroke="#3b82f6" fill="#bfdbfe" name="Average" />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Demographics Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Company Sizes */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FaBuilding className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Brand Company Sizes</h2>
                        </div>

                        <div className="space-y-4">
                            {userStats?.demographics?.companySizes?.map((item, index) => (
                                <div key={index} className="border border-gray-200 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-gray-700 font-medium">{item._id}</span>
                                        <span className="text-lg font-bold text-gray-900">{item.count}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                            style={{ width: `${(item.count / (dashboardData?.overview?.totalBrands || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Business Types */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
                    >
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                {/* <FaChartNetwork className="text-orange-500" /> */}
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Business Types</h2>
                        </div>

                        <div className="space-y-4">
                            {userStats?.demographics?.businessTypes?.map((item, index) => (
                                <div key={index} className="border border-gray-200 rounded-xl p-4">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-gray-700 font-medium">{item._id}</span>
                                        <span className="text-lg font-bold text-gray-900">{item.count}</span>
                                    </div>
                                    <div className="w-full bg-gray-100 rounded-full h-2">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                            style={{ width: `${(item.count / (dashboardData?.overview?.totalBrands || 1)) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Recent Activities Table */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8"
                >
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                <FiActivity className="text-orange-500" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900">Recent Platform Activity</h2>
                        </div>
                        <button
                            onClick={() => window.location.href = '/admin/activity-log'}
                            className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                        >
                            View All
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Name</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Details</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* Brands */}
                                {dashboardData?.recentActivities?.brands?.map((brand, index) => (
                                    <tr key={`brand-${index}`} className="border-b border-gray-100 hover:bg-orange-50/30">
                                        <td className="py-3 px-4">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">Brand</span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-700">{brand.brandName}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500">{brand.email}</td>
                                        <td className="py-3 px-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                brand.accountStatus === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                            }`}>
                                                {brand.accountStatus}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-500">{formatDate(brand.createdAt)}</td>
                                    </tr>
                                ))}
                                
                                {/* Influencers */}
                                {dashboardData?.recentActivities?.influencers?.map((influencer, index) => (
                                    <tr key={`inf-${index}`} className="border-b border-gray-100 hover:bg-orange-50/30">
                                        <td className="py-3 px-4">
                                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Influencer</span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-700">{influencer.name}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500">@{influencer.username}</td>
                                        <td className="py-3 px-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                influencer.accountStatus === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                            }`}>
                                                {influencer.accountStatus}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-500">{formatDate(influencer.createdAt)}</td>
                                    </tr>
                                ))}

                                {/* Collaborations */}
                                {dashboardData?.recentActivities?.collaborations?.map((collab, index) => (
                                    <tr key={`collab-${index}`} className="border-b border-gray-100 hover:bg-orange-50/30">
                                        <td className="py-3 px-4">
                                            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Collaboration</span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-700">{collab.title}</td>
                                        <td className="py-3 px-4 text-sm text-gray-500">
                                            {collab.brand?.brandName} × @{collab.influencer?.username}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                collab.status === 'completed' ? 'bg-green-100 text-green-700' :
                                                collab.status === 'pending' ? 'bg-orange-100 text-orange-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                                {collab.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-500">{formatDate(collab.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4">
                        <p className="text-sm text-orange-600 mb-1">Total Brands</p>
                        <p className="text-2xl font-bold text-gray-900">{dashboardData?.overview?.totalBrands || 0}</p>
                        <p className="text-xs text-orange-600 mt-1">+{dashboardData?.overview?.today?.brands || 0} today</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4">
                        <p className="text-sm text-green-600 mb-1">Total Influencers</p>
                        <p className="text-2xl font-bold text-gray-900">{dashboardData?.overview?.totalInfluencers || 0}</p>
                        <p className="text-xs text-green-600 mt-1">+{dashboardData?.overview?.today?.influencers || 0} today</p>
                    </div>
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4">
                        <p className="text-sm text-blue-600 mb-1">Collaborations</p>
                        <p className="text-2xl font-bold text-gray-900">{dashboardData?.overview?.totalCollaborations || 0}</p>
                        <p className="text-xs text-blue-600 mt-1">{dashboardData?.overview?.completedCollaborations || 0} completed</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4">
                        <p className="text-sm text-purple-600 mb-1">Revenue</p>
                        <p className="text-2xl font-bold text-gray-900">{formatCurrency(dashboardData?.overview?.totalRevenue)}</p>
                        <p className="text-xs text-purple-600 mt-1">{dashboardData?.overview?.totalCollaborations || 0} transactions</p>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                        <div>
                            Last updated: {formatDate(dashboardData?.timestamp)}
                        </div>
                        <div className="flex items-center gap-4 mt-2 md:mt-0">
                            <span className="flex items-center gap-1">
                                <FaUsers className="text-blue-500" /> {dashboardData?.overview?.totalUsers || 0} Total Users
                            </span>
                            <span className="flex items-center gap-1">
                                <FaHandshake className="text-purple-500" /> {dashboardData?.overview?.totalCollaborations || 0} Collaborations
                            </span>
                            <span className="flex items-center gap-1">
                                <FaMoneyBillWave className="text-green-500" /> {formatCurrency(dashboardData?.overview?.totalRevenue)} Revenue
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminAnalytics;