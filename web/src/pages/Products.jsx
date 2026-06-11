import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaShoppingBag, FaSearch, FaStar } from 'react-icons/fa';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import './Products.css';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (category) params.category = category;
    if (search) params.search = search;
    api.get('/products', { params }).then(r => { setProducts(r.data.products || []); setLoading(false); }).catch(() => setLoading(false));
  }, [page, category]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); };

  const categories = [
    { key: '', label: 'All' },
    { key: 'food', label: 'Food' },
    { key: 'accessories', label: 'Accessories' },
    { key: 'clothing', label: 'Clothing' },
    { key: 'grooming', label: 'Grooming' },
    { key: 'toys', label: 'Toys' },
    { key: 'health', label: 'Health' },
    { key: 'beds', label: 'Beds' },
  ];

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Pet Shop</h1>
          <p className="page-subtitle">Food, accessories, clothing and more for your pets</p>
        </div>

        <form className="search-bar" onSubmit={handleSearch} style={{ marginBottom: 24 }}>
          <FaSearch style={{ marginLeft: 16, color: '#9CA3AF' }} />
          <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          <button type="submit">Search</button>
        </form>

        <div className="pill-tabs" style={{ marginBottom: 24 }}>
          {categories.map(c => (
            <button key={c.key} className={`pill-tab ${category === c.key ? 'active' : ''}`} onClick={() => { setCategory(c.key); setPage(1); }}>{c.label}</button>
          ))}
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-state"><FaShoppingBag size={48} /><h3>No products found</h3></div>
        ) : (
          <div className="grid grid-4">
            {products.map(product => (
              <Link to={`/products/${product.id}`} key={product.id} className="product-card card">
                <div className="product-card-image">
                  {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="pet-placeholder"><FaShoppingBag /></div>}
                  <span className="badge badge-primary product-category">{product.category}</span>
                </div>
                <div className="product-card-body">
                  <h4>{product.name}</h4>
                  <p className="text-sm text-secondary">{product.brand}</p>
                  <div className="product-card-footer">
                    <span className="product-price">{formatINR(product.price)}</span>
                    {product.rating > 0 && <span className="rating"><FaStar /> {parseFloat(product.rating).toFixed(1)}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        <div className="pagination">
          <button className="btn btn-outline btn-sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-outline btn-sm" disabled={products.length < 12} onClick={() => setPage(p => p + 1)}>Next</button>
        </div>
      </div>
    </div>
  );
}
