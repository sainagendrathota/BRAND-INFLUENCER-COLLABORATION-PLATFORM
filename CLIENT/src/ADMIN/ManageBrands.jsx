// src/components/admin/ManageBrands.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaBuilding,
    FaCheckCircle,
    FaTimesCircle,
    FaEye,
    FaSearch,
    FaFilter,
    FaSync,
    FaUserTie,
    FaEnvelope,
    FaPhone,
    FaExternalLinkAlt,
    FaBan,
    FaCheck,
    FaClock,
    FaFileExport,
    FaUsers,
    FaArrowLeft,
    FaSort,
    FaSortUp,
    FaSortDown,
    FaCalendarAlt,
    FaDollarSign,
    FaTag,
    FaChartLine
} from 'react-icons/fa';
import { MdPendingActions, MdOutlineBusiness, MdVerified, MdCampaign } from 'react-icons/md';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import toast from 'react-hot-toast';
import Sidebar from '../Sidebar';

const ManageBrands = () => {
    const [brands, setBrands] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedBrand, setSelectedBrand] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('brands');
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
        activeCampaigns: 0,
        totalSpent: 0
    });

    // Status display mapping (backend → frontend friendly label)
    const statusMap = {
        Active: 'Approved',
        Pending: 'Pending',
        Rejected: 'Rejected',
        Blocked: 'Blocked'
    };

    const fetchBrands = async (page = 1) => {
        try {
            setLoading(true);
            const response = await axiosInstance.get(`auth/v1/admin/brands?page=${page}&limit=10`);
            const responseData = response.data;
            const brandsData = responseData.brands || [];

            setBrands(brandsData);

            if (responseData.pagination) {
                setPagination(responseData.pagination);
            }

            // Calculate stats based on real backend statuses
            const total = brandsData.length;
            const pending = brandsData.filter(b => b.accountStatus === 'Pending').length;
            const approved = brandsData.filter(b => b.accountStatus === 'Active').length;
            const rejected = brandsData.filter(b => b.accountStatus === 'Rejected').length;
            const verified = brandsData.filter(b => b.isVerified).length;
            const activeCampaigns = brandsData.reduce((sum, b) => sum + (b.activeCampaigns || 0), 0);
            const totalSpent = brandsData.reduce((sum, b) => sum + (b.totalSpent || 0), 0);

            setStats({
                total,
                pending,
                approved,
                rejected,
                verified,
                activeCampaigns,
                totalSpent
            });

        } catch (error) {
            console.error('Error fetching brands:', error);
            toast.error('Failed to load brands');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBrands();
    }, []);

    // Updated status update handler – matches real API
    const handleStatusUpdate = async (brandId, action, reason = '') => {
        try {
            setActionLoading(true);

            const payload = { action };
            if (reason && action === 'reject') {
                payload.reason = reason;
            }

            const response = await axiosInstance.patch(
                `/auth/v1/admin/approve/brand/${brandId}`,
                payload
            );

            if (response.data.msg?.includes('successfully')) {
                const updatedStatus = action === 'accept' ? 'Active' : 'Rejected';

                // Update brands list
                setBrands(prev =>
                    prev.map(brand =>
                        brand._id === brandId
                            ? {
                                ...brand,
                                accountStatus: updatedStatus,
                                isVerified: action === 'accept'
                            }
                            : brand
                    )
                );

                // Update stats
                setStats(prevStats => {
                    const updated = { ...prevStats };
                    const brand = brands.find(b => b._id === brandId);
                    const oldStatus = brand?.accountStatus;

                    // Decrement old count
                    if (oldStatus === 'Pending') updated.pending--;
                    if (oldStatus === 'Active') {
                        updated.approved--;
                        updated.verified--;
                    }
                    if (oldStatus === 'Rejected') updated.rejected--;

                    // Increment new count
                    if (updatedStatus === 'Pending') updated.pending++;
                    if (updatedStatus === 'Active') {
                        updated.approved++;
                        updated.verified++;
                    }
                    if (updatedStatus === 'Rejected') updated.rejected++;

                    return updated;
                });

                toast.success(`Brand ${action === 'accept' ? 'approved' : 'rejected'} successfully`);
                setShowModal(false);
                setSelectedBrand(null);
            }
        } catch (error) {
            console.error('Status update failed:', error);
            const msg = error.response?.data?.message ||
                error.response?.data?.error ||
                'Failed to update brand status';
            toast.error(msg);
        } finally {
            setActionLoading(false);
        }
    };

    // Bulk action – also updated to use real API
    const handleBulkAction = async (action, selectedIds) => {
        try {
            setActionLoading(true);

            await Promise.all(
                selectedIds.map(id =>
                    axiosInstance.patch(`/auth/v1/admin/approve/brand/${id}`, { action })
                )
            );

            toast.success(`${selectedIds.length} brands ${action === 'accept' ? 'approved' : 'rejected'} successfully`);

            // Refresh list
            fetchBrands(pagination.currentPage);
        } catch (error) {
            console.error('Bulk action failed:', error);
            toast.error('Failed to perform bulk action');
        } finally {
            setActionLoading(false);
        }
    };

    const handleSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
        return sortConfig.direction === 'asc' ? <FaSortUp className="text-orange-500" /> : <FaSortDown className="text-orange-500" />;
    };

    const filteredBrands = brands
        .filter(brand => {
            const matchesSearch =
                brand.brandName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                brand.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (Array.isArray(brand.industry) && brand.industry.some(ind =>
                    ind.toLowerCase().includes(searchTerm.toLowerCase())
                ));

            const matchesStatus =
                statusFilter === 'all' ||
                (statusFilter === 'approved' && brand.accountStatus === 'Active') ||
                (statusFilter === 'pending' && brand.accountStatus === 'Pending') ||
                (statusFilter === 'rejected' && brand.accountStatus === 'Rejected');

            return matchesSearch && matchesStatus;
        })
        .sort((a, b) => {
            if (sortConfig.key === 'brandName') {
                return sortConfig.direction === 'asc'
                    ? a.brandName?.localeCompare(b.brandName)
                    : b.brandName?.localeCompare(a.brandName);
            }
            if (sortConfig.key === 'createdAt') {
                return sortConfig.direction === 'asc'
                    ? new Date(a.createdAt) - new Date(b.createdAt)
                    : new Date(b.createdAt) - new Date(a.createdAt);
            }
            if (sortConfig.key === 'accountStatus') {
                return sortConfig.direction === 'asc'
                    ? (a.accountStatus || '').localeCompare(b.accountStatus || '')
                    : (b.accountStatus || '').localeCompare(a.accountStatus || '');
            }
            if (sortConfig.key === 'totalSpent') {
                return sortConfig.direction === 'asc'
                    ? (a.totalSpent || 0) - (b.totalSpent || 0)
                    : (b.totalSpent || 0) - (a.totalSpent || 0);
            }
            return 0;
        });

    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'bg-green-100 text-green-800 border border-green-200';
            case 'pending':
                return 'bg-orange-100 text-orange-800 border border-orange-200';
            case 'rejected':
                return 'bg-red-100 text-red-800 border border-red-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return <FaCheckCircle className="text-green-500" />;
            case 'pending':
                return <MdPendingActions className="text-orange-500" />;
            case 'rejected':
                return <FaTimesCircle className="text-red-500" />;
            default:
                return <FaClock className="text-gray-500" />;
        }
    };

    const displayStatus = (status) => statusMap[status] || status || 'Unknown';

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= pagination.totalPages) {
            fetchBrands(page);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
                <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
                <div className="flex-1 p-6">
                    <div className="max-w-7xl mx-auto animate-pulse space-y-6">
                        <div className="h-10 bg-gray-200 rounded w-1/4"></div>
                        <div className="grid grid-cols-4 gap-4">
                            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>)}
                        </div>
                        <div className="h-12 bg-gray-200 rounded-lg"></div>
                        {[1, 2, 3, 4].map(i => <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>)}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

            <div className="flex-1 p-4 md:p-6 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div className="flex items-center gap-3">
                        <button onClick={() => window.history.back()} className="p-2 hover:bg-gray-100 rounded-lg transition">
                            <FaArrowLeft className="text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Manage Brands</h1>
                            <p className="text-gray-600 mt-2">Approve or reject brand registrations</p>
                        </div>
                    </div>

                    <button
                        onClick={() => fetchBrands(pagination.currentPage)}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 shadow-sm"
                    >
                        <FaSync className={loading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Brands</p>
                                <p className="text-3xl font-bold text-gray-900 mt-2">{pagination.totalItems}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-50 rounded-xl flex items-center justify-center">
                                <FaBuilding className="text-blue-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">{stats.verified} verified</div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Pending Approval</p>
                                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pending}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-xl flex items-center justify-center">
                                <MdPendingActions className="text-orange-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">Awaiting review</div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active Campaigns</p>
                                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.activeCampaigns}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-xl flex items-center justify-center">
                                <MdCampaign className="text-purple-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">Running campaigns</div>
                    </motion.div>

                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Spent</p>
                                <p className="text-3xl font-bold text-green-600 mt-2">${stats.totalSpent.toLocaleString()}</p>
                            </div>
                            <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-green-50 rounded-xl flex items-center justify-center">
                                <FaDollarSign className="text-green-600 text-xl" />
                            </div>
                        </div>
                        <div className="mt-4 text-xs text-gray-500">Platform revenue</div>
                    </motion.div>
                </div>

                {/* Search & Filter */}
                <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8">
                    <div className="flex flex-col lg:flex-row gap-6">
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Search Brands</label>
                            <div className="relative">
                                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or industry..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div className="lg:w-64">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Filter by Status</label>
                            <div className="relative">
                                <FaFilter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent appearance-none bg-white"
                                >
                                    <option value="all">All Status</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                        </div>

                        <div className="lg:w-auto self-end">
                            <button
                                onClick={() => {
                                    const pendingIds = brands.filter(b => b.accountStatus === 'Pending').map(b => b._id);
                                    if (pendingIds.length > 0 && window.confirm(`Approve all ${pendingIds.length} pending brands?`)) {
                                        handleBulkAction('accept', pendingIds);
                                    } else if (pendingIds.length === 0) {
                                        toast.error('No pending brands to approve');
                                    }
                                }}
                                disabled={actionLoading || stats.pending === 0}
                                className="w-full lg:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 disabled:opacity-50 shadow-md hover:shadow-lg"
                            >
                                <FaCheckCircle />
                                Approve All Pending ({stats.pending})
                            </button>
                        </div>
                    </div>
                </div>

                {/* Brands Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('brandName')}>
                                        <div className="flex items-center gap-2">Brand {getSortIcon('brandName')}</div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Industry & Info</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact & Website</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign Stats</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('accountStatus')}>
                                        <div className="flex items-center gap-2">Status {getSortIcon('accountStatus')}</div>
                                    </th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {filteredBrands.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <FaBuilding className="text-gray-300 text-5xl mb-4" />
                                                <h3 className="text-lg font-medium text-gray-900 mb-2">No brands found</h3>
                                                <p className="text-gray-500">
                                                    {searchTerm ? 'Try a different search term' : 'No brands registered yet'}
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredBrands.map(brand => (
                                        <motion.tr
                                            key={brand._id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            className="hover:bg-gray-50 transition"
                                        >
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 h-12 w-12">
                                                        {brand.logo && brand.logo !== 'default-brand-logo.png' ? (
                                                            <img src={brand.logo} alt={brand.brandName} className="h-12 w-12 rounded-xl object-cover border border-gray-200" />
                                                        ) : (
                                                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-orange-100 to-orange-50 border border-orange-200 flex items-center justify-center">
                                                                <FaBuilding className="text-orange-600 text-lg" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-semibold text-gray-900">{brand.brandName}</div>
                                                        <div className="text-sm text-gray-500 flex items-center gap-1">
                                                            <MdOutlineBusiness className="text-xs" />
                                                            {brand.companySize || 'N/A'}
                                                        </div>
                                                        <div className="text-xs text-gray-400 mt-1">{formatDate(brand.createdAt)}</div>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex flex-wrap gap-1">
                                                        {Array.isArray(brand.industry) && brand.industry.map((ind, idx) => (
                                                            <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                <FaTag className="mr-1 text-xs" />
                                                                {ind}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <div className="text-sm text-gray-600">{brand.businessType || 'N/A'}</div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="text-sm font-medium text-gray-900 flex items-center gap-1">
                                                        <FaUserTie className="text-gray-400" />
                                                        {brand.name} ({brand.contactPosition})
                                                    </div>
                                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                                        <FaEnvelope className="text-gray-400" />
                                                        {brand.email}
                                                    </div>
                                                    <div className="text-sm text-gray-600 flex items-center gap-1">
                                                        <FaPhone className="text-gray-400" />
                                                        {brand.mobileNumber || 'N/A'}
                                                    </div>
                                                    {brand.website && (
                                                        <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-sm text-orange-600 hover:text-orange-700 flex items-center gap-1">
                                                            <FaExternalLinkAlt className="text-xs" />
                                                            Website
                                                        </a>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-4">
                                                        <div>
                                                            <div className="text-xs text-gray-500">Campaigns</div>
                                                            <div className="text-sm font-semibold text-gray-900">{brand.activeCampaigns || 0} active</div>
                                                        </div>
                                                        <div>
                                                            <div className="text-xs text-gray-500">Total Spent</div>
                                                            <div className="text-sm font-semibold text-green-600">${(brand.totalSpent || 0).toLocaleString()}</div>
                                                        </div>
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        Budget: ${(brand.budgetRange?.min || 0).toLocaleString()} {brand.budgetRange?.currency || 'USD'}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="space-y-2">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold ${getStatusBadgeClass(brand.accountStatus)}`}>
                                                        {getStatusIcon(brand.accountStatus)}
                                                        {displayStatus(brand.accountStatus)}
                                                    </span>
                                                    {brand.isVerified && (
                                                        <div className="flex items-center gap-1 text-green-600 text-xs">
                                                            <MdVerified /> Verified
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedBrand(brand);
                                                            setShowModal(true);
                                                        }}
                                                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                                    >
                                                        <FaEye /> View
                                                    </button>

                                                    {brand.accountStatus === 'Pending' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleStatusUpdate(brand._id, 'accept')}
                                                                disabled={actionLoading}
                                                                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition disabled:opacity-50"
                                                            >
                                                                <FaCheck /> Approve
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    const reason = prompt('Please provide a reason for rejection:');
                                                                    if (reason) handleStatusUpdate(brand._id, 'reject', reason);
                                                                }}
                                                                className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition"
                                                            >
                                                                <FaTimesCircle /> Reject
                                                            </button>
                                                        </>
                                                    )}

                                                    {brand.accountStatus === 'Active' && (
                                                        <button
                                                            onClick={() => {
                                                                const reason = prompt('Please provide a reason for revoking approval:');
                                                                if (reason) handleStatusUpdate(brand._id, 'reject', reason);
                                                            }}
                                                            disabled={actionLoading}
                                                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
                                                        >
                                                            <FaBan /> Revoke
                                                        </button>
                                                    )}

                                                    {brand.accountStatus === 'Rejected' && (
                                                        <button
                                                            onClick={() => handleStatusUpdate(brand._id, 'accept')}
                                                            disabled={actionLoading}
                                                            className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition disabled:opacity-50"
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

                    {filteredBrands.length > 0 && (
                        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                            <div className="text-sm text-gray-700">
                                Showing <span className="font-medium">{filteredBrands.length}</span> of{' '}
                                <span className="font-medium">{pagination.totalItems}</span> brands
                                {searchTerm && ' (filtered)'}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage - 1)}
                                    disabled={pagination.currentPage === 1}
                                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Previous
                                </button>
                                <span className="px-3 py-1 bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-lg">
                                    {pagination.currentPage}
                                </span>
                                <button
                                    onClick={() => handlePageChange(pagination.currentPage + 1)}
                                    disabled={pagination.currentPage === pagination.totalPages}
                                    className="px-3 py-1 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Summary & Quick Actions */}
                <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Pending', count: stats.pending, color: 'from-orange-500 to-orange-400' },
                                { label: 'Approved', count: stats.approved, color: 'from-green-500 to-green-400' },
                                { label: 'Rejected', count: stats.rejected, color: 'from-red-500 to-red-400' }
                            ].map(item => (
                                <div key={item.label} className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">{item.label}</span>
                                        <span className="font-medium text-gray-900">
                                            {item.count} brands ({pagination.totalItems > 0 ? ((item.count / pagination.totalItems) * 100).toFixed(1) : 0}%)
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                                            style={{ width: `${pagination.totalItems > 0 ? (item.count / pagination.totalItems) * 100 : 0}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => {
                                    const pendingIds = brands.filter(b => b.accountStatus === 'Pending').map(b => b._id);
                                    if (pendingIds.length > 0 && window.confirm(`Approve all ${pendingIds.length} pending brands?`)) {
                                        handleBulkAction('accept', pendingIds);
                                    }
                                }}
                                disabled={stats.pending === 0 || actionLoading}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 disabled:opacity-50 shadow-md hover:shadow-lg"
                            >
                                <FaCheckCircle /> Approve All Pending ({stats.pending})
                            </button>

                            <button
                                onClick={() => {
                                    const exportData = {
                                        brands: filteredBrands,
                                        exportedAt: new Date().toISOString(),
                                        total: filteredBrands.length,
                                        stats
                                    };
                                    const dataStr = JSON.stringify(exportData, null, 2);
                                    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
                                    const link = document.createElement('a');
                                    link.setAttribute('href', dataUri);
                                    link.setAttribute('download', `brands_export_${new Date().toISOString().split('T')[0]}.json`);
                                    link.click();
                                    toast.success('Export started');
                                }}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 shadow-md hover:shadow-lg"
                            >
                                <FaFileExport /> Export Brands Data
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Detail Modal */}
            {showModal && selectedBrand && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                    >
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">{selectedBrand.brandName}</h2>
                                    <p className="text-gray-600">Brand Details</p>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        setSelectedBrand(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                                >
                                    <FaTimesCircle className="text-xl" />
                                </button>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Company Information</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Brand Name</p>
                                            <p className="font-medium">{selectedBrand.brandName}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Contact Person</p>
                                            <p className="font-medium">{selectedBrand.name} ({selectedBrand.contactPosition})</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Industries</p>
                                            <div className="flex flex-wrap gap-1 mt-1">
                                                {Array.isArray(selectedBrand.industry) && selectedBrand.industry.map((ind, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        <FaTag className="mr-1 text-xs" />
                                                        {ind}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Company Size</p>
                                            <p className="font-medium">{selectedBrand.companySize}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Business Type</p>
                                            <p className="font-medium">{selectedBrand.businessType}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Contact & Financial</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <p className="text-xs text-gray-500">Email</p>
                                            <p className="font-medium">{selectedBrand.email}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Phone</p>
                                            <p className="font-medium">{selectedBrand.mobileNumber}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Website</p>
                                            <a
                                                href={selectedBrand.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-orange-600 hover:text-orange-700 flex items-center gap-1 font-medium"
                                            >
                                                {selectedBrand.website}
                                                <FaExternalLinkAlt className="text-xs" />
                                            </a>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Budget Range</p>
                                            <p className="font-medium">
                                                ${(selectedBrand.budgetRange?.min || 0).toLocaleString()} {selectedBrand.budgetRange?.currency || 'USD'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-500">Campaign Stats</p>
                                            <div className="flex items-center gap-4 mt-1">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900">
                                                        {selectedBrand.activeCampaigns || 0} Active
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-green-600">
                                                        ${(selectedBrand.totalSpent || 0).toLocaleString()} Spent
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {selectedBrand.description && (
                                <div className="mb-6">
                                    <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Description</h3>
                                    <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedBrand.description}</p>
                                </div>
                            )}

                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Registration Details</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500">Registered On</p>
                                        <p className="font-medium">{formatDate(selectedBrand.createdAt)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Last Updated</p>
                                        <p className="font-medium">{formatDate(selectedBrand.updatedAt)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t pt-6">
                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Update Status</h3>
                                <div className="flex flex-wrap gap-3">
                                    <button
                                        onClick={() => handleStatusUpdate(selectedBrand._id, 'accept')}
                                        disabled={actionLoading}
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 disabled:opacity-50 shadow-md"
                                    >
                                        <FaCheckCircle /> Approve Brand
                                    </button>
                                    <button
                                        onClick={() => {
                                            const reason = prompt('Please provide a reason for rejection:');
                                            if (reason) handleStatusUpdate(selectedBrand._id, 'reject', reason);
                                        }}
                                        disabled={actionLoading}
                                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl hover:from-red-700 hover:to-red-600 disabled:opacity-50 shadow-md"
                                    >
                                        <FaTimesCircle /> Reject Brand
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

export default ManageBrands;