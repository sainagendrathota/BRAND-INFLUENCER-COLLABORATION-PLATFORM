// src/pages/Influencer/Opportunities.jsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FaSearch,
  FaFilter,
  FaStar,
  FaStarHalfAlt,
  FaInstagram,
  FaYoutube,
  FaTiktok,
  FaTwitter,
  FaGlobe,
  FaMapMarkerAlt,
  FaTag,
  FaBuilding,
  FaCheckCircle,
  FaTimes,
  FaSlidersH,
  FaEye,
  FaHeart,
  FaEnvelope,
  FaSort,
  FaSortUp,
  FaSortDown,
  FaArrowLeft,
  FaSync,
  FaThLarge,
  FaList,
  FaDollarSign,
  FaUsers,
  FaBriefcase,
  FaClock,
  FaCalendarAlt,
  FaPaperPlane,
  FaSpinner,
  FaPlus,
  FaTrash,
  FaUpload,
  FaRegClock,
  FaFileAlt,
  FaInfoCircle,
  FaLink,
  FaWhatsapp,
  FaPhone
} from 'react-icons/fa';
import { MdPending, MdVerified, MdContentCopy, MdBusiness } from 'react-icons/md';
import { SiLinkedin } from 'react-icons/si';
import axiosInstance from '../AuthenticationPages/axiosConfig';
import toast from 'react-hot-toast';
import Sidebar from '../Sidebar';

const InfluencerOpportunities = () => {
  const navigate = useNavigate();
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState([]);
  const [selectedCompanySizes, setSelectedCompanySizes] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [sortConfig, setSortConfig] = useState({
    key: 'totalCampaigns',
    direction: 'desc',
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
  });
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [industryOptions, setIndustryOptions] = useState([]);
  const [locationOptions, setLocationOptions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [existingCollaborations, setExistingCollaborations] = useState({});
  const [checkingStatus, setCheckingStatus] = useState({});

  // Collaboration types - matching backend enum exactly
  const collaborationTypes = [
    { value: 'sponsored_post', label: 'Sponsored Post' },
    { value: 'product_review', label: 'Product Review' },
    { value: 'brand_ambassador', label: 'Brand Ambassador' },
    { value: 'giveaway', label: 'Giveaway' },
    { value: 'event_attendance', label: 'Event Attendance' },
    { value: 'content_creation', label: 'Content Creation' },
    { value: 'affiliate_marketing', label: 'Affiliate Marketing' },
    { value: 'other', label: 'Other' }
  ];

  // Content types - matching backend enum exactly
  const contentTypes = [
    { value: 'instagram_post', label: 'Instagram Post' },
    { value: 'instagram_story', label: 'Instagram Story' },
    { value: 'instagram_reel', label: 'Instagram Reel' },
    { value: 'youtube_video', label: 'YouTube Video' },
    { value: 'tiktok_video', label: 'TikTok Video' },
    { value: 'blog_post', label: 'Blog Post' },
    { value: 'facebook_post', label: 'Facebook Post' },
    { value: 'twitter_post', label: 'Twitter/X Post' },
    { value: 'pinterest_post', label: 'Pinterest Post' },
    { value: 'email_newsletter', label: 'Email Newsletter' }
  ];

  // Industry options
  const commonIndustries = [
    'Fashion', 'Beauty & Cosmetics', 'Food & Beverage', 'Technology',
    'Health & Wellness', 'Travel & Hospitality', 'Automotive',
    'Finance & Insurance', 'Education', 'Entertainment',
    'Sports & Fitness', 'Home & Living', 'Retail', 'E-commerce',
    'Real Estate', 'Telecommunications', 'Manufacturing', 'Electronics',
    'Healthcare', 'Non-Profit', 'Other'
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

  // Application form state with correct default enum values
  const [applicationForm, setApplicationForm] = useState({
    title: '',
    description: '',
    proposedBudget: '',
    currency: 'INR',
    message: '',
    proposedTimeline: '',
    portfolioLinks: [''],
    collaborationType: 'sponsored_post', // Changed to match backend enum
    contentType: ['instagram_post', 'instagram_story'], // These already match
    requirements: '',
    deliverables: ''
  });

  useEffect(() => {
    fetchBrands();
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('favoriteBrands');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  useEffect(() => {
    // Extract unique industries and locations from brands
    if (brands.length > 0) {
      const industries = new Set();
      const locations = new Set();

      brands.forEach((brand) => {
        if (brand.industry && Array.isArray(brand.industry)) {
          brand.industry.forEach((ind) => industries.add(ind));
        }
        if (brand.targetAudience?.location) locations.add(brand.targetAudience.location);
      });

      setIndustryOptions(Array.from(industries).sort());
      setLocationOptions(Array.from(locations).sort());
    }
  }, [brands]);

  // Check existing collaborations for brands
  useEffect(() => {
    if (brands.length > 0) {
      checkExistingCollaborations();
    }
  }, [brands]);

  const checkExistingCollaborations = async () => {
    try {
      const response = await axiosInstance.get('/collaboration/v1/requests?status=pending,accepted,in_progress');
      const collaborations = response.data.collaborations || [];
      
      const statusMap = {};
      collaborations.forEach(collab => {
        statusMap[collab.brand._id] = {
          status: collab.status,
          id: collab._id
        };
      });
      
      setExistingCollaborations(statusMap);
    } catch (error) {
      console.error('Error checking existing collaborations:', error);
    }
  };

  const fetchBrands = async (page = 1) => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page,
        limit: pagination.itemsPerPage,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
        ...(searchTerm && { search: searchTerm })
      });

      if (selectedIndustries.length > 0) {
        selectedIndustries.forEach((industry) => params.append('industry', industry));
      }

      if (selectedCompanySizes.length > 0) {
        selectedCompanySizes.forEach((size) => params.append('companySize', size));
      }

      if (selectedLocations.length > 0) {
        selectedLocations.forEach((location) => params.append('location', location));
      }

      const response = await axiosInstance.get(`/auth/v1/influencer/brands?${params.toString()}`);
      const responseData = response.data;

      setBrands(responseData.brands || []);

      if (responseData.pagination) {
        setPagination(responseData.pagination);
      }
    } catch (error) {
      console.error('Error fetching brands:', error);
      toast.error('Failed to load brand opportunities');
    } finally {
      setLoading(false);
    }
  };

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== undefined) {
        fetchBrands(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm, selectedIndustries, selectedCompanySizes, selectedLocations]);

  // Handle sort
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
    fetchBrands(1);
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
    if (sortConfig.direction === 'asc') return <FaSortUp className="text-purple-500" />;
    return <FaSortDown className="text-purple-500" />;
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
      case 'whatsapp':
        return <FaWhatsapp className="text-green-500" />;
      default:
        return <FaGlobe className="text-gray-500" />;
    }
  };

  // Format number
  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return 'N/A';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Toggle favorite
  const toggleFavorite = (brand) => {
    let newFavorites;
    if (favorites.includes(brand._id)) {
      newFavorites = favorites.filter((id) => id !== brand._id);
      toast.success('Removed from favorites');
    } else {
      newFavorites = [...favorites, brand._id];
      toast.success('Added to favorites');
    }
    setFavorites(newFavorites);
    localStorage.setItem('favoriteBrands', JSON.stringify(newFavorites));
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchBrands(page);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedIndustries([]);
    setSelectedCompanySizes([]);
    setSelectedLocations([]);
    fetchBrands(1);
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  // Get collaboration status badge
  const getCollaborationStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Pending' },
      accepted: { bg: 'bg-green-100', text: 'text-green-700', label: 'Accepted' },
      in_progress: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'In Progress' },
      completed: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Completed' },
      rejected: { bg: 'bg-red-100', text: 'text-red-700', label: 'Rejected' },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'Cancelled' }
    };

    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-2 py-1 ${config.bg} ${config.text} rounded-full text-xs font-medium`}>
        {config.label}
      </span>
    );
  };

  // Application form handlers
  const resetApplicationForm = () => {
    setApplicationForm({
      title: '',
      description: '',
      proposedBudget: '',
      currency: 'INR',
      message: '',
      proposedTimeline: '',
      portfolioLinks: [''],
      collaborationType: 'sponsored_post', // Reset to valid enum value
      contentType: ['instagram_post', 'instagram_story'],
      requirements: '',
      deliverables: ''
    });
    setAttachments([]);
  };

  const handleApplicationInputChange = (e) => {
    const { name, value } = e.target;
    setApplicationForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleContentTypeChange = (e) => {
    const options = e.target.options;
    const selected = [];
    for (let i = 0; i < options.length; i++) {
      if (options[i].selected) {
        selected.push(options[i].value);
      }
    }
    setApplicationForm(prev => ({
      ...prev,
      contentType: selected
    }));
  };

  const handlePortfolioLinkChange = (index, value) => {
    const newLinks = [...applicationForm.portfolioLinks];
    newLinks[index] = value;
    setApplicationForm(prev => ({
      ...prev,
      portfolioLinks: newLinks
    }));
  };

  const addPortfolioLink = () => {
    setApplicationForm(prev => ({
      ...prev,
      portfolioLinks: [...prev.portfolioLinks, '']
    }));
  };

  const removePortfolioLink = (index) => {
    if (applicationForm.portfolioLinks.length > 1) {
      const newLinks = applicationForm.portfolioLinks.filter((_, i) => i !== index);
      setApplicationForm(prev => ({
        ...prev,
        portfolioLinks: newLinks
      }));
    }
  };

  const handleAttachmentChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments(prev => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const validateApplicationForm = () => {
    const errors = [];

    if (!applicationForm.title?.trim()) errors.push('Proposal title is required');
    if (!applicationForm.description?.trim()) errors.push('Proposal description is required');
    if (!applicationForm.proposedBudget || applicationForm.proposedBudget <= 0) errors.push('Valid proposed budget is required');
    if (!applicationForm.message?.trim()) errors.push('Message to brand is required');
    if (!applicationForm.proposedTimeline?.trim()) errors.push('Proposed timeline is required');
    if (!applicationForm.collaborationType) errors.push('Collaboration type is required');
    if (applicationForm.contentType.length === 0) errors.push('At least one content type is required');

    // Validate collaboration type against enum
    const validTypes = [
      'sponsored_post', 'product_review', 'brand_ambassador', 
      'giveaway', 'event_attendance', 'content_creation', 
      'affiliate_marketing', 'other'
    ];
    if (!validTypes.includes(applicationForm.collaborationType)) {
      errors.push('Invalid collaboration type selected');
    }

    return errors;
  };

  const handleSendApplication = async () => {
    // Validate form
    const errors = validateApplicationForm();
    if (errors.length > 0) {
      errors.forEach(error => toast.error(error));
      return;
    }

    try {
      setSubmitting(true);

      // Calculate dates based on timeline
      const today = new Date();
      const proposedStartDate = today;
      const proposedEndDate = new Date(today);
      
      // Parse timeline (e.g., "2 weeks", "1 month")
      const timelineMatch = applicationForm.proposedTimeline.match(/(\d+)\s*(day|week|month|year)s?/i);
      if (timelineMatch) {
        const value = parseInt(timelineMatch[1]);
        const unit = timelineMatch[2].toLowerCase();
        
        if (unit === 'day') proposedEndDate.setDate(today.getDate() + value);
        else if (unit === 'week') proposedEndDate.setDate(today.getDate() + (value * 7));
        else if (unit === 'month') proposedEndDate.setMonth(today.getMonth() + value);
        else if (unit === 'year') proposedEndDate.setFullYear(today.getFullYear() + value);
      } else {
        // Default to 30 days if no valid timeline
        proposedEndDate.setDate(today.getDate() + 30);
      }

      // Parse requirements from text
      const requirementsList = applicationForm.requirements
        .split('\n')
        .filter(req => req.trim().length > 0);

      // Create form data for file upload
      const formData = new FormData();
      
      // Add all form fields with proper formatting
      formData.append('title', applicationForm.title);
      formData.append('description', applicationForm.description);
      
      // Send the exact enum value from the select
      formData.append('collaborationType', applicationForm.collaborationType);
      
      // Send content type as JSON array
      formData.append('contentType', JSON.stringify(applicationForm.contentType));
      
      // Format dates properly
      formData.append('proposedStartDate', proposedStartDate.toISOString());
      formData.append('proposedEndDate', proposedEndDate.toISOString());
      formData.append('targetUserId', selectedBrand._id);
      formData.append('budget', applicationForm.proposedBudget);
      formData.append('currency', applicationForm.currency);
      formData.append('paymentTerms', 'As per agreement');
      
      // Send requirements as JSON array
      formData.append('requirements', JSON.stringify(requirementsList));
      
      // Add deliverables
      const deliverables = [{
        description: applicationForm.description,
        deadline: proposedEndDate.toISOString()
      }];
      formData.append('deliverables', JSON.stringify(deliverables));
      
      // Add tags
      const tags = [
        selectedBrand.industry?.[0] || 'general',
        applicationForm.collaborationType,
        ...applicationForm.contentType.map(ct => ct.split('_')[0])
      ];
      formData.append('tags', JSON.stringify(tags));

      // Add portfolio links as part of requirements/message
      const portfolioText = applicationForm.portfolioLinks
        .filter(link => link.trim())
        .map(link => `Portfolio: ${link}`)
        .join('\n');
      
      const fullMessage = `${applicationForm.message}\n\nTimeline: ${applicationForm.proposedTimeline}\n${portfolioText}`;
      formData.append('message', fullMessage);

      // Add attachments
      attachments.forEach(file => {
        formData.append('attachments', file);
      });

      // Log the data being sent for debugging
      console.log('Sending collaboration request with data:', {
        collaborationType: applicationForm.collaborationType,
        contentType: applicationForm.contentType,
        proposedStartDate: proposedStartDate.toISOString(),
        proposedEndDate: proposedEndDate.toISOString(),
        targetUserId: selectedBrand._id,
        budget: applicationForm.proposedBudget
      });

      // Send to backend
      const response = await axiosInstance.post('/collaboration/v1/request', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success('Collaboration request sent successfully!');
        setShowApplyForm(false);
        setShowModal(false);
        resetApplicationForm();
        
        // Refresh existing collaborations status
        checkExistingCollaborations();
      }

    } catch (err) {
      console.error('Error sending application:', err);
      if (err.response?.data?.message) {
        toast.error(err.response.data.message);
      } else if (err.response?.data?.errors) {
        Object.values(err.response.data.errors).forEach(error => {
          toast.error(error);
        });
      } else {
        toast.error('Failed to send application');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && brands.length === 0) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar activeTab="opportunities" setActiveTab={() => {}} userType="INFLUENCER" />
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="h-16 bg-gray-200 rounded-xl"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Sidebar */}
      <Sidebar activeTab="opportunities" setActiveTab={() => {}} userType="INFLUENCER" />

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
                  Brand Opportunities
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Discover and apply for brand collaborations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* View Toggle */}
            <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition ${
                  viewMode === 'grid'
                    ? 'bg-purple-100 text-purple-600'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <FaThLarge />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition ${
                  viewMode === 'list'
                    ? 'bg-purple-100 text-purple-600'
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <FaList />
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition ${
                showFilters
                  ? 'bg-purple-600 text-white border-purple-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FaSlidersH />
              Filters
              {(selectedIndustries.length > 0 || selectedCompanySizes.length > 0 || selectedLocations.length > 0) && (
                <span className="ml-1 px-2 py-0.5 bg-purple-500 text-white text-xs rounded-full">
                  {selectedIndustries.length + selectedCompanySizes.length + selectedLocations.length}
                </span>
              )}
            </button>

            {/* Refresh */}
            <button
              onClick={() => fetchBrands(pagination.currentPage)}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 border border-gray-100">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by brand name, industry, or description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition text-lg"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <FaTimes />
              </button>
            )}
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-100"
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <FaFilter className="text-purple-500" />
                Filters
              </h2>
              <button
                onClick={clearFilters}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                Clear All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Industries Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Industries
                </label>
                <select
                  multiple
                  value={selectedIndustries}
                  onChange={(e) => {
                    const values = Array.from(
                      e.target.selectedOptions,
                      (option) => option.value
                    );
                    setSelectedIndustries(values);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent min-h-[120px]"
                >
                  {commonIndustries.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Hold Ctrl/Cmd to select multiple
                </p>
              </div>

              {/* Company Size Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Company Size
                </label>
                <select
                  multiple
                  value={selectedCompanySizes}
                  onChange={(e) => {
                    const values = Array.from(
                      e.target.selectedOptions,
                      (option) => option.value
                    );
                    setSelectedCompanySizes(values);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent min-h-[120px]"
                >
                  {companySizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Location
                </label>
                <input
                  type="text"
                  placeholder="Enter location..."
                  value={selectedLocations[0] || ''}
                  onChange={(e) => setSelectedLocations(e.target.value ? [e.target.value] : [])}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            Found{' '}
            <span className="font-bold text-purple-600">
              {pagination.totalItems}
            </span>{' '}
            brands looking for influencers
            {selectedIndustries.length > 0 && ` in ${selectedIndustries.length} industries`}
          </p>
          <div className="flex items-center gap-4">
            <select
              value={`${sortConfig.key}-${sortConfig.direction}`}
              onChange={(e) => {
                const [key, direction] = e.target.value.split('-');
                handleSort(key);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
            >
              <option value="totalCampaigns-desc">Most Campaigns</option>
              <option value="totalCampaigns-asc">Least Campaigns</option>
              <option value="totalSpent-desc">Highest Budget</option>
              <option value="totalSpent-asc">Lowest Budget</option>
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="brandName-asc">Name A-Z</option>
              <option value="brandName-desc">Name Z-A</option>
            </select>
          </div>
        </div>

        {/* Brands Grid/List */}
        {brands.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
            <FaBuilding className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No opportunities found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || selectedIndustries.length > 0 || selectedCompanySizes.length > 0
                ? 'Try adjusting your filters or search term'
                : 'No brands are currently looking for influencers'}
            </p>
            {(searchTerm || selectedIndustries.length > 0 || selectedCompanySizes.length > 0) && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-500 text-white rounded-xl hover:from-purple-700 hover:to-purple-600 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {brands.map((brand) => (
              <motion.div
                key={brand._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
                onClick={() => {
                  setSelectedBrand(brand);
                  setShowModal(true);
                  setShowApplyForm(false);
                }}
              >
                {/* Header with Logo */}
                <div className="relative h-24 bg-gradient-to-r from-purple-500 to-purple-600">
                  <div className="absolute -bottom-10 left-4">
                    <div className="relative">
                      {brand.logo && brand.logo !== 'default-brand-logo.png' ? (
                        <img
                          src={brand.logo}
                          alt={brand.brandName}
                          className="w-20 h-20 rounded-xl border-4 border-white object-cover shadow-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-xl border-4 border-white bg-gradient-to-br from-purple-100 to-purple-50 flex items-center justify-center shadow-lg">
                          <FaBuilding className="text-purple-600 text-3xl" />
                        </div>
                      )}
                      {brand.isVerified && (
                        <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1">
                          <MdVerified className="text-white text-xs" />
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(brand);
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full hover:bg-white transition shadow-lg"
                  >
                    <FaHeart
                      className={`text-lg ${
                        favorites.includes(brand._id) ? 'text-red-500' : 'text-gray-400'
                      }`}
                    />
                  </button>
                  {/* Existing Collaboration Status */}
                  {existingCollaborations[brand._id] && (
                    <div className="absolute top-3 left-3">
                      {getCollaborationStatusBadge(existingCollaborations[brand._id].status)}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="pt-12 p-5">
                  <h3 className="font-bold text-gray-900 text-lg mb-1">{brand.brandName}</h3>
                  
                  {/* Industries */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {brand.industry?.slice(0, 2).map((ind, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium"
                      >
                        {ind}
                      </span>
                    ))}
                    {brand.industry?.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        +{brand.industry.length - 2}
                      </span>
                    )}
                  </div>

                  {/* Stats */}
                  <div className="space-y-2 mt-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Campaigns</span>
                      <span className="font-medium text-gray-900">{brand.totalCampaigns || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Budget Range</span>
                      <span className="font-medium text-purple-600">
                        {brand.budgetRange?.min && brand.budgetRange?.max
                          ? `${formatCurrency(brand.budgetRange.min)} - ${formatCurrency(brand.budgetRange.max)}`
                          : 'Negotiable'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500">Active Campaigns</span>
                      <span className="font-medium text-green-600">{brand.activeCampaigns || 0}</span>
                    </div>
                  </div>

                  {/* Company Size */}
                  {brand.companySize && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-1 text-xs text-gray-500">
                        <FaBriefcase className="text-gray-400" />
                        {brand.companySize}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          /* List View */
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Brand
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Industry
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaigns
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Budget Range
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {brands.map((brand) => (
                    <motion.tr
                      key={brand._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => {
                        setSelectedBrand(brand);
                        setShowModal(true);
                        setShowApplyForm(false);
                      }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            {brand.logo && brand.logo !== 'default-brand-logo.png' ? (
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
                            {brand.isVerified && (
                              <div className="absolute -top-1 -right-1 bg-blue-600 rounded-full p-0.5">
                                <MdVerified className="text-white text-xs" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{brand.brandName}</p>
                            <p className="text-xs text-gray-500">{brand.contactPerson}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {brand.industry?.slice(0, 2).map((ind, i) => (
                            <span key={i} className="px-2 py-1 bg-purple-50 text-purple-700 rounded-full text-xs">
                              {ind}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          <p className="text-sm font-medium">{brand.totalCampaigns || 0} total</p>
                          <p className="text-xs text-green-600">{brand.activeCampaigns || 0} active</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-purple-600">
                          {brand.budgetRange?.min && brand.budgetRange?.max
                            ? `${formatCurrency(brand.budgetRange.min)} - ${formatCurrency(brand.budgetRange.max)}`
                            : 'Negotiable'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {existingCollaborations[brand._id] && (
                          getCollaborationStatusBadge(existingCollaborations[brand._id].status)
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => toggleFavorite(brand)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <FaHeart
                              className={`${
                                favorites.includes(brand._id) ? 'text-red-500' : 'text-gray-400'
                              }`}
                            />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBrand(brand);
                              setShowModal(true);
                              setShowApplyForm(false);
                            }}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <FaEye className="text-gray-600" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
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
                        ? 'bg-gradient-to-r from-purple-600 to-purple-500 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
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

        {/* Brand Detail Modal */}
        {showModal && selectedBrand && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="p-6">
                {/* Modal Header */}
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {selectedBrand.logo && selectedBrand.logo !== 'default-brand-logo.png' ? (
                        <img
                          src={selectedBrand.logo}
                          alt={selectedBrand.brandName}
                          className="w-16 h-16 rounded-xl object-cover border-4 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-purple-100 border-4 border-white shadow-lg flex items-center justify-center">
                          <FaBuilding className="text-purple-600 text-3xl" />
                        </div>
                      )}
                      {selectedBrand.isVerified && (
                        <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5">
                          <MdVerified className="text-white text-sm" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedBrand.brandName}</h2>
                      <p className="text-gray-600">{selectedBrand.contactPerson}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {selectedBrand.companySize || 'Company Size N/A'}
                        </span>
                        {existingCollaborations[selectedBrand._id] && (
                          getCollaborationStatusBadge(existingCollaborations[selectedBrand._id].status)
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSelectedBrand(null);
                      setShowApplyForm(false);
                      resetApplicationForm();
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>

                {/* Toggle Buttons */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setShowApplyForm(false)}
                    className={`flex-1 py-3 rounded-xl font-medium transition ${
                      !showApplyForm
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Brand Profile
                  </button>
                  <button
                    onClick={() => {
                      if (existingCollaborations[selectedBrand._id]) {
                        toast.error('You already have an active collaboration with this brand');
                        return;
                      }
                      setShowApplyForm(true);
                    }}
                    disabled={!!existingCollaborations[selectedBrand._id]}
                    className={`flex-1 py-3 rounded-xl font-medium transition ${
                      showApplyForm
                        ? 'bg-purple-600 text-white'
                        : existingCollaborations[selectedBrand._id]
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {existingCollaborations[selectedBrand._id] ? 'Already Applied' : 'Apply for Collaboration'}
                  </button>
                </div>

                {!showApplyForm ? (
                  /* Brand Profile View */
                  <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">{selectedBrand.totalCampaigns || 0}</p>
                        <p className="text-xs text-gray-600">Total Campaigns</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">{selectedBrand.activeCampaigns || 0}</p>
                        <p className="text-xs text-gray-600">Active Now</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">{selectedBrand.completedCampaigns || 0}</p>
                        <p className="text-xs text-gray-600">Completed</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-purple-600">
                          {formatCurrency(selectedBrand.totalSpent || 0)}
                        </p>
                        <p className="text-xs text-gray-600">Total Spent</p>
                      </div>
                    </div>

                    {/* Description */}
                    {selectedBrand.description && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">About</h3>
                        <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedBrand.description}</p>
                      </div>
                    )}

                    {/* Industries */}
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Industries</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedBrand.industry?.map((ind, i) => (
                          <span key={i} className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-xs font-medium">
                            {ind}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Budget Range */}
                    {selectedBrand.budgetRange && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Budget Range</h3>
                        <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                          {selectedBrand.budgetRange?.min && selectedBrand.budgetRange?.max
                            ? `${formatCurrency(selectedBrand.budgetRange.min)} - ${formatCurrency(selectedBrand.budgetRange.max)}`
                            : 'Negotiable'}
                        </p>
                      </div>
                    )}

                    {/* Target Audience */}
                    {selectedBrand.targetAudience && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Target Audience</h3>
                        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                          {selectedBrand.targetAudience.ageRange && (
                            <p><span className="font-medium">Age:</span> {selectedBrand.targetAudience.ageRange}</p>
                          )}
                          {selectedBrand.targetAudience.gender && (
                            <p><span className="font-medium">Gender:</span> {selectedBrand.targetAudience.gender}</p>
                          )}
                          {selectedBrand.targetAudience.location && (
                            <p><span className="font-medium">Location:</span> {selectedBrand.targetAudience.location}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Preferred Influencer Types */}
                    {selectedBrand.preferredInfluencerTypes?.length > 0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Looking For</h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedBrand.preferredInfluencerTypes.map((type, i) => (
                            <span key={i} className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-medium">
                              {type}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Website & Social Links */}
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Links</h3>
                      <div className="space-y-2">
                        {selectedBrand.website && (
                          <a
                            href={selectedBrand.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 text-purple-600 hover:underline"
                          >
                            <FaGlobe /> Website
                          </a>
                        )}
                        {selectedBrand.socialLinks && Object.entries(selectedBrand.socialLinks).map(([platform, url]) => (
                          url && (
                            <a
                              key={platform}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-purple-600 hover:underline capitalize"
                            >
                              {getPlatformIcon(platform)} {platform}
                            </a>
                          )
                        ))}
                      </div>
                    </div>

                    {/* Contact Info */}
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase mb-2">Contact Information</h3>
                      <div className="space-y-2">
                        {selectedBrand.email && (
                          <button
                            onClick={() => copyToClipboard(selectedBrand.email)}
                            className="flex items-center gap-2 text-gray-700 hover:text-purple-600"
                          >
                            <FaEnvelope /> {selectedBrand.email}
                          </button>
                        )}
                        {selectedBrand.phone && (
                          <button
                            onClick={() => copyToClipboard(selectedBrand.phone)}
                            className="flex items-center gap-2 text-gray-700 hover:text-purple-600"
                          >
                            <FaPhone /> {selectedBrand.phone}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => {
                          if (existingCollaborations[selectedBrand._id]) {
                            toast.error('You already have an active collaboration with this brand');
                            return;
                          }
                          setShowApplyForm(true);
                        }}
                        disabled={!!existingCollaborations[selectedBrand._id]}
                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl transition shadow-md ${
                          existingCollaborations[selectedBrand._id]
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600'
                        }`}
                      >
                        <FaPaperPlane />
                        {existingCollaborations[selectedBrand._id] ? 'Already Applied' : 'Apply for Collaboration'}
                      </button>
                      <button
                        onClick={() => toggleFavorite(selectedBrand)}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                      >
                        <FaHeart className={favorites.includes(selectedBrand._id) ? 'text-red-500' : ''} />
                        {favorites.includes(selectedBrand._id) ? 'Saved' : 'Save'}
                      </button>
                    </div>
                  </>
                ) : (
                  /* Application Form */
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900">Apply to {selectedBrand.brandName}</h3>

                    {/* Existing Collaboration Warning */}
                    {existingCollaborations[selectedBrand._id] && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                        <p className="text-yellow-700 text-sm">
                          You already have an active collaboration with this brand. You cannot submit another application.
                        </p>
                      </div>
                    )}

                    {/* Proposal Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Proposal Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={applicationForm.title}
                        onChange={handleApplicationInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                        placeholder="e.g., Social Media Campaign Proposal"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Proposal Description <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="description"
                        value={applicationForm.description}
                        onChange={handleApplicationInputChange}
                        rows="4"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                        placeholder="Describe how you can help this brand achieve their goals..."
                      />
                    </div>

                    {/* Collaboration Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Collaboration Type <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="collaborationType"
                        value={applicationForm.collaborationType}
                        onChange={handleApplicationInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                      >
                        {collaborationTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Content Types */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Content Types <span className="text-red-500">*</span>
                      </label>
                      <select
                        multiple
                        value={applicationForm.contentType}
                        onChange={handleContentTypeChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 min-h-[120px]"
                      >
                        {contentTypes.map(type => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                    </div>

                    {/* Proposed Budget */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Proposed Budget <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            name="proposedBudget"
                            value={applicationForm.proposedBudget}
                            onChange={handleApplicationInputChange}
                            min="0"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                            placeholder="Enter amount"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Currency
                        </label>
                        <select
                          name="currency"
                          value={applicationForm.currency}
                          onChange={handleApplicationInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        >
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                        </select>
                      </div>
                    </div>

                    {/* Proposed Timeline */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Proposed Timeline <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="proposedTimeline"
                        value={applicationForm.proposedTimeline}
                        onChange={handleApplicationInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        placeholder="e.g., 2 weeks, 1 month, etc."
                      />
                    </div>

                    {/* Requirements */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Requirements (one per line)
                      </label>
                      <textarea
                        name="requirements"
                        value={applicationForm.requirements}
                        onChange={handleApplicationInputChange}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        placeholder="e.g., Must have 10k+ followers&#10;Must be based in India&#10;Previous brand collaborations"
                      />
                    </div>

                    {/* Message to Brand */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message to Brand <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="message"
                        value={applicationForm.message}
                        onChange={handleApplicationInputChange}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500"
                        placeholder="Write a personalized message to the brand..."
                      />
                    </div>

                    {/* Portfolio Links */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-gray-700">
                          Portfolio Links
                        </label>
                        <button
                          type="button"
                          onClick={addPortfolioLink}
                          className="flex items-center gap-1 text-sm text-purple-600 hover:text-purple-700"
                        >
                          <FaPlus size={12} /> Add Link
                        </button>
                      </div>
                      <div className="space-y-2">
                        {applicationForm.portfolioLinks.map((link, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <FaLink className="text-gray-400" />
                            <input
                              type="url"
                              value={link}
                              onChange={(e) => handlePortfolioLinkChange(index, e.target.value)}
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                              placeholder="https://..."
                            />
                            {applicationForm.portfolioLinks.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removePortfolioLink(index)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <FaTrash size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Attachments */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Attachments (Portfolio, Media Kit, etc.)
                      </label>
                      <div className="space-y-3">
                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-purple-500 transition bg-gray-50">
                          <div className="flex flex-col items-center justify-center">
                            <FaUpload className="text-2xl text-gray-400 mb-2" />
                            <p className="text-sm text-gray-500">Click to upload files</p>
                          </div>
                          <input
                            type="file"
                            multiple
                            onChange={handleAttachmentChange}
                            className="hidden"
                          />
                        </label>

                        {attachments.length > 0 && (
                          <div className="space-y-2">
                            {attachments.map((file, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <span className="text-sm text-gray-600 truncate max-w-[250px]">
                                  {file.name}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeAttachment(index)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <FaTrash size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex gap-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowApplyForm(false);
                          resetApplicationForm();
                        }}
                        className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSendApplication}
                        disabled={submitting || !!existingCollaborations[selectedBrand._id]}
                        className={`flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl transition ${
                          submitting || existingCollaborations[selectedBrand._id]
                            ? 'bg-gray-300 cursor-not-allowed'
                            : 'bg-gradient-to-r from-purple-600 to-purple-500 text-white hover:from-purple-700 hover:to-purple-600'
                        }`}
                      >
                        {submitting ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <FaPaperPlane />
                            Send Application
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InfluencerOpportunities;