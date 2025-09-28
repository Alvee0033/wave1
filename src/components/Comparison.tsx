import React, { useState, useEffect, useRef } from 'react';
import './Comparison.css';

const Comparison: React.FC = () => {
  const [selectedYear1, setSelectedYear1] = useState(1950);
  const [selectedYear2, setSelectedYear2] = useState(2025);
  const [isPlaying, setIsPlaying] = useState(false);
  const cesiumContainer1 = useRef<HTMLDivElement>(null);
  const cesiumContainer2 = useRef<HTMLDivElement>(null);
  const viewer1Ref = useRef<any>(null);
  const viewer2Ref = useRef<any>(null);

  // Atmospheric data calculation
  const getAtmosphereDataForYear = (year: number) => {
    const baseCO2 = 280; // Pre-industrial CO2 levels
    const currentCO2 = 420; // Current CO2 levels
    
    let co2Level = baseCO2;
    let temperature = 0;
    let iceSheet = 100;
    let seaLevel = 0;

    if (year <= 2025) {
      // Historical data (1950-2025)
      const progress = (year - 1950) / (2025 - 1950);
      co2Level = baseCO2 + (currentCO2 - baseCO2) * progress;
      temperature = (co2Level - baseCO2) * 0.015;
      iceSheet = Math.max(0, 100 - ((co2Level - baseCO2) / 2));
      seaLevel = (co2Level - baseCO2) * 0.5;
    } else {
      // Projected data (2025-2100)
      const progress = (year - 2025) / (2100 - 2025);
      co2Level = currentCO2 + (600 - currentCO2) * progress;
      temperature = (co2Level - baseCO2) * 0.015;
      iceSheet = Math.max(0, 100 - ((co2Level - baseCO2) / 2));
      seaLevel = (co2Level - baseCO2) * 0.5;
    }

    return {
      co2: Math.round(co2Level),
      temperature: Math.round(temperature * 100) / 100,
      iceSheet: Math.round(iceSheet * 10) / 10,
      seaLevel: Math.round(seaLevel * 100) / 100
    };
  };

  // Initialize Cesium viewers
  useEffect(() => {
    const initializeCesium = async () => {
      if (typeof window !== 'undefined' && window.Cesium) {
        // Initialize first viewer
        if (cesiumContainer1.current && !viewer1Ref.current) {
          viewer1Ref.current = new window.Cesium.Viewer(cesiumContainer1.current, {
            terrainProvider: window.Cesium.createWorldTerrain(),
            imageryProvider: new window.Cesium.ArcGisMapServerImageryProvider({
              url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'
            }),
            skyBox: new window.Cesium.SkyBox({
              sources: {
                positiveX: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_px.jpg',
                negativeX: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_mx.jpg',
                positiveY: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_py.jpg',
                negativeY: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_my.jpg',
                positiveZ: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_pz.jpg',
                negativeZ: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_mz.jpg'
              }
            }),
            homeButton: false,
            sceneModePicker: false,
            baseLayerPicker: false,
            navigationHelpButton: false,
            animation: false,
            timeline: false,
            fullscreenButton: false,
            vrButton: false,
            geocoder: false,
            infoBox: false,
            selectionIndicator: false
          });

          // Add CO2 visualization for first viewer
          updateCO2Visualization(viewer1Ref.current, selectedYear1);
        }

        // Initialize second viewer
        if (cesiumContainer2.current && !viewer2Ref.current) {
          viewer2Ref.current = new window.Cesium.Viewer(cesiumContainer2.current, {
            terrainProvider: window.Cesium.createWorldTerrain(),
            imageryProvider: new window.Cesium.ArcGisMapServerImageryProvider({
              url: 'https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer'
            }),
            skyBox: new window.Cesium.SkyBox({
              sources: {
                positiveX: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_px.jpg',
                negativeX: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_mx.jpg',
                positiveY: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_py.jpg',
                negativeY: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_my.jpg',
                positiveZ: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_pz.jpg',
                negativeZ: 'https://cesium.com/downloads/cesiumjs/releases/1.133/Build/Cesium/Assets/Textures/SkyBox/tycho2t3_80_mz.jpg'
              }
            }),
            homeButton: false,
            sceneModePicker: false,
            baseLayerPicker: false,
            navigationHelpButton: false,
            animation: false,
            timeline: false,
            fullscreenButton: false,
            vrButton: false,
            geocoder: false,
            infoBox: false,
            selectionIndicator: false
          });

          // Add CO2 visualization for second viewer
          updateCO2Visualization(viewer2Ref.current, selectedYear2);
        }
      }
    };

    initializeCesium();
  }, []);

  // Update CO2 visualization based on year
  const updateCO2Visualization = (viewer: any, year: number) => {
    if (!viewer) return;

    // Clear existing CO2 entities
    viewer.entities.removeAll();

    const data = getAtmosphereDataForYear(year);
    const intensity = Math.min(1, (data.co2 - 280) / 320);

    // Create CO2 regions based on intensity
    const co2Regions = [
      // High CO2 regions (red/orange)
      { name: 'US East Coast High CO2', coords: window.Cesium.Rectangle.fromDegrees(-100, 25, -70, 50), color: '#ff0000', concentration: `${data.co2} ppm` },
      { name: 'Europe High CO2', coords: window.Cesium.Rectangle.fromDegrees(-10, 35, 40, 60), color: '#ff4400', concentration: `${data.co2} ppm` },
      { name: 'China High CO2', coords: window.Cesium.Rectangle.fromDegrees(100, 20, 140, 50), color: '#ff6600', concentration: `${data.co2} ppm` },
      
      // Medium CO2 regions (yellow/orange)
      { name: 'North America Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(-140, 30, -100, 60), color: '#ffaa00', concentration: `${Math.round(data.co2 * 0.8)} ppm` },
      { name: 'Asia Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(60, 10, 100, 40), color: '#ffaa00', concentration: `${Math.round(data.co2 * 0.8)} ppm` },
      
      // Low CO2 regions (green/blue)
      { name: 'Oceans Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-180, -60, 180, -30), color: '#00ff88', concentration: `${Math.round(data.co2 * 0.6)} ppm` },
      { name: 'Arctic Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-180, 60, 180, 90), color: '#0088ff', concentration: `${Math.round(data.co2 * 0.7)} ppm` }
    ];

    co2Regions.forEach((region, index) => {
      viewer.entities.add({
        name: `${region.name}: ${region.concentration}`,
        rectangle: {
          coordinates: region.coords,
          material: new window.Cesium.ColorMaterialProperty(
            window.Cesium.Color.fromCssColorString(region.color).withAlpha(0.7)
          ),
          outline: false
        }
      });
    });

    // Add atmospheric plumes
    const plumePositions = [
      { lon: -74, lat: 40, name: 'New York' },
      { lon: 0, lat: 51, name: 'London' },
      { lon: 116, lat: 40, name: 'Beijing' },
      { lon: 139, lat: 35, name: 'Tokyo' }
    ];

    plumePositions.forEach((plume, index) => {
      viewer.entities.add({
        name: `CO2 Plume - ${plume.name}`,
        position: window.Cesium.Cartesian3.fromDegrees(plume.lon, plume.lat, 0),
        ellipse: {
          semiMajorAxis: 500000 * intensity,
          semiMinorAxis: 500000 * intensity,
          material: new window.Cesium.ColorMaterialProperty(
            window.Cesium.Color.fromCssColorString('#ff0000').withAlpha(0.6)
          ),
          outline: false
        }
      });
    });
  };

  // Update visualizations when years change
  useEffect(() => {
    if (viewer1Ref.current) {
      updateCO2Visualization(viewer1Ref.current, selectedYear1);
    }
  }, [selectedYear1]);

  useEffect(() => {
    if (viewer2Ref.current) {
      updateCO2Visualization(viewer2Ref.current, selectedYear2);
    }
  }, [selectedYear2]);

  const handleYearChange = (year: number, viewer: 1 | 2) => {
    if (viewer === 1) {
      setSelectedYear1(year);
    } else {
      setSelectedYear2(year);
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const resetComparison = () => {
    setSelectedYear1(1950);
    setSelectedYear2(2025);
    setIsPlaying(false);
  };

  const data1 = getAtmosphereDataForYear(selectedYear1);
  const data2 = getAtmosphereDataForYear(selectedYear2);

  return (
    <div className="comparison-container">
      <div className="comparison-header">
        <h1>🌍 Earth Comparison Dashboard</h1>
        <p>Compare Earth's atmosphere across different time periods</p>
      </div>

      <div className="earth-models-container">
        {/* First Earth Model */}
        <div className="earth-model-box">
          <div className="model-header">
            <h2>🌍 Earth Model 1</h2>
            <div className="year-display">{selectedYear1}</div>
          </div>
          <div className="cesium-container" ref={cesiumContainer1}></div>
          <div className="model-data">
            <div className="data-grid">
              <div className="data-item">
                <span className="data-label">CO₂ Level</span>
                <span className="data-value">{data1.co2} ppm</span>
              </div>
              <div className="data-item">
                <span className="data-label">Temperature</span>
                <span className="data-value">+{data1.temperature}°C</span>
              </div>
              <div className="data-item">
                <span className="data-label">Ice Sheets</span>
                <span className="data-value">{data1.iceSheet}%</span>
              </div>
              <div className="data-item">
                <span className="data-label">Sea Level</span>
                <span className="data-value">+{data1.seaLevel}m</span>
              </div>
            </div>
          </div>
        </div>

        {/* VS Indicator */}
        <div className="vs-section">
          <div className="vs-indicator">
            <div className="vs-circle">
              <span>VS</span>
            </div>
          </div>
          
          <div className="difference-panel">
            <h3>📊 Differences</h3>
            <div className="difference-grid">
              <div className="diff-item">
                <span className="diff-label">CO₂ Change</span>
                <span className={`diff-value ${data2.co2 - data1.co2 > 0 ? 'increase' : 'decrease'}`}>
                  {data2.co2 - data1.co2 > 0 ? '+' : ''}{data2.co2 - data1.co2} ppm
                </span>
              </div>
              <div className="diff-item">
                <span className="diff-label">Temperature</span>
                <span className={`diff-value ${data2.temperature - data1.temperature > 0 ? 'increase' : 'decrease'}`}>
                  {data2.temperature - data1.temperature > 0 ? '+' : ''}{(data2.temperature - data1.temperature).toFixed(2)}°C
                </span>
              </div>
              <div className="diff-item">
                <span className="diff-label">Ice Sheets</span>
                <span className={`diff-value ${data2.iceSheet - data1.iceSheet < 0 ? 'decrease' : 'increase'}`}>
                  {data2.iceSheet - data1.iceSheet > 0 ? '+' : ''}{(data2.iceSheet - data1.iceSheet).toFixed(1)}%
                </span>
              </div>
              <div className="diff-item">
                <span className="diff-label">Sea Level</span>
                <span className={`diff-value ${data2.seaLevel - data1.seaLevel > 0 ? 'increase' : 'decrease'}`}>
                  {data2.seaLevel - data1.seaLevel > 0 ? '+' : ''}{(data2.seaLevel - data1.seaLevel).toFixed(2)}m
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Second Earth Model */}
        <div className="earth-model-box">
          <div className="model-header">
            <h2>🌍 Earth Model 2</h2>
            <div className="year-display">{selectedYear2}</div>
          </div>
          <div className="cesium-container" ref={cesiumContainer2}></div>
          <div className="model-data">
            <div className="data-grid">
              <div className="data-item">
                <span className="data-label">CO₂ Level</span>
                <span className="data-value">{data2.co2} ppm</span>
              </div>
              <div className="data-item">
                <span className="data-label">Temperature</span>
                <span className="data-value">+{data2.temperature}°C</span>
              </div>
              <div className="data-item">
                <span className="data-label">Ice Sheets</span>
                <span className="data-value">{data2.iceSheet}%</span>
              </div>
              <div className="data-item">
                <span className="data-label">Sea Level</span>
                <span className="data-value">+{data2.seaLevel}m</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sliders */}
      <div className="bottom-controls">
        <div className="control-section">
          <h3>🕰️ Timeline Controls</h3>
          <div className="slider-container">
            <div className="slider-group">
              <label>Model 1: {selectedYear1}</label>
              <input
                type="range"
                min="1950"
                max="2100"
                value={selectedYear1}
                onChange={(e) => handleYearChange(parseInt(e.target.value), 1)}
                className="timeline-slider"
              />
            </div>
            
            <div className="slider-group">
              <label>Model 2: {selectedYear2}</label>
              <input
                type="range"
                min="1950"
                max="2100"
                value={selectedYear2}
                onChange={(e) => handleYearChange(parseInt(e.target.value), 2)}
                className="timeline-slider"
              />
            </div>
          </div>
          
          <div className="control-buttons">
            <button 
              className={`play-btn ${isPlaying ? 'playing' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? '⏸️ Pause' : '▶️ Play'}
            </button>
            <button className="reset-btn" onClick={resetComparison}>
              🔄 Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Comparison;