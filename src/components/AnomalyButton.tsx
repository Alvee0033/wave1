import React, { useState, useEffect, useCallback } from 'react';
import { AlertTriangle, X, Settings, RefreshCw, Activity, MapPin, Clock, Satellite, Navigation } from 'lucide-react';
import { useApp } from '../context/AppContext';
import './AnomalyButton.css';

const AnomalyButton: React.FC = () => {
  const { state, dispatch } = useApp();
  const [anomalyCount, setAnomalyCount] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showTerraControls, setShowTerraControls] = useState(false);
  const [anomalies, setAnomalies] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch real NASA anomaly data based on selected parameters
  const fetchRealAnomalyData = useCallback(async () => {
    setIsLoading(true);
    try {
      // Use EONET API as primary source (more reliable than FIRMS)
      const timeframe = state.anomalyTimeframe || '24h';
      const anomalyType = state.anomalyType || 'all';
      
      console.log(`🌍 Fetching real NASA EONET data for ${timeframe}...`);
      
      // Build EONET URL with filters
      let eonetUrl = 'https://eonet.gsfc.nasa.gov/api/v3/events?limit=50&status=open';
      
      // Add category filter if not 'all'
      if (anomalyType !== 'all') {
        const categoryMap: Record<string, string> = {
          'fires': 'wildfires',
          'storms': 'severeStorms', 
          'volcanoes': 'volcanoes',
          'drought': 'drought',
          'floods': 'floods'
        };
        if (categoryMap[anomalyType]) {
          eonetUrl += `&category=${categoryMap[anomalyType]}`;
        }
      }
      
      // Add timeframe filtering (EONET doesn't have direct timeframe support, so we'll filter client-side)
      console.log(`Timeframe selected: ${timeframe}`);
      
      const response = await fetch(eonetUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (compatible; EarthDashboard/1.0)'
        },
        mode: 'cors'
      });
      
      console.log(`Response status: ${response.status}`);
      
      if (response.ok) {
        const eonetData = await response.json();
        const events = eonetData.events || [];
        console.log(`🌍 Processing ${events.length} real EONET events`);
        
        // Calculate timeframe cutoff date
        const now = new Date();
        const timeframeHours: Record<string, number> = {
          '24h': 24,
          '48h': 48,
          '7d': 168, // 7 days
          '30d': 720 // 30 days
        };
        const cutoffHours = timeframeHours[timeframe] || 24;
        const cutoffDate = new Date(now.getTime() - (cutoffHours * 60 * 60 * 1000));
        
        const realAnomalies = events.slice(0, 50).map((event: any, index: number) => {
          const geometry = event.geometry && event.geometry.length ? event.geometry[event.geometry.length - 1] : null;
          const coords = geometry && geometry.coordinates ? geometry.coordinates : null;
          const eventDate = geometry ? new Date(geometry.date) : new Date();
          
          // Filter by timeframe
          if (eventDate < cutoffDate) {
            return null;
          }
          
          if (coords && Array.isArray(coords) && coords.length >= 2) {
            const lat = coords[1];
            const lon = coords[0];
            const category = event.categories && event.categories[0] ? event.categories[0].title : 'Natural Event';
            const severity = event.categories && event.categories[0] ? 
              (event.categories[0].id === 'wildfires' ? 'High' : 
               event.categories[0].id === 'severeStorms' ? 'High' : 'Medium') : 'Low';
            
            return {
              id: `eonet_${event.id}_${Date.now()}`,
              type: category,
              location: `${lat.toFixed(4)}, ${lon.toFixed(4)}`,
              severity: severity,
              timestamp: eventDate,
              description: `NASA EONET event - ${event.title}`,
              confidence: severity === 'High' ? 85 : severity === 'Medium' ? 70 : 50,
              brightness: 0,
              satellite: 'EONET',
              frp: 0,
              daynight: 'D'
            };
          }
          return null;
        }).filter((anomaly: any) => anomaly !== null);
        
        setAnomalies(realAnomalies);
        setAnomalyCount(realAnomalies.length);
        console.log(`✅ Loaded ${realAnomalies.length} real EONET anomalies`);
        console.log('📊 Sample anomaly data:', realAnomalies.slice(0, 2));
      } else {
        setAnomalies([]);
        setAnomalyCount(0);
        console.log('Failed to fetch EONET data');
      }
    } catch (error) {
      console.error('Error fetching EONET data:', error);
      setAnomalies([]);
      setAnomalyCount(0);
    } finally {
      setIsLoading(false);
    }
  }, [state.anomalyTimeframe, state.anomalyType]);

  // Auto-fetch data when component mounts
  useEffect(() => {
    fetchRealAnomalyData();
  }, [fetchRealAnomalyData]);

  // Fetch real data when panel is expanded or settings change
  useEffect(() => {
    if (isExpanded) {
      fetchRealAnomalyData();
    }
  }, [isExpanded, fetchRealAnomalyData]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return '#ff4444';
      case 'Medium': return '#ffaa00';
      case 'Low': return '#44ff44';
      default: return '#888888';
    }
  };

  const dismissAnomaly = (id: number) => {
    setAnomalies(prev => prev.filter(anomaly => anomaly.id !== id));
    setAnomalyCount(prev => Math.max(0, prev - 1));
  };

  const flyToLocation = (latitude: number, longitude: number) => {
    console.log('🚀 Flying to location:', { latitude, longitude });
    // Dispatch action to fly camera to location
    dispatch({
      type: 'FLY_TO_LOCATION',
      payload: { latitude, longitude }
    });
  };

  return (
    <div className="anomaly-button-container">
      <div 
        className={`anomaly-button ${anomalyCount > 0 ? 'has-anomalies' : ''}`}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="anomaly-icon">
          <AlertTriangle size={20} />
        </div>
        {anomalyCount > 0 && (
          <div className="anomaly-counter">
            {anomalyCount}
          </div>
        )}
        {isLoading && (
          <div className="loading-indicator">
            <RefreshCw size={12} className="spinning" />
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="anomaly-panel">
          <div className="anomaly-header">
            <div className="anomaly-title">
              <Activity size={20} />
              <h3>Anomaly Detection</h3>
            </div>
            <div className="anomaly-header-controls">
              <span className="anomaly-count">{anomalies.length} Active</span>
              <button 
                className="terra-settings-btn"
                onClick={() => setShowTerraControls(!showTerraControls)}
                title="Settings"
              >
                <Settings size={16} />
              </button>
              <button 
                className="refresh-btn"
                onClick={fetchRealAnomalyData}
                title="Refresh Data"
                disabled={isLoading}
              >
                <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
              </button>
            </div>
          </div>

          {showTerraControls && (
            <div className="terra-controls">
              <div className="terra-control-group">
                <label>Time Frame:</label>
                <select 
                  value={state.anomalyTimeframe || '24h'} 
                  onChange={(e) => dispatch({ type: 'SET_ANOMALY_TIMEFRAME', payload: e.target.value })}
                >
                  <option value="24h">Last 24 hours</option>
                  <option value="48h">Last 48 hours</option>
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                </select>
              </div>
              
              <div className="terra-control-group">
                <label>Anomaly Type:</label>
                <select 
                  value={state.anomalyType || 'all'} 
                  onChange={(e) => dispatch({ type: 'SET_ANOMALY_TYPE', payload: e.target.value })}
                >
                  <option value="all">All Anomalies</option>
                  <option value="fires">Fires Only</option>
                  <option value="storms">Storms Only</option>
                  <option value="volcanoes">Volcanoes Only</option>
                  <option value="drought">Drought Only</option>
                  <option value="floods">Floods Only</option>
                </select>
              </div>
              
              <div className="terra-control-group">
                <label>Terra Product:</label>
                <select 
                  value={state.terraProduct || 'fires'} 
                  onChange={(e) => dispatch({ type: 'SET_TERRA_PRODUCT', payload: e.target.value })}
                >
                  <option value="fires">Fires (FIRMS)</option>
                  <option value="aerosol">Aerosol (AOD)</option>
                  <option value="snow">Snow Cover</option>
                  <option value="vegetation">Vegetation (NDVI)</option>
                  <option value="temperature">Land Temperature</option>
                </select>
              </div>
            </div>
          )}
          
          <div className="anomaly-list">
            {isLoading ? (
              <div className="loading-anomalies">
                <div className="loading-spinner"></div>
                <p>Fetching NASA data...</p>
                <span>Loading {state.anomalyTimeframe || '24h'} anomalies</span>
              </div>
            ) : anomalies.length === 0 ? (
              <div className="no-anomalies">
                <Activity size={32} />
                <p>No anomalies detected</p>
                <span>No NASA data available for selected timeframe</span>
              </div>
            ) : (
              anomalies.map(anomaly => (
                <div key={anomaly.id} className="anomaly-item">
                  <div className="anomaly-info">
                    <div className="anomaly-type">
                      <Activity size={16} />
                      <span>{anomaly.type}</span>
                      <span 
                        className="severity-badge"
                        style={{ backgroundColor: getSeverityColor(anomaly.severity) }}
                      >
                        {anomaly.severity}
                      </span>
                    </div>
                    <div className="anomaly-location">
                      <MapPin size={14} />
                      <span>{anomaly.location}</span>
                      <button 
                        className="fly-to-btn"
                        onClick={() => {
                          console.log('📍 Button clicked for anomaly:', anomaly.location);
                          const coords = anomaly.location.split(', ');
                          console.log('📍 Parsed coordinates:', coords);
                          if (coords.length === 2) {
                            const lat = parseFloat(coords[0]);
                            const lon = parseFloat(coords[1]);
                            console.log('📍 Parsed lat/lon:', { lat, lon });
                            flyToLocation(lat, lon);
                          } else {
                            console.error('❌ Invalid coordinate format:', anomaly.location);
                          }
                        }}
                        title="Fly to location on globe"
                      >
                        <Navigation size={14} />
                      </button>
                    </div>
                    <div className="anomaly-description">{anomaly.description}</div>
                    <div className="anomaly-details">
                      <span><Satellite size={12} /> {anomaly.satellite}</span>
                      <span>Confidence: {anomaly.confidence}%</span>
                    </div>
                    <div className="anomaly-time">
                      <Clock size={12} />
                      <span>{anomaly.timestamp.toLocaleString()}</span>
                    </div>
                  </div>
                  <button 
                    className="dismiss-btn"
                    onClick={() => dismissAnomaly(anomaly.id)}
                    title="Dismiss anomaly"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnomalyButton;
