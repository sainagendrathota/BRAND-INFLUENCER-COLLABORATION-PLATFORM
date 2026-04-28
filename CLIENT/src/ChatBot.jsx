// src/components/ChatBot.js
import React, { useState, useEffect, useRef } from "react";
import {
    FiMessageCircle,
    FiX,
    FiSun,
    FiMoon,
    FiMic,
    FiMicOff,
    FiUpload,
    FiHeart,
    FiActivity,
    FiCalendar,
    FiAlertCircle,
    FiSearch,
    FiMapPin,
    FiHome,
    FiDroplet,
    FiUser,
    FiHelpCircle,
    FiChevronUp,
    FiChevronDown,
    FiMaximize,
    FiMinimize,
    FiMinus,
    FiChevronLeft,
    FiChevronRight
} from "react-icons/fi";
import {
    GiHospital,
    GiStethoscope,
    GiMedicalPackAlt,
    GiAmbulance
} from "react-icons/gi";
import { FaBed, FaHospitalAlt, FaUserMd, FaFirstAid } from "react-icons/fa";
import { GoogleGenerativeAI } from "@google/generative-ai";
import axiosInstance from './AuthenticationPages/axiosConfig';
import toast from "react-hot-toast";

const ChatBot = () => {
    const [chatInput, setChatInput] = useState("");
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [userData, setUserData] = useState(null);
    const [userRole, setUserRole] = useState("user");
    const [quickQuestions, setQuickQuestions] = useState([]);
    const [isMinimized, setIsMinimized] = useState(false);
    const [showScrollButtons, setShowScrollButtons] = useState(false);
    const chatEndRef = useRef(null);
    const chatContainerRef = useRef(null);
    const recognitionRef = useRef(null);
    const fileInputRef = useRef(null);

    // Gemini API configuration
    const GEMINI_API_KEY = "AIzaSyAf_rg9IwRs8-tKp_FjUtl2DW8sR2pDkWE";
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash",
        generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
        }
    });

    // System prompts based on user role
    const getSystemPrompt = () => {
        const basePrompt = `You are MediAssist AI, a healthcare management assistant for a hospital resource management system. Your role is to:

1. PROVIDE HEALTHCARE ASSISTANCE:
   - Help users find available beds in hospitals
   - Guide users to check blood availability
   - Explain how to request emergency services
   - Provide hospital contact information
   - Guide through bed booking process

2. SAFETY & DISCLAIMER:
   - Always state: "I'm an AI assistant, not a medical professional"
   - For medical emergencies, advise: "Call emergency services immediately"
   - Never provide medical diagnoses
   - Always recommend consulting healthcare providers

3. ROLE-BASED ASSISTANCE:`;

        if (userRole === "admin") {
            return `${basePrompt}
   - ADMIN: Assist with hospital management, bed allocation, user approvals
   - Help monitor bed occupancy rates
   - Provide emergency request statistics
   - Guide hospital resource management`;
        } else if (userRole === "hospital") {
            return `${basePrompt}
   - HOSPITAL: Help manage bed availability, process requests
   - Guide through blood inventory management
   - Assist with patient admission process
   - Help update bed status and availability`;
        } else if (userRole === "blood_staff") {
            return `${basePrompt}
   - BLOOD STAFF: Assist with blood inventory management
   - Guide through blood request processing
   - Help track blood unit availability
   - Assist with blood donation information`;
        } else {
            return `${basePrompt}
   - USER: Help find nearest hospitals with available beds
   - Guide through blood request process
   - Assist with emergency bed booking
   - Provide information about hospital services`;
        }
    };

    // Quick questions based on user role
    const getQuickQuestions = () => {
        const baseQuestions = [
            "How to book a hospital bed?",
            "Check blood availability",
            "Find nearest hospitals",
            "Emergency contact numbers"
        ];

        if (userRole === "admin") {
            return [
                "Show hospital statistics",
                "View pending user approvals",
                "Check bed occupancy rates",
                "Emergency alerts overview"
            ];
        } else if (userRole === "hospital") {
            return [
                "Update bed status",
                "Process bed booking requests",
                "Check blood inventory",
                "View emergency requests"
            ];
        } else if (userRole === "blood_staff") {
            return [
                "Add blood units to inventory",
                "Check blood expiry dates",
                "Process blood requests",
                "View low stock alerts"
            ];
        } else {
            return [
                "How to reserve a bed?",
                "Check my blood group availability",
                "Find hospitals with ICU beds",
                "Request emergency assistance"
            ];
        }
    };

    // Icons for different hospital resources
    const resourceIcons = {
        bed: <FaBed className="text-blue-500" />,
        blood: <FiDroplet className="text-red-500" />,
        hospital: <GiHospital className="text-green-500" />,
        ambulance: <GiAmbulance className="text-orange-500" />,
        doctor: <FaUserMd className="text-purple-500" />,
        emergency: <FaFirstAid className="text-yellow-500" />,
        general: <GiStethoscope className="text-gray-500" />
    };

    // Initialize from localStorage or system preference
    useEffect(() => {
        const isDark = localStorage.getItem('darkMode') === 'true' ||
            window.matchMedia('(prefers-color-scheme: dark)').matches;
        setDarkMode(isDark);

        // Load chat history
        const savedChat = localStorage.getItem('mediassistChatHistory');
        if (savedChat) {
            setMessages(JSON.parse(savedChat));
        }

        fetchUserData();
    }, []);

    // Check scroll position and show/hide scroll buttons
    useEffect(() => {
        const checkScrollPosition = () => {
            if (chatContainerRef.current) {
                const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
                setShowScrollButtons(scrollHeight > clientHeight + 10);
            }
        };

        if (chatContainerRef.current) {
            chatContainerRef.current.addEventListener('scroll', checkScrollPosition);
            checkScrollPosition();
        }

        return () => {
            if (chatContainerRef.current) {
                chatContainerRef.current.removeEventListener('scroll', checkScrollPosition);
            }
        };
    }, [messages, isOpen]);

    // Fetch user data and role
    const fetchUserData = async () => {
        try {
            const response = await axiosInstance.get('/auth/me');
            const userData = response.data;
            setUserData(userData);
            
            // Determine user role from API response or localStorage
            const role = userData.role || localStorage.getItem('userRole') || 'user';
            setUserRole(role);
            
            // Set quick questions based on role
            setQuickQuestions(getQuickQuestions());

        } catch (error) {
            console.error('Error fetching user data:', error);
            // Set default questions
            setQuickQuestions(getQuickQuestions());
        }
    };

    // Initialize speech recognition
    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setChatInput(transcript);
                setIsListening(false);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                setIsListening(false);
                addBotMessage("❌ Voice input failed. Please type your question instead.");
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, []);

    // Save chat history
    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem('mediassistChatHistory', JSON.stringify(messages));
        }
    }, [messages]);

    const addBotMessage = (text) => {
        setMessages(prev => [...prev, { from: "bot", text }]);
    };

    const handleSend = async () => {
        if (!chatInput.trim()) return;

        const userMessage = { from: "user", text: chatInput };
        setMessages(prev => [...prev, userMessage]);
        setChatInput("");
        setLoading(true);

        try {
            // Prepare context with user data
            let userContext = "";
            if (userData) {
                userContext = `
USER INFORMATION:
- Role: ${userRole}
- Name: ${userData.name || 'Not specified'}
- Location: ${userData.location || 'Not specified'}
- Blood Group: ${userData.bloodGroup || 'Not specified'}
`;
            }

            const prompt = `${getSystemPrompt()}\n${userContext}\n\nUser Question: ${userMessage.text}\n\nPlease provide a helpful, specific response:`;

            const result = await model.generateContent(prompt);
            const response = await result.response;
            let botReply = response.text() || "🤖 I couldn't generate a response. Please try rephrasing your question.";

            // Add role-specific suggestions
            if (userRole === 'user') {
                botReply += "\n\n💡 **Quick Actions:**\n• Use 'Find beds' to search available beds\n• Use 'Blood availability' to check blood stock\n• Use 'Emergency help' for immediate assistance";
            } else if (userRole === 'hospital') {
                botReply += "\n\n🏥 **Hospital Actions:**\n• Update bed status in Bed Management\n• Process requests in Bed Requests\n• Check inventory in Blood Management";
            }

            const botMessage = { from: "bot", text: botReply };
            setMessages(prev => [...prev, botMessage]);

        } catch (error) {
            console.error("Gemini API error:", error);
            addBotMessage("⚠️ I'm having trouble connecting. Please check your internet or try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleQuickQuestion = (question) => {
        setChatInput(question);
        // Auto-send if chatbot is open
        if (isOpen) {
            setTimeout(() => {
                const userMessage = { from: "user", text: question };
                setMessages(prev => [...prev, userMessage]);
                handleSend();
            }, 100);
        }
    };

    const toggleVoiceInput = () => {
        if (!recognitionRef.current) {
            addBotMessage("🎤 Voice input is not supported in your browser.");
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            try {
                recognitionRef.current.start();
                setIsListening(true);
                setChatInput("");
            } catch (error) {
                console.error('Error starting speech recognition:', error);
                setIsListening(false);
            }
        }
    };

    const handleFileUpload = () => {
        fileInputRef.current?.click();
    };

    const handleFileSelect = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
                toast.success('File uploaded successfully!');
                addBotMessage(`📄 I've received your file: ${file.name}. This could be a medical report or document.`);
            } else {
                toast.error('Please upload PDF or image files only');
            }
        }
    };

    const toggleDarkMode = () => {
        const newDarkMode = !darkMode;
        setDarkMode(newDarkMode);
        localStorage.setItem('darkMode', newDarkMode);
    };

    const clearChat = () => {
        setMessages([]);
        localStorage.removeItem('mediassistChatHistory');
        toast.success('Chat cleared');
    };

    const exportChat = () => {
        const chatText = messages.map(msg =>
            `${msg.from === 'user' ? 'You' : 'MediAssist AI'}: ${msg.text}`
        ).join('\n\n');

        const blob = new Blob([chatText], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `mediassist-chat-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);

        toast.success('Chat exported successfully');
    };

    const scrollToBottom = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    };

    const scrollToTop = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = 0;
        }
    };

    const scrollDown = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop += 100;
        }
    };

    const scrollUp = () => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop -= 100;
        }
    };

    useEffect(() => {
        if (chatEndRef.current && chatContainerRef.current) {
            const isNearBottom = 
                chatContainerRef.current.scrollHeight - 
                chatContainerRef.current.scrollTop - 
                chatContainerRef.current.clientHeight < 100;
            
            if (isNearBottom) {
                chatEndRef.current.scrollIntoView({ behavior: "smooth" });
            }
        }
    }, [messages]);

    // Dynamic styling based on dark mode and role
    const getRoleColor = () => {
        switch(userRole) {
            case 'admin': return 'from-purple-600 to-indigo-600';
            case 'hospital': return 'from-blue-600 to-cyan-600';
            case 'blood_staff': return 'from-red-600 to-pink-600';
            default: return 'from-green-600 to-teal-600';
        }
    };

    const containerBg = darkMode ? "bg-gradient-to-br from-gray-900 to-gray-800" : "bg-gradient-to-br from-blue-50 to-white";
    const headerBg = darkMode ? `bg-gradient-to-r ${getRoleColor()}` : `bg-gradient-to-r ${getRoleColor()}`;
    const chatAreaBg = darkMode ? "bg-gray-800/50" : "bg-white/50";
    const textColor = darkMode ? "text-gray-100" : "text-gray-800";
    const inputBg = darkMode ? "bg-gray-700 border-gray-600 text-white" : "bg-white border-blue-200 text-gray-900";
    const userMessageBg = darkMode ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-900";
    const botMessageBg = darkMode ? "bg-gray-700 text-gray-100" : "bg-white text-gray-800";
    const quickQuestionBg = darkMode ? "bg-gray-700 hover:bg-gray-600" : "bg-blue-50 hover:bg-blue-100";

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {isOpen ? (
                <div 
                    className={`w-96 ${containerBg} shadow-2xl rounded-2xl flex flex-col border ${darkMode ? 'border-gray-700' : 'border-blue-200'} transition-all duration-300 ${isMinimized ? 'h-auto' : 'max-h-[80vh]'}`}
                    style={isMinimized ? { height: 'auto' } : {}}
                >
                    {/* Header */}
                    <div className={`flex justify-between items-center ${headerBg} text-white px-4 py-3 rounded-t-2xl`}>
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-white/20 rounded-full">
                                <GiHospital size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold">MediAssist AI</h2>
                                <p className="text-xs opacity-90 capitalize">
                                    {userRole === 'blood_staff' ? 'Blood Staff Assistant' : `${userRole} Assistant`}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-1">
                            <button
                                onClick={clearChat}
                                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors text-xs"
                                title="Clear chat"
                            >
                                Clear
                            </button>
                            <button
                                onClick={() => setIsMinimized(!isMinimized)}
                                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                                title={isMinimized ? "Maximize" : "Minimize"}
                            >
                                {isMinimized ? <FiMaximize size={14} /> : <FiMinus size={14} />}
                            </button>
                            <button
                                onClick={toggleDarkMode}
                                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                                title={darkMode ? "Light mode" : "Dark mode"}
                            >
                                {darkMode ? <FiSun size={14} /> : <FiMoon size={14} />}
                            </button>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <FiX size={18} />
                            </button>
                        </div>
                    </div>

                    {!isMinimized && (
                        <>
                            {/* Quick Questions */}
                            {quickQuestions.length > 0 && (
                                <div className="px-3 py-2 border-b border-gray-200/50">
                                    <p className="text-xs font-medium mb-2 px-1 text-gray-600 dark:text-gray-400">Quick Actions:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {quickQuestions.slice(0, 4).map((question, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => handleQuickQuestion(question)}
                                                className={`text-xs px-3 py-1.5 rounded-full border ${quickQuestionBg} transition-colors flex items-center gap-1`}
                                            >
                                                {idx === 0 && <FaBed size={12} />}
                                                {idx === 1 && <FiDroplet size={12} />}
                                                {idx === 2 && <FiMapPin size={12} />}
                                                {idx === 3 && <GiAmbulance size={12} />}
                                                {question}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Chat Messages */}
                            <div 
                                ref={chatContainerRef}
                                className={`flex-1 p-4 overflow-y-auto ${chatAreaBg} ${textColor} relative`}
                                style={{ height: '60vh' }}
                            >
                                {messages.length === 0 ? (
                                    <div className="text-center py-8">
                                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                                            <GiHospital size={24} className="text-white" />
                                        </div>
                                        <h3 className="font-bold mb-2">Welcome to MediAssist AI! 🏥</h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                                            I'm here to help you with healthcare management. I can:
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 text-left max-w-xs mx-auto">
                                            <div className="flex items-center gap-2 text-sm">
                                                <FaBed className="text-blue-500" />
                                                <span>Find available beds</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <FiDroplet className="text-red-500" />
                                                <span>Check blood availability</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <GiAmbulance className="text-orange-500" />
                                                <span>Emergency assistance</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm">
                                                <FiMapPin className="text-green-500" />
                                                <span>Locate hospitals</span>
                                            </div>
                                        </div>
                                        <div className="mt-6 p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                            <div className="flex items-start gap-2">
                                                <FiAlertCircle className="text-yellow-500 mt-0.5" />
                                                <p className="text-xs text-yellow-700 dark:text-yellow-300">
                                                    <strong>Emergency Notice:</strong> For immediate medical emergencies, call emergency services or visit the nearest hospital.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        {messages.map((msg, idx) => (
                                            <div
                                                key={idx}
                                                className={`mb-3 ${msg.from === "user" ? "text-right" : "text-left"}`}
                                            >
                                                <div className="inline-block max-w-[85%]">
                                                    <div className={`px-4 py-3 rounded-2xl ${msg.from === "user" ? userMessageBg : botMessageBg} shadow-sm`}>
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                                    </div>
                                                    <div className={`text-xs mt-1 px-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                                        {msg.from === "user" ? "You" : "MediAssist AI"}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={chatEndRef} />
                                    </>
                                )}
                                {loading && (
                                    <div className="flex items-center justify-center space-x-2 text-blue-500">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-current rounded-full animate-pulse"></div>
                                            <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                                            <div className="w-2 h-2 bg-current rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                                        </div>
                                        <span className="text-sm">Finding information...</span>
                                    </div>
                                )}

                                {/* Scroll Buttons */}
                                {showScrollButtons && messages.length > 3 && (
                                    <div className="sticky bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-black/50 backdrop-blur-sm rounded-full p-1">
                                        <button
                                            onClick={scrollToTop}
                                            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                            title="Scroll to top"
                                        >
                                            <FiChevronUp className="text-white" size={16} />
                                        </button>
                                        <button
                                            onClick={scrollUp}
                                            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                            title="Scroll up"
                                        >
                                            <FiChevronUp className="text-white" size={16} />
                                        </button>
                                        <button
                                            onClick={scrollDown}
                                            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                            title="Scroll down"
                                        >
                                            <FiChevronDown className="text-white" size={16} />
                                        </button>
                                        <button
                                            onClick={scrollToBottom}
                                            className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                                            title="Scroll to bottom"
                                        >
                                            <FiChevronDown className="text-white" size={16} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Input Area */}
                            <div className={`p-3 border-t ${darkMode ? 'border-gray-700' : 'border-blue-100'}`}>
                                <div className="flex gap-2">
                                    <button
                                        onClick={toggleVoiceInput}
                                        disabled={loading}
                                        className={`p-2.5 rounded-lg transition-colors ${isListening
                                            ? 'bg-red-500 hover:bg-red-600 text-white'
                                            : darkMode ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                                            }`}
                                        title={isListening ? "Stop recording" : "Voice input"}
                                    >
                                        {isListening ? <FiMicOff size={18} /> : <FiMic size={18} />}
                                    </button>
                                    <div className="flex-1 relative">
                                        <input
                                            type="text"
                                            value={chatInput}
                                            onChange={(e) => setChatInput(e.target.value)}
                                            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                                            placeholder={isListening ? "🎤 Listening... Speak now" : "Ask about hospital resources..."}
                                            className={`w-full px-4 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${inputBg}`}
                                            disabled={loading || isListening}
                                        />
                                        {isListening && (
                                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                <div className="flex gap-1">
                                                    <div className="w-1 h-4 bg-red-500 animate-pulse rounded-full"></div>
                                                    <div className="w-1 h-6 bg-red-500 animate-pulse rounded-full" style={{ animationDelay: "0.1s" }}></div>
                                                    <div className="w-1 h-4 bg-red-500 animate-pulse rounded-full" style={{ animationDelay: "0.2s" }}></div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={handleSend}
                                        disabled={loading || !chatInput.trim() || isListening}
                                        className={`px-5 rounded-lg font-medium transition-colors ${loading || !chatInput.trim() || isListening
                                            ? 'bg-blue-300 cursor-not-allowed'
                                            : `bg-gradient-to-r ${getRoleColor()} hover:opacity-90`
                                            } text-white`}
                                    >
                                        Send
                                    </button>
                                </div>

                                {/* Role-specific tips */}
                                <div className="mt-2 text-center">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
                                        <FiHelpCircle />
                                        {userRole === 'user' ? 'Try: "Find ICU beds near me"' :
                                         userRole === 'hospital' ? 'Try: "How to update bed status"' :
                                         userRole === 'blood_staff' ? 'Try: "Add blood units to inventory"' :
                                         'Try: "Show hospital statistics"'}
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            ) : (
                <button
                    className={`relative ${darkMode
                        ? `bg-gradient-to-br ${getRoleColor()} hover:opacity-90`
                        : `bg-gradient-to-br ${getRoleColor()} hover:opacity-90`
                        } text-white p-4 rounded-2xl shadow-2xl transition-all duration-300 hover:scale-105 group`}
                    onClick={() => setIsOpen(true)}
                    title="Chat with MediAssist AI"
                >
                    <div className="relative">
                        <div className="absolute -inset-1 bg-white/20 rounded-full blur-md group-hover:blur-lg transition-all"></div>
                        <GiHospital size={28} />
                        {messages.length > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold shadow-lg">
                                {messages.length}
                            </span>
                        )}
                    </div>
                    <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap text-xs font-medium bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                        MediAssist AI
                    </div>
                </button>
            )}
        </div>
    );
};

export default ChatBot;