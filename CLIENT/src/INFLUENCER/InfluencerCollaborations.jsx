// src/pages/Influencer/InfluencerCollaborations.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
  FaBuilding,
  FaPaperPlane,
  FaExclamationTriangle,
  FaPlayCircle,
  FaStopCircle,
  FaMoneyBillWave,
  FaFileAlt,
  FaRegClock,
  FaSpinner,
  FaTimes,
  FaUpload,
  FaDownload,
  FaTrash,
  FaPlus,
  FaRegStar,
  FaCalendarAlt 
} from "react-icons/fa";
import { MdPendingActions, MdContentCopy, MdMessage, MdAttachFile, MdRateReview } from "react-icons/md";
import { SiLinkedin } from "react-icons/si";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

const InfluencerCollaborations = () => {
  const navigate = useNavigate();
  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [requestTypeFilter, setRequestTypeFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [sortConfig, setSortConfig] = useState({ key: "createdAt", direction: "desc" });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 10,
  });
  const [selectedCollaboration, setSelectedCollaboration] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState(null);
  const [actionData, setActionData] = useState({
    reason: "",
    notes: "",
    actualStartDate: "",
    paymentSchedule: []
  });
  
  // New state for deliverable submission
  const [showDeliverableModal, setShowDeliverableModal] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [deliverableFiles, setDeliverableFiles] = useState([]);
  const [deliverableNotes, setDeliverableNotes] = useState("");
  const [uploadProgress, setUploadProgress] = useState({});
  
  // New state for review submission
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    comment: "",
    brandCommunication: "",
    paymentTimeliness: ""
  });
  
  // New state for messages
  const [showChatModal, setShowChatModal] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [messageAttachments, setMessageAttachments] = useState([]);
  const [sendingMessage, setSendingMessage] = useState(false);

  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    active: 0,
    completed: 0,
    cancelled: 0
  });

  // Fetch collaborations data
  const fetchCollaborations = async (page = 1) => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page,
        limit: pagination.itemsPerPage,
        type: requestTypeFilter
      });

      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }

      const response = await axiosInstance.get(`/collaboration/v1/requests?${params.toString()}`);
      const responseData = response.data;

      setCollaborations(responseData.collaborations || []);
      
      if (responseData.stats) {
        setStats(responseData.stats);
      }

      if (responseData.pagination) {
        setPagination(responseData.pagination);
      }
    } catch (error) {
      console.error("Error fetching collaborations:", error);
      toast.error("Failed to load collaborations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCollaborations();
  }, [statusFilter, requestTypeFilter]);

  // Handle collaboration actions (accept/reject/cancel)
  const handleAction = async (collaborationId, action, data = {}) => {
    try {
      setActionLoading(prev => ({ ...prev, [collaborationId]: true }));
      
      let endpoint = `/collaboration/v1/${collaborationId}/${action}`;
      
      switch(action) {
        case 'accept':
          await axiosInstance.post(endpoint, {
            actualStartDate: data.actualStartDate || new Date().toISOString().split('T')[0],
            notes: data.notes
          });
          toast.success("Collaboration accepted successfully! Status changed to ACCEPTED");
          break;
          
        case 'reject':
          await axiosInstance.post(endpoint, {
            reason: data.reason || "Request rejected"
          });
          toast.success("Collaboration rejected");
          break;
          
        case 'cancel':
          await axiosInstance.post(endpoint, {
            reason: data.reason || "Collaboration cancelled"
          });
          toast.success("Collaboration cancelled");
          break;
          
        default:
          throw new Error("Invalid action");
      }

      await fetchCollaborations(pagination.currentPage);
      setShowActionModal(false);
      setActionType(null);
      setActionData({ reason: "", notes: "", actualStartDate: "", paymentSchedule: [] });
      
      // If modal is open, close it
      if (showModal) {
        setShowModal(false);
        setSelectedCollaboration(null);
      }
      
    } catch (error) {
      console.error(`Error ${action} collaboration:`, error);
      toast.error(error.response?.data?.message || `Failed to ${action} collaboration`);
    } finally {
      setActionLoading(prev => ({ ...prev, [collaborationId]: false }));
    }
  };

  // Handle deliverable submission
  const handleSubmitDeliverable = async () => {
    if (!selectedDeliverable || !selectedCollaboration) return;
    
    if (deliverableFiles.length === 0) {
      toast.error("Please upload at least one file");
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [selectedDeliverable._id]: true }));
      
      const formData = new FormData();
      deliverableFiles.forEach(file => {
        formData.append('content', file);
      });
      if (deliverableNotes) {
        formData.append('notes', deliverableNotes);
      }

      const response = await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/deliverables/${selectedDeliverable._id}/submit`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress({ [selectedDeliverable._id]: percentCompleted });
          }
        }
      );

      toast.success("Deliverable submitted successfully! Status updated to IN_PROGRESS");
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      setSelectedCollaboration(updatedCollab.data.collaboration);
      
      // Refresh list
      await fetchCollaborations(pagination.currentPage);
      
      // Close modal and reset
      setShowDeliverableModal(false);
      setSelectedDeliverable(null);
      setDeliverableFiles([]);
      setDeliverableNotes("");
      setUploadProgress({});
      
    } catch (error) {
      console.error("Error submitting deliverable:", error);
      toast.error(error.response?.data?.message || "Failed to submit deliverable");
    } finally {
      setActionLoading(prev => ({ ...prev, [selectedDeliverable._id]: false }));
    }
  };

  // Handle review submission
  const handleSubmitReview = async () => {
    if (!selectedCollaboration) return;
    
    if (!reviewData.rating) {
      toast.error("Please provide a rating");
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [selectedCollaboration._id]: true }));
      
      const response = await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/review`,
        reviewData
      );

      toast.success("Review submitted successfully!");
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      setSelectedCollaboration(updatedCollab.data.collaboration);
      
      // Refresh list
      await fetchCollaborations(pagination.currentPage);
      
      // Close modal and reset
      setShowReviewModal(false);
      setReviewData({
        rating: 5,
        comment: "",
        brandCommunication: "",
        paymentTimeliness: ""
      });
      
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error.response?.data?.message || "Failed to submit review");
    } finally {
      setActionLoading(prev => ({ ...prev, [selectedCollaboration._id]: false }));
    }
  };

  // Handle sending message
  const handleSendMessage = async () => {
    if (!selectedCollaboration) return;
    
    if (!newMessage.trim() && messageAttachments.length === 0) {
      toast.error("Please enter a message or add attachments");
      return;
    }

    try {
      setSendingMessage(true);
      
      const formData = new FormData();
      formData.append('message', newMessage);
      messageAttachments.forEach(file => {
        formData.append('attachments', file);
      });

      await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/messages`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );

      toast.success("Message sent");
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      setSelectedCollaboration(updatedCollab.data.collaboration);
      
      // Reset
      setNewMessage("");
      setMessageAttachments([]);
      
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(error.response?.data?.message || "Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  // Handle marking messages as read
  const markMessagesAsRead = async () => {
    if (!selectedCollaboration) return;
    
    try {
      await axiosInstance.post(`/collaboration/v1/${selectedCollaboration._id}/messages/read`);
      
      // Update local state
      setSelectedCollaboration(prev => {
        if (!prev) return prev;
        const updated = { ...prev };
        updated.messages = updated.messages.map(msg => ({
          ...msg,
          read: msg.senderType === 'brand' ? true : msg.read
        }));
        return updated;
      });
      
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  // Handle file upload for deliverables
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    setDeliverableFiles(prev => [...prev, ...files]);
  };

  // Handle file upload for messages
  const handleMessageFileChange = (e) => {
    const files = Array.from(e.target.files);
    setMessageAttachments(prev => [...prev, ...files]);
  };

  // Remove file from deliverable files
  const removeFile = (index) => {
    setDeliverableFiles(prev => prev.filter((_, i) => i !== index));
  };

  // Remove file from message attachments
  const removeMessageFile = (index) => {
    setMessageAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
    if (sortConfig.direction === "asc") return <FaSortUp className="text-purple-500" />;
    return <FaSortDown className="text-purple-500" />;
  };

  // Get platform icon
  const getPlatformIcon = (platform) => {
    switch (platform?.toLowerCase()) {
      case "instagram": return <FaInstagram className="text-pink-500" />;
      case "youtube": return <FaYoutube className="text-red-500" />;
      case "tiktok": return <FaTiktok className="text-black" />;
      case "twitter": return <FaTwitter className="text-blue-400" />;
      case "linkedin": return <SiLinkedin className="text-blue-600" />;
      default: return <FaGlobe className="text-gray-500" />;
    }
  };

  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case "completed": return "bg-green-100 text-green-800 border border-green-200";
      case "in_progress": return "bg-blue-100 text-blue-800 border border-blue-200";
      case "accepted": return "bg-purple-100 text-purple-800 border border-purple-200";
      case "pending": return "bg-yellow-100 text-yellow-800 border border-yellow-200";
      case "rejected": return "bg-red-100 text-red-800 border border-red-200";
      case "cancelled": return "bg-gray-100 text-gray-800 border border-gray-200";
      default: return "bg-gray-100 text-gray-800 border border-gray-200";
    }
  };

  // Get status icon
  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed": return <FaCheckCircle className="text-green-500" />;
      case "in_progress": return <FaPlayCircle className="text-blue-500" />;
      case "accepted": return <FaCheckCircle className="text-purple-500" />;
      case "pending": return <MdPendingActions className="text-yellow-500" />;
      case "rejected": return <FaTimesCircle className="text-red-500" />;
      case "cancelled": return <FaStopCircle className="text-gray-500" />;
      default: return <FaClock className="text-gray-500" />;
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

  // Calculate days remaining
  const getDaysRemaining = (deadline) => {
    if (!deadline) return 'N/A';
    const today = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    return `${diffDays} days left`;
  };

  // Check if influencer can take action
  const canTakeAction = (collaboration) => {
    return collaboration.initiatedBy === 'brand' && 
           collaboration.status === 'pending';
  };

  // Check if influencer can cancel
  const canCancel = (collaboration) => {
    return (collaboration.initiatedBy === 'influencer' || 
            ['accepted', 'in_progress'].includes(collaboration.status)) &&
           !['completed', 'cancelled', 'rejected'].includes(collaboration.status);
  };

  // Check if influencer can submit deliverables
  const canSubmitDeliverables = (collaboration) => {
    return ['accepted', 'in_progress'].includes(collaboration.status);
  };

  // Check if influencer can submit review
  const canSubmitReview = (collaboration) => {
    return collaboration.status === 'completed' && !collaboration.influencerReview;
  };

  // Get available actions
  const getAvailableActions = (collaboration) => {
    const actions = [];
    
    if (canTakeAction(collaboration)) {
      actions.push(
        { type: 'accept', label: 'Accept', icon: FaCheck, color: 'green', primary: true },
        { type: 'reject', label: 'Reject', icon: FaTimes, color: 'red', primary: true }
      );
    }
    
    if (canCancel(collaboration)) {
      actions.push(
        { type: 'cancel', label: 'Cancel', icon: FaBan, color: 'gray', primary: false }
      );
    }
    
    return actions;
  };

  // Filter collaborations
  const filteredCollaborations = collaborations.filter(collab => {
    const matchesSearch = 
      collab.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collab.brand?.brandName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || collab.collaborationType === typeFilter;
    
    return matchesSearch && matchesType;
  });

  // Sort collaborations
  const sortedCollaborations = [...filteredCollaborations].sort((a, b) => {
    if (sortConfig.key === 'title') {
      return sortConfig.direction === 'asc' 
        ? a.title?.localeCompare(b.title) 
        : b.title?.localeCompare(a.title);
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

  if (loading && collaborations.length === 0) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar activeTab="collaborations" setActiveTab={() => {}} userType="INFLUENCER" />
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="grid grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
            <div className="h-12 bg-gray-200 rounded-lg"></div>
            {[1, 2, 3].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      <Sidebar activeTab="collaborations" setActiveTab={() => {}} userType="INFLUENCER" />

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
                  My Collaborations
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Track and manage all your influencer collaborations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                showFilters
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              <FaFilter />
              Filters
            </button>

            <button
              onClick={() => fetchCollaborations(pagination.currentPage)}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
            </button>

            <button
              onClick={() => navigate('/influencer/opportunities')}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-lg hover:from-purple-700 hover:to-purple-600 transition flex items-center gap-2"
            >
              <FaHandshake />
              Find Brands
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Collaborations</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FaHandshake className="text-purple-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <MdPendingActions className="text-yellow-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-3xl font-bold text-green-600 mt-2">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <FaPlayCircle className="text-green-600 text-xl" />
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.completed}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                <FaCheckCircle className="text-purple-600 text-xl" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Search and Filters */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by title, brand..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Request Type</label>
                <select
                  value={requestTypeFilter}
                  onChange={(e) => setRequestTypeFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                >
                  <option value="all">All Requests</option>
                  <option value="received">Received (from brands)</option>
                  <option value="sent">Sent (by you)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Collaboration Type</label>
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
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
          </motion.div>
        )}

        {/* Results count */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-gray-600">
            Showing <span className="font-bold text-purple-600">{sortedCollaborations.length}</span> of{' '}
            <span className="font-bold text-purple-600">{pagination.totalItems}</span> collaborations
          </p>
          <p className="text-sm text-gray-500">
            Sorted by: {sortConfig.key} ({sortConfig.direction})
          </p>
        </div>

        {/* Collaborations List */}
        {sortedCollaborations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
            <FaHandshake className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No collaborations found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' || requestTypeFilter !== 'all'
                ? "Try adjusting your filters"
                : "You haven't started any collaborations yet"}
            </p>
            <button
              onClick={() => navigate('/influencer/find-brands')}
              className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl hover:from-purple-700 hover:to-purple-600 transition"
            >
              Find Brands
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedCollaborations.map((collab) => {
              const availableActions = getAvailableActions(collab);
              const canSubmit = canSubmitDeliverables(collab);
              const canReview = canSubmitReview(collab);
              
              return (
                <motion.div
                  key={collab._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition"
                >
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100">
                          {collab.brand?.logo && collab.brand.logo !== 'default-brand-logo.png' ? (
                            <img
                              src={collab.brand.logo}
                              alt={collab.brand.brandName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <FaBuilding className="text-gray-400 text-xl" />
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-xl font-bold text-gray-900">{collab.title}</h2>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              collab.initiatedBy === 'brand' 
                                ? 'bg-purple-100 text-purple-800' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {collab.initiatedBy === 'brand' ? 'Received' : 'Sent'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <FaBuilding className="text-gray-400" />
                              {collab.brand?.brandName}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusBadgeClass(collab.status)}`}>
                          {getStatusIcon(collab.status)}
                          {collab.status?.replace('_', ' ')}
                        </span>
                        <span className="text-sm text-gray-500 flex items-center gap-1">
                          <FaRegClock className="text-gray-400" />
                          {formatDate(collab.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                      <div className="lg:col-span-2">
                        <p className="text-gray-600 line-clamp-2 mb-3">
                          {collab.description}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadge(collab.collaborationType)}`}>
                            {collab.collaborationType?.replace('_', ' ')}
                          </span>
                          {collab.contentType?.slice(0, 2).map((type, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                              {type.replace('_', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="lg:col-span-1">
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-500">Budget</p>
                            <p className="text-lg font-bold text-purple-600">
                              {formatCurrency(collab.budget, collab.currency)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Payment Status</p>
                            <p className="text-sm capitalize">{collab.paymentStatus || 'Pending'}</p>
                          </div>
                        </div>
                      </div>

                      <div className="lg:col-span-1">
                        <div className="space-y-2">
                          <div>
                            <p className="text-xs text-gray-500">Timeline</p>
                            <p className="text-sm">
                              {formatDate(collab.proposedStartDate)} - {formatDate(collab.proposedEndDate)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <FaFileAlt className="text-gray-400 text-sm" />
                            <span className="text-sm text-gray-600">
                              {collab.deliverables?.length || 0} deliverables
                            </span>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="mt-4 flex flex-wrap gap-2">
                          {availableActions.map((action) => (
                            <button
                              key={action.type}
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setActionType(action.type);
                                setShowActionModal(true);
                              }}
                              disabled={actionLoading[collab._id]}
                              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                                action.primary
                                  ? `bg-${action.color}-100 text-${action.color}-700 hover:bg-${action.color}-200`
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {actionLoading[collab._id] ? (
                                <FaSpinner className="animate-spin" />
                              ) : (
                                <action.icon className={`text-${action.color}-500`} />
                              )}
                              {action.label}
                            </button>
                          ))}
                          
                          {/* Submit Deliverables Button */}
                          {canSubmit && collab.deliverables?.some(d => d.status === 'pending' || d.status === 'in_progress' || d.status === 'rejected') && (
                            <button
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setShowDeliverableModal(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-200 transition"
                            >
                              <FaUpload />
                              Submit Deliverables
                            </button>
                          )}
                          
                          {/* Review Button */}
                          {canReview && (
                            <button
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setShowReviewModal(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition"
                            >
                              <MdRateReview />
                              Submit Review
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex justify-between items-center">
                      <button
                        onClick={() => {
                          setSelectedCollaboration(collab);
                          setShowModal(true);
                        }}
                        className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 transition"
                      >
                        <FaEye />
                        View Details
                      </button>
                      
                      <button
                        onClick={() => {
                          setSelectedCollaboration(collab);
                          setShowChatModal(true);
                        }}
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition"
                      >
                        <MdMessage />
                        Chat ({collab.messages?.filter(m => m.senderType === 'brand' && !m.read).length || 0} new)
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center gap-2">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Previous
            </button>
            {[...Array(pagination.totalPages)].map((_, i) => {
              const pageNum = i + 1;
              if (
                pageNum === 1 ||
                pageNum === pagination.totalPages ||
                (pageNum >= pagination.currentPage - 2 && pageNum <= pagination.currentPage + 2)
              ) {
                return (
                  <button
                    key={i}
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-lg transition ${
                      pagination.currentPage === pageNum
                        ? "bg-gradient-to-r from-purple-600 to-purple-500 text-white"
                        : "border border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              } else if (pageNum === pagination.currentPage - 3 || pageNum === pagination.currentPage + 3) {
                return <span key={i} className="px-2">...</span>;
              }
              return null;
            })}
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}

        {/* Action Modal (Accept/Reject/Cancel) */}
        {showActionModal && selectedCollaboration && actionType && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 capitalize">
                      {actionType} Collaboration
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {selectedCollaboration.title}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowActionModal(false);
                      setActionType(null);
                      setActionData({ reason: "", notes: "", actualStartDate: "", paymentSchedule: [] });
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {(actionType === 'reject' || actionType === 'cancel') && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Reason <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        value={actionData.reason}
                        onChange={(e) => setActionData({ ...actionData, reason: e.target.value })}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder={`Why are you ${actionType}ing this collaboration?`}
                      />
                    </div>
                  )}

                  {actionType === 'accept' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Actual Start Date
                      </label>
                      <input
                        type="date"
                        value={actionData.actualStartDate}
                        onChange={(e) => setActionData({ ...actionData, actualStartDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  )}

                  {actionType === 'accept' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Notes (Optional)
                      </label>
                      <textarea
                        value={actionData.notes}
                        onChange={(e) => setActionData({ ...actionData, notes: e.target.value })}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        placeholder="Add any notes or message for the brand..."
                      />
                    </div>
                  )}

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Please confirm</p>
                        <p className="text-xs text-yellow-700 mt-1">
                          {actionType === 'accept' && "Accepting will change status to ACCEPTED. You can then submit deliverables."}
                          {actionType === 'reject' && "Are you sure you want to reject this collaboration request?"}
                          {actionType === 'cancel' && "Are you sure you want to cancel this collaboration?"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 mt-6">
                  <button
                    onClick={() => {
                      setShowActionModal(false);
                      setActionType(null);
                      setActionData({ reason: "", notes: "", actualStartDate: "", paymentSchedule: [] });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (actionType === 'accept') {
                        handleAction(selectedCollaboration._id, 'accept', actionData);
                      } else if (actionType === 'reject') {
                        if (!actionData.reason) {
                          toast.error("Please provide a reason");
                          return;
                        }
                        handleAction(selectedCollaboration._id, 'reject', actionData);
                      } else if (actionType === 'cancel') {
                        handleAction(selectedCollaboration._id, 'cancel', actionData);
                      }
                    }}
                    disabled={actionLoading[selectedCollaboration._id]}
                    className={`px-6 py-2 rounded-lg text-white transition ${
                      actionType === 'accept'
                        ? 'bg-green-600 hover:bg-green-700'
                        : actionType === 'reject'
                          ? 'bg-red-600 hover:bg-red-700'
                          : 'bg-gray-600 hover:bg-gray-700'
                    } disabled:opacity-50`}
                  >
                    {actionLoading[selectedCollaboration._id] ? (
                      <FaSpinner className="animate-spin mx-auto" />
                    ) : (
                      <span className="capitalize">{actionType}</span>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Deliverable Submission Modal */}
        {showDeliverableModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Submit Deliverables</h2>
                    <p className="text-gray-600 mt-1">{selectedCollaboration.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowDeliverableModal(false);
                      setSelectedDeliverable(null);
                      setDeliverableFiles([]);
                      setDeliverableNotes("");
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Deliverable Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Deliverable
                    </label>
                    <select
                      value={selectedDeliverable?._id || ""}
                      onChange={(e) => {
                        const deliverable = selectedCollaboration.deliverables.find(
                          d => d._id === e.target.value
                        );
                        setSelectedDeliverable(deliverable);
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Choose a deliverable</option>
                      {selectedCollaboration.deliverables
                        .filter(d => d.status !== 'reviewed' && d.status !== 'completed')
                        .map((deliverable) => (
                          <option key={deliverable._id} value={deliverable._id}>
                            {deliverable.description} - {deliverable.status.replace('_', ' ')} 
                            (Deadline: {formatDate(deliverable.deadline)})
                          </option>
                      ))}
                    </select>
                  </div>

                  {selectedDeliverable && (
                    <>
                      {/* File Upload */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Upload Content Files
                        </label>
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <input
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                            id="file-upload"
                          />
                          <label
                            htmlFor="file-upload"
                            className="cursor-pointer flex flex-col items-center justify-center"
                          >
                            <FaUpload className="text-gray-400 text-2xl mb-2" />
                            <span className="text-sm text-gray-600">Click to upload or drag and drop</span>
                            <span className="text-xs text-gray-500">Images, videos, documents (Max 10 files)</span>
                          </label>
                        </div>

                        {/* File List */}
                        {deliverableFiles.length > 0 && (
                          <div className="mt-2 space-y-2">
                            {deliverableFiles.map((file, index) => (
                              <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <FaFileAlt className="text-gray-400" />
                                  <span className="text-sm text-gray-700">{file.name}</span>
                                  <span className="text-xs text-gray-500">
                                    ({(file.size / 1024).toFixed(2)} KB)
                                  </span>
                                </div>
                                <button
                                  onClick={() => removeFile(index)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <FaTrash size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Notes */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Additional Notes
                        </label>
                        <textarea
                          value={deliverableNotes}
                          onChange={(e) => setDeliverableNotes(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          placeholder="Add any notes about this submission..."
                        />
                      </div>

                      {/* Upload Progress */}
                      {uploadProgress[selectedDeliverable._id] && (
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className="bg-purple-600 h-2.5 rounded-full"
                            style={{ width: `${uploadProgress[selectedDeliverable._id]}%` }}
                          ></div>
                        </div>
                      )}

                      {/* Submit Button */}
                      <div className="flex justify-end gap-3">
                        <button
                          onClick={() => {
                            setShowDeliverableModal(false);
                            setSelectedDeliverable(null);
                            setDeliverableFiles([]);
                            setDeliverableNotes("");
                          }}
                          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleSubmitDeliverable}
                          disabled={actionLoading[selectedDeliverable._id]}
                          className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50 flex items-center gap-2"
                        >
                          {actionLoading[selectedDeliverable._id] ? (
                            <>
                              <FaSpinner className="animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <FaUpload />
                              Submit Deliverable
                            </>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Review Modal */}
        {showReviewModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Submit Review</h2>
                    <p className="text-gray-600 mt-1">{selectedCollaboration.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowReviewModal(false);
                      setReviewData({
                        rating: 5,
                        comment: "",
                        brandCommunication: "",
                        paymentTimeliness: ""
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Rating */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rating <span className="text-red-500">*</span>
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setReviewData({ ...reviewData, rating: star })}
                          className="text-2xl focus:outline-none"
                        >
                          {star <= reviewData.rating ? (
                            <FaStar className="text-yellow-400" />
                          ) : (
                            <FaRegStar className="text-gray-300" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Review Comment
                    </label>
                    <textarea
                      value={reviewData.comment}
                      onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Share your experience working with this brand..."
                    />
                  </div>

                  {/* Brand Communication */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Brand Communication
                    </label>
                    <textarea
                      value={reviewData.brandCommunication}
                      onChange={(e) => setReviewData({ ...reviewData, brandCommunication: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="How was the communication with the brand?"
                    />
                  </div>

                  {/* Payment Timeliness */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Timeliness
                    </label>
                    <textarea
                      value={reviewData.paymentTimeliness}
                      onChange={(e) => setReviewData({ ...reviewData, paymentTimeliness: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Was the payment on time?"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => {
                        setShowReviewModal(false);
                        setReviewData({
                          rating: 5,
                          comment: "",
                          brandCommunication: "",
                          paymentTimeliness: ""
                        });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmitReview}
                      disabled={actionLoading[selectedCollaboration._id]}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center gap-2"
                    >
                      {actionLoading[selectedCollaboration._id] ? (
                        <FaSpinner className="animate-spin" />
                      ) : (
                        <>
                          <MdRateReview />
                          Submit Review
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Chat Modal */}
        {showChatModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col"
            >
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Chat</h2>
                  <p className="text-sm text-gray-600">{selectedCollaboration.title}</p>
                </div>
                <button
                  onClick={() => {
                    setShowChatModal(false);
                    setNewMessage("");
                    setMessageAttachments([]);
                  }}
                  className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                >
                  <FaTimes />
                </button>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={(el) => {
                if (el) {
                  el.scrollTop = el.scrollHeight;
                  if (selectedCollaboration) markMessagesAsRead();
                }
              }}>
                {selectedCollaboration.messages?.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex ${msg.senderType === 'influencer' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        msg.senderType === 'influencer'
                          ? 'bg-purple-600 text-white'
                          : 'bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      {msg.attachments?.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {msg.attachments.map((url, idx) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`text-xs flex items-center gap-1 ${
                                msg.senderType === 'influencer'
                                  ? 'text-purple-200 hover:text-white'
                                  : 'text-blue-600 hover:text-blue-800'
                              }`}
                            >
                              <FaDownload size={10} />
                              Attachment {idx + 1}
                            </a>
                          ))}
                        </div>
                      )}
                      <p className={`text-xs mt-1 ${
                        msg.senderType === 'influencer' ? 'text-purple-200' : 'text-gray-500'
                      }`}>
                        {formatDate(msg.timestamp)}
                        {msg.read && msg.senderType === 'brand' && (
                          <span className="ml-2">✓ Read</span>
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="space-y-2">
                  {/* Attachment Preview */}
                  {messageAttachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-2 bg-gray-50 rounded-lg">
                      {messageAttachments.map((file, index) => (
                        <div key={index} className="flex items-center gap-1 bg-white p-1 rounded-lg border">
                          <FaFileAlt className="text-gray-400 text-xs" />
                          <span className="text-xs text-gray-600">{file.name}</span>
                          <button
                            onClick={() => removeMessageFile(index)}
                            className="text-red-500 hover:text-red-700 ml-1"
                          >
                            <FaTimes size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSendMessage();
                        }
                      }}
                    />
                    
                    <label className="cursor-pointer p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition">
                      <input
                        type="file"
                        multiple
                        onChange={handleMessageFileChange}
                        className="hidden"
                      />
                      <MdAttachFile className="text-gray-600 text-xl" />
                    </label>

                    <button
                      onClick={handleSendMessage}
                      disabled={sendingMessage || (!newMessage.trim() && messageAttachments.length === 0)}
                      className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition disabled:opacity-50"
                    >
                      {sendingMessage ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Collaboration Detail Modal */}
        {showModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <h2 className="text-2xl font-bold text-gray-900">{selectedCollaboration.title}</h2>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        selectedCollaboration.initiatedBy === 'brand' 
                          ? 'bg-purple-100 text-purple-800' 
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {selectedCollaboration.initiatedBy === 'brand' ? 'Received Request' : 'Sent Request'}
                      </span>
                    </div>
                    <p className="text-gray-600">Collaboration Details</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSelectedCollaboration(null);
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>

                <div className={`mb-6 p-4 rounded-xl flex items-center justify-between ${getStatusBadgeClass(selectedCollaboration.status)}`}>
                  <div className="flex items-center gap-2">
                    {getStatusIcon(selectedCollaboration.status)}
                    <span className="font-semibold">
                      Status: {selectedCollaboration.status?.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-sm">
                    Initiated: {formatDate(selectedCollaboration.initiatedAt)}
                  </span>
                </div>

                {/* Quick Action Buttons */}
                <div className="mb-6 flex flex-wrap gap-3">
                  {getAvailableActions(selectedCollaboration).map((action) => (
                    <button
                      key={action.type}
                      onClick={() => {
                        setShowModal(false);
                        setActionType(action.type);
                        setShowActionModal(true);
                      }}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                        action.primary
                          ? action.type === 'accept'
                            ? 'bg-green-600 text-white hover:bg-green-700'
                            : 'bg-red-600 text-white hover:bg-red-700'
                          : 'bg-gray-600 text-white hover:bg-gray-700'
                      }`}
                    >
                      <action.icon />
                      {action.label} Request
                    </button>
                  ))}
                  
                  {canSubmitDeliverables(selectedCollaboration) && 
                   selectedCollaboration.deliverables?.some(d => d.status !== 'reviewed') && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setShowDeliverableModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      <FaUpload />
                      Submit Deliverables
                    </button>
                  )}
                  
                  {canSubmitReview(selectedCollaboration) && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setShowReviewModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <MdRateReview />
                      Submit Review
                    </button>
                  )}
                </div>

                {/* Brand and Influencer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Brand</h3>
                    <div className="flex items-center gap-3">
                      {selectedCollaboration.brand?.logo && selectedCollaboration.brand.logo !== 'default-brand-logo.png' ? (
                        <img
                          src={selectedCollaboration.brand.logo}
                          alt={selectedCollaboration.brand.brandName}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                          <FaBuilding className="text-purple-600 text-xl" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{selectedCollaboration.brand?.brandName}</p>
                        <p className="text-sm text-gray-600">{selectedCollaboration.brand?.industry?.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">You</h3>
                    <div className="flex items-center gap-3">
                      {selectedCollaboration.influencer?.image && selectedCollaboration.influencer.image !== 'default-profile.png' ? (
                        <img
                          src={selectedCollaboration.influencer.image}
                          alt={selectedCollaboration.influencer.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <FaUserFriends className="text-blue-600 text-xl" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{selectedCollaboration.influencer?.name}</p>
                        <p className="text-sm text-gray-600">@{selectedCollaboration.influencer?.username}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Collaboration Type</p>
                    <p className="font-medium mt-1 capitalize">{selectedCollaboration.collaborationType?.replace('_', ' ')}</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Budget</p>
                    <p className="font-medium mt-1 text-purple-600">
                      {formatCurrency(selectedCollaboration.budget, selectedCollaboration.currency)}
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="text-xs text-gray-500">Payment Status</p>
                    <p className="font-medium mt-1 capitalize">{selectedCollaboration.paymentStatus || 'Pending'}</p>
                  </div>
                </div>

                {/* Timeline */}
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Timeline</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Description</h3>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                    {selectedCollaboration.description}
                  </p>
                </div>

                {/* Requirements */}
                {selectedCollaboration.requirements?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Requirements</h3>
                    <ul className="list-disc list-inside space-y-1 bg-gray-50 p-4 rounded-lg">
                      {selectedCollaboration.requirements.map((req, idx) => (
                        <li key={idx} className="text-sm text-gray-700">{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Deliverables with Status */}
                {selectedCollaboration.deliverables?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Deliverables</h3>
                    <div className="space-y-3">
                      {selectedCollaboration.deliverables.map((deliverable, idx) => (
                        <div key={idx} className="bg-gray-50 p-4 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">{deliverable.description}</p>
                              <div className="flex items-center gap-4 mt-1">
                                <p className="text-xs text-gray-500 flex items-center gap-1">
                                  <FaCalendarAlt className="text-gray-400" />
                                  Deadline: {formatDate(deliverable.deadline)}
                                </p>
                                <p className={`text-xs ${
                                  getDaysRemaining(deliverable.deadline) === 'Overdue' 
                                    ? 'text-red-500' 
                                    : 'text-gray-500'
                                }`}>
                                  {getDaysRemaining(deliverable.deadline)}
                                </p>
                              </div>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              deliverable.status === 'reviewed' || deliverable.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : deliverable.status === 'in_progress'
                                  ? 'bg-blue-100 text-blue-800'
                                  : deliverable.status === 'rejected'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-gray-100 text-gray-800'
                            }`}>
                              {deliverable.status?.replace('_', ' ')}
                            </span>
                          </div>
                          
                          {/* Submitted Content */}
                          {deliverable.submittedContent?.length > 0 && (
                            <div className="mt-3">
                              <p className="text-xs font-medium text-gray-700 mb-2">Submitted Files:</p>
                              <div className="flex flex-wrap gap-2">
                                {deliverable.submittedContent.map((url, i) => (
                                  <a
                                    key={i}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs bg-white px-3 py-1 rounded-lg border flex items-center gap-1 hover:bg-gray-50"
                                  >
                                    <FaDownload size={10} />
                                    File {i + 1}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Review Feedback */}
                          {deliverable.reviewFeedback && (
                            <div className="mt-3 p-2 bg-white rounded-lg border">
                              <p className="text-xs font-medium text-gray-700">Feedback:</p>
                              <p className="text-xs text-gray-600 mt-1">{deliverable.reviewFeedback}</p>
                              {deliverable.reviewedAt && (
                                <p className="text-xs text-gray-400 mt-1">
                                  Reviewed on {formatDate(deliverable.reviewedAt)}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Action Button for rejected deliverables */}
                          {deliverable.status === 'rejected' && (
                            <div className="mt-3">
                              <button
                                onClick={() => {
                                  setSelectedCollaboration(selectedCollaboration);
                                  setSelectedDeliverable(deliverable);
                                  setShowDeliverableModal(true);
                                  setShowModal(false);
                                }}
                                className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded-lg hover:bg-red-200 transition"
                              >
                                Resubmit Deliverable
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Schedule */}
                {selectedCollaboration.paymentSchedule?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Payment Schedule</h3>
                    <div className="space-y-2">
                      {selectedCollaboration.paymentSchedule.map((payment, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center">
                          <div>
                            <p className="text-sm font-medium">
                              {formatCurrency(payment.amount, selectedCollaboration.currency)}
                            </p>
                            <p className="text-xs text-gray-500">Due: {formatDate(payment.dueDate)}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            payment.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {payment.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Reviews */}
                {selectedCollaboration.brandReview && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Brand's Review</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              className={star <= selectedCollaboration.brandReview.rating ? 'text-yellow-400' : 'text-gray-300'}
                              size={16}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{selectedCollaboration.brandReview.comment}</p>
                      {selectedCollaboration.brandReview.strengths?.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-gray-700">Strengths:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedCollaboration.brandReview.strengths.map((strength, idx) => (
                              <span key={idx} className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                                {strength}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Content Types */}
                {selectedCollaboration.contentType?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Content Types</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCollaboration.contentType.map((type, idx) => (
                        <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                          {type.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {selectedCollaboration.tags?.length > 0 && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedCollaboration.tags.map((tag, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Contract */}
                {selectedCollaboration.contractUrl && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Contract</h3>
                    <a
                      href={selectedCollaboration.contractUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700"
                    >
                      <FaFileAlt />
                      View Contract
                    </a>
                  </div>
                )}

                {/* System Info */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">System Info</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Collaboration ID</p>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono">{selectedCollaboration._id}</p>
                        <button
                          onClick={() => copyToClipboard(selectedCollaboration._id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <MdContentCopy size={14} />
                        </button>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Initiated By</p>
                      <p className="text-sm capitalize">{selectedCollaboration.initiatedBy}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Created At</p>
                      <p className="text-sm">{formatDate(selectedCollaboration.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Last Updated</p>
                      <p className="text-sm">{formatDate(selectedCollaboration.updatedAt)}</p>
                    </div>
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

export default InfluencerCollaborations;