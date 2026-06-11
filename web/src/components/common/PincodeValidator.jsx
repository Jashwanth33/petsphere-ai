import React, { useState } from 'react';
import { FaMapMarkerAlt, FaCheckCircle, FaSpinner, FaTimesCircle } from 'react-icons/fa';
import api from '../../services/api';
import './PincodeValidator.css';

export default function PincodeValidator({ value, onChange, onValidate }) {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = async (pincode) => {
    if (!pincode || pincode.length !== 6) {
      setStatus(null);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get(`/validate-pincode/${pincode}`);
      setStatus(data);
      onValidate?.(data);
    } catch {
      setStatus({ valid: false, error: 'Validation failed' });
    }
    setLoading(false);
  };

  return (
    <div className="pincode-validator">
      <label className="pincode-label">
        <FaMapMarkerAlt /> Delivery Pincode
      </label>
      <div className="pincode-input-wrapper">
        <input
          type="text"
          value={value}
          onChange={e => {
            const val = e.target.value.replace(/\D/g, '').slice(0, 6);
            onChange?.(val);
            if (val.length === 6) validate(val);
            else setStatus(null);
          }}
          placeholder="Enter 6-digit pincode"
          className="pincode-input"
          maxLength={6}
        />
        <div className="pincode-status">
          {loading && <FaSpinner className="spin" />}
          {status?.valid && <FaCheckCircle className="status-success" />}
          {status && !status.valid && <FaTimesCircle className="status-error" />}
        </div>
      </div>
      {status?.valid && (
        <div className="pincode-result success">
          <span>📍 {status.stateName}</span>
          <span className="delivery-est">Delivery available</span>
        </div>
      )}
      {status && !status.valid && (
        <div className="pincode-result error">
          <span>{status.error}</span>
        </div>
      )}
    </div>
  );
}
