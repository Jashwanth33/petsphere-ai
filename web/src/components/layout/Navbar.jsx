import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaPaw, FaBars, FaTimes, FaUser, FaSignOutAlt, FaHeart, FaShoppingBag, FaRobot, FaTree, FaShieldAlt, FaComments, FaCog } from 'react-icons/fa';
import NotificationBell from '../common/NotificationBell';
import './Navbar.css';

export default function Navbar({ onOpenMessages }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-brand">
          <FaPaw className="brand-icon" />
          <span>PetSphere</span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/marketplace" onClick={() => setMenuOpen(false)}>Marketplace</Link>
          <Link to="/products" onClick={() => setMenuOpen(false)}>Shop</Link>
          <Link to="/community" onClick={() => setMenuOpen(false)}>Community</Link>
          <Link to="/vets" onClick={() => setMenuOpen(false)}>Vets</Link>
          <Link to="/insurance" onClick={() => setMenuOpen(false)}>Insurance</Link>
          <div className="navbar-dropdown">
            <span className="dropdown-trigger"><FaRobot style={{ marginRight: 4 }} /> AI Tools</span>
            <div className="dropdown-menu">
              <Link to="/ai/health" onClick={() => setMenuOpen(false)}>Health Assistant</Link>
              <Link to="/ai/symptoms" onClick={() => setMenuOpen(false)}>Symptom Checker</Link>
              <Link to="/ai/food" onClick={() => setMenuOpen(false)}>Food Recognition</Link>
            </div>
          </div>
        </div>

        <div className="navbar-actions">
          {user ? (
            <>
              <NotificationBell />
              <button className="nav-icon-btn" onClick={onOpenMessages} title="Messages">
                <FaComments />
              </button>
              <Link to="/health" className="nav-icon-btn" title="Health Dashboard"><FaHeart /></Link>
              <Link to="/orders" className="nav-icon-btn" title="Orders"><FaShoppingBag /></Link>
              <div className="navbar-dropdown user-dropdown">
                <div className="avatar nav-avatar">
                  {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : user.firstName?.[0]}
                </div>
                <div className="dropdown-menu dropdown-right">
                  <div className="dropdown-header">
                    <strong>{user.firstName} {user.lastName}</strong>
                    <span className="badge badge-primary">{user.role}</span>
                  </div>
                  <Link to="/profile" onClick={() => setMenuOpen(false)}><FaUser /> Profile</Link>
                  <Link to="/my-pets" onClick={() => setMenuOpen(false)}>My Pets</Link>
                  <Link to="/breeding" onClick={() => setMenuOpen(false)}><FaTree /> Breeding & Lineage</Link>
                  <Link to="/insurance" onClick={() => setMenuOpen(false)}><FaShieldAlt /> Insurance</Link>
                  {(user.role === 'seller' || user.role === 'breeder') && (
                    <Link to="/seller-dashboard" onClick={() => setMenuOpen(false)}>Seller Dashboard</Link>
                  )}
                  <Link to="/settings" onClick={() => setMenuOpen(false)}><FaCog /> Settings</Link>
                  <div className="divider" />
                  <button onClick={handleLogout}><FaSignOutAlt /> Logout</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
            </>
          )}
          <button className="mobile-menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>
    </nav>
  );
}
