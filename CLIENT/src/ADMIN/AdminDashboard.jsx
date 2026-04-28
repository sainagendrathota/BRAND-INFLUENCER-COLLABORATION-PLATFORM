// src/components/AdminDashboard.jsx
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
    FaBell,
    FaSpinner,
    FaUser,
    FaBuilding,
    FaHistory,
    FaTags,
    FaInstagram,
    FaYoutube,
    FaChartBar,
} from 'react-icons/fa';
import { MdDashboard, MdTrendingUp } from 'react-icons/md';
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import Sidebar from '../Sidebar';

const AdminDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState(null);

    const fetchDashboardData = async (isRefresh = false) => {
        try {
            if (!isRefresh) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }
            setError(null);

            const response = await axiosInstance.get(`admin/v1/stats/dashboard`);
            console.log('Dashboard Stats:', response.data);
            setStats(response.data?.stats || {});

        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleRefresh = () => {
        fetchDashboardData(true);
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

    const getGrowthColor = (growth) => {
        if (growth > 0) return 'text-green-600';
        if (growth < 0) return 'text-red-600';
        return 'text-gray-500';
    };

    const getGrowthIcon = (growth) => {
        if (growth > 0) return <FiTrendingUp className="inline ml-1" />;
        if (growth < 0) return <FiTrendingDown className="inline ml-1" />;
        return null;
    };

    if (loading && !refreshing) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-4xl text-orange-500 mx-auto mb-4" />
                    <p className="text-orange-600">Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-orange-200">
                    <FaExclamationTriangle className="text-5xl text-orange-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Dashboard</h3>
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
                                Collaboration Hub
                            </span> Dashboard
                        </h1>
                        <p className="text-gray-600 mt-2">Manage your influencer collaboration platform</p>
                    </div>

                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <button
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition disabled:opacity-50 shadow-sm"
                        >
                            <FaSync className={`${refreshing ? 'animate-spin' : ''} text-orange-500`} />
                        </button>

                        <button className="relative p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition shadow-sm">
                            <FaBell className="text-orange-500" />
                            {stats?.overview?.pendingCollaborations > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-orange-600 text-white text-xs rounded-full flex items-center justify-center">
                                    {stats.overview.pendingCollaborations}
                                </span>
                            )}
                        </button>

                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-full flex items-center justify-center">
                                <FaUser className="text-white" />
                            </div>
                            <div className="hidden md:block">
                                <p className="text-sm font-medium text-gray-900">Admin User</p>
                                <p className="text-xs text-gray-500">Platform Administrator</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Brands */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <FaBuilding className="text-orange-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber(stats?.overview?.totalBrands || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Brands</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {stats?.overview?.today?.brands || 0} today
                            </span>
                            <span className={`text-xs font-medium ${getGrowthColor(stats?.growth?.brands?.growth || 0)}`}>
                                {stats?.growth?.brands?.growth || 0}% {getGrowthIcon(stats?.growth?.brands?.growth || 0)}
                            </span>
                        </div>
                    </motion.div>

                    {/* Total Influencers */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <FaUserFriends className="text-orange-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber(stats?.overview?.totalInfluencers || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Influencers</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {stats?.overview?.today?.influencers || 0} today
                            </span>
                            <span className={`text-xs font-medium ${getGrowthColor(stats?.growth?.influencers?.growth || 0)}`}>
                                {stats?.growth?.influencers?.growth || 0}% {getGrowthIcon(stats?.growth?.influencers?.growth || 0)}
                            </span>
                        </div>
                    </motion.div>

                    {/* Total Collaborations */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <FaHandshake className="text-orange-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatNumber(stats?.overview?.totalCollaborations || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Collaborations</h3>
                        <div className="flex items-center justify-between mt-2">
                            <span className="text-xs text-gray-500">
                                {stats?.overview?.today?.collaborations || 0} today
                            </span>
                            <span className={`text-xs font-medium ${getGrowthColor(stats?.growth?.collaborations?.growth || 0)}`}>
                                {stats?.growth?.collaborations?.growth || 0}% {getGrowthIcon(stats?.growth?.collaborations?.growth || 0)}
                            </span>
                        </div>
                    </motion.div>

                    {/* Total Revenue */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                                <FaMoneyBillWave className="text-orange-500 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                ${formatNumber(stats?.overview?.totalRevenue || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Revenue</h3>
                        <div className="flex items-center gap-4 mt-2 text-xs">
                            <span className="text-gray-500">
                                Avg: ${formatNumber(stats?.overview?.avgRevenuePerCollaboration || 0)}
                            </span>
                        </div>
                    </motion.div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    {/* Status Distribution */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <FaChartPie className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Status Distribution</h2>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* Brands Status */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Brands</h3>
                                {stats?.statusDistribution?.brands && Object.entries(stats.statusDistribution.brands).map(([status, count], index) => (
                                    <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700">{status}</span>
                                            <span className="text-lg font-bold text-gray-900">{count}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                                style={{ width: `${(count / (stats?.overview?.totalBrands || 1)) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Influencers Status */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Influencers</h3>
                                {stats?.statusDistribution?.influencers && Object.entries(stats.statusDistribution.influencers).map(([status, count], index) => (
                                    <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition">
                                        <div className="flex items-center justify-between">
                                            <span className="text-gray-700">{status}</span>
                                            <span className="text-lg font-bold text-gray-900">{count}</span>
                                        </div>
                                        <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                                style={{ width: `${(count / (stats?.overview?.totalInfluencers || 1)) * 100}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Collaborations Status */}
                            <div className="space-y-4">
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Collaborations</h3>
                                {stats?.statusDistribution?.collaborations && Object.entries(stats.statusDistribution.collaborations).map(([status, count], index) => (
                                    status !== 'total' && (
                                        <div key={index} className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition">
                                            <div className="flex items-center justify-between">
                                                <span className="text-gray-700 capitalize">{status}</span>
                                                <span className="text-lg font-bold text-gray-900">{count}</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-2 mt-2">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                                    style={{ width: `${(count / (stats?.overview?.totalCollaborations || 1)) * 100}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Category Distribution */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <FaTags className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Category Distribution</h2>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Top Industries */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Top Industries</h3>
                                <div className="space-y-3">
                                    {stats?.categoryDistribution?.topIndustries?.map((industry, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 hover:bg-orange-50 rounded-lg transition">
                                            <span className="text-gray-700">{industry._id}</span>
                                            <span className="text-gray-900 font-bold">{industry.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Platforms */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Platforms</h3>
                                <div className="space-y-3">
                                    {stats?.categoryDistribution?.platforms?.map((platform, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 hover:bg-orange-50 rounded-lg transition">
                                            <div className="flex items-center gap-2">
                                                {platform._id === 'Instagram' && <FaInstagram className="text-pink-500" />}
                                                {platform._id === 'YouTube' && <FaYoutube className="text-red-500" />}
                                                <span className="text-gray-700">{platform._id}</span>
                                            </div>
                                            <span className="text-gray-900 font-bold">{platform.count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Bottom Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Recent Activities */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <FaHistory className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Recent Activities</h2>
                            </div>
                            <button
                                onClick={() => window.location.href = '/admin/activity-log'}
                                className="text-orange-600 hover:text-orange-700 font-medium text-sm"
                            >
                                View All
                            </button>
                        </div>

                        <div className="space-y-4">
                            {/* Brands */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Recent Brands</h3>
                                {stats?.recentActivities?.brands?.map((brand, index) => (
                                    <div key={index} className="flex items-start gap-4 p-3 border border-gray-200 rounded-xl hover:bg-orange-50/30 mb-3 transition">
                                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <FaBuilding className="text-orange-500" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">{brand.brandName}</p>
                                            <p className="text-xs text-gray-500 mt-1">{brand.email}</p>
                                            <div className="flex items-center justify-between mt-2">
                                                <span className={`text-xs px-2 py-1 rounded-full ${brand.accountStatus === 'Pending' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                                    {brand.accountStatus}
                                                </span>
                                                <span className="text-xs text-gray-400">{formatDate(brand.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Influencers */}
                            <div>
                                <h3 className="text-sm font-medium text-gray-600 mb-3">Recent Influencers</h3>
                                {stats?.recentActivities?.influencers?.map((influencer, index) => (
                                    <div key={index} className="flex items-start gap-4 p-3 border border-gray-200 rounded-xl hover:bg-orange-50/30 mb-3 transition">
                                        <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <FaUserFriends className="text-orange-500" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-900">{influencer.name}</p>
                                            <p className="text-xs text-gray-500 mt-1">@{influencer.username} • {influencer.email}</p>
                                            <div className="flex items-center justify-between mt-2">
                                                <span className={`text-xs px-2 py-1 rounded-full ${influencer.accountStatus === 'Pending' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                                                    {influencer.accountStatus}
                                                </span>
                                                <span className="text-xs text-gray-400">{formatDate(influencer.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>

                    {/* Growth Metrics */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                                    <MdTrendingUp className="text-orange-500" />
                                </div>
                                <h2 className="text-xl font-bold text-gray-900">Growth Metrics</h2>
                            </div>
                        </div>

                        <div className="space-y-6">
                            {/* Brands Growth */}
                            <div className="p-4 border border-gray-200 rounded-xl hover:border-orange-200 hover:bg-orange-50/30 transition">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-700">Brands</span>
                                    <span className={`text-lg font-bold ${getGrowthColor(stats?.growth?.brands?.growth || 0)}`}>
                                        {stats?.growth?.brands?.growth || 0}%
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Previous: {stats?.growth?.brands?.previous || 0}</span>
                                    <span className="text-gray-900">Current: {stats?.growth?.brands?.current || 0}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                        style={{ width: `${Math.min((stats?.growth?.brands?.growth || 0) + 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Influencers Growth */}
                            <div className="p-4 border border-gray-200 rounded-xl hover:border-orange-200 hover:bg-orange-50/30 transition">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-700">Influencers</span>
                                    <span className={`text-lg font-bold ${getGrowthColor(stats?.growth?.influencers?.growth || 0)}`}>
                                        {stats?.growth?.influencers?.growth || 0}%
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Previous: {stats?.growth?.influencers?.previous || 0}</span>
                                    <span className="text-gray-900">Current: {stats?.growth?.influencers?.current || 0}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                        style={{ width: `${Math.min((stats?.growth?.influencers?.growth || 0) + 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Collaborations Growth */}
                            <div className="p-4 border border-gray-200 rounded-xl hover:border-orange-200 hover:bg-orange-50/30 transition">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-gray-700">Collaborations</span>
                                    <span className={`text-lg font-bold ${getGrowthColor(stats?.growth?.collaborations?.growth || 0)}`}>
                                        {stats?.growth?.collaborations?.growth || 0}%
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Previous: {stats?.growth?.collaborations?.previous || 0}</span>
                                    <span className="text-gray-900">Current: {stats?.growth?.collaborations?.current || 0}</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                                        style={{ width: `${Math.min((stats?.growth?.collaborations?.growth || 0) + 100, 100)}%` }}
                                    ></div>
                                </div>
                            </div>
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
                            onClick={() => window.location.href = '/admin/brands'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-lg transition text-center group"
                        >
                            <FaBuilding className="text-orange-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Manage Brands</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/admin/influencers'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-lg transition text-center group"
                        >
                            <FaUserFriends className="text-orange-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Manage Influencers</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/admin/collaborations'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-lg transition text-center group"
                        >
                            <FaHandshake className="text-orange-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Manage Collaborations</p>
                        </button>

                        <button
                            onClick={() => window.location.href = '/admin/analytics'}
                            className="p-4 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-lg transition text-center group"
                        >
                            <FaChartBar className="text-orange-500 text-2xl mx-auto mb-2 group-hover:scale-110 transition-transform" />
                            <p className="font-medium text-gray-900">Analytics</p>
                        </button>
                    </div>
                </motion.div>

                {/* Footer Info */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
                        <div>
                            Data generated at: {formatDate(stats?.generatedAt)}
                        </div>
                        <div className="flex items-center gap-4 mt-2 md:mt-0">
                            <span className="flex items-center gap-1">
                                <FaUsers className="text-orange-500" /> {stats?.overview?.totalUsers || 0} Total Users
                            </span>
                            <span className="flex items-center gap-1">
                                <FaHandshake className="text-orange-500" /> {stats?.overview?.totalCollaborations || 0} Collaborations
                            </span>
                            <span className="flex items-center gap-1">
                                <FaMoneyBillWave className="text-orange-500" /> ${formatNumber(stats?.overview?.totalRevenue || 0)} Revenue
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;