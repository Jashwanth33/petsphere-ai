import React from 'react';
import { Link } from 'react-router-dom';
import { FaShieldAlt, FaArrowLeft } from 'react-icons/fa';

export default function PrivacyPolicy() {
  return (
    <div className="page" style={{ background: 'white' }}>
      <div className="container" style={{ maxWidth: 800, paddingTop: 40, paddingBottom: 60 }}>
        <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 24 }}><FaArrowLeft /> Back</Link>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <FaShieldAlt style={{ fontSize: 48, color: '#4F46E5', marginBottom: 16 }} />
          <h1 style={{ fontSize: 32, fontWeight: 800 }}>Privacy Policy</h1>
          <p className="text-secondary">Last updated: January 2026</p>
        </div>

        <div className="legal-content">
          <h2>1. Introduction</h2>
          <p>PetSphere ("we", "our", "us") operates the PetSphere mobile application and website (the "Service"). This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service.</p>

          <h2>2. Information We Collect</h2>
          <h3>2.1 Personal Information</h3>
          <ul>
            <li>Name, email address, phone number</li>
            <li>Profile photo and location (city/pincode)</li>
            <li>Pet information (name, breed, photos, health records)</li>
            <li>KYC documents (Aadhaar/PAN) for seller verification</li>
            <li>AWBI registration details for breeders</li>
            <li>Payment information (processed via Razorpay)</li>
          </ul>

          <h3>2.2 Automatically Collected Information</h3>
          <ul>
            <li>Device information (model, OS version)</li>
            <li>IP address and approximate location</li>
            <li>Usage data and app interactions</li>
            <li>Crash reports and performance data</li>
          </ul>

          <h2>3. How We Use Your Information</h2>
          <ul>
            <li>To provide and maintain our Service</li>
            <li>To facilitate pet marketplace transactions</li>
            <li>To connect pet owners with veterinarians</li>
            <li>To process payments via Razorpay</li>
            <li>To send notifications about consultations, orders, and messages</li>
            <li>To verify breeder credentials (AWBI)</li>
            <li>To improve our AI health assistant</li>
            <li>To comply with legal obligations under Indian law</li>
          </ul>

          <h2>4. Data Sharing</h2>
          <p>We may share your information with:</p>
          <ul>
            <li><strong>Payment Processors:</strong> Razorpay for transaction processing</li>
            <li><strong>Veterinarians:</strong> Pet health information during consultations</li>
            <li><strong>Other Users:</strong> Profile and pet information visible in marketplace</li>
            <li><strong>Law Enforcement:</strong> When required by Indian law</li>
          </ul>
          <p>We do NOT sell your personal data to third parties.</p>

          <h2>5. Data Security</h2>
          <p>We implement appropriate security measures including:</p>
          <ul>
            <li>Encryption of data in transit (TLS/SSL)</li>
            <li>Secure storage of KYC documents</li>
            <li>Regular security audits</li>
            <li>Access controls and authentication</li>
          </ul>

          <h2>6. Your Rights (Indian Data Protection)</h2>
          <p>Under applicable Indian data protection laws, you have the right to:</p>
          <ul>
            <li>Access your personal data</li>
            <li>Correct inaccurate information</li>
            <li>Delete your account and data</li>
            <li>Export your data</li>
            <li>Withdraw consent</li>
          </ul>

          <h2>7. Data Retention</h2>
          <p>We retain your data as long as your account is active. Upon account deletion, we remove personal data within 30 days, except where retention is required by law (e.g., financial records for 7 years).</p>

          <h2>8. Children's Privacy</h2>
          <p>Our Service is not intended for users under 18 years of age. We do not knowingly collect information from minors.</p>

          <h2>9. Changes to This Policy</h2>
          <p>We may update this Privacy Policy. We will notify you of changes via email or in-app notification.</p>

          <h2>10. Contact Us</h2>
          <p>For privacy-related inquiries:</p>
          <ul>
            <li>Email: privacy@petsphere.in</li>
            <li>Address: PetSphere India Pvt Ltd, Koramangala, Bangalore 560034</li>
            <li>Phone: +91-80-4567-8900</li>
          </ul>

          <div className="legal-footer">
            <p>© 2026 PetSphere India Pvt Ltd. All rights reserved.</p>
          </div>
        </div>
      </div>

      <style>{`
        .legal-content h2 { font-size: 20px; margin: 28px 0 12px; color: #1F2937; }
        .legal-content h3 { font-size: 16px; margin: 16px 0 8px; color: #374151; }
        .legal-content p { font-size: 15px; line-height: 1.7; color: #4B5563; margin-bottom: 12px; }
        .legal-content ul { margin: 8px 0 16px 24px; }
        .legal-content li { font-size: 14px; line-height: 1.8; color: #4B5563; }
        .legal-footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #9CA3AF; font-size: 13px; }
      `}</style>
    </div>
  );
}
