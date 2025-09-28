import React, { useState, useEffect } from 'react';
import { BarChart3, Map, TrendingUp, Globe, Eye, Download } from 'lucide-react';
import { AIResponse } from '../services/aiAgent';
import './AIVisualization.css';

interface AIVisualizationProps {
  aiResponse: AIResponse;
  onClose: () => void;
}

const AIVisualization: React.FC<AIVisualizationProps> = ({ aiResponse, onClose }) => {
  const [visualizationData, setVisualizationData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (aiResponse.visualization) {
      setVisualizationData(aiResponse.visualization);
    }
  }, [aiResponse]);

  const renderVisualization = () => {
    if (!visualizationData) {
      return (
        <div className="no-visualization">
          <Eye size={48} />
          <h3>No Visualization Available</h3>
          <p>This AI response doesn't include visualization data.</p>
        </div>
      );
    }

    switch (visualizationData.type) {
      case 'chart':
        return renderChart();
      case 'map':
        return renderMap();
      case 'timeline':
        return renderTimeline();
      case '3d':
        return render3D();
      default:
        return renderGeneric();
    }
  };

  const renderChart = () => {
    const config = visualizationData.config || {};
    
    return (
      <div className="chart-container">
        <div className="chart-header">
          <BarChart3 size={20} />
          <h3>Climate Data Chart</h3>
        </div>
        <div className="chart-content">
          <div className="chart-placeholder">
            <div className="chart-bars">
              {[65, 72, 68, 75, 80, 78, 82].map((height, index) => (
                <div 
                  key={index}
                  className="chart-bar"
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
            <div className="chart-labels">
              <span>2015</span>
              <span>2016</span>
              <span>2017</span>
              <span>2018</span>
              <span>2019</span>
              <span>2020</span>
              <span>2021</span>
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <div className="legend-color" style={{ backgroundColor: '#4ade80' }}></div>
              <span>Temperature (°C)</span>
            </div>
            <div className="legend-item">
              <div className="legend-color" style={{ backgroundColor: '#fbbf24' }}></div>
              <span>CO2 (ppm)</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderMap = () => {
    return (
      <div className="map-container">
        <div className="map-header">
          <Map size={20} />
          <h3>Global Climate Map</h3>
        </div>
        <div className="map-content">
          <div className="map-placeholder">
            <Globe size={64} />
            <div className="map-overlay">
              <div className="temperature-zones">
                <div className="zone arctic" style={{ top: '10%', left: '50%' }}>
                  <span>-20°C</span>
                </div>
                <div className="zone temperate" style={{ top: '40%', left: '30%' }}>
                  <span>15°C</span>
                </div>
                <div className="zone tropical" style={{ top: '70%', left: '60%' }}>
                  <span>28°C</span>
                </div>
              </div>
            </div>
          </div>
          <div className="map-legend">
            <div className="legend-scale">
              <div className="scale-item cold">Cold</div>
              <div className="scale-item moderate">Moderate</div>
              <div className="scale-item hot">Hot</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTimeline = () => {
    return (
      <div className="timeline-container">
        <div className="timeline-header">
          <TrendingUp size={20} />
          <h3>Climate Timeline</h3>
        </div>
        <div className="timeline-content">
          <div className="timeline-track">
            {[1950, 1970, 1990, 2010, 2030, 2050, 2070, 2090].map((year, index) => (
              <div key={year} className="timeline-point">
                <div className="point-indicator"></div>
                <div className="point-label">{year}</div>
                <div className="point-data">
                  <span>CO2: {280 + (year - 1950) * 1.5} ppm</span>
                  <span>Temp: {15 + (year - 2000) * 0.02}°C</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const render3D = () => {
    return (
      <div className="3d-container">
        <div className="3d-header">
          <Globe size={20} />
          <h3>3D Earth Visualization</h3>
        </div>
        <div className="3d-content">
          <div className="3d-placeholder">
            <Globe size={80} />
            <div className="3d-overlay">
              <div className="data-points">
                <div className="data-point" style={{ top: '30%', left: '40%' }}>
                  <div className="point-pulse"></div>
                  <span>Arctic</span>
                </div>
                <div className="data-point" style={{ top: '60%', left: '20%' }}>
                  <div className="point-pulse"></div>
                  <span>North America</span>
                </div>
                <div className="data-point" style={{ top: '70%', left: '70%' }}>
                  <div className="point-pulse"></div>
                  <span>Asia</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderGeneric = () => {
    return (
      <div className="generic-container">
        <div className="generic-header">
          <Eye size={20} />
          <h3>Data Visualization</h3>
        </div>
        <div className="generic-content">
          <div className="data-grid">
            <div className="grid-item">
              <div className="metric-value">2.1°C</div>
              <div className="metric-label">Temperature Rise</div>
            </div>
            <div className="grid-item">
              <div className="metric-value">420 ppm</div>
              <div className="metric-label">CO2 Concentration</div>
            </div>
            <div className="grid-item">
              <div className="metric-value">+3.2mm</div>
              <div className="metric-label">Sea Level Rise</div>
            </div>
            <div className="grid-item">
              <div className="metric-value">85%</div>
              <div className="metric-label">Confidence</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const handleDownload = () => {
    // Simulate data download
    const data = {
      aiResponse: aiResponse,
      visualization: visualizationData,
      timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-visualization-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ai-visualization-overlay">
      <div className="ai-visualization-modal">
        <div className="modal-header">
          <div className="modal-title">
            <Eye size={24} />
            <h2>AI-Powered Visualization</h2>
          </div>
          <div className="modal-actions">
            <button onClick={handleDownload} className="download-btn">
              <Download size={16} />
              Download
            </button>
            <button onClick={onClose} className="close-btn">
              ×
            </button>
          </div>
        </div>
        
        <div className="modal-content">
          <div className="ai-insight">
            <div className="insight-header">
              <span className="confidence-badge" style={{ 
                backgroundColor: aiResponse.confidence >= 0.8 ? '#4ade80' : 
                               aiResponse.confidence >= 0.6 ? '#fbbf24' : '#f87171'
              }}>
                {Math.round(aiResponse.confidence * 100)}% confidence
              </span>
              <span className="response-type">{aiResponse.type}</span>
            </div>
            <div className="insight-content">
              {aiResponse.content}
            </div>
          </div>
          
          <div className="visualization-section">
            {renderVisualization()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIVisualization;
