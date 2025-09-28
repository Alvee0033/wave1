import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import SimpleGlobe from './components/SimpleGlobe';
import ControlPanel from './components/ControlPanel';
import AnomalyButton from './components/AnomalyButton';
import Info from './components/Info';
import AIPanel from './components/AIPanel';
import DataPedia from './components/DataPedia';
import Comparison from './components/Comparison';
import AIAgent from './components/AIAgent';
import VoiceAssistant from './components/VoiceAssistant';
import LoadingScreen from './components/LoadingScreen';
import FloatingDock from './components/FloatingDock';
import { AppProvider } from './context/AppContext';
import { nasaDataService, NASADataPoint } from './services/nasaDataService';
import './App.css';

const App: React.FC = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [activeView, setActiveView] = useState<'globe' | 'info' | 'pedia' | 'comparison' | 'ai'>('globe');
  const [nasaData, setNasaData] = useState<NASADataPoint[]>([]);
  const [appContext, setAppContext] = useState({
    currentView: 'globe',
    selectedYear: 2024,
    co2Data: {},
    anomalies: [],
    userLocation: { lat: 40.7128, lon: -74.0060 } // Default to NYC
  });

  useEffect(() => {
    // Simulate loading time for Cesium initialization
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    // Load NASA data for AI analysis
    const loadNASAData = async () => {
      try {
        const data = await nasaDataService.getComprehensiveData(
          appContext.userLocation.lat, 
          appContext.userLocation.lon, 
          appContext.selectedYear
        );
        setNasaData(data);
      } catch (error) {
        console.error('Failed to load NASA data:', error);
      }
    };

    loadNASAData();

    return () => clearTimeout(timer);
  }, [appContext.selectedYear, appContext.userLocation]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <AppProvider>
      <div className="app">
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a1a',
              color: '#ffffff',
              border: '1px solid #333',
            },
          }}
        />
        

        <div className="app-content">
          {activeView === 'globe' && (
            <div>
              <SimpleGlobe />
              <ControlPanel />
              <AnomalyButton />
              <AIPanel />
            </div>
          )}
          
          {activeView === 'info' && (
            <Info />
          )}
          
          {activeView === 'pedia' && (
            <DataPedia />
          )}
          
          {activeView === 'comparison' && (
            <Comparison />
          )}
          
          {activeView === 'ai' && (
            <div className="ai-page">
              <div className="ai-page-header">
                <h1>AI Earth Analyst</h1>
                <p>Intelligent analysis of NASA data and climate patterns</p>
              </div>
              <div className="ai-page-content">
                <AIAgent appContext={appContext} nasaData={nasaData} />
              </div>
            </div>
          )}
          
        </div>

        {/* Voice Assistant - Available on all pages */}
        <VoiceAssistant appContext={appContext} nasaData={nasaData} />

        <FloatingDock 
          activeView={activeView} 
          onViewChange={setActiveView} 
        />
      </div>
    </AppProvider>
  );
};

export default App;

