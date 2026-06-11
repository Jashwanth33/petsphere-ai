import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaPaw, FaEnvelope, FaLock } from 'react-icons/fa';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-header">
          <FaPaw className="auth-logo" />
          <h1>Welcome Back</h1>
          <p>Sign in to your PetSphere account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label><FaEnvelope /> Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="input-group">
            <label><FaLock /> Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" required />
          </div>
          <button type="submit" className="btn btn-primary btn-lg auth-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="auth-footer">
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
        <div className="auth-demo">
          <p className="text-sm text-secondary">Demo accounts:</p>
          <div className="demo-accounts">
            <button onClick={() => { setEmail('buyer@petsphere.com'); setPassword('password123'); }}>Buyer</button>
            <button onClick={() => { setEmail('john@petsphere.com'); setPassword('password123'); }}>Seller</button>
            <button onClick={() => { setEmail('dr.mike@petsphere.com'); setPassword('password123'); }}>Vet</button>
          </div>
        </div>
      </div>
    </div>
  );
}
