import React, { useState } from 'react';
import { FaMobile, FaCreditCard, FaUniversity, FaWallet, FaMoneyBillWave, FaCheckCircle, FaSpinner } from 'react-icons/fa';
import api from '../../services/api';
import toast from 'react-hot-toast';
import './UPIPayment.css';

export default function UPIPayment({ amount, orderId, onSuccess, onCancel }) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);

  const methods = [
    { id: 'upi', name: 'UPI', icon: <FaMobile />, desc: 'GPay, PhonePe, Paytm, BHIM', popular: true },
    { id: 'card', name: 'Card', icon: <FaCreditCard />, desc: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', name: 'Net Banking', icon: <FaUniversity />, desc: 'All major banks' },
    { id: 'wallet', name: 'Wallet', icon: <FaWallet />, desc: 'Paytm, Amazon Pay' },
  ];

  const formatINR = (val) => '₹' + val.toLocaleString('en-IN');

  const handlePay = async () => {
    setProcessing(true);
    try {
      const { data } = await api.post('/payments/create-order', { amount, orderId, paymentMethod: method });
      
      // Simulate payment processing
      setTimeout(async () => {
        try {
          await api.post('/payments/verify', {
            razorpayOrderId: data.orderId,
            razorpayPaymentId: `pay_${Date.now()}`,
            razorpaySignature: 'verified',
            orderId
          });
          toast.success('Payment successful!');
          onSuccess?.(data);
        } catch {
          toast.error('Payment verification failed');
        }
        setProcessing(false);
      }, 2000);
    } catch (err) {
      toast.error('Payment failed');
      setProcessing(false);
    }
  };

  const openUPIApp = () => {
    const upiUrl = `upi://pay?pa=petsphere@razorpay&pn=PetSphere&am=${amount}&cu=INR&tn=PetSphere Order`;
    window.location.href = upiUrl;
  };

  return (
    <div className="upi-payment">
      <div className="payment-header">
        <h3>Pay {formatINR(amount)}</h3>
        <span className="secure-badge">🔒 Secure Payment</span>
      </div>

      <div className="payment-methods">
        {methods.map(m => (
          <button
            key={m.id}
            className={`method-card ${method === m.id ? 'active' : ''}`}
            onClick={() => setMethod(m.id)}
          >
            <span className="method-icon">{m.icon}</span>
            <div className="method-info">
              <strong>{m.name}</strong>
              <span>{m.desc}</span>
            </div>
            {m.popular && <span className="popular-tag">Popular</span>}
            {method === m.id && <FaCheckCircle className="check-icon" />}
          </button>
        ))}
      </div>

      {method === 'upi' && (
        <div className="upi-section">
          <div className="upi-apps">
            <p className="upi-label">Pay with your UPI app</p>
            <div className="upi-app-buttons">
              {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                <button key={app} className="upi-app-btn" onClick={openUPIApp}>
                  {app === 'GPay' ? '🟢' : app === 'PhonePe' ? '🟣' : app === 'Paytm' ? '🔵' : '🟠'}
                  <span>{app}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="upi-id-section">
            <label>Or enter UPI ID</label>
            <input
              value={upiId}
              onChange={e => setUpiId(e.target.value)}
              placeholder="yourname@upi"
              className="upi-input"
            />
          </div>
        </div>
      )}

      {method === 'card' && (
        <div className="card-section">
          <div className="input-group">
            <label>Card Number</label>
            <input placeholder="1234 5678 9012 3456" maxLength={19} />
          </div>
          <div className="card-row">
            <div className="input-group">
              <label>Expiry</label>
              <input placeholder="MM/YY" maxLength={5} />
            </div>
            <div className="input-group">
              <label>CVV</label>
              <input placeholder="123" maxLength={3} type="password" />
            </div>
          </div>
        </div>
      )}

      {method === 'netbanking' && (
        <div className="netbanking-section">
          <select className="bank-select">
            <option>Select your bank</option>
            <option>HDFC Bank</option>
            <option>ICICI Bank</option>
            <option>State Bank of India</option>
            <option>Axis Bank</option>
            <option>Kotak Mahindra Bank</option>
            <option>Punjab National Bank</option>
            <option>Bank of Baroda</option>
          </select>
        </div>
      )}

      <button
        className="pay-button"
        onClick={handlePay}
        disabled={processing}
      >
        {processing ? (
          <><FaSpinner className="spin" /> Processing...</>
        ) : (
          <>Pay {formatINR(amount)}</>
        )}
      </button>

      <div className="payment-footer">
        <img src="https://razorpay.com/assets/razorpay-glyph.svg" alt="" style={{ height: 20 }} />
        <span>Powered by Razorpay</span>
      </div>
    </div>
  );
}
