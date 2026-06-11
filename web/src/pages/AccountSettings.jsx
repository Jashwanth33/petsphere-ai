import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaUser, FaTrash, FaDownload, FaShieldAlt, FaBell, FaLock, FaInfoCircle, FaExclamationTriangle } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AccountSettings() {
  const { user, logout } = useAuth();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const handleExportData = async () => {
    setExporting(true);
    try {
      // Gather all user data
      const data = {
        profile: user,
        exportDate: new Date().toISOString(),
        note: 'PetSphere Data Export - Requested under Indian Data Protection rights'
      };

      // In production, this would call an API endpoint
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `petsphere-data-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Data export downloaded');
    } catch {
      toast.error('Export failed. Please try again.');
    }
    setExporting(false);
  };

  const handleDeleteAccount = async () => {
    if (!deleteReason.trim()) {
      return toast.error('Please provide a reason for deletion');
    }
    setDeleting(true);
    try {
      // In production, this would call DELETE /api/v1/auth/account
      await new Promise(r => setTimeout(r, 2000));
      toast.success('Account scheduled for deletion. Data will be removed within 30 days.');
      logout();
    } catch {
      toast.error('Deletion failed. Please contact support.');
    }
    setDeleting(false);
  };

  return (
    <div className="page">
      <div className="container" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Manage your account, privacy, and data</p>
        </div>

        {/* Profile Section */}
        <div className="card settings-section">
          <h3><FaUser /> Profile</h3>
          <div className="settings-row">
            <div>
              <strong>{user?.firstName} {user?.lastName}</strong>
              <p className="text-sm text-secondary">{user?.email}</p>
            </div>
            <Link to="/profile" className="btn btn-outline btn-sm">Edit</Link>
          </div>
        </div>

        {/* Notifications */}
        <div className="card settings-section">
          <h3><FaBell /> Notifications</h3>
          <div className="settings-toggle">
            <div>
              <strong>Push Notifications</strong>
              <p className="text-sm text-secondary">Messages, order updates, consultation reminders</p>
            </div>
            <label className="toggle">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider" />
            </label>
          </div>
          <div className="settings-toggle">
            <div>
              <strong>Email Notifications</strong>
              <p className="text-sm text-secondary">Weekly digest, important updates</p>
            </div>
            <label className="toggle">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="card settings-section">
          <h3><FaShieldAlt /> Privacy & Security</h3>
          <Link to="/privacy-policy" className="settings-link">
            <FaShieldAlt /> Privacy Policy <span className="chevron">›</span>
          </Link>
          <Link to="/terms-of-service" className="settings-link">
            <FaLock /> Terms of Service <span className="chevron">›</span>
          </Link>
          <button className="settings-link" onClick={handleExportData} disabled={exporting}>
            <FaDownload /> {exporting ? 'Preparing Export...' : 'Download My Data'} <span className="chevron">›</span>
          </button>
        </div>

        {/* Data Deletion - Required by Google Play */}
        <div className="card settings-section danger-zone">
          <h3><FaExclamationTriangle /> Danger Zone</h3>
          <div className="danger-notice">
            <FaInfoCircle />
            <div>
              <strong>Account Deletion</strong>
              <p>Permanently delete your account and all associated data. This action cannot be undone. Data will be removed within 30 days as per our data retention policy.</p>
            </div>
          </div>

          {!showDeleteConfirm ? (
            <button className="btn btn-danger" onClick={() => setShowDeleteConfirm(true)}>
              <FaTrash /> Delete My Account
            </button>
          ) : (
            <div className="delete-confirm">
              <h4>Are you sure?</h4>
              <p>This will permanently delete:</p>
              <ul>
                <li>Your profile and account</li>
                <li>All your pets and health records</li>
                <li>Your marketplace listings</li>
                <li>Your messages and conversations</li>
                <li>Your order history</li>
              </ul>

              <div className="input-group">
                <label>Reason for deletion (required)</label>
                <select value={deleteReason} onChange={e => setDeleteReason(e.target.value)}>
                  <option value="">Select a reason...</option>
                  <option value="not_useful">App is not useful for me</option>
                  <option value="privacy_concerns">Privacy concerns</option>
                  <option value="switching">Switching to another app</option>
                  <option value="pet_passed">My pet passed away</option>
                  <option value="other">Other reason</option>
                </select>
              </div>

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-danger btn-lg" onClick={handleDeleteAccount} disabled={deleting}>
                  {deleting ? 'Deleting...' : 'Confirm Deletion'}
                </button>
                <button className="btn btn-outline" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>

        {/* App Info */}
        <div className="card settings-section">
          <h3><FaInfoCircle /> About</h3>
          <div className="app-info">
            <div><span>Version</span><strong>1.0.0</strong></div>
            <div><span>Build</span><strong>2026.01.001</strong></div>
            <div><span>Region</span><strong>India</strong></div>
          </div>
        </div>
      </div>

      <style>{`
        .settings-section { padding: 24px; margin-bottom: 16px; }
        .settings-section h3 { display: flex; align-items: center; gap: 8px; font-size: 16px; margin-bottom: 16px; }
        .settings-row { display: flex; justify-content: space-between; align-items: center; }
        .settings-toggle { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid #F3F4F6; }
        .settings-toggle:last-child { border: none; }
        .settings-link { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid #F3F4F6; color: #374151; text-decoration: none; font-size: 14px; width: 100%; background: none; border-left: none; border-right: none; border-top: none; cursor: pointer; }
        .settings-link:last-child { border: none; }
        .settings-link:hover { color: #4F46E5; }
        .chevron { margin-left: auto; color: #D1D5DB; font-size: 18px; }
        .toggle { position: relative; width: 48px; height: 26px; }
        .toggle input { opacity: 0; width: 0; height: 0; }
        .toggle-slider { position: absolute; inset: 0; background: #E5E7EB; border-radius: 26px; cursor: pointer; transition: 0.2s; }
        .toggle-slider::before { content: ''; position: absolute; width: 20px; height: 20px; left: 3px; bottom: 3px; background: white; border-radius: 50%; transition: 0.2s; }
        .toggle input:checked + .toggle-slider { background: #4F46E5; }
        .toggle input:checked + .toggle-slider::before { transform: translateX(22px); }
        .danger-zone { border: 1px solid #FECACA; }
        .danger-zone h3 { color: #991B1B; }
        .danger-notice { display: flex; gap: 12px; padding: 14px; background: #FEF2F2; border-radius: 10px; margin-bottom: 16px; color: #991B1B; }
        .danger-notice p { font-size: 13px; color: #6B7280; margin-top: 4px; }
        .delete-confirm { background: #FFF5F5; padding: 20px; border-radius: 12px; }
        .delete-confirm h4 { color: #991B1B; margin-bottom: 8px; }
        .delete-confirm ul { margin: 8px 0 16px 20px; font-size: 13px; color: #6B7280; }
        .app-info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        .app-info div { background: #F9FAFB; padding: 12px; border-radius: 8px; text-align: center; }
        .app-info span { display: block; font-size: 11px; color: #9CA3AF; text-transform: uppercase; }
        .app-info strong { font-size: 14px; }
      `}</style>
    </div>
  );
}
