import React from 'react';
import CommunityFeed from '../components/common/CommunityFeed';

export default function Community() {
  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Pet Community</h1>
          <p className="page-subtitle">Share moments, tag your pets, and connect with pet lovers</p>
        </div>
        <CommunityFeed />
      </div>
    </div>
  );
}
