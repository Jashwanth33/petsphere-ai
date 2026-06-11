import React, { useState, useEffect } from 'react';
import { FaTree, FaPlus, FaPaw } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function BreedingDashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ sireId: '', damId: '', breedingDate: '', expectedBirthDate: '', notes: '' });
  const [compatibility, setCompatibility] = useState(null);

  useEffect(() => {
    api.get('/breeding').then(r => { setRecords(r.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const checkCompatibility = async () => {
    if (!form.sireId || !form.damId) return toast.error('Enter both pet IDs');
    try {
      const { data } = await api.post('/breeding/compatibility', { sireId: form.sireId, damId: form.damId });
      setCompatibility(data);
    } catch { toast.error('Failed to check compatibility'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/breeding', form);
      toast.success('Breeding record created!');
      setShowForm(false);
      const { data } = await api.get('/breeding');
      setRecords(data || []);
    } catch { toast.error('Failed to create record'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">Breeding Dashboard</h1>
            <p className="page-subtitle">Manage breeding programs and track lineage</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><FaPlus /> New Breeding</button>
        </div>

        {showForm && (
          <div className="card" style={{ padding: 24, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>New Breeding Record</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group"><label>Sire (Male) Pet ID</label><input value={form.sireId} onChange={e => setForm({ ...form, sireId: e.target.value })} required /></div>
                <div className="input-group"><label>Dam (Female) Pet ID</label><input value={form.damId} onChange={e => setForm({ ...form, damId: e.target.value })} required /></div>
                <div className="input-group"><label>Breeding Date</label><input type="date" value={form.breedingDate} onChange={e => setForm({ ...form, breedingDate: e.target.value })} /></div>
                <div className="input-group"><label>Expected Birth Date</label><input type="date" value={form.expectedBirthDate} onChange={e => setForm({ ...form, expectedBirthDate: e.target.value })} /></div>
              </div>
              <div className="input-group"><label>Notes</label><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} /></div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="button" className="btn btn-outline" onClick={checkCompatibility}>Check AI Compatibility</button>
                <button type="submit" className="btn btn-primary">Create Record</button>
              </div>
              {compatibility && (
                <div style={{ marginTop: 16, padding: 16, background: 'var(--border-light)', borderRadius: 'var(--radius)' }}>
                  <h4>AI Compatibility Analysis</h4>
                  <div style={{ display: 'flex', gap: 24, marginTop: 8 }}>
                    <div><span className="text-sm text-secondary">Score</span><div style={{ fontSize: 24, fontWeight: 700, color: compatibility.score > 70 ? 'var(--success)' : 'var(--warning)' }}>{compatibility.score}%</div></div>
                    <div><span className="text-sm text-secondary">Risk Level</span><div><span className={`badge badge-${compatibility.riskLevel === 'low' ? 'success' : compatibility.riskLevel === 'high' ? 'danger' : 'warning'}`}>{compatibility.riskLevel}</span></div></div>
                  </div>
                  <p className="text-sm" style={{ marginTop: 8 }}>{compatibility.message}</p>
                </div>
              )}
            </form>
          </div>
        )}

        {records.length === 0 ? (
          <div className="empty-state"><FaTree size={48} /><h3>No breeding records</h3><p>Create your first breeding record</p></div>
        ) : (
          <div className="grid grid-2">
            {records.map(record => (
              <div key={record.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <span className={`badge badge-${record.status === 'completed' ? 'success' : record.status === 'pregnant' ? 'warning' : 'primary'}`}>{record.status}</span>
                  <span className="text-sm text-secondary">{new Date(record.created_at).toLocaleDateString()}</span>
                </div>
                <div style={{ display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div className="avatar" style={{ margin: '0 auto 8px', background: '#E0E7FF' }}>{record.sire_avatar ? <img src={record.sire_avatar} alt="" /> : <FaPaw />}</div>
                    <strong style={{ fontSize: 14 }}>{record.sire_name}</strong>
                    <p className="text-xs text-secondary">{record.sire_breed}</p>
                    <span className="badge badge-primary" style={{ marginTop: 4 }}>Sire</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', fontSize: 20, color: 'var(--text-light)' }}>+</div>
                  <div style={{ flex: 1, textAlign: 'center' }}>
                    <div className="avatar" style={{ margin: '0 auto 8px', background: '#FCE7F3' }}>{record.dam_avatar ? <img src={record.dam_avatar} alt="" /> : <FaPaw />}</div>
                    <strong style={{ fontSize: 14 }}>{record.dam_name}</strong>
                    <p className="text-xs text-secondary">{record.dam_breed}</p>
                    <span className="badge badge-warning" style={{ marginTop: 4 }}>Dam</span>
                  </div>
                </div>
                {record.ai_compatibility_score && (
                  <div style={{ marginTop: 16, padding: 12, background: 'var(--border-light)', borderRadius: 'var(--radius)' }}>
                    <span className="text-xs text-secondary">AI Compatibility: </span>
                    <strong style={{ color: record.ai_compatibility_score > 70 ? 'var(--success)' : 'var(--warning)' }}>{record.ai_compatibility_score}%</strong>
                    <span className="text-xs text-secondary" style={{ marginLeft: 12 }}>Risk: {record.genetic_risk_level}</span>
                  </div>
                )}
                {record.litter_size && <p className="text-sm" style={{ marginTop: 8 }}>Litter size: <strong>{record.litter_size}</strong></p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
