// src/pages/Influencer/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaUserFriends,
  FaHandshake,
  FaMoneyBillWave,
  FaStar,
  FaClock,
  FaCalendarAlt,
  FaArrowLeft,
  FaSync,
  FaEye,
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaBuilding,
  FaDollarSign,
  FaPercentage,
  FaChartLine,
  FaWallet,
  FaAward,
  FaTachometerAlt,
  FaBullseye,
  FaRegClock,
  FaExclamationCircle,
  FaBell,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaTwitter,
  FaGlobe,
  FaMapMarkerAlt,
  FaTag,
  FaLanguage,
} from "react-icons/fa";
import { MdPending, MdVerified, MdTrendingUp, MdWork } from "react-icons/md";
import { SiLinkedin } from "react-icons/si";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

const InfluencerDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/auth/v1/influencer/dashboard");
      setDashboardData(response.data.data);
    } catch (error) {
      console.error("Error fetching dashboard:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800 border border-green-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border border-blue-200";
      case "accepted":
        return "bg-purple-100 text-purple-800 border border-purple-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "rejected":
        return "bg-red-100 text-red-800 border border-red-200";
      case "cancelled":
        return "bg-gray-100 text-gray-800 border border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <FaCheckCircle className="text-green-500" />;
      case "in_progress":
        return <FaBullseye className="text-blue-500" />;
      case "accepted":
        return <FaCheckCircle className="text-purple-500" />;
      case "pending":
        return <MdPending className="text-yellow-500" />;
      case "rejected":
        return <FaTimesCircle className="text-red-500" />;
      case "cancelled":
        return <FaTimesCircle className="text-gray-500" />;
      default:
        return <FaClock className="text-gray-500" />;
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram":
        return <FaInstagram className="text-pink-500" />;
      case "youtube":
        return <FaYoutube className="text-red-500" />;
      case "tiktok":
        return <FaTiktok className="text-black" />;
      case "twitter":
        return <FaTwitter className="text-blue-400" />;
      case "linkedin":
        return <SiLinkedin className="text-blue-600" />;
      default:
        return <FaGlobe className="text-gray-500" />;
    }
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
        <Sidebar
          activeTab="dashboard"
          setActiveTab={() => {}}
          userType="INFLUENCER"
        />
        <div className="flex-1 p-6 flex items-center justify-center">
          <div className="text-center">
            <FaSpinner className="animate-spin text-4xl text-purple-500 mx-auto mb-4" />
            <p className="text-purple-600">Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar
          activeTab="dashboard"
          setActiveTab={() => {}}
          userType="INFLUENCER"
        />
        <div className="flex-1 p-6 flex items-center justify-center">
          <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-purple-200">
            <FaExclamationCircle className="text-5xl text-purple-500 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Failed to Load
            </h3>
            <p className="text-gray-600 mb-6">Unable to load dashboard data</p>
            <button
              onClick={fetchDashboardData}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg hover:from-purple-700 hover:to-purple-600 transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    influencer,
    overview,
    recentCollaborations,
    recentBrands,
    upcomingDeliverables,
    earnings,
    quickStats,
  } = dashboardData;

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sidebar */}
      <Sidebar
        activeTab="dashboard"
        setActiveTab={() => {}}
        userType="INFLUENCER"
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
                <span className="bg-gradient-to-r from-purple-500 to-purple-600 bg-clip-text text-transparent">
                  Influencer Dashboard
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {influencer?.name || influencer?.username}!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchDashboardData}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Profile Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8 hover:shadow-xl transition"
        >
          <div className="flex flex-col md:flex-row gap-6">
            {/* Profile Image */}
            <div className="relative">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl overflow-hidden bg-gradient-to-br from-purple-100 to-purple-50 border-4 border-white shadow-lg">
                {influencer?.image &&
                influencer.image !== "default-profile.png" ? (
                  <img
                    src={influencer.image}
                    alt={influencer.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <FaUserFriends className="text-4xl text-purple-400" />
                  </div>
                )}
              </div>
              {influencer?.isVerified && (
                <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5">
                  <MdVerified className="text-white text-sm" />
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-3">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {influencer?.name}
                  </h2>
                  <p className="text-gray-600">@{influencer?.username}</p>
                </div>
                <div className="mt-2 md:mt-0 flex items-center gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      influencer?.verificationLevel === "Advanced"
                        ? "bg-purple-100 text-purple-700"
                        : influencer?.verificationLevel === "Intermediate"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {influencer?.verificationLevel || "Basic"}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      influencer?.accountStatus === "Active"
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {influencer?.accountStatus}
                  </span>
                </div>
              </div>

              {/* Bio */}
              <p className="text-gray-600 text-sm mb-4">
                {influencer?.bio || "No bio provided"}
              </p>

              {/* Details Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    {getPlatformIcon(influencer?.platform)}
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Platform</p>
                    <p className="text-sm font-medium">
                      {influencer?.platform || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <FaStar className="text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Rating</p>
                    <div className="flex items-center">
                      {renderStars(influencer?.averageRating || 0)}
                      <span className="text-xs text-gray-500 ml-1">
                        ({influencer?.totalRatings || 0})
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FaMapMarkerAlt className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Location</p>
                    <p className="text-sm font-medium">
                      {influencer?.location || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <FaTag className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Niches</p>
                    <p className="text-sm font-medium">
                      {influencer?.niche?.length || 0} niches
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FaHandshake className="text-purple-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {overview.totalCollaborations}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Total Collaborations
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <FaChartLine className="text-green-500 text-xs" />
              <span className="text-xs text-gray-500">
                {overview.inProgressCollaborations} active now
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaMoneyBillWave className="text-green-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(overview.totalEarnings)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Total Earnings
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <MdTrendingUp className="text-green-500 text-xs" />
              <span className="text-xs text-gray-500">
                Avg: {formatCurrency(overview.averageEarningsPerCollaboration)}
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FaPercentage className="text-blue-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {overview.completionRate}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Completion Rate
            </h3>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                style={{ width: overview.completionRate }}
              ></div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <FaStar className="text-yellow-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {quickStats.rating.toFixed(1)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Average Rating
            </h3>
            <div className="flex items-center gap-1 mt-2">
              {renderStars(quickStats.rating)}
              <span className="text-xs text-gray-500 ml-1">
                ({quickStats.totalReviews} reviews)
              </span>
            </div>
          </motion.div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Status Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaTachometerAlt className="text-purple-500" />
              Collaboration Status
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Completed</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-900">
                    {overview.completedCollaborations}
                  </span>
                  <span className="text-xs text-gray-500 w-12">
                    {overview.totalCollaborations > 0
                      ? Math.round(
                          (overview.completedCollaborations /
                            overview.totalCollaborations) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">In Progress</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-900">
                    {overview.inProgressCollaborations}
                  </span>
                  <span className="text-xs text-gray-500 w-12">
                    {overview.totalCollaborations > 0
                      ? Math.round(
                          (overview.inProgressCollaborations /
                            overview.totalCollaborations) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Accepted</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-900">
                    {overview.acceptedCollaborations}
                  </span>
                  <span className="text-xs text-gray-500 w-12">
                    {overview.totalCollaborations > 0
                      ? Math.round(
                          (overview.acceptedCollaborations /
                            overview.totalCollaborations) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Pending</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-bold text-gray-900">
                    {overview.pendingCollaborations}
                  </span>
                  <span className="text-xs text-gray-500 w-12">
                    {overview.totalCollaborations > 0
                      ? Math.round(
                          (overview.pendingCollaborations /
                            overview.totalCollaborations) *
                            100,
                        )
                      : 0}
                    %
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Overall Progress</span>
                <span className="text-sm font-bold text-purple-600">
                  {overview.overallProgress}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Earnings Overview */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaWallet className="text-purple-500" />
              Earnings Overview
            </h2>

            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <FaCheckCircle className="text-green-500" />
                  <span className="text-sm text-gray-700">Paid</span>
                </div>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(earnings.paid)}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <MdPending className="text-yellow-500" />
                  <span className="text-sm text-gray-700">Pending</span>
                </div>
                <span className="text-lg font-bold text-yellow-600">
                  {formatCurrency(earnings.pending)}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <FaClock className="text-blue-500" />
                  <span className="text-sm text-gray-700">Partial</span>
                </div>
                <span className="text-lg font-bold text-blue-600">
                  {formatCurrency(earnings.partial)}
                </span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Earnings</span>
                <span className="text-lg font-bold text-purple-600">
                  {formatCurrency(earnings.total)}
                </span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">Last 30 days</span>
                <span className="text-xs font-medium text-green-600">
                  +{formatCurrency(overview.recentActivity.earningsLast30Days)}
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Recent Collaborations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaHandshake className="text-purple-500" />
            Recent Collaborations
          </h2>

          <div className="space-y-4">
            {recentCollaborations.length === 0 ? (
              <p className="text-center text-gray-500 py-4">
                No collaborations yet
              </p>
            ) : (
              recentCollaborations.map((collab) => (
                <div
                  key={collab._id}
                  className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition cursor-pointer"
                  onClick={() =>
                    navigate(`/influencer/collaborations/${collab._id}`)
                  }
                >
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex items-center gap-3">
                      {collab.brand?.logo &&
                      collab.brand.logo !== "default-brand-logo.png" ? (
                        <img
                          src={collab.brand.logo}
                          alt={collab.brand.brandName}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                          <FaBuilding className="text-purple-600" />
                        </div>
                      )}
                      <div>
                        <h3 className="font-medium text-gray-900">
                          {collab.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {collab.brand?.brandName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-bold text-purple-600">
                          {collab.budget}
                        </p>
                        <p className="text-xs text-gray-500">
                          {collab.dateRange}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusBadgeClass(collab.status)}`}
                      >
                        {getStatusIcon(collab.status)}
                        {collab.status}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>{collab.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-600"
                        style={{ width: `${collab.progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {recentCollaborations.length > 0 && (
            <button
              onClick={() => navigate("/influencer/collaborations")}
              className="w-full mt-4 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition text-sm font-medium"
            >
              View All Collaborations
            </button>
          )}
        </motion.div>

        {/* Upcoming Deliverables */}
        {upcomingDeliverables.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8"
          >
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <FaClock className="text-orange-500" />
              Upcoming Deliverables
            </h2>

            <div className="space-y-3">
              {upcomingDeliverables.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    {item.brandLogo &&
                    item.brandLogo !== "default-brand-logo.png" ? (
                      <img
                        src={item.brandLogo}
                        alt={item.brandName}
                        className="w-8 h-8 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                        <FaBuilding className="text-orange-600 text-sm" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {item.deliverable}
                      </p>
                      <p className="text-xs text-gray-600">
                        {item.collaborationTitle} • {item.brandName}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium text-orange-600">
                      {item.daysRemaining} days left
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(item.deadline)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Brands */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FaBuilding className="text-purple-500" />
            Recent Brands
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentBrands.length === 0 ? (
              <p className="text-center text-gray-500 py-4 col-span-3">
                No brands yet
              </p>
            ) : (
              recentBrands.map((brand) => (
                <div
                  key={brand._id}
                  className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                >
                  <div className="flex items-center gap-3">
                    {brand.logo && brand.logo !== "default-brand-logo.png" ? (
                      <img
                        src={brand.logo}
                        alt={brand.brandName}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                        <FaBuilding className="text-purple-600" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 text-sm">
                        {brand.brandName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {brand.industry?.slice(0, 2).join(", ")}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        Last: {formatDate(brand.lastCollaboration)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Quick Stats Footer */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaUserFriends className="text-purple-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Profile Completion</p>
            <p className="text-sm font-bold text-gray-900">
              {quickStats.profileCompletion}%
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaCheckCircle className="text-purple-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Verification</p>
            <p className="text-sm font-bold text-gray-900">
              {quickStats.verificationStatus}
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaClock className="text-purple-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Last Login</p>
            <p className="text-sm font-bold text-gray-900">
              {quickStats.lastLogin === "Never"
                ? "Never"
                : formatDate(quickStats.lastLogin)}
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaHandshake className="text-purple-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Active</p>
            <p className="text-sm font-bold text-gray-900">
              {overview.inProgressCollaborations}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfluencerDashboard;
