import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPaw, FaPlus } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function MyPets() {
  const { user } = useAuth();
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', species: 'dog', breed: '', gender: 'male', color: '', weight: '', description: '' });

  useEffect(() => {
    api.get('/pets', { params: { ownerId: user?.id } }).then(r => { setPets(r.data.pets || []); setLoading(false); }).catch(() => setLoading(false));
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/pets', form);
      toast.success('Pet added!');
      setShowForm(false);
      const { data } = await api.get('/pets', { params: { ownerId: user?.id } });
      setPets(data.pets || []);
      setForm({ name: '', species: 'dog', breed: '', gender: 'male', color: '', weight: '', description: '' });
    } catch { toast.error('Failed to add pet'); }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title">My Pets</h1>
            <p className="page-subtitle">Manage your pet profiles</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}><FaPlus /> Add Pet</button>
        </div>

        {showForm && (
          <div className="card" style={{ padding: 24, marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16 }}>Add New Pet</h3>
            <form onSubmit={handleCreate}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="input-group"><label>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="input-group"><label>Species</label>
                  <select value={form.species} onChange={e => setForm({ ...form, species: e.target.value })}>
                    <option value="dog">Dog</option><option value="cat">Cat</option><option value="bird">Bird</option><option value="fish">Fish</option><option value="rabbit">Rabbit</option>
                  </select>
                </div>
                <div className="input-group"><label>Breed</label><input value={form.breed} onChange={e => setForm({ ...form, breed: e.target.value })} /></div>
                <div className="input-group"><label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option value="male">Male</option><option value="female">Female</option>
                  </select>
                </div>
                <div className="input-group"><label>Color</label><input value={form.color} onChange={e => setForm({ ...form, color: e.target.value })} /></div>
                <div className="input-group"><label>Weight (kg)</label><input type="number" value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} /></div>
              </div>
              <div className="input-group"><label>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} /></div>
              <div style={{ display: 'flex', gap: 12 }}>
                <button type="submit" className="btn btn-primary">Save Pet</button>
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : pets.length === 0 ? (
          <div className="empty-state"><FaPaw size={48} /><h3>No pets yet</h3><p>Add your first pet to get started</p></div>
        ) : (
          <div className="grid grid-3">
            {pets.map(pet => (
              <Link to={`/pets/${pet.id}`} key={pet.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ height: 180, background: 'var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {pet.avatar_url ? <img src={pet.avatar_url} alt={pet.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <FaPaw size={48} style={{ color: 'var(--text-light)' }} />}
                </div>
                <div style={{ padding: 16 }}>
                  <h4>{pet.name}</h4>
                  <p className="text-sm text-secondary">{pet.breed} &middot; {pet.gender}</p>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                    {pet.vaccination_status === 'fully_vaccinated' && <span className="badge badge-success">Vaccinated</span>}
                    <span className="badge badge-primary">{pet.health_status}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
