// NASA Data Service for AI Agent
export interface NASADataPoint {
  id: string;
  source: string;
  type: 'satellite' | 'atmospheric' | 'oceanic' | 'terrestrial' | 'climate';
  timestamp: string;
  coordinates?: {
    lat: number;
    lon: number;
    radius?: number;
  };
  data: {
    [key: string]: any;
  };
  metadata: {
    resolution?: string;
    accuracy?: number;
    quality?: string;
  };
}

export interface ClimateData {
  temperature: number;
  co2Concentration: number;
  humidity: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  cloudCover: number;
}

export interface SatelliteData {
  imagery: string;
  resolution: string;
  bands: string[];
  processingLevel: string;
}

class NASADataService {
  private baseUrl = 'https://api.nasa.gov';
  private apiKey = 'DEMO_KEY'; // Replace with actual NASA API key if needed

  // Simulate NASA data for demonstration
  async getClimateData(lat: number, lon: number, year: number): Promise<NASADataPoint> {
    // Simulate climate data based on location and year
    const baseTemp = 15 + (lat * -0.5) + (year - 2000) * 0.02; // Temperature trend
    const co2Base = 280 + (year - 1950) * 1.5; // CO2 increase over time
    
    return {
      id: `climate_${lat}_${lon}_${year}`,
      source: 'NASA GISS',
      type: 'climate',
      timestamp: new Date(year, 0, 1).toISOString(),
      coordinates: { lat, lon, radius: 50 },
      data: {
        temperature: baseTemp + (Math.random() - 0.5) * 5,
        co2Concentration: co2Base + (Math.random() - 0.5) * 20,
        humidity: 60 + (Math.random() - 0.5) * 20,
        pressure: 1013 + (Math.random() - 0.5) * 50,
        windSpeed: 5 + Math.random() * 15,
        windDirection: Math.random() * 360,
        precipitation: Math.random() * 100,
        cloudCover: Math.random() * 100
      },
      metadata: {
        resolution: '1km',
        accuracy: 0.95,
        quality: 'high'
      }
    };
  }

  async getSatelliteImagery(lat: number, lon: number, date: string): Promise<NASADataPoint> {
    return {
      id: `satellite_${lat}_${lon}_${date}`,
      source: 'NASA MODIS',
      type: 'satellite',
      timestamp: date,
      coordinates: { lat, lon, radius: 25 },
      data: {
        imagery: `https://api.nasa.gov/planetary/earth/imagery?lat=${lat}&lon=${lon}&date=${date}&api_key=${this.apiKey}`,
        resolution: '250m',
        bands: ['B01', 'B02', 'B03', 'B04', 'B05', 'B06', 'B07'],
        processingLevel: 'L2'
      },
      metadata: {
        resolution: '250m',
        accuracy: 0.98,
        quality: 'high'
      }
    };
  }

  async getAtmosphericData(lat: number, lon: number, year: number): Promise<NASADataPoint> {
    return {
      id: `atmospheric_${lat}_${lon}_${year}`,
      source: 'NASA AIRS',
      type: 'atmospheric',
      timestamp: new Date(year, 0, 1).toISOString(),
      coordinates: { lat, lon, radius: 100 },
      data: {
        co2Concentration: 280 + (year - 1950) * 1.5 + (Math.random() - 0.5) * 30,
        methaneConcentration: 0.7 + (year - 1950) * 0.01 + (Math.random() - 0.5) * 0.1,
        ozoneConcentration: 300 + (Math.random() - 0.5) * 50,
        temperature: 15 + (lat * -0.5) + (year - 2000) * 0.02 + (Math.random() - 0.5) * 3,
        pressure: 1013 + (Math.random() - 0.5) * 30,
        humidity: 50 + (Math.random() - 0.5) * 30
      },
      metadata: {
        resolution: '50km',
        accuracy: 0.92,
        quality: 'high'
      }
    };
  }

  async getOceanicData(lat: number, lon: number, year: number): Promise<NASADataPoint> {
    return {
      id: `oceanic_${lat}_${lon}_${year}`,
      source: 'NASA OCEAN',
      type: 'oceanic',
      timestamp: new Date(year, 0, 1).toISOString(),
      coordinates: { lat, lon, radius: 200 },
      data: {
        seaSurfaceTemperature: 20 + (lat * -0.3) + (year - 2000) * 0.01 + (Math.random() - 0.5) * 2,
        seaLevel: 0 + (year - 2000) * 0.003 + (Math.random() - 0.5) * 0.1,
        salinity: 35 + (Math.random() - 0.5) * 2,
        ph: 8.1 + (Math.random() - 0.5) * 0.2,
        chlorophyll: 0.5 + Math.random() * 2,
        waveHeight: 1 + Math.random() * 3
      },
      metadata: {
        resolution: '25km',
        accuracy: 0.88,
        quality: 'medium'
      }
    };
  }

  async getTerrestrialData(lat: number, lon: number, year: number): Promise<NASADataPoint> {
    return {
      id: `terrestrial_${lat}_${lon}_${year}`,
      source: 'NASA LAND',
      type: 'terrestrial',
      timestamp: new Date(year, 0, 1).toISOString(),
      coordinates: { lat, lon, radius: 10 },
      data: {
        vegetationIndex: 0.3 + Math.random() * 0.4,
        soilMoisture: 20 + Math.random() * 40,
        landSurfaceTemperature: 15 + (lat * -0.4) + (year - 2000) * 0.02 + (Math.random() - 0.5) * 4,
        albedo: 0.1 + Math.random() * 0.3,
        biomass: 100 + Math.random() * 500,
        deforestation: Math.random() * 10
      },
      metadata: {
        resolution: '1km',
        accuracy: 0.90,
        quality: 'high'
      }
    };
  }

  // Get comprehensive data for AI analysis
  async getComprehensiveData(
    lat: number, 
    lon: number, 
    year: number
  ): Promise<NASADataPoint[]> {
    const [climate, atmospheric, oceanic, terrestrial] = await Promise.all([
      this.getClimateData(lat, lon, year),
      this.getAtmosphericData(lat, lon, year),
      this.getOceanicData(lat, lon, year),
      this.getTerrestrialData(lat, lon, year)
    ]);

    return [climate, atmospheric, oceanic, terrestrial];
  }

  // Get global data for multiple locations
  async getGlobalData(year: number, locations: Array<{lat: number, lon: number}>): Promise<NASADataPoint[]> {
    const allData: NASADataPoint[] = [];
    
    for (const location of locations) {
      const data = await this.getComprehensiveData(location.lat, location.lon, year);
      allData.push(...data);
    }
    
    return allData;
  }

  // Get historical data for trend analysis
  async getHistoricalData(
    lat: number, 
    lon: number, 
    startYear: number, 
    endYear: number
  ): Promise<NASADataPoint[]> {
    const allData: NASADataPoint[] = [];
    
    for (let year = startYear; year <= endYear; year += 5) {
      const data = await this.getComprehensiveData(lat, lon, year);
      allData.push(...data);
    }
    
    return allData;
  }
}

export const nasaDataService = new NASADataService();
export default nasaDataService;
