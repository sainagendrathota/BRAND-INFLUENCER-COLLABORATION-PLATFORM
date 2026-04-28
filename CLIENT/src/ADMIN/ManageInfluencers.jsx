import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaUserFriends,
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
    FaTag 
} from 'react-icons/fa';
import { MdPendingActions, MdVerified, MdContentCopy } from 'react-icons/md';
import { SiLinkedin } from 'react-icons/si';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import toast from 'react-hot-toast';
import Sidebar from '../Sidebar';

const ManageInfluencers = () => {
    const [influencers, setInfluencers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [platformFilter, setPlatformFilter] = useState('all');
    const [selectedInfluencer, setSelectedInfluencer] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('influencers');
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
        approved: 0,
        rejected: 0,
        verified: 0,
        totalRatings: 0,
        averageRating: 0
    });

    // Fetch influencers data
    const fetchInfluencers = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get(`auth/v1/admin/influencers?page=${page}&limit=10`);
            const responseData = response.data;
            const influencersData = responseData.influencers || [];

            setInfluencers(influencersData);

            // Set pagination
            if (responseData.pagination) {
                setPagination(responseData.pagination);
            }

            // Calculate stats
            const total = influencersData.length;
            const pending = influencersData.filter(b => b.accountStatus === 'Pending').length;
            const approved = influencersData.filter(b => b.accountStatus === 'Approved').length;
            const rejected = influencersData.filter(b => b.accountStatus === 'Rejected').length;
            const verified = influencersData.filter(b => b.isVerified).length;
            const totalRatings = influencersData.reduce((sum, b) => sum + (b.totalRatings || 0), 0);
            const averageRating = influencersData.length > 0
                ? influencersData.reduce((sum, b) => sum + (b.averageRating || 0), 0) / influencersData.length
                : 0;

            setStats({
                total,
                pending,
                approved,
                rejected,
                verified,
                totalRatings,
                averageRating: parseFloat(averageRating.toFixed(1))
            });
        } catch (error) {
            console.error('Error fetching influencers:', error);
            toast.error('Failed to load influencers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInfluencers();
    }, []);

    // Handle influencer status update
    const handleStatusUpdate = async (influencerId, newStatus, reason = '') => {
        try {
            setActionLoading(true);

            const action = newStatus === 'Approved' ? 'accept' : 'reject'; // Action for approve/reject
            const payload = {
                action,
                reason: reason || ''
            };

            const response = await axiosInstance.patch(
                `auth/v1/admin/approve/influencer/${influencerId}`,
                payload
            );

            if (response.data.success || response.status === 200) {
                setInfluencers(prevInfluencers =>
                    prevInfluencers.map(influencer =>
                        influencer._id === influencerId
                            ? { ...influencer, accountStatus: newStatus, isVerified: newStatus === 'Approved' }
                            : influencer
                    )
                );

                // Update stats
                setStats(prevStats => {
                    const updatedStats = { ...prevStats };
                    const influencer = influencers.find(b => b._id === influencerId);
                    const oldStatus = influencer?.accountStatus;

                    // Decrement old status count
                    if (oldStatus === 'Pending') updatedStats.pending--;
                    if (oldStatus === 'Approved') {
                        updatedStats.approved--;
                        updatedStats.verified--;
                    }
                    if (oldStatus === 'Rejected') updatedStats.rejected--;

                    // Increment new status count
                    if (newStatus === 'Pending') updatedStats.pending++;
                    if (newStatus === 'Approved') {
                        updatedStats.approved++;
                        updatedStats.verified++;
                    }
                    if (newStatus === 'Rejected') updatedStats.rejected++;

                    return updatedStats;
                });

                toast.success(`Influencer ${newStatus.toLowerCase()} successfully`);
                setShowModal(false);
                setSelectedInfluencer(null);
            }
        } catch (error) {
            console.error('Error updating influencer status:', error);
            toast.error(error.response?.data?.message || 'Failed to update influencer status');
        } finally {
            setActionLoading(false);
        }
    };

    // Handle bulk actions
    const handleBulkAction = async (action, selectedIds) => {
        try {
            setActionLoading(true);

            if (action === 'approve') {
                await Promise.all(
                    selectedIds.map(id =>
                        axiosInstance.put(`auth/v1/admin/influencers/${id}/status`, { status: 'Approved' })
                    )
                );
                toast.success(`${selectedIds.length} influencers approved successfully`);
            } else if (action === 'reject') {
                await Promise.all(
                    selectedIds.map(id =>
                        axiosInstance.put(`auth/v1/admin/influencers/${id}/status`, { status: 'Rejected' })
                    )
                );
                toast.success(`${selectedIds.length} influencers rejected successfully`);
            }

            fetchInfluencers();

        } catch (error) {
            console.error('Error in bulk action:', error);
            toast.error('Failed to perform bulk action');
        } finally {
            setActionLoading(false);
        }
    };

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

    // Sort and filter influencers
    const filteredInfluencers = influencers
        .filter(influencer => {
            const matchesSearch =
                influencer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                influencer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                influencer.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (Array.isArray(influencer.niche) && influencer.niche.some(niche =>
                    niche.toLowerCase().includes(searchTerm.toLowerCase())
                ));

            const matchesStatus =
                statusFilter === 'all' ||
                influencer.accountStatus?.toLowerCase() === statusFilter.toLowerCase();

            const matchesPlatform =
                platformFilter === 'all' ||
                influencer.platform?.toLowerCase() === platformFilter.toLowerCase();

            return matchesSearch && matchesStatus && matchesPlatform;
        })
        .sort((a, b) => {
            if (sortConfig.key === 'name') {
                return sortConfig.direction === 'asc'
                    ? a.name?.localeCompare(b.name)
                    : b.name?.localeCompare(a.name);
            }
            if (sortConfig.key === 'createdAt') {
                return sortConfig.direction === 'asc'
                    ? new Date(a.createdAt) - new Date(b.createdAt)
                    : new Date(b.createdAt) - new Date(a.createdAt);
            }
            if (sortConfig.key === 'accountStatus') {
                return sortConfig.direction === 'asc'
                    ? a.accountStatus?.localeCompare(b.accountStatus)
                    : b.accountStatus?.localeCompare(a.accountStatus);
            }
            if (sortConfig.key === 'averageRating') {
                return sortConfig.direction === 'asc'
                    ? (a.averageRating || 0) - (b.averageRating || 0)
                    : (b.averageRating || 0) - (a.averageRating || 0);
            }
            return 0;
        });

    // Get status badge class
    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'pending':
                return 'bg-orange-100 text-orange-800 border border-orange-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved':
                return <FaCheckCircle className="text-green-500" />;
            case 'pending':
                return <MdPendingActions className="text-orange-500" />;
            case 'rejected':
                return <FaTimesCircle className="text-red-500" />;
            default:
                return <FaClock className="text-gray-500" />;
        }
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

    // Get rating stars
    const renderStars = (rating) => {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);

        return (
            <div className="flex items-center">
                {[...Array(fullStars)].map((_, i) => (
                    <FaStar key={`full-${i}`} className="text-yellow-400 text-sm" />
                ))}
                {hasHalfStar && <FaStar className="text-yellow-400 text-sm" />}
                {[...Array(emptyStars)].map((_, i) => (
                    <FaStar key={`empty-${i}`} className="text-gray-300 text-sm" />
                ))}
                <span className="ml-2 text-xs text-gray-600">{rating.toFixed(1)}</span>
            </div>
        );
    };

    // Handle page change
    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchInfluencers(page);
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
                                <h1 className="text-3xl font-bold text-gray-900">Manage Influencers</h1>
                                <p className="text-gray-600 mt-2">Approve or reject influencer registrations</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => fetchInfluencers(pagination.currentPage)}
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
                    {/* Total Influencers */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Influencers</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{pagination.totalItems}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center">
                                <FaUserFriends className="text-purple-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                                {stats.verified} verified
                            </span>
                        </div>
                    </motion.div>

                    {/* Pending */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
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
                            <div className="text-xs text-gray-500">Awaiting review</div>
                        </div>
                    </motion.div>

                    {/* Average Rating */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Avg. Rating</p>
                                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.averageRating}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-yellow-100 to-yellow-50 rounded-xl flex items-center justify-center">
                                <FaStar className="text-yellow-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xs text-gray-500">{stats.totalRatings} total ratings</div>
                        </div>
                    </motion.div>

                    {/* Platform Distribution */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Platforms</p>
                                <div className="flex items-center gap-3 mt-2">
                                    {influencers.reduce((acc, inf) => {
                                        const platform = inf.platform || 'Unknown';
                                        acc[platform] = (acc[platform] || 0) + 1;
                                        return acc;
                                    }, {})['Instagram'] && (
                                            <div className="flex items-center gap-1">
                                                <FaInstagram className="text-pink-500" />
                                                <span className="text-sm font-semibold">{influencers.filter(i => i.platform === 'Instagram').length}</span>
                                            </div>
                                        )}
                                    {influencers.reduce((acc, inf) => {
                                        const platform = inf.platform || 'Unknown';
                                        acc[platform] = (acc[platform] || 0) + 1;
                                        return acc;
                                    }, {})['YouTube'] && (
                                            <div className="flex items-center gap-1">
                                                <FaYoutube className="text-red-500" />
                                                <span className="text-sm font-semibold">{influencers.filter(i => i.platform === 'YouTube').length}</span>
                                            </div>
                                        )}
                                </div>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center">
                                <FaGlobe className="text-blue-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-xs text-gray-500">Active platforms</div>
                        </div>
                    </motion.div>
                </div>

                {/* Search and Filters Section */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8">
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Search */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Search Influencers
                            </label>
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, username, or niche..."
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
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                        </div>

                        {/* Platform Filter */}
                        <div className="lg:w-48">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Filter by Platform
                            </label>
                            <div className="relative">
                                <FaGlobe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                <select
                                    value={platformFilter}
                                    onChange={(e) => setPlatformFilter(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition appearance-none bg-white"
                                >
                                    <option value="all">All Platforms</option>
                                    <option value="instagram">Instagram</option>
                                    <option value="youtube">YouTube</option>
                                    <option value="tiktok">TikTok</option>
                                    <option value="twitter">Twitter</option>
                                    <option value="linkedin">LinkedIn</option>
                                </select>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="lg:w-auto self-end">
                            <button
                                onClick={() => {
                                    const pendingIds = filteredInfluencers
                                        .filter(b => b.accountStatus === 'Pending')
                                        .map(b => b._id);
                                    if (pendingIds.length > 0) {
                                        if (window.confirm(`Approve all ${pendingIds.length} pending influencers?`)) {
                                            handleBulkAction('approve', pendingIds);
                                        }
                                    } else {
                                        toast.error('No pending influencers to approve');
                                    }
                                }}
                                disabled={actionLoading || stats.pending === 0}
                                className="w-full lg:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition disabled:opacity-50 shadow-md hover:shadow-lg"
                            >
                                <FaCheckCircle />
                                Approve All Pending ({stats.pending})
                            </button>
                        </div>
                    </div>
                </div>

                {/* Influencers Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('name')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Influencer
                                            {getSortIcon('name')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Platform & Niche
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Contact Info
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Rating & Stats
                                    </th>
                                    <th
                                        className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => handleSort('accountStatus')}
                                    >
                                        <div className="flex items-center gap-2">
                                            Status
                                            {getSortIcon('accountStatus')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredInfluencers.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <FaUserFriends className="text-gray-300 text-5xl mb-4" />
                                                <h3 className="text-lg font-medium text-gray-900 mb-2">No influencers found</h3>
                                                <p className="text-gray-500">
                                                    {searchTerm ? 'Try a different search term' : 'No influencers registered yet'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredInfluencers.map((influencer) => (
                                        <motion.tr
                                            key={influencer._id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-12 w-12">
                                                        {influencer.image && influencer.image !== 'default-profile.png' ? (
                                                            <img
                                                                className="h-12 w-12 rounded-xl object-cover border border-gray-200"
                                                                src={influencer.image}
                                                                alt={influencer.name}
                                                            />
                                                        ) : (
                                                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 border border-purple-200 flex items-center justify-center">
                                                                <FaUserFriends className="text-purple-600 text-lg" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-semibold text-gray-900">
                                                            {influencer.name}
                                                        </div>
                                                        <div className="text-sm text-gray-500 flex items-center gap-1">
                                                            @{influencer.username}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-1">
                                                            {formatDate(influencer.createdAt)}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2">
                                                        {getPlatformIcon(influencer.platform)}
                                                        <span className="text-sm font-medium text-gray-900">
                                                            {influencer.platform || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap gap-1">
                                                        {Array.isArray(influencer.niche) && influencer.niche.map((niche, idx) => (
                                                            <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                <FaTag className="mr-1 text-xs" />
                                                                {niche}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                                        <FaEnvelope className="text-gray-400" />
                                                        <span
                                                            className="cursor-pointer hover:text-orange-600 hover:underline"
                                                            onClick={() => copyToClipboard(influencer.email)}
                                                        >
                                                            {influencer.email}
                                                        </span>
                                                        <MdContentCopy className="text-gray-400 text-xs cursor-pointer hover:text-gray-600"
                                                            onClick={() => copyToClipboard(influencer.email)}
                                                        />
                                                    </div>
                                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                                        <FaPhone className="text-gray-400" />
                                                        {influencer.mobileNumber || 'N/A'}
                                                    </div>
                                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                                        <FaMapMarkerAlt className="text-gray-400" />
                                                        <span className="truncate max-w-[150px]">{influencer.location || 'N/A'}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div>
                                                        {renderStars(influencer.averageRating || 0)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {influencer.totalRatings || 0} ratings
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Verification: {influencer.verificationLevel || 'Basic'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(influencer.accountStatus)}`}>
                                                        {getStatusIcon(influencer.accountStatus)}
                                                        {influencer.accountStatus || 'Pending'}
                                                    </span>
                                                    {influencer.isVerified && (
                                                        <div className="flex items-center gap-1 text-green-600 text-xs">
                                                            <MdVerified />
                                                            Verified
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedInfluencer(influencer);
                                                            setShowModal(true);
                                                        }}
                                                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                                    >
                                                        <FaEye /> View
                                                    </button>

                                                    {influencer.accountStatus === 'Pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(influencer._id, 'Approved')}
                                                                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                                                                disabled={actionLoading}
                                                            >
                                                                <FaCheck /> Approve
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    const reason = prompt('Please provide a reason for rejection:');
                                                                    if (reason) {
                                                                        handleStatusUpdate(influencer._id, 'Rejected', reason);
                                                                    }
                                                                }}
                                                                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                                                            >
                                                                <FaTimesCircle /> Reject
                                                            </button>
                                                        </>
                                                    )}

                                                    {influencer.accountStatus === 'Approved' && (
                                                        <button
                                                            onClick={() => {
                                                                const reason = prompt('Please provide a reason for revoking approval:');
                                                                if (reason) {
                                                                    handleStatusUpdate(influencer._id, 'Rejected', reason);
                                                                }
                                                            }}
                                                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                                                            disabled={actionLoading}
                                                        >
                                                            <FaBan /> Revoke
                                                        </button>
                                                    )}

                                                    {influencer.accountStatus === 'Rejected' && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(influencer._id, 'Approved')}
                                                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                                                            disabled={actionLoading}
                                                        >
                                                            <FaCheck /> Re-approve
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {filteredInfluencers.length > 0 && (
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <div className="text-sm text-gray-700">
                                Showing <span className="font-medium">{filteredInfluencers.length}</span> of{' '}
                                <span className="font-medium">{pagination.totalItems}</span> influencers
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

                {/* Summary Stats */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
                        <div className="space-y-4">
                            {[
                                { status: 'Pending', count: stats.pending, color: 'from-orange-500 to-orange-400' },
                                { status: 'Approved', count: stats.approved, color: 'from-green-500 to-green-400' },
                                { status: 'Rejected', count: stats.rejected, color: 'from-red-500 to-red-400' }
                            ].map((item) => (
                                <div key={item.status} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.status}</span>
                                        <span className="font-medium text-gray-900">{item.count} influencers ({((item.count / pagination.totalItems) * 100).toFixed(1)}%)</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                                            style={{ width: `${(item.count / pagination.totalItems) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Distribution</h3>
                        <div className="space-y-4">
                            {Object.entries(
                                influencers.reduce((acc, inf) => {
                                    const platform = inf.platform || 'Unknown';
                                    acc[platform] = (acc[platform] || 0) + 1;
                                    return acc;
                                }, {})
                            ).map(([platform, count]) => (
                                <div key={platform} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <div className="flex items-center gap-2">
                                            {getPlatformIcon(platform)}
                                            <span className="text-gray-600">{platform}</span>
                                        </div>
                                        <span className="font-medium text-gray-900">{count} influencers ({((count / pagination.totalItems) * 100).toFixed(1)}%)</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400"
                                            style={{ width: `${(count / pagination.totalItems) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Influencer Detail Modal */}
            {showModal && selectedInfluencer && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6">
                            {/* Modal Header */}
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">{selectedInfluencer.name}</h2>
                                    <p className="text-gray-600">Influencer Details</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedInfluencer(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <FaTimesCircle className="text-xl" />
                                </button>
                            </div>

                            {/* Influencer Info Grid */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                                {/* Profile Information */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Profile Information</h3>
                                    <div className="flex items-center gap-4">
                                        <div className="h-20 w-20">
                                            {selectedInfluencer.image && selectedInfluencer.image !== 'default-profile.png' ? (
                                                <img
                                                    className="h-20 w-20 rounded-xl object-cover border border-gray-200"
                                                    src={selectedInfluencer.image}
                                                    alt={selectedInfluencer.name}
                                                />
                                            ) : (
                                                <div className="h-20 w-20 rounded-xl bg-gradient-to-br from-purple-100 to-purple-50 border border-purple-200 flex items-center justify-center">
                                                    <FaUserFriends className="text-purple-600 text-2xl" />
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-900">{selectedInfluencer.name}</h4>
                                            <p className="text-sm text-gray-600">@{selectedInfluencer.username}</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                {getPlatformIcon(selectedInfluencer.platform)}
                                                <span className="text-sm font-medium">{selectedInfluencer.platform}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Bio */}
                                    {selectedInfluencer.bio && (
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Bio</p>
                                            <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                                                {selectedInfluencer.bio}
                                            </p>
                                        </div>
                                    )}

                                    {/* Niches */}
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Niches</p>
                                        <div className="flex flex-wrap gap-1">
                                            {Array.isArray(selectedInfluencer.niche) && selectedInfluencer.niche.map((niche, idx) => (
                                                <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                                                    <FaTag className="mr-1 text-xs" />
                                                    {niche}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Contact & Stats */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Contact & Stats</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Email</p>
                                            <div className="flex items-center gap-2">
                                                <p className="font-medium">{selectedInfluencer.email}</p>
                                                <MdContentCopy
                                                    className="text-gray-400 text-sm cursor-pointer hover:text-gray-600"
                                                    onClick={() => copyToClipboard(selectedInfluencer.email)}
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <p className="font-medium">{selectedInfluencer.mobileNumber || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Location</p>
                                            <p className="font-medium">{selectedInfluencer.location || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Verification Level</p>
                                            <p className="font-medium">{selectedInfluencer.verificationLevel || 'Basic'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Rating</p>
                                            <div className="flex items-center gap-2">
                                                {renderStars(selectedInfluencer.averageRating || 0)}
                                                <span className="text-sm text-gray-600">
                                                    ({selectedInfluencer.totalRatings || 0} ratings)
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Collaboration Preferences */}
                                    {selectedInfluencer.collaborationPreferences && (
                                        <div>
                                            <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Collaboration Preferences</p>
                                            <div className="bg-gray-50 p-3 rounded-lg">
                                                <p className="text-sm text-gray-700">
                                                    Min Budget: ${selectedInfluencer.collaborationPreferences.minBudget || 0}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Registration Info */}
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Registration Details</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Registered On</p>
                                        <p className="font-medium">{formatDate(selectedInfluencer.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Last Updated</p>
                                        <p className="font-medium">{formatDate(selectedInfluencer.updatedAt)}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Status Actions */}
                            <div className="border-t pt-6">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Update Status</h3>
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        onClick={() => handleStatusUpdate(selectedInfluencer._id, 'Approved')}
                                        disabled={actionLoading}
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition disabled:opacity-50 shadow-md"
                                    >
                                        <FaCheckCircle /> Approve Influencer
                                    </button>
                                    <button
                                        onClick={() => {
                                            const reason = prompt('Please provide a reason for rejection:');
                                            if (reason) {
                                                handleStatusUpdate(selectedInfluencer._id, 'Rejected', reason);
                                            }
                                        }}
                                        disabled={actionLoading}
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl hover:from-red-700 hover:to-red-600 transition disabled:opacity-50 shadow-md"
                                    >
                                        <FaTimesCircle /> Reject Influencer
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default ManageInfluencers;


