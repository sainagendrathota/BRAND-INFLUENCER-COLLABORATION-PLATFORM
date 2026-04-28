// src/components/RegisterPage.jsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaUser,
    FaEnvelope,
    FaLock,
    FaMapMarkerAlt,
    FaPhone,
    FaCamera,
    FaUpload,
    FaCheck,
    FaEye,
    FaEyeSlash,
    FaArrowLeft,
    FaChartLine,
    FaNetworkWired,
    FaShieldAlt,
    FaBolt,
    FaTimes,
    FaBuilding,
    FaGlobe,
    FaInstagram,
    FaYoutube,
    FaTiktok,
    FaTwitter,
    FaBriefcase,
    FaDollarSign,
    FaUsers,
    FaHashtag,
    FaVideo,
    FaImage
} from 'react-icons/fa';
import { HiSparkles } from 'react-icons/hi';
import { useNavigate } from 'react-router-dom';
import axiosInstance from './axiosConfig';

const RegisterPage = () => {
    const navigate = useNavigate();

    // Role selection state
    const [selectedRole, setSelectedRole] = useState(null); // 'brand' or 'influencer'

    // Form state - Brand Registration
    const [brandFormData, setBrandFormData] = useState({
        brandName: '',
        contactPerson: '',
        email: '',
        password: '',
        confirmPassword: '',
        contactPosition: '',
        mobileNumber: '',
        businessType: '',
        industry: [],
        companySize: '',
        website: '',
        description: '',
        logo: null,
        acceptTerms: false,
        newsletter: true,
        role: 'brand'
    });

    // Form state - Influencer Registration
    const [influencerFormData, setInfluencerFormData] = useState({
        username: '',
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        mobileNumber: '',
        platform: '',
        niche: [],
        bio: '',
        location: '',
        image: null,
        acceptTerms: false,
        newsletter: true,
        role: 'influencer'
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [formErrors, setFormErrors] = useState({});
    const [step, setStep] = useState(1);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [showSuccess, setShowSuccess] = useState(false);
    const [registrationMessage, setRegistrationMessage] = useState('');

    // Industry options for brands
    const industryOptions = [
        'Technology',
        'Fashion',
        'Beauty',
        'Health & Wellness',
        'Fitness',
        'Food & Beverage',
        'Travel',
        'Automotive',
        'Finance',
        'Education',
        'Entertainment',
        'Gaming',
        'Sports',
        'Real Estate',
        'E-commerce',
        'Other'
    ];

    // Niche options for influencers
    const nicheOptions = [
        'Fashion',
        'Beauty',
        'Travel',
        'Fitness',
        'Food',
        'Technology',
        'Gaming',
        'Lifestyle',
        'Parenting',
        'Education',
        'Business',
        'Sports',
        'Music',
        'Art',
        'Photography',
        'Comedy',
        'Health',
        'Finance'
    ];

    // Platform options for influencers
    const platformOptions = [
        'Instagram',
        'YouTube',
        'TikTok',
        'Twitter',
        'Facebook',
        'LinkedIn',
        'Pinterest',
        'Snapchat',
        'Twitch',
        'Blog/Website'
    ];

    // Business types for brands
    const businessTypeOptions = [
        'Sole Proprietorship',
        'Partnership',
        'LLC',
        'Corporation',
        'Non-Profit',
        'Startup',
        'Agency',
        'Other'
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

    const benefits = [
        { icon: <FaChartLine />, title: 'Smart Analytics', desc: 'Track your campaign performance' },
        { icon: <FaNetworkWired />, title: 'Expert Network', desc: 'Connect with top creators' },
        { icon: <FaBolt />, title: 'Fast Matching', desc: 'Find perfect partnerships 3x faster' }
    ];

    // Steps for brand registration
    const brandSteps = [
        { id: 1, title: 'Brand Info', icon: <FaBuilding /> },
        { id: 2, title: 'Business Details', icon: <FaBriefcase /> },
        { id: 3, title: 'Security', icon: <FaShieldAlt /> },
        { id: 4, title: 'Profile', icon: <FaCamera /> }
    ];

    // Steps for influencer registration
    const influencerSteps = [
        { id: 1, title: 'Personal Info', icon: <FaUser /> },
        { id: 2, title: 'Content Details', icon: <FaVideo /> },
        { id: 3, title: 'Security', icon: <FaShieldAlt /> },
        { id: 4, title: 'Profile', icon: <FaCamera /> }
    ];

    // Get current steps based on role
    const getCurrentSteps = () => {
        if (selectedRole === 'brand') return brandSteps;
        if (selectedRole === 'influencer') return influencerSteps;
        return [];
    };

    // Get current form data based on role
    const getCurrentFormData = () => {
        if (selectedRole === 'brand') return brandFormData;
        if (selectedRole === 'influencer') return influencerFormData;
        return {};
    };

    // Password requirements
    const passwordRequirements = [
        { key: 'length', label: '8+ characters', check: (pwd) => pwd.length >= 8 },
        { key: 'uppercase', label: 'Uppercase letter', check: (pwd) => /[A-Z]/.test(pwd) },
        { key: 'lowercase', label: 'Lowercase letter', check: (pwd) => /[a-z]/.test(pwd) },
        { key: 'number', label: 'Number', check: (pwd) => /[0-9]/.test(pwd) },
        { key: 'special', label: 'Special character', check: (pwd) => /[!@#$%^&*(),.?":{}|<>]/.test(pwd) }
    ];

    const calculatePasswordStrength = (password) => {
        let strength = 0;
        const length = password.length;

        if (length >= 8) strength += 20;
        if (length >= 12) strength += 10;
        if (/[A-Z]/.test(password)) strength += 15;
        if (/[a-z]/.test(password)) strength += 15;
        if (/[0-9]/.test(password)) strength += 15;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 25;

        const uniqueChars = new Set(password).size;
        if (uniqueChars / length > 0.7) strength += 10;

        return Math.min(strength, 100);
    };

    useEffect(() => {
        const currentFormData = getCurrentFormData();
        const strength = calculatePasswordStrength(currentFormData.password || '');
        setPasswordStrength(strength);
    }, [getCurrentFormData().password]);

    const handleInputChange = (e) => {
        const { name, value, type, checked, files } = e.target;

        if (selectedRole === 'brand') {
            setBrandFormData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked :
                    type === 'file' ? files[0] : value
            }));
        } else if (selectedRole === 'influencer') {
            setInfluencerFormData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked :
                    type === 'file' ? files[0] : value
            }));
        }

        if (formErrors[name]) {
            setFormErrors(prev => ({ ...prev, [name]: '' }));
        }

        if (name === 'image' || name === 'logo') {
            if (files[0]) {
                const reader = new FileReader();
                reader.onloadstart = () => setUploadProgress(10);
                reader.onprogress = (e) => {
                    if (e.lengthComputable) {
                        setUploadProgress((e.loaded / e.total) * 100);
                    }
                };
                reader.onloadend = () => {
                    setImagePreview(reader.result);
                    setUploadProgress(100);
                    setTimeout(() => setUploadProgress(0), 1000);
                };
                reader.readAsDataURL(files[0]);
            }
        }
    };

    const handleMultiSelect = (e, fieldName, options) => {
        const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
        
        if (selectedRole === 'brand') {
            setBrandFormData(prev => ({
                ...prev,
                [fieldName]: selectedOptions
            }));
        } else if (selectedRole === 'influencer') {
            setInfluencerFormData(prev => ({
                ...prev,
                [fieldName]: selectedOptions
            }));
        }
    };

    const validateBrandStep = (stepNumber) => {
        const errors = {};

        if (stepNumber === 1) {
            if (!brandFormData.brandName.trim()) errors.brandName = 'Brand name is required';
            if (!brandFormData.contactPerson.trim()) errors.contactPerson = 'Contact person name is required';
            if (!brandFormData.email.trim()) errors.email = 'Email is required';
            else if (!/\S+@\S+\.\S+/.test(brandFormData.email)) errors.email = 'Email is invalid';
            if (!brandFormData.mobileNumber.trim()) errors.mobileNumber = 'Mobile number is required';
            else if (!/^\d{10}$/.test(brandFormData.mobileNumber)) errors.mobileNumber = 'Mobile number must be 10 digits';
        }

        if (stepNumber === 2) {
            if (!brandFormData.businessType) errors.businessType = 'Business type is required';
            if (brandFormData.industry.length === 0) errors.industry = 'At least one industry is required';
            if (!brandFormData.companySize) errors.companySize = 'Company size is required';
            if (!brandFormData.description.trim()) errors.description = 'Description is required';
        }

        if (stepNumber === 3) {
            if (!brandFormData.password) errors.password = 'Password is required';
            else if (brandFormData.password.length < 8) errors.password = 'Password must be at least 8 characters';
            else if (passwordStrength < 60) errors.password = 'Password is too weak';

            if (brandFormData.password !== brandFormData.confirmPassword) {
                errors.confirmPassword = 'Passwords do not match';
            }
        }

        if (stepNumber === 4) {
            if (!brandFormData.acceptTerms) errors.acceptTerms = 'You must accept the terms and conditions';
        }

        return errors;
    };

    const validateInfluencerStep = (stepNumber) => {
        const errors = {};

        if (stepNumber === 1) {
            if (!influencerFormData.username.trim()) errors.username = 'Username is required';
            if (!influencerFormData.name.trim()) errors.name = 'Full name is required';
            if (!influencerFormData.email.trim()) errors.email = 'Email is required';
            else if (!/\S+@\S+\.\S+/.test(influencerFormData.email)) errors.email = 'Email is invalid';
            if (!influencerFormData.mobileNumber.trim()) errors.mobileNumber = 'Mobile number is required';
            else if (!/^\d{10}$/.test(influencerFormData.mobileNumber)) errors.mobileNumber = 'Mobile number must be 10 digits';
        }

        if (stepNumber === 2) {
            if (!influencerFormData.platform) errors.platform = 'Platform is required';
            if (influencerFormData.niche.length === 0) errors.niche = 'At least one niche is required';
            if (!influencerFormData.location.trim()) errors.location = 'Location is required';
        }

        if (stepNumber === 3) {
            if (!influencerFormData.password) errors.password = 'Password is required';
            else if (influencerFormData.password.length < 8) errors.password = 'Password must be at least 8 characters';
            else if (passwordStrength < 60) errors.password = 'Password is too weak';

            if (influencerFormData.password !== influencerFormData.confirmPassword) {
                errors.confirmPassword = 'Passwords do not match';
            }
        }

        if (stepNumber === 4) {
            if (!influencerFormData.bio.trim()) errors.bio = 'Bio is required';
            if (!influencerFormData.acceptTerms) errors.acceptTerms = 'You must accept the terms and conditions';
        }

        return errors;
    };

    const validateStep = (stepNumber) => {
        if (selectedRole === 'brand') {
            return validateBrandStep(stepNumber);
        } else if (selectedRole === 'influencer') {
            return validateInfluencerStep(stepNumber);
        }
        return {};
    };

    const handleNextStep = () => {
        const errors = validateStep(step);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }
        setStep(prev => Math.min(prev + 1, getCurrentSteps().length));
        setFormErrors({});
    };

    const handlePrevStep = () => {
        setStep(prev => Math.max(prev - 1, 1));
        setFormErrors({});
    };

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        setStep(1);
        setFormErrors({});
        setImagePreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const errors = validateStep(getCurrentSteps().length);
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        setIsSubmitting(true);
        setRegistrationMessage('');

        try {
            const submitData = new FormData();
            let endpoint = '';

            if (selectedRole === 'brand') {
                endpoint = '/auth/v1/brand/register';
                
                // Add all brand form data
                Object.keys(brandFormData).forEach(key => {
                    if (key === 'logo') {
                        if (brandFormData[key]) {
                            submitData.append(key, brandFormData[key]);
                        }
                    } else if (key === 'industry') {
                        // Send as JSON string for parsing on backend
                        submitData.append(key, JSON.stringify(brandFormData[key]));
                    } else if (key !== 'confirmPassword') {
                        submitData.append(key, brandFormData[key]);
                    }
                });

            } else if (selectedRole === 'influencer') {
                endpoint = '/auth/v1/influencer/register';
                
                // Add all influencer form data
                Object.keys(influencerFormData).forEach(key => {
                    if (key === 'image') {
                        if (influencerFormData[key]) {
                            submitData.append(key, influencerFormData[key]);
                        }
                    } else if (key === 'niche') {
                        // Send as JSON string for parsing on backend
                        submitData.append(key, JSON.stringify(influencerFormData[key]));
                    } else if (key !== 'confirmPassword') {
                        submitData.append(key, influencerFormData[key]);
                    }
                });
            }

            // Debug: Log FormData entries
            for (let pair of submitData.entries()) {
                console.log(pair[0] + ': ' + pair[1]);
            }

            const response = await axiosInstance.post(
                endpoint,
                submitData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            console.log('Registration success:', response.data);
            
            setRegistrationMessage(response.data.msg || 'Registration successful! Awaiting admin approval.');
            setShowSuccess(true);

            // Auto redirect after success
            setTimeout(() => {
                navigate('/login');
            }, 4000);

        } catch (error) {
            console.error('Registration error:', error.response?.data || error.message);

            setRegistrationMessage(
                error.response?.data?.message ||
                error.response?.data?.msg ||
                'Registration failed. Please try again.'
            );

            setTimeout(() => {
                setRegistrationMessage('');
            }, 3000);

        } finally {
            setIsSubmitting(false);
        }
    };

    const getStrengthInfo = () => {
        if (passwordStrength >= 80) return { color: 'bg-green-500', label: 'Strong', textColor: 'text-green-600' };
        if (passwordStrength >= 60) return { color: 'bg-yellow-500', label: 'Good', textColor: 'text-yellow-600' };
        if (passwordStrength >= 40) return { color: 'bg-orange-500', label: 'Fair', textColor: 'text-orange-600' };
        return { color: 'bg-red-500', label: 'Weak', textColor: 'text-red-600' };
    };

    const strengthInfo = getStrengthInfo();
    const currentSteps = getCurrentSteps();
    const currentFormData = getCurrentFormData();

    // Role Selection Screen
    if (!selectedRole) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-4xl"
                >
                    {/* Back Button */}
                    <motion.button
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        onClick={() => navigate(-1)}
                        className="absolute top-6 left-6 flex items-center gap-2 px-4 py-3 bg-white/80 backdrop-blur-lg rounded-xl text-orange-600 hover:bg-white transition-all z-50 border border-gray-200 shadow-lg"
                    >
                        <FaArrowLeft />
                        <span className="font-medium">Back</span>
                    </motion.button>

                    <div className="text-center mb-12">
                        <motion.h1 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="text-4xl font-black text-gray-800 mb-4"
                        >
                            Join as a <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-yellow-600">Brand or Influencer</span>
                        </motion.h1>
                        <motion.p 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-gray-600 text-lg"
                        >
                            Choose your account type to get started
                        </motion.p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Brand Option */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 }}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white rounded-3xl shadow-xl p-8 cursor-pointer border-2 border-transparent hover:border-orange-500 transition-all"
                            onClick={() => handleRoleSelect('brand')}
                        >
                            <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                                <FaBuilding className="text-white text-3xl" />
                            </div>
                            <h2 className="text-2xl font-black text-center mb-4">Brand</h2>
                            <ul className="space-y-3 text-gray-600 mb-6">
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Create and manage campaigns
                                </li>
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Find perfect influencers
                                </li>
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Track ROI and analytics
                                </li>
                            </ul>
                            <button className="w-full py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all">
                                Register as Brand
                            </button>
                        </motion.div>

                        {/* Influencer Option */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4 }}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white rounded-3xl shadow-xl p-8 cursor-pointer border-2 border-transparent hover:border-orange-500 transition-all"
                            onClick={() => handleRoleSelect('influencer')}
                        >
                            <div className="w-20 h-20 bg-gradient-to-br from-pink-500 to-orange-500 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                                <FaUser className="text-white text-3xl" />
                            </div>
                            <h2 className="text-2xl font-black text-center mb-4">Influencer</h2>
                            <ul className="space-y-3 text-gray-600 mb-6">
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Connect with top brands
                                </li>
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Showcase your portfolio
                                </li>
                                <li className="flex items-center gap-2">
                                    <FaCheck className="text-green-500 text-sm" />
                                    Get paid for collaborations
                                </li>
                            </ul>
                            <button className="w-full py-3 bg-gradient-to-r from-pink-600 to-orange-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all">
                                Register as Influencer
                            </button>
                        </motion.div>
                    </div>

                    <motion.p 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-center mt-8 text-gray-600"
                    >
                        Already have an account?{' '}
                        <button
                            onClick={() => navigate('/login')}
                            className="text-orange-600 hover:text-orange-700 font-semibold hover:underline"
                        >
                            Sign In
                        </button>
                    </motion.p>
                </motion.div>
            </div>
        );
    }

    // Registration Form
    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 flex items-center justify-center p-4 relative overflow-hidden">
            {/* Back Button */}
            <motion.button
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                onClick={() => selectedRole ? setSelectedRole(null) : navigate(-1)}
                className="fixed top-6 left-6 flex items-center gap-2 px-4 py-3 bg-white/80 backdrop-blur-lg rounded-xl text-orange-600 hover:bg-white transition-all z-50 border border-gray-200 shadow-lg"
            >
                <FaArrowLeft />
                <span className="font-medium">Back</span>
            </motion.button>

            {/* Error/Success Message */}
            {registrationMessage && (
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`fixed top-6 right-6 px-6 py-3 rounded-xl shadow-lg z-50 ${
                        registrationMessage.includes('success') ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
                    }`}
                >
                    {registrationMessage}
                </motion.div>
            )}

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-5xl relative z-10"
            >
                {/* Success Modal */}
                <AnimatePresence>
                    {showSuccess && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                        >
                            <motion.div
                                initial={{ y: 50 }}
                                animate={{ y: 0 }}
                                className="bg-gradient-to-br from-orange-500 to-yellow-600 rounded-3xl p-8 max-w-md text-center text-white shadow-2xl"
                            >
                                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <FaCheck className="text-3xl" />
                                </div>
                                <h3 className="text-2xl font-black mb-3">Registration Submitted!</h3>
                                <p className="mb-4">
                                    Welcome, {selectedRole === 'brand' ? brandFormData.brandName : influencerFormData.name}!
                                </p>
                                <p className="mb-6 text-sm opacity-90 bg-white/10 p-3 rounded-lg">
                                    Your account is pending admin approval. You'll be notified via email once approved.
                                </p>
                                <div className="animate-pulse text-sm">
                                    Redirecting to login...
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100">
                    <div className="grid grid-cols-1 lg:grid-cols-3">
                        {/* Left Side - Info & Benefits */}
                        <div className="lg:col-span-1 bg-gradient-to-br from-orange-600 via-yellow-600 to-pink-600 p-8 md:p-12 text-white relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10">
                                <div className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
                                <div className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full translate-x-1/2 translate-y-1/2"></div>
                            </div>

                            <div className="relative z-10 h-full flex flex-col">
                                <div className="mb-8">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                                            <HiSparkles className="text-xl" />
                                        </div>
                                        <div>
                                            <h1 className="text-2xl font-black">InfluencerHub</h1>
                                            <p className="text-white/80 text-sm">Connect. Collaborate. Grow.</p>
                                        </div>
                                    </div>
                                    <h2 className="text-3xl font-black mb-4">
                                        {selectedRole === 'brand' ? 'Register Your Brand' : 'Join as Influencer'}
                                    </h2>
                                    <p className="text-white/90">
                                        {selectedRole === 'brand' 
                                            ? 'Connect with top influencers and grow your brand through authentic collaborations'
                                            : 'Showcase your talent and connect with brands for paid collaborations'
                                        }
                                    </p>
                                </div>

                                {/* Benefits List */}
                                <div className="space-y-6 mb-8 flex-1">
                                    {benefits.map((benefit, idx) => (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className="flex items-center gap-4"
                                        >
                                            <div className="w-14 h-14 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm flex-shrink-0">
                                                <div className="text-xl">{benefit.icon}</div>
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-lg">{benefit.title}</h3>
                                                <p className="text-white/80 text-sm">{benefit.desc}</p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>

                                {/* Stats */}
                                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                                    <div className="grid grid-cols-3 gap-4 text-center">
                                        <div>
                                            <div className="text-2xl font-black">10K+</div>
                                            <div className="text-xs text-white/70">Active Users</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-black">95%</div>
                                            <div className="text-xs text-white/70">Success Rate</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-black">24/7</div>
                                            <div className="text-xs text-white/70">Support</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Right Side - Form */}
                        <div className="lg:col-span-2 p-8 md:p-12">
                            <div className="mb-8">
                                {/* Role Indicator */}
                                <div className="mb-4">
                                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-orange-100 text-orange-700 rounded-full text-sm font-semibold">
                                        {selectedRole === 'brand' ? <FaBuilding /> : <FaUser />}
                                        Registering as {selectedRole === 'brand' ? 'Brand' : 'Influencer'}
                                    </span>
                                </div>

                                {/* Progress Steps */}
                                <div className="flex items-center justify-between mb-8">
                                    {currentSteps.map((s, idx) => (
                                        <div key={s.id} className="flex items-center">
                                            <div className={`relative ${step >= s.id ? 'text-white' : 'text-gray-400'}`}>
                                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                    step >= s.id 
                                                        ? 'bg-gradient-to-r from-orange-600 to-yellow-600' 
                                                        : 'bg-gray-200'
                                                }`}>
                                                    {step > s.id ? <FaCheck /> : s.icon}
                                                </div>
                                                {idx < currentSteps.length - 1 && (
                                                    <div className={`absolute top-1/2 left-full w-16 h-0.5 ${
                                                        step > s.id 
                                                            ? 'bg-gradient-to-r from-orange-600 to-yellow-600' 
                                                            : 'bg-gray-200'
                                                    }`} />
                                                )}
                                            </div>
                                            <span className={`ml-2 text-sm font-medium hidden sm:block ${
                                                step >= s.id ? 'text-gray-800' : 'text-gray-500'
                                            }`}>
                                                {s.title}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <h2 className="text-3xl font-black text-gray-800 mb-2">
                                    {selectedRole === 'brand' ? 'Brand Registration' : 'Influencer Registration'}
                                </h2>
                                <p className="text-gray-600">Step {step} of {currentSteps.length}</p>
                            </div>

                            {/* Step Content */}
                            <form onSubmit={handleSubmit}>
                                <AnimatePresence mode="wait">
                                    {/* BRAND REGISTRATION STEPS */}
                                    {selectedRole === 'brand' && (
                                        <>
                                            {step === 1 && (
                                                <motion.div
                                                    key="brand-step1"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="space-y-6"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* Brand Name */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaBuilding className="text-orange-500" />
                                                                Brand Name *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="brandName"
                                                                    value={brandFormData.brandName}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.brandName ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="Your Brand Name"
                                                                />
                                                                <FaBuilding className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.brandName && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.brandName}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Contact Person */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaUser className="text-orange-500" />
                                                                Contact Person *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="contactPerson"
                                                                    value={brandFormData.contactPerson}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.contactPerson ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="Contact Person Name"
                                                                />
                                                                <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.contactPerson && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.contactPerson}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Email */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaEnvelope className="text-orange-500" />
                                                                Email Address *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="email"
                                                                    name="email"
                                                                    value={brandFormData.email}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.email ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="brand@company.com"
                                                                />
                                                                <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.email && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.email}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Mobile Number */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaPhone className="text-orange-500" />
                                                                Mobile Number *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="tel"
                                                                    name="mobileNumber"
                                                                    value={brandFormData.mobileNumber}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.mobileNumber ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="10-digit mobile number"
                                                                />
                                                                <FaPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.mobileNumber && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.mobileNumber}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Contact Position */}
                                                        <div className="md:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaBriefcase className="text-orange-500" />
                                                                Contact Position (Optional)
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="contactPosition"
                                                                    value={brandFormData.contactPosition}
                                                                    onChange={handleInputChange}
                                                                    className="w-full px-4 py-3 pl-12 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                                                    placeholder="e.g., Marketing Manager"
                                                                />
                                                                <FaBriefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {step === 2 && (
                                                <motion.div
                                                    key="brand-step2"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="space-y-6"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* Business Type */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaBriefcase className="text-orange-500" />
                                                                Business Type *
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    name="businessType"
                                                                    value={brandFormData.businessType}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.businessType ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                >
                                                                    <option value="">Select Business Type</option>
                                                                    {businessTypeOptions.map(option => (
                                                                        <option key={option} value={option}>{option}</option>
                                                                    ))}
                                                                </select>
                                                                <FaBriefcase className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.businessType && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.businessType}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Company Size */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaUsers className="text-orange-500" />
                                                                Company Size *
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    name="companySize"
                                                                    value={brandFormData.companySize}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.companySize ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                >
                                                                    <option value="">Select Company Size</option>
                                                                    {companySizeOptions.map(option => (
                                                                        <option key={option} value={option}>{option}</option>
                                                                    ))}
                                                                </select>
                                                                <FaUsers className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.companySize && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.companySize}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Industry (Multi-select) */}
                                                        <div className="md:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaGlobe className="text-orange-500" />
                                                                Industry / Niche * (Hold Ctrl/Cmd to select multiple)
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    multiple
                                                                    size="4"
                                                                    name="industry"
                                                                    value={brandFormData.industry}
                                                                    onChange={(e) => handleMultiSelect(e, 'industry', industryOptions)}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.industry ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                >
                                                                    {industryOptions.map(option => (
                                                                        <option key={option} value={option}>{option}</option>
                                                                    ))}
                                                                </select>
                                                                <FaGlobe className="absolute left-4 top-4 text-gray-400" />
                                                            </div>
                                                            {formErrors.industry && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.industry}
                                                                </motion.p>
                                                            )}
                                                            {brandFormData.industry.length > 0 && (
                                                                <p className="text-sm text-gray-600 mt-2">
                                                                    Selected: {brandFormData.industry.join(', ')}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* Website */}
                                                        <div className="md:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaGlobe className="text-orange-500" />
                                                                Website (Optional)
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="url"
                                                                    name="website"
                                                                    value={brandFormData.website}
                                                                    onChange={handleInputChange}
                                                                    className="w-full px-4 py-3 pl-12 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                                                    placeholder="https://www.yourbrand.com"
                                                                />
                                                                <FaGlobe className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                        </div>

                                                        {/* Description */}
                                                        <div className="md:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaBriefcase className="text-orange-500" />
                                                                Brand Description *
                                                            </label>
                                                            <div className="relative">
                                                                <textarea
                                                                    name="description"
                                                                    value={brandFormData.description}
                                                                    onChange={handleInputChange}
                                                                    rows="4"
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.description ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="Tell us about your brand, mission, and values..."
                                                                />
                                                                <FaBriefcase className="absolute left-4 top-4 text-gray-400" />
                                                            </div>
                                                            {formErrors.description && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.description}
                                                                </motion.p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </>
                                    )}

                                    {/* INFLUENCER REGISTRATION STEPS */}
                                    {selectedRole === 'influencer' && (
                                        <>
                                            {step === 1 && (
                                                <motion.div
                                                    key="influencer-step1"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="space-y-6"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* Username */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaHashtag className="text-orange-500" />
                                                                Username *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="username"
                                                                    value={influencerFormData.username}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.username ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="@username"
                                                                />
                                                                <FaHashtag className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.username && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.username}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Full Name */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaUser className="text-orange-500" />
                                                                Full Name *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="name"
                                                                    value={influencerFormData.name}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.name ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="Your Full Name"
                                                                />
                                                                <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.name && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.name}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Email */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaEnvelope className="text-orange-500" />
                                                                Email Address *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="email"
                                                                    name="email"
                                                                    value={influencerFormData.email}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.email ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="your@email.com"
                                                                />
                                                                <FaEnvelope className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.email && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.email}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Mobile Number */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaPhone className="text-orange-500" />
                                                                Mobile Number *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="tel"
                                                                    name="mobileNumber"
                                                                    value={influencerFormData.mobileNumber}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.mobileNumber ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="10-digit mobile number"
                                                                />
                                                                <FaPhone className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.mobileNumber && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.mobileNumber}
                                                                </motion.p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {step === 2 && (
                                                <motion.div
                                                    key="influencer-step2"
                                                    initial={{ opacity: 0, x: 20 }}
                                                    animate={{ opacity: 1, x: 0 }}
                                                    exit={{ opacity: 0, x: -20 }}
                                                    className="space-y-6"
                                                >
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                        {/* Platform */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaInstagram className="text-orange-500" />
                                                                Primary Platform *
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    name="platform"
                                                                    value={influencerFormData.platform}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.platform ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                >
                                                                    <option value="">Select Platform</option>
                                                                    {platformOptions.map(option => (
                                                                        <option key={option} value={option}>{option}</option>
                                                                    ))}
                                                                </select>
                                                                <FaInstagram className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.platform && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.platform}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Location */}
                                                        <div>
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaMapMarkerAlt className="text-orange-500" />
                                                                Location *
                                                            </label>
                                                            <div className="relative">
                                                                <input
                                                                    type="text"
                                                                    name="location"
                                                                    value={influencerFormData.location}
                                                                    onChange={handleInputChange}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.location ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                    placeholder="City, Country"
                                                                />
                                                                <FaMapMarkerAlt className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                            </div>
                                                            {formErrors.location && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.location}
                                                                </motion.p>
                                                            )}
                                                        </div>

                                                        {/* Niche (Multi-select) */}
                                                        <div className="md:col-span-2">
                                                            <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                                <FaBriefcase className="text-orange-500" />
                                                                Content Niche * (Hold Ctrl/Cmd to select multiple)
                                                            </label>
                                                            <div className="relative">
                                                                <select
                                                                    multiple
                                                                    size="4"
                                                                    name="niche"
                                                                    value={influencerFormData.niche}
                                                                    onChange={(e) => handleMultiSelect(e, 'niche', nicheOptions)}
                                                                    className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                        formErrors.niche ? 'border-red-500' : 'border-gray-200'
                                                                    }`}
                                                                >
                                                                    {nicheOptions.map(option => (
                                                                        <option key={option} value={option}>{option}</option>
                                                                    ))}
                                                                </select>
                                                                <FaBriefcase className="absolute left-4 top-4 text-gray-400" />
                                                            </div>
                                                            {formErrors.niche && (
                                                                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                    <FaTimes className="text-xs" /> {formErrors.niche}
                                                                </motion.p>
                                                            )}
                                                            {influencerFormData.niche.length > 0 && (
                                                                <p className="text-sm text-gray-600 mt-2">
                                                                    Selected: {influencerFormData.niche.join(', ')}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </>
                                    )}

                                    {/* COMMON STEPS (Password & Profile) */}
                                    {step === 3 && (
                                        <motion.div
                                            key="step3"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-6"
                                        >
                                            {/* Password Field */}
                                            <div>
                                                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                    <FaLock className="text-orange-500" />
                                                    Password *
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showPassword ? "text" : "password"}
                                                        name="password"
                                                        value={currentFormData.password}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 pl-12 pr-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                            formErrors.password ? 'border-red-500' : 'border-gray-200'
                                                        }`}
                                                        placeholder="Create a strong password"
                                                    />
                                                    <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowPassword(!showPassword)}
                                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                                    >
                                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                                    </button>
                                                </div>

                                                {/* Password Strength */}
                                                <div className="mt-4">
                                                    <div className="flex justify-between items-center mb-2">
                                                        <span className="text-sm font-medium text-gray-700">Password Strength</span>
                                                        <span className={`text-sm font-bold ${strengthInfo.textColor}`}>
                                                            {strengthInfo.label} • {passwordStrength}%
                                                        </span>
                                                    </div>
                                                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                                        <motion.div
                                                            className={`h-2 rounded-full ${strengthInfo.color}`}
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${passwordStrength}%` }}
                                                            transition={{ duration: 0.5 }}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Password Requirements */}
                                                <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
                                                    {passwordRequirements.map((req, idx) => {
                                                        const isValid = req.check(currentFormData.password || '');
                                                        return (
                                                            <motion.div
                                                                key={req.key}
                                                                initial={{ opacity: 0, y: 10 }}
                                                                animate={{ opacity: 1, y: 0 }}
                                                                transition={{ delay: idx * 0.05 }}
                                                                className={`flex items-center gap-2 p-2 rounded-lg ${
                                                                    isValid ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
                                                                }`}
                                                            >
                                                                <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                                                                    isValid ? 'bg-green-500' : 'bg-gray-300'
                                                                }`}>
                                                                    {isValid && <FaCheck className="text-white text-xs" />}
                                                                </div>
                                                                <span className={`text-xs font-medium ${
                                                                    isValid ? 'text-green-700' : 'text-gray-600'
                                                                }`}>
                                                                    {req.label}
                                                                </span>
                                                            </motion.div>
                                                        );
                                                    })}
                                                </div>

                                                {formErrors.password && (
                                                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-2 flex items-center gap-1">
                                                        <FaTimes className="text-xs" /> {formErrors.password}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Confirm Password */}
                                            <div>
                                                <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                    <FaLock className="text-orange-500" />
                                                    Confirm Password *
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type={showConfirmPassword ? "text" : "password"}
                                                        name="confirmPassword"
                                                        value={currentFormData.confirmPassword}
                                                        onChange={handleInputChange}
                                                        className={`w-full px-4 py-3 pl-12 pr-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                            formErrors.confirmPassword ? 'border-red-500' : 'border-gray-200'
                                                        }`}
                                                        placeholder="Confirm your password"
                                                    />
                                                    <FaLock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                                    >
                                                        {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                                    </button>
                                                </div>
                                                {formErrors.confirmPassword && (
                                                    <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                        <FaTimes className="text-xs" /> {formErrors.confirmPassword}
                                                    </motion.p>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}

                                    {step === 4 && (
                                        <motion.div
                                            key="step4"
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            className="space-y-6"
                                        >
                                            {selectedRole === 'brand' ? (
                                                <>
                                                    {/* Brand Logo Upload */}
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                            <FaCamera className="text-orange-500" />
                                                            Brand Logo (Optional)
                                                        </label>
                                                        <div className="flex flex-col md:flex-row items-center gap-6">
                                                            <div className="relative">
                                                                <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-gradient-to-br from-orange-100 to-yellow-100">
                                                                    {imagePreview ? (
                                                                        <img
                                                                            src={imagePreview}
                                                                            alt="Logo preview"
                                                                            className="w-full h-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-full h-full flex flex-col items-center justify-center">
                                                                            <FaBuilding className="text-gray-400 text-4xl mb-2" />
                                                                            <span className="text-xs text-gray-500">No logo</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {uploadProgress > 0 && uploadProgress < 100 && (
                                                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                                        <div className="text-white text-sm font-medium">
                                                                            {Math.round(uploadProgress)}%
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1">
                                                                <label className="block w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:bg-gray-100 transition-colors text-center">
                                                                    <FaUpload className="text-gray-400 text-2xl mb-2 mx-auto" />
                                                                    <span className="text-sm font-medium text-gray-600 block">
                                                                        {brandFormData.logo ? brandFormData.logo.name : 'Upload Brand Logo'}
                                                                    </span>
                                                                    <span className="text-xs text-gray-500 mt-1 block">
                                                                        PNG, JPG up to 5MB
                                                                    </span>
                                                                    <input
                                                                        type="file"
                                                                        name="logo"
                                                                        accept="image/*"
                                                                        onChange={handleInputChange}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            ) : (
                                                <>
                                                    {/* Bio for Influencer */}
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                            <FaBriefcase className="text-orange-500" />
                                                            Bio / Description *
                                                        </label>
                                                        <div className="relative">
                                                            <textarea
                                                                name="bio"
                                                                value={influencerFormData.bio}
                                                                onChange={handleInputChange}
                                                                rows="4"
                                                                className={`w-full px-4 py-3 pl-12 bg-gray-50 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all ${
                                                                    formErrors.bio ? 'border-red-500' : 'border-gray-200'
                                                                }`}
                                                                placeholder="Tell us about yourself, your content style, audience, etc."
                                                            />
                                                            <FaBriefcase className="absolute left-4 top-4 text-gray-400" />
                                                        </div>
                                                        {formErrors.bio && (
                                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                <FaTimes className="text-xs" /> {formErrors.bio}
                                                            </motion.p>
                                                        )}
                                                    </div>

                                                    {/* Profile Image */}
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 mb-2">
                                                            <FaCamera className="text-orange-500" />
                                                            Profile Image (Optional)
                                                        </label>
                                                        <div className="flex flex-col md:flex-row items-center gap-6">
                                                            <div className="relative">
                                                                <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-gradient-to-br from-orange-100 to-yellow-100">
                                                                    {imagePreview ? (
                                                                        <img
                                                                            src={imagePreview}
                                                                            alt="Profile preview"
                                                                            className="w-full h-full object-cover"
                                                                        />
                                                                    ) : (
                                                                        <div className="w-full h-full flex flex-col items-center justify-center">
                                                                            <FaUser className="text-gray-400 text-4xl mb-2" />
                                                                            <span className="text-xs text-gray-500">No image</span>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                                {uploadProgress > 0 && uploadProgress < 100 && (
                                                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                                        <div className="text-white text-sm font-medium">
                                                                            {Math.round(uploadProgress)}%
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1">
                                                                <label className="block w-full px-6 py-8 bg-gray-50 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer hover:bg-gray-100 transition-colors text-center">
                                                                    <FaUpload className="text-gray-400 text-2xl mb-2 mx-auto" />
                                                                    <span className="text-sm font-medium text-gray-600 block">
                                                                        {influencerFormData.image ? influencerFormData.image.name : 'Upload Profile Picture'}
                                                                    </span>
                                                                    <span className="text-xs text-gray-500 mt-1 block">
                                                                        PNG, JPG up to 5MB
                                                                    </span>
                                                                    <input
                                                                        type="file"
                                                                        name="image"
                                                                        accept="image/*"
                                                                        onChange={handleInputChange}
                                                                        className="hidden"
                                                                    />
                                                                </label>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </>
                                            )}

                                            {/* Terms and Newsletter */}
                                            <div className="space-y-4">
                                                <label className="flex items-start gap-3 cursor-pointer">
                                                    <div className="relative mt-1">
                                                        <input
                                                            type="checkbox"
                                                            name="acceptTerms"
                                                            checked={currentFormData.acceptTerms}
                                                            onChange={handleInputChange}
                                                            className="sr-only"
                                                            required
                                                        />
                                                        <div className={`w-5 h-5 rounded flex items-center justify-center ${
                                                            currentFormData.acceptTerms 
                                                                ? 'bg-gradient-to-r from-orange-600 to-yellow-600' 
                                                                : 'bg-gray-200'
                                                        } transition-colors`}>
                                                            {currentFormData.acceptTerms && <FaCheck className="text-white text-xs" />}
                                                        </div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <span className="text-sm text-gray-700">
                                                            I agree to the{' '}
                                                            <a href="#" className="text-orange-600 hover:underline font-medium">
                                                                Terms and Conditions
                                                            </a>
                                                            {' '}and{' '}
                                                            <a href="#" className="text-orange-600 hover:underline font-medium">
                                                                Privacy Policy
                                                            </a>
                                                            {' '}*
                                                        </span>
                                                        {formErrors.acceptTerms && (
                                                            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-1 flex items-center gap-1">
                                                                <FaTimes className="text-xs" /> {formErrors.acceptTerms}
                                                            </motion.p>
                                                        )}
                                                    </div>
                                                </label>

                                                <label className="flex items-start gap-3 cursor-pointer">
                                                    <div className="relative mt-1">
                                                        <input
                                                            type="checkbox"
                                                            name="newsletter"
                                                            checked={currentFormData.newsletter}
                                                            onChange={handleInputChange}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-5 h-5 rounded flex items-center justify-center ${
                                                            currentFormData.newsletter 
                                                                ? 'bg-gradient-to-r from-orange-600 to-yellow-600' 
                                                                : 'bg-gray-200'
                                                        } transition-colors`}>
                                                            {currentFormData.newsletter && <FaCheck className="text-white text-xs" />}
                                                        </div>
                                                    </div>
                                                    <div className="flex-1">
                                                        <span className="text-sm text-gray-700">
                                                            Subscribe to newsletter for updates and opportunities
                                                        </span>
                                                    </div>
                                                </label>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Navigation Buttons */}
                                <div className="flex flex-col sm:flex-row gap-4 mt-8">
                                    {step > 1 && (
                                        <button
                                            type="button"
                                            onClick={handlePrevStep}
                                            className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all flex-1"
                                        >
                                            Back
                                        </button>
                                    )}

                                    {step < currentSteps.length ? (
                                        <button
                                            type="button"
                                            onClick={handleNextStep}
                                            className="px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex-1"
                                        >
                                            Continue to {currentSteps[step].title}
                                        </button>
                                    ) : (
                                        <motion.button
                                            type="submit"
                                            disabled={isSubmitting}
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                            className={`px-6 py-3 bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex-1 ${
                                                isSubmitting ? 'opacity-70 cursor-not-allowed' : ''
                                            }`}
                                        >
                                            {isSubmitting ? (
                                                <span className="flex items-center justify-center gap-2">
                                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                    Creating Account...
                                                </span>
                                            ) : (
                                                'Create Account'
                                            )}
                                        </motion.button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default RegisterPage;