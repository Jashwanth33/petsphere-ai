import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaPaw, FaHeart, FaStethoscope, FaShoppingBag, FaUsers, FaSearch, FaRobot, FaShieldAlt, FaTree } from 'react-icons/fa';
import api from '../services/api';
import { formatINR } from '../utils/currency';
import './Home.css';

export default function Home() {
  const [listings, setListings] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/marketplace?limit=4').then(r => setListings(r.data.listings || [])).catch(() => {});
    api.get('/products?limit=4').then(r => setProducts(r.data.products || [])).catch(() => {});
  }, []);

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <h1>The Complete <span className="text-gradient">AI-Powered</span> Pet Ecosystem</h1>
            <p>Buy, sell, adopt, and care for your pets with the power of artificial intelligence. One platform for your entire pet journey.</p>
            <div className="hero-actions">
              <Link to="/marketplace" className="btn btn-primary btn-lg"><FaPaw /> Explore Marketplace</Link>
              <Link to="/ai/health" className="btn btn-outline btn-lg"><FaRobot /> Try AI Assistant</Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat"><strong>10K+</strong><span>Pets Listed</span></div>
              <div className="hero-stat"><strong>5K+</strong><span>Happy Owners</span></div>
              <div className="hero-stat"><strong>500+</strong><span>Verified Breeders</span></div>
              <div className="hero-stat"><strong>200+</strong><span>Veterinarians</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-card hero-card-1">
              <FaRobot className="hero-card-icon" />
              <h4>AI Health Assistant</h4>
              <p>Get instant health guidance for your pet</p>
            </div>
            <div className="hero-card hero-card-2">
              <FaTree className="hero-card-icon" />
              <h4>Pedigree Tracking</h4>
              <p>Complete family tree for your pets</p>
            </div>
            <div className="hero-card hero-card-3">
              <FaShieldAlt className="hero-card-icon" />
              <h4>Verified Breeders</h4>
              <p>Trusted sellers with certification</p>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2 className="section-title text-center">Everything Your Pet Needs</h2>
          <p className="section-subtitle text-center">From finding the perfect companion to keeping them healthy</p>
          <div className="features-grid">
            {[
              { icon: <FaPaw />, title: 'Pet Marketplace', desc: 'Buy, sell, or adopt pets from verified breeders and shelters.', link: '/marketplace' },
              { icon: <FaShoppingBag />, title: 'Pet Shop', desc: 'Food, accessories, clothing, and everything your pet needs.', link: '/products' },
              { icon: <FaHeart />, title: 'Health Records', desc: 'Track vaccinations, medical history, and growth milestones.', link: '/health' },
              { icon: <FaStethoscope />, title: 'Vet Consultations', desc: 'Book video or chat consultations with licensed veterinarians.', link: '/vets' },
              { icon: <FaRobot />, title: 'AI Health Assistant', desc: 'Get instant health guidance powered by artificial intelligence.', link: '/ai/health' },
              { icon: <FaUsers />, title: 'Pet Community', desc: 'Share photos, videos, and connect with fellow pet lovers.', link: '/community' },
              { icon: <FaTree />, title: 'Family Tree', desc: 'Track your pet lineage across generations with pedigree charts.', link: '/breeding' },
              { icon: <FaShieldAlt />, title: 'Fraud Prevention', desc: 'Verified sellers, escrow payments, and health certifications.', link: '/marketplace' },
            ].map((f, i) => (
              <Link to={f.link} key={i} className="feature-card card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="listings-section">
        <div className="container">
          <div className="flex-between" style={{ marginBottom: 24 }}>
            <div>
              <h2 className="section-title">Featured Pets</h2>
              <p className="text-secondary">Find your perfect companion</p>
            </div>
            <Link to="/marketplace" className="btn btn-outline">View All</Link>
          </div>
          <div className="grid grid-4">
            {listings.map(listing => (
              <Link to={`/marketplace/${listing.id}`} key={listing.id} className="pet-card card">
                <div className="pet-card-image">
                  {listing.images?.[0] ? <img src={listing.images[0]} alt={listing.title} /> : <div className="pet-placeholder"><FaPaw /></div>}
                  <span className="pet-card-price">{listing.price > 0 ? formatINR(listing.price) : 'Adopt'}</span>
                </div>
                <div className="pet-card-body">
                  <h4>{listing.title}</h4>
                  <p className="text-sm text-secondary">{listing.breed} &middot; {listing.location}</p>
                  <div className="pet-card-meta">
                    {listing.is_vaccinated && <span className="badge badge-success">Vaccinated</span>}
                    {listing.is_verified && <span className="badge badge-primary">Verified</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ai-section">
        <div className="container">
          <div className="ai-banner">
            <div className="ai-banner-text">
              <h2>AI-Powered Pet Care</h2>
              <p>Our advanced AI helps you make better decisions for your pet's health, nutrition, and wellbeing.</p>
              <div className="ai-features-list">
                <div className="ai-feature-item"><FaRobot /><span>Symptom Checker & Health Assistant</span></div>
                <div className="ai-feature-item"><FaRobot /><span>Food Safety Recognition</span></div>
                <div className="ai-feature-item"><FaRobot /><span>Breeding Compatibility Analysis</span></div>
                <div className="ai-feature-item"><FaRobot /><span>Diet & Nutrition Analyzer</span></div>
              </div>
              <Link to="/ai/health" className="btn btn-primary btn-lg">Try AI Tools</Link>
            </div>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="products-section">
          <div className="container">
            <div className="flex-between" style={{ marginBottom: 24 }}>
              <div>
                <h2 className="section-title">Pet Shop</h2>
                <p className="text-secondary">Quality products for your beloved pets</p>
              </div>
              <Link to="/products" className="btn btn-outline">View All</Link>
            </div>
            <div className="grid grid-4">
              {products.map(product => (
                <Link to={`/products/${product.id}`} key={product.id} className="product-card card">
                  <div className="product-card-image">
                    {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="pet-placeholder"><FaShoppingBag /></div>}
                    <span className="badge badge-primary product-category">{product.category}</span>
                  </div>
                  <div className="product-card-body">
                    <h4>{product.name}</h4>
                    <p className="product-brand text-sm text-secondary">{product.brand}</p>
                    <div className="product-card-footer">
                      <span className="product-price">{formatINR(product.price)}</span>
                      {product.rating > 0 && <span className="rating">★ {parseFloat(product.rating).toFixed(1)}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
