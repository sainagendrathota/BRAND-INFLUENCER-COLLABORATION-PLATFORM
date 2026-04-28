// src/pages/Brand/Analytics.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaChartLine,
  FaHandshake,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaDollarSign,
  FaStar,
  FaUsers,
  FaUserFriends,
  FaBuilding,
  FaCalendarAlt,
  FaArrowLeft,
  FaDownload,
  FaSync,
  FaFilter,
  FaEye,
  FaMoneyBillWave,
  FaRocket,
  FaAward,
  FaPercentage,
  FaWallet,
  FaChartPie,
  FaChartBar,
  FaRegCalendarAlt,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaTwitter,
  FaLinkedin,
} from "react-icons/fa";
import {
  MdPendingActions,
  MdTrendingUp,
  MdTrendingDown,
  MdAttachMoney,
} from "react-icons/md";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

// Chart components (simplified - you can replace with actual chart library like recharts)
const ProgressBar = ({ percentage, color = "blue" }) => (
  <div className="w-full bg-gray-200 rounded-full h-2">
    <div
      className={`h-full rounded-full bg-gradient-to-r from-${color}-500 to-${color}-600`}
      style={{ width: `${percentage}%` }}
    ></div>
  </div>
);

const DonutChart = ({ completed, pending, active, total }) => {
  const completedPercentage = total > 0 ? (completed / total) * 100 : 0;
  const activePercentage = total > 0 ? (active / total) * 100 : 0;
  const pendingPercentage = total > 0 ? (pending / total) * 100 : 0;

  return (
    <div className="flex items-center justify-center">
      <div className="relative w-32 h-32">
        {/* Simple donut representation */}
        <div className="absolute inset-0 rounded-full border-8 border-gray-200"></div>
        <div
          className="absolute inset-0 rounded-full border-8 border-green-500"
          style={{
            clipPath: `polygon(50% 50%, 50% 0, ${50 + 50 * Math.sin((completedPercentage * 3.6 * Math.PI) / 180)}% ${50 - 50 * Math.cos((completedPercentage * 3.6 * Math.PI) / 180)}%, 50% 50%)`,
          }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-gray-900">{total}</span>
        </div>
      </div>
    </div>
  );
};

const BrandAnalytics = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30d");
  const [analytics, setAnalytics] = useState({
    summary: {
      totalCollaborations: 0,
      totalBudgetSpent: 0,
      averageBudgetPerCollaboration: 0,
      completionRate: 0,
      averageROI: 0,
    },
    statusDistribution: [],
    monthlyTrend: [],
    topInfluencers: [],
    roiInsights: {
      totalROI: 0,
      averageROI: 0,
      analyzedCollaborations: 0,
    },
    budgetRange: {
      max: 0,
      min: 0,
      average: 0,
    },
  });

  // Fetch analytics data
  const fetchAnalytics = async (selectedPeriod = period) => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/auth/v1/brand/analytics?period=${selectedPeriod}`,
      );
      const responseData = response.data;

      setAnalytics(responseData);
    } catch (error) {
      console.error("Error fetching analytics:", error);
      toast.error("Failed to load analytics data");

      // Fallback to calculated data from collaborations if API fails
      fetchCollaborationsData();
    } finally {
      setLoading(false);
    }
  };

  // Fallback: Fetch collaborations and calculate analytics
  const fetchCollaborationsData = async () => {
    try {
      const response = await axiosInstance.get(
        `/collaboration/v1/requests?limit=100`,
      );
      const collaborations = response.data.collaborations || [];

      // Calculate analytics from collaborations
      const total = collaborations.length;
      const completed = collaborations.filter(
        (c) => c.status === "completed",
      ).length;
      const pending = collaborations.filter(
        (c) => c.status === "pending",
      ).length;
      const active = collaborations.filter((c) =>
        ["accepted", "in_progress"].includes(c.status),
      ).length;
      const totalBudget = collaborations.reduce(
        (sum, c) => sum + (c.budget || 0),
        0,
      );

      // Status distribution
      const statusCounts = {};
      collaborations.forEach((c) => {
        statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
      });

      const statusDistribution = Object.entries(statusCounts).map(
        ([status, count]) => ({
          status,
          count,
          percentage: (count / total) * 100,
          totalBudget: collaborations
            .filter((c) => c.status === status)
            .reduce((sum, c) => sum + (c.budget || 0), 0),
        }),
      );

      // Monthly trend
      const months = {};
      collaborations.forEach((c) => {
        const date = new Date(c.createdAt);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        if (!months[monthKey]) {
          months[monthKey] = { count: 0, totalBudget: 0 };
        }
        months[monthKey].count++;
        months[monthKey].totalBudget += c.budget || 0;
      });

      const monthlyTrend = Object.entries(months)
        .map(([month, data]) => ({
          month,
          count: data.count,
          totalBudget: data.totalBudget,
        }))
        .sort((a, b) => a.month.localeCompare(b.month));

      // Top influencers by collaboration count
      const influencerStats = {};
      collaborations.forEach((c) => {
        const influencerId = c.influencer?._id;
        if (influencerId) {
          if (!influencerStats[influencerId]) {
            influencerStats[influencerId] = {
              ...c.influencer,
              collaborationCount: 0,
              totalBudget: 0,
              averageRating: 0,
            };
          }
          influencerStats[influencerId].collaborationCount++;
          influencerStats[influencerId].totalBudget += c.budget || 0;
        }
      });

      const topInfluencers = Object.values(influencerStats)
        .sort((a, b) => b.collaborationCount - a.collaborationCount)
        .slice(0, 5);

      // Budget range
      const budgets = collaborations
        .map((c) => c.budget || 0)
        .filter((b) => b > 0);
      const maxBudget = Math.max(...budgets, 0);
      const minBudget = Math.min(...budgets, 0);
      const avgBudget =
        budgets.length > 0
          ? budgets.reduce((a, b) => a + b, 0) / budgets.length
          : 0;

      setAnalytics({
        summary: {
          totalCollaborations: total,
          totalBudgetSpent: totalBudget,
          averageBudgetPerCollaboration: avgBudget,
          completionRate: total > 0 ? (completed / total) * 100 : 0,
          averageROI: 0,
        },
        statusDistribution,
        monthlyTrend,
        topInfluencers,
        roiInsights: {
          totalROI: 0,
          averageROI: 0,
          analyzedCollaborations: completed,
        },
        budgetRange: {
          max: maxBudget,
          min: minBudget,
          average: avgBudget,
        },
      });
    } catch (error) {
      console.error("Error calculating analytics:", error);
      toast.error("Failed to calculate analytics");
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  useEffect(() => {
    fetchAnalytics(period);
  }, [period]);

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format percentage
  const formatPercentage = (value) => {
    return `${Math.round(value)}%`;
  };

  // Get platform icon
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
        return <FaLinkedin className="text-blue-600" />;
      default:
        return <FaUsers className="text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar
          activeTab="analytics"
          setActiveTab={() => {}}
          userType="BRAND"
        />
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-48 bg-gray-200 rounded-xl"></div>
              <div className="h-48 bg-gray-200 rounded-xl"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sidebar */}
      <Sidebar activeTab="analytics" setActiveTab={() => {}} userType="BRAND" />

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
                  Analytics Dashboard
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Track your collaboration performance and ROI
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Period Selector */}
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="px-4 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="1y">Last Year</option>
              <option value="all">All Time</option>
            </select>

            {/* Refresh */}
            <button
              onClick={() => fetchAnalytics(period)}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
            </button>

            {/* Export */}
            <button
              onClick={() => toast.success("Export feature coming soon!")}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition flex items-center gap-2"
            >
              <FaDownload />
              Export
            </button>
          </div>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FaHandshake className="text-blue-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {analytics.summary.totalCollaborations}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Total Collaborations
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <FaChartLine className="text-green-500 text-xs" />
              <span className="text-xs text-gray-500">Lifetime campaigns</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaMoneyBillWave className="text-green-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(analytics.summary.totalBudgetSpent)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">Total Spent</h3>
            <div className="flex items-center gap-2 mt-2">
              <MdTrendingUp className="text-green-500 text-xs" />
              <span className="text-xs text-gray-500">
                Avg:{" "}
                {formatCurrency(
                  analytics.summary.averageBudgetPerCollaboration,
                )}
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
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FaPercentage className="text-blue-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatPercentage(analytics.summary.completionRate)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Completion Rate
            </h3>
            <ProgressBar
              percentage={analytics.summary.completionRate}
              color="blue"
            />
          </motion.div>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Status Distribution */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FaChartPie className="text-blue-500" />
                Status Distribution
              </h2>
              <span className="text-xs text-gray-500">By count & budget</span>
            </div>

            <div className="space-y-4">
              {analytics.statusDistribution.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {item.status === "completed" && (
                        <FaCheckCircle className="text-green-500" />
                      )}
                      {item.status === "pending" && (
                        <MdPendingActions className="text-yellow-500" />
                      )}
                      {item.status === "in_progress" && (
                        <FaClock className="text-blue-500" />
                      )}
                      {item.status === "accepted" && (
                        <FaCheckCircle className="text-blue-500" />
                      )}
                      {item.status === "rejected" && (
                        <FaTimesCircle className="text-red-500" />
                      )}
                      {item.status === "cancelled" && (
                        <FaTimesCircle className="text-gray-500" />
                      )}
                      <span className="text-sm font-medium text-gray-700 capitalize">
                        {item.status?.replace("_", " ")}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-900">
                        {item.count}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({item.percentage?.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <ProgressBar
                    percentage={item.percentage}
                    color={
                      item.status === "completed"
                        ? "green"
                        : item.status === "pending"
                          ? "yellow"
                          : item.status === "in_progress"
                            ? "blue"
                            : item.status === "accepted"
                              ? "blue"
                              : item.status === "rejected"
                                ? "red"
                                : "gray"
                    }
                  />
                  <div className="text-right text-xs text-gray-500">
                    Budget: {formatCurrency(item.totalBudget)}
                  </div>
                </div>
              ))}

              {analytics.statusDistribution.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No data available
                </p>
              )}
            </div>
          </motion.div>

          {/* Budget Range */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FaWallet className="text-blue-500" />
                Budget Analysis
              </h2>
              <span className="text-xs text-gray-500">Per collaboration</span>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Min</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(analytics.budgetRange.min)}
                  </p>
                </div>
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-500 mb-1">Average</p>
                  <p className="text-lg font-bold text-blue-600">
                    {formatCurrency(analytics.budgetRange.average)}
                  </p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-500 mb-1">Max</p>
                  <p className="text-lg font-bold text-gray-900">
                    {formatCurrency(analytics.budgetRange.max)}
                  </p>
                </div>
              </div>

              <div className="relative pt-4">
                <div className="flex justify-between text-xs text-gray-500 mb-2">
                  <span>Lower Budget</span>
                  <span>Higher Budget</span>
                </div>
                <div className="h-2 bg-gradient-to-r from-blue-500 to-blue-500 rounded-full"></div>
                <div
                  className="absolute top-4 w-4 h-4 bg-white border-2 border-blue-600 rounded-full shadow-lg"
                  style={{
                    left: `${(analytics.budgetRange.average / analytics.budgetRange.max) * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                ></div>
              </div>

              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700 flex items-center gap-2">
                  <FaAward className="text-blue-600" />
                  <span className="font-medium">Insight:</span>
                  {analytics.budgetRange.average > 0
                    ? `Your average collaboration budget is ${formatCurrency(analytics.budgetRange.average)}`
                    : "Start collaborations to see budget insights"}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Monthly Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <FaChartBar className="text-blue-500" />
              Monthly Trend
            </h2>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-xs text-gray-600">Collaborations</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs text-gray-600">Budget (₹)</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {analytics.monthlyTrend.slice(-6).map((month, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">{month.month}</span>
                  <div className="flex gap-4">
                    <span className="font-medium text-blue-600">
                      {month.count} collabs
                    </span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(month.totalBudget)}
                    </span>
                  </div>
                </div>
                <div className="relative h-8 flex items-center">
                  <div
                    className="absolute h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-l-full"
                    style={{
                      width: `${(month.count / Math.max(...analytics.monthlyTrend.map((m) => m.count))) * 100}%`,
                      maxWidth: "100%",
                    }}
                  ></div>
                  <div
                    className="absolute h-3 bg-gradient-to-r from-green-500 to-green-600 rounded-r-full"
                    style={{
                      width: `${(month.totalBudget / Math.max(...analytics.monthlyTrend.map((m) => m.totalBudget))) * 100}%`,
                      maxWidth: "100%",
                      marginLeft: "4px",
                    }}
                  ></div>
                </div>
              </div>
            ))}

            {analytics.monthlyTrend.length === 0 && (
              <p className="text-center text-gray-500 py-8">
                No monthly data available
              </p>
            )}
          </div>
        </motion.div>

        {/* Top Influencers */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-6">
            <FaStar className="text-yellow-500" />
            Top Performing Influencers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analytics.topInfluencers.map((influencer, index) => (
              <div
                key={index}
                className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
              >
                <div className="flex items-start gap-3">
                  <div className="relative">
                    {influencer.image &&
                    influencer.image !== "default-profile.png" ? (
                      <img
                        src={influencer.image}
                        alt={influencer.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                        <FaUserFriends className="text-blue-600 text-xl" />
                      </div>
                    )}
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center text-xs font-bold text-white">
                      #{index + 1}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">
                      {influencer.name}
                    </h3>
                    <p className="text-xs text-gray-500">
                      @{influencer.username}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      {getPlatformIcon(influencer.platform)}
                      <span className="text-xs text-gray-600">
                        {influencer.platform}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-2 text-sm">
                      <span className="text-gray-600">
                        {influencer.collaborationCount} collabs
                      </span>
                      <span className="font-medium text-green-600">
                        {formatCurrency(influencer.totalBudget)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {analytics.topInfluencers.length === 0 && (
              <div className="col-span-3 text-center py-8">
                <FaUsers className="text-4xl text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No influencer data available</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Stats Footer */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaCalendarAlt className="text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Period</p>
            <p className="text-sm font-medium text-gray-900">
              {period === "7d" && "Last 7 Days"}
              {period === "30d" && "Last 30 Days"}
              {period === "90d" && "Last 90 Days"}
              {period === "1y" && "Last Year"}
              {period === "all" && "All Time"}
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaHandshake className="text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Completion Rate</p>
            <p className="text-sm font-medium text-gray-900">
              {formatPercentage(analytics.summary.completionRate)}
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaMoneyBillWave className="text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Avg ROI</p>
            <p className="text-sm font-medium text-gray-900">
              {analytics.roiInsights.averageROI.toFixed(1)}%
            </p>
          </div>

          <div className="bg-white/50 backdrop-blur rounded-lg p-3 text-center">
            <FaClock className="text-blue-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Last Updated</p>
            <p className="text-sm font-medium text-gray-900">
              {new Date().toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BrandAnalytics;
