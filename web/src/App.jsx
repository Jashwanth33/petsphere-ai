import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { FaRobot, FaComments } from 'react-icons/fa';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AIChatDrawer from './components/common/AIChatDrawer';
import MessagingDrawer from './components/common/MessagingDrawer';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Marketplace from './pages/Marketplace';
import ListingDetail from './pages/ListingDetail';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import PetProfile from './pages/PetProfile';
import MyPets from './pages/MyPets';
import HealthDashboard from './pages/HealthDashboard';
import BreedingDashboard from './pages/BreedingDashboard';
import VetList from './pages/VetList';
import Community from './pages/Community';
import AIHealthAssistant from './pages/AIHealthAssistant';
import SymptomChecker from './pages/SymptomChecker';
import FoodRecognition from './pages/FoodRecognition';
import Profile from './pages/Profile';
import SellerDashboard from './pages/SellerDashboard';
import Orders from './pages/Orders';
import Insurance from './pages/Insurance';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import AccountSettings from './pages/AccountSettings';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner" /></div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  const { user } = useAuth();
  const [chatOpen, setChatOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);

  return (
    <div className="app">
      <Navbar onOpenMessages={() => setMessagesOpen(true)} />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/marketplace/:id" element={<ListingDetail />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/pets/:id" element={<PetProfile />} />
          <Route path="/vets" element={<VetList />} />
          <Route path="/community" element={<Community />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/my-pets" element={<ProtectedRoute><MyPets /></ProtectedRoute>} />
          <Route path="/health" element={<ProtectedRoute><HealthDashboard /></ProtectedRoute>} />
          <Route path="/breeding" element={<ProtectedRoute><BreedingDashboard /></ProtectedRoute>} />
          <Route path="/ai/health" element={<AIHealthAssistant />} />
          <Route path="/ai/symptoms" element={<SymptomChecker />} />
          <Route path="/ai/food" element={<FoodRecognition />} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
          <Route path="/seller-dashboard" element={<ProtectedRoute><SellerDashboard /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        </Routes>
      </main>
      <Footer />

      {/* Floating Buttons */}
      {user && (
        <button className="msg-fab" onClick={() => setMessagesOpen(true)} title="Messages">
          <FaComments />
        </button>
      )}

      <button className="ai-fab" onClick={() => setChatOpen(true)} title="AI Health Assistant">
        <FaRobot />
        <span className="ai-fab-pulse" />
      </button>

      <AIChatDrawer isOpen={chatOpen} onClose={() => setChatOpen(false)} />
      {user && <MessagingDrawer isOpen={messagesOpen} onClose={() => setMessagesOpen(false)} />}

      <style>{`
        .ai-fab { position: fixed; bottom: 24px; right: 24px; width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #4F46E5, #7C3AED); color: white; border: none; font-size: 24px; cursor: pointer; box-shadow: 0 4px 16px rgba(79, 70, 229, 0.4); z-index: 998; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; }
        .ai-fab:hover { transform: scale(1.1); }
        .ai-fab-pulse { position: absolute; inset: -4px; border-radius: 50%; border: 2px solid rgba(79, 70, 229, 0.4); animation: pulse 2s infinite; }
        .msg-fab { position: fixed; bottom: 92px; right: 24px; width: 48px; height: 48px; border-radius: 50%; background: white; color: #4F46E5; border: 2px solid #E5E7EB; font-size: 20px; cursor: pointer; box-shadow: 0 2px 12px rgba(0,0,0,0.1); z-index: 998; display: flex; align-items: center; justify-content: center; transition: transform 0.2s; }
        .msg-fab:hover { transform: scale(1.1); background: #4F46E5; color: white; border-color: #4F46E5; }
        @keyframes pulse { 0% { transform: scale(1); opacity: 1; } 100% { transform: scale(1.4); opacity: 0; } }
      `}</style>
    </div>
  );
}
