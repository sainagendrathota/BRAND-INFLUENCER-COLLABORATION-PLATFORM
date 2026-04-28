// src/components/BrandProfile.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    FaBuilding,
    FaUserTie,
    FaEnvelope,FaBullseye ,
    FaPhone,
    FaGlobe,
    FaUsers,
    FaDollarSign,
    FaTag,
    FaBriefcase,
    FaInstagram,
    FaYoutube,
    FaTiktok,
    FaTwitter,
    FaFacebook,
    FaLinkedin,
    FaEdit,
    FaSave,
    FaTimes,
    FaPlus,
    FaTrash,
    FaCheckCircle,
    FaExclamationCircle,
    FaSpinner,
    FaUpload,
    FaMapMarkerAlt,
    FaChartLine,
    FaHandshake,
    FaMoneyBillWave,
    FaStar,
    FaBell,
    FaCog,
    FaShieldAlt,
    FaFileAlt,
    FaCreditCard,
    FaArrowLeft
} from 'react-icons/fa';
import { MdEmail, MdBusiness, MdLocationOn } from 'react-icons/md';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import Sidebar from '../Sidebar';
import { useNavigate } from 'react-router-dom';

const BrandProfile = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [collaborationStats, setCollaborationStats] = useState(null);
    const [editedData, setEditedData] = useState({});
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    // Industry options
    const industryOptions = [
        'Fashion', 'Beauty', 'Fitness', 'Travel', 'Food & Beverage',
        'Technology', 'Gaming', 'Lifestyle', 'Finance', 'Education',
        'Health & Wellness', 'Automotive', 'Real Estate', 'Entertainment',
        'Sports', 'Photography', 'Music', 'Art & Design', 'Business',
        'Non-profit', 'Other'
    ];

    // Company size options
    const companySizeOptions = [
        '1-10 employees',
        '11-50 employees',
        '51-200 employees',
        '201-500 employees',
        '501-1000 employees',
        '1000+ employees'
    ];

    // Business type options
    const businessTypeOptions = [
        'Sole Proprietorship',
        'Partnership',
        'LLC',
        'Corporation',
        'Non-profit',
        'Startup',
        'Agency',
        'E-commerce',
        'Retail',
        'Wholesale',
        'Manufacturing',
        'Service Provider'
    ];

    // Preferred influencer types
    const influencerTypeOptions = [
        'Nano (1K-10K)',
        'Micro (10K-100K)',
        'Macro (100K-1M)',
        'Mega (1M+)',
        'Celebrity'
    ];

    // Content type options
    const contentTypeOptions = [
        'Sponsored Posts',
        'Product Reviews',
        'Brand Ambassadors',
        'Affiliate Marketing',
        'Giveaways',
        'Event Coverage',
        'Video Content',
        'Blog Posts',
        'Social Media Takeovers'
    ];

    useEffect(() => {
        fetchProfileData();
        fetchCollaborationStats();
    }, []);

    const fetchProfileData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Get current user data first to get ID
            const meResponse = await axiosInstance.get('/auth/v1/me');
            const userId = meResponse.data.data._id;

            // Fetch profile using the ID
            const response = await axiosInstance.get(`/auth/v1/profile/${userId}`);

            console.log('Profile data:', response.data);
            setProfileData(response.data);
            setEditedData(response.data);

            // Set logo preview
            if (response.data.logo) {
                setLogoPreview(response.data.logo);
            }

        } catch (err) {
            console.error('Error fetching profile:', err);
            setError(err.response?.data?.message || 'Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    const fetchCollaborationStats = async () => {
        try {
            // Fetch collaboration statistics from your collaboration endpoints
            // This is a placeholder - adjust based on your actual API
            const response = await axiosInstance.get('/auth/v1/brand/dashboard');
            const dashboardData = response.data?.data || {};

            setCollaborationStats({
                totalCollaborations: dashboardData.overview?.totalCollaborations || 0,
                activeCollaborations: dashboardData.overview?.activeCollaborations || 0,
                totalSpent: dashboardData.overview?.totalBudgetSpent || 0,
                completionRate: dashboardData.overview?.completionRate || '0%',
                averageROI: 0 // Add if available
            });

        } catch (err) {
            console.error('Error fetching collaboration stats:', err);
            // Don't set error here to avoid blocking profile display
            setCollaborationStats({
                totalCollaborations: 0,
                activeCollaborations: 0,
                totalSpent: 0,
                completionRate: '0%',
                averageROI: 0
            });
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditedData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleArrayInputChange = (field, value) => {
        setEditedData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleNestedInputChange = (parent, field, value) => {
        setEditedData(prev => ({
            ...prev,
            [parent]: {
                ...prev[parent],
                [field]: value
            }
        }));
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = async () => {
        try {
            setSaving(true);
            setError(null);
            setSuccess(null);

            const formData = new FormData();

            // Add basic fields
            if (editedData.brandName !== profileData.brandName) {
                formData.append('brandName', editedData.brandName);
            }
            if (editedData.contactPerson !== profileData.contactPerson) {
                formData.append('contactPerson', editedData.contactPerson);
            }
            if (editedData.contactPosition !== profileData.contactPosition) {
                formData.append('contactPosition', editedData.contactPosition);
            }
            if (editedData.mobileNumber !== profileData.mobileNumber) {
                formData.append('mobileNumber', editedData.mobileNumber);
            }
            if (editedData.businessType !== profileData.businessType) {
                formData.append('businessType', editedData.businessType);
            }
            if (editedData.industry !== profileData.industry) {
                formData.append('industry', JSON.stringify(editedData.industry || []));
            }
            if (editedData.companySize !== profileData.companySize) {
                formData.append('companySize', editedData.companySize);
            }
            if (editedData.website !== profileData.website) {
                formData.append('website', editedData.website);
            }
            if (editedData.description !== profileData.description) {
                formData.append('description', editedData.description);
            }

            // Add nested objects
            if (JSON.stringify(editedData.targetAudience) !== JSON.stringify(profileData.targetAudience)) {
                formData.append('targetAudience', JSON.stringify(editedData.targetAudience || {}));
            }
            if (JSON.stringify(editedData.budgetRange) !== JSON.stringify(profileData.budgetRange)) {
                formData.append('budgetRange', JSON.stringify(editedData.budgetRange || {}));
            }
            if (JSON.stringify(editedData.preferredInfluencerTypes) !== JSON.stringify(profileData.preferredInfluencerTypes)) {
                formData.append('preferredInfluencerTypes', JSON.stringify(editedData.preferredInfluencerTypes || []));
            }
            if (JSON.stringify(editedData.notificationPreferences) !== JSON.stringify(profileData.notificationPreferences)) {
                formData.append('notificationPreferences', JSON.stringify(editedData.notificationPreferences || {}));
            }
            if (JSON.stringify(editedData.billingInfo) !== JSON.stringify(profileData.billingInfo)) {
                formData.append('billingInfo', JSON.stringify(editedData.billingInfo || {}));
            }

            // Add logo if changed
            if (logoFile) {
                formData.append('logo', logoFile);
            }

            const response = await axiosInstance.patch('/auth/v1/brand/update-profile', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            setSuccess('Profile updated successfully!');
            setProfileData(editedData);
            setIsEditing(false);

            // Refresh profile data
            fetchProfileData();

        } catch (err) {
            console.error('Error updating profile:', err);
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);

            // Clear success message after 3 seconds
            setTimeout(() => {
                setSuccess(null);
            }, 3000);
        }
    };

    const handleCancelEdit = () => {
        setEditedData(profileData);
        setLogoPreview(profileData?.logo);
        setLogoFile(null);
        setIsEditing(false);
        setError(null);
    };

    const formatCurrency = (amount) => {
        if (!amount) return '$0';
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getInitials = (name) => {
        if (!name) return 'B';
        return name.charAt(0).toUpperCase();
    };

    const getPlatformIcon = (platform) => {
        const icons = {
            'instagram': <FaInstagram className="text-pink-500" />,
            'youtube': <FaYoutube className="text-red-500" />,
            'tiktok': <FaTiktok className="text-black" />,
            'twitter': <FaTwitter className="text-blue-400" />,
            'facebook': <FaFacebook className="text-blue-600" />,
            'linkedin': <FaLinkedin className="text-blue-700" />
        };
        return icons[platform?.toLowerCase()] || <FaGlobe className="text-gray-500" />;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-4xl text-blue-500 mx-auto mb-4" />
                    <p className="text-blue-600">Loading your brand profile...</p>
                </div>
            </div>
        );
    }

    if (error && !profileData) {
        return (
            <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
                <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-blue-200">
                    <FaExclamationCircle className="text-5xl text-blue-500 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Profile</h3>
                    <p className="text-gray-600 mb-6">{error}</p>
                    <button
                        onClick={fetchProfileData}
                        className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition flex items-center gap-2 mx-auto"
                    >
                        <FaSpinner className="animate-spin" /> Try Again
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
            <div className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate(-1)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                        >
                            <FaArrowLeft className="text-gray-600" />
                        </button>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                                <span className="bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">
                                    Brand Profile
                                </span>
                            </h1>
                            <p className="text-gray-600 mt-1">Manage your brand information and settings</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        {!isEditing ? (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition flex items-center gap-2 shadow-md"
                            >
                                <FaEdit /> Edit Profile
                            </button>
                        ) : (
                            <>
                                <button
                                    onClick={handleSaveProfile}
                                    disabled={saving}
                                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition flex items-center gap-2 shadow-md disabled:opacity-50"
                                >
                                    {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
                                    {saving ? 'Saving...' : 'Save Changes'}
                                </button>
                                <button
                                    onClick={handleCancelEdit}
                                    disabled={saving}
                                    className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition flex items-center gap-2 shadow-sm"
                                >
                                    <FaTimes /> Cancel
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Success/Error Messages */}
                {success && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-green-700"
                    >
                        <FaCheckCircle className="text-green-500 text-xl" />
                        <p className="font-medium">{success}</p>
                    </motion.div>
                )}

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-700"
                    >
                        <FaExclamationCircle className="text-red-500 text-xl" />
                        <p className="font-medium">{error}</p>
                    </motion.div>
                )}

                {/* Profile Overview Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8 mb-8 hover:shadow-2xl transition-shadow"
                >
                    <div className="flex flex-col md:flex-row gap-8">
                        {/* Logo Section */}
                        <div className="relative group">
                            <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 border-4 border-white shadow-lg">
                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
                                        alt={profileData?.brandName}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <FaBuilding className="text-6xl text-blue-300" />
                                    </div>
                                )}
                            </div>
                            {isEditing && (
                                <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition shadow-lg group-hover:scale-110">
                                    <FaUpload className="text-white text-sm" />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleLogoChange}
                                        className="hidden"
                                    />
                                </label>
                            )}
                            {profileData?.isVerified && (
                                <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5 shadow-lg">
                                    <FaCheckCircle className="text-white text-sm" />
                                </div>
                            )}
                        </div>

                        {/* Brand Info */}
                        <div className="flex-1">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                                <div>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="brandName"
                                            value={editedData.brandName || ''}
                                            onChange={handleInputChange}
                                            className="text-2xl md:text-3xl font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                            placeholder="Brand Name"
                                        />
                                    ) : (
                                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                                            {profileData?.brandName || 'Brand Name'}
                                        </h2>
                                    )}
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${profileData?.accountStatus === 'Active'
                                                ? 'bg-green-100 text-green-700'
                                                : profileData?.accountStatus === 'Pending'
                                                    ? 'bg-yellow-100 text-yellow-700'
                                                    : 'bg-red-100 text-red-700'
                                            }`}>
                                            {profileData?.accountStatus || 'Pending'}
                                        </span>
                                        {profileData?.isVerified && (
                                            <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
                                                <FaCheckCircle className="text-xs" /> Verified
                                            </span>
                                        )}
                                        {!profileData?.profileComplete && (
                                            <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                                                Profile {profileData?.profileComplete || 0}% Complete
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-4 md:mt-0 text-right">
                                    <p className="text-sm text-gray-500">Member since</p>
                                    <p className="font-medium text-gray-900">{formatDate(profileData?.createdAt)}</p>
                                </div>
                            </div>

                            {/* Contact Info Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaUserTie className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Contact Person</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="contactPerson"
                                                value={editedData.contactPerson || ''}
                                                onChange={handleInputChange}
                                                className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Contact Person"
                                            />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-900">
                                                {profileData?.contactPerson || 'Not specified'}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <MdEmail className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Email</p>
                                        <p className="text-sm font-medium text-gray-900">
                                            {profileData?.email || 'Not specified'}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaPhone className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Phone</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="mobileNumber"
                                                value={editedData.mobileNumber || ''}
                                                onChange={handleInputChange}
                                                className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Phone Number"
                                            />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-900">
                                                {profileData?.mobileNumber || 'Not specified'}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaGlobe className="text-blue-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500">Website</p>
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                name="website"
                                                value={editedData.website || ''}
                                                onChange={handleInputChange}
                                                className="text-sm font-medium text-blue-600 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="https://"
                                            />
                                        ) : (
                                            profileData?.website ? (
                                                <a
                                                    href={profileData.website}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-sm font-medium text-blue-600 hover:underline"
                                                >
                                                    {profileData.website.replace(/^https?:\/\//, '')}
                                                </a>
                                            ) : (
                                                <p className="text-sm font-medium text-gray-500">Not specified</p>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats Cards */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
                >
                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaHandshake className="text-blue-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {collaborationStats?.totalCollaborations || 0}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Collaborations</h3>
                        <p className="text-xs text-gray-500 mt-2">
                            {collaborationStats?.activeCollaborations || 0} active now
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaMoneyBillWave className="text-blue-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {formatCurrency(collaborationStats?.totalSpent || 0)}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Total Spent</h3>
                        <p className="text-xs text-gray-500 mt-2">
                            {collaborationStats?.completionRate || '0%'} completion rate
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaChartLine className="text-blue-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {collaborationStats?.averageROI || 0}%
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Average ROI</h3>
                        <p className="text-xs text-gray-500 mt-2">
                            Based on completed collaborations
                        </p>
                    </div>

                    <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                <FaShieldAlt className="text-blue-600 text-xl" />
                            </div>
                            <span className="text-2xl font-bold text-gray-900">
                                {profileData?.verificationLevel || 'Basic'}
                            </span>
                        </div>
                        <h3 className="text-gray-600 text-sm font-medium">Verification Level</h3>
                        <p className="text-xs text-gray-500 mt-2">
                            {profileData?.isVerified ? 'Verified Account' : 'Pending Verification'}
                        </p>
                    </div>
                </motion.div>

                {/* Main Profile Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Business Details */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="lg:col-span-2 space-y-8"
                    >
                        {/* About Section */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaBriefcase className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">About</h2>
                                </div>
                            </div>

                            {isEditing ? (
                                <textarea
                                    name="description"
                                    value={editedData.description || ''}
                                    onChange={handleInputChange}
                                    rows="4"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    placeholder="Tell brands about your company, mission, and values..."
                                />
                            ) : (
                                <p className="text-gray-700 leading-relaxed">
                                    {profileData?.description || 'No description provided yet.'}
                                </p>
                            )}
                        </div>

                        {/* Business Information */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <MdBusiness className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Business Information</h2>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Business Type */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Business Type
                                    </label>
                                    {isEditing ? (
                                        <select
                                            name="businessType"
                                            value={editedData.businessType || ''}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select Business Type</option>
                                            {businessTypeOptions.map(option => (
                                                <option key={option} value={option}>{option}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 font-medium">
                                            {profileData?.businessType || 'Not specified'}
                                        </p>
                                    )}
                                </div>

                                {/* Company Size */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Company Size
                                    </label>
                                    {isEditing ? (
                                        <select
                                            name="companySize"
                                            value={editedData.companySize || ''}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select Company Size</option>
                                            {companySizeOptions.map(option => (
                                                <option key={option} value={option}>{option}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <p className="text-gray-900 font-medium">
                                            {profileData?.companySize || 'Not specified'}
                                        </p>
                                    )}
                                </div>

                                {/* Industry */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Industry
                                    </label>
                                    {isEditing ? (
                                        <select
                                            multiple
                                            value={editedData.industry || []}
                                            onChange={(e) => {
                                                const values = Array.from(e.target.selectedOptions, option => option.value);
                                                handleArrayInputChange('industry', values);
                                            }}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                                        >
                                            {industryOptions.map(option => (
                                                <option key={option} value={option}>{option}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {profileData?.industry?.length > 0 ? (
                                                profileData.industry.map((item, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                                                    >
                                                        {item}
                                                    </span>
                                                ))
                                            ) : (
                                                <p className="text-gray-500">Not specified</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Contact Position */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Contact Position
                                    </label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="contactPosition"
                                            value={editedData.contactPosition || ''}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="e.g., Marketing Manager"
                                        />
                                    ) : (
                                        <p className="text-gray-900 font-medium">
                                            {profileData?.contactPosition || 'Not specified'}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Campaign Preferences */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaBullseye className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Campaign Preferences</h2>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {/* Target Audience */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Target Audience
                                    </label>
                                    {isEditing ? (
                                        <div className="space-y-3">
                                            <input
                                                type="text"
                                                value={editedData.targetAudience?.ageRange || ''}
                                                onChange={(e) => handleNestedInputChange('targetAudience', 'ageRange', e.target.value)}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Age Range (e.g., 18-35)"
                                            />
                                            <select
                                                multiple
                                                value={editedData.targetAudience?.gender || []}
                                                onChange={(e) => {
                                                    const values = Array.from(e.target.selectedOptions, option => option.value);
                                                    handleNestedInputChange('targetAudience', 'gender', values);
                                                }}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            >
                                                <option value="male">Male</option>
                                                <option value="female">Female</option>
                                                <option value="non-binary">Non-binary</option>
                                                <option value="all">All</option>
                                            </select>
                                            <input
                                                type="text"
                                                value={editedData.targetAudience?.interests || ''}
                                                onChange={(e) => handleNestedInputChange('targetAudience', 'interests', e.target.value)}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Interests (comma separated)"
                                            />
                                            <input
                                                type="text"
                                                value={editedData.targetAudience?.location || ''}
                                                onChange={(e) => handleNestedInputChange('targetAudience', 'location', e.target.value)}
                                                className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Target Location"
                                            />
                                        </div>
                                    ) : (
                                        <div className="bg-gray-50 rounded-xl p-4">
                                            {profileData?.targetAudience ? (
                                                <div className="space-y-2">
                                                    {profileData.targetAudience.ageRange && (
                                                        <p className="text-sm"><span className="font-medium">Age Range:</span> {profileData.targetAudience.ageRange}</p>
                                                    )}
                                                    {profileData.targetAudience.gender?.length > 0 && (
                                                        <p className="text-sm"><span className="font-medium">Gender:</span> {profileData.targetAudience.gender.join(', ')}</p>
                                                    )}
                                                    {profileData.targetAudience.interests && (
                                                        <p className="text-sm"><span className="font-medium">Interests:</span> {profileData.targetAudience.interests}</p>
                                                    )}
                                                    {profileData.targetAudience.location && (
                                                        <p className="text-sm"><span className="font-medium">Location:</span> {profileData.targetAudience.location}</p>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-gray-500">No target audience specified</p>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Budget Range */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Budget Range (per collaboration)
                                    </label>
                                    {isEditing ? (
                                        <div className="flex gap-4">
                                            <input
                                                type="number"
                                                value={editedData.budgetRange?.min || ''}
                                                onChange={(e) => handleNestedInputChange('budgetRange', 'min', parseInt(e.target.value))}
                                                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Min ($)"
                                            />
                                            <input
                                                type="number"
                                                value={editedData.budgetRange?.max || ''}
                                                onChange={(e) => handleNestedInputChange('budgetRange', 'max', parseInt(e.target.value))}
                                                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="Max ($)"
                                            />
                                        </div>
                                    ) : (
                                        <p className="text-gray-900 font-medium">
                                            {profileData?.budgetRange?.min && profileData?.budgetRange?.max
                                                ? `${formatCurrency(profileData.budgetRange.min)} - ${formatCurrency(profileData.budgetRange.max)}`
                                                : 'Not specified'}
                                        </p>
                                    )}
                                </div>

                                {/* Preferred Influencer Types */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-600 mb-2">
                                        Preferred Influencer Types
                                    </label>
                                    {isEditing ? (
                                        <select
                                            multiple
                                            value={editedData.preferredInfluencerTypes || []}
                                            onChange={(e) => {
                                                const values = Array.from(e.target.selectedOptions, option => option.value);
                                                handleArrayInputChange('preferredInfluencerTypes', values);
                                            }}
                                            className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                                        >
                                            {influencerTypeOptions.map(option => (
                                                <option key={option} value={option}>{option}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {profileData?.preferredInfluencerTypes?.length > 0 ? (
                                                profileData.preferredInfluencerTypes.map((type, index) => (
                                                    <span
                                                        key={index}
                                                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                                                    >
                                                        {type}
                                                    </span>
                                                ))
                                            ) : (
                                                <p className="text-gray-500">Not specified</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right Column - Additional Info */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        className="space-y-8"
                    >
                        {/* Social Links */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaUsers className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Social Links</h2>
                                </div>
                            </div>

                            {isEditing ? (
                                <div className="space-y-4">
                                    {['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin'].map((platform) => (
                                        <div key={platform} className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                                {getPlatformIcon(platform)}
                                            </div>
                                            <input
                                                type="text"
                                                value={editedData.socialLinks?.[platform] || ''}
                                                onChange={(e) => handleNestedInputChange('socialLinks', platform, e.target.value)}
                                                className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder={`${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {profileData?.socialLinks && Object.entries(profileData.socialLinks).length > 0 ? (
                                        Object.entries(profileData.socialLinks).map(([platform, url]) => (
                                            url && (
                                                <a
                                                    key={platform}
                                                    href={url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition"
                                                >
                                                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                                                        {getPlatformIcon(platform)}
                                                    </div>
                                                    <span className="text-sm text-blue-600 hover:underline capitalize">
                                                        {platform}
                                                    </span>
                                                </a>
                                            )
                                        ))
                                    ) : (
                                        <p className="text-gray-500 text-sm">No social links added</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Billing Information */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaCreditCard className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Billing Info</h2>
                                </div>
                            </div>

                            {isEditing ? (
                                <div className="space-y-4">
                                    <input
                                        type="text"
                                        value={editedData.billingInfo?.taxId || ''}
                                        onChange={(e) => handleNestedInputChange('billingInfo', 'taxId', e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Tax ID / VAT Number"
                                    />
                                    <input
                                        type="text"
                                        value={editedData.billingInfo?.billingAddress || ''}
                                        onChange={(e) => handleNestedInputChange('billingInfo', 'billingAddress', e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Billing Address"
                                    />
                                    <input
                                        type="text"
                                        value={editedData.billingInfo?.billingEmail || ''}
                                        onChange={(e) => handleNestedInputChange('billingInfo', 'billingEmail', e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Billing Email"
                                    />
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {profileData?.billingInfo ? (
                                        <>
                                            {profileData.billingInfo.taxId && (
                                                <div>
                                                    <p className="text-xs text-gray-500">Tax ID</p>
                                                    <p className="text-sm font-medium">{profileData.billingInfo.taxId}</p>
                                                </div>
                                            )}
                                            {profileData.billingInfo.billingAddress && (
                                                <div>
                                                    <p className="text-xs text-gray-500">Address</p>
                                                    <p className="text-sm font-medium">{profileData.billingInfo.billingAddress}</p>
                                                </div>
                                            )}
                                            {profileData.billingInfo.billingEmail && (
                                                <div>
                                                    <p className="text-xs text-gray-500">Email</p>
                                                    <p className="text-sm font-medium">{profileData.billingInfo.billingEmail}</p>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <p className="text-gray-500 text-sm">No billing information added</p>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Notification Preferences */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaBell className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Notifications</h2>
                                </div>
                            </div>

                            {isEditing ? (
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                        <span className="text-sm text-gray-700">Email Notifications</span>
                                        <input
                                            type="checkbox"
                                            checked={editedData.notificationPreferences?.emailNotifications || false}
                                            onChange={(e) => handleNestedInputChange('notificationPreferences', 'emailNotifications', e.target.checked)}
                                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                        />
                                    </label>
                                    <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                        <span className="text-sm text-gray-700">Campaign Updates</span>
                                        <input
                                            type="checkbox"
                                            checked={editedData.notificationPreferences?.campaignUpdates || false}
                                            onChange={(e) => handleNestedInputChange('notificationPreferences', 'campaignUpdates', e.target.checked)}
                                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                        />
                                    </label>
                                    <label className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                        <span className="text-sm text-gray-700">Influencer Requests</span>
                                        <input
                                            type="checkbox"
                                            checked={editedData.notificationPreferences?.influencerRequests || false}
                                            onChange={(e) => handleNestedInputChange('notificationPreferences', 'influencerRequests', e.target.checked)}
                                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                                        />
                                    </label>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between p-2">
                                        <span className="text-sm text-gray-700">Email Notifications</span>
                                        <span className={`text-sm font-medium ${profileData?.notificationPreferences?.emailNotifications ? 'text-green-600' : 'text-red-600'}`}>
                                            {profileData?.notificationPreferences?.emailNotifications ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between p-2">
                                        <span className="text-sm text-gray-700">Campaign Updates</span>
                                        <span className={`text-sm font-medium ${profileData?.notificationPreferences?.campaignUpdates ? 'text-green-600' : 'text-red-600'}`}>
                                            {profileData?.notificationPreferences?.campaignUpdates ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between p-2">
                                        <span className="text-sm text-gray-700">Influencer Requests</span>
                                        <span className={`text-sm font-medium ${profileData?.notificationPreferences?.influencerRequests ? 'text-green-600' : 'text-red-600'}`}>
                                            {profileData?.notificationPreferences?.influencerRequests ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Account Security */}
                        <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                        <FaShieldAlt className="text-blue-600" />
                                    </div>
                                    <h2 className="text-xl font-bold text-gray-900">Security</h2>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Last Login</p>
                                        <p className="text-xs text-gray-500">{formatDate(profileData?.lastLogin)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">Account Created</p>
                                        <p className="text-xs text-gray-500">{formatDate(profileData?.createdAt)}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => navigate('/brand/change-password')}
                                    className="w-full mt-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                                >
                                    Change Password
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default BrandProfile;