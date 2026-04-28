// src/pages/AdminCollaborations.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaHandshake,
    FaCheckCircle,
    FaTimesCircle,
    FaEye,
    FaSearch,
    FaFilter,
    FaSync,
    FaArrowLeft,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaStar,
    FaInstagram,
    FaYoutube,
    FaTiktok,
    FaTwitter,
    FaGlobe,
    FaMapMarkerAlt,
    FaCheck,
    FaBan,
    FaClock,
    FaEnvelope,
    FaPhone,
    FaTag,
    FaMoneyBillWave,
    FaCalendarAlt,
    FaUserCircle,
    FaBuilding,
    FaPaperPlane,
    FaExclamationTriangle,
    FaHourglassHalf,
    FaPlayCircle,
    FaStopCircle
} from 'react-icons/fa';
import { MdPendingActions, MdVerified, MdContentCopy, MdAnalytics, MdMessage } from 'react-icons/md';
import { SiLinkedin } from 'react-icons/si';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import toast from 'react-hot-toast';
import Sidebar from '../Sidebar';

const AdminCollaborations = () => {
    const [collaborations, setCollaborations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [selectedCollaboration, setSelectedCollaboration] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('collaborations');
    const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalItems: 0,
        itemsPerPage: 10
    });
    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        accepted: 0,
        inProgress: 0,
        completed: 0,
        cancelled: 0,
        rejected: 0,
        totalBudget: 0,
        averageBudget: 0
    });

    // Fetch collaborations data
    const fetchCollaborations = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get(`collaboration/v1/admin/all?page=${page}&limit=10`);
            const responseData = response.data;
            const collaborationsData = responseData.data || [];

            setCollaborations(collaborationsData);

            // Set pagination
            if (responseData.pagination) {
                setPagination(responseData.pagination);
            }

            // Set stats from response
            if (responseData.stats) {
                setStats({
                    total: responseData.stats.total || 0,
                    pending: responseData.stats.pending || 0,
                    accepted: responseData.stats.accepted || 0,
                    inProgress: responseData.stats.in_progress || 0,
                    completed: responseData.stats.completed || 0,
                    cancelled: responseData.stats.cancelled || 0,
                    rejected: responseData.stats.rejected || 0,
                    totalBudget: collaborationsData.reduce((sum, c) => sum + (c.budget || 0), 0),
                    averageBudget: collaborationsData.length > 0
                        ? collaborationsData.reduce((sum, c) => sum + (c.budget || 0), 0) / collaborationsData.length
                        : 0
                });
            }
        } catch (error) {
            console.error('Error fetching collaborations:', error);
            toast.error('Failed to load collaborations');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCollaborations();
    }, []);

    // Handle sorting
    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Get sort icon
    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
        if (sortConfig.direction === 'asc') return <FaSortUp className="text-orange-500" />;
        return <FaSortDown className="text-orange-500" />;
    };

    // Get platform icon
    const getPlatformIcon = (platform) => {
        switch (platform?.toLowerCase()) {
            case 'instagram':
                return <FaInstagram className="text-pink-500" />;
            case 'youtube':
                return <FaYoutube className="text-red-500" />;
            case 'tiktok':
                return <FaTiktok className="text-black" />;
            case 'twitter':
                return <FaTwitter className="text-blue-400" />;
            case 'linkedin':
                return <SiLinkedin className="text-blue-600" />;
            default:
                return <FaGlobe className="text-gray-500" />;
        }
    };

    // Sort and filter collaborations
    const filteredCollaborations = collaborations
        .filter(collab => {
            const matchesSearch =
                collab.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                collab.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                collab.brand?.brandName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                collab.influencer?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                collab.influencer?.name?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchesStatus =
                statusFilter === 'all' ||
                collab.status?.toLowerCase() === statusFilter.toLowerCase();

            const matchesType =
                typeFilter === 'all' ||
                collab.collaborationType?.toLowerCase() === typeFilter.toLowerCase();

            return matchesSearch && matchesStatus && matchesType;
        })
        .sort((a, b) => {
            if (sortConfig.key === 'title') {
                return sortConfig.direction === 'asc'
                    ? a.title?.localeCompare(b.title)
                    : b.title?.localeCompare(a.title);
            }
            if (sortConfig.key === 'brand') {
                return sortConfig.direction === 'asc'
                    ? a.brand?.brandName?.localeCompare(b.brand?.brandName)
                    : b.brand?.brandName?.localeCompare(a.brand?.brandName);
            }
            if (sortConfig.key === 'influencer') {
                return sortConfig.direction === 'asc'
                    ? a.influencer?.username?.localeCompare(b.influencer?.username)
                    : b.influencer?.username?.localeCompare(a.influencer?.username);
            }
            if (sortConfig.key === 'budget') {
                return sortConfig.direction === 'asc'
                    ? (a.budget || 0) - (b.budget || 0)
                    : (b.budget || 0) - (a.budget || 0);
            }
            if (sortConfig.key === 'status') {
                return sortConfig.direction === 'asc'
                    ? a.status?.localeCompare(b.status)
                    : b.status?.localeCompare(a.status);
            }
            if (sortConfig.key === 'createdAt') {
                return sortConfig.direction === 'asc'
                    ? new Date(a.createdAt) - new Date(b.createdAt)
                    : new Date(b.createdAt) - new Date(a.createdAt);
            }
            return 0;
        });

    // Get status badge class
    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'in_progress':
                return 'bg-blue-100 text-blue-800 border border-blue-200';
            case 'accepted':
                return 'bg-purple-100 text-purple-800 border border-purple-200';
            case 'pending':
                return 'bg-orange-100 text-orange-800 border border-orange-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border border-red-200';
            case 'cancelled':
                return 'bg-gray-100 text-gray-800 border border-gray-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed':
                return <FaCheckCircle className="text-green-500" />;
            case 'in_progress':
                return <FaPlayCircle className="text-blue-500" />;
            case 'accepted':
                return <FaCheckCircle className="text-purple-500" />;
            case 'pending':
                return <MdPendingActions className="text-orange-500" />;
            case 'rejected':
                return <FaTimesCircle className="text-red-500" />;
            case 'cancelled':
                return <FaStopCircle className="text-gray-500" />;
            default:
                return <FaClock className="text-gray-500" />;
        }
    };

    // Get collaboration type badge
    const getTypeBadge = (type) => {
        const types = {
            'sponsored_post': 'bg-pink-100 text-pink-800',
            'product_review': 'bg-blue-100 text-blue-800',
            'brand_ambassador': 'bg-purple-100 text-purple-800',
            'giveaway': 'bg-green-100 text-green-800',
            'event_attendance': 'bg-orange-100 text-orange-800',
            'content_creation': 'bg-yellow-100 text-yellow-800',
            'affiliate_marketing': 'bg-indigo-100 text-indigo-800',
            'other': 'bg-gray-100 text-gray-800'
        };
        return types[type] || 'bg-gray-100 text-gray-800';
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Format currency
    const formatCurrency = (amount, currency = 'INR') => {
        if (!amount) return 'N/A';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    // Calculate progress percentage
    const calculateProgress = (collaboration) => {
        if (!collaboration.deliverables || collaboration.deliverables.length === 0) return 0;
        const completed = collaboration.deliverables.filter(d => 
            d.status === 'completed' || d.status === 'reviewed'
        ).length;
        return Math.round((completed / collaboration.deliverables.length) * 100);
    };

    // Handle page change
    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchCollaborations(page);
        }
    };

    // Copy to clipboard
    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
                <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
                <div className="flex-1 p-6">
                    <div className="max-w-7xl mx-auto animate-pulse space-y-6">
                        <div className="h-10 bg-gray-200 rounded w-1/4"></div>
                        <div className="grid grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
                            ))}
                        </div>
                        <div className="h-12 bg-gray-200 rounded-lg"></div>
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
            {/* Sidebar */}
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Main Content */}
            <div className="flex-1 p-4 md:p-6 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <button
                                onClick={() => window.history.back()}
                                className="p-2 hover:bg-gray-100 rounded-lg transition"
                            >
                                <FaArrowLeft className="text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Manage Collaborations</h1>
                                <p className="text-gray-600 mt-2">View and monitor all brand-influencer collaborations</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => fetchCollaborations(pagination.currentPage)}
                            disabled={loading}
                            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 shadow-sm"
                        >
                            <FaSync className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {/* Total Collaborations */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Collaborations</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center">
                                <FaHandshake className="text-purple-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                                {stats.completed} completed
                            </span>
                        </div>
                    </motion.div>

                    {/* Active Collaborations */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active</p>
                                <p className="text-3xl font-bold text-blue-600 mt-2">
                                    {stats.accepted + stats.inProgress}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center">
                                <FaPlayCircle className="text-blue-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xs text-gray-500">
                                {stats.accepted} accepted · {stats.inProgress} in progress
                            </div>
                        </div>
                    </motion.div>

                    {/* Pending */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Pending Approval</p>
                                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pending}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center">
                                <MdPendingActions className="text-orange-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xs text-gray-500">Awaiting response</div>
                        </div>
                    </motion.div>

                    {/* Total Budget */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Budget</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">
                                    {formatCurrency(stats.totalBudget, 'INR')}
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-50 rounded-xl flex items-center justify-center">
                                <FaMoneyBillWave className="text-green-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xs text-gray-500">
                                Avg: {formatCurrency(stats.averageBudget, 'INR')}
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Search and Filters Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Search */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Collaborations
                            </label>
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by title, brand, influencer, or description..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition"
                                />
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="lg:w-48">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Status
                            </label>
                            <div className="relative">
                                <FaFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition appearance-none bg-white"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="accepted">Accepted</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="rejected">Rejected</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                        </div>

                        {/* Type Filter */}
                        <div className="lg:w-48">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Type
                            </label>
                            <div className="relative">
                                <FaTag className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={typeFilter}
                                    onChange={(e) => setTypeFilter(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition appearance-none bg-white"
                                >
                                    <option value="all">All Types</option>
                                    <option value="sponsored_post">Sponsored Post</option>
                                    <option value="product_review">Product Review</option>
                                    <option value="brand_ambassador">Brand Ambassador</option>
                                    <option value="giveaway">Giveaway</option>
                                    <option value="event_attendance">Event Attendance</option>
                                    <option value="content_creation">Content Creation</option>
                                    <option value="affiliate_marketing">Affiliate Marketing</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Collaborations Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('title')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Collaboration
                                            {getSortIcon('title')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('brand')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Brand
                                            {getSortIcon('brand')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('influencer')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Influencer
                                            {getSortIcon('influencer')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Type & Dates
                                    </th>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('budget')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Budget
                                            {getSortIcon('budget')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('status')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Status
                                            {getSortIcon('status')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredCollaborations.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <FaHandshake className="text-gray-300 text-5xl mb-4" />
                                                <h3 className="text-lg font-medium text-gray-900 mb-2">No collaborations found</h3>
                                                <p className="text-gray-500">
                                                    {searchTerm ? 'Try a different search term' : 'No collaborations exist yet'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredCollaborations.map((collab) => (
                                        <motion.tr
                                            key={collab._id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {collab.title}
                                                    </div>
                                                    <div className="text-xs text-gray-500 line-clamp-2">
                                                        {collab.description?.substring(0, 60)}...
                                                    </div>
                                                    <div className="text-xs text-gray-400">
                                                        {formatDate(collab.createdAt)}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {collab.brand?.logo && collab.brand.logo !== 'default-brand-logo.png' ? (
                                                        <img
                                                            className="h-8 w-8 rounded-lg object-cover"
                                                            src={collab.brand.logo}
                                                            alt={collab.brand.brandName}
                                                        />
                                                    ) : (
                                                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center">
                                                            <FaBuilding className="text-purple-600" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {collab.brand?.brandName}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {collab.brand?.industry?.join(', ')}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {collab.influencer?.image && collab.influencer.image !== 'default-profile.png' ? (
                                                        <img
                                                            className="h-8 w-8 rounded-lg object-cover"
                                                            src={collab.influencer.image}
                                                            alt={collab.influencer.username}
                                                        />
                                                    ) : (
                                                        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center">
                                                            <FaUserCircle className="text-purple-600 text-lg" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {collab.influencer?.name}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            @{collab.influencer?.username}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(collab.collaborationType)}`}>
                                                        {collab.collaborationType?.replace('_', ' ')}
                                                    </span>
                                                    <div className="text-xs text-gray-500 flex items-center gap-1">
                                                        <FaCalendarAlt className="text-gray-400" />
                                                        {formatDate(collab.proposedStartDate)} - {formatDate(collab.proposedEndDate)}
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-400"
                                                            style={{ width: `${calculateProgress(collab)}%` }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-semibold text-gray-900">
                                                        {formatCurrency(collab.budget, collab.currency)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Payment: {collab.paymentStatus || 'pending'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(collab.status)}`}>
                                                        {getStatusIcon(collab.status)}
                                                        {collab.status?.replace('_', ' ')}
                                                    </span>
                                                    <div className="text-xs text-gray-500">
                                                        Initiated by: {collab.initiatedBy}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedCollaboration(collab);
                                                            setShowModal(true);
                                                        }}
                                                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                                    >
                                                        <FaEye /> View
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            copyToClipboard(collab._id);
                                                        }}
                                                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                                    >
                                                        <MdContentCopy /> ID
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {filteredCollaborations.length > 0 && (
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <div className="text-sm text-gray-700">
                                Showing <span className="font-medium">{filteredCollaborations.length}</span> of{' '}
                                <span className="font-medium">{pagination.totalItems}</span> collaborations
                                {searchTerm && ' (filtered)'}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                    disabled={pagination.currentPage === 1}
                                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1 bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-lg">
                                    {pagination.currentPage}
                                </span>
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                    disabled={pagination.currentPage === pagination.totalPages}
                                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Status Distribution Summary */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
                        <div className="space-y-4">
                            {[
                                { status: 'Pending', count: stats.pending, color: 'from-orange-500 to-orange-400' },
                                { status: 'Accepted', count: stats.accepted, color: 'from-purple-500 to-purple-400' },
                                { status: 'In Progress', count: stats.inProgress, color: 'from-blue-500 to-blue-400' },
                                { status: 'Completed', count: stats.completed, color: 'from-green-500 to-green-400' },
                                { status: 'Rejected', count: stats.rejected, color: 'from-red-500 to-red-400' },
                                { status: 'Cancelled', count: stats.cancelled, color: 'from-gray-500 to-gray-400' }
                            ].filter(item => item.count > 0).map((item) => (
                                <div key={item.status} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.status}</span>
                                        <span className="font-medium text-gray-900">
                                            {item.count} ({((item.count / stats.total) * 100).toFixed(1)}%)
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                                            style={{ width: `${(item.count / stats.total) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl">
                                <p className="text-sm text-purple-600">Completion Rate</p>
                                <p className="text-2xl font-bold text-purple-900">
                                    {stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%
                                </p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl">
                                <p className="text-sm text-blue-600">Avg. Budget</p>
                                <p className="text-2xl font-bold text-blue-900">
                                    {formatCurrency(stats.averageBudget, 'INR')}
                                </p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl">
                                <p className="text-sm text-green-600">Success Rate</p>
                                <p className="text-2xl font-bold text-green-900">
                                    {stats.total > 0 ? (((stats.completed) / (stats.completed + stats.rejected + stats.cancelled)) * 100).toFixed(1) : 0}%
                                </p>
                            </div>
                            <div className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl">
                                <p className="text-sm text-orange-600">Active Now</p>
                                <p className="text-2xl font-bold text-orange-900">
                                    {stats.accepted + stats.inProgress}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Collaboration Detail Modal */}
            {showModal && selectedCollaboration && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6">
                            {/* Modal Header */}
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">{selectedCollaboration.title}</h2>
                                    <p className="text-gray-600">Collaboration Details</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedCollaboration(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <FaTimesCircle className="text-xl" />
                                </button>
                            </div>

                            {/* Status Banner */}
                            <div className={`mb-6 p-4 rounded-xl flex items-center justify-between ${getStatusBadgeClass(selectedCollaboration.status)}`}>
                                <div className="flex items-center gap-2">
                                    {getStatusIcon(selectedCollaboration.status)}
                                    <span className="font-semibold">
                                        Status: {selectedCollaboration.status?.replace('_', ' ')}
                                    </span>
                                </div>
                                <span className="text-sm">
                                    Initiated by: {selectedCollaboration.initiatedBy}
                                </span>
                            </div>

                            {/* Collaboration Info Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                                {/* Brand Information */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Brand Information</h3>
                                    <div className="flex items-center gap-4">
                                        {selectedCollaboration.brand?.logo && selectedCollaboration.brand.logo !== 'default-brand-logo.png' ? (
                                            <img
                                                className="h-16 w-16 rounded-xl object-cover border border-gray-200"
                                                src={selectedCollaboration.brand.logo}
                                                alt={selectedCollaboration.brand.brandName}
                                            />
                                        ) : (
                                            <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 border border-purple-200 flex items-center justify-center">
                                                <FaBuilding className="text-purple-600 text-2xl" />
                                            </div>
                                        )}
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-900">{selectedCollaboration.brand?.brandName}</h4>
                                            <p className="text-sm text-gray-600">{selectedCollaboration.brand?.industry?.join(', ')}</p>
                                            <p className="text-xs text-gray-500 mt-1">{selectedCollaboration.brand?.website}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Influencer Information */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Influencer Information</h3>
                                    <div className="flex items-center gap-4">
                                        {selectedCollaboration.influencer?.image && selectedCollaboration.influencer.image !== 'default-profile.png' ? (
                                            <img
                                                className="h-16 w-16 rounded-xl object-cover border border-gray-200"
                                                src={selectedCollaboration.influencer.image}
                                                alt={selectedCollaboration.influencer.name}
                                            />
                                        ) : (
                                            <div className="h-16 w-16 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 border border-purple-200 flex items-center justify-center">
                                                <FaUserCircle className="text-purple-600 text-2xl" />
                                            </div>
                                        )}
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-900">{selectedCollaboration.influencer?.name}</h4>
                                            <p className="text-sm text-gray-600">@{selectedCollaboration.influencer?.username}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                {getPlatformIcon(selectedCollaboration.influencer?.platform)}
                                                <span className="text-xs text-gray-500">{selectedCollaboration.influencer?.platform}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Collaboration Details */}
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-xs text-gray-500">Collaboration Type</p>
                                    <p className="font-medium mt-1">{selectedCollaboration.collaborationType?.replace('_', ' ')}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-xs text-gray-500">Budget</p>
                                    <p className="font-medium mt-1">
                                        {formatCurrency(selectedCollaboration.budget, selectedCollaboration.currency)}
                                    </p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-xs text-gray-500">Payment Status</p>
                                    <p className="font-medium mt-1 capitalize">{selectedCollaboration.paymentStatus || 'Pending'}</p>
                                </div>
                            </div>

                            {/* Timeline */}
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">Timeline</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Proposed Start</p>
                                        <p className="font-medium">{formatDate(selectedCollaboration.proposedStartDate)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Proposed End</p>
                                        <p className="font-medium">{formatDate(selectedCollaboration.proposedEndDate)}</p>
                                    </div>
                                    {selectedCollaboration.actualStartDate && (
                                        <div>
                                            <p className="text-xs text-gray-500">Actual Start</p>
                                            <p className="font-medium">{formatDate(selectedCollaboration.actualStartDate)}</p>
                                        </div>
                                    )}
                                    {selectedCollaboration.actualEndDate && (
                                        <div>
                                            <p className="text-xs text-gray-500">Actual End</p>
                                            <p className="font-medium">{formatDate(selectedCollaboration.actualEndDate)}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                                <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                                    {selectedCollaboration.description}
                                </p>
                            </div>

                            {/* Requirements */}
                            {selectedCollaboration.requirements && selectedCollaboration.requirements.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Requirements</h3>
                                    <ul className="list-disc list-inside space-y-1 bg-gray-50 p-4 rounded-lg">
                                        {selectedCollaboration.requirements.map((req, idx) => (
                                            <li key={idx} className="text-sm text-gray-700">{req}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Deliverables */}
                            {selectedCollaboration.deliverables && selectedCollaboration.deliverables.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Deliverables</h3>
                                    <div className="space-y-2">
                                        {selectedCollaboration.deliverables.map((deliverable, idx) => (
                                            <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <p className="text-sm font-medium text-gray-900">{deliverable.description}</p>
                                                        <p className="text-xs text-gray-500">Deadline: {formatDate(deliverable.deadline)}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                        deliverable.status === 'completed' || deliverable.status === 'reviewed'
                                                            ? 'bg-green-100 text-green-800'
                                                            : deliverable.status === 'in_progress'
                                                                ? 'bg-blue-100 text-blue-800'
                                                                : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                        {deliverable.status?.replace('_', ' ')}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Content Types */}
                            {selectedCollaboration.contentType && selectedCollaboration.contentType.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Content Types</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedCollaboration.contentType.map((type, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                                                {type.replace('_', ' ')}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tags */}
                            {selectedCollaboration.tags && selectedCollaboration.tags.length > 0 && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Tags</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedCollaboration.tags.map((tag, idx) => (
                                            <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Message Stats */}
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Communication</h3>
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        <MdMessage className="text-gray-400" />
                                        <span className="text-sm">{selectedCollaboration.messages?.length || 0} messages</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MdAnalytics className="text-gray-400" />
                                        <span className="text-sm">Progress: {calculateProgress(selectedCollaboration)}%</span>
                                    </div>
                                </div>
                            </div>

                            {/* Registration Info */}
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">System Info</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Created At</p>
                                        <p className="font-medium">{formatDate(selectedCollaboration.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Last Updated</p>
                                        <p className="font-medium">{formatDate(selectedCollaboration.updatedAt)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Close Button */}
                            <div className="mt-6 flex justify-end">
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedCollaboration(null);
                                    }}
                                    className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-500 text-white rounded-xl hover:from-gray-700 hover:to-gray-600 transition shadow-md"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminCollaborations;