import React, { useState } from 'react';
import { FaIdCard, FaShieldAlt, FaCheckCircle, FaSpinner, FaWhatsapp } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './KYCVerification.css';

export function KYCForm({ onComplete }) {
  const [idType, setIdType] = useState('aadhaar');
  const [idNumber, setIdNumber] = useState('');
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/kyc/submit', { idType, idNumber, fullName, dateOfBirth: dob });
      toast.success('KYC submitted! Verification in 24-48 hours.');
      onComplete?.();
    } catch (err) {
      toast.error(err.response?.data?.error || 'KYC submission failed');
    }
    setLoading(false);
  };

  return (
    <div className="kyc-form">
      <div className="kyc-header">
        <FaIdCard className="kyc-icon" />
        <h3>Identity Verification (KYC)</h3>
        <p>Required for high-value transactions</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="kyc-type-selector">
          <button type="button" className={`kyc-type-btn ${idType === 'aadhaar' ? 'active' : ''}`} onClick={() => setIdType('aadhaar')}>
            <FaIdCard /> Aadhaar
          </button>
          <button type="button" className={`kyc-type-btn ${idType === 'pan' ? 'active' : ''}`} onClick={() => setIdType('pan')}>
            <FaIdCard /> PAN
          </button>
        </div>

        <div className="input-group">
          <label>Full Name (as on ID)</label>
          <input value={fullName} onChange={e => setFullName(e.target.value)} required />
        </div>

        <div className="input-group">
          <label>{idType === 'aadhaar' ? 'Aadhaar Number' : 'PAN Number'}</label>
          <input
            value={idNumber}
            onChange={e => setIdNumber(idType === 'aadhaar' ? e.target.value.replace(/\D/g, '').slice(0, 12) : e.target.value.toUpperCase().slice(0, 10))}
            placeholder={idType === 'aadhaar' ? '1234 5678 9012' : 'ABCDE1234F'}
            required
          />
        </div>

        <div className="input-group">
          <label>Date of Birth</label>
          <input type="date" value={dob} onChange={e => setDob(e.target.value)} required />
        </div>

        <div className="kyc-notice">
          <FaShieldAlt />
          <p>Your data is encrypted and stored securely. We comply with Indian data protection laws.</p>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
          {loading ? <><FaSpinner className="spin" /> Submitting...</> : 'Submit for Verification'}
        </button>
      </form>
    </div>
  );
}

export function AWBIForm({ onComplete }) {
  const [awbiNumber, setAwbiNumber] = useState('');
  const [kennelName, setKennelName] = useState('');
  const [kennelAddress, setKennelAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/kyc/awbi', { awbiNumber, kennelName, kennelAddress });
      toast.success('AWBI registration submitted!');
      onComplete?.();
    } catch (err) {
      toast.error('Submission failed');
    }
    setLoading(false);
  };

  return (
    <div className="kyc-form">
      <div className="kyc-header">
        <FaShieldAlt className="kyc-icon" />
        <h3>AWBI Breeder Registration</h3>
        <p>Mandatory for selling pets on PetSphere India</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label>AWBI Registration Number</label>
          <input
            value={awbiNumber}
            onChange={e => setAwbiNumber(e.target.value.toUpperCase())}
            placeholder="AWBI/MH/2024/1234"
            required
          />
          <span className="input-hint">Format: AWBI/STATE/YEAR/XXXX</span>
        </div>

        <div className="input-group">
          <label>Kennel / Breeder Name</label>
          <input value={kennelName} onChange={e => setKennelName(e.target.value)} required />
        </div>

        <div className="input-group">
          <label>Kennel Address</label>
          <textarea value={kennelAddress} onChange={e => setKennelAddress(e.target.value)} rows={3} required />
        </div>

        <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Submitting...' : 'Submit AWBI Registration'}
        </button>
      </form>
    </div>
  );
}

export function WhatsAppContact({ phoneNumber, petName, sellerName }) {
  const message = encodeURIComponent(`Hi ${sellerName}, I'm interested in ${petName} on PetSphere. Is it still available?`);
  const whatsappUrl = `https://wa.me/91${phoneNumber?.replace(/\D/g, '')}?text=${message}`;

  return (
    <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="whatsapp-btn">
      <FaWhatsapp /> Chat on WhatsApp
    </a>
  );
}
