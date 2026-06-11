import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaPaw, FaHeart, FaTree, FaStethoscope } from 'react-icons/fa';
import PedigreeTree from '../components/common/PedigreeTree';
import api from '../services/api';
import toast from 'react-hot-toast';
import './PetProfile.css';

export default function PetProfile() {
  const { id } = useParams();
  const [pet, setPet] = useState(null);
  const [lineageTree, setLineageTree] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    api.get(`/pets/${id}`).then(r => { setPet(r.data); setLoading(false); }).catch(() => setLoading(false));
    api.get(`/pets/${id}/lineage`).then(r => setLineageTree(r.data)).catch(() => {});
  }, [id]);

  const handleVerifyLineage = () => {
    toast.success('Lineage verification request submitted. Our team will review the records.');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!pet) return <div className="empty-state"><h3>Pet not found</h3></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="pet-profile-header">
          <div className="pet-avatar-xl">
            {pet.avatar_url ? <img src={pet.avatar_url} alt={pet.name} /> : <FaPaw size={40} />}
          </div>
          <div className="pet-header-info">
            <h1>{pet.name}</h1>
            <p className="text-secondary">{pet.breed} &middot; {pet.species} &middot; {pet.gender}</p>
            <div className="pet-badges">
              {pet.vaccination_status === 'fully_vaccinated' && <span className="badge badge-success">Vaccinated</span>}
              <span className="badge badge-primary">{pet.health_status}</span>
              {pet.pedigree_number && <span className="badge badge-warning">Pedigree: {pet.pedigree_number}</span>}
            </div>
          </div>
        </div>

        <div className="pill-tabs" style={{ marginBottom: 24 }}>
          <button className={`pill-tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
          <button className={`pill-tab ${activeTab === 'lineage' ? 'active' : ''}`} onClick={() => setActiveTab('lineage')}>
            <FaTree style={{ marginRight: 6 }} />Family Tree
          </button>
          <button className={`pill-tab ${activeTab === 'health' ? 'active' : ''}`} onClick={() => setActiveTab('health')}>Health Records</button>
        </div>

        {activeTab === 'overview' && (
          <div className="pet-overview grid grid-2">
            <div className="card" style={{ padding: 24 }}>
              <h3>Basic Information</h3>
              <div className="pet-info-grid">
                <div className="info-row"><span>Species</span><strong>{pet.species}</strong></div>
                <div className="info-row"><span>Breed</span><strong>{pet.breed || 'Unknown'}</strong></div>
                <div className="info-row"><span>Gender</span><strong>{pet.gender}</strong></div>
                <div className="info-row"><span>Color</span><strong>{pet.color || 'Unknown'}</strong></div>
                <div className="info-row"><span>Birth Date</span><strong>{pet.birth_date ? new Date(pet.birth_date).toLocaleDateString() : 'Unknown'}</strong></div>
                <div className="info-row"><span>Weight</span><strong>{pet.weight ? `${pet.weight} kg` : 'Unknown'}</strong></div>
                <div className="info-row"><span>Height</span><strong>{pet.height ? `${pet.height} cm` : 'Unknown'}</strong></div>
                <div className="info-row"><span>Microchip</span><strong>{pet.microchip_id || 'Not registered'}</strong></div>
                {pet.registration_number && <div className="info-row"><span>Registration</span><strong>{pet.registration_number}</strong></div>}
              </div>
            </div>
            <div className="card" style={{ padding: 24 }}>
              <h3>Owner</h3>
              <Link to={`/users/${pet.owner_id}`} className="owner-link">
                <div className="avatar avatar-lg">{pet.owner_avatar ? <img src={pet.owner_avatar} alt="" /> : pet.owner_name?.[0]}</div>
                <div>
                  <strong>{pet.owner_name} {pet.owner_last_name}</strong>
                  <p className="text-sm text-secondary">View profile</p>
                </div>
              </Link>
              {pet.description && (
                <div style={{ marginTop: 16 }}>
                  <h4>About</h4>
                  <p className="text-secondary">{pet.description}</p>
                </div>
              )}

              {pet.offspring?.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <h4>Offspring ({pet.offspring.length})</h4>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                    {pet.offspring.map(o => (
                      <Link key={o.id} to={`/pets/${o.id}`} className="badge badge-primary" style={{ padding: '6px 12px' }}>
                        {o.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'lineage' && (
          <PedigreeTree
            lineage={lineageTree}
            petName={pet.name}
            onVerify={handleVerifyLineage}
          />
        )}

        {activeTab === 'health' && (
          <div>
            {pet.healthRecords?.length > 0 ? pet.healthRecords.map(record => (
              <div key={record.id} className="card" style={{ padding: 20, marginBottom: 12 }}>
                <div className="flex-between">
                  <div>
                    <h4>{record.title}</h4>
                    <p className="text-sm text-secondary">{record.record_type} &middot; {new Date(record.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`badge badge-${record.record_type === 'vaccination' ? 'success' : 'primary'}`}>{record.record_type}</span>
                </div>
                {record.description && <p className="text-sm" style={{ marginTop: 8 }}>{record.description}</p>}
              </div>
            )) : (
              <div className="empty-state"><FaStethoscope size={48} /><h3>No health records</h3><p>Add health records from the Health Dashboard</p></div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
