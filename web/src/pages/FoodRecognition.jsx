import React, { useState, useRef } from 'react';
import { FaRobot, FaSearch, FaCheckCircle, FaTimesCircle, FaQuestionCircle, FaImage, FaUpload, FaExclamationTriangle } from 'react-icons/fa';
import api from '../services/api';
import './AIPage.css';

export default function FoodRecognition() {
  const [foodName, setFoodName] = useState('');
  const [petSpecies, setPetSpecies] = useState('dog');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const quickFoods = ['Chocolate', 'Banana', 'Grapes', 'Carrots', 'Onion', 'Apple', 'Avocado', 'Peanut Butter', 'Garlic', 'Raisins', 'Xylitol'];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (food) => {
    const name = food || foodName;
    if (!name.trim() && !imagePreview) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/food-recognition', {
        foodName: name || 'Uploaded food image',
        petSpecies,
        imageUrl: imagePreview
      });
      setResult(data);
    } catch {}
    setLoading(false);
  };

  const clearImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const severityColors = {
    SEVERE: '#991B1B',
    HIGH: '#92400E',
    MODERATE: '#854D0E',
    LOW: '#065F46'
  };

  return (
    <div className="page ai-page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header text-center">
          <FaSearch className="ai-icon" />
          <h1 className="page-title">Pet Food Recognition</h1>
          <p className="page-subtitle">Check if a food is safe for your pet — type a name or upload a product label</p>
        </div>

        <div className="card ai-card">
          <div className="input-group">
            <label>Pet</label>
            <select value={petSpecies} onChange={e => setPetSpecies(e.target.value)}>
              <option value="dog">Dog</option><option value="cat">Cat</option>
            </select>
          </div>

          {/* Image Upload Section */}
          <div className="input-group">
            <label>Upload Product Label or Food Image</label>
            <div
              className="food-image-upload-zone"
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <div className="image-preview-container">
                  <img src={imagePreview} alt="Food preview" className="food-preview-image" />
                  <button className="remove-image-btn" onClick={(e) => { e.stopPropagation(); clearImage(); }}>×</button>
                </div>
              ) : (
                <div className="upload-placeholder">
                  <FaImage style={{ fontSize: 32, color: '#9CA3AF' }} />
                  <p>Click to upload a food product label image</p>
                  <span className="text-xs text-secondary">AI will analyze ingredients for pet safety</span>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div className="input-group">
            <label>Or type food name</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                value={foodName}
                onChange={e => setFoodName(e.target.value)}
                placeholder="Enter food name..."
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleSubmit())}
              />
              <button className="btn btn-primary" onClick={() => handleSubmit()} disabled={loading}>
                {loading ? '...' : <><FaSearch /> Check</>}
              </button>
            </div>
          </div>

          <div>
            <p className="text-sm text-secondary" style={{ marginBottom: 8 }}>Quick check:</p>
            <div className="symptom-chips">
              {quickFoods.map(f => (
                <button key={f} className="chip" onClick={() => { setFoodName(f); setImagePreview(null); handleSubmit(f); }}>{f}</button>
              ))}
            </div>
          </div>
        </div>

        {result && (
          <div className="card" style={{ marginTop: 24, padding: 24 }}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              {result.safety === 'safe' && <FaCheckCircle style={{ fontSize: 48, color: 'var(--success)' }} />}
              {result.safety === 'unsafe' && <FaTimesCircle style={{ fontSize: 48, color: 'var(--danger)' }} />}
              {result.safety === 'analyzed' && <FaRobot style={{ fontSize: 48, color: 'var(--primary)' }} />}
              {result.safety === 'unknown' && <FaQuestionCircle style={{ fontSize: 48, color: 'var(--warning)' }} />}
              <h3 style={{ marginTop: 12 }}>{result.foodName}</h3>
              <span className={`badge badge-${result.safety === 'safe' ? 'success' : result.safety === 'unsafe' ? 'danger' : result.safety === 'analyzed' ? 'primary' : 'warning'}`} style={{ fontSize: 14, padding: '6px 16px' }}>
                {result.safety === 'safe' ? 'Safe' : result.safety === 'unsafe' ? 'Unsafe' : result.safety === 'analyzed' ? 'AI Analyzed' : 'Unknown'} for {result.petSpecies}s
              </span>
            </div>

            {result.severity && (
              <div className="severity-banner" style={{ background: `${severityColors[result.severity]}15`, color: severityColors[result.severity], padding: '12px 16px', borderRadius: 10, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                <FaExclamationTriangle />
                <span><strong>Severity: {result.severity}</strong></span>
              </div>
            )}

            <p style={{ textAlign: 'center', marginBottom: 20, lineHeight: 1.7 }}>{result.message}</p>

            {result.action && (
              <div style={{ padding: 16, background: 'rgba(239,68,68,0.05)', borderRadius: 10, marginBottom: 16, border: '1px solid rgba(239,68,68,0.15)' }}>
                <strong style={{ color: '#991B1B' }}>Action Required:</strong>
                <p style={{ color: '#6B7280', marginTop: 4 }}>{result.action}</p>
              </div>
            )}

            {result.servingTip && (
              <div style={{ padding: 16, background: 'rgba(16,185,129,0.05)', borderRadius: 10, marginBottom: 16, border: '1px solid rgba(16,185,129,0.15)' }}>
                <strong style={{ color: '#065F46' }}>Serving Tip:</strong>
                <p style={{ color: '#6B7280', marginTop: 4 }}>{result.servingTip}</p>
              </div>
            )}

            {result.safeAlternatives?.length > 0 && (
              <div style={{ padding: 16, background: 'var(--border-light)', borderRadius: 'var(--radius)' }}>
                <h4>Safe Alternatives</h4>
                <div className="symptom-chips" style={{ marginTop: 8 }}>
                  {result.safeAlternatives.map((f, i) => (
                    <button key={i} className="chip" onClick={() => { setFoodName(f); setImagePreview(null); handleSubmit(f); }}>{f}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
