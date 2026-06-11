import React from 'react';
import { Link } from 'react-router-dom';
import { FaPaw } from 'react-icons/fa';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="footer-logo">
              <FaPaw /> <span>PetSphere</span>
            </Link>
            <p>India's #1 AI-powered pet ecosystem. Connecting pet lovers, breeders, and veterinarians across India.</p>
          </div>
          <div className="footer-links">
            <h4>Platform</h4>
            <Link to="/marketplace">Pet Marketplace</Link>
            <Link to="/products">Pet Shop</Link>
            <Link to="/community">Community</Link>
            <Link to="/vets">Find Vets</Link>
            <Link to="/insurance">Insurance</Link>
          </div>
          <div className="footer-links">
            <h4>AI Tools</h4>
            <Link to="/ai/health">Health Assistant</Link>
            <Link to="/ai/symptoms">Symptom Checker</Link>
            <Link to="/ai/food">Food Recognition</Link>
          </div>
          <div className="footer-links">
            <h4>Legal</h4>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/settings">Account Settings</Link>
            <a href="mailto:support@petsphere.in">Contact Support</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 PetSphere India Pvt Ltd. All rights reserved. | Made with ❤️ in India</p>
          <div className="footer-badges">
            <span>🔒 SSL Secured</span>
            <span>💳 Razorpay Secured</span>
            <span>🇮🇳 Made in India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
