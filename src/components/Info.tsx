import React, { useState, useEffect } from 'react';
import { 
  Eye, 
  Search, 
  Star, 
  Zap, 
  Globe, 
  Clock,
  TrendingUp,
  Activity,
  Shield,
  Sparkles,
  Target,
  Navigation
} from 'lucide-react';
import './Info.css';

const Info: React.FC = () => {
  const [futureData, setFutureData] = useState({
    predictions: 0,
    scenarios: 0,
    accuracy: 0,
    lastUpdate: new Date(),
    dataQuality: 0,
    activeForecasts: 0,
    climateModels: 0,
    predictionHorizon: 0
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Simulate future prediction data
  const fetchFutureData = async () => {
    setIsRefreshing(true);
    try {
      console.log('🔮 Fetching future prediction data...');
      
      // Simulate future prediction data
      const newData = {
        predictions: 1247 + Math.floor(Math.random() * 500),
        scenarios: 8 + Math.floor(Math.random() * 4),
        accuracy: 87 + Math.random() * 12,
        lastUpdate: new Date(),
        dataQuality: 92 + Math.random() * 8,
        activeForecasts: 156 + Math.floor(Math.random() * 50),
        climateModels: 42 + Math.floor(Math.random() * 8),
        predictionHorizon: 75 + Math.floor(Math.random() * 25)
      };

      setFutureData(newData);
      console.log('✅ Future data updated:', newData);
    } catch (error) {
      console.error('❌ Error fetching future data:', error);
      setFutureData(prev => ({
        ...prev,
        lastUpdate: new Date(),
        dataQuality: 85
      }));
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    fetchFutureData();
  }, []);

  // Auto-refresh every 3 minutes
  useEffect(() => {
    const interval = setInterval(fetchFutureData, 3 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="eye-of-future-container">
        <div className="future-widget loading">
          <div className="loading-spinner"></div>
          <p>Initializing Eye of Future...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="eye-of-future-container">
      <div className="future-widget">
        {/* Header */}
        <div className="widget-header">
          <div className="header-left">
            <div className="eye-icon">
              <Eye size={28} />
            </div>
            <div className="header-text">
              <h2>👁️ Eye of Future</h2>
              <p>Predictive atmospheric modeling & climate forecasting</p>
            </div>
          </div>
          <div className="header-right">
            <button 
              className="refresh-btn"
              onClick={fetchFutureData}
              disabled={isRefreshing}
            >
              <Activity size={16} className={isRefreshing ? 'spinning' : ''} />
            </button>
            <div className="last-update">
              <Clock size={14} />
              <span>{futureData.lastUpdate.toLocaleTimeString()}</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="widget-content">
          {/* Prediction Overview */}
          <div className="prediction-section">
            <div className="prediction-grid">
              <div className="prediction-item">
                <div className="prediction-icon telescope">
                  <Search size={20} />
                </div>
                <div className="prediction-info">
                  <span className="prediction-label">Active Predictions</span>
                  <span className="prediction-value">{futureData.predictions.toLocaleString()}</span>
                </div>
              </div>
              
              <div className="prediction-item">
                <div className="prediction-icon star">
                  <Star size={20} />
                </div>
                <div className="prediction-info">
                  <span className="prediction-label">Climate Scenarios</span>
                  <span className="prediction-value">{futureData.scenarios}</span>
                </div>
              </div>
              
              <div className="prediction-item">
                <div className="prediction-icon target">
                  <Target size={20} />
                </div>
                <div className="prediction-info">
                  <span className="prediction-label">Accuracy Rate</span>
                  <span className="prediction-value">{futureData.accuracy.toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Future Forecasts */}
          <div className="forecasts-section">
            <h3>🔮 Future Forecasts</h3>
            <div className="forecasts-grid">
              <div className="forecast-card">
                <div className="forecast-header">
                  <Zap size={18} />
                  <span>Active Forecasts</span>
                </div>
                <div className="forecast-value">
                  <span className="value">{futureData.activeForecasts}</span>
                  <div className="trend">
                    <TrendingUp size={14} />
                    <span>+12 this hour</span>
                  </div>
                </div>
              </div>

              <div className="forecast-card">
                <div className="forecast-header">
                  <Globe size={18} />
                  <span>Climate Models</span>
                </div>
                <div className="forecast-value">
                  <span className="value">{futureData.climateModels}</span>
                  <div className="trend">
                    <Activity size={14} />
                    <span>Running</span>
                  </div>
                </div>
              </div>

              <div className="forecast-card">
                <div className="forecast-header">
                  <Navigation size={18} />
                  <span>Prediction Horizon</span>
                </div>
                <div className="forecast-value">
                  <span className="value">{futureData.predictionHorizon} years</span>
                  <div className="trend">
                    <Sparkles size={14} />
                    <span>Extended</span>
                  </div>
                </div>
              </div>

              <div className="forecast-card">
                <div className="forecast-header">
                  <Shield size={18} />
                  <span>Data Quality</span>
                </div>
                <div className="forecast-value">
                  <span className="value">{futureData.dataQuality.toFixed(1)}%</span>
                  <div className="trend">
                    <TrendingUp size={14} />
                    <span>+2.3%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Prediction Accuracy Bar */}
          <div className="accuracy-section">
            <div className="accuracy-header">
              <Target size={16} />
              <span>Prediction Accuracy Metrics</span>
            </div>
            <div className="accuracy-bar">
              <div 
                className="accuracy-fill" 
                style={{ width: `${futureData.accuracy}%` }}
              ></div>
            </div>
            <div className="accuracy-labels">
              <span>Low Confidence</span>
              <span>High Confidence</span>
            </div>
          </div>

          {/* Future Scenarios */}
          <div className="scenarios-section">
            <h3>🌍 Climate Scenarios</h3>
            <div className="scenarios-list">
              <div className="scenario-item optimistic">
                <div className="scenario-icon">🌱</div>
                <div className="scenario-info">
                  <span className="scenario-name">Optimistic (RCP2.6)</span>
                  <span className="scenario-desc">Low emissions, +1.5°C by 2100</span>
                </div>
                <div className="scenario-status active">Active</div>
              </div>
              
              <div className="scenario-item moderate">
                <div className="scenario-icon">⚖️</div>
                <div className="scenario-info">
                  <span className="scenario-name">Moderate (RCP4.5)</span>
                  <span className="scenario-desc">Medium emissions, +2.5°C by 2100</span>
                </div>
                <div className="scenario-status active">Active</div>
              </div>
              
              <div className="scenario-item pessimistic">
                <div className="scenario-icon">🔥</div>
                <div className="scenario-info">
                  <span className="scenario-name">Pessimistic (RCP8.5)</span>
                  <span className="scenario-desc">High emissions, +4.0°C by 2100</span>
                </div>
                <div className="scenario-status warning">Warning</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="widget-footer">
          <div className="footer-left">
            <Sparkles size={14} />
            <span>Future Vision Active</span>
          </div>
          <div className="footer-right">
            <span>Next prediction in 2:15</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Info;