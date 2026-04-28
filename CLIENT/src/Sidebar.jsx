// src/components/layout/Sidebar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  FaBuilding,
  FaUserFriends,
  FaHandshake,
  FaChartBar,
  FaMoneyBillWave,
  FaBell,
  FaSignOutAlt,
  FaUserCircle,
  FaSearch,
  FaClock,
  FaEye,
  FaDollarSign,
  FaCheckCircle,
  FaExclamationCircle,
  FaSpinner,
  FaTachometerAlt,
  FaBullseye,
  FaPercentage,
  FaWallet,
  FaAward
} from 'react-icons/fa';
import { MdDashboard, MdPending, MdVerified } from 'react-icons/md';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axiosInstance from './AuthenticationPages/axiosConfig';

const Sidebar = ({ activeTab, setActiveTab, userType = 'BRAND' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState(null);
  const [userRole, setUserRole] = useState(userType);

  useEffect(() => {
    const storedRole = localStorage.getItem("UserRole");
    if (storedRole) {
      setUserRole(storedRole);
    }
    fetchUserData();
    if (userType === 'BRAND') {
      fetchBrandDashboard();
    }
  }, []);

  const fetchUserData = async () => {
    try {
      const response = await axiosInstance.get('/auth/v1/me');
      const userData = response.data?.data || response.data?.user || response.data;
      setUser(userData);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBrandDashboard = async () => {
    try {
      const response = await axiosInstance.get('/auth/v1/brand/dashboard');
      setDashboardData(response.data?.data);
    } catch (error) {
      console.error('Error fetching brand dashboard:', error);
    }
  };

  // Menu items based on user role
  const adminMenu = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <MdDashboard className="text-xl" />,
      path: '/admin/dashboard',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      id: 'brands',
      label: 'Manage Brands',
      icon: <FaBuilding className="text-xl" />,
      path: '/admin/brands',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'influencers',
      label: 'Manage Influencers',
      icon: <FaUserFriends className="text-xl" />,
      path: '/admin/influencers',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'collaborations',
      label: 'Collaborations',
      icon: <FaHandshake className="text-xl" />,
      path: '/admin/collaborations',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      id: 'payments',
      label: 'Payments',
      icon: <FaMoneyBillWave className="text-xl" />,
      path: '/admin/payments',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <FaChartBar className="text-xl" />,
      path: '/admin/analytics',
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200'
    }
  ];

  const brandMenu = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <MdDashboard className="text-xl" />,
      path: '/brand/dashboard',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'profile',
      label: 'Brand Profile',
      icon: <FaBuilding className="text-xl" />,
      path: '/brand/profile',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'find',
      label: 'Find Influencers',
      icon: <FaSearch className="text-xl" />,
      path: '/brand/find-influencers',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      id: 'collaborations',
      label: 'Collaborations',
      icon: <FaHandshake className="text-xl" />,
      path: '/brand/collaborations',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: <FaChartBar className="text-xl" />,
      path: '/brand/analytics',
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
      borderColor: 'border-teal-200'
    }
  ];

  const influencerMenu = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <MdDashboard className="text-xl" />,
      path: '/influencer/dashboard',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'profile',
      label: 'My Profile',
      icon: <FaUserCircle className="text-xl" />,
      path: '/influencer/profile',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      id: 'opportunities',
      label: 'Opportunities',
      icon: <FaSearch className="text-xl" />,
      path: '/influencer/opportunities',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      id: 'collaborations',
      label: 'Collaborations',
      icon: <FaHandshake className="text-xl" />,
      path: '/influencer/collaborations',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      id: 'earnings',
      label: 'Earnings',
      icon: <FaMoneyBillWave className="text-xl" />,
      path: '/influencer/earnings',
      color: 'text-amber-600',
      bgColor: 'bg-amber-50',
      borderColor: 'border-amber-200'
    }
  ];

  const getCurrentMenu = () => {
    switch (userRole) {
      case 'ADMIN': return adminMenu;
      case 'BRAND': return brandMenu;
      case 'INFLUENCER': return influencerMenu;
      default: return brandMenu;
    }
  };

  const getRoleTitle = () => {
    switch (userRole) {
      case 'ADMIN': return 'Admin Portal';
      case 'BRAND': return 'Brand Portal';
      case 'INFLUENCER': return 'Influencer Portal';
      default: return 'Collaboration Hub';
    }
  };

  const getRoleIcon = () => {
    switch (userRole) {
      case 'ADMIN': return <MdDashboard className="text-2xl text-white" />;
      case 'BRAND': return <FaBuilding className="text-2xl text-white" />;
      case 'INFLUENCER': return <FaUserFriends className="text-2xl text-white" />;
      default: return <FaHandshake className="text-2xl text-white" />;
    }
  };

  const getRoleColor = () => {
    switch (userRole) {
      case 'ADMIN': return 'from-orange-600 to-orange-800';
      case 'BRAND': return 'from-blue-600 to-blue-800';
      case 'INFLUENCER': return 'from-purple-600 to-purple-800';
      default: return 'from-gray-600 to-gray-800';
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('UserRole');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
    
  };

  const handleNavigation = (itemId, path) => {
    setActiveTab(itemId);
    navigate(path);
  };

  if (loading) {
    return (
      <div className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 flex items-center justify-center">
        <FaSpinner className="animate-spin text-2xl text-blue-600" />
      </div>
    );
  }

  const currentMenu = getCurrentMenu();
  const displayName = user?.name || user?.brandName || user?.username || user?.email || 'User';
  const userEmail = user?.email || '';

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-screen sticky top-0 flex flex-col shadow-lg">
      {/* Header Section */}
      <div className={`p-6 bg-gradient-to-r ${getRoleColor()} relative overflow-hidden`}>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center shadow-lg">
              {getRoleIcon()}
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">CollabHub</h1>
              <p className="text-xs text-white/90">{getRoleTitle()}</p>
            </div>
          </div>

          {/* User Info */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white/30 bg-white/20 flex items-center justify-center">
                  {user?.image && user.image !== 'default-profile.png' && user.image !== 'default-brand-logo.png' ? (
                    <img
                      src={user.image}
                      alt={displayName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <FaUserCircle className="text-white text-2xl" />
                  )}
                </div>
                {user?.isVerified && (
                  <div className="absolute -top-1 -right-1 bg-blue-500 rounded-full p-0.5">
                    <MdVerified className="text-white text-xs" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white text-sm truncate">
                  {displayName}
                </p>
                <p className="text-xs text-white/80 truncate">{userEmail}</p>
                <div className="mt-1">
                  <span className="text-xs px-2 py-0.5 bg-white/20 rounded-full text-white">
                    {userRole}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-1 mb-6">
          {currentMenu.map((item) => (
            <motion.button
              key={item.id}
              onClick={() => handleNavigation(item.id, item.path)}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 ${
                location.pathname === item.path || activeTab === item.id
                  ? `${item.bgColor} ${item.color} border-l-4 ${item.borderColor} font-semibold`
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className={`${location.pathname === item.path || activeTab === item.id ? item.color : 'text-gray-400'}`}>
                {item.icon}
              </span>
              <span className="font-medium text-sm">{item.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Brand Dashboard Stats - Only for BRAND role */}
        {userRole === 'BRAND' && dashboardData && (
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider">Your Stats</h3>
              <FaTachometerAlt className="text-blue-500 text-sm" />
            </div>

            <div className="space-y-3">
              {/* Total Collaborations */}
              <div className="flex items-center justify-between p-2 bg-white/80 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <FaHandshake className="text-blue-600 text-sm" />
                  </div>
                  <span className="text-xs font-medium text-gray-700">Total</span>
                </div>
                <span className="text-sm font-bold text-gray-900">
                  {dashboardData.overview?.totalCollaborations || 0}
                </span>
              </div>

              {/* Pending Collaborations */}
              <div className="flex items-center justify-between p-2 bg-white/80 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                    <MdPending className="text-yellow-600 text-sm" />
                  </div>
                  <span className="text-xs font-medium text-gray-700">Pending</span>
                </div>
                <span className="text-sm font-bold text-yellow-600">
                  {dashboardData.overview?.pendingCollaborations || 0}
                </span>
              </div>

              {/* Active Collaborations */}
              <div className="flex items-center justify-between p-2 bg-white/80 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <FaBullseye className="text-green-600 text-sm" />
                  </div>
                  <span className="text-xs font-medium text-gray-700">Active</span>
                </div>
                <span className="text-sm font-bold text-green-600">
                  {dashboardData.overview?.activeCollaborations || 0}
                </span>
              </div>

              {/* Total Budget Spent */}
              <div className="flex items-center justify-between p-2 bg-white/80 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                    <FaWallet className="text-purple-600 text-sm" />
                  </div>
                  <span className="text-xs font-medium text-gray-700">Budget</span>
                </div>
                <span className="text-sm font-bold text-purple-600">
                  ₹{(dashboardData.overview?.totalBudgetSpent || 0).toLocaleString()}
                </span>
              </div>

              {/* Completion Rate */}
              <div className="flex items-center justify-between p-2 bg-white/80 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <FaPercentage className="text-green-600 text-sm" />
                  </div>
                  <span className="text-xs font-medium text-gray-700">Completion</span>
                </div>
                <span className="text-sm font-bold text-green-600">
                  {dashboardData.overview?.completionRate || '0%'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        {userRole === 'BRAND' && dashboardData && (
          <div className="mb-6 grid grid-cols-2 gap-2">
            <div className="p-3 bg-white rounded-lg border border-gray-200 text-center hover:border-blue-300 transition">
              <div className="text-lg font-bold text-gray-900">
                {dashboardData.recentInfluencers?.length || 0}
              </div>
              <div className="text-xs text-gray-500">Influencers</div>
            </div>

            <div className="p-3 bg-white rounded-lg border border-gray-200 text-center hover:border-blue-300 transition">
              <div className="text-lg font-bold text-gray-900">
                {dashboardData.overview?.totalCollaborations || 0}
              </div>
              <div className="text-xs text-gray-500">Campaigns</div>
            </div>
          </div>
        )}

       

        {/* Pending Collaborations Alert */}
        {userRole === 'BRAND' && dashboardData?.overview?.pendingCollaborations > 0 && (
          <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-lg border border-yellow-200">
            <div className="flex items-center gap-2 mb-2">
              <FaBell className="text-yellow-500 animate-pulse" />
              <h3 className="text-xs font-semibold text-yellow-800 uppercase tracking-wider">Alert</h3>
            </div>
            <p className="text-xs text-yellow-700 mb-2">
              You have {dashboardData.overview.pendingCollaborations} pending collaboration{dashboardData.overview.pendingCollaborations > 1 ? 's' : ''}
            </p>
            <button
              onClick={() => navigate('/brand/collaborations')}
              className="w-full text-xs px-3 py-2 bg-yellow-100 text-yellow-700 hover:bg-yellow-200 rounded-lg transition"
            >
              View Pending
            </button>
          </div>
        )}
      </nav>

      {/* Footer Section */}
      <div className="p-4 border-t border-gray-200">
        <div className="p-3 bg-gray-50 rounded-lg mb-3">
          <div className="flex items-center gap-2 mb-1">
            <FaBell className="text-gray-500" />
            <span className="text-xs font-medium text-gray-700">Support</span>
          </div>
          <p className="text-xs text-gray-600">Need help?</p>
          <p className="text-xs text-gray-500">support@collabhub.com</p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-red-600 to-red-500 text-white hover:from-red-700 hover:to-red-600 rounded-lg transition-all duration-200 shadow hover:shadow-md"
        >
          <FaSignOutAlt />
          <span className="font-medium text-sm">Logout</span>
        </button>

        <div className="mt-3 text-center">
          <p className="text-xs text-gray-500">CollabHub v1.0</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;