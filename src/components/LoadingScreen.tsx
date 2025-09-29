import React from 'react';
import './LoadingScreen.css';

const LoadingScreen: React.FC = () => {
  return (
    <div className="wave-loading-screen">
      <div className="wave-container">
        {/* WAVE Logo */}
        <div className="wave-logo">
          <div className="wave-text">WAVE</div>
          <div className="wave-subtitle">Earth Intelligence Platform</div>
        </div>
        
        {/* Minimal Loading Animation */}
        <div className="wave-loader">
          <div className="wave-circle">
            <div className="wave-inner"></div>
          </div>
          <div className="wave-pulse"></div>
        </div>
        
        {/* Loading Status */}
        <div className="wave-status">
          <div className="status-text">Initializing Terra AI...</div>
          <div className="wave-dots">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;

