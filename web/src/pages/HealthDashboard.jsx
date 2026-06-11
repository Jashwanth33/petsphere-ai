import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaPaw, FaStethoscope, FaSyringe } from 'react-icons/fa';
import api from '../services/api';

export default function HealthDashboard() {
  const [dashboard, setDashboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/health/dashboard').then(r => { setDashboard(r.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Health Dashboard</h1>
          <p className="page-subtitle">Monitor your pets' health records and vaccinations</p>
        </div>

        {dashboard.length === 0 ? (
          <div className="empty-state"><FaHeart size={48} /><h3>No pets found</h3><p>Add pets to track their health</p><Link to="/my-pets" className="btn btn-primary" style={{ marginTop: 16 }}>Add Pet</Link></div>
        ) : (
          <div className="grid grid-2">
            {dashboard.map(pet => (
              <div key={pet.id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 20 }}>
                  <div className="avatar avatar-lg" style={{ background: '#E0E7FF' }}>
                    {pet.avatar_url ? <img src={pet.avatar_url} alt="" /> : <FaPaw />}
                  </div>
                  <div>
                    <h3><Link to={`/pets/${pet.id}`}>{pet.name}</Link></h3>
                    <p className="text-sm text-secondary">{pet.breed} &middot; {pet.species}</p>
                    <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                      <span className={`badge badge-${pet.vaccination_status === 'fully_vaccinated' ? 'success' : 'warning'}`}>{pet.vaccination_status}</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div className="stat-card" style={{ padding: 16 }}>
                    <span className="stat-label">Total Health Cost</span>
                    <div className="stat-value" style={{ fontSize: 20 }}>${pet.totalHealthCost || 0}</div>
                  </div>
                  <div className="stat-card" style={{ padding: 16 }}>
                    <span className="stat-label">Upcoming Vaccinations</span>
                    <div className="stat-value" style={{ fontSize: 20 }}>{pet.upcomingVaccinations?.length || 0}</div>
                  </div>
                </div>

                <h4 style={{ marginBottom: 12 }}>Recent Records</h4>
                {pet.recentRecords?.length > 0 ? pet.recentRecords.map(record => (
                  <div key={record.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-light)' }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>{record.title}</strong>
                      <p className="text-xs text-secondary">{record.record_type} &middot; {new Date(record.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`badge badge-${record.record_type === 'vaccination' ? 'success' : 'primary'}`}>{record.record_type}</span>
                  </div>
                )) : <p className="text-sm text-secondary">No records yet</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
