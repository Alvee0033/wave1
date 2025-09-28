import React from 'react';
import './LoadingScreen.css';

const LoadingScreen: React.FC = () => {
  return (
    <div className="loading-screen">
      <div className="loading-content">
        <div className="earth-loader">
          <div className="earth-sphere">
            <div className="earth-surface"></div>
            <div className="earth-atmosphere"></div>
          </div>
        </div>
        
        <div className="loading-text">
          <h1>🌍 Earth Dashboard</h1>
          <p>Initializing 3D Globe & Satellite Data...</p>
        </div>
        
        <div className="loading-progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
          <div className="loading-steps">
            <div className="step active">
              <span className="step-icon">🛰️</span>
              <span>Loading Cesium 3D Engine</span>
            </div>
            <div className="step">
              <span className="step-icon">📡</span>
              <span>Connecting to NASA APIs</span>
            </div>
            <div className="step">
              <span className="step-icon">🤖</span>
              <span>Initializing AI Systems</span>
            </div>
            <div className="step">
              <span className="step-icon">✅</span>
              <span>Ready to Explore</span>
            </div>
          </div>
        </div>
        
        <div className="loading-features">
          <h3>🚀 Features Loading:</h3>
          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">🌍</span>
              <span>3D Interactive Globe</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🛰️</span>
              <span>NASA Satellite Layers</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🤖</span>
              <span>AI Data Assistant</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📊</span>
              <span>Live Data Dashboard</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔬</span>
              <span>Anomaly Detection</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📚</span>
              <span>Data Pedia Learning</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;

