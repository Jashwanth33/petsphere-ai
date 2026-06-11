import React, { useState, useEffect } from 'react';
import { FaPlus, FaStore, FaChartLine } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function SellerDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');
  const [showListingForm, setShowListingForm] = useState(false);
  const [listingForm, setListingForm] = useState({ title: '', description: '', price: '', breed: '', species: 'dog', listingType: 'sale', gender: 'male', location: '' });

  useEffect(() => {
    Promise.all([
      api.get('/marketplace').then(r => setListings((r.data.listings || []).filter(l => l.seller_id === user?.id))),
      api.get('/products').then(r => setProducts((r.data.products || []).filter(p => p.seller_id === user?.id))),
      api.get('/products/orders', { params: { type: 'seller' } }).then(r => setOrders(r.data || [])),
    ]).then(() => setLoading(false)).catch(() => setLoading(false));
  }, [user]);

  const handleCreateListing = async (e) => {
    e.preventDefault();
    try {
      await api.post('/marketplace', listingForm);
      toast.success('Listing created!');
      setShowListingForm(false);
      const { data } = await api.get('/marketplace');
      setListings((data.listings || []).filter(l => l.seller_id === user?.id));
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="flex-between page-header">
          <div>
            <h1 className="page-title"><FaStore /> Seller Dashboard</h1>
            <p className="page-subtitle">Manage your listings and orders</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 24 }}>
          <div className="stat-card"><span className="stat-label">Active Listings</span><div className="stat-value">{listings.length}</div></div>
          <div className="stat-card"><span className="stat-label">Products</span><div className="stat-value">{products.length}</div></div>
          <div className="stat-card"><span className="stat-label">Orders</span><div className="stat-value">{orders.length}</div></div>
        </div>

        <div className="pill-tabs" style={{ marginBottom: 24 }}>
          <button className={`pill-tab ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>Pet Listings</button>
          <button className={`pill-tab ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>Products</button>
          <button className={`pill-tab ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>Orders</button>
        </div>

        {activeTab === 'listings' && (
          <div>
            <div className="flex-between" style={{ marginBottom: 16 }}>
              <h3>Pet Listings</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowListingForm(!showListingForm)}><FaPlus /> New Listing</button>
            </div>
            {showListingForm && (
              <div className="card" style={{ padding: 24, marginBottom: 16 }}>
                <form onSubmit={handleCreateListing}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div className="input-group"><label>Title</label><input value={listingForm.title} onChange={e => setListingForm({ ...listingForm, title: e.target.value })} required /></div>
                    <div className="input-group"><label>Price</label><input type="number" value={listingForm.price} onChange={e => setListingForm({ ...listingForm, price: e.target.value })} /></div>
                    <div className="input-group"><label>Species</label>
                      <select value={listingForm.species} onChange={e => setListingForm({ ...listingForm, species: e.target.value })}><option value="dog">Dog</option><option value="cat">Cat</option><option value="bird">Bird</option></select>
                    </div>
                    <div className="input-group"><label>Breed</label><input value={listingForm.breed} onChange={e => setListingForm({ ...listingForm, breed: e.target.value })} /></div>
                    <div className="input-group"><label>Type</label>
                      <select value={listingForm.listingType} onChange={e => setListingForm({ ...listingForm, listingType: e.target.value })}><option value="sale">Sale</option><option value="adoption">Adoption</option><option value="breeding">Breeding</option></select>
                    </div>
                    <div className="input-group"><label>Location</label><input value={listingForm.location} onChange={e => setListingForm({ ...listingForm, location: e.target.value })} /></div>
                  </div>
                  <div className="input-group"><label>Description</label><textarea value={listingForm.description} onChange={e => setListingForm({ ...listingForm, description: e.target.value })} rows={3} /></div>
                  <button type="submit" className="btn btn-primary">Create Listing</button>
                </form>
              </div>
            )}
            {listings.length === 0 ? <p className="text-secondary">No listings yet</p> : (
              <div className="grid grid-3">
                {listings.map(l => (
                  <div key={l.id} className="card" style={{ padding: 16 }}>
                    <h4>{l.title}</h4>
                    <p className="text-sm text-secondary">{l.breed} &middot; {l.species}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{l.price > 0 ? `$${l.price}` : 'Free'}</span>
                      <span className={`badge badge-${l.status === 'active' ? 'success' : 'warning'}`}>{l.status}</span>
                    </div>
                    <p className="text-xs text-secondary" style={{ marginTop: 8 }}>{l.views || 0} views &middot; {l.favorites || 0} saves</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div>
            <h3 style={{ marginBottom: 16 }}>Products</h3>
            {products.length === 0 ? <p className="text-secondary">No products yet</p> : (
              <div className="grid grid-3">
                {products.map(p => (
                  <div key={p.id} className="card" style={{ padding: 16 }}>
                    <h4>{p.name}</h4>
                    <p className="text-sm text-secondary">{p.brand} &middot; {p.category}</p>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>${p.price}</span>
                      <span className="text-sm text-secondary">{p.stock_quantity} in stock</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <div>
            <h3 style={{ marginBottom: 16 }}>Orders</h3>
            {orders.length === 0 ? <p className="text-secondary">No orders yet</p> : (
              <div>
                {orders.map(o => (
                  <div key={o.id} className="card" style={{ padding: 16, marginBottom: 12 }}>
                    <div className="flex-between">
                      <div>
                        <strong>{o.listing_title || o.product_name}</strong>
                        <p className="text-sm text-secondary">Buyer: {o.buyer_name} &middot; ${o.total_amount}</p>
                      </div>
                      <span className={`badge badge-${o.status === 'completed' ? 'success' : o.status === 'cancelled' ? 'danger' : 'warning'}`}>{o.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
