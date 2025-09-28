import React, { useState } from 'react';
import { 
  Satellite, 
  Thermometer, 
  Wind, 
  Cloud, 
  Sun, 
  BookOpen, 
  ChevronRight,
  ChevronDown,
  Info,
  Play
} from 'lucide-react';
import './DataPedia.css';

interface InstrumentData {
  id: string;
  name: string;
  fullName: string;
  icon: React.ReactNode;
  description: string;
  purpose: string;
  capabilities: string[];
  dataTypes: string[];
  examples: string[];
  technicalSpecs: {
    resolution: string;
    swath: string;
    revisit: string;
    wavelength: string;
  };
}

const DataPedia: React.FC = () => {
  const [selectedInstrument, setSelectedInstrument] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());

  const instruments: InstrumentData[] = [
    {
      id: 'modis',
      name: 'MODIS',
      fullName: 'Moderate Resolution Imaging Spectroradiometer',
      icon: <Satellite size={24} />,
      description: 'MODIS is a key instrument for monitoring Earth\'s land, ocean, and atmosphere.',
      purpose: 'Global monitoring of vegetation, fires, land cover, and atmospheric conditions',
      capabilities: [
        'Fire detection and monitoring',
        'Vegetation health assessment',
        'Land surface temperature',
        'Cloud and aerosol properties',
        'Ocean color and productivity'
      ],
      dataTypes: [
        'Corrected Reflectance',
        'Active Fire Detection',
        'Vegetation Indices',
        'Land Surface Temperature',
        'Aerosol Optical Depth'
      ],
      examples: [
        'Tracking wildfire spread in real-time',
        'Monitoring crop health during growing season',
        'Detecting urban heat islands',
        'Analyzing deforestation patterns'
      ],
      technicalSpecs: {
        resolution: '250m - 1km',
        swath: '2,330 km',
        revisit: '1-2 days',
        wavelength: '36 spectral bands (0.4-14.4 μm)'
      }
    },
    {
      id: 'aster',
      name: 'ASTER',
      fullName: 'Advanced Spaceborne Thermal Emission and Reflection Radiometer',
      icon: <Thermometer size={24} />,
      description: 'ASTER provides high-resolution thermal infrared and visible data for detailed Earth observation.',
      purpose: 'Detailed surface temperature mapping and geological analysis',
      capabilities: [
        'Surface temperature measurement',
        'Geological mapping',
        'Volcanic monitoring',
        'Urban heat island analysis',
        'Mineral identification'
      ],
      dataTypes: [
        'Surface Temperature',
        'Digital Elevation Models',
        'Mineral Maps',
        'Thermal Anomalies',
        'Surface Emissivity'
      ],
      examples: [
        'Monitoring volcanic activity and lava flows',
        'Analyzing urban heat island effects',
        'Mapping geological formations',
        'Tracking temperature changes in polar regions'
      ],
      technicalSpecs: {
        resolution: '15m - 90m',
        swath: '60 km',
        revisit: '16 days',
        wavelength: '14 spectral bands (0.5-12 μm)'
      }
    },
    {
      id: 'mopitt',
      name: 'MOPITT',
      fullName: 'Measurements of Pollution in the Troposphere',
      icon: <Wind size={24} />,
      description: 'MOPITT measures carbon monoxide and methane concentrations in the troposphere.',
      purpose: 'Air quality monitoring and greenhouse gas tracking',
      capabilities: [
        'Carbon monoxide measurement',
        'Methane concentration tracking',
        'Air pollution monitoring',
        'Greenhouse gas analysis',
        'Atmospheric chemistry studies'
      ],
      dataTypes: [
        'CO Total Column',
        'CO Profile',
        'Methane Concentration',
        'Pollution Indices',
        'Atmospheric Chemistry'
      ],
      examples: [
        'Tracking industrial pollution sources',
        'Monitoring wildfire smoke dispersion',
        'Analyzing urban air quality',
        'Studying greenhouse gas emissions'
      ],
      technicalSpecs: {
        resolution: '22 km',
        swath: '640 km',
        revisit: '3 days',
        wavelength: '4.7 μm (CO), 2.3 μm (CH4)'
      }
    },
    {
      id: 'misr',
      name: 'MISR',
      fullName: 'Multi-angle Imaging SpectroRadiometer',
      icon: <Cloud size={24} />,
      description: 'MISR provides multi-angle views of Earth to study aerosols, clouds, and surface properties.',
      purpose: 'Aerosol and cloud analysis from multiple viewing angles',
      capabilities: [
        'Aerosol particle analysis',
        'Cloud height measurement',
        'Surface albedo mapping',
        'Atmospheric composition',
        'Plume tracking'
      ],
      dataTypes: [
        'Aerosol Optical Depth',
        'Cloud Top Height',
        'Surface Albedo',
        'Aerosol Type',
        'Plume Characteristics'
      ],
      examples: [
        'Tracking volcanic ash plumes',
        'Monitoring dust storms',
        'Analyzing cloud properties',
        'Studying atmospheric pollution'
      ],
      technicalSpecs: {
        resolution: '275m - 1.1km',
        swath: '360 km',
        revisit: '9 days',
        wavelength: '4 spectral bands (0.4-0.9 μm)'
      }
    },
    {
      id: 'ceres',
      name: 'CERES',
      fullName: 'Clouds and the Earth\'s Radiant Energy System',
      icon: <Sun size={24} />,
      description: 'CERES measures Earth\'s energy balance and radiation budget.',
      purpose: 'Climate monitoring through energy balance measurements',
      capabilities: [
        'Solar radiation measurement',
        'Thermal radiation tracking',
        'Energy balance analysis',
        'Cloud radiative effects',
        'Climate change monitoring'
      ],
      dataTypes: [
        'Solar Radiation',
        'Thermal Radiation',
        'Energy Balance',
        'Cloud Radiative Effects',
        'Surface Radiation'
      ],
      examples: [
        'Monitoring global warming trends',
        'Analyzing cloud effects on climate',
        'Tracking seasonal energy changes',
        'Studying polar ice albedo'
      ],
      technicalSpecs: {
        resolution: '20 km',
        swath: '1,300 km',
        revisit: 'Daily',
        wavelength: '0.3-200 μm (broadband)'
      }
    }
  ];

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const selectedInstrumentData = instruments.find(inst => inst.id === selectedInstrument);

  return (
    <div className="data-pedia">
      <div className="pedia-header">
        <div className="header-content">
          <h1>📚 Data Pedia</h1>
          <p>Interactive guide to NASA Terra satellite instruments and data</p>
        </div>
      </div>

      <div className="pedia-content">
        {/* Instrument Selection */}
        <div className="instruments-grid">
          {instruments.map(instrument => (
            <div 
              key={instrument.id}
              className={`instrument-card ${selectedInstrument === instrument.id ? 'selected' : ''}`}
              onClick={() => setSelectedInstrument(instrument.id)}
            >
              <div className="instrument-icon">
                {instrument.icon}
              </div>
              <div className="instrument-info">
                <h3>{instrument.name}</h3>
                <p>{instrument.fullName}</p>
                <span className="instrument-desc">{instrument.description}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Information */}
        {selectedInstrumentData && (
          <div className="instrument-details">
            <div className="details-header">
              <div className="details-title">
                {selectedInstrumentData.icon}
                <div>
                  <h2>{selectedInstrumentData.name}</h2>
                  <p>{selectedInstrumentData.fullName}</p>
                </div>
              </div>
            </div>

            <div className="details-content">
              {/* Overview */}
              <div className="detail-section">
                <h3>📖 Overview</h3>
                <p>{selectedInstrumentData.description}</p>
                <div className="purpose-box">
                  <strong>Primary Purpose:</strong> {selectedInstrumentData.purpose}
                </div>
              </div>

              {/* Capabilities */}
              <div className="detail-section">
                <button 
                  className="section-toggle"
                  onClick={() => toggleSection('capabilities')}
                >
                  {expandedSections.has('capabilities') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <h3>🔧 Capabilities</h3>
                </button>
                {expandedSections.has('capabilities') && (
                  <div className="section-content">
                    <ul>
                      {selectedInstrumentData.capabilities.map((capability, index) => (
                        <li key={index}>{capability}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Data Types */}
              <div className="detail-section">
                <button 
                  className="section-toggle"
                  onClick={() => toggleSection('dataTypes')}
                >
                  {expandedSections.has('dataTypes') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <h3>📊 Data Types</h3>
                </button>
                {expandedSections.has('dataTypes') && (
                  <div className="section-content">
                    <div className="data-types-grid">
                      {selectedInstrumentData.dataTypes.map((dataType, index) => (
                        <div key={index} className="data-type-tag">
                          {dataType}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Examples */}
              <div className="detail-section">
                <button 
                  className="section-toggle"
                  onClick={() => toggleSection('examples')}
                >
                  {expandedSections.has('examples') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <h3>💡 Real-World Examples</h3>
                </button>
                {expandedSections.has('examples') && (
                  <div className="section-content">
                    <ul>
                      {selectedInstrumentData.examples.map((example, index) => (
                        <li key={index}>{example}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Technical Specifications */}
              <div className="detail-section">
                <button 
                  className="section-toggle"
                  onClick={() => toggleSection('specs')}
                >
                  {expandedSections.has('specs') ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  <h3>⚙️ Technical Specifications</h3>
                </button>
                {expandedSections.has('specs') && (
                  <div className="section-content">
                    <div className="specs-grid">
                      <div className="spec-item">
                        <span className="spec-label">Spatial Resolution:</span>
                        <span className="spec-value">{selectedInstrumentData.technicalSpecs.resolution}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Swath Width:</span>
                        <span className="spec-value">{selectedInstrumentData.technicalSpecs.swath}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Revisit Time:</span>
                        <span className="spec-value">{selectedInstrumentData.technicalSpecs.revisit}</span>
                      </div>
                      <div className="spec-item">
                        <span className="spec-label">Wavelength Range:</span>
                        <span className="spec-value">{selectedInstrumentData.technicalSpecs.wavelength}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Learning Tips */}
        <div className="learning-tips">
          <h3>🎓 Learning Tips</h3>
          <div className="tips-grid">
            <div className="tip-card">
              <Info size={20} />
              <div>
                <h4>Start with MODIS</h4>
                <p>MODIS provides the most comprehensive Earth observation data and is great for beginners.</p>
              </div>
            </div>
            <div className="tip-card">
              <Play size={20} />
              <div>
                <h4>Try Simulations</h4>
                <p>Use the AI simulation features to see how different events affect satellite data.</p>
              </div>
            </div>
            <div className="tip-card">
              <BookOpen size={20} />
              <div>
                <h4>Explore Layers</h4>
                <p>Toggle different satellite layers on the globe to see how they complement each other.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataPedia;

