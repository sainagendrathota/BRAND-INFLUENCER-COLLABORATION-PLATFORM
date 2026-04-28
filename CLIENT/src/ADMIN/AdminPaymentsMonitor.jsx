// src/components/AdminPaymentsMonitor.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaMoneyBillWave,
  FaMoneyCheckAlt,
  FaChartLine,
  FaChartPie,
  FaChartBar,
  FaCalendarAlt,
  FaDownload,
  FaSync,
  FaExclamationTriangle,
  FaSpinner,
  FaRupeeSign,
  FaDollarSign,
  FaEuroSign,
  FaPoundSign,
  FaBuilding,
  FaUserFriends,
  FaHandshake,
  FaFilter,
  FaEye,
  FaArrowUp,
  FaArrowDown,
  FaStar,
  FaTrophy,
  FaMedal,
  FaIndustry,
  FaTags,
  FaGlobe,
  FaWallet,
  FaCreditCard,
  FaHistory,
  FaFileInvoiceDollar,
} from "react-icons/fa";
import {
  MdTrendingUp,
  MdTrendingDown,
  MdOutlineAttachMoney,
} from "react-icons/md";
import { FiTrendingUp, FiTrendingDown } from "react-icons/fi";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import Sidebar from "../Sidebar";

const AdminPaymentsMonitor = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("payments");
  const [financialData, setFinancialData] = useState(null);
  const [selectedCurrency, setSelectedCurrency] = useState("all");
  const [selectedPeriod, setSelectedPeriod] = useState("all");
  const [viewMode, setViewMode] = useState("overview"); // overview, details, trends

  const fetchFinancialData = async (isRefresh = false) => {
    try {
      if (!isRefresh) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      setError(null);

      const response = await axiosInstance.get("admin/v1/stats/financial");
      console.log("Financial Stats:", response.data);
      setFinancialData(response.data?.stats || {});
    } catch (err) {
      console.error("Error fetching financial data:", err);
      setError(err.response?.data?.message || "Failed to load financial data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchFinancialData();
  }, []);

  const handleRefresh = () => {
    fetchFinancialData(true);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatNumber = (num) => {
    return num?.toLocaleString() || "0";
  };

  const formatCurrency = (amount, currency = "INR") => {
    if (!amount) return "₹0";

    const formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    });

    return formatter.format(amount);
  };

  const getCurrencyIcon = (currency) => {
    switch (currency) {
      case "INR":
        return <FaRupeeSign className="inline" />;
      case "USD":
        return <FaDollarSign className="inline" />;
      case "EUR":
        return <FaEuroSign className="inline" />;
      case "GBP":
        return <FaPoundSign className="inline" />;
      default:
        return <MdOutlineAttachMoney className="inline" />;
    }
  };

  const getGrowthColor = (value) => {
    if (value > 0) return "text-green-600";
    if (value < 0) return "text-red-600";
    return "text-gray-500";
  };

  const getMonthName = (monthNum) => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    return months[monthNum - 1];
  };

  if (loading && !refreshing) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin text-4xl text-orange-500 mx-auto mb-4" />
          <p className="text-orange-600">Loading payment analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md p-8 bg-white rounded-2xl shadow-xl border border-orange-200">
          <FaExclamationTriangle className="text-5xl text-orange-500 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-gray-900 mb-2">
            Failed to Load Payment Data
          </h3>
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
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-6 overflow-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              <span className="bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent">
                Payments Monitor
              </span>
            </h1>
            <p className="text-gray-600 mt-2">
              Track and analyze all financial transactions
            </p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaMoneyBillWave className="text-green-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(financialData?.summary?.totalRevenue)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">Total Revenue</h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">
                {financialData?.summary?.totalCollaborations || 0}{" "}
                collaborations
              </span>
              <span className="text-xs font-medium text-green-600">
                +12.5% <FiTrendingUp className="inline" />
              </span>
            </div>
          </motion.div>

          {/* Average Revenue */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <MdOutlineAttachMoney className="text-blue-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(
                  financialData?.summary?.avgRevenuePerCollaboration,
                )}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Avg. per Collaboration
            </h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">Per deal average</span>
              <span className="text-xs font-medium text-blue-600">
                +8.3% <FiTrendingUp className="inline" />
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
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FaHandshake className="text-purple-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatNumber(financialData?.summary?.totalCollaborations)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Paid Collaborations
            </h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">Completed deals</span>
              <span className="text-xs font-medium text-purple-600">
                +5.7% <FiTrendingUp className="inline" />
              </span>
            </div>
          </motion.div>

          {/* Pending Payments */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                <FaWallet className="text-orange-600 text-xl" />
              </div>
              <span className="text-2xl font-bold text-gray-900">
                {formatCurrency(financialData?.pendingPayments?.length || 0)}
              </span>
            </div>
            <h3 className="text-gray-600 text-sm font-medium">
              Pending Payments
            </h3>
            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-500">
                {financialData?.pendingPayments?.length || 0} transactions
              </span>
              <span className="text-xs font-medium text-orange-600">
                Awaiting processing
              </span>
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Revenue by Currency */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaGlobe className="text-orange-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Revenue by Currency
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {financialData?.revenueByCurrency?.map((item, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">
                        {item._id}
                      </span>
                      {getCurrencyIcon(item._id)}
                    </div>
                    <span className="text-xl font-bold text-gray-900">
                      {formatCurrency(item.totalRevenue, item._id)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {item.count} transactions
                    </span>
                    <span className="text-gray-700">
                      Avg: {formatCurrency(item.avgBudget, item._id)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                      style={{
                        width: `${(item.totalRevenue / (financialData?.summary?.totalRevenue || 1)) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
              {(!financialData?.revenueByCurrency ||
                financialData.revenueByCurrency.length === 0) && (
                <p className="text-gray-500 text-center py-4">
                  No currency data available
                </p>
              )}
            </div>
          </motion.div>

          {/* Revenue by Type */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaTags className="text-orange-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Revenue by Type
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {financialData?.revenueByType?.map((item, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium capitalize">
                      {item._id.replace("_", " ")}
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(item.totalRevenue)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Count:</span>
                      <span className="ml-1 text-gray-700 font-medium">
                        {item.count}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Avg:</span>
                      <span className="ml-1 text-gray-700 font-medium">
                        {formatCurrency(item.avgBudget)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Min:</span>
                      <span className="ml-1 text-gray-700 font-medium">
                        {formatCurrency(item.minBudget)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Max:</span>
                      <span className="ml-1 text-gray-700 font-medium">
                        {formatCurrency(item.maxBudget)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {(!financialData?.revenueByType ||
                financialData.revenueByType.length === 0) && (
                <p className="text-gray-500 text-center py-4">
                  No type data available
                </p>
              )}
            </div>
          </motion.div>

          {/* Monthly Revenue */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaCalendarAlt className="text-orange-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Monthly Revenue
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {financialData?.monthlyRevenue?.map((item, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium">
                      {getMonthName(item._id.month)} {item._id.year}
                    </span>
                    <span className="text-lg font-bold text-gray-900">
                      {formatCurrency(item.totalRevenue)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">
                      {item.count} collaborations
                    </span>
                    <span className="text-gray-700">
                      Avg: {formatCurrency(item.avgRevenue)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2 mt-3">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600"
                      style={{
                        width: `${(item.totalRevenue / (financialData?.summary?.totalRevenue || 1)) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))}
              {(!financialData?.monthlyRevenue ||
                financialData.monthlyRevenue.length === 0) && (
                <p className="text-gray-500 text-center py-4">
                  No monthly data available
                </p>
              )}
            </div>
          </motion.div>
        </div>

     

        {/* Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Spenders (Brands) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <FaTrophy className="text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Top Spending Brands
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {financialData?.topSpenders?.map((spender, index) => (
                <div
                  key={spender._id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-green-200 hover:bg-green-50/30 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      {index === 0 ? (
                        <FaTrophy className="text-yellow-500" />
                      ) : index === 1 ? (
                        <FaMedal className="text-gray-400" />
                      ) : index === 2 ? (
                        <FaMedal className="text-orange-400" />
                      ) : (
                        <FaBuilding className="text-green-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-gray-900">
                          {spender.brandName}
                        </h3>
                        <span className="text-lg font-bold text-green-600">
                          {formatCurrency(spender.totalSpent)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs">
                        <span className="text-gray-500">
                          {spender.collaborationCount} collaborations
                        </span>
                        <span className="text-gray-500">
                          Avg: {formatCurrency(spender.avgSpend)}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {spender.industry?.map((ind, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full"
                          >
                            {ind}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {(!financialData?.topSpenders ||
                financialData.topSpenders.length === 0) && (
                <p className="text-gray-500 text-center py-4">
                  No spender data available
                </p>
              )}
            </div>
          </motion.div>

          {/* Top Earners (Influencers) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FaStar className="text-blue-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Top Earning Influencers
                </h2>
              </div>
            </div>

            <div className="space-y-4">
              {financialData?.topEarners?.map((earner, index) => (
                <div
                  key={earner._id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/30 transition"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                      {index === 0 ? (
                        <FaTrophy className="text-yellow-500" />
                      ) : index === 1 ? (
                        <FaMedal className="text-gray-400" />
                      ) : index === 2 ? (
                        <FaMedal className="text-orange-400" />
                      ) : (
                        <FaUserFriends className="text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-bold text-gray-900">
                            {earner.name}
                          </h3>
                          <p className="text-xs text-gray-500">
                            @{earner.username}
                          </p>
                        </div>
                        <span className="text-lg font-bold text-blue-600">
                          {formatCurrency(earner.totalEarnings)}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs">
                        <span className="text-gray-500">
                          {earner.collaborationCount} collaborations
                        </span>
                        <span className="text-gray-500">
                          Avg: {formatCurrency(earner.avgEarnings)}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {earner.niche?.map((n, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                          >
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {(!financialData?.topEarners ||
                financialData.topEarners.length === 0) && (
                <p className="text-gray-500 text-center py-4">
                  No earner data available
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Detailed Transactions Table */}
        {viewMode === "details" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <FaHistory className="text-orange-500" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Transaction History
                </h2>
              </div>
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                  value={selectedCurrency}
                  onChange={(e) => setSelectedCurrency(e.target.value)}
                >
                  <option value="all">All Currencies</option>
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500"
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                >
                  <option value="all">All Time</option>
                  <option value="month">This Month</option>
                  <option value="quarter">Last Quarter</option>
                  <option value="year">This Year</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Date
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Transaction ID
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Brand
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Influencer
                    </th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">
                      Type
                    </th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-gray-600">
                      Amount
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">
                      Status
                    </th>
                    <th className="text-center py-3 px-4 text-sm font-medium text-gray-600">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Sample transaction rows - you would map through actual transaction data here */}
                  <tr className="border-b border-gray-100 hover:bg-orange-50/30">
                    <td className="py-3 px-4 text-sm text-gray-700">
                      Mar 3, 2026
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      #TXN123456
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      GlowBeauty Co.
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      @imsivaputra
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700">
                      Sponsored Post
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-900 font-medium text-right">
                      ₹1,500
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                        Completed
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button className="text-orange-500 hover:text-orange-600">
                        <FaEye />
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
        {/* Footer Info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-gray-500">
            <div>Last updated: {formatDate(financialData?.timestamp)}</div>
            <div className="flex items-center gap-4 mt-2 md:mt-0">
              <span className="flex items-center gap-1">
                <FaMoneyBillWave className="text-green-500" />{" "}
                {formatCurrency(financialData?.summary?.totalRevenue)} Total
                Revenue
              </span>
              <span className="flex items-center gap-1">
                <FaHandshake className="text-purple-500" />{" "}
                {financialData?.summary?.totalCollaborations || 0}{" "}
                Collaborations
              </span>
              <span className="flex items-center gap-1">
                <FaBuilding className="text-blue-500" />{" "}
                {financialData?.topSpenders?.length || 0} Top Spenders
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPaymentsMonitor;
