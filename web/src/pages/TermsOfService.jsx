import React from 'react';
import { Link } from 'react-router-dom';
import { FaGavel, FaArrowLeft } from 'react-icons/fa';

export default function TermsOfService() {
  return (
    <div className="page" style={{ background: 'white' }}>
      <div className="container" style={{ maxWidth: 800, paddingTop: 40, paddingBottom: 60 }}>
        <Link to="/" className="btn btn-outline btn-sm" style={{ marginBottom: 24 }}><FaArrowLeft /> Back</Link>

        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <FaGavel style={{ fontSize: 48, color: '#4F46E5', marginBottom: 16 }} />
          <h1 style={{ fontSize: 32, fontWeight: 800 }}>Terms of Service</h1>
          <p className="text-secondary">Last updated: January 2026</p>
        </div>

        <div className="legal-content">
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using PetSphere, you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree, please do not use our Service.</p>

          <h2>2. Description of Service</h2>
          <p>PetSphere is a digital platform that connects pet owners, buyers, sellers, breeders, and veterinarians. We provide:</p>
          <ul>
            <li>Pet marketplace (buying, selling, adoption)</li>
            <li>Pet product shop</li>
            <li>Veterinary consultation booking</li>
            <li>AI-powered health assistance</li>
            <li>Community features</li>
            <li>Pet health record management</li>
          </ul>

          <h2>3. User Accounts</h2>
          <ul>
            <li>You must be 18+ years old to create an account</li>
            <li>You are responsible for maintaining account security</li>
            <li>You must provide accurate information</li>
            <li>One person may not maintain multiple accounts</li>
          </ul>

          <h2>4. Seller & Breeder Obligations</h2>
          <ul>
            <li>Breeders must provide valid AWBI registration</li>
            <li>All listed pets must have accurate health information</li>
            <li>Vaccination certificates must be genuine</li>
            <li>Sellers must comply with Prevention of Cruelty to Animals Act</li>
            <li>Pedigree claims must be verifiable</li>
          </ul>

          <h2>5. Prohibited Activities</h2>
          <ul>
            <li>Selling banned breeds without permits</li>
            <li>Misrepresenting pet health or breed</li>
            <li>Operating puppy mills</li>
            <li>Using the platform for animal cruelty</li>
            <li>Fraud or scams of any kind</li>
            <li>Harassment of other users</li>
            <li>Posting false reviews</li>
          </ul>

          <h2>6. Transactions & Payments</h2>
          <ul>
            <li>Payments are processed via Razorpay</li>
            <li>PetSphere charges 5% commission on sales</li>
            <li>Escrow protection available for high-value transactions</li>
            <li>Refunds subject to our refund policy</li>
            <li>GST applicable as per Indian tax laws</li>
          </ul>

          <h2>7. Veterinary Consultations</h2>
          <ul>
            <li>Consultations are for informational purposes only</li>
            <li>They do not replace in-person veterinary care</li>
            <li>Emergency situations require immediate physical vet visit</li>
            <li>PetSphere is not liable for veterinary advice</li>
          </ul>

          <h2>8. AI Health Assistant Disclaimer</h2>
          <p>The AI features provide general information only. They are NOT a substitute for professional veterinary diagnosis or treatment. Always consult a licensed veterinarian for your pet's health concerns.</p>

          <h2>9. Intellectual Property</h2>
          <p>All content, trademarks, and data on PetSphere are owned by PetSphere India Pvt Ltd. Users grant us license to use content they post (photos, reviews, etc.).</p>

          <h2>10. Limitation of Liability</h2>
          <p>PetSphere is a platform connecting users. We are not responsible for:</p>
          <ul>
            <li>Quality of pets purchased through the platform</li>
            <li>Actions of sellers, breeders, or veterinarians</li>
            <li>Disputes between users</li>
            <li>Accuracy of user-provided information</li>
          </ul>

          <h2>11. Governing Law</h2>
          <p>These terms are governed by the laws of India. Any disputes shall be resolved in courts of Bangalore, Karnataka.</p>

          <h2>12. Contact</h2>
          <ul>
            <li>Email: legal@petsphere.in</li>
            <li>Address: PetSphere India Pvt Ltd, Koramangala, Bangalore 560034</li>
          </ul>

          <div className="legal-footer">
            <p>© 2026 PetSphere India Pvt Ltd. All rights reserved.</p>
          </div>
        </div>
      </div>

      <style>{`
        .legal-content h2 { font-size: 20px; margin: 28px 0 12px; color: #1F2937; }
        .legal-content p { font-size: 15px; line-height: 1.7; color: #4B5563; margin-bottom: 12px; }
        .legal-content ul { margin: 8px 0 16px 24px; }
        .legal-content li { font-size: 14px; line-height: 1.8; color: #4B5563; }
        .legal-footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #E5E7EB; text-align: center; color: #9CA3AF; font-size: 13px; }
      `}</style>
    </div>
  );
}
