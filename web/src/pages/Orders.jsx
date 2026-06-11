import React, { useState, useEffect } from 'react';
import { FaShoppingBag } from 'react-icons/fa';
import api from '../services/api';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products/orders').then(r => { setOrders(r.data || []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">Track your purchases and sales</p>
        </div>

        {orders.length === 0 ? (
          <div className="empty-state"><FaShoppingBag size={48} /><h3>No orders yet</h3><p>Start shopping to see your orders here</p></div>
        ) : (
          <div>
            {orders.map(order => (
              <div key={order.id} className="card" style={{ padding: 20, marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <h4>{order.listing_title || order.product_name || 'Order'}</h4>
                    <p className="text-sm text-secondary">Seller: {order.seller_name} &middot; {new Date(order.created_at).toLocaleDateString()}</p>
                    <p className="text-sm">Quantity: {order.quantity} &middot; Total: <strong>${order.total_amount}</strong></p>
                  </div>
                  <span className={`badge badge-${order.status === 'completed' ? 'success' : order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'}`}>{order.status}</span>
                </div>
                {order.tracking_number && <p className="text-xs text-secondary" style={{ marginTop: 8 }}>Tracking: {order.tracking_number}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
