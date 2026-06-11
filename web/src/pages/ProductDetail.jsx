import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { FaShoppingBag, FaStar, FaTruck, FaShieldAlt } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });

  useEffect(() => {
    api.get(`/products/${id}`).then(r => { setProduct(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const handleOrder = () => {
    if (!user) return toast.error('Please login to order');
    toast.success('Order feature coming soon!');
  };

  const handleReview = async (e) => {
    e.preventDefault();
    try {
      await api.post('/products/reviews', { productId: id, ...reviewForm });
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${id}`);
      setProduct(data);
      setReviewForm({ rating: 5, title: '', comment: '' });
    } catch { toast.error('Failed to submit review'); }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!product) return <div className="empty-state"><h3>Product not found</h3></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="listing-detail">
          <div className="listing-gallery">
            <div className="gallery-main">
              {product.images?.[0] ? <img src={product.images[0]} alt={product.name} /> : <div className="gallery-placeholder"><FaShoppingBag size={80} /></div>}
            </div>
          </div>
          <div className="listing-info">
            <h1>{product.name}</h1>
            <p className="text-secondary">{product.brand}</p>
            <div className="listing-price-section">
              <span className="listing-price">{formatINR(product.price)}</span>
              {product.rating > 0 && <span className="rating"><FaStar /> {parseFloat(product.rating).toFixed(1)} ({product.total_reviews} reviews)</span>}
            </div>
            <div className="listing-details-grid">
              <div className="detail-item"><span className="detail-label">Category</span><span style={{ textTransform: 'capitalize' }}>{product.category}</span></div>
              <div className="detail-item"><span className="detail-label">Brand</span><span>{product.brand}</span></div>
              <div className="detail-item"><span className="detail-label">Stock</span><span>{product.stock_quantity} available</span></div>
              <div className="detail-item"><span className="detail-label">For</span><span>{product.target_species?.join(', ')}</span></div>
            </div>
            <div className="listing-description">
              <h3>Description</h3>
              <p>{product.description || 'No description available.'}</p>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
              <input type="number" value={quantity} onChange={e => setQuantity(Math.max(1, parseInt(e.target.value) || 1))} min={1} max={product.stock_quantity} style={{ width: 80, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)' }} />
              <button className="btn btn-primary btn-lg" onClick={handleOrder} style={{ flex: 1 }}>Add to Cart - {formatINR(product.price * quantity)}</button>
            </div>
            <div style={{ display: 'flex', gap: 16, color: 'var(--text-secondary)', fontSize: 14 }}>
              <span><FaTruck /> Free shipping over $50</span>
              <span><FaShieldAlt /> Secure payment</span>
            </div>

            {user && (
              <form onSubmit={handleReview} style={{ marginTop: 32 }}>
                <h3>Write a Review</h3>
                <div className="input-group">
                  <label>Rating</label>
                  <select value={reviewForm.rating} onChange={e => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}>
                    {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} Star{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Title</label>
                  <input value={reviewForm.title} onChange={e => setReviewForm({ ...reviewForm, title: e.target.value })} />
                </div>
                <div className="input-group">
                  <label>Comment</label>
                  <textarea value={reviewForm.comment} onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} rows={3} />
                </div>
                <button type="submit" className="btn btn-primary">Submit Review</button>
              </form>
            )}

            {product.reviews?.length > 0 && (
              <div className="listing-reviews" style={{ marginTop: 24 }}>
                <h3>Reviews ({product.reviews.length})</h3>
                {product.reviews.map(r => (
                  <div key={r.id} className="review-card card">
                    <div className="review-header">
                      <div className="avatar avatar-sm">{r.first_name?.[0]}</div>
                      <div>
                        <strong>{r.first_name} {r.last_name}</strong>
                        <div className="rating"><FaStar /> {r.rating}/5</div>
                      </div>
                    </div>
                    {r.title && <strong>{r.title}</strong>}
                    <p>{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
