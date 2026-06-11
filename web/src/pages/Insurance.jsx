import React, { useState, useEffect } from 'react';
import { FaShieldAlt, FaCheck, FaTimes, FaHeart, FaPaw, FaChevronRight, FaFileMedical, FaDollarSign } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import './Insurance.css';

export default function Insurance() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [claims, setClaims] = useState([]);
  const [myPets, setMyPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('plans');
  const [selectedPet, setSelectedPet] = useState('');
  const [showClaimForm, setShowClaimForm] = useState(false);
  const [claimForm, setClaimForm] = useState({ policyNumber: '', petId: '', claimAmount: '', description: '', vetName: '', visitDate: '' });

  useEffect(() => {
    Promise.all([
      api.get('/insurance/plans').then(r => setPlans(r.data || [])).catch(() => {}),
      user ? api.get('/insurance/policies').then(r => setPolicies(r.data || [])).catch(() => {}) : null,
      user ? api.get('/insurance/claims').then(r => setClaims(r.data || [])).catch(() => {}) : null,
      user ? api.get('/pets', { params: { ownerId: user.id } }).then(r => setMyPets(r.data.pets || [])).catch(() => {}) : null,
    ]).then(() => setLoading(false));
  }, [user]);

  const handleBuyPlan = async (planId) => {
    if (!user) return toast.error('Please login');
    if (!selectedPet) return toast.error('Select a pet first');
    try {
      const { data } = await api.post('/insurance/policy', { petId: selectedPet, planId });
      toast.success(`Policy ${data.policyNumber} created!`);
      const { data: newPolicies } = await api.get('/insurance/policies');
      setPolicies(newPolicies);
      setActiveTab('policies');
    } catch (err) {
      toast.error('Failed to create policy');
    }
  };

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/insurance/claim', claimForm);
      toast.success(`Claim ${data.claimId} submitted!`);
      setShowClaimForm(false);
      const { data: newClaims } = await api.get('/insurance/claims');
      setClaims(newClaims);
    } catch { toast.error('Failed to submit claim'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page insurance-page">
      <div className="container">
        <div className="page-header text-center">
          <FaShieldAlt className="insurance-icon" />
          <h1 className="page-title">Pet Insurance</h1>
          <p className="page-subtitle">Protect your pet with comprehensive coverage</p>
        </div>

        <div className="pill-tabs" style={{ justifyContent: 'center', marginBottom: 32 }}>
          <button className={`pill-tab ${activeTab === 'plans' ? 'active' : ''}`} onClick={() => setActiveTab('plans')}>Plans</button>
          <button className={`pill-tab ${activeTab === 'policies' ? 'active' : ''}`} onClick={() => setActiveTab('policies')}>My Policies ({policies.length})</button>
          <button className={`pill-tab ${activeTab === 'claims' ? 'active' : ''}`} onClick={() => setActiveTab('claims')}>Claims ({claims.length})</button>
        </div>

        {activeTab === 'plans' && (
          <>
            <div className="plan-selector">
              <label>Select Pet:</label>
              <select value={selectedPet} onChange={e => setSelectedPet(e.target.value)}>
                <option value="">Choose a pet...</option>
                {myPets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
              </select>
            </div>

            <div className="plans-grid">
              {plans.map(plan => (
                <div key={plan.id} className={`plan-card card ${plan.id === 'standard' ? 'featured' : ''}`}>
                  {plan.id === 'standard' && <div className="plan-badge">Most Popular</div>}
                  <div className="plan-header">
                    <h3>{plan.name}</h3>
                    <p className="plan-provider">{plan.provider}</p>
                    <div className="plan-price">
                      <span className="price-amount">${plan.adjustedPremium || plan.monthlyPremium}</span>
                      <span className="price-period">/month</span>
                    </div>
                  </div>

                  <div className="plan-details">
                    <div className="plan-detail-row">
                      <span>Annual Limit</span>
                      <strong>${plan.annualLimit.toLocaleString()}</strong>
                    </div>
                    <div className="plan-detail-row">
                      <span>Deductible</span>
                      <strong>${plan.deductible}</strong>
                    </div>
                    <div className="plan-detail-row">
                      <span>Reimbursement</span>
                      <strong>{plan.reimbursementRate}%</strong>
                    </div>
                  </div>

                  <div className="plan-coverage">
                    <h4>What's Covered</h4>
                    {plan.coverage.map((item, i) => (
                      <div key={i} className="coverage-item covered">
                        <FaCheck /> {item}
                      </div>
                    ))}
                  </div>

                  <div className="plan-exclusions">
                    <h4>Exclusions</h4>
                    {plan.exclusions.map((item, i) => (
                      <div key={i} className="coverage-item excluded">
                        <FaTimes /> {item}
                      </div>
                    ))}
                  </div>

                  <button
                    className={`btn ${plan.id === 'standard' ? 'btn-primary' : 'btn-outline'} btn-lg`}
                    style={{ width: '100%', marginTop: 16 }}
                    onClick={() => handleBuyPlan(plan.id)}
                    disabled={!selectedPet}
                  >
                    Get This Plan
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {activeTab === 'policies' && (
          <div className="policies-list">
            {policies.length === 0 ? (
              <div className="empty-state"><FaShieldAlt size={48} /><h3>No policies yet</h3><p>Purchase a plan to protect your pet</p></div>
            ) : (
              policies.map(policy => (
                <div key={policy.id} className="policy-card card">
                  <div className="policy-header">
                    <div>
                      <h3>{policy.planName}</h3>
                      <p className="text-sm text-secondary">Policy: {policy.policyNumber}</p>
                    </div>
                    <span className={`badge badge-${policy.status === 'active' ? 'success' : 'warning'}`}>{policy.status}</span>
                  </div>
                  <div className="policy-grid">
                    <div><span>Pet</span><strong>{policy.petName}</strong></div>
                    <div><span>Monthly Premium</span><strong>${policy.monthlyPremium}</strong></div>
                    <div><span>Annual Limit</span><strong>${policy.annualLimit?.toLocaleString()}</strong></div>
                    <div><span>Start Date</span><strong>{new Date(policy.startDate).toLocaleDateString()}</strong></div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'claims' && (
          <div className="claims-section">
            <div className="flex-between" style={{ marginBottom: 20 }}>
              <h3>Insurance Claims</h3>
              <button className="btn btn-primary" onClick={() => setShowClaimForm(true)}><FaFileMedical /> File New Claim</button>
            </div>

            {claims.length === 0 ? (
              <div className="empty-state"><FaFileMedical size={48} /><h3>No claims filed</h3></div>
            ) : (
              claims.map(claim => (
                <div key={claim.claimId} className="claim-card card">
                  <div className="flex-between">
                    <div>
                      <h4>Claim {claim.claimId}</h4>
                      <p className="text-sm text-secondary">{claim.description}</p>
                    </div>
                    <span className={`badge badge-${claim.status === 'approved' ? 'success' : claim.status === 'rejected' ? 'danger' : 'warning'}`}>{claim.status}</span>
                  </div>
                  <div className="claim-details">
                    <div><span>Amount</span><strong>${claim.claimAmount}</strong></div>
                    <div><span>Vet</span><strong>{claim.vetName}</strong></div>
                    <div><span>Visit Date</span><strong>{claim.visitDate}</strong></div>
                    <div><span>Submitted</span><strong>{new Date(claim.submittedAt).toLocaleDateString()}</strong></div>
                  </div>
                </div>
              ))
            )}

            {showClaimForm && (
              <div className="modal-overlay" onClick={() => setShowClaimForm(false)}>
                <div className="modal" onClick={e => e.stopPropagation()}>
                  <div className="modal-header">
                    <h2>File Insurance Claim</h2>
                    <button className="close-btn" onClick={() => setShowClaimForm(false)}>×</button>
                  </div>
                  <form onSubmit={handleSubmitClaim}>
                    <div className="input-group">
                      <label>Policy Number</label>
                      <select value={claimForm.policyNumber} onChange={e => setClaimForm({ ...claimForm, policyNumber: e.target.value })} required>
                        <option value="">Select policy...</option>
                        {policies.map(p => <option key={p.policyNumber} value={p.policyNumber}>{p.planName} - {p.petName}</option>)}
                      </select>
                    </div>
                    <div className="input-group">
                      <label>Claim Amount ($)</label>
                      <input type="number" value={claimForm.claimAmount} onChange={e => setClaimForm({ ...claimForm, claimAmount: e.target.value })} required />
                    </div>
                    <div className="input-group">
                      <label>Veterinarian Name</label>
                      <input value={claimForm.vetName} onChange={e => setClaimForm({ ...claimForm, vetName: e.target.value })} required />
                    </div>
                    <div className="input-group">
                      <label>Visit Date</label>
                      <input type="date" value={claimForm.visitDate} onChange={e => setClaimForm({ ...claimForm, visitDate: e.target.value })} required />
                    </div>
                    <div className="input-group">
                      <label>Description</label>
                      <textarea value={claimForm.description} onChange={e => setClaimForm({ ...claimForm, description: e.target.value })} rows={3} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>Submit Claim</button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
