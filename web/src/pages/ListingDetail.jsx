import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FaPaw, FaMapMarkerAlt, FaHeart, FaShare, FaStar, FaCheckCircle, FaPhone, FaWhatsapp, FaShieldAlt, FaLock, FaTree, FaCreditCard } from 'react-icons/fa';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../utils/currency';
import UPIPayment from '../components/common/UPIPayment';
import PincodeValidator from '../components/common/PincodeValidator';
import './ListingDetail.css';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [lineage, setLineage] = useState(null);
  const [paymentStep, setPaymentStep] = useState(1);
  const [pincode, setPincode] = useState('');
  const [addressInfo, setAddressInfo] = useState(null);

  useEffect(() => {
    api.get(`/marketplace/${id}`).then(r => {
      setListing(r.data);
      setLoading(false);
      if (r.data.pet_id) {
        api.get(`/pets/${r.data.pet_id}/lineage`).then(lr => setLineage(lr.data)).catch(() => {});
      }
    }).catch(() => setLoading(false));
  }, [id]);

  const handleFavorite = async () => {
    if (!user) return toast.error('Please login to save favorites');
    try {
      await api.post(`/marketplace/${id}/favorite`);
      toast.success('Updated favorites');
    } catch { toast.error('Failed'); }
  };

  const handleBuyNow = () => {
    if (!user) return toast.error('Please login to purchase');
    setShowPayment(true);
  };

  const handleEscrowPayment = async () => {
    setPaymentStep(2);
    // Simulate Stripe payment processing
    setTimeout(() => {
      setPaymentStep(3);
      toast.success('Payment held in escrow! Funds will be released when you confirm delivery.');
    }, 2000);
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!listing) return <div className="empty-state"><h3>Listing not found</h3></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="listing-detail">
          <div className="listing-gallery">
            <div className="gallery-main">
              {listing.images?.[activeImage] ? (
                <img src={listing.images[activeImage]} alt={listing.title} />
              ) : (
                <div className="gallery-placeholder"><FaPaw size={80} /></div>
              )}
            </div>
            {listing.images?.length > 1 && (
              <div className="gallery-thumbs">
                {listing.images.map((img, i) => (
                  <img key={i} src={img} alt="" className={i === activeImage ? 'active' : ''} onClick={() => setActiveImage(i)} />
                ))}
              </div>
            )}
          </div>

          <div className="listing-info">
            <div className="listing-header">
              <div>
                <h1>{listing.title}</h1>
                <div className="listing-meta">
                  <span className="text-secondary">{listing.breed}</span>
                  <span className="text-secondary"><FaMapMarkerAlt /> {listing.location}</span>
                </div>
              </div>
              <div className="listing-actions">
                <button className="btn btn-outline btn-sm" onClick={handleFavorite}><FaHeart /> Save</button>
                <button className="btn btn-outline btn-sm"><FaShare /> Share</button>
              </div>
            </div>

            <div className="listing-price-section">
              <span className="listing-price">{listing.price > 0 ? formatINR(listing.price) : 'Free Adoption'}</span>
              <div className="listing-badges">
                {listing.is_vaccinated && <span className="badge badge-success"><FaCheckCircle /> Vaccinated</span>}
                {listing.is_verified && <span className="badge badge-primary"><FaCheckCircle /> Verified</span>}
              </div>
            </div>

            {/* Verified Breeder Banner */}
            {listing.seller_verified === 'verified' && (
              <div className="verified-seller-banner">
                <FaShieldAlt className="verified-icon" />
                <div>
                  <strong>Verified Breeder</strong>
                  <p>This seller has been verified with ID and Kennel Club certifications</p>
                </div>
              </div>
            )}

            <div className="listing-details-grid">
              <div className="detail-item"><span className="detail-label">Species</span><span>{listing.species}</span></div>
              <div className="detail-item"><span className="detail-label">Breed</span><span>{listing.breed}</span></div>
              <div className="detail-item"><span className="detail-label">Gender</span><span>{listing.gender}</span></div>
              <div className="detail-item"><span className="detail-label">Age</span><span>{listing.age_months ? `${listing.age_months} months` : 'Unknown'}</span></div>
            </div>

            <div className="listing-description">
              <h3>Description</h3>
              <p>{listing.description || 'No description provided.'}</p>
            </div>

            {/* Lineage Preview */}
            {lineage && (
              <div className="lineage-preview card" style={{ padding: 20, marginBottom: 20 }}>
                <div className="flex-between" style={{ marginBottom: 12 }}>
                  <h3><FaTree style={{ marginRight: 8 }} />Lineage Preview</h3>
                  <Link to={`/pets/${listing.pet_id}`} className="btn btn-outline btn-sm">View Full Tree</Link>
                </div>
                <div className="lineage-mini">
                  <div className="lineage-mini-node current">
                    <div className="avatar" style={{ background: '#4F46E5', color: 'white' }}>{listing.title?.[0]}</div>
                    <span>{listing.breed}</span>
                  </div>
                  {lineage.parents && (
                    <div className="lineage-mini-parents">
                      {lineage.parents.father && (
                        <div className="lineage-mini-node">
                          <div className="avatar avatar-sm" style={{ background: '#EEF2FF', color: '#4F46E5' }}>M</div>
                          <span>{lineage.parents.father.name || 'Father'}</span>
                        </div>
                      )}
                      {lineage.parents.mother && (
                        <div className="lineage-mini-node">
                          <div className="avatar avatar-sm" style={{ background: '#FCE7F3', color: '#EC4899' }}>F</div>
                          <span>{lineage.parents.mother.name || 'Mother'}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="seller-card card">
              <h3>Seller Information</h3>
              <div className="seller-info">
                <div className="avatar avatar-lg">{listing.seller_avatar ? <img src={listing.seller_avatar} alt="" /> : listing.seller_name?.[0]}</div>
                <div>
                  <h4>{listing.seller_name} {listing.seller_last_name}</h4>
                  {listing.seller_verified === 'verified' && <span className="badge badge-success"><FaShieldAlt style={{ marginRight: 4 }} />Verified Breeder</span>}
                  {listing.seller_rating > 0 && <div className="rating"><FaStar /> {parseFloat(listing.seller_rating).toFixed(1)} ({listing.seller_total_reviews} reviews)</div>}
                  {listing.business_name && <p className="text-sm text-secondary">{listing.business_name}</p>}
                  {listing.experience_years && <p className="text-sm text-secondary">{listing.experience_years} years experience</p>}
                </div>
              </div>
              <div className="seller-actions">
                <a href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi, I'm interested in ${listing.title} on PetSphere`)}`} target="_blank" rel="noopener noreferrer" className="btn btn-primary" style={{ background: '#25D366', borderColor: '#25D366' }}><FaWhatsapp /> WhatsApp</a>
                <button className="btn btn-outline"><FaPhone /> Call</button>
              </div>
            </div>

            {/* Buy Now / Escrow Payment */}
            {listing.price > 0 && listing.listing_type === 'sale' && (
              <div className="escrow-payment-section card" style={{ padding: 24, marginTop: 20 }}>
                <div className="flex-between" style={{ marginBottom: 16 }}>
                  <h3><FaLock style={{ marginRight: 8 }} />Secure Purchase</h3>
                  <span className="badge badge-success">Escrow Protected</span>
                </div>
                <div className="escrow-info">
                  <div className="escrow-step">
                    <span className="escrow-step-num">1</span>
                    <span>Payment held securely in escrow</span>
                  </div>
                  <div className="escrow-step">
                    <span className="escrow-step-num">2</span>
                    <span>Seller ships the pet to you</span>
                  </div>
                  <div className="escrow-step">
                    <span className="escrow-step-num">3</span>
                    <span>You confirm delivery, funds released</span>
                  </div>
                </div>
                <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 16 }} onClick={handleBuyNow}>
                  <FaCreditCard /> Buy Now for {formatINR(listing.price)}
                </button>
                <PincodeValidator value={pincode} onChange={setPincode} onValidate={setAddressInfo} />
              </div>
            )}

            {listing.reviews?.length > 0 && (
              <div className="listing-reviews">
                <h3>Reviews</h3>
                {listing.reviews.map(review => (
                  <div key={review.id} className="review-card card">
                    <div className="review-header">
                      <div className="avatar avatar-sm">{review.avatar_url ? <img src={review.avatar_url} alt="" /> : review.first_name?.[0]}</div>
                      <div>
                        <strong>{review.first_name} {review.last_name}</strong>
                        <div className="rating"><FaStar /> {review.rating}/5</div>
                      </div>
                    </div>
                    <p>{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Payment Modal with UPI */}
        {showPayment && (
          <div className="modal-overlay" onClick={() => setShowPayment(false)}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480, padding: 0 }}>
              <UPIPayment
                amount={listing.price}
                orderId={id}
                onSuccess={() => { setShowPayment(false); toast.success('Order placed successfully!'); }}
                onCancel={() => setShowPayment(false)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
