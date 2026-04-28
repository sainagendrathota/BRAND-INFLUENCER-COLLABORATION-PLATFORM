// src/pages/Brand/Collaborations.jsx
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
  FaStarHalfAlt,
  FaDollarSign,
  FaCalendarAlt,
  FaUserFriends,
  FaCreditCard,
  FaWallet,
  FaLink,
  FaEthereum
} from "react-icons/fa";
import { MdPendingActions, MdContentCopy, MdMessage, MdAttachFile, MdRateReview, MdPayment } from "react-icons/md";
import { SiLinkedin } from "react-icons/si";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

const BrandCollaborations = () => {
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
  
  // Track blockchain added collaborations
  const [blockchainAdded, setBlockchainAdded] = useState({});
  
  // New state for deliverable review
  const [showReviewDeliverableModal, setShowReviewDeliverableModal] = useState(false);
  const [selectedDeliverable, setSelectedDeliverable] = useState(null);
  const [reviewFeedback, setReviewFeedback] = useState("");
  const [reviewStatus, setReviewStatus] = useState("completed");
  
  // New state for payment management
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentData, setPaymentData] = useState({
    paymentStatus: "",
    paymentScheduleId: "",
    amountPaid: "",
    paymentMethod: "bank_transfer",
    transactionId: "",
    notes: ""
  });
  
  // New state for review submission (brand's review of influencer)
  const [showBrandReviewModal, setShowBrandReviewModal] = useState(false);
  const [brandReviewData, setBrandReviewData] = useState({
    rating: 5,
    comment: "",
    strengths: [],
    areasForImprovement: []
  });
  const [strengthInput, setStrengthInput] = useState("");
  const [areaInput, setAreaInput] = useState("");
  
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

  // Handle page change
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, currentPage: newPage }));
    fetchCollaborations(newPage);
  };

  // Handle collaboration actions (accept/reject/cancel)
  const handleAction = async (collaborationId, action, data = {}) => {
    try {
      setActionLoading(prev => ({ ...prev, [collaborationId]: true }));
      
      let endpoint = `/collaboration/v1/${collaborationId}/${action}`;
      
      switch(action) {
        case 'accept':
          await axiosInstance.post(endpoint, {
            actualStartDate: data.actualStartDate || new Date().toISOString().split('T')[0],
            notes: data.notes,
            paymentSchedule: data.paymentSchedule || []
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

  // Handle deliverable review
  const handleReviewDeliverable = async () => {
    if (!selectedDeliverable || !selectedCollaboration) return;
    
    if (!reviewFeedback && reviewStatus === 'rejected') {
      toast.error("Please provide feedback for rejected deliverable");
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [selectedDeliverable._id]: true }));
      
      const response = await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/deliverables/${selectedDeliverable._id}/review`,
        {
          status: reviewStatus,
          feedback: reviewFeedback,
          rating: reviewStatus === 'completed' ? 5 : undefined
        }
      );

      toast.success(`Deliverable ${reviewStatus === 'completed' ? 'approved' : 'rejected'} successfully!`);
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      setSelectedCollaboration(updatedCollab.data.collaboration);
      
      // Refresh list
      await fetchCollaborations(pagination.currentPage);
      
      // Close modal and reset
      setShowReviewDeliverableModal(false);
      setSelectedDeliverable(null);
      setReviewFeedback("");
      setReviewStatus("completed");
      
    } catch (error) {
      console.error("Error reviewing deliverable:", error);
      toast.error(error.response?.data?.message || "Failed to review deliverable");
    } finally {
      setActionLoading(prev => ({ ...prev, [selectedDeliverable._id]: false }));
    }
  };

  // Add to blockchain function
  const addToBlockchain = async (collaboration, paymentTransaction) => {
    try {
      toast.loading("Adding campaign to blockchain...", { id: "blockchain" });
      
      // Format content types
      const contentTypeStr = collaboration.contentType?.length > 0 
        ? collaboration.contentType.join(', ') 
        : collaboration.collaborationType || 'sponsored_post';
      
      // Format deliverables description
      const deliverablesDesc = collaboration.deliverables?.length > 0 
        ? collaboration.deliverables.map(d => d.description).join('; ') 
        : collaboration.description || '';
      
      // Get the latest deliverable for deadline and status
      const latestDeliverable = collaboration.deliverables?.length > 0 
        ? collaboration.deliverables[collaboration.deliverables.length - 1] 
        : null;
      
      // Get the first media attachment if available
      const mediaAttachment = collaboration.deliverables?.length > 0 && 
        collaboration.deliverables[0].submittedContent?.length > 0 
        ? collaboration.deliverables[0].submittedContent[0] 
        : '';
      
      // Format message history
      const messageHistory = collaboration.messages?.length > 0 
        ? collaboration.messages.map(m => `${m.senderType}: ${m.message}`).join(' | ') 
        : 'Campaign created and approved.';
      
      // Get transaction ID from payment transaction or from messages
      let transactionId = paymentTransaction?.transactionId || '';
      if (!transactionId && collaboration.messages) {
        const paymentMessage = collaboration.messages
          .filter(m => m.message.includes('Payment update') || m.message.includes('transaction'))
          .pop();
        if (paymentMessage) {
          const match = paymentMessage.message.match(/Transaction ID: (.*?)\./);
          transactionId = match ? match[1] : '';
        }
      }
      
      const blockchainData = {
        campaign_title: collaboration.title || 'Untitled Campaign',
        campaign_description: collaboration.description || 'No description provided',
        collaboration_type: collaboration.collaborationType || 'other',
        content_type: contentTypeStr,
        proposed_start_date: collaboration.proposedStartDate 
          ? new Date(collaboration.proposedStartDate).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        proposed_end_date: collaboration.proposedEndDate 
          ? new Date(collaboration.proposedEndDate).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        brand_id: collaboration.brand?._id || 'unknown_brand',
        influencer_id: collaboration.influencer?._id || 'unknown_influencer',
        budget: collaboration.budget || 0,
        currency: collaboration.currency || 'INR',
        payment_terms: collaboration.paymentTerms || 'As per agreement',
        payment_status: paymentTransaction?.paymentStatus || collaboration.paymentStatus || 'Completed',
        transaction_id: transactionId || `TXN${Date.now()}`,
        deliverable_description: deliverablesDesc,
        deliverable_deadline: latestDeliverable?.deadline 
          ? new Date(latestDeliverable.deadline).toISOString().split('T')[0] 
          : '',
        deliverable_status: latestDeliverable?.status || '',
        review_feedback: latestDeliverable?.reviewFeedback || '',
        agreement_signed_date: collaboration.agreementSignedAt 
          ? new Date(collaboration.agreementSignedAt).toISOString().split('T')[0] 
          : '',
        campaign_completion_date: collaboration.completedAt 
          ? new Date(collaboration.completedAt).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        analytics_generation_date: collaboration.analytics?.generatedAt 
          ? new Date(collaboration.analytics.generatedAt).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0],
        visibility: collaboration.visibility || 'Private',
        terms_agreed: collaboration.termsAgreed || false,
        payment_update_entry: paymentTransaction?.notes || `Payment of ${formatCurrency(paymentTransaction?.amountPaid || collaboration.budget, collaboration.currency)} completed`,
        file_media_attachment: mediaAttachment,
        message_history: messageHistory
      };

      console.log('Sending to blockchain:', blockchainData);

      const response = await fetch('http://127.0.0.1:8000/add/campaign/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(blockchainData)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Blockchain API responded with status: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('Blockchain response:', result);
      
      // Mark this collaboration as added to blockchain
      setBlockchainAdded(prev => ({ ...prev, [collaboration._id]: true }));
      
      toast.success('🎉 Campaign data added to blockchain successfully!', { id: "blockchain" });
      return result;

    } catch (error) {
      console.error('Error adding to blockchain:', error);
      toast.error(`Failed to add campaign to blockchain: ${error.message}`, { id: "blockchain" });
      return null;
    }
  };

  // Handle payment update
  const handlePaymentUpdate = async () => {
    if (!selectedCollaboration) return;

    try {
      setActionLoading(prev => ({ ...prev, [selectedCollaboration._id]: true }));
      
      const response = await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/payment`,
        paymentData
      );

      toast.success("Payment status updated successfully!");
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      const updatedCollaboration = updatedCollab.data.collaboration;
      setSelectedCollaboration(updatedCollaboration);
      
      // Refresh list
      await fetchCollaborations(pagination.currentPage);
      
      // Check if payment is completed and add to blockchain
      if (paymentData.paymentStatus === 'completed' || paymentData.paymentStatus === 'Completed') {
        // Prepare payment transaction data
        const paymentTransaction = {
          paymentStatus: paymentData.paymentStatus,
          transactionId: paymentData.transactionId,
          amountPaid: paymentData.amountPaid,
          paymentMethod: paymentData.paymentMethod,
          notes: paymentData.notes
        };
        
        // Add to blockchain
        await addToBlockchain(updatedCollaboration, paymentTransaction);
      }
      
      // Close modal and reset
      setShowPaymentModal(false);
      setPaymentData({
        paymentStatus: "",
        paymentScheduleId: "",
        amountPaid: "",
        paymentMethod: "bank_transfer",
        transactionId: "",
        notes: ""
      });
      
    } catch (error) {
      console.error("Error updating payment:", error);
      toast.error(error.response?.data?.message || "Failed to update payment");
    } finally {
      setActionLoading(prev => ({ ...prev, [selectedCollaboration._id]: false }));
    }
  };

  // Handle manual blockchain add
  const handleManualBlockchainAdd = async (collaboration) => {
    try {
      setActionLoading(prev => ({ ...prev, [collaboration._id]: true }));
      
      // Get the latest payment transaction from messages
      const paymentMessages = collaboration.messages?.filter(m => 
        m.message.includes('Payment update') || 
        m.message.includes('transaction') || 
        m.message.includes('paid')
      ) || [];
      
      const latestPayment = paymentMessages.length > 0 
        ? paymentMessages[paymentMessages.length - 1] 
        : null;
      
      // Extract transaction ID from message
      let transactionId = '';
      if (latestPayment) {
        const match = latestPayment.message.match(/Transaction ID: (.*?)\./);
        transactionId = match ? match[1] : '';
      }
      
      // Extract amount from message
      let amount = collaboration.budget;
      const amountMatch = latestPayment?.message.match(/[₹$€](\d+)/);
      if (amountMatch) {
        amount = parseInt(amountMatch[1]);
      }
      
      const paymentTransaction = {
        paymentStatus: 'Completed',
        transactionId: transactionId || `MANUAL-${Date.now()}`,
        amountPaid: amount,
        paymentMethod: 'bank_transfer',
        notes: latestPayment?.message || `Payment of ${formatCurrency(collaboration.budget)} completed`
      };
      
      await addToBlockchain(collaboration, paymentTransaction);
      
    } catch (error) {
      console.error("Error adding to blockchain:", error);
      toast.error("Failed to add to blockchain");
    } finally {
      setActionLoading(prev => ({ ...prev, [collaboration._id]: false }));
    }
  };

  // Handle brand review submission
  const handleSubmitBrandReview = async () => {
    if (!selectedCollaboration) return;
    
    if (!brandReviewData.rating) {
      toast.error("Please provide a rating");
      return;
    }

    try {
      setActionLoading(prev => ({ ...prev, [selectedCollaboration._id]: true }));
      
      const response = await axiosInstance.post(
        `/collaboration/v1/${selectedCollaboration._id}/review`,
        brandReviewData
      );

      toast.success("Review submitted successfully!");
      
      // Refresh collaboration data
      const updatedCollab = await axiosInstance.get(`/collaboration/v1/${selectedCollaboration._id}`);
      setSelectedCollaboration(updatedCollab.data.collaboration);
      
      // Refresh list
      await fetchCollaborations(pagination.currentPage);
      
      // Close modal and reset
      setShowBrandReviewModal(false);
      setBrandReviewData({
        rating: 5,
        comment: "",
        strengths: [],
        areasForImprovement: []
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
          read: msg.senderType === 'influencer' ? true : msg.read
        }));
        return updated;
      });
      
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  // Handle file upload for messages
  const handleMessageFileChange = (e) => {
    const files = Array.from(e.target.files);
    setMessageAttachments(prev => [...prev, ...files]);
  };

  // Remove file from message attachments
  const removeMessageFile = (index) => {
    setMessageAttachments(prev => prev.filter((_, i) => i !== index));
  };

  // Add strength to review
  const addStrength = () => {
    if (strengthInput.trim()) {
      setBrandReviewData(prev => ({
        ...prev,
        strengths: [...prev.strengths, strengthInput.trim()]
      }));
      setStrengthInput("");
    }
  };

  // Remove strength from review
  const removeStrength = (index) => {
    setBrandReviewData(prev => ({
      ...prev,
      strengths: prev.strengths.filter((_, i) => i !== index)
    }));
  };

  // Add area for improvement to review
  const addArea = () => {
    if (areaInput.trim()) {
      setBrandReviewData(prev => ({
        ...prev,
        areasForImprovement: [...prev.areasForImprovement, areaInput.trim()]
      }));
      setAreaInput("");
    }
  };

  // Remove area from review
  const removeArea = (index) => {
    setBrandReviewData(prev => ({
      ...prev,
      areasForImprovement: prev.areasForImprovement.filter((_, i) => i !== index)
    }));
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
    if (sortConfig.direction === "asc") return <FaSortUp className="text-blue-500" />;
    return <FaSortDown className="text-blue-500" />;
  };

  // Handle sort
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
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

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // Check if brand can take action
  const canTakeAction = (collaboration) => {
    return collaboration.initiatedBy === 'influencer' && 
           collaboration.status === 'pending';
  };

  // Check if brand can cancel
  const canCancel = (collaboration) => {
    return (collaboration.initiatedBy === 'brand' || 
            ['accepted', 'in_progress'].includes(collaboration.status)) &&
           !['completed', 'cancelled', 'rejected'].includes(collaboration.status);
  };

  // Check if brand can review deliverables
  const canReviewDeliverables = (collaboration) => {
    return ['accepted', 'in_progress'].includes(collaboration.status) &&
           collaboration.deliverables?.some(d => d.status === 'in_progress');
  };

  // Check if brand can manage payments - FIXED: Exclude completed status
  const canManagePayments = (collaboration) => {
    // Only show for accepted, in_progress, but NOT for completed
    return ['accepted', 'in_progress'].includes(collaboration.status) &&
           collaboration.status !== 'completed';
  };

  // Check if brand can submit review
  const canSubmitReview = (collaboration) => {
    return collaboration.status === 'completed' && !collaboration.brandReview;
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
      collab.brand?.brandName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      collab.influencer?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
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
        <Sidebar activeTab="collaborations" setActiveTab={() => {}} userType="BRAND" />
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
      <Sidebar activeTab="collaborations" setActiveTab={() => {}} userType="BRAND" />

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
                  Brand Collaborations
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Track and manage all your brand collaborations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                showFilters
                  ? "bg-blue-600 text-white border-blue-600"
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
              onClick={() => navigate('/brand/find-influencers')}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg hover:from-blue-700 hover:to-blue-600 transition flex items-center gap-2"
            >
              <FaHandshake />
              Find Influencers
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
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <FaHandshake className="text-blue-600 text-xl" />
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
                    placeholder="Search by title, brand, influencer..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Request Type</label>
                <select
                  value={requestTypeFilter}
                  onChange={(e) => setRequestTypeFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Requests</option>
                  <option value="received">Received (from influencers)</option>
                  <option value="sent">Sent (by you)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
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
            Showing <span className="font-bold text-blue-600">{sortedCollaborations.length}</span> of{' '}
            <span className="font-bold text-blue-600">{pagination.totalItems}</span> collaborations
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
              onClick={() => navigate('/brand/find-influencers')}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition"
            >
              Find Influencers
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedCollaborations.map((collab) => {
              const availableActions = getAvailableActions(collab);
              const canReview = canReviewDeliverables(collab);
              const canPay = canManagePayments(collab);
              const canBrandReview = canSubmitReview(collab);
              const isBlockchainAdded = blockchainAdded[collab._id];
              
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
                              collab.initiatedBy === 'influencer' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              {collab.initiatedBy === 'influencer' ? 'Received' : 'Sent'}
                            </span>
                            {isBlockchainAdded && (
                              <span className="flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">
                                <FaEthereum />
                                Blockchain
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <FaUserFriends className="text-gray-400" />
                              {collab.influencer?.name} (@{collab.influencer?.username})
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
                            <p className="text-lg font-bold text-blue-600">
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
                                  ? action.type === 'accept'
                                    ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                    : 'bg-red-100 text-red-700 hover:bg-red-200'
                                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                              }`}
                            >
                              {actionLoading[collab._id] ? (
                                <FaSpinner className="animate-spin" />
                              ) : (
                                <action.icon className={action.type === 'accept' ? 'text-green-500' : action.type === 'reject' ? 'text-red-500' : 'text-gray-500'} />
                              )}
                              {action.label}
                            </button>
                          ))}
                          
                          {/* Review Deliverables Button */}
                          {canReview && (
                            <button
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setShowReviewDeliverableModal(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium hover:bg-purple-200 transition"
                            >
                              <MdRateReview />
                              Review Deliverables
                            </button>
                          )}
                          
                          {/* Manage Payment Button */}
                          {canPay && (
                            <button
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setShowPaymentModal(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg text-xs font-medium hover:bg-green-200 transition"
                            >
                              <MdPayment />
                              Manage Payment
                            </button>
                          )}
                          
                          {/* Submit Review Button */}
                          {canBrandReview && (
                            <button
                              onClick={() => {
                                setSelectedCollaboration(collab);
                                setShowBrandReviewModal(true);
                              }}
                              className="flex items-center gap-1 px-3 py-1.5 bg-yellow-100 text-yellow-700 rounded-lg text-xs font-medium hover:bg-yellow-200 transition"
                            >
                              <FaStar />
                              Review Influencer
                            </button>
                          )}

                          {/* Add to Blockchain Button - Only for completed collaborations not yet added */}
                          {collab.status === 'completed' && !isBlockchainAdded && (
                            <button
                              onClick={() => handleManualBlockchainAdd(collab)}
                              disabled={actionLoading[collab._id]}
                              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-medium hover:bg-indigo-200 transition"
                            >
                              {actionLoading[collab._id] ? (
                                <FaSpinner className="animate-spin" />
                              ) : (
                                <>
                                  <FaLink />
                                  Add to Blockchain
                                </>
                              )}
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
                        className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 transition"
                      >
                        <FaEye />
                        View Details
                      </button>
                      
                      <button
                        onClick={() => {
                          setSelectedCollaboration(collab);
                          setShowChatModal(true);
                        }}
                        className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 transition"
                      >
                        <MdMessage />
                        Chat ({collab.messages?.filter(m => m.senderType === 'influencer' && !m.read).length || 0} new)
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
                        ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Add any notes or message for the influencer..."
                      />
                    </div>
                  )}

                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <FaExclamationTriangle className="text-yellow-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-yellow-800">Please confirm</p>
                        <p className="text-xs text-yellow-700 mt-1">
                          {actionType === 'accept' && "Accepting will change status to ACCEPTED. The influencer can then submit deliverables."}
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

        {/* Deliverable Review Modal */}
        {showReviewDeliverableModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Review Deliverables</h2>
                    <p className="text-gray-600 mt-1">{selectedCollaboration.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowReviewDeliverableModal(false);
                      setSelectedDeliverable(null);
                      setReviewFeedback("");
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Deliverables List */}
                  {selectedCollaboration.deliverables
                    .filter(d => d.status === 'in_progress')
                    .map((deliverable) => (
                      <div key={deliverable._id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-medium text-gray-900">{deliverable.description}</h3>
                            <p className="text-sm text-gray-500 mt-1">
                              Deadline: {formatDate(deliverable.deadline)}
                            </p>
                          </div>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                            Awaiting Review
                          </span>
                        </div>

                        {/* Submitted Content */}
                        {deliverable.submittedContent?.length > 0 && (
                          <div className="mb-3">
                            <p className="text-sm font-medium text-gray-700 mb-2">Submitted Files:</p>
                            <div className="flex flex-wrap gap-2">
                              {deliverable.submittedContent.map((url, i) => (
                                <a
                                  key={i}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs bg-gray-100 px-3 py-2 rounded-lg flex items-center gap-1 hover:bg-gray-200 transition"
                                >
                                  <FaDownload size={10} />
                                  File {i + 1}
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        {deliverable.notes && (
                          <div className="mb-3 p-2 bg-gray-50 rounded">
                            <p className="text-xs text-gray-500">Influencer's Notes:</p>
                            <p className="text-sm text-gray-700">{deliverable.notes}</p>
                          </div>
                        )}

                        {/* Review Actions */}
                        <div className="mt-3 space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Review Decision
                            </label>
                            <div className="flex gap-3">
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="reviewStatus"
                                  value="completed"
                                  checked={selectedDeliverable?._id === deliverable._id ? reviewStatus === 'completed' : false}
                                  onChange={() => {
                                    setSelectedDeliverable(deliverable);
                                    setReviewStatus('completed');
                                  }}
                                  className="text-blue-600"
                                />
                                <span className="text-sm">Approve</span>
                              </label>
                              <label className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  name="reviewStatus"
                                  value="rejected"
                                  checked={selectedDeliverable?._id === deliverable._id ? reviewStatus === 'rejected' : false}
                                  onChange={() => {
                                    setSelectedDeliverable(deliverable);
                                    setReviewStatus('rejected');
                                  }}
                                  className="text-red-600"
                                />
                                <span className="text-sm">Reject & Request Changes</span>
                              </label>
                            </div>
                          </div>

                          {selectedDeliverable?._id === deliverable._id && (
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Feedback {reviewStatus === 'rejected' && <span className="text-red-500">*</span>}
                              </label>
                              <textarea
                                value={reviewFeedback}
                                onChange={(e) => setReviewFeedback(e.target.value)}
                                rows={3}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                placeholder={reviewStatus === 'rejected' 
                                  ? "Explain what changes are needed..." 
                                  : "Optional feedback on the deliverable..."
                                }
                              />
                            </div>
                          )}

                          {selectedDeliverable?._id === deliverable._id && (
                            <button
                              onClick={handleReviewDeliverable}
                              disabled={actionLoading[deliverable._id]}
                              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                              {actionLoading[deliverable._id] ? (
                                <FaSpinner className="animate-spin" />
                              ) : (
                                <>
                                  <MdRateReview />
                                  Submit Review
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                  {selectedCollaboration.deliverables.filter(d => d.status === 'in_progress').length === 0 && (
                    <div className="text-center py-8">
                      <FaFileAlt className="text-4xl text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No deliverables pending review</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Payment Management Modal */}
        {showPaymentModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Manage Payment</h2>
                    <p className="text-gray-600 mt-1">{selectedCollaboration.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowPaymentModal(false);
                      setPaymentData({
                        paymentStatus: "",
                        paymentScheduleId: "",
                        amountPaid: "",
                        paymentMethod: "bank_transfer",
                        transactionId: "",
                        notes: ""
                      });
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Payment Schedule */}
                  {selectedCollaboration.paymentSchedule?.length > 0 && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Schedule
                      </label>
                      <select
                        value={paymentData.paymentScheduleId}
                        onChange={(e) => setPaymentData({ ...paymentData, paymentScheduleId: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select payment schedule</option>
                        {selectedCollaboration.paymentSchedule
                          .filter(ps => ps.status === 'pending')
                          .map((ps, idx) => (
                            <option key={ps._id} value={ps._id}>
                              {formatCurrency(ps.amount)} - Due {formatDate(ps.dueDate)}
                            </option>
                          ))}
                      </select>
                    </div>
                  )}

                  {/* Payment Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Status
                    </label>
                    <select
                      value={paymentData.paymentStatus}
                      onChange={(e) => setPaymentData({ ...paymentData, paymentStatus: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select status</option>
                      <option value="pending">Pending</option>
                      <option value="partial">Partial</option>
                      <option value="completed">Completed</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </div>

                  {/* Amount Paid */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Amount Paid
                    </label>
                    <input
                      type="number"
                      value={paymentData.amountPaid}
                      onChange={(e) => setPaymentData({ ...paymentData, amountPaid: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter amount"
                    />
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Payment Method
                    </label>
                    <select
                      value={paymentData.paymentMethod}
                      onChange={(e) => setPaymentData({ ...paymentData, paymentMethod: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="paypal">PayPal</option>
                      <option value="stripe">Stripe</option>
                      <option value="cash">Cash</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Transaction ID */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Transaction ID
                    </label>
                    <input
                      type="text"
                      value={paymentData.transactionId}
                      onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter transaction ID"
                    />
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Notes
                    </label>
                    <textarea
                      value={paymentData.notes}
                      onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Additional payment notes..."
                    />
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={handlePaymentUpdate}
                    disabled={actionLoading[selectedCollaboration._id]}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {actionLoading[selectedCollaboration._id] ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <>
                        <MdPayment />
                        Update Payment
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Brand Review Modal */}
        {showBrandReviewModal && selectedCollaboration && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Review Influencer</h2>
                    <p className="text-gray-600 mt-1">{selectedCollaboration.title}</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowBrandReviewModal(false);
                      setBrandReviewData({
                        rating: 5,
                        comment: "",
                        strengths: [],
                        areasForImprovement: []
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
                          onClick={() => setBrandReviewData({ ...brandReviewData, rating: star })}
                          className="text-2xl focus:outline-none"
                        >
                          {star <= brandReviewData.rating ? (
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
                      value={brandReviewData.comment}
                      onChange={(e) => setBrandReviewData({ ...brandReviewData, comment: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Share your experience working with this influencer..."
                    />
                  </div>

                  {/* Strengths */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Strengths
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={strengthInput}
                        onChange={(e) => setStrengthInput(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Add a strength..."
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addStrength();
                          }
                        }}
                      />
                      <button
                        onClick={addStrength}
                        className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        <FaPlus />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {brandReviewData.strengths.map((strength, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs flex items-center gap-1"
                        >
                          {strength}
                          <button
                            onClick={() => removeStrength(idx)}
                            className="hover:text-red-700"
                          >
                            <FaTimes size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Areas for Improvement */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Areas for Improvement
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={areaInput}
                        onChange={(e) => setAreaInput(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Add area for improvement..."
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addArea();
                          }
                        }}
                      />
                      <button
                        onClick={addArea}
                        className="px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition"
                      >
                        <FaPlus />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {brandReviewData.areasForImprovement.map((area, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs flex items-center gap-1"
                        >
                          {area}
                          <button
                            onClick={() => removeArea(idx)}
                            className="hover:text-red-700"
                          >
                            <FaTimes size={10} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <button
                    onClick={handleSubmitBrandReview}
                    disabled={actionLoading[selectedCollaboration._id]}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {actionLoading[selectedCollaboration._id] ? (
                      <FaSpinner className="animate-spin" />
                    ) : (
                      <>
                        <FaStar />
                        Submit Review
                      </>
                    )}
                  </button>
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
                  <h2 className="text-xl font-bold text-gray-900">Chat with {selectedCollaboration.influencer?.name}</h2>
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
                    className={`flex ${msg.senderType === 'brand' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-lg p-3 ${
                        msg.senderType === 'brand'
                          ? 'bg-blue-600 text-white'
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
                                msg.senderType === 'brand'
                                  ? 'text-blue-200 hover:text-white'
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
                        msg.senderType === 'brand' ? 'text-blue-200' : 'text-gray-500'
                      }`}>
                        {formatDate(msg.timestamp)}
                        {msg.read && msg.senderType === 'influencer' && (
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
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                      className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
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
                        selectedCollaboration.initiatedBy === 'influencer' 
                          ? 'bg-blue-100 text-blue-800' 
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {selectedCollaboration.initiatedBy === 'influencer' ? 'Received Request' : 'Sent Request'}
                      </span>
                      {blockchainAdded[selectedCollaboration._id] && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-800 rounded-full text-xs">
                          <FaEthereum />
                          Blockchain Verified
                        </span>
                      )}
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
                  
                  {canReviewDeliverables(selectedCollaboration) && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setShowReviewDeliverableModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition"
                    >
                      <MdRateReview />
                      Review Deliverables
                    </button>
                  )}
                  
                  {/* Manage Payment Button in Detail Modal */}
                  {canManagePayments(selectedCollaboration) && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setShowPaymentModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      <MdPayment />
                      Manage Payment
                    </button>
                  )}
                  
                  {canSubmitReview(selectedCollaboration) && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        setShowBrandReviewModal(true);
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition"
                    >
                      <FaStar />
                      Review Influencer
                    </button>
                  )}

                  {/* Add to Blockchain Button in Detail Modal */}
                  {selectedCollaboration.status === 'completed' && !blockchainAdded[selectedCollaboration._id] && (
                    <button
                      onClick={() => {
                        setShowModal(false);
                        handleManualBlockchainAdd(selectedCollaboration);
                      }}
                      disabled={actionLoading[selectedCollaboration._id]}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                      {actionLoading[selectedCollaboration._id] ? (
                        <FaSpinner className="animate-spin" />
                      ) : (
                        <>
                          <FaLink />
                          Add to Blockchain
                        </>
                      )}
                    </button>
                  )}
                </div>

                {/* Rest of the detail modal content */}
                {/* Brand and Influencer Info */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Your Brand</h3>
                    <div className="flex items-center gap-3">
                      {selectedCollaboration.brand?.logo && selectedCollaboration.brand.logo !== 'default-brand-logo.png' ? (
                        <img
                          src={selectedCollaboration.brand.logo}
                          alt={selectedCollaboration.brand.brandName}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <FaBuilding className="text-blue-600 text-xl" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{selectedCollaboration.brand?.brandName}</p>
                        <p className="text-sm text-gray-600">{selectedCollaboration.brand?.industry?.join(', ')}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Influencer</h3>
                    <div className="flex items-center gap-3">
                      {selectedCollaboration.influencer?.image && selectedCollaboration.influencer.image !== 'default-profile.png' ? (
                        <img
                          src={selectedCollaboration.influencer.image}
                          alt={selectedCollaboration.influencer.name}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
                          <FaUserFriends className="text-purple-600 text-xl" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">{selectedCollaboration.influencer?.name}</p>
                        <p className="text-sm text-gray-600">@{selectedCollaboration.influencer?.username}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {getPlatformIcon(selectedCollaboration.influencer?.platform)}
                          <span className="text-xs text-gray-500">{selectedCollaboration.influencer?.platform}</span>
                          <FaMapMarkerAlt className="text-gray-400 text-xs ml-2" />
                          <span className="text-xs text-gray-500">{selectedCollaboration.influencer?.location}</span>
                        </div>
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
                    <p className="font-medium mt-1 text-blue-600">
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

                {/* Deliverables */}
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
                                    className="text-xs bg-white px-3 py-2 rounded-lg border flex items-center gap-1 hover:bg-gray-50"
                                  >
                                    <FaDownload size={10} />
                                    File {i + 1}
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Influencer Notes */}
                          {deliverable.notes && (
                            <div className="mt-3 p-2 bg-white rounded-lg border">
                              <p className="text-xs font-medium text-gray-700">Influencer's Notes:</p>
                              <p className="text-xs text-gray-600 mt-1">{deliverable.notes}</p>
                            </div>
                          )}

                          {/* Review Feedback */}
                          {deliverable.reviewFeedback && (
                            <div className="mt-3 p-2 bg-blue-50 rounded-lg border border-blue-200">
                              <p className="text-xs font-medium text-blue-700">Your Feedback:</p>
                              <p className="text-xs text-blue-600 mt-1">{deliverable.reviewFeedback}</p>
                              {deliverable.reviewedAt && (
                                <p className="text-xs text-blue-400 mt-1">
                                  Reviewed on {formatDate(deliverable.reviewedAt)}
                                </p>
                              )}
                            </div>
                          )}

                          {/* Review Button for pending deliverables */}
                          {deliverable.status === 'in_progress' && (
                            <div className="mt-3">
                              <button
                                onClick={() => {
                                  setSelectedCollaboration(selectedCollaboration);
                                  setSelectedDeliverable(deliverable);
                                  setShowReviewDeliverableModal(true);
                                  setShowModal(false);
                                }}
                                className="text-xs bg-purple-100 text-purple-700 px-3 py-1 rounded-lg hover:bg-purple-200 transition"
                              >
                                Review Deliverable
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
                            {payment.paymentMethod && (
                              <p className="text-xs text-gray-500 mt-1">Method: {payment.paymentMethod}</p>
                            )}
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

                {/* Influencer's Review */}
                {selectedCollaboration.influencerReview && (
                  <div className="mb-6">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Influencer's Review</h3>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <FaStar
                              key={star}
                              className={star <= selectedCollaboration.influencerReview.rating ? 'text-yellow-400' : 'text-gray-300'}
                              size={16}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{selectedCollaboration.influencerReview.comment}</p>
                      
                      {selectedCollaboration.influencerReview.brandCommunication && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-gray-700">Brand Communication:</p>
                          <p className="text-xs text-gray-600">{selectedCollaboration.influencerReview.brandCommunication}</p>
                        </div>
                      )}
                      
                      {selectedCollaboration.influencerReview.paymentTimeliness && (
                        <div className="mt-2">
                          <p className="text-xs font-medium text-gray-700">Payment Timeliness:</p>
                          <p className="text-xs text-gray-600">{selectedCollaboration.influencerReview.paymentTimeliness}</p>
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
                        <span key={idx} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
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
                      className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700"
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

export default BrandCollaborations;