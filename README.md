# 🌍 Earth Dashboard

An interactive 3D Earth dashboard with NASA Terra satellite data and AI-powered analysis features.

## 🚀 Features

### 3D Interactive Globe
- Built with Cesium JS for smooth 3D visualization
- Rotate, zoom, and pan with intuitive controls
- Real-time satellite imagery integration

### NASA Satellite Layers
- **MODIS**: Vegetation, fires, land cover
- **ASTER**: Surface temperature, geological mapping
- **MOPITT**: Carbon monoxide and air quality
- **MISR**: Aerosol analysis and cloud properties
- **CERES**: Energy balance and radiation

### 🤖 AI Features
- **AI Data Assistant**: Ask questions about Earth data
- **Impact Simulation**: Simulate wildfires, volcanic eruptions, urban growth
- **Anomaly Detection**: Automatic detection of unusual events
- **Smart Analysis**: AI-powered insights and explanations

### 📊 Live Dashboard
- Real-time data metrics
- Surface temperature monitoring
- Air quality indicators
- Energy balance tracking
- Data quality assessment

### 📚 Data Pedia
- Interactive learning guide
- Detailed instrument information
- Technical specifications
- Real-world examples

## 🛠️ Tech Stack

- **Frontend**: React 18 with TypeScript
- **3D Globe**: Cesium JS
- **Styling**: CSS3 with modern features
- **State Management**: React Context API
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Notifications**: React Hot Toast

## 🚀 Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Start the development server:**
```bash
npm start
```

3. **Open your browser:**
Navigate to `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## 🌐 NASA Data Integration

The application integrates with NASA's Worldview API to provide:

- **Real-time satellite imagery**
- **Historical data access**
- **Multiple data layers**
- **High-resolution imagery**

### Data Sources
- NASA Worldview API
- Terra satellite instruments
- WMTS tile services
- Real-time data feeds

## 🎮 Usage

### Globe Navigation
- **Mouse**: Click and drag to rotate
- **Scroll**: Zoom in/out
- **Right-click**: Pan view
- **Click location**: Select for analysis

### Layer Controls
- Toggle satellite layers on/off
- Adjust opacity for each layer
- View layer information
- Date selection for historical data

### AI Assistant
- Ask questions about Earth data
- Request simulations
- Detect anomalies
- Get explanations

### Dashboard
- View live metrics
- Monitor data quality
- Track active layers
- Performance indicators

## 🔧 Configuration

### Cesium Configuration
The app uses Cesium Ion for 3D terrain and imagery. You may need to:

1. Get a free Cesium Ion token
2. Update the token in `src/components/Globe.tsx`

### NASA API
The app uses public NASA APIs that don't require authentication for basic functionality.

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile devices
- Various screen sizes

## 🎨 Styling

The app uses a modern dark theme with:
- **Primary Color**: #EAB84E (Golden Yellow)
- **Accent Color**: #D01B22 (Red)
- **Background**: Dark gradient
- **Typography**: Inter font family

## 🚀 Performance

- Optimized 3D rendering
- Efficient data loading
- Smooth animations
- Responsive interactions

## 🔮 Future Enhancements

- [ ] Real-time data streaming
- [ ] Advanced AI models
- [ ] More satellite instruments
- [ ] Collaborative features
- [ ] Export capabilities
- [ ] Mobile app version

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For support, please open an issue on GitHub.

---

**Built with ❤️ for Earth observation and environmental awareness**

