import React, { useState } from 'react';
import { FaRobot, FaStethoscope, FaExclamationTriangle, FaCheckCircle, FaComments } from 'react-icons/fa';
import api from '../services/api';
import AIChatDrawer from '../components/common/AIChatDrawer';
import './AIPage.css';

export default function AIHealthAssistant() {
  const [form, setForm] = useState({ species: 'dog', symptom: '', additionalInfo: '' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const dogSymptoms = ['vomiting', 'not eating', 'fever', 'skin infection', 'limping', 'diarrhea', 'coughing', 'sneezing', 'itching'];
  const catSymptoms = ['vomiting', 'not eating', 'sneezing', 'diarrhea', 'lethargy', 'skin infection', 'not using litter box'];
  const symptoms = form.species === 'cat' ? catSymptoms : dogSymptoms;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.symptom) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/health-assistant', form);
      setResult(data);
    } catch { }
    setLoading(false);
  };

  return (
    <div className="page ai-page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header text-center">
          <FaRobot className="ai-icon" />
          <h1 className="page-title">AI Pet Health Assistant</h1>
          <p className="page-subtitle">Get instant health guidance powered by AI</p>
          <button className="btn btn-outline" style={{ marginTop: 12 }} onClick={() => setChatOpen(true)}>
            <FaComments /> Open AI Chat for interactive conversation
          </button>
        </div>

        <div className="card ai-card">
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Pet Species</label>
              <select value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
                <option value="dog">Dog</option><option value="cat">Cat</option>
              </select>
            </div>
            <div className="input-group">
              <label>Select a Symptom</label>
              <div className="symptom-chips">
                {symptoms.map(s => (
                  <button type="button" key={s} className={`chip ${form.symptom === s ? 'active' : ''}`} onClick={() => setForm({ ...form, symptom: s })}>{s}</button>
                ))}
              </div>
            </div>
            <div className="input-group">
              <label>Or describe the symptom</label>
              <input value={form.symptom} onChange={e => setForm({ ...form, symptom: e.target.value })} placeholder="Type a symptom..." />
            </div>
            <div className="input-group">
              <label>Additional Information (optional)</label>
              <textarea value={form.additionalInfo} onChange={e => setForm({ ...form, additionalInfo: e.target.value })} rows={2} placeholder="Duration, severity, other observations..." />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Analyzing...' : <><FaStethoscope /> Analyze Symptom</>}
            </button>
          </form>
        </div>

        {result && (
          <div className="card result-card" style={{ marginTop: 24, padding: 24 }}>
            <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <FaStethoscope className="text-primary" /> Analysis Results
            </h3>
            <div className={`urgency-banner urgency-${result.urgencyLevel}`}>
              {result.urgencyLevel === 'high' && <FaExclamationTriangle />}
              {result.urgencyLevel === 'medium' && <FaExclamationTriangle />}
              {result.urgencyLevel === 'low' && <FaCheckCircle />}
              <span>Urgency: <strong>{result.urgencyLevel?.toUpperCase()}</strong></span>
            </div>
            <div style={{ marginTop: 16 }}>
              <h4>Possible Causes</h4>
              <ul className="causes-list">
                {result.possibleCauses?.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div style={{ marginTop: 16 }}>
              <h4>Recommended Action</h4>
              <p>{result.advice}</p>
              <p style={{ marginTop: 8, fontWeight: 600 }}>{result.recommendation}</p>
            </div>
            {result.consultVet && (
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => window.location.href = '/vets'}>
                Book a Vet Consultation
              </button>
            )}
          </div>
        )}

        <div className="disclaimer card" style={{ marginTop: 24, padding: 16, background: 'rgba(245,158,11,0.05)', borderColor: 'rgba(245,158,11,0.2)' }}>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}><strong>Disclaimer:</strong> This AI assistant provides general information only and should not replace professional veterinary advice. Always consult a licensed veterinarian for accurate diagnosis and treatment.</p>
        </div>
      </div>

      <AIChatDrawer isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
}
