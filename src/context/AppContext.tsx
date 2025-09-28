import React, { createContext, useContext, useReducer, ReactNode } from 'react';

export interface SatelliteLayer {
  id: string;
  name: string;
  description: string;
  instrument: string;
  visible: boolean;
  opacity: number;
  url: string;
  color?: string;
}

export interface DashboardData {
  surfaceTemp: number;
  coLevel: number;
  aerosolIndex: number;
  energyBalance: number;
  timestamp: string;
}

export interface AIResponse {
  type: 'question' | 'simulation' | 'anomaly';
  content: string;
  confidence?: number;
  data?: any;
}

interface AppState {
  selectedDate: Date;
  activeLayers: string[];
  layers: SatelliteLayer[];
  dashboardData: DashboardData | null;
  aiResponse: AIResponse | null;
  isAIPanelOpen: boolean;
  selectedLocation: { lat: number; lon: number } | null;
  simulationMode: boolean;
  anomalyDetected: boolean;
  anomalyTimeframe: string;
  anomalyType: string;
  terraProduct: string;
  flyToLocation: { latitude: number; longitude: number } | null;
}

type AppAction =
  | { type: 'SET_DATE'; payload: Date }
  | { type: 'TOGGLE_LAYER'; payload: string }
  | { type: 'SET_LAYERS'; payload: SatelliteLayer[] }
  | { type: 'UPDATE_DASHBOARD_DATA'; payload: DashboardData }
  | { type: 'SET_AI_RESPONSE'; payload: AIResponse }
  | { type: 'TOGGLE_AI_PANEL' }
  | { type: 'FLY_TO_LOCATION'; payload: { latitude: number; longitude: number } | null }
  | { type: 'SET_SELECTED_LOCATION'; payload: { lat: number; lon: number } | null }
  | { type: 'SET_SIMULATION_MODE'; payload: boolean }
  | { type: 'SET_ANOMALY_DETECTED'; payload: boolean }
  | { type: 'SET_ANOMALY_TIMEFRAME'; payload: string }
  | { type: 'SET_ANOMALY_TYPE'; payload: string }
  | { type: 'SET_TERRA_PRODUCT'; payload: string }
  | { type: 'FLY_TO_LOCATION'; payload: { latitude: number; longitude: number } | null };

const initialState: AppState = {
  selectedDate: new Date(),
  activeLayers: [],
  layers: [
    {
      id: 'modis-vegetation',
      name: 'MODIS Vegetation',
      description: 'Vegetation health and coverage',
      instrument: 'MODIS',
      visible: false,
      opacity: 0.8,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MODIS_Terra_CorrectedReflectance_Bands721/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.jpg',
      color: '#00ff00'
    },
    {
      id: 'modis-aerosol',
      name: 'MODIS Aerosol (Terra)',
      description: 'Aerosol Optical Depth (AOD)',
      instrument: 'MODIS',
      visible: false,
      opacity: 0.7,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MODIS_Terra_Aerosol/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#ffaa00'
    },
    {
      id: 'modis-snow',
      name: 'MODIS Snow Cover (Terra)',
      description: 'Daily snow/ice cover',
      instrument: 'MODIS',
      visible: false,
      opacity: 0.7,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MODIS_Terra_Snow_Cover_Daily/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#a8d8ff'
    },
    {
      id: 'modis-fires',
      name: 'MODIS Fires',
      description: 'Active fire detection',
      instrument: 'MODIS',
      visible: false,
      opacity: 0.9,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MODIS_Terra_Active_Fire/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#ff0000'
    },
    {
      id: 'aster-temperature',
      name: 'ASTER Temperature',
      description: 'Surface temperature mapping',
      instrument: 'ASTER',
      visible: false,
      opacity: 0.7,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/ASTER_GDEM_ColorShadedRelief/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.jpg',
      color: '#ff8800'
    },
    {
      id: 'mopitt-co',
      name: 'MOPITT CO',
      description: 'Carbon monoxide levels',
      instrument: 'MOPITT',
      visible: false,
      opacity: 0.8,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MOPITT_CO_Total_Column_Day/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#8800ff'
    },
    {
      id: 'misr-aerosols',
      name: 'MISR Aerosols',
      description: 'Aerosol particle analysis',
      instrument: 'MISR',
      visible: false,
      opacity: 0.8,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/MISR_AM1_CGAS_0_5_DEG_FEB00/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#0088ff'
    },
    {
      id: 'ceres-energy',
      name: 'CERES Energy',
      description: 'Energy balance and radiation',
      instrument: 'CERES',
      visible: false,
      opacity: 0.8,
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/CERES_EBAF_Surface_Shortwave_Flux_Down_All_Sky_Monthly/default/{Time}/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.png',
      color: '#ffff00'
    }
  ],
  dashboardData: null,
  aiResponse: null,
  isAIPanelOpen: false,
  selectedLocation: null,
  simulationMode: false,
  anomalyDetected: false,
  anomalyTimeframe: '24h',
  anomalyType: 'all',
  terraProduct: 'fires',
  flyToLocation: null
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_DATE':
      return { ...state, selectedDate: action.payload };
    
    case 'TOGGLE_LAYER':
      const layerId = action.payload;
      const updatedLayers = state.layers.map(layer =>
        layer.id === layerId ? { ...layer, visible: !layer.visible } : layer
      );
      const activeLayers = updatedLayers
        .filter(layer => layer.visible)
        .map(layer => layer.id);
      return { ...state, layers: updatedLayers, activeLayers };
    
    case 'SET_LAYERS':
      return { ...state, layers: action.payload };
    
    case 'UPDATE_DASHBOARD_DATA':
      return { ...state, dashboardData: action.payload };
    
    case 'SET_AI_RESPONSE':
      return { ...state, aiResponse: action.payload };
    
    case 'TOGGLE_AI_PANEL':
      return { ...state, isAIPanelOpen: !state.isAIPanelOpen };
    
    case 'SET_SELECTED_LOCATION':
      return { ...state, selectedLocation: action.payload };
    
    case 'SET_SIMULATION_MODE':
      return { ...state, simulationMode: action.payload };
    
    case 'SET_ANOMALY_DETECTED':
      return { ...state, anomalyDetected: action.payload };
    
    case 'SET_ANOMALY_TIMEFRAME':
      return { ...state, anomalyTimeframe: action.payload };
    
    case 'SET_ANOMALY_TYPE':
      return { ...state, anomalyType: action.payload };
    
    case 'SET_TERRA_PRODUCT':
      return { ...state, terraProduct: action.payload };
    
    case 'FLY_TO_LOCATION':
      return { ...state, flyToLocation: action.payload };
    
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

