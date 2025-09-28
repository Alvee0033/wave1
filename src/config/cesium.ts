// Cesium Ion Configuration
export const CESIUM_CONFIG = {
  ION_TOKEN: process.env.REACT_APP_CESIUM_ION_TOKEN || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQxYWYtYjY3Mi1jYzQyYzQyYzQyYzQiLCJpZCI6MjU5LCJpYXQiOjE2MzQ0MjQ0NDR9.example_token',
  DEFAULT_ACCESS_TOKEN: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiJlYWE1OWUxNy1mMWZiLTQxYWYtYjY3Mi1jYzQyYzQyYzQyYzQiLCJpZCI6MjU5LCJpYXQiOjE2MzQ0MjQ0NDR9.example_token'
};

// AI Model Configuration
export const AI_CONFIG = {
  MODEL_ENABLED: process.env.REACT_APP_AI_MODEL_ENABLED === 'true',
  PREDICTION_HORIZON: parseInt(process.env.REACT_APP_PREDICTION_HORIZON || '75'),
  TRAINING_EPOCHS: 10,
  LEARNING_RATE: 0.01
};

// Data Sources
export const DATA_SOURCES = {
  CMIP6: process.env.REACT_APP_CMIP6_DATA_URL || '/data/cmip6-ice-melt.json',
  ISMIP6: process.env.REACT_APP_ISMIP6_DATA_URL || '/data/ismip6-ice-melt.json'
};

// Iceberg Configuration
export const ICEBERG_CONFIG = {
  INITIAL_POSITION: { longitude: -50, latitude: 70, height: 0 },
  INITIAL_SCALE: 1.0,
  MELT_RATE_FACTOR: 0.1,
  DRIFT_FACTOR: 0.1,
  FADE_FACTOR: 0.8
};


