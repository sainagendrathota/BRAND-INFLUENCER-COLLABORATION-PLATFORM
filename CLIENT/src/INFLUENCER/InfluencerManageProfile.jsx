// src/pages/Influencer/ManageProfile.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FaUserCircle,
  FaUserFriends,
  FaEnvelope,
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
  FaArrowLeft,
  FaCog,
  FaBell,
  FaStar,
  FaLanguage,
  FaHeart,
  FaEye
} from 'react-icons/fa';
import { MdEmail, MdLocationOn, MdVerified, MdPending } from 'react-icons/md';
import { SiLinkedin } from 'react-icons/si';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import toast from 'react-hot-toast';
import Sidebar from '../Sidebar';

const InfluencerManageProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [editedData, setEditedData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // Niche options
  const nicheOptions = [
    "Fashion", "Beauty", "Lifestyle", "Fitness", "Travel", "Food",
    "Technology", "Gaming", "Education", "Business", "Parenting",
    "Health", "Sports", "Entertainment", "Finance", "Photography",
    "Music", "Art", "DIY", "Comedy", "Motivation", "Pets", "Nature"
  ];

  // Platform options
  const platformOptions = [
    "Instagram", "YouTube", "TikTok", "Twitter", "Facebook", "LinkedIn", "Multiple"
  ];

  // Language options
  const languageOptions = [
    "English", "Hindi", "Spanish", "French", "German", "Italian",
    "Portuguese", "Russian", "Japanese", "Korean", "Chinese", "Arabic",
    "Bengali", "Telugu", "Marathi", "Tamil", "Urdu", "Gujarati",
    "Kannada", "Malayalam", "Punjabi"
  ];

  // Content type options
  const contentTypeOptions = [
    "Post", "Story", "Reel", "Video", "Blog", "Live", "Review"
  ];

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get current user data
      const meResponse = await axiosInstance.get('/auth/v1/me');
      const userData = meResponse.data.data;
      const userId = userData._id;

      // Fetch profile using the ID
      const response = await axiosInstance.get(`/auth/v1/profile/${userId}`);
      
      setProfileData(response.data);
      setEditedData(response.data);

      // Set image preview
      if (response.data.image) {
        setImagePreview(response.data.image);
      }

    } catch (err) {
      console.error('Error fetching profile:', err);
      setError(err.response?.data?.message || 'Failed to load profile data');
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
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
        ...(prev[parent] || {}),
        [field]: value
      }
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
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

      // Add basic fields if changed
      if (editedData.username !== profileData.username) {
        formData.append('username', editedData.username);
      }
      if (editedData.name !== profileData.name) {
        formData.append('name', editedData.name);
      }
      if (editedData.mobileNumber !== profileData.mobileNumber) {
        formData.append('mobileNumber', editedData.mobileNumber);
      }
      if (editedData.address !== profileData.address) {
        formData.append('address', editedData.address);
      }
      if (editedData.bio !== profileData.bio) {
        formData.append('bio', editedData.bio);
      }
      if (editedData.platform !== profileData.platform) {
        formData.append('platform', editedData.platform);
      }
      if (editedData.location !== profileData.location) {
        formData.append('location', editedData.location);
      }
      if (JSON.stringify(editedData.niche) !== JSON.stringify(profileData.niche)) {
        formData.append('niche', JSON.stringify(editedData.niche || []));
      }
      if (JSON.stringify(editedData.languages) !== JSON.stringify(profileData.languages)) {
        formData.append('languages', JSON.stringify(editedData.languages || []));
      }

      // Add nested objects if changed
      if (JSON.stringify(editedData.collaborationPreferences) !== JSON.stringify(profileData.collaborationPreferences)) {
        formData.append('collaborationPreferences', JSON.stringify(editedData.collaborationPreferences || {}));
      }
      if (JSON.stringify(editedData.portfolio) !== JSON.stringify(profileData.portfolio)) {
        formData.append('portfolio', JSON.stringify(editedData.portfolio || {}));
      }

      // Add image if changed
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await axiosInstance.patch('/auth/v1/influencer/update-profile', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data) {
        setSuccess('Profile updated successfully!');
        setProfileData(editedData);
        setIsEditing(false);
        toast.success('Profile updated successfully');
        
        // Refresh profile data
        fetchProfileData();
      }

    } catch (err) {
      console.error('Error updating profile:', err);
      const errorMessage = err.response?.data?.message || 'Failed to update profile';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setSaving(false);
      setTimeout(() => setSuccess(null), 3000);
    }
  };

  const handleCancelEdit = () => {
    setEditedData(profileData);
    setImagePreview(profileData?.image);
    setImageFile(null);
    setIsEditing(false);
    setError(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      if (i < Math.floor(rating)) {
        stars.push(<FaStar key={i} className="text-yellow-400 text-sm" />);
      } else {
        stars.push(<FaStar key={i} className="text-gray-300 text-sm" />);
      }
    }
    return <div className="flex items-center gap-0.5">{stars}</div>;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar activeTab="profile" setActiveTab={() => {}} userType="INFLUENCER" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-600">Loading your profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error && !profileData) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar activeTab="profile" setActiveTab={() => {}} userType="INFLUENCER" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-red-200">
            <FaExclamationCircle className="text-5xl text-red-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">Failed to Load Profile</h3>
            <p className="text-gray-600 mb-6">{error}</p>
            <button
              onClick={fetchProfileData}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg hover:from-purple-700 hover:to-purple-600 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sidebar */}
      <Sidebar activeTab="profile" setActiveTab={setActiveTab} userType="INFLUENCER" />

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
                <span className="bg-gradient-to-r from-purple-500 to-purple-600 bg-clip-text text-transparent">
                  Manage Influencer Profile
                </span>
              </h1>
              <p className="text-gray-600 mt-1">Update your personal information and preferences</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl hover:from-purple-700 hover:to-purple-600 transition flex items-center gap-2 shadow-md"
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
            {/* Profile Image */}
            <div className="relative group">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-50 to-purple-100 border-4 border-white shadow-lg">
                {imagePreview && imagePreview !== 'default-profile.png' ? (
                  <img
                    src={imagePreview}
                    alt={profileData?.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FaUserCircle className="text-6xl text-purple-300" />
                  </div>
                )}
              </div>
              {isEditing && (
                <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-purple-700 transition shadow-lg group-hover:scale-110">
                  <FaUpload className="text-white text-sm" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
              {profileData?.isVerified && (
                <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5 shadow-lg">
                  <MdVerified className="text-white text-sm" />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                <div>
                  {isEditing ? (
                    <>
                      <input
                        type="text"
                        name="name"
                        value={editedData.name || ''}
                        onChange={handleInputChange}
                        className="text-2xl md:text-3xl font-bold text-gray-900 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Full Name"
                      />
                      <input
                        type="text"
                        name="username"
                        value={editedData.username || ''}
                        onChange={handleInputChange}
                        className="mt-2 text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Username"
                      />
                    </>
                  ) : (
                    <>
                      <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
                        {profileData?.name || 'Name'}
                      </h2>
                      <p className="text-gray-600">@{profileData?.username || 'username'}</p>
                    </>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      profileData?.accountStatus === 'Active'
                        ? 'bg-green-100 text-green-700'
                        : profileData?.accountStatus === 'Pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {profileData?.accountStatus || 'Pending'}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      profileData?.verificationLevel === 'Advanced'
                        ? 'bg-purple-100 text-purple-700'
                        : profileData?.verificationLevel === 'Intermediate'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {profileData?.verificationLevel || 'Basic'}
                    </span>
                    {profileData?.profileComplete < 100 && (
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                        Profile {profileData?.profileComplete || 0}% Complete
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-4 md:mt-0 text-right">
                  <p className="text-sm text-gray-500">Member since</p>
                  <p className="font-medium text-gray-900">{formatDate(profileData?.createdAt)}</p>
                  <div className="flex items-center gap-1 mt-1">
                    {renderStars(profileData?.averageRating || 0)}
                    <span className="text-xs text-gray-500 ml-1">({profileData?.totalRatings || 0})</span>
                  </div>
                </div>
              </div>

              {/* Contact Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <MdEmail className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium text-gray-900">
                      {profileData?.email || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FaPhone className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="mobileNumber"
                        value={editedData.mobileNumber || ''}
                        onChange={handleInputChange}
                        className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FaMapMarkerAlt className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    {isEditing ? (
                      <input
                        type="text"
                        name="location"
                        value={editedData.location || ''}
                        onChange={handleInputChange}
                        className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
                        placeholder="Location"
                      />
                    ) : (
                      <p className="text-sm font-medium text-gray-900">
                        {profileData?.location || 'Not specified'}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FaGlobe className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Platform</p>
                    {isEditing ? (
                      <select
                        name="platform"
                        value={editedData.platform || ''}
                        onChange={handleInputChange}
                        className="text-sm font-medium text-gray-900 bg-white border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      >
                        <option value="">Select Platform</option>
                        {platformOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                    ) : (
                      <p className="text-sm font-medium text-gray-900">
                        {profileData?.platform || 'Not specified'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Profile Tabs */}
        <div className="mb-6 border-b border-gray-200">
          <nav className="flex gap-6 overflow-x-auto">
            <button
              onClick={() => setActiveTab('profile')}
              className={`pb-3 px-1 font-medium text-sm border-b-2 transition whitespace-nowrap ${
                activeTab === 'profile'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Personal Info
            </button>
            <button
              onClick={() => setActiveTab('bio')}
              className={`pb-3 px-1 font-medium text-sm border-b-2 transition whitespace-nowrap ${
                activeTab === 'bio'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Bio & Details
            </button>
            <button
              onClick={() => setActiveTab('preferences')}
              className={`pb-3 px-1 font-medium text-sm border-b-2 transition whitespace-nowrap ${
                activeTab === 'preferences'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Collaboration Preferences
            </button>
            <button
              onClick={() => setActiveTab('social')}
              className={`pb-3 px-1 font-medium text-sm border-b-2 transition whitespace-nowrap ${
                activeTab === 'social'
                  ? 'border-purple-600 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Social Links
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Personal Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Address */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="address"
                      value={editedData.address || ''}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="Address"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">
                      {profileData?.address || 'Not specified'}
                    </p>
                  )}
                </div>

                {/* Languages */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Languages
                  </label>
                  {isEditing ? (
                    <select
                      multiple
                      value={editedData.languages || []}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        handleArrayInputChange('languages', values);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 min-h-[120px]"
                    >
                      {languageOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profileData?.languages?.length > 0 ? (
                        profileData.languages.map((lang, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                          >
                            <FaLanguage className="inline mr-1 text-xs" />
                            {lang}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No languages specified</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'bio' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Bio & Details</h2>
              
              <div className="space-y-6">
                {/* Bio */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      name="bio"
                      value={editedData.bio || ''}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="Tell brands about yourself..."
                    />
                  ) : (
                    <p className="text-gray-700 leading-relaxed">
                      {profileData?.bio || 'No bio provided.'}
                    </p>
                  )}
                </div>

                {/* Niches */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Niches
                  </label>
                  {isEditing ? (
                    <select
                      multiple
                      value={editedData.niche || []}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        handleArrayInputChange('niche', values);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 min-h-[120px]"
                    >
                      {nicheOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profileData?.niche?.length > 0 ? (
                        profileData.niche.map((item, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                          >
                            <FaTag className="inline mr-1 text-xs" />
                            {item}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No niches specified</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'preferences' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Collaboration Preferences</h2>
              
              <div className="space-y-6">
                {/* Min Budget */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Budget (per collaboration)
                  </label>
                  {isEditing ? (
                    <input
                      type="number"
                      value={editedData.collaborationPreferences?.minBudget || ''}
                      onChange={(e) => handleNestedInputChange('collaborationPreferences', 'minBudget', parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                      placeholder="Min Budget ($)"
                    />
                  ) : (
                    <p className="text-gray-900 font-medium">
                      {profileData?.collaborationPreferences?.minBudget 
                        ? `$${profileData.collaborationPreferences.minBudget}`
                        : 'Not specified'}
                    </p>
                  )}
                </div>

                {/* Preferred Brands */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Brands
                  </label>
                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          id="preferredBrand"
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                          placeholder="Add brand name"
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const input = document.getElementById('preferredBrand');
                              if (input && input.value.trim()) {
                                const current = editedData.collaborationPreferences?.preferredBrands || [];
                                handleNestedInputChange('collaborationPreferences', 'preferredBrands', [...current, input.value.trim()]);
                                input.value = '';
                              }
                            }
                          }}
                        />
                        <button
                          onClick={() => {
                            const input = document.getElementById('preferredBrand');
                            if (input && input.value.trim()) {
                              const current = editedData.collaborationPreferences?.preferredBrands || [];
                              handleNestedInputChange('collaborationPreferences', 'preferredBrands', [...current, input.value.trim()]);
                              input.value = '';
                            }
                          }}
                          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                        >
                          <FaPlus />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {editedData.collaborationPreferences?.preferredBrands?.map((brand, index) => (
                          <span
                            key={index}
                            className="flex items-center gap-1 px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                          >
                            <FaHeart className="text-xs" />
                            {brand}
                            <button
                              onClick={() => {
                                const current = editedData.collaborationPreferences?.preferredBrands || [];
                                const updated = current.filter((_, i) => i !== index);
                                handleNestedInputChange('collaborationPreferences', 'preferredBrands', updated);
                              }}
                              className="ml-1 text-purple-500 hover:text-purple-700"
                            >
                              <FaTimes size={10} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profileData?.collaborationPreferences?.preferredBrands?.length > 0 ? (
                        profileData.collaborationPreferences.preferredBrands.map((brand, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                          >
                            <FaHeart className="inline mr-1 text-xs" />
                            {brand}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No preferred brands specified</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Content Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Content Types
                  </label>
                  {isEditing ? (
                    <select
                      multiple
                      value={editedData.collaborationPreferences?.contentType || []}
                      onChange={(e) => {
                        const values = Array.from(e.target.selectedOptions, option => option.value);
                        handleNestedInputChange('collaborationPreferences', 'contentType', values);
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 min-h-[120px]"
                    >
                      {contentTypeOptions.map(option => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </select>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {profileData?.collaborationPreferences?.contentType?.length > 0 ? (
                        profileData.collaborationPreferences.contentType.map((type, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                          >
                            {type}
                          </span>
                        ))
                      ) : (
                        <p className="text-gray-500">No content types specified</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'social' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-6">Social Links</h2>
              
              <div className="space-y-4">
                {isEditing ? (
                  <>
                    {['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin'].map((platform) => (
                      <div key={platform} className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                          {platform === 'instagram' && <FaInstagram className="text-pink-500" />}
                          {platform === 'youtube' && <FaYoutube className="text-red-500" />}
                          {platform === 'tiktok' && <FaTiktok className="text-black" />}
                          {platform === 'twitter' && <FaTwitter className="text-blue-400" />}
                          {platform === 'facebook' && <FaFacebook className="text-blue-600" />}
                          {platform === 'linkedin' && <FaLinkedin className="text-blue-700" />}
                        </div>
                        <input
                          type="text"
                          value={editedData.socialLinks?.[platform] || ''}
                          onChange={(e) => handleNestedInputChange('socialLinks', platform, e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                          placeholder={`${platform.charAt(0).toUpperCase() + platform.slice(1)} URL`}
                        />
                      </div>
                    ))}
                  </>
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
                              {platform === 'instagram' && <FaInstagram className="text-pink-500" />}
                              {platform === 'youtube' && <FaYoutube className="text-red-500" />}
                              {platform === 'tiktok' && <FaTiktok className="text-black" />}
                              {platform === 'twitter' && <FaTwitter className="text-blue-400" />}
                              {platform === 'facebook' && <FaFacebook className="text-blue-600" />}
                              {platform === 'linkedin' && <FaLinkedin className="text-blue-700" />}
                            </div>
                            <span className="text-sm text-purple-600 hover:underline capitalize">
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
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InfluencerManageProfile;