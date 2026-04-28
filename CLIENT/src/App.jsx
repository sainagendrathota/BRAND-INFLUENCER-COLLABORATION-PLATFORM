import React from "react";
import "./App.css";
import { Route, BrowserRouter, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { AuthProvider } from "./AuthenticationPages/AuthProvider";
import LandingPage from "./LandingPage";
import PrivateRoute from "./AuthenticationPages/PrivateRoute";
import AuthPage from "./AuthenticationPages/AuthPage";
import RegisterPage from "./AuthenticationPages/RegisterPage";
import LoginPage from "./AuthenticationPages/LoginPage";
import ChatBot from "./ChatBot";
import Sidebar from "./Sidebar";
import AdminDashboard from "./ADMIN/AdminDashboard";
import ManageBrands from "./ADMIN/ManageBrands";
import ManageInfluencers from "./ADMIN/ManageInfluencers";
import BrandDashboard from "./BRAND/BrandDashboard";
import BrandProfile from "./BRAND/BrandProfile";
import AdminCollaborations from "./ADMIN/AdminCollaborations";
import FindInfluencers from "./BRAND/FindInfluencers";
import BrandCollaborations from "./BRAND/BrandCollaborations";
import BrandAnalytics from "./BRAND/BrandAnalytics";
import InfluencerDashboard from "./INFLUENCER/InfluencerDashboard";
import InfluencerManageProfile from "./INFLUENCER/InfluencerManageProfile";
import InfluencerOpportunities from "./INFLUENCER/InfluencerOpportunities";
import InfluencerCollaborations from "./INFLUENCER/InfluencerCollaborations";
import InfluencerEarnings from "./INFLUENCER/InfluencerEarnings";
import AdminPaymentsMonitor from "./ADMIN/AdminPaymentsMonitor";
import AdminAnalytics from "./ADMIN/AdminAnalytics";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/sidebar" element={<Sidebar />} />
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/brands"
            element={
              <PrivateRoute>
                <ManageBrands />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/influencers"
            element={
              <PrivateRoute>
                <ManageInfluencers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/collaborations"
            element={
              <PrivateRoute>
                <AdminCollaborations />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/payments"
            element={
              <PrivateRoute>
                <AdminPaymentsMonitor />
              </PrivateRoute>
            }
          />
            <Route
            path="/admin/analytics"
            element={
              <PrivateRoute>
                <AdminAnalytics />
              </PrivateRoute>
            }
          />
          <Route
            path="/brand/dashboard"
            element={
              <PrivateRoute>
                <BrandDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/brand/profile"
            element={
              <PrivateRoute>
                <BrandProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/brand/find-influencers"
            element={
              <PrivateRoute>
                <FindInfluencers />
              </PrivateRoute>
            }
          />
          <Route
            path="/brand/collaborations"
            element={
              <PrivateRoute>
                <BrandCollaborations />
              </PrivateRoute>
            }
          />
          <Route
            path="/brand/analytics"
            element={
              <PrivateRoute>
                <BrandAnalytics />
              </PrivateRoute>
            }
          />
          <Route
            path="/influencer/dashboard"
            element={
              <PrivateRoute>
                <InfluencerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/influencer/profile"
            element={
              <PrivateRoute>
                <InfluencerManageProfile />
              </PrivateRoute>
            }
          />
          <Route
            path="/influencer/opportunities"
            element={
              <PrivateRoute>
                <InfluencerOpportunities />
              </PrivateRoute>
            }
          />
          <Route
            path="/influencer/collaborations"
            element={
              <PrivateRoute>
                <InfluencerCollaborations />
              </PrivateRoute>
            }
          />
          <Route
            path="/influencer/earnings"
            element={
              <PrivateRoute>
                <InfluencerEarnings />
              </PrivateRoute>
            }
          />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
