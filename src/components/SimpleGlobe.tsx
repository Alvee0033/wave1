import React, { useRef, useEffect } from 'react';

// Use global Cesium from CDN
declare global {
  interface Window {
    Cesium: any;
  }
}

const SimpleGlobe: React.FC = () => {
  const cesiumContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cesiumContainer.current) return;

    const initGlobe = () => {
      if (typeof window.Cesium === 'undefined') {
        console.log('Waiting for Cesium...');
        setTimeout(initGlobe, 100);
        return;
      }

      console.log('Creating simple globe...');
      
      // Disable Ion
      window.Cesium.Ion.defaultAccessToken = '';
      
      try {
        const viewer = new window.Cesium.Viewer(cesiumContainer.current, {
          imageryProvider: false,
          terrainProvider: new window.Cesium.EllipsoidTerrainProvider(),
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
          selectionIndicator: false
        });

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

        // Add ArcGIS World Imagery
        viewer.imageryLayers.removeAll();
        viewer.imageryLayers.addImageryProvider(
          new window.Cesium.UrlTemplateImageryProvider({
            url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            maximumLevel: 19
          })
        );

        // Cloud layer removed to avoid API key issues

        // Hide credits and extras, set camera
        if (viewer && viewer.cesiumWidget && viewer.cesiumWidget.creditContainer) {
          viewer.cesiumWidget.creditContainer.style.display = 'none';
        }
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

        // Set camera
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
            // ignore if viewer destroyed
          }
        };
        viewer.clock.onTick.addEventListener(rotateHandler);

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

        console.log('✅ Simple globe created!');
        
      } catch (error) {
        console.error('❌ Error creating globe:', error);
      }
    };

    initGlobe();
    return () => {
      // Best-effort cleanup
      try {
        const v = (cesiumContainer.current as any)?._cesiumWidget?.scene?.canvas && (cesiumContainer.current as any);
        if (v && (v as any)._cesiumWidget) {
          const viewer = (v as any)._cesiumWidget._viewer;
          if (viewer) {
            // there's no reference to rotateHandler here; in simple case, destroying viewer is enough
            viewer.destroy();
          }
        }
      } catch (_) {}
    };
  }, []);

  return (
    <div style={{ width: '100%', height: '100vh', background: '#000' }}>
      <div 
        ref={cesiumContainer} 
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
};

export default SimpleGlobe;
