// src/pages/Influencer/InfluencerEarnings.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  FaMoneyBillWave,
  FaWallet,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaDownload,
  FaEye,
  FaFilter,
  FaSync,
  FaArrowLeft,
  FaSearch,
  FaBuilding,
  FaFileInvoice,
  FaCreditCard,
  FaUniversity,
  FaRegClock,
  FaSpinner,
  FaTimes,
  FaChevronDown,
  FaChevronUp,
  FaPrint,
  FaEnvelope,
  FaCopy,
  FaCheck,
} from "react-icons/fa";
import { MdPayment, MdPendingActions, MdContentCopy } from "react-icons/md";
import { Line, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

const InfluencerEarnings = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState([]);
  const [filteredEarnings, setFilteredEarnings] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Stats state
  const [stats, setStats] = useState({
    totalEarnings: 0,
    pendingPayments: 0,
    completedPayments: 0,
    upcomingPayments: 0,
    averagePerCollaboration: 0,
    totalCollaborations: 0,
  });

  // Chart data
  const [monthlyEarnings, setMonthlyEarnings] = useState({
    labels: [],
    datasets: [],
  });

  const [paymentDistribution, setPaymentDistribution] = useState({
    labels: ["Completed", "Pending", "Upcoming"],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ["#10B981", "#F59E0B", "#3B82F6"],
        borderWidth: 0,
      },
    ],
  });

  // Fetch earnings data
  const fetchEarnings = async () => {
    try {
      setLoading(true);

      // Get all collaborations for the influencer
      const response = await axiosInstance.get(
        "/collaboration/v1/requests?limit=100",
      );
      const collaborations = response.data.collaborations || [];

      // Extract payment data from collaborations
      const paymentData = [];
      let totalEarned = 0;
      let pendingTotal = 0;
      let completedTotal = 0;
      let upcomingTotal = 0;

      collaborations.forEach((collab) => {
        // Main payment from collaboration
        const mainPayment = {
          id: collab._id,
          collaborationId: collab._id,
          title: collab.title,
          brand: collab.brand,
          amount: collab.budget,
          currency: collab.currency || "INR",
          status: collab.paymentStatus || "pending",
          type: "main",
          dueDate:
            collab.paymentSchedule?.[0]?.dueDate || collab.proposedEndDate,
          paidDate: null,
          transactionId: null,
          paymentMethod: null,
          collaborationStatus: collab.status,
          createdAt: collab.createdAt,
        };

        // Add to payment data
        paymentData.push(mainPayment);

        // Update stats based on payment status
        if (collab.paymentStatus === "completed") {
          totalEarned += collab.budget;
          completedTotal += collab.budget;
        } else if (
          collab.paymentStatus === "pending" ||
          collab.paymentStatus === "partial"
        ) {
          pendingTotal += collab.budget;
        }

        // Check for scheduled payments
        if (collab.paymentSchedule && collab.paymentSchedule.length > 0) {
          collab.paymentSchedule.forEach((schedule, index) => {
            if (index > 0 || collab.paymentStatus !== "completed") {
              const scheduledPayment = {
                id: `${collab._id}_schedule_${index}`,
                collaborationId: collab._id,
                title: `${collab.title} - Installment ${index + 1}`,
                brand: collab.brand,
                amount: schedule.amount,
                currency: collab.currency || "INR",
                status: schedule.status,
                type: "installment",
                dueDate: schedule.dueDate,
                paidDate: schedule.status === "paid" ? schedule.dueDate : null,
                transactionId: schedule.transactionId,
                paymentMethod: schedule.paymentMethod,
                collaborationStatus: collab.status,
              };

              paymentData.push(scheduledPayment);

              if (schedule.status === "pending") {
                upcomingTotal += schedule.amount;
              }
            }
          });
        }
      });

      // Sort by date (newest first)
      paymentData.sort(
        (a, b) =>
          new Date(b.dueDate || b.createdAt) -
          new Date(a.dueDate || a.createdAt),
      );

      setEarnings(paymentData);
      setFilteredEarnings(paymentData);

      // Calculate stats
      setStats({
        totalEarnings: totalEarned,
        pendingPayments: pendingTotal,
        completedPayments: completedTotal,
        upcomingPayments: upcomingTotal,
        averagePerCollaboration:
          collaborations.length > 0 ? totalEarned / collaborations.length : 0,
        totalCollaborations: collaborations.length,
      });

      // Generate monthly earnings data
      generateMonthlyData(paymentData);

      // Update payment distribution
      setPaymentDistribution({
        labels: ["Completed", "Pending", "Upcoming"],
        datasets: [
          {
            data: [completedTotal, pendingTotal, upcomingTotal],
            backgroundColor: ["#10B981", "#F59E0B", "#3B82F6"],
            borderWidth: 0,
          },
        ],
      });
    } catch (error) {
      console.error("Error fetching earnings:", error);
      toast.error("Failed to load earnings data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEarnings();
  }, []);

  // Generate monthly earnings data for chart
  const generateMonthlyData = (payments) => {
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
    const currentYear = new Date().getFullYear();
    const monthlyData = Array(12).fill(0);

    payments.forEach((payment) => {
      if (payment.status === "completed" && payment.paidDate) {
        const date = new Date(payment.paidDate);
        if (date.getFullYear() === currentYear) {
          monthlyData[date.getMonth()] += payment.amount;
        }
      }
    });

    setMonthlyEarnings({
      labels: months,
      datasets: [
        {
          label: "Earnings",
          data: monthlyData,
          borderColor: "#8B5CF6",
          backgroundColor: "rgba(139, 92, 246, 0.1)",
          tension: 0.4,
          fill: true,
        },
      ],
    });
  };

  // Filter earnings
  useEffect(() => {
    let filtered = [...earnings];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.brand?.brandName?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Date filter
    if (dateFilter !== "all") {
      const now = new Date();
      const today = new Date(now.setHours(0, 0, 0, 0));

      filtered = filtered.filter((p) => {
        const paymentDate = new Date(p.dueDate || p.createdAt);

        switch (dateFilter) {
          case "today":
            return paymentDate.toDateString() === today.toDateString();
          case "week":
            const weekAgo = new Date(today);
            weekAgo.setDate(weekAgo.getDate() - 7);
            return paymentDate >= weekAgo;
          case "month":
            return (
              paymentDate.getMonth() === today.getMonth() &&
              paymentDate.getFullYear() === today.getFullYear()
            );
          case "quarter":
            const quarterStart = new Date(today);
            quarterStart.setMonth(today.getMonth() - 3);
            return paymentDate >= quarterStart;
          default:
            return true;
        }
      });
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((p) => p.status === statusFilter);
    }

    setFilteredEarnings(filtered);
  }, [searchTerm, dateFilter, statusFilter, earnings]);

  // Format currency
  const formatCurrency = (amount, currency = "INR") => {
    if (!amount) return "₹0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get status badge
  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
            <FaCheckCircle className="text-green-500" size={10} />
            Completed
          </span>
        );
      case "paid":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
            <FaCheckCircle className="text-green-500" size={10} />
            Paid
          </span>
        );
      case "pending":
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium flex items-center gap-1">
            <FaClock className="text-yellow-500" size={10} />
            Pending
          </span>
        );
      case "partial":
        return (
          <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium flex items-center gap-1">
            <FaWallet className="text-blue-500" size={10} />
            Partial
          </span>
        );
      case "refunded":
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium flex items-center gap-1">
            <FaTimesCircle className="text-red-500" size={10} />
            Refunded
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
            {status}
          </span>
        );
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast.success("Copied to clipboard!");
  };

  // Download invoice (mock function)
  const downloadInvoice = (payment) => {
    toast.success(`Invoice downloaded for ${payment.title}`);
  };

  // Toggle expanded details
  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `₹${context.parsed.y.toLocaleString("en-IN")}`;
          },
        },
      },
    },
    scales: {
      y: {
        ticks: {
          callback: function (value) {
            return "₹" + value.toLocaleString("en-IN");
          },
        },
      },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || "";
            const value = context.parsed || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage =
              total > 0 ? ((value / total) * 100).toFixed(1) : 0;
            return `${label}: ${formatCurrency(value)} (${percentage}%)`;
          },
        },
      },
    },
    cutout: "65%",
  };

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar
          activeTab="earnings"
          setActiveTab={() => {}}
          userType="INFLUENCER"
        />
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="h-64 bg-gray-200 rounded-xl"></div>
              <div className="h-64 bg-gray-200 rounded-xl"></div>
            </div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Sidebar
        activeTab="earnings"
        setActiveTab={() => {}}
        userType="INFLUENCER"
      />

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
                <span className="bg-gradient-to-r from-green-500 to-green-600 bg-clip-text text-transparent">
                  My Earnings
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Track your payments and earnings from collaborations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                showFilters
                  ? "bg-green-600 text-white border-green-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              <FaFilter />
              Filters
            </button>

            <button
              onClick={fetchEarnings}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
            </button>

            <button
              onClick={() => navigate("/influencer/find-brands")}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition flex items-center gap-2"
            >
              <FaMoneyBillWave />
              Find More Work
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Earnings</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(stats.totalEarnings)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  from {stats.totalCollaborations} collaborations
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaMoneyBillWave className="text-green-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed Payments</p>
                <p className="text-3xl font-bold text-green-600 mt-2">
                  {formatCurrency(stats.completedPayments)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Received in your account
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Payments</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">
                  {formatCurrency(stats.pendingPayments)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Awaiting processing
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <MdPendingActions className="text-yellow-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Upcoming Payments</p>
                <p className="text-3xl font-bold text-blue-600 mt-2">
                  {formatCurrency(stats.upcomingPayments)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Scheduled for future
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FaCalendarAlt className="text-blue-600 text-xl" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
          {/* Monthly Earnings Chart */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Monthly Earnings
            </h3>
            <div className="h-64">
              <Line data={monthlyEarnings} options={chartOptions} />
            </div>
          </div>

          {/* Payment Distribution Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Payment Distribution
            </h3>
            <div className="h-48">
              <Doughnut data={paymentDistribution} options={doughnutOptions} />
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Average per collab:</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(stats.averagePerCollaboration)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Total collaborations:</span>
                <span className="font-semibold text-gray-900">
                  {stats.totalCollaborations}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search
                </label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by title or brand..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date Range
                </label>
                <select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Time</option>
                  <option value="today">Today</option>
                  <option value="week">Last 7 Days</option>
                  <option value="month">This Month</option>
                  <option value="quarter">Last 3 Months</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Payment Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="all">All Status</option>
                  <option value="completed">Completed</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="partial">Partial</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Summary */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-600">
            Showing{" "}
            <span className="font-bold text-green-600">
              {filteredEarnings.length}
            </span>{" "}
            payment records
          </p>
          <p className="text-sm text-gray-500">
            Total displayed:{" "}
            {formatCurrency(
              filteredEarnings.reduce((sum, p) => sum + p.amount, 0),
            )}
          </p>
        </div>

        {/* Payment List */}
        {filteredEarnings.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
            <FaMoneyBillWave className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No payments found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || dateFilter !== "all" || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "You haven't received any payments yet"}
            </p>
            <button
              onClick={() => navigate("/influencer/find-brands")}
              className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition"
            >
              Find Collaborations
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredEarnings.map((payment) => (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden hover:shadow-lg transition"
              >
                {/* Main Payment Row */}
                <div className="p-4">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="flex items-start gap-3 flex-1">
                      {/* Brand Logo */}
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                        {payment.brand?.logo &&
                        payment.brand.logo !== "default-brand-logo.png" ? (
                          <img
                            src={payment.brand.logo}
                            alt={payment.brand.brandName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FaBuilding className="text-gray-400 text-lg" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-gray-900">
                            {payment.title}
                          </h3>
                          {payment.type === "installment" && (
                            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs">
                              Installment
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {payment.brand?.brandName}
                        </p>
                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <FaCalendarAlt className="text-gray-400" />
                            Due: {formatDate(payment.dueDate)}
                          </span>
                          {payment.paidDate && (
                            <span className="flex items-center gap-1">
                              <FaCheckCircle className="text-green-400" />
                              Paid: {formatDate(payment.paidDate)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 ml-13">
                      <div className="text-right">
                        <p className="text-xl font-bold text-gray-900">
                          {formatCurrency(payment.amount, payment.currency)}
                        </p>
                        {getStatusBadge(payment.status)}
                      </div>

                      <button
                        onClick={() => toggleExpand(payment.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition"
                      >
                        {expandedId === payment.id ? (
                          <FaChevronUp className="text-gray-500" />
                        ) : (
                          <FaChevronDown className="text-gray-500" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedId === payment.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-100 bg-gray-50 p-4"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Payment Details */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                          Payment Details
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Amount:</span>
                            <span className="font-medium text-gray-900">
                              {formatCurrency(payment.amount, payment.currency)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span>{getStatusBadge(payment.status)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Due Date:</span>
                            <span className="font-medium">
                              {formatDate(payment.dueDate)}
                            </span>
                          </div>
                          {payment.paidDate && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Paid Date:</span>
                              <span className="font-medium">
                                {formatDate(payment.paidDate)}
                              </span>
                            </div>
                          )}
                          {payment.transactionId && (
                            <div className="flex justify-between items-center">
                              <span className="text-gray-600">
                                Transaction ID:
                              </span>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs">
                                  {payment.transactionId}
                                </span>
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      payment.transactionId,
                                      `txn_${payment.id}`,
                                    )
                                  }
                                  className="text-gray-400 hover:text-gray-600"
                                >
                                  {copiedId === `txn_${payment.id}` ? (
                                    <FaCheck
                                      className="text-green-500"
                                      size={12}
                                    />
                                  ) : (
                                    <FaCopy size={12} />
                                  )}
                                </button>
                              </div>
                            </div>
                          )}
                          {payment.paymentMethod && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                Payment Method:
                              </span>
                              <span className="capitalize">
                                {payment.paymentMethod.replace("_", " ")}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Collaboration Info */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-700 mb-2">
                          Collaboration Info
                        </h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-600">
                              Collaboration ID:
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs">
                                {payment.collaborationId.slice(-8)}
                              </span>
                              <button
                                onClick={() =>
                                  copyToClipboard(
                                    payment.collaborationId,
                                    `collab_${payment.id}`,
                                  )
                                }
                                className="text-gray-400 hover:text-gray-600"
                              >
                                {copiedId === `collab_${payment.id}` ? (
                                  <FaCheck
                                    className="text-green-500"
                                    size={12}
                                  />
                                ) : (
                                  <FaCopy size={12} />
                                )}
                              </button>
                            </div>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Brand:</span>
                            <span className="font-medium">
                              {payment.brand?.brandName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Status:</span>
                            <span className="capitalize">
                              {payment.collaborationStatus?.replace("_", " ")}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Created:</span>
                            <span>{formatDate(payment.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-200">
                      <button
                        onClick={() => {
                          setSelectedPayment(payment);
                          setShowPaymentModal(true);
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        <FaEye size={12} />
                        View Details
                      </button>
                      <button
                        onClick={() => downloadInvoice(payment)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition"
                      >
                        <FaDownload size={12} />
                        Invoice
                      </button>
                      <button
                        onClick={() =>
                          (window.location.href = `/influencer/collaborations/${payment.collaborationId}`)
                        }
                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                      >
                        <FaFileInvoice size={12} />
                        View Collaboration
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {/* Payment Detail Modal */}
        {showPaymentModal && selectedPayment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      Payment Details
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {selectedPayment.title}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedPayment(null);
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Amount */}
                  <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
                    <p className="text-sm opacity-90 mb-1">Amount</p>
                    <p className="text-3xl font-bold">
                      {formatCurrency(
                        selectedPayment.amount,
                        selectedPayment.currency,
                      )}
                    </p>
                  </div>

                  {/* Status */}
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                    <span className="text-gray-700">Status</span>
                    {getStatusBadge(selectedPayment.status)}
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-1">Due Date</p>
                      <p className="font-medium">
                        {formatDate(selectedPayment.dueDate)}
                      </p>
                    </div>
                    {selectedPayment.paidDate && (
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Paid Date</p>
                        <p className="font-medium">
                          {formatDate(selectedPayment.paidDate)}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Brand Info */}
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500 mb-2">Brand</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200">
                        {selectedPayment.brand?.logo &&
                        selectedPayment.brand.logo !==
                          "default-brand-logo.png" ? (
                          <img
                            src={selectedPayment.brand.logo}
                            alt={selectedPayment.brand.brandName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FaBuilding className="text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {selectedPayment.brand?.brandName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {selectedPayment.brand?.industry?.join(", ")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  {selectedPayment.transactionId && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-500 mb-2">
                        Transaction Details
                      </p>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">
                            Transaction ID:
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono">
                              {selectedPayment.transactionId}
                            </span>
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  selectedPayment.transactionId,
                                  `modal_${selectedPayment.id}`,
                                )
                              }
                              className="text-gray-400 hover:text-gray-600"
                            >
                              {copiedId === `modal_${selectedPayment.id}` ? (
                                <FaCheck className="text-green-500" size={12} />
                              ) : (
                                <FaCopy size={12} />
                              )}
                            </button>
                          </div>
                        </div>
                        {selectedPayment.paymentMethod && (
                          <div className="flex justify-between">
                            <span className="text-sm text-gray-600">
                              Payment Method:
                            </span>
                            <span className="text-sm font-medium capitalize">
                              {selectedPayment.paymentMethod.replace("_", " ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-3 mt-4">
                    <button
                      onClick={() => downloadInvoice(selectedPayment)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                    >
                      <FaDownload />
                      Download Invoice
                    </button>
                    <button
                      onClick={() => {
                        setShowPaymentModal(false);
                        navigate(
                          `/influencer/collaborations/${selectedPayment.collaborationId}`,
                        );
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                    >
                      <FaEye />
                      View Collaboration
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfluencerEarnings;
