// src/pages/Brand/FindInfluencers.jsx
import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
  FaUserFriends,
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
  FaLanguage,
  FaPaperPlane,
  FaCalendarAlt,
  FaSpinner,
  FaPlus,
  FaTrash,
  FaUpload,
  FaRegClock,
  FaFileAlt,
} from "react-icons/fa";
import { SiLinkedin } from "react-icons/si";
import { MdContentCopy } from "react-icons/md";
import axiosInstance from "../AuthenticationPages/axiosConfig";
import toast from "react-hot-toast";
import Sidebar from "../Sidebar";
import { useNavigate } from "react-router-dom";

const FindInfluencers = () => {
  const navigate = useNavigate();
  const [influencers, setInfluencers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedNiches, setSelectedNiches] = useState([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState([]);
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [ratingFilter, setRatingFilter] = useState(0);
  const [verificationFilter, setVerificationFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [nicheOptions, setNicheOptions] = useState([]);  // Add this line
const [locationOptions, setLocationOptions] = useState([]);  
  const [sortConfig, setSortConfig] = useState({
    key: "averageRating",
    direction: "desc",
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 12,
  });
  const [selectedInfluencer, setSelectedInfluencer] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCollaborationForm, setShowCollaborationForm] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [attachments, setAttachments] = useState([]);

  // Collaboration form state
  const [collabForm, setCollabForm] = useState({
    title: "",
    description: "",
    collaborationType: "sponsored_post",
    contentType: [],
    proposedStartDate: "",
    proposedEndDate: "",
    budget: "",
    currency: "INR",
    paymentTerms: "",
    requirements: [],
    deliverables: [],
    tags: [],
    priority: "medium",
  });

  // Temporary state for dynamic fields
  const [requirementInputs, setRequirementInputs] = useState([""]);
  const [deliverableInputs, setDeliverableInputs] = useState([
    { description: "", deadline: "" },
  ]);
  const [tagInput, setTagInput] = useState("");

  // Collaboration type options
  const collaborationTypeOptions = [
    { value: "sponsored_post", label: "Sponsored Post" },
    { value: "product_review", label: "Product Review" },
    { value: "brand_ambassador", label: "Brand Ambassador" },
    { value: "giveaway", label: "Giveaway" },
    { value: "event_attendance", label: "Event Attendance" },
    { value: "content_creation", label: "Content Creation" },
    { value: "affiliate_marketing", label: "Affiliate Marketing" },
    { value: "other", label: "Other" },
  ];

  // Content type options
  const contentTypeOptions = [
    {
      value: "instagram_post",
      label: "Instagram Post",
      icon: <FaInstagram className="text-pink-500" />,
    },
    {
      value: "instagram_story",
      label: "Instagram Story",
      icon: <FaInstagram className="text-pink-500" />,
    },
    {
      value: "instagram_reel",
      label: "Instagram Reel",
      icon: <FaInstagram className="text-pink-500" />,
    },
    {
      value: "youtube_video",
      label: "YouTube Video",
      icon: <FaYoutube className="text-red-500" />,
    },
    {
      value: "tiktok_video",
      label: "TikTok Video",
      icon: <FaTiktok className="text-black" />,
    },
    {
      value: "blog_post",
      label: "Blog Post",
      icon: <FaFileAlt className="text-blue-500" />,
    },
    {
      value: "facebook_post",
      label: "Facebook Post",
      icon: <FaGlobe className="text-blue-600" />,
    },
    {
      value: "twitter_post",
      label: "Twitter Post",
      icon: <FaTwitter className="text-blue-400" />,
    },
  ];

  // Priority options
  const priorityOptions = [
    { value: "low", label: "Low", color: "bg-gray-100 text-gray-700" },
    { value: "medium", label: "Medium", color: "bg-blue-100 text-blue-700" },
    { value: "high", label: "High", color: "bg-orange-100 text-orange-700" },
    { value: "urgent", label: "Urgent", color: "bg-red-100 text-red-700" },
  ];

  // Platform options
  const platformOptions = [
    {
      value: "instagram",
      label: "Instagram",
      icon: <FaInstagram className="text-pink-500" />,
    },
    {
      value: "youtube",
      label: "YouTube",
      icon: <FaYoutube className="text-red-500" />,
    },
    {
      value: "tiktok",
      label: "TikTok",
      icon: <FaTiktok className="text-black" />,
    },
    {
      value: "twitter",
      label: "Twitter",
      icon: <FaTwitter className="text-blue-400" />,
    },
    {
      value: "linkedin",
      label: "LinkedIn",
      icon: <SiLinkedin className="text-blue-600" />,
    },
  ];

  // Niche options (common niches)
  const commonNiches = [
    "Fashion",
    "Beauty",
    "Fitness",
    "Travel",
    "Food",
    "Lifestyle",
    "Technology",
    "Gaming",
    "Education",
    "Business",
    "Parenting",
    "Health",
    "Sports",
    "Entertainment",
    "Finance",
    "Photography",
    "Music",
    "Art",
    "DIY",
    "Comedy",
    "Motivation",
    "Pets",
    "Nature",
  ];

  useEffect(() => {
    fetchInfluencers();
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem("favoriteInfluencers");
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }
  }, []);

  useEffect(() => {
    // Extract unique niches and locations from influencers
    if (influencers.length > 0) {
      const niches = new Set();
      const locations = new Set();

      influencers.forEach((inf) => {
        if (inf.niche && Array.isArray(inf.niche)) {
          inf.niche.forEach((n) => niches.add(n));
        }
        if (inf.location) locations.add(inf.location);
      });

      setNicheOptions(Array.from(niches).sort());
      setLocationOptions(Array.from(locations).sort());
    }
  }, [influencers]);

  const fetchInfluencers = async (page = 1) => {
    try {
      setLoading(true);

      // Build query parameters
      const params = new URLSearchParams({
        page,
        limit: pagination.itemsPerPage,
        sortBy: sortConfig.key,
        sortOrder: sortConfig.direction,
        ...(searchTerm && { search: searchTerm }),
        ...(ratingFilter > 0 && { minRating: ratingFilter }),
        ...(verificationFilter !== "all" && {
          verificationLevel: verificationFilter,
        }),
      });

      // Add niche filters
      if (selectedNiches.length > 0) {
        selectedNiches.forEach((niche) => params.append("niche", niche));
      }

      // Add platform filters
      if (selectedPlatforms.length > 0) {
        selectedPlatforms.forEach((platform) =>
          params.append("platform", platform),
        );
      }

      // Add location filters
      if (selectedLocations.length > 0) {
        selectedLocations.forEach((location) =>
          params.append("location", location),
        );
      }

      // Add budget range if set
      if (priceRange.min > 0 || priceRange.max < 100000) {
        params.append("minBudget", priceRange.min);
        params.append("maxBudget", priceRange.max);
      }

      const response = await axiosInstance.get(
        `/auth/v1/brand/influencers?${params.toString()}`,
      );
      const responseData = response.data;

      setInfluencers(responseData.influencers || []);

      // Set pagination
      if (responseData.pagination) {
        setPagination(responseData.pagination);
      }
    } catch (error) {
      console.error("Error fetching influencers:", error);
      toast.error("Failed to load influencers");
    } finally {
      setLoading(false);
    }
  };

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm !== undefined) {
        fetchInfluencers(1);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [
    searchTerm,
    selectedNiches,
    selectedPlatforms,
    selectedLocations,
    priceRange,
    ratingFilter,
    verificationFilter,
  ]);

  // Handle sort
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
    fetchInfluencers(1);
  };

  // Get sort icon
  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <FaSort className="text-gray-400" />;
    if (sortConfig.direction === "asc")
      return <FaSortUp className="text-blue-500" />;
    return <FaSortDown className="text-blue-500" />;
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
        return <SiLinkedin className="text-blue-600" />;
      default:
        return <FaGlobe className="text-gray-500" />;
    }
  };

  // Render rating stars
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const stars = [];

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <FaStar key={`full-${i}`} className="text-yellow-400 text-sm" />,
      );
    }
    if (hasHalfStar) {
      stars.push(
        <FaStarHalfAlt key="half" className="text-yellow-400 text-sm" />,
      );
    }
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <FaStar key={`empty-${i}`} className="text-gray-300 text-sm" />,
      );
    }

    return (
      <div className="flex items-center gap-0.5">
        {stars}
        <span className="ml-2 text-xs text-gray-600">
          ({rating?.toFixed(1) || 0})
        </span>
      </div>
    );
  };

  // Format number (for follower counts)
  const formatNumber = (num) => {
    if (!num) return "N/A";
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + "M";
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + "K";
    }
    return num.toString();
  };

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return "N/A";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Toggle favorite
  const toggleFavorite = (influencer) => {
    let newFavorites;
    if (favorites.includes(influencer._id)) {
      newFavorites = favorites.filter((id) => id !== influencer._id);
      toast.success("Removed from favorites");
    } else {
      newFavorites = [...favorites, influencer._id];
      toast.success("Added to favorites");
    }
    setFavorites(newFavorites);
    localStorage.setItem("favoriteInfluencers", JSON.stringify(newFavorites));
  };

  // Handle page change
  const handlePageChange = (page) => {
    if (page >= 1 && page <= pagination.totalPages) {
      fetchInfluencers(page);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setSearchTerm("");
    setSelectedNiches([]);
    setSelectedPlatforms([]);
    setSelectedLocations([]);
    setPriceRange({ min: 0, max: 100000 });
    setRatingFilter(0);
    setVerificationFilter("all");
    fetchInfluencers(1);
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  // Collaboration form handlers
  const resetCollaborationForm = () => {
    setCollabForm({
      title: "",
      description: "",
      collaborationType: "sponsored_post",
      contentType: [],
      proposedStartDate: "",
      proposedEndDate: "",
      budget: "",
      currency: "INR",
      paymentTerms: "",
      requirements: [],
      deliverables: [],
      tags: [],
      priority: "medium",
    });
    setRequirementInputs([""]);
    setDeliverableInputs([{ description: "", deadline: "" }]);
    setTagInput("");
    setAttachments([]);
  };

  const handleCollabInputChange = (e) => {
    const { name, value } = e.target;
    setCollabForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleContentTypeChange = (value) => {
    setCollabForm((prev) => {
      const current = prev.contentType || [];
      if (current.includes(value)) {
        return { ...prev, contentType: current.filter((v) => v !== value) };
      } else {
        return { ...prev, contentType: [...current, value] };
      }
    });
  };

  const handleRequirementChange = (index, value) => {
    const newRequirements = [...requirementInputs];
    newRequirements[index] = value;
    setRequirementInputs(newRequirements);
  };

  const addRequirement = () => {
    setRequirementInputs([...requirementInputs, ""]);
  };

  const removeRequirement = (index) => {
    if (requirementInputs.length > 1) {
      const newRequirements = requirementInputs.filter((_, i) => i !== index);
      setRequirementInputs(newRequirements);
    }
  };

  const handleDeliverableChange = (index, field, value) => {
    const newDeliverables = [...deliverableInputs];
    newDeliverables[index] = { ...newDeliverables[index], [field]: value };
    setDeliverableInputs(newDeliverables);
  };

  const addDeliverable = () => {
    setDeliverableInputs([
      ...deliverableInputs,
      { description: "", deadline: "" },
    ]);
  };

  const removeDeliverable = (index) => {
    if (deliverableInputs.length > 1) {
      const newDeliverables = deliverableInputs.filter((_, i) => i !== index);
      setDeliverableInputs(newDeliverables);
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !collabForm.tags.includes(tagInput.trim())) {
      setCollabForm((prev) => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setCollabForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }));
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag();
    }
  };

  const handleAttachmentChange = (e) => {
    const files = Array.from(e.target.files);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const validateCollaborationForm = () => {
    const errors = [];

    if (!collabForm.title?.trim()) errors.push("Title is required");
    if (!collabForm.description?.trim()) errors.push("Description is required");
    if (!collabForm.collaborationType)
      errors.push("Collaboration type is required");
    if (collabForm.contentType.length === 0)
      errors.push("At least one content type is required");
    if (!collabForm.proposedStartDate) errors.push("Start date is required");
    if (!collabForm.proposedEndDate) errors.push("End date is required");
    if (!collabForm.budget || collabForm.budget <= 0)
      errors.push("Valid budget is required");

    // Validate dates
    if (collabForm.proposedStartDate && collabForm.proposedEndDate) {
      const start = new Date(collabForm.proposedStartDate);
      const end = new Date(collabForm.proposedEndDate);
      if (end <= start) {
        errors.push("End date must be after start date");
      }
    }

    // Get valid requirements
    const validRequirements = requirementInputs.filter((r) => r.trim());
    if (validRequirements.length === 0) {
      errors.push("At least one requirement is needed");
    }

    // Get valid deliverables
    const validDeliverables = deliverableInputs.filter(
      (d) => d.description.trim() && d.deadline,
    );
    if (validDeliverables.length === 0) {
      errors.push(
        "At least one deliverable with description and deadline is needed",
      );
    }

    return errors;
  };

  const handleSendCollaborationRequest = async () => {
    // Validate form
    const errors = validateCollaborationForm();
    if (errors.length > 0) {
      errors.forEach((error) => toast.error(error));
      return;
    }

    try {
      setSubmitting(true);

      // Prepare form data for multipart/form-data
      const formData = new FormData();

      // Add basic fields
      formData.append("title", collabForm.title);
      formData.append("description", collabForm.description);
      formData.append("collaborationType", collabForm.collaborationType);
      formData.append("contentType", JSON.stringify(collabForm.contentType));
      formData.append("proposedStartDate", collabForm.proposedStartDate);
      formData.append("proposedEndDate", collabForm.proposedEndDate);
      formData.append("targetUserId", selectedInfluencer._id);
      formData.append("budget", collabForm.budget);
      formData.append("currency", collabForm.currency);
      formData.append("paymentTerms", collabForm.paymentTerms || "");
      formData.append("priority", collabForm.priority);

      // Add requirements (filter out empty ones)
      const validRequirements = requirementInputs.filter((r) => r.trim());
      formData.append("requirements", JSON.stringify(validRequirements));

      // Add deliverables (filter out invalid ones)
      const validDeliverables = deliverableInputs.filter(
        (d) => d.description.trim() && d.deadline,
      );
      formData.append(
        "deliverables",
        JSON.stringify(
          validDeliverables.map((d) => ({
            description: d.description.trim(),
            deadline: d.deadline,
          })),
        ),
      );

      // Add tags
      if (collabForm.tags.length > 0) {
        formData.append("tags", JSON.stringify(collabForm.tags));
      }

      // Add attachments
      attachments.forEach((file) => {
        formData.append("attachments", file);
      });

      // Send request
      const response = await axiosInstance.post(
        "/collaboration/v1/request",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      if (response.data.success) {
        toast.success("Collaboration request sent successfully!");
        setShowCollaborationForm(false);
        resetCollaborationForm();
      }
    } catch (err) {
      console.error("Error sending collaboration request:", err);
      const errorMessage =
        err.response?.data?.message || "Failed to send collaboration request";
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && influencers.length === 0) {
    return (
      <div className="flex min-h-screen bg-gradient-to-b from-white to-gray-50">
        <Sidebar activeTab="find" setActiveTab={() => {}} userType="BRAND" />
        <div className="flex-1 p-6">
          <div className="max-w-7xl mx-auto animate-pulse space-y-6">
            <div className="h-12 bg-gray-200 rounded-lg w-1/3"></div>
            <div className="h-16 bg-gray-200 rounded-xl"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-96 bg-gray-200 rounded-2xl"></div>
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
      <Sidebar activeTab="find" setActiveTab={() => {}} userType="BRAND" />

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
                  Find Influencers
                </span>
              </h1>
              <p className="text-gray-600 mt-1">
                Discover and connect with the perfect influencers for your brand
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {/* View Toggle */}
            <div className="flex items-center bg-white rounded-lg border border-gray-200 p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition ${
                  viewMode === "grid"
                    ? "bg-blue-100 text-blue-600"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <FaThLarge />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition ${
                  viewMode === "list"
                    ? "bg-blue-100 text-blue-600"
                    : "text-gray-400 hover:text-gray-600"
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
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
              }`}
            >
              <FaSlidersH />
              Filters
              {(selectedNiches.length > 0 ||
                selectedPlatforms.length > 0 ||
                selectedLocations.length > 0 ||
                ratingFilter > 0) && (
                <span className="ml-1 px-2 py-0.5 bg-blue-500 text-white text-xs rounded-full">
                  {selectedNiches.length +
                    selectedPlatforms.length +
                    selectedLocations.length +
                    (ratingFilter > 0 ? 1 : 0)}
                </span>
              )}
            </button>

            {/* Refresh */}
            <button
              onClick={() => fetchInfluencers(pagination.currentPage)}
              className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition"
            >
              <FaSync className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 border border-gray-100">
          <div className="relative">
            <FaSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, username, bio, or niche..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-lg"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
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
                <FaFilter className="text-blue-500" />
                Filters
              </h2>
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Clear All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Niches Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Niches
                </label>
                <select
                  multiple
                  value={selectedNiches}
                  onChange={(e) => {
                    const values = Array.from(
                      e.target.selectedOptions,
                      (option) => option.value,
                    );
                    setSelectedNiches(values);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[120px]"
                >
                  {commonNiches.map((niche) => (
                    <option key={niche} value={niche}>
                      {niche}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Hold Ctrl/Cmd to select multiple
                </p>
              </div>

              {/* Platforms Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Platforms
                </label>
                <div className="space-y-2">
                  {platformOptions.map((platform) => (
                    <label
                      key={platform.value}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="checkbox"
                        value={platform.value}
                        checked={selectedPlatforms.includes(platform.value)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPlatforms([
                              ...selectedPlatforms,
                              platform.value,
                            ]);
                          } else {
                            setSelectedPlatforms(
                              selectedPlatforms.filter(
                                (p) => p !== platform.value,
                              ),
                            );
                          }
                        }}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="flex items-center gap-1 text-sm text-gray-700">
                        {platform.icon}
                        {platform.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Budget Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget Range (per collaboration)
                </label>
                <div className="space-y-3">
                  <input
                    type="range"
                    min="0"
                    max="100000"
                    step="5000"
                    value={priceRange.max}
                    onChange={(e) =>
                      setPriceRange({
                        ...priceRange,
                        max: parseInt(e.target.value),
                      })
                    }
                    className="w-full accent-blue-500"
                  />
                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="Min"
                      value={priceRange.min}
                      onChange={(e) =>
                        setPriceRange({
                          ...priceRange,
                          min: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="number"
                      placeholder="Max"
                      value={priceRange.max}
                      onChange={(e) =>
                        setPriceRange({
                          ...priceRange,
                          max: parseInt(e.target.value) || 100000,
                        })
                      }
                      className="w-1/2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <p className="text-xs text-gray-500">
                    Up to {formatCurrency(priceRange.max)}
                  </p>
                </div>
              </div>

              {/* Rating & Verification */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Rating
                </label>
                <select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
                >
                  <option value="0">Any Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="4.5">4.5+ Stars</option>
                  <option value="5">5 Stars Only</option>
                </select>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Verification Level
                </label>
                <select
                  value={verificationFilter}
                  onChange={(e) => setVerificationFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Levels</option>
                  <option value="Basic">Basic</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Header */}
        <div className="flex justify-between items-center mb-6">
          <p className="text-gray-600">
            Found{" "}
            <span className="font-bold text-blue-600">
              {pagination.totalItems}
            </span>{" "}
            influencers
            {selectedNiches.length > 0 && ` in ${selectedNiches.length} niches`}
          </p>
          <div className="flex items-center gap-4">
            <select
              value={`${sortConfig.key}-${sortConfig.direction}`}
              onChange={(e) => {
                const [key, direction] = e.target.value.split("-");
                handleSort(key);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="averageRating-desc">Top Rated</option>
              <option value="averageRating-asc">Lowest Rated</option>
              <option value="totalRatings-desc">Most Reviews</option>
              <option value="totalRatings-asc">Least Reviews</option>
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="name-asc">Name A-Z</option>
              <option value="name-desc">Name Z-A</option>
            </select>
          </div>
        </div>

        {/* Influencers Grid/List */}
        {influencers.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-gray-100">
            <FaUserFriends className="text-6xl text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No influencers found
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm ||
              selectedNiches.length > 0 ||
              selectedPlatforms.length > 0
                ? "Try adjusting your filters or search term"
                : "No influencers are currently available"}
            </p>
            {(searchTerm ||
              selectedNiches.length > 0 ||
              selectedPlatforms.length > 0) && (
              <button
                onClick={clearFilters}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : viewMode === "grid" ? (
          /* Grid View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {influencers.map((influencer) => (
              <motion.div
                key={influencer._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all cursor-pointer group"
                onClick={() => {
                  setSelectedInfluencer(influencer);
                  setShowModal(true);
                  setShowCollaborationForm(false);
                  resetCollaborationForm();
                }}
              >
                {/* Header Image/Avatar */}
                <div className="relative h-32 bg-gradient-to-r from-blue-500 to-blue-600">
                  <div className="absolute -bottom-12 left-4">
                    <div className="relative">
                      {influencer.image &&
                      influencer.image !== "default-profile.png" ? (
                        <img
                          src={influencer.image}
                          alt={influencer.name}
                          className="w-24 h-24 rounded-xl border-4 border-white object-cover shadow-lg"
                        />
                      ) : (
                        <div className="w-24 h-24 rounded-xl border-4 border-white bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center shadow-lg">
                          <FaUserFriends className="text-blue-600 text-3xl" />
                        </div>
                      )}
                      {influencer.isVerified && (
                        <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1">
                          <FaCheckCircle className="text-white text-xs" />
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(influencer);
                    }}
                    className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full hover:bg-white transition shadow-lg"
                  >
                    <FaHeart
                      className={`text-lg ${
                        favorites.includes(influencer._id)
                          ? "text-red-500"
                          : "text-gray-400"
                      }`}
                    />
                  </button>
                </div>

                {/* Content */}
                <div className="pt-14 p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">
                        {influencer.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        @{influencer.username}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {getPlatformIcon(influencer.platform)}
                    </div>
                  </div>

                  {/* Rating */}
                  <div className="mb-3">
                    {renderStars(influencer.averageRating || 0)}
                  </div>

                  {/* Bio */}
                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                    {influencer.bio || "No bio provided"}
                  </p>

                  {/* Niches */}
                  <div className="flex flex-wrap gap-1 mb-3">
                    {influencer.niche?.slice(0, 3).map((n, i) => (
                      <span
                        key={i}
                        className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                      >
                        {n}
                      </span>
                    ))}
                    {influencer.niche?.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs">
                        +{influencer.niche.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Location */}
                  {influencer.location && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 mb-3">
                      <FaMapMarkerAlt className="text-gray-400" />
                      {influencer.location}
                    </div>
                  )}

                  {/* Stats */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <FaUsers className="text-gray-400" />
                      <span>{influencer.totalRatings || 0} reviews</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-blue-600">
                      <FaDollarSign />
                      <span>
                        {formatCurrency(
                          influencer.collaborationPreferences?.minBudget,
                        )}
                      </span>
                    </div>
                  </div>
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
                      Influencer
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Platform & Niche
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Min Budget
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {influencers.map((influencer) => (
                    <motion.tr
                      key={influencer._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-gray-50 transition cursor-pointer"
                      onClick={() => {
                        setSelectedInfluencer(influencer);
                        setShowModal(true);
                        setShowCollaborationForm(false);
                        resetCollaborationForm();
                      }}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative">
                            {influencer.image &&
                            influencer.image !== "default-profile.png" ? (
                              <img
                                src={influencer.image}
                                alt={influencer.name}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-100 to-blue-50 flex items-center justify-center">
                                <FaUserFriends className="text-blue-600 text-xl" />
                              </div>
                            )}
                            {influencer.isVerified && (
                              <div className="absolute -top-1 -right-1 bg-blue-600 rounded-full p-0.5">
                                <FaCheckCircle className="text-white text-xs" />
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {influencer.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              @{influencer.username}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getPlatformIcon(influencer.platform)}
                            <span className="text-sm">
                              {influencer.platform}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {influencer.niche?.slice(0, 2).map((n, i) => (
                              <span
                                key={i}
                                className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs"
                              >
                                {n}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <FaStar
                                key={i}
                                className={`text-sm ${
                                  i < Math.floor(influencer.averageRating || 0)
                                    ? "text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-sm text-gray-600">
                            ({influencer.totalRatings || 0})
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <FaMapMarkerAlt className="text-gray-400" />
                          {influencer.location || "N/A"}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-blue-600">
                          {formatCurrency(
                            influencer.collaborationPreferences?.minBudget,
                          )}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div
                          className="flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => toggleFavorite(influencer)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition"
                          >
                            <FaHeart
                              className={`${
                                favorites.includes(influencer._id)
                                  ? "text-red-500"
                                  : "text-gray-400"
                              }`}
                            />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedInfluencer(influencer);
                              setShowModal(true);
                              setShowCollaborationForm(false);
                              resetCollaborationForm();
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
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {[...Array(pagination.totalPages)].map((_, i) => {
              const pageNum = i + 1;
              // Show limited page numbers
              if (
                pageNum === 1 ||
                pageNum === pagination.totalPages ||
                (pageNum >= pagination.currentPage - 2 &&
                  pageNum <= pagination.currentPage + 2)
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
              } else if (
                pageNum === pagination.currentPage - 3 ||
                pageNum === pagination.currentPage + 3
              ) {
                return (
                  <span key={i} className="px-2">
                    ...
                  </span>
                );
              }
              return null;
            })}
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}

        {/* Influencer Detail Modal with Collaboration Form */}
        {showModal && selectedInfluencer && (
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
                      {selectedInfluencer.image &&
                      selectedInfluencer.image !== "default-profile.png" ? (
                        <img
                          src={selectedInfluencer.image}
                          alt={selectedInfluencer.name}
                          className="w-20 h-20 rounded-xl object-cover border-4 border-white shadow-lg"
                        />
                      ) : (
                        <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-100 to-blue-50 border-4 border-white shadow-lg flex items-center justify-center">
                          <FaUserFriends className="text-blue-600 text-3xl" />
                        </div>
                      )}
                      {selectedInfluencer.isVerified && (
                        <div className="absolute -top-2 -right-2 bg-blue-600 rounded-full p-1.5">
                          <FaCheckCircle className="text-white text-sm" />
                        </div>
                      )}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {selectedInfluencer.name}
                      </h2>
                      <p className="text-gray-600">
                        @{selectedInfluencer.username}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            selectedInfluencer.verificationLevel === "Advanced"
                              ? "bg-purple-100 text-purple-700"
                              : selectedInfluencer.verificationLevel ===
                                  "Intermediate"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {selectedInfluencer.verificationLevel || "Basic"}
                        </span>
                        <span className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                          {getPlatformIcon(selectedInfluencer.platform)}
                          {selectedInfluencer.platform}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      setSelectedInfluencer(null);
                      setShowCollaborationForm(false);
                      resetCollaborationForm();
                    }}
                    className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-lg transition"
                  >
                    <FaTimes className="text-xl" />
                  </button>
                </div>

                {/* Toggle Buttons */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setShowCollaborationForm(false)}
                    className={`flex-1 py-3 rounded-xl font-medium transition ${
                      !showCollaborationForm
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    View Profile
                  </button>
                  <button
                    onClick={() => setShowCollaborationForm(true)}
                    className={`flex-1 py-3 rounded-xl font-medium transition ${
                      showCollaborationForm
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    Send Collaboration Request
                  </button>
                </div>

                {!showCollaborationForm ? (
                  /* Profile View */
                  <>
                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {selectedInfluencer.totalRatings || 0}
                        </p>
                        <p className="text-xs text-gray-600">Total Reviews</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <div className="flex justify-center items-center gap-1">
                          <p className="text-2xl font-bold text-gray-900">
                            {selectedInfluencer.averageRating?.toFixed(1) || 0}
                          </p>
                          <FaStar className="text-yellow-400 text-sm" />
                        </div>
                        <p className="text-xs text-gray-600">Average Rating</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {formatCurrency(
                            selectedInfluencer.collaborationPreferences
                              ?.minBudget,
                          )}
                        </p>
                        <p className="text-xs text-gray-600">Min Budget</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg text-center">
                        <p className="text-2xl font-bold text-gray-900">
                          {selectedInfluencer.languages?.length || 0}
                        </p>
                        <p className="text-xs text-gray-600">Languages</p>
                      </div>
                    </div>

                    {/* Bio */}
                    <div className="mb-6">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                        Bio
                      </h3>
                      <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                        {selectedInfluencer.bio || "No bio provided"}
                      </p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      {/* Niches */}
                      <div>
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                          Niches
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {selectedInfluencer.niche?.map((n, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                            >
                              <FaTag className="inline mr-1 text-xs" />
                              {n}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Languages */}
                      {selectedInfluencer.languages?.length > 0 && (
                        <div>
                          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                            Languages
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {selectedInfluencer.languages.map((lang, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium"
                              >
                                <FaLanguage className="inline mr-1 text-xs" />
                                {lang}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Location */}
                    {selectedInfluencer.location && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                          Location
                        </h3>
                        <div className="flex items-center gap-2 text-gray-700">
                          <FaMapMarkerAlt className="text-gray-400" />
                          {selectedInfluencer.location}
                        </div>
                      </div>
                    )}

                    {/* Social Links */}
                    {selectedInfluencer.socialLinks &&
                      Object.keys(selectedInfluencer.socialLinks).length >
                        0 && (
                        <div className="mb-6">
                          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                            Social Links
                          </h3>
                          <div className="flex flex-wrap gap-3">
                            {Object.entries(selectedInfluencer.socialLinks).map(
                              ([platform, url]) =>
                                url && (
                                  <a
                                    key={platform}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
                                  >
                                    {getPlatformIcon(platform)}
                                    <span className="text-sm capitalize">
                                      {platform}
                                    </span>
                                  </a>
                                ),
                            )}
                          </div>
                        </div>
                      )}

                    {/* Portfolio/Sample Content */}
                    {selectedInfluencer.portfolio?.sampleContent?.length >
                      0 && (
                      <div className="mb-6">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                          Sample Content
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {selectedInfluencer.portfolio.sampleContent
                            .slice(0, 3)
                            .map((item, i) => (
                              <a
                                key={i}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="relative group"
                              >
                                {item.thumbnail ? (
                                  <img
                                    src={item.thumbnail}
                                    alt={item.title}
                                    className="w-full h-24 object-cover rounded-lg"
                                  />
                                ) : (
                                  <div className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center">
                                    <FaEye className="text-gray-400" />
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                  <p className="text-white text-xs text-center px-2">
                                    {item.title}
                                  </p>
                                </div>
                              </a>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200">
                      <button
                        onClick={() => setShowCollaborationForm(true)}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition shadow-md"
                      >
                        <FaPaperPlane />
                        Send Collaboration Request
                      </button>
                      <button
                        onClick={() => {
                          copyToClipboard(selectedInfluencer.email);
                        }}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                      >
                        <FaEnvelope />
                        Copy Email
                      </button>
                      <button
                        onClick={() => toggleFavorite(selectedInfluencer)}
                        className="flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                      >
                        <FaHeart
                          className={
                            favorites.includes(selectedInfluencer._id)
                              ? "text-red-500"
                              : ""
                          }
                        />
                        {favorites.includes(selectedInfluencer._id)
                          ? "Saved"
                          : "Save"}
                      </button>
                    </div>
                  </>
                ) : (
                  /* Collaboration Form */
                  <div className="space-y-6">
                    <h3 className="text-xl font-bold text-gray-900">
                      Send Collaboration Request
                    </h3>

                    {/* Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Campaign Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={collabForm.title}
                        onChange={handleCollabInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="e.g., Summer Collection Launch Campaign"
                      />
                    </div>

                    {/* Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Campaign Description{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        name="description"
                        value={collabForm.description}
                        onChange={handleCollabInputChange}
                        rows="3"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="Describe your campaign goals and expectations..."
                      />
                    </div>

                    {/* Collaboration Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Collaboration Type{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="collaborationType"
                        value={collabForm.collaborationType}
                        onChange={handleCollabInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                      >
                        {collaborationTypeOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Content Type */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Content Type <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {contentTypeOptions.map((option) => (
                          <label
                            key={option.value}
                            className={`flex items-center gap-2 p-3 border rounded-xl cursor-pointer transition ${
                              collabForm.contentType.includes(option.value)
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200 hover:border-blue-200"
                            }`}
                          >
                            <input
                              type="checkbox"
                              value={option.value}
                              checked={collabForm.contentType.includes(
                                option.value,
                              )}
                              onChange={() =>
                                handleContentTypeChange(option.value)
                              }
                              className="hidden"
                            />
                            <span className="text-lg">{option.icon}</span>
                            <span className="text-sm text-gray-700">
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Start Date <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="date"
                            name="proposedStartDate"
                            value={collabForm.proposedStartDate}
                            onChange={handleCollabInputChange}
                            min={new Date().toISOString().split("T")[0]}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          End Date <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="date"
                            name="proposedEndDate"
                            value={collabForm.proposedEndDate}
                            onChange={handleCollabInputChange}
                            min={
                              collabForm.proposedStartDate ||
                              new Date().toISOString().split("T")[0]
                            }
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Budget */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Budget <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            name="budget"
                            value={collabForm.budget}
                            onChange={handleCollabInputChange}
                            min="0"
                            step="100"
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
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
                          value={collabForm.currency}
                          onChange={handleCollabInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        >
                          <option value="INR">INR (₹)</option>
                          <option value="USD">USD ($)</option>
                          <option value="EUR">EUR (€)</option>
                          <option value="GBP">GBP (£)</option>
                        </select>
                      </div>
                    </div>

                    {/* Payment Terms */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Payment Terms
                      </label>
                      <input
                        type="text"
                        name="paymentTerms"
                        value={collabForm.paymentTerms}
                        onChange={handleCollabInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                        placeholder="e.g., 50% advance, 50% after completion"
                      />
                    </div>

                    {/* Priority */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Priority
                      </label>
                      <div className="flex gap-3">
                        {priorityOptions.map((option) => (
                          <label
                            key={option.value}
                            className={`flex-1 p-3 border rounded-xl cursor-pointer text-center transition ${
                              collabForm.priority === option.value
                                ? "border-blue-500 bg-blue-50"
                                : "border-gray-200 hover:border-blue-200"
                            }`}
                          >
                            <input
                              type="radio"
                              name="priority"
                              value={option.value}
                              checked={collabForm.priority === option.value}
                              onChange={handleCollabInputChange}
                              className="hidden"
                            />
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${option.color}`}
                            >
                              {option.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Requirements */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-gray-700">
                          Requirements <span className="text-red-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={addRequirement}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                        >
                          <FaPlus size={12} /> Add
                        </button>
                      </div>
                      <div className="space-y-2">
                        {requirementInputs.map((req, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={req}
                              onChange={(e) =>
                                handleRequirementChange(index, e.target.value)
                              }
                              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              placeholder={`Requirement ${index + 1}`}
                            />
                            {requirementInputs.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeRequirement(index)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <FaTrash size={16} />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Deliverables */}
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <label className="text-sm font-medium text-gray-700">
                          Deliverables <span className="text-red-500">*</span>
                        </label>
                        <button
                          type="button"
                          onClick={addDeliverable}
                          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700"
                        >
                          <FaPlus size={12} /> Add
                        </button>
                      </div>
                      <div className="space-y-3">
                        {deliverableInputs.map((deliverable, index) => (
                          <div
                            key={index}
                            className="p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-sm font-medium text-gray-700">
                                Deliverable {index + 1}
                              </span>
                              {deliverableInputs.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeDeliverable(index)}
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <FaTrash size={14} />
                                </button>
                              )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={deliverable.description}
                                onChange={(e) =>
                                  handleDeliverableChange(
                                    index,
                                    "description",
                                    e.target.value,
                                  )
                                }
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                placeholder="Description"
                              />
                              <input
                                type="date"
                                value={deliverable.deadline}
                                onChange={(e) =>
                                  handleDeliverableChange(
                                    index,
                                    "deadline",
                                    e.target.value,
                                  )
                                }
                                min={collabForm.proposedStartDate}
                                max={collabForm.proposedEndDate}
                                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tags */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Tags
                      </label>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {collabForm.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                          >
                            #{tag}
                            <button
                              onClick={() => handleRemoveTag(tag)}
                              className="hover:text-blue-900"
                            >
                              <FaTimes size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tagInput}
                          onChange={(e) => setTagInput(e.target.value)}
                          onKeyDown={handleTagKeyDown}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                          placeholder="Enter tags (press Enter or comma to add)"
                        />
                        <button
                          type="button"
                          onClick={handleAddTag}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Attachments */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Attachments
                      </label>
                      <div className="space-y-3">
                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-500 transition bg-gray-50">
                          <div className="flex flex-col items-center justify-center">
                            <FaUpload className="text-2xl text-gray-400 mb-2" />
                            <p className="text-sm text-gray-500">
                              Click to upload files
                            </p>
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
                              <div
                                key={index}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                              >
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
                          setShowCollaborationForm(false);
                          resetCollaborationForm();
                        }}
                        className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSendCollaborationRequest}
                        disabled={submitting}
                        className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl hover:from-blue-700 hover:to-blue-600 transition disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <FaSpinner className="animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <FaPaperPlane />
                            Send Request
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

export default FindInfluencers;
