import React, { useState, useEffect } from 'react';
import { FaStethoscope, FaStar, FaMapMarkerAlt, FaCalendarAlt, FaVideo, FaComment, FaCheckCircle, FaHome, FaClock } from 'react-icons/fa';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';
import VetBookingCalendar from '../components/common/VetBookingCalendar';

export default function VetList() {
  const { user } = useAuth();
  const [vets, setVets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVet, setSelectedVet] = useState(null);
  const [filter, setFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');

  useEffect(() => {
    api.get('/vet').then(r => { setVets(r.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filteredVets = vets.filter(v => {
    const matchesSearch = !filter || 
      v.specialization?.toLowerCase().includes(filter.toLowerCase()) ||
      v.clinic_name?.toLowerCase().includes(filter.toLowerCase());
    
    const matchesService = !serviceFilter ||
      (serviceFilter === 'home_visit' && v.specialization?.toLowerCase().includes('home')) ||
      (serviceFilter === 'emergency' && v.is_available);
    
    return matchesSearch && matchesService;
  });

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Find Veterinarians</h1>
          <p className="page-subtitle">Book consultations with licensed veterinarians across India</p>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 250 }}>
            <input placeholder="Search by specialization or clinic..." value={filter} onChange={e => setFilter(e.target.value)} />
          </div>
          <div className="pill-tabs">
            <button className={`pill-tab ${serviceFilter === '' ? 'active' : ''}`} onClick={() => setServiceFilter('')}>All</button>
            <button className={`pill-tab ${serviceFilter === 'home_visit' ? 'active' : ''}`} onClick={() => setServiceFilter('home_visit')}>
              <FaHome style={{ marginRight: 4 }} /> Home Visit
            </button>
            <button className={`pill-tab ${serviceFilter === 'emergency' ? 'active' : ''}`} onClick={() => setServiceFilter('emergency')}>
              <FaClock style={{ marginRight: 4 }} /> 24/7 Emergency
            </button>
          </div>
        </div>

        {filteredVets.length === 0 ? (
          <div className="empty-state"><FaStethoscope size={48} /><h3>No veterinarians found</h3><p>Try a different search or filter</p></div>
        ) : (
          <div className="grid grid-3">
            {filteredVets.map(vet => (
              <div key={vet.user_id} className="card" style={{ padding: 24 }}>
                <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
                  <div className="avatar avatar-lg" style={{ background: '#4F46E5', color: 'white' }}>
                    {vet.first_name?.[0]}
                  </div>
                  <div>
                    <h4>Dr. {vet.first_name} {vet.last_name}</h4>
                    <p className="text-sm text-secondary">{vet.specialization}</p>
                    <div className="rating" style={{ marginTop: 4 }}>
                      <FaStar style={{ color: '#F59E0B' }} />
                      <span>{parseFloat(vet.rating || 0).toFixed(1)}</span>
                      <span className="text-xs text-secondary">({vet.total_consultations} consults)</span>
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 16 }}>
                  <p><FaMapMarkerAlt style={{ marginRight: 6 }} />{vet.clinic_name || 'Independent Practice'}</p>
                  <p style={{ marginLeft: 20 }}>{vet.clinic_address}</p>
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
                  <span className="badge badge-primary"><FaVideo style={{ marginRight: 4 }} /> Video</span>
                  <span className="badge badge-primary"><FaComment style={{ marginRight: 4 }} /> Chat</span>
                  {vet.is_available && <span className="badge badge-success"><FaCheckCircle style={{ marginRight: 4 }} /> Available</span>}
                  {vet.specialization?.toLowerCase().includes('home') && <span className="badge badge-warning"><FaHome style={{ marginRight: 4 }} /> Home Visit</span>}
                  {vet.is_available && <span className="badge" style={{ background: '#FEE2E2', color: '#991B1B' }}><FaClock style={{ marginRight: 4 }} /> 24/7</span>}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)' }}>{formatINR(vet.consultation_fee || 500)}</span>
                  <button className="btn btn-primary" onClick={() => setSelectedVet(vet)}>
                    <FaCalendarAlt /> Book Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedVet && (
          <div className="modal-overlay" onClick={() => setSelectedVet(null)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 700, padding: 0 }}>
              <VetBookingCalendar
                vet={selectedVet}
                onClose={() => setSelectedVet(null)}
                onBooked={() => setSelectedVet(null)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
