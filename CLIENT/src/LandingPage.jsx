import React, { useState, useEffect } from 'react';
import {
    FaUsers, FaHandshake, FaChartLine, FaRocket, FaCheckCircle,
    FaChevronRight, FaChevronLeft, FaStar, FaArrowRight,
    FaSearch, FaFilter, FaCalendarAlt, FaDollarSign,
    FaShieldAlt, FaLock, FaGlobe, FaMobileAlt,
    FaInstagram, FaYoutube, FaTwitter, FaLinkedin
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [activeBrands, setActiveBrands] = useState(0);
    const [activeInfluencers, setActiveInfluencers] = useState(0);
    const [completedCollaborations, setCompletedCollaborations] = useState(0);
    const [totalRevenue, setTotalRevenue] = useState(0);
    const navigate = useNavigate();

    // Real-time data simulation
    useEffect(() => {
        const interval = setInterval(() => {
            setActiveBrands(prev => Math.max(150, prev + Math.floor(Math.random() * 3)));
            setActiveInfluencers(prev => Math.max(500, prev + Math.floor(Math.random() * 5)));
            setCompletedCollaborations(prev => prev + Math.floor(Math.random() * 2));
            setTotalRevenue(prev => prev + Math.floor(Math.random() * 10000));
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    const slides = [
        {
            id: 1,
            title: "Connect Brands with Perfect Influencers",
            description: "AI-powered matching system that connects brands with the most suitable influencers for their campaigns.",
            image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80",
            icon: <FaHandshake />,
            color: "from-orange-500 to-orange-600"
        },
        {
            id: 2,
            title: "Streamline Campaign Management",
            description: "End-to-end platform for managing influencer campaigns from discovery to payment.",
            image: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=1200&q=80",
            icon: <FaChartLine />,
            color: "from-black to-gray-800"
        },
        {
            id: 3,
            title: "Measure Real Results",
            description: "Advanced analytics to track ROI, engagement, and campaign performance in real-time.",
            image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
            icon: <FaRocket />,
            color: "from-orange-600 to-orange-700"
        }
    ];

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    const realTimeStats = [
        {
            id: 1,
            title: "Active Brands",
            value: activeBrands,
            icon: <FaUsers />,
            color: "text-orange-500",
            bgColor: "bg-orange-50",
            change: "+2 today"
        },
        {
            id: 2,
            title: "Active Influencers",
            value: activeInfluencers,
            icon: <FaUsers />,
            color: "text-black",
            bgColor: "bg-gray-100",
            change: "+5 today"
        },
        {
            id: 3,
            title: "Completed Collaborations",
            value: completedCollaborations,
            icon: <FaHandshake />,
            color: "text-orange-600",
            bgColor: "bg-orange-50",
            change: "Ongoing"
        },
        {
            id: 4,
            title: "Platform Revenue",
            value: `$${(totalRevenue / 1000).toFixed(1)}K`,
            icon: <FaDollarSign />,
            color: "text-black",
            bgColor: "bg-gray-100",
            change: "This month"
        }
    ];

    const features = [
        {
            icon: <FaSearch className="text-3xl text-orange-500" />,
            title: "Smart Discovery",
            description: "Find the perfect match with our AI-powered influencer discovery engine.",
            color: "bg-white border-l-4 border-orange-500"
        },
        {
            icon: <FaFilter className="text-3xl text-black" />,
            title: "Advanced Filters",
            description: "Filter by niche, engagement rate, audience demographics, and more.",
            color: "bg-orange-50 border-l-4 border-black"
        },
        {
            icon: <FaCalendarAlt className="text-3xl text-orange-500" />,
            title: "Campaign Management",
            description: "Plan, execute, and track campaigns all in one place.",
            color: "bg-white border-l-4 border-orange-500"
        },
        {
            icon: <FaDollarSign className="text-3xl text-black" />,
            title: "Secure Payments",
            description: "Escrow-based payment system ensures security for both parties.",
            color: "bg-orange-50 border-l-4 border-black"
        },
        {
            icon: <FaShieldAlt className="text-3xl text-orange-500" />,
            title: "Verification System",
            description: "Verified brands and influencers with reputation scoring.",
            color: "bg-white border-l-4 border-orange-500"
        },
        {
            icon: <FaChartLine className="text-3xl text-black" />,
            title: "Analytics Dashboard",
            description: "Comprehensive analytics to measure campaign performance.",
            color: "bg-orange-50 border-l-4 border-black"
        }
    ];

    const testimonials = [
        {
            name: "Sarah Johnson",
            role: "Marketing Director, EcoWear",
            content: "This platform helped us find perfect sustainability influencers. Our last campaign saw 300% ROI!",
            rating: 5,
            image: "https://images.unsplash.com/photo-1494790108755-2616b612b786?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Alex Chen",
            role: "Fashion Influencer",
            content: "As an influencer, I've doubled my brand collaborations since joining. The payment system is super reliable.",
            rating: 5,
            image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80"
        },
        {
            name: "Mike Rodriguez",
            role: "CEO, TechGadgets Inc",
            content: "The campaign management tools saved us 40% in coordination time. Highly recommended for any brand!",
            rating: 5,
            image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80"
        }
    ];

    const howItWorks = [
        {
            step: 1,
            title: "Sign Up & Create Profile",
            description: "Register as a brand or influencer and build your comprehensive profile.",
            color: "orange"
        },
        {
            step: 2,
            title: "Discover & Connect",
            description: "Use smart filters to find perfect matches and send collaboration requests.",
            color: "black"
        },
        {
            step: 3,
            title: "Negotiate & Finalize",
            description: "Discuss terms, deliverables, and budget in our secure messaging system.",
            color: "orange"
        },
        {
            step: 4,
            title: "Execute & Track",
            description: "Manage campaigns, track progress, and measure results in real-time.",
            color: "black"
        },
        {
            step: 5,
            title: "Review & Get Paid",
            description: "Submit reviews and receive secure payments upon completion.",
            color: "orange"
        }
    ];

    return (
        <div className="min-h-screen bg-white overflow-hidden">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 w-full bg-white/95 backdrop-blur-sm shadow-sm z-50">
                <div className="container mx-auto px-4 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                                <FaHandshake className="text-white text-xl" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-black">
                                    Collab<span className="text-orange-500">Hub</span>
                                </h1>
                                <p className="text-xs text-gray-500">Brand-Influencer Platform</p>
                            </div>
                        </div>
                        
                        <div className="hidden md:flex items-center space-x-8">
                            <a href="#home" className="text-gray-700 hover:text-orange-500 font-medium transition">Home</a>
                            <a href="#features" className="text-gray-700 hover:text-orange-500 font-medium transition">Features</a>
                            <a href="#how-it-works" className="text-gray-700 hover:text-orange-500 font-medium transition">How It Works</a>
                            <a href="#testimonials" className="text-gray-700 hover:text-orange-500 font-medium transition">Testimonials</a>
                            <a href="#pricing" className="text-gray-700 hover:text-orange-500 font-medium transition">Pricing</a>
                        </div>
                        
                        <div className="flex gap-3">
                            <button 
                                onClick={() => navigate("/login")}
                                className="px-4 py-2 border border-orange-500 text-orange-500 rounded-lg hover:bg-orange-50 transition"
                            >
                                Login
                            </button>
                            <button 
                                onClick={() => navigate("/register")}
                                className="px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:shadow-lg transition hover:scale-105"
                            >
                                Get Started
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section id="home" className="relative pt-20">
                {/* Stats Bar */}
                <div className="bg-gradient-to-r from-black to-gray-900 text-white py-3">
                    <div className="container mx-auto px-4 lg:px-8">
                        <div className="flex flex-wrap justify-between items-center">
                            <div className="flex items-center space-x-4">
                                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                                <span className="font-medium">Live Platform Statistics</span>
                            </div>
                            <div className="flex space-x-6">
                                {realTimeStats.map((stat) => (
                                    <div key={stat.id} className="flex items-center space-x-2">
                                        <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                                            <div className={stat.color}>{stat.icon}</div>
                                        </div>
                                        <div>
                                            <div className="font-bold text-lg">{stat.value}</div>
                                            <div className="text-xs text-gray-300">{stat.title}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Carousel */}
                <div className="relative h-[85vh] overflow-hidden">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentSlide}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.5 }}
                            className="absolute inset-0"
                        >
                            <div 
                                className="absolute inset-0 bg-cover bg-center"
                                style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/60 to-black/40"></div>
                            </div>
                            
                            <div className="relative h-full flex items-center">
                                <div className="container mx-auto px-4 lg:px-8">
                                    <motion.div
                                        initial={{ y: 50, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="max-w-2xl"
                                    >
                                        <div className={`inline-flex items-center space-x-2 px-4 py-2 bg-gradient-to-r ${slides[currentSlide].color} rounded-full mb-6`}>
                                            <div className="text-white">{slides[currentSlide].icon}</div>
                                            <span className="text-white font-semibold">FEATURED</span>
                                        </div>
                                        
                                        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
                                            {slides[currentSlide].title}
                                        </h1>
                                        
                                        <p className="text-xl text-white/90 mb-8">
                                            {slides[currentSlide].description}
                                        </p>
                                        
                                        <div className="flex flex-wrap gap-4">
                                            <button 
                                                onClick={() => navigate("/register")}
                                                className="px-8 py-3 bg-white text-black font-bold rounded-lg hover:shadow-xl transition hover:scale-105"
                                            >
                                                Start Free Trial
                                            </button>
                                            <button className="px-8 py-3 border-2 border-white text-white font-bold rounded-lg hover:bg-white/10 transition">
                                                Watch Demo
                                            </button>
                                        </div>
                                    </motion.div>
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* Carousel Controls */}
                    <button 
                        onClick={prevSlide}
                        className="absolute left-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
                    >
                        <FaChevronLeft />
                    </button>
                    <button 
                        onClick={nextSlide}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition"
                    >
                        <FaChevronRight />
                    </button>

                    {/* Carousel Indicators */}
                    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2">
                        {slides.map((_, index) => (
                            <button
                                key={index}
                                onClick={() => setCurrentSlide(index)}
                                className={`w-3 h-3 rounded-full transition ${currentSlide === index ? 'bg-white' : 'bg-white/50'}`}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 bg-white">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-full mb-6">
                            <FaCheckCircle className="text-orange-500" />
                            <span className="font-bold text-black">WHY CHOOSE US</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-black mb-6">
                            Powerful Features for{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                                Seamless Collaboration
                            </span>
                        </h2>
                        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                            Everything you need to run successful influencer campaigns in one integrated platform.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -10, scale: 1.02 }}
                                className={`${feature.color} rounded-xl p-8 shadow-lg hover:shadow-xl transition-all duration-300`}
                            >
                                <div className="mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-bold text-black mb-4">{feature.title}</h3>
                                <p className="text-gray-600 mb-6">{feature.description}</p>
                                <div className="flex items-center text-orange-500 font-medium">
                                    Learn More <FaArrowRight className="ml-2" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section id="how-it-works" className="py-20 bg-gradient-to-b from-orange-50 to-white">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-black/10 to-gray-800/10 rounded-full mb-6">
                            <FaRocket className="text-black" />
                            <span className="font-bold text-black">GET STARTED</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-black mb-6">
                            How Collab<span className="text-orange-500">Hub</span>{' '}
                            <span className="bg-gradient-to-r from-black to-gray-800 bg-clip-text text-transparent">
                                Works
                            </span>
                        </h2>
                    </div>

                    <div className="relative">
                        <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-orange-500 via-black to-orange-500 transform -translate-y-1/2"></div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                            {howItWorks.map((step, index) => (
                                <motion.div
                                    key={step.step}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="relative"
                                >
                                    <div className="bg-white rounded-2xl shadow-xl p-6 text-center relative z-10">
                                        <div className={`w-12 h-12 mx-auto mb-4 rounded-full flex items-center justify-center ${
                                            step.color === 'orange' 
                                            ? 'bg-gradient-to-r from-orange-500 to-orange-600' 
                                            : 'bg-gradient-to-r from-black to-gray-800'
                                        }`}>
                                            <span className="text-white font-bold text-lg">{step.step}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-black mb-2">{step.title}</h3>
                                        <p className="text-gray-600 text-sm">{step.description}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials Section */}
            <section id="testimonials" className="py-20 bg-white">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="text-center mb-16">
                        <div className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-orange-500/10 to-orange-600/10 rounded-full mb-6">
                            <FaStar className="text-orange-500" />
                            <span className="font-bold text-black">SUCCESS STORIES</span>
                        </div>
                        <h2 className="text-4xl md:text-5xl font-bold text-black mb-6">
                            Trusted by{' '}
                            <span className="bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent">
                                Brands & Influencers
                            </span>
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ y: -5 }}
                                className="bg-gradient-to-br from-white to-orange-50 rounded-2xl shadow-lg p-8"
                            >
                                <div className="flex items-center mb-6">
                                    <img 
                                        src={testimonial.image} 
                                        alt={testimonial.name}
                                        className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                                    />
                                    <div className="ml-4">
                                        <h4 className="font-bold text-black">{testimonial.name}</h4>
                                        <p className="text-gray-600 text-sm">{testimonial.role}</p>
                                    </div>
                                </div>
                                <p className="text-gray-700 mb-6 italic">"{testimonial.content}"</p>
                                <div className="flex text-orange-500">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <FaStar key={i} className="fill-current" />
                                    ))}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-black to-gray-900">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="max-w-4xl mx-auto text-center">
                        <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                            Ready to Transform Your{' '}
                            <span className="bg-gradient-to-r from-orange-400 to-orange-500 bg-clip-text text-transparent">
                                Influencer Marketing?
                            </span>
                        </h2>
                        
                        <p className="text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
                            Join thousands of successful brands and influencers who trust CollabHub for their collaborations.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row gap-6 justify-center">
                            <button 
                                onClick={() => navigate("/register")}
                                className="px-10 py-4 bg-white text-black font-bold rounded-xl hover:shadow-2xl transition-all hover:scale-105"
                            >
                                Start Free Trial
                            </button>
                            <button className="px-10 py-4 border-2 border-white text-white font-bold rounded-xl hover:bg-white/10 transition-all">
                                Schedule Demo
                            </button>
                        </div>
                        
                        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
                            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl">
                                <div className="text-2xl font-bold text-white">14-day</div>
                                <div className="text-gray-300">Free Trial</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl">
                                <div className="text-2xl font-bold text-white">No credit card</div>
                                <div className="text-gray-300">Required</div>
                            </div>
                            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-xl">
                                <div className="text-2xl font-bold text-white">24/7</div>
                                <div className="text-gray-300">Support</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-black text-white py-12">
                <div className="container mx-auto px-4 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                                    <FaHandshake className="text-white text-xl" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold">Collab<span className="text-orange-500">Hub</span></h2>
                                    <p className="text-sm text-gray-400">Influencer Marketing Platform</p>
                                </div>
                            </div>
                            <p className="text-gray-400">
                                Connecting brands with influencers for successful collaborations since 2023.
                            </p>
                        </div>
                        
                        <div>
                            <h3 className="font-bold text-lg mb-4">Platform</h3>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-orange-500 transition">For Brands</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">For Influencers</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">How It Works</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">Pricing</a></li>
                            </ul>
                        </div>
                        
                        <div>
                            <h3 className="font-bold text-lg mb-4">Resources</h3>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-orange-500 transition">Blog</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">Case Studies</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">Help Center</a></li>
                                <li><a href="#" className="hover:text-orange-500 transition">Community</a></li>
                            </ul>
                        </div>
                        
                        <div>
                            <h3 className="font-bold text-lg mb-4">Connect</h3>
                            <div className="flex space-x-4 mb-4">
                                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-500 transition">
                                    <FaInstagram />
                                </a>
                                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-500 transition">
                                    <FaTwitter />
                                </a>
                                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-500 transition">
                                    <FaLinkedin />
                                </a>
                                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center hover:bg-orange-500 transition">
                                    <FaYoutube />
                                </a>
                            </div>
                            <p className="text-gray-400">contact@collabhub.com</p>
                            <p className="text-gray-400">+1 (555) 123-4567</p>
                        </div>
                    </div>
                    
                    <div className="border-t border-gray-800 pt-8 text-center">
                        <p className="text-gray-400">
                            &copy; {new Date().getFullYear()} CollabHub. All rights reserved.
                        </p>
                        <p className="text-gray-500 text-sm mt-2">
                            Where great collaborations begin.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;