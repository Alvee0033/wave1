import React, { useRef, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import './Globe.css';

// Use global Cesium from CDN
declare global {
  interface Window {
    Cesium: any;
  }
}

const Globe: React.FC = () => {
  const cesiumContainer = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);
  const rotateHandlerRef = useRef<(() => void) | null>(null);
  const { state, dispatch } = useApp();
  const [isInitialized, setIsInitialized] = useState(false);
  
  // Timeline state
  const [timelineYear, setTimelineYear] = useState(2025);
  const [isTimelinePlaying, setIsTimelinePlaying] = useState(false);

  // Timeline helper functions
  const getAtmosphereDataForYear = (year: number) => {
    // Simulate atmospheric data changes based on year
    const baseCO2 = 280; // Pre-industrial CO2 levels
    const currentCO2 = 420; // Current CO2 levels
    const futureCO2 = 500; // Projected future CO2 levels
    
    let co2Level = baseCO2;
    if (year >= 1950 && year <= 2025) {
      // Historical trend
      const progress = (year - 1950) / (2025 - 1950);
      co2Level = baseCO2 + (currentCO2 - baseCO2) * progress;
    } else if (year > 2025 && year <= 2100) {
      // Future projection
      const progress = (year - 2025) / (2100 - 2025);
      co2Level = currentCO2 + (futureCO2 - currentCO2) * progress;
    }
    
    return {
      co2: Math.round(co2Level),
      temperature: Math.round((co2Level - baseCO2) * 0.015 * 100) / 100, // Simplified temperature correlation
      iceSheet: Math.max(0, 100 - ((co2Level - baseCO2) / 2)), // Ice sheet coverage percentage
      seaLevel: Math.round(((co2Level - baseCO2) * 0.5) * 100) / 100 // Sea level rise in meters
    };
  };

  const updateGlobeForYear = (year: number) => {
    if (!viewerRef.current) return;
    
    const data = getAtmosphereDataForYear(year);
    console.log(`🕰️ Timeline: Updating globe for year ${year}`, data);
    
    // Update CO2 visualization based on year
    const viewer = viewerRef.current;
    
    // Clear existing CO2 entities
    const entitiesToRemove: any[] = [];
    viewer.entities.values.forEach((entity: any) => {
      if (entity.name && entity.name.includes('CO2')) {
        entitiesToRemove.push(entity);
      }
    });
    entitiesToRemove.forEach((entity: any) => viewer.entities.remove(entity));
    
    // Add new CO2 visualization based on year data
    const co2Intensity = Math.min(1, (data.co2 - 280) / 220); // Normalize to 0-1
    
    // Create CO2 regions with intensity based on year
    const co2Regions = [
      { name: 'US East Coast CO2', coords: window.Cesium.Rectangle.fromDegrees(-100, 25, -70, 50), baseIntensity: 0.8 },
      { name: 'Western Europe CO2', coords: window.Cesium.Rectangle.fromDegrees(-10, 40, 20, 60), baseIntensity: 0.7 },
      { name: 'Eastern China CO2', coords: window.Cesium.Rectangle.fromDegrees(110, 25, 125, 45), baseIntensity: 0.9 },
      { name: 'India CO2', coords: window.Cesium.Rectangle.fromDegrees(70, 8, 90, 35), baseIntensity: 0.6 },
    ];
    
    co2Regions.forEach((region) => {
      const intensity = co2Intensity * region.baseIntensity;
      const red = Math.floor(255 * intensity);
      const blue = Math.floor(255 * (1 - intensity));
      const color = `rgb(${red}, 0, ${blue})`;
      
      viewer.entities.add({
        name: `${region.name}: ${data.co2} ppm`,
        rectangle: {
          coordinates: region.coords,
          material: new window.Cesium.ColorMaterialProperty(
            window.Cesium.Color.fromCssColorString(color).withAlpha(0.6)
          ),
          outline: false
        }
      });
    });
  };

  const handleTimelineChange = (year: number) => {
    setTimelineYear(year);
    updateGlobeForYear(year);
  };

  const toggleTimelinePlay = () => {
    if (isTimelinePlaying) {
      setIsTimelinePlaying(false);
    } else {
      setIsTimelinePlaying(true);
      const playTimeline = () => {
        if (isTimelinePlaying && timelineYear < 2100) {
          setTimelineYear(prev => {
            const newYear = prev + 1;
            updateGlobeForYear(newYear);
            return newYear;
          });
          setTimeout(playTimeline, 100);
        } else if (timelineYear >= 2100) {
          setIsTimelinePlaying(false);
        }
      };
      playTimeline();
    }
  };

  useEffect(() => {
    if (!cesiumContainer.current || isInitialized) return;

    const initializeCesium = () => {
      try {
        if (!cesiumContainer.current) return;
        
        // Wait for Cesium to be available
        if (typeof window.Cesium === 'undefined') {
          console.log('Waiting for Cesium to load...');
          setTimeout(initializeCesium, 100);
          return;
        }
        
        console.log('Cesium is available, initializing viewer...');
        
        // Completely disable Cesium Ion
        window.Cesium.Ion.defaultAccessToken = '';
        window.Cesium.Ion.defaultServer = '';
        
        // Disable Ion services
        if (window.Cesium.Ion.defaultServer) {
          window.Cesium.Ion.defaultServer = '';
        }
        
        // Create viewer with NO UI controls (globe-only)
        const viewer = new window.Cesium.Viewer(cesiumContainer.current, {
          timeline: false,
          animation: false,
          homeButton: false,
          sceneModePicker: false,
          baseLayerPicker: false,
          navigationHelpButton: false,
          fullscreenButton: false,
          vrButton: false,
          geocoder: false,
          infoBox: false,
          selectionIndicator: false,
          imageryProvider: false, // Disable default imagery completely
          terrainProvider: new window.Cesium.EllipsoidTerrainProvider() // Use simple terrain
        });

        viewerRef.current = viewer;

        // Set up real-time daylight cycle
        const now = new Date();
        viewer.clock.currentTime = window.Cesium.JulianDate.fromDate(now);
        viewer.clock.startTime = window.Cesium.JulianDate.fromDate(new Date(now.getTime() - 24 * 60 * 60 * 1000)); // 24 hours ago
        viewer.clock.stopTime = window.Cesium.JulianDate.fromDate(new Date(now.getTime() + 24 * 60 * 60 * 1000)); // 24 hours from now
        viewer.clock.clockRange = window.Cesium.ClockRange.LOOP_STOP;
        viewer.clock.multiplier = 1; // Real-time speed
        viewer.clock.shouldAnimate = true;
        
        // Enable realistic sun positioning based on current time
        viewer.scene.globe.enableLighting = true;
        viewer.scene.globe.dynamicAtmosphereLighting = true;

        // Remove default imagery and add ArcGIS World Imagery
        viewer.imageryLayers.removeAll();
        viewer.imageryLayers.addImageryProvider(
          new window.Cesium.UrlTemplateImageryProvider({
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            maximumLevel: 19
          })
        );

        // Cloud layer removed to avoid API key issues

        // Store imagery layers for satellite data
        const satelliteLayers: { [key: string]: any } = {};
        
        // Enhanced realistic lighting and atmosphere
        viewer.scene.globe.enableLighting = true;
        viewer.scene.globe.dynamicAtmosphereLighting = true;
        viewer.scene.globe.atmosphereIntensity = 10.0;
        viewer.scene.globe.atmosphereMieCoefficient = new window.Cesium.Cartesian3(21e-6, 21e-6, 21e-6);
        viewer.scene.globe.atmosphereMieScaleHeight = 1200.0;
        viewer.scene.globe.atmosphereRayleighCoefficient = new window.Cesium.Cartesian3(5.5e-6, 13.0e-6, 28.4e-6);
        viewer.scene.globe.atmosphereRayleighScaleHeight = 8000.0;
        
        // Enable shadows for realistic lighting
        viewer.scene.globe.shadows = window.Cesium.ShadowMode.ENABLED;
        viewer.scene.shadowMap.enabled = true;
        viewer.scene.shadowMap.size = 2048;
        viewer.scene.shadowMap.softShadows = true;
        
        // Enhanced sky and atmosphere
        if (viewer.scene.skyAtmosphere) {
          viewer.scene.skyAtmosphere.show = true;
          viewer.scene.skyAtmosphere.brightnessShift = 0.0;
          viewer.scene.skyAtmosphere.saturationShift = 0.0;
        }
        if (viewer.scene.skyBox) viewer.scene.skyBox.show = true;
        if (viewer.scene.sun) viewer.scene.sun.show = true;
        if (viewer.scene.moon) viewer.scene.moon.show = true;
        if (viewer && viewer.cesiumWidget && viewer.cesiumWidget.creditContainer) {
          viewer.cesiumWidget.creditContainer.style.display = 'none';
        }

        // Add debugging
        console.log('Container dimensions:', cesiumContainer.current?.offsetWidth, 'x', cesiumContainer.current?.offsetHeight);
        console.log('Globe show:', viewer.scene.globe.show);
        console.log('Imagery layers:', viewer.imageryLayers.length);
        
        // Force a render
        viewer.scene.requestRender();
        
        // Resize viewer
        setTimeout(() => {
          if (viewerRef.current && !viewerRef.current.isDestroyed()) {
            viewerRef.current.resize();
            console.log('✅ Viewer resized');
            
            // Check for canvas
            const canvas = cesiumContainer.current?.querySelector('canvas');
            console.log('Canvas found:', !!canvas);
            if (canvas) {
              console.log('Canvas dimensions:', canvas.width, 'x', canvas.height);
            }
          }
        }, 100);

        // Set camera position
        viewer.camera.setView({
          destination: window.Cesium.Cartesian3.fromDegrees(0, 0, 15000000)
        });

        // Subtle continuous rotation around Z-axis
        const spinRate = window.Cesium.Math.toRadians(0.2); // degrees/sec -> radians/sec
        let lastTick = window.Cesium.JulianDate.clone(viewer.clock.currentTime);
        const rotateHandler = () => {
          try {
            const now = viewer.clock.currentTime;
            const dt = Math.max(0, window.Cesium.JulianDate.secondsDifference(now, lastTick));
            lastTick = window.Cesium.JulianDate.clone(now);
            const angle = -spinRate * dt;
            if (Number.isFinite(angle) && Math.abs(angle) < Math.PI) {
              viewer.scene.camera.rotate(window.Cesium.Cartesian3.UNIT_Z, angle);
            }
          } catch (_) {
            // no-op if viewer is destroyed
          }
        };
        viewer.clock.onTick.addEventListener(rotateHandler);
        rotateHandlerRef.current = rotateHandler;

        // Add city labels
        const cities = [
          { name: 'New York', lat: 40.7128, lon: -74.0060 },
          { name: 'London', lat: 51.5074, lon: -0.1278 },
          { name: 'Tokyo', lat: 35.6762, lon: 139.6503 },
          { name: 'Paris', lat: 48.8566, lon: 2.3522 },
          { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
          { name: 'Dubai', lat: 25.2048, lon: 55.2708 },
          { name: 'Moscow', lat: 55.7558, lon: 37.6176 },
          { name: 'Beijing', lat: 39.9042, lon: 116.4074 },
          { name: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
          { name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
          { name: 'Mumbai', lat: 19.0760, lon: 72.8777 },
          { name: 'Cairo', lat: 30.0444, lon: 31.2357 },
          { name: 'Lagos', lat: 6.5244, lon: 3.3792 },
          { name: 'Buenos Aires', lat: -34.6118, lon: -58.3960 },
          { name: 'Mexico City', lat: 19.4326, lon: -99.1332 }
        ];

        const labelCollection = viewer.entities.add(new window.Cesium.EntityCollection());
        cities.forEach(city => {
          viewer.entities.add({
            position: window.Cesium.Cartesian3.fromDegrees(city.lon, city.lat, 0),
            label: {
              text: city.name,
              font: '12pt sans-serif',
              fillColor: window.Cesium.Color.WHITE,
              outlineColor: window.Cesium.Color.BLACK,
              outlineWidth: 2,
              style: window.Cesium.LabelStyle.FILL_AND_OUTLINE,
              pixelOffset: new window.Cesium.Cartesian2(0, -20),
              scale: 0.8,
              showBackground: false
            }
          });
        });

        // Add CO2 visualization
        console.log('🌫️ Adding CO2 visualization to React Globe...');
        
        // Create continuous CO2 surface visualization
        const co2Regions = [
          // High CO2 regions (red/orange)
          { name: 'US East Coast High CO2', coords: window.Cesium.Rectangle.fromDegrees(-100, 25, -70, 50), color: '#ff0000', concentration: '425 ppm' },
          { name: 'Western Europe High CO2', coords: window.Cesium.Rectangle.fromDegrees(-10, 40, 20, 60), color: '#ff2200', concentration: '420 ppm' },
          { name: 'Eastern China High CO2', coords: window.Cesium.Rectangle.fromDegrees(110, 25, 125, 45), color: '#ff4400', concentration: '428 ppm' },
          { name: 'India High CO2', coords: window.Cesium.Rectangle.fromDegrees(70, 8, 90, 35), color: '#ff6600', concentration: '422 ppm' },
          
          // Medium CO2 regions (yellow/orange)
          { name: 'Central Europe Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(10, 45, 30, 60), color: '#ff8800', concentration: '415 ppm' },
          { name: 'Japan Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(130, 30, 145, 45), color: '#ffaa00', concentration: '412 ppm' },
          { name: 'Brazil Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(-60, -25, -35, 5), color: '#ffcc00', concentration: '408 ppm' },
          { name: 'Australia Medium CO2', coords: window.Cesium.Rectangle.fromDegrees(110, -45, 155, -10), color: '#ffee00', concentration: '405 ppm' },
          
          // Low CO2 regions (blue/green)
          { name: 'Pacific Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-180, -60, -120, 60), color: '#0000ff', concentration: '395 ppm' },
          { name: 'Atlantic Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-60, -60, 20, 60), color: '#0044ff', concentration: '398 ppm' },
          { name: 'Arctic Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-180, 60, 180, 90), color: '#0088ff', concentration: '392 ppm' },
          { name: 'Antarctic Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-180, -90, 180, -60), color: '#00ccff', concentration: '390 ppm' },
          { name: 'Amazon Low CO2', coords: window.Cesium.Rectangle.fromDegrees(-80, -20, -50, 10), color: '#00ffcc', concentration: '395 ppm' },
          { name: 'Siberia Low CO2', coords: window.Cesium.Rectangle.fromDegrees(60, 50, 180, 75), color: '#00ff88', concentration: '398 ppm' },
        ];
        
        // Add all CO2 regions with continuous coverage
        co2Regions.forEach((region, index) => {
          viewer.entities.add({
            name: `${region.name}: ${region.concentration}`,
            rectangle: {
              coordinates: region.coords,
              material: new window.Cesium.ColorMaterialProperty(
                window.Cesium.Color.fromCssColorString(region.color).withAlpha(0.8)
              ),
              outline: false
            }
          });
        });
        
        // Add some atmospheric CO2 plumes for realism
        const co2Plumes = [
          { name: 'CO2 Plume - US', coords: window.Cesium.Rectangle.fromDegrees(-85, 35, -75, 45), color: '#ff0000' },
          { name: 'CO2 Plume - Europe', coords: window.Cesium.Rectangle.fromDegrees(-5, 45, 15, 55), color: '#ff3300' },
          { name: 'CO2 Plume - China', coords: window.Cesium.Rectangle.fromDegrees(115, 30, 125, 40), color: '#ff6600' },
          { name: 'CO2 Plume - India', coords: window.Cesium.Rectangle.fromDegrees(75, 20, 85, 30), color: '#ff8800' },
        ];
        
        co2Plumes.forEach((plume, index) => {
          viewer.entities.add({
            name: plume.name,
            rectangle: {
              coordinates: plume.coords,
              material: new window.Cesium.ColorMaterialProperty(
                window.Cesium.Color.fromCssColorString(plume.color).withAlpha(0.9)
              ),
              outline: true,
              outlineColor: window.Cesium.Color.WHITE.withAlpha(0.6)
            }
          });
        });

        console.log('✅ CO2 visualization added to React Globe!');

        // Fetch real NASA anomaly data
        const fetchRealAnomalyData = async () => {
          try {
            console.log('🔍 Fetching real NASA anomaly data...');
            
            // Terra FIRMS endpoints for different timeframes
            const TERRA_FIRMS_ENDPOINTS: Record<string, string> = {
              '24h': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_24h.csv',
              '48h': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_48h.csv',
              '7d': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_7d.csv',
              '30d': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_30d.csv'
            };

            // Fetch MODIS Active Fire data from NASA FIRMS API based on selected timeframe
            const timeframe = state.anomalyTimeframe || '24h';
            const csvUrl = TERRA_FIRMS_ENDPOINTS[timeframe] || TERRA_FIRMS_ENDPOINTS['24h'];
            const fireResponse = await fetch(csvUrl);
            
            if (fireResponse.ok) {
              const fireData = await fireResponse.text();
              const lines = fireData.trim().split('\n');
              
              if (lines.length <= 1) {
                console.log('No fire data available for selected timeframe');
                return;
              }
              
              const fireLines = lines.slice(1); // Skip header
              console.log(`🔥 Processing ${fireLines.length} fire detections from ${timeframe}`);
              
              fireLines.forEach((line, index) => {
                if (line.trim() && index < 100) { // Limit to first 100 fires for performance
                  const [lat, lon, brightness, scan, track, acq_date, acq_time, satellite, confidence, version, bright_t31, frp, daynight] = line.split(',');
                  
                  if (lat && lon && confidence && parseFloat(confidence) > 30) {
                    const severity = parseFloat(confidence) > 80 ? 'high' : parseFloat(confidence) > 50 ? 'medium' : 'low';
                    
                    viewer.entities.add({
                      position: window.Cesium.Cartesian3.fromDegrees(parseFloat(lon), parseFloat(lat), 0),
                      billboard: {
                        image: `data:image/svg+xml;base64,${btoa(`
                          <svg width="24" height="24" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="10" fill="${severity === 'high' ? '#ff0000' : severity === 'medium' ? '#ff8800' : '#ffff00'}" 
                              stroke="#ffffff" stroke-width="2" opacity="0.9"/>
                            <text x="12" y="16" text-anchor="middle" fill="white" font-size="10" font-weight="bold">🔥</text>
                          </svg>
                        `)}`,
                        scale: severity === 'high' ? 1.5 : severity === 'medium' ? 1.2 : 1.0,
                        verticalOrigin: window.Cesium.VerticalOrigin.BOTTOM
                      },
                      label: {
                        text: `Fire ${severity.toUpperCase()}\nConfidence: ${confidence}%\n${acq_date}`,
                        font: '9pt sans-serif',
                        fillColor: window.Cesium.Color.WHITE,
                        outlineColor: window.Cesium.Color.BLACK,
                        outlineWidth: 1,
                        style: window.Cesium.LabelStyle.FILL_AND_OUTLINE,
                        pixelOffset: new window.Cesium.Cartesian2(0, -30),
                        scale: 0.6,
                        showBackground: true,
                        backgroundColor: window.Cesium.Color.BLACK.withAlpha(0.7)
                      }
                    });
                  }
                }
              });
            }

            // Fetch VIIRS Fire data for nighttime detection
            const today = new Date().toISOString().split('T')[0];
            const viirsResponse = await fetch(`https://firms.modaps.eosdis.nasa.gov/api/country/csv/3d106e5e4dc8df3014d6268dc2b9f8b7/VIIRS_SNPP_NRT/${today}/1/0`);
            
            if (viirsResponse.ok) {
              const viirsData = await viirsResponse.text();
              const viirsLines = viirsData.split('\n').slice(1);
              
              viirsLines.forEach(line => {
                if (line.trim()) {
                  const [lat, lon, brightness, scan, track, acq_date, acq_time, satellite, confidence, version, bright_t31, frp, daynight] = line.split(',');
                  
                  if (lat && lon && confidence && parseFloat(confidence) > 30) {
                    const severity = parseFloat(confidence) > 80 ? 'high' : parseFloat(confidence) > 50 ? 'medium' : 'low';
                    
                    viewer.entities.add({
                      position: window.Cesium.Cartesian3.fromDegrees(parseFloat(lon), parseFloat(lat), 0),
                      billboard: {
                        image: `data:image/svg+xml;base64,${btoa(`
                          <svg width="20" height="20" viewBox="0 0 20 20">
                            <circle cx="10" cy="10" r="8" fill="#ff4444" stroke="#ffffff" stroke-width="1" opacity="0.8"/>
                            <text x="10" y="13" text-anchor="middle" fill="white" font-size="8" font-weight="bold">🌙</text>
                          </svg>
                        `)}`,
                        scale: 1.0,
                        verticalOrigin: window.Cesium.VerticalOrigin.BOTTOM
                      },
                      label: {
                        text: `Night Fire ${severity.toUpperCase()}\nVIIRS: ${confidence}%`,
                        font: '8pt sans-serif',
                        fillColor: window.Cesium.Color.WHITE,
                        outlineColor: window.Cesium.Color.BLACK,
                        outlineWidth: 1,
                        style: window.Cesium.LabelStyle.FILL_AND_OUTLINE,
                        pixelOffset: new window.Cesium.Cartesian2(0, -25),
                        scale: 0.5,
                        showBackground: true,
                        backgroundColor: window.Cesium.Color.BLACK.withAlpha(0.7)
                      }
                    });
                  }
                }
              });
            }

            // Add MODIS Fire imagery layer
            const fireLayer = viewer.imageryLayers.addImageryProvider(
              new window.Cesium.UrlTemplateImageryProvider({
                url: `https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MODIS_Terra_Active_Fire/default/${today}/1km/{TileMatrix}/{TileRow}/{TileCol}.png`,
                maximumLevel: 8,
                credit: 'NASA MODIS Fire Detection',
                tilingScheme: new window.Cesium.GeographicTilingScheme()
              })
            );
            fireLayer.alpha = 0.6;
            fireLayer.show = state.anomalyDetected;

            console.log('✅ Real NASA anomaly data loaded successfully!');
          } catch (error) {
            console.error('❌ Failed to load real anomaly data:', error);
            console.log('No fallback data - using real Terra data only');
          }
        };

        // Load real NASA anomaly data
        fetchRealAnomalyData();

        // Function to add satellite data layers
        const addSatelliteLayer = (layer: any) => {
          if (satelliteLayers[layer.id]) {
            viewer.imageryLayers.remove(satelliteLayers[layer.id]);
            delete satelliteLayers[layer.id];
          }

          if (layer.visible) {
            console.log('Adding layer:', layer.name, 'URL:', layer.url);
            
            // Format date for GIBS (YYYY-MM-DD)
            const date = new Date(state.selectedDate);
            const dateStr = date.toISOString().split('T')[0];
            console.log('Using date:', dateStr);
            
            // Create URL with time substitution
            const urlWithTime = layer.url.replace('{Time}', dateStr);
            console.log('Final URL:', urlWithTime);
            
            try {
              const imageryProvider = new window.Cesium.UrlTemplateImageryProvider({
                url: urlWithTime,
                maximumLevel: 8,
                credit: `NASA ${layer.instrument}`,
                tilingScheme: new window.Cesium.GeographicTilingScheme()
              });

              const imageryLayer = viewer.imageryLayers.addImageryProvider(imageryProvider);
              imageryLayer.alpha = layer.opacity;
              satelliteLayers[layer.id] = imageryLayer;
              console.log('✅ Layer added successfully:', layer.name);
            } catch (error) {
              console.error('❌ Failed to add layer:', layer.name, error);
            }
          }
        };

        // Listen for layer changes
        const updateLayers = () => {
          state.layers.forEach(layer => {
            addSatelliteLayer(layer);
          });
        };

        // Initial layer setup
        updateLayers();

        // No Cesium interaction handlers — keep it globe-only

        setIsInitialized(true);
        console.log('✅ Cesium Globe initialized successfully!');

      } catch (error) {
        console.error('❌ Failed to initialize Cesium:', error);
      }
    };

    initializeCesium();

    return () => {
      if (viewerRef.current) {
        try {
          if (rotateHandlerRef.current) {
            viewerRef.current.clock.onTick.removeEventListener(rotateHandlerRef.current);
          }
        } catch (_) {}
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [isInitialized, dispatch]);

  // Watch for layer changes and update globe
  useEffect(() => {
    if (!isInitialized || !viewerRef.current) return;

    const updateLayers = () => {
      if (!viewerRef.current) return;
      
      const viewer = viewerRef.current;
      
      // Remove existing satellite layers (keep only base imagery)
      const layersToRemove = viewer.imageryLayers.length - 1; // Keep only base imagery
      for (let i = 0; i < layersToRemove; i++) {
        if (viewer.imageryLayers.length > 1) {
          viewer.imageryLayers.remove(viewer.imageryLayers.get(1));
        }
      }

      // Add visible layers
      state.layers.forEach(layer => {
        if (layer.visible) {
          console.log('Adding layer:', layer.name, 'URL:', layer.url);
          
          // Format date for GIBS (YYYY-MM-DD)
          const date = new Date(state.selectedDate);
          const dateStr = date.toISOString().split('T')[0];
          console.log('Using date:', dateStr);
          
          // Create URL with time substitution
          const urlWithTime = layer.url.replace('{Time}', dateStr);
          console.log('Final URL:', urlWithTime);
          
          try {
            const imageryProvider = new window.Cesium.UrlTemplateImageryProvider({
              url: urlWithTime,
              maximumLevel: 8,
              credit: `NASA ${layer.instrument}`,
              tilingScheme: new window.Cesium.GeographicTilingScheme()
            });

            const imageryLayer = viewer.imageryLayers.addImageryProvider(imageryProvider);
            imageryLayer.alpha = layer.opacity;
            console.log('✅ Layer added successfully:', layer.name);
          } catch (error) {
            console.error('❌ Failed to add layer:', layer.name, error);
          }
        }
      });
    };

    updateLayers();
  }, [state.layers, isInitialized]);

  // Handle anomaly toggle
  useEffect(() => {
    if (!isInitialized || !viewerRef.current) return;

    const viewer = viewerRef.current;
    
    // Show/hide all anomaly entities
    viewer.entities.values.forEach((entity: any) => {
      if (entity.billboard && entity.billboard.image && entity.billboard.image.includes('🔥')) {
        entity.show = state.anomalyDetected;
      }
    });

    // Show/hide fire imagery layers
    viewer.imageryLayers.values.forEach((layer: any) => {
      if (layer.credit && layer.credit.includes('Fire Detection')) {
        layer.show = state.anomalyDetected;
      }
    });

  }, [state.anomalyDetected, isInitialized]);

  // Refetch fire data when timeframe or anomaly type changes
  useEffect(() => {
    if (!isInitialized || !viewerRef.current || !state.anomalyDetected) return;

    const viewer = viewerRef.current;

    // Clear existing fire entities
    const entitiesToRemove: any[] = [];
    viewer.entities.values.forEach((entity: any) => {
      if (entity.billboard && entity.billboard.image && entity.billboard.image.includes('🔥')) {
        entitiesToRemove.push(entity);
      }
    });
    entitiesToRemove.forEach((entity: any) => viewer.entities.remove(entity));

    // Refetch fire data with new parameters
    const fetchFireData = async () => {
      try {
        const TERRA_FIRMS_ENDPOINTS: Record<string, string> = {
          '24h': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_24h.csv',
          '48h': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_48h.csv',
          '7d': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_7d.csv',
          '30d': 'https://firms.modaps.eosdis.nasa.gov/active_fire/c6/csv/MODIS_C6_T_Global_30d.csv'
        };

        const timeframe = state.anomalyTimeframe || '24h';
        const csvUrl = TERRA_FIRMS_ENDPOINTS[timeframe] || TERRA_FIRMS_ENDPOINTS['24h'];
        
        console.log(`🔄 Refetching fire data for ${timeframe}...`);
        const response = await fetch(csvUrl);
        
        if (response.ok) {
          const fireData = await response.text();
          const lines = fireData.trim().split('\n');
          
          if (lines.length > 1) {
            const fireLines = lines.slice(1);
            console.log(`🔥 Refreshed ${fireLines.length} fire detections from ${timeframe}`);
            
            fireLines.forEach((line, index) => {
              if (line.trim() && index < 100) {
                const [lat, lon, brightness, scan, track, acq_date, acq_time, satellite, confidence, version, bright_t31, frp, daynight] = line.split(',');
                
                if (lat && lon && confidence && parseFloat(confidence) > 30) {
                  const severity = parseFloat(confidence) > 80 ? 'high' : parseFloat(confidence) > 50 ? 'medium' : 'low';
                  
                  viewer.entities.add({
                    position: window.Cesium.Cartesian3.fromDegrees(parseFloat(lon), parseFloat(lat), 0),
                    billboard: {
                      image: `data:image/svg+xml;base64,${btoa(`
                        <svg width="24" height="24" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10" fill="${severity === 'high' ? '#ff0000' : severity === 'medium' ? '#ff8800' : '#ffff00'}" 
                            stroke="#ffffff" stroke-width="2" opacity="0.9"/>
                          <text x="12" y="16" text-anchor="middle" fill="white" font-size="10" font-weight="bold">🔥</text>
                        </svg>
                      `)}`,
                      scale: severity === 'high' ? 1.5 : severity === 'medium' ? 1.2 : 1.0,
                      verticalOrigin: window.Cesium.VerticalOrigin.BOTTOM
                    },
                    label: {
                      text: `Fire ${index + 1} (${severity.toUpperCase()})\nConfidence: ${confidence}%\n${acq_date}`,
                      font: '9pt sans-serif',
                      fillColor: window.Cesium.Color.WHITE,
                      outlineColor: window.Cesium.Color.BLACK,
                      outlineWidth: 1,
                      style: window.Cesium.LabelStyle.FILL_AND_OUTLINE,
                      pixelOffset: new window.Cesium.Cartesian2(0, -30),
                      scale: 0.6,
                      showBackground: true,
                      backgroundColor: window.Cesium.Color.BLACK.withAlpha(0.7)
                    }
                  });
                }
              }
            });
          }
        }
      } catch (error) {
        console.error('Error refetching fire data:', error);
      }
    };

    fetchFireData();
  }, [state.anomalyTimeframe, state.anomalyType, isInitialized]);

  // Handle fly to location
  useEffect(() => {
    console.log('🌍 Globe flyToLocation effect triggered:', { 
      isInitialized, 
      hasViewer: !!viewerRef.current, 
      flyToLocation: state.flyToLocation 
    });
    
    if (!isInitialized || !viewerRef.current || !state.flyToLocation) return;

    const { latitude, longitude } = state.flyToLocation;
    console.log('🎯 Flying camera to:', { latitude, longitude });
    
    // Fly to the specified location
    viewerRef.current.camera.flyTo({
      destination: window.Cesium.Cartesian3.fromDegrees(longitude, latitude, 1000000),
      duration: 2.0,
      complete: () => {
        console.log('✅ Camera fly-to completed');
        // Clear the flyToLocation after flying
        dispatch({ type: 'FLY_TO_LOCATION', payload: null });
      }
    });
  }, [state.flyToLocation, isInitialized, dispatch]);

  return (
    <div className="globe-container">
      <div ref={cesiumContainer} className="cesium-container" />
      
      {!isInitialized && (
        <div className="globe-loading">
          <div className="loading-spinner"></div>
          <p>Loading 3D Globe...</p>
        </div>
      )}

      {/* Anomaly Toggle Button */}
      <div className="anomaly-controls">
        <button 
          className={`anomaly-toggle ${state.anomalyDetected ? 'active' : ''}`}
          onClick={() => dispatch({ type: 'SET_ANOMALY_DETECTED', payload: !state.anomalyDetected })}
        >
          {state.anomalyDetected ? '🔍 Hide Anomalies' : '🔍 Show Anomalies'}
        </button>
        {state.anomalyDetected && (
          <div className="anomaly-info">
            <h4>🚨 Active Anomalies Detected</h4>
            <ul>
              <li>🔥 Active Fires: MODIS/VIIRS</li>
              <li>⛈️ Storm Systems: Real-time</li>
              <li>🌪️ Dust Storms: Atmospheric</li>
              <li>🌋 Volcanic Activity: Thermal</li>
            </ul>
          </div>
        )}
      </div>

      {state.selectedLocation && (
        <div className="location-info">
          <h3>Selected Location</h3>
          <p>Lat: {state.selectedLocation.lat.toFixed(4)}°</p>
          <p>Lon: {state.selectedLocation.lon.toFixed(4)}°</p>
        </div>
      )}

      {/* CO2 Legend */}
      <div className="co2-legend">
        <div className="legend-header">
          <h4>🌫️ CO2 Concentration (ppm)</h4>
        </div>
        <div className="legend-scale">
          <div className="color-bar">
            <div className="color-gradient"></div>
            <div className="scale-labels">
              <span>390</span>
              <span>400</span>
              <span>410</span>
              <span>420</span>
              <span>430</span>
            </div>
          </div>
          <div className="legend-description">
            <div className="legend-item">
              <div className="color-box blue"></div>
              <span>Low (390-400)</span>
            </div>
            <div className="legend-item">
              <div className="color-box green"></div>
              <span>Medium (400-410)</span>
            </div>
            <div className="legend-item">
              <div className="color-box yellow"></div>
              <span>High (410-420)</span>
            </div>
            <div className="legend-item">
              <div className="color-box red"></div>
              <span>Very High (420-430)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Holographic Timeline Slider */}
      <div className="holographic-timeline">
        <div className="timeline-header">
          <h3>🕰️ Holographic Timeline</h3>
          <p>Drag to see Earth's atmosphere change from 1950 to 2100</p>
        </div>
        
        <div className="timeline-controls">
          <button 
            className={`timeline-play-btn ${isTimelinePlaying ? 'playing' : ''}`}
            onClick={toggleTimelinePlay}
          >
            {isTimelinePlaying ? '⏸️ Pause' : '▶️ Play'}
          </button>
          
          <div className="timeline-slider-container">
            <input
              type="range"
              min="1950"
              max="2100"
              value={timelineYear}
              onChange={(e) => handleTimelineChange(parseInt(e.target.value))}
              className="timeline-slider"
            />
            <div className="timeline-labels">
              <span>1950</span>
              <span>1975</span>
              <span>2000</span>
              <span>2025</span>
              <span>2050</span>
              <span>2075</span>
              <span>2100</span>
            </div>
          </div>
          
          <div className="timeline-year-display">
            <span className="year">{timelineYear}</span>
          </div>
        </div>
        
        <div className="timeline-data">
          {(() => {
            const data = getAtmosphereDataForYear(timelineYear);
            return (
              <div className="data-grid">
                <div className="data-item">
                  <span className="data-label">CO₂ Level</span>
                  <span className="data-value">{data.co2} ppm</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Temperature</span>
                  <span className="data-value">+{data.temperature}°C</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Ice Sheets</span>
                  <span className="data-value">{data.iceSheet.toFixed(1)}%</span>
                </div>
                <div className="data-item">
                  <span className="data-label">Sea Level</span>
                  <span className="data-value">+{data.seaLevel}m</span>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
};

export default Globe;