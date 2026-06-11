import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPaw, FaSearch, FaFilter, FaHeart, FaMapMarkerAlt, FaCheckCircle, FaShieldAlt, FaStar } from 'react-icons/fa';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import './Marketplace.css';

export default function Marketplace() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ species: '', breed: '', minPrice: '', maxPrice: '', listingType: '', gender: '', isVaccinated: '' });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (filters.species) params.species = filters.species;
      if (filters.breed) params.breed = filters.breed;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.listingType) params.listingType = filters.listingType;
      if (filters.gender) params.gender = filters.gender;
      if (filters.isVaccinated) params.isVaccinated = filters.isVaccinated;
      if (search) params.breed = search;
      const { data } = await api.get('/marketplace', { params });
      setListings(data.listings || []);
      setTotal(data.total || 0);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { fetchListings(); }, [page, filters]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchListings(); };

  return (
    <div className="page marketplace-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Pet Marketplace</h1>
          <p className="page-subtitle">Find your perfect companion from verified sellers</p>
        </div>

        <div className="marketplace-layout">
          <aside className="filters-sidebar card">
            <h3><FaFilter /> Filters</h3>
            <div className="input-group">
              <label>Species</label>
              <select value={filters.species} onChange={e => setFilters({ ...filters, species: e.target.value })}>
                <option value="">All</option>
                <option value="dog">Dogs</option>
                <option value="cat">Cats</option>
                <option value="bird">Birds</option>
                <option value="fish">Fish</option>
                <option value="rabbit">Rabbits</option>
              </select>
            </div>
            <div className="input-group">
              <label>Listing Type</label>
              <select value={filters.listingType} onChange={e => setFilters({ ...filters, listingType: e.target.value })}>
                <option value="">All</option>
                <option value="sale">For Sale</option>
                <option value="adoption">For Adoption</option>
                <option value="breeding">For Breeding</option>
              </select>
            </div>
            <div className="input-group">
              <label>Gender</label>
              <select value={filters.gender} onChange={e => setFilters({ ...filters, gender: e.target.value })}>
                <option value="">All</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className="input-group">
              <label>Min Price</label>
              <input type="number" value={filters.minPrice} onChange={e => setFilters({ ...filters, minPrice: e.target.value })} placeholder="$0" />
            </div>
            <div className="input-group">
              <label>Max Price</label>
              <input type="number" value={filters.maxPrice} onChange={e => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="$10,000" />
            </div>
            <div className="input-group">
              <label className="checkbox-label">
                <input type="checkbox" checked={filters.isVaccinated === 'true'} onChange={e => setFilters({ ...filters, isVaccinated: e.target.checked ? 'true' : '' })} />
                Vaccinated Only
              </label>
            </div>
            <button className="btn btn-outline" style={{ width: '100%' }} onClick={() => setFilters({ species: '', breed: '', minPrice: '', maxPrice: '', listingType: '', gender: '', isVaccinated: '' })}>Clear Filters</button>
          </aside>

          <div className="marketplace-main">
            <form className="search-bar" onSubmit={handleSearch}>
              <FaSearch style={{ marginLeft: 16, color: '#9CA3AF' }} />
              <input placeholder="Search by breed, name..." value={search} onChange={e => setSearch(e.target.value)} />
              <button type="submit">Search</button>
            </form>

            <p className="results-count">{total} listings found</p>

            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : listings.length === 0 ? (
              <div className="empty-state">
                <FaPaw size={48} />
                <h3>No listings found</h3>
                <p>Try adjusting your filters</p>
              </div>
            ) : (
              <>
                <div className="grid grid-3">
                  {listings.map(listing => (
                    <Link to={`/marketplace/${listing.id}`} key={listing.id} className="pet-card card">
                      <div className="pet-card-image">
                        {listing.images?.[0] ? <img src={listing.images[0]} alt={listing.title} /> : <div className="pet-placeholder"><FaPaw /></div>}
                        <span className="pet-card-price">{listing.price > 0 ? formatINR(listing.price) : 'Free Adoption'}</span>
                        {listing.seller_verified === 'verified' && (
                          <span className="verified-badge-card" title="Verified Seller">
                            <FaShieldAlt />
                          </span>
                        )}
                        <button className="favorite-btn" onClick={e => e.preventDefault()}><FaHeart /></button>
                      </div>
                      <div className="pet-card-body">
                        <h4>{listing.title}</h4>
                        <p className="text-sm text-secondary">{listing.breed} &middot; {listing.gender} &middot; {listing.age_months ? `${listing.age_months} months` : 'Age unknown'}</p>
                        <div className="pet-card-meta">
                          <span className="text-xs text-secondary"><FaMapMarkerAlt /> {listing.location}</span>
                        </div>
                        <div className="pet-card-seller">
                          {listing.seller_verified === 'verified' && (
                            <span className="badge badge-success"><FaCheckCircle style={{ marginRight: 3 }} /> Verified Breeder</span>
                          )}
                          {listing.is_vaccinated && <span className="badge badge-primary">Vaccinated</span>}
                        </div>
                        {listing.seller_rating > 0 && (
                          <div className="pet-card-rating">
                            <FaStar style={{ color: '#F59E0B' }} />
                            <span>{parseFloat(listing.seller_rating).toFixed(1)}</span>
                            <span className="text-xs text-secondary">seller rating</span>
                          </div>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="pagination">
                  <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
                  <span>Page {page}</span>
                  <button className="btn btn-outline btn-sm" disabled={listings.length < 12} onClick={() => setPage(p => p + 1)}>Next</button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
