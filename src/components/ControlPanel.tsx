import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { format, subDays, addDays } from 'date-fns';
import { Calendar, ChevronLeft, ChevronRight, Settings, Satellite, Thermometer, Wind, Cloud, Sun } from 'lucide-react';
import './ControlPanel.css';

const ControlPanel: React.FC = () => {
  const { state, dispatch } = useApp();
  const [isExpanded, setIsExpanded] = useState(false);


  const handleDateChange = (newDate: Date) => {
    dispatch({ type: 'SET_DATE', payload: newDate });
  };

  const handlePreviousDay = () => {
    const newDate = subDays(state.selectedDate, 1);
    handleDateChange(newDate);
  };

  const handleNextDay = () => {
    const newDate = addDays(state.selectedDate, 1);
    handleDateChange(newDate);
  };

  const handleToday = () => {
    handleDateChange(new Date());
  };

  const toggleLayer = (layerId: string) => {
    dispatch({ type: 'TOGGLE_LAYER', payload: layerId });
  };

  const toggleAllLayers = () => {
    const allVisible = state.layers.every(layer => layer.visible);
    state.layers.forEach(layer => {
      if (layer.visible !== !allVisible) {
        dispatch({ type: 'TOGGLE_LAYER', payload: layer.id });
      }
    });
  };

  const getLayerIcon = (instrument: string) => {
    switch (instrument) {
      case 'MODIS': return <Satellite size={16} />;
      case 'ASTER': return <Thermometer size={16} />;
      case 'MOPITT': return <Wind size={16} />;
      case 'MISR': return <Cloud size={16} />;
      case 'CERES': return <Sun size={16} />;
      default: return <Satellite size={16} />;
    }
  };

  return (
    <div className={`control-panel ${isExpanded ? 'expanded' : ''}`}>
      <div className="panel-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="header-icon">
          <Settings size={20} />
        </div>
      </div>

      {isExpanded && (
        <div className="panel-content">
          {/* Date Controls */}
          <div className="control-section">
            <h4>Date Control</h4>
            <div className="date-controls">
              <button 
                className="date-btn"
                onClick={handlePreviousDay}
                title="Previous Day"
              >
                <ChevronLeft size={16} />
              </button>
              
              <div className="date-display">
                <input
                  type="date"
                  value={format(state.selectedDate, 'yyyy-MM-dd')}
                  onChange={(e) => handleDateChange(new Date(e.target.value))}
                  className="date-input"
                />
                <span className="date-text">
                  {format(state.selectedDate, 'MMM dd, yyyy')}
                </span>
              </div>
              
              <button 
                className="date-btn"
                onClick={handleNextDay}
                title="Next Day"
              >
                <ChevronRight size={16} />
              </button>
            </div>
            
            <button 
              className="today-btn"
              onClick={handleToday}
            >
              <Calendar size={16} />
              Today
            </button>
          </div>


          {/* Layer Controls */}
          <div className="control-section">
            <div className="section-header">
              <h4>Satellite Layers</h4>
              <button 
                className="toggle-all-btn"
                onClick={toggleAllLayers}
              >
                {state.layers.every(layer => layer.visible) ? 'Hide All' : 'Show All'}
              </button>
            </div>
            
            <div className="layers-list">
              {state.layers.map(layer => (
                <div 
                  key={layer.id} 
                  className={`layer-item ${layer.visible ? 'active' : ''}`}
                >
                  <div className="layer-info">
                    <span className="layer-icon">
                      {getLayerIcon(layer.instrument)}
                    </span>
                    <span className="layer-name">{layer.name}</span>
                  </div>
                  
                  <div className="layer-controls">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={layer.visible}
                        onChange={() => toggleLayer(layer.id)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Active Layers Summary */}
          {state.activeLayers.length > 0 && (
            <div className="control-section">
              <h4>Active Layers ({state.activeLayers.length})</h4>
              <div className="active-layers">
                {state.activeLayers.map(layerId => {
                  const layer = state.layers.find(l => l.id === layerId);
                  return layer ? (
                    <span key={layerId} className="active-layer-tag">
                      {getLayerIcon(layer.instrument)} {layer.name}
                    </span>
                  ) : null;
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ControlPanel;

