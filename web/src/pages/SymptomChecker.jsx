import React, { useState } from 'react';
import { FaRobot, FaStethoscope, FaPlus, FaTimes } from 'react-icons/fa';
import api from '../services/api';
import './AIPage.css';

export default function SymptomChecker() {
  const [species, setSpecies] = useState('dog');
  const [symptoms, setSymptoms] = useState([]);
  const [input, setInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addSymptom = () => {
    if (input.trim() && !symptoms.includes(input.trim())) {
      setSymptoms([...symptoms, input.trim()]);
      setInput('');
    }
  };

  const removeSymptom = (s) => setSymptoms(symptoms.filter(x => x !== s));

  const handleSubmit = async () => {
    if (symptoms.length === 0) return;
    setLoading(true);
    try {
      const { data } = await api.post('/ai/symptom-checker', { species, symptoms });
      setResult(data);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="page ai-page">
      <div className="container" style={{ maxWidth: 800 }}>
        <div className="page-header text-center">
          <FaStethoscope className="ai-icon" />
          <h1 className="page-title">Pet Symptom Checker</h1>
          <p className="page-subtitle">Enter multiple symptoms for a comprehensive analysis</p>
        </div>

        <div className="card ai-card">
          <div className="input-group">
            <label>Pet Species</label>
            <select value={species} onChange={e => setSpecies(e.target.value)}>
              <option value="dog">Dog</option><option value="cat">Cat</option>
            </select>
          </div>
          <div className="input-group">
            <label>Add Symptoms</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={input} onChange={e => setInput(e.target.value)} placeholder="Type a symptom..." onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSymptom())} />
              <button type="button" className="btn btn-outline" onClick={addSymptom}><FaPlus /></button>
            </div>
          </div>
          {symptoms.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div className="symptom-chips">
                {symptoms.map(s => (
                  <span key={s} className="chip active" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {s} <FaTimes style={{ cursor: 'pointer', fontSize: 11 }} onClick={() => removeSymptom(s)} />
                  </span>
                ))}
              </div>
            </div>
          )}
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} onClick={handleSubmit} disabled={loading || symptoms.length === 0}>
            {loading ? 'Analyzing...' : 'Check Symptoms'}
          </button>
        </div>

        {result && (
          <div className="card result-card" style={{ marginTop: 24, padding: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Analysis Results</h3>
            <div className={`urgency-banner urgency-${result.overallUrgency}`}>
              Overall Urgency: <strong>{result.overallUrgency?.toUpperCase()}</strong>
            </div>
            <div style={{ marginTop: 16 }}>
              <h4>Symptom Analysis</h4>
              {result.symptoms?.map((s, i) => (
                <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong style={{ textTransform: 'capitalize' }}>{s.symptom}</strong>
                    <span className={`badge badge-${s.urgency === 'high' ? 'danger' : s.urgency === 'medium' ? 'warning' : 'success'}`}>{s.urgency}</span>
                  </div>
                  <p className="text-sm text-secondary" style={{ marginTop: 4 }}>Possible causes: {s.causes?.join(', ')}</p>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 16 }}>
              <h4>Possible Conditions</h4>
              <ul className="causes-list">
                {result.possibleConditions?.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
            <div style={{ marginTop: 16, padding: 16, background: 'var(--border-light)', borderRadius: 'var(--radius)' }}>
              <h4>Recommendation</h4>
              <p>{result.recommendation}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
