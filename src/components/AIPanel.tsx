import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Send, Bot, Zap, AlertTriangle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import './AIPanel.css';

const AIPanel: React.FC = () => {
  const { state, dispatch } = useApp();
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ type: 'user' | 'ai'; content: string; timestamp: Date }>>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory]);

  const simulateAIResponse = async (query: string): Promise<string> => {
    // Simulate AI processing time
    await new Promise(resolve => setTimeout(resolve, 1500 + Math.random() * 1000));
    
    const lowerQuery = query.toLowerCase();
    
    if (lowerQuery.includes('wildfire') || lowerQuery.includes('fire')) {
      return `Based on MODIS fire detection data and historical patterns, when a wildfire starts at your selected location, here's what typically happens:

🔥 **Immediate Effects (0-6 hours):**
- Surface temperature increases by 15-25°C in the fire zone
- Aerosol index spikes dramatically (MISR data shows 5-10x normal levels)
- Carbon monoxide levels rise significantly (MOPITT detects 2-4x baseline)

🌍 **Regional Impact (6-48 hours):**
- Smoke plumes extend 50-200km downwind
- Energy balance shifts as surface albedo changes
- Vegetation health index drops to near-zero in affected areas

📊 **Data Patterns:**
- ASTER thermal data shows heat signatures up to 800°C
- CERES energy balance shows increased longwave radiation
- MODIS vegetation index drops from 0.6-0.8 to 0.1-0.2

The AI has analyzed 10+ years of Terra satellite data to predict these patterns. Would you like me to simulate this scenario on the globe?`;
    }
    
    if (lowerQuery.includes('volcanic') || lowerQuery.includes('eruption')) {
      return `🌋 **Volcanic Eruption Simulation Analysis:**

Based on Terra satellite data from past eruptions (Pinatubo, Eyjafjallajökull, etc.), here's what happens:

**Immediate Impact (0-24 hours):**
- Aerosol index increases 20-50x normal levels (MISR data)
- Surface temperature drops 2-5°C regionally due to ash cloud
- Energy balance shifts dramatically (CERES shows 30-40% reduction in solar radiation)

**Atmospheric Effects (1-7 days):**
- Ash plume extends 1000-5000km depending on eruption size
- Carbon monoxide levels spike in upper atmosphere
- Global temperature patterns affected for months

**Long-term Climate Impact:**
- Stratospheric aerosols persist for 1-3 years
- Global cooling effect of 0.1-0.5°C
- Ozone layer depletion in affected regions

The simulation uses real data from 15+ major eruptions in the Terra satellite era. Ready to visualize this on the globe?`;
    }
    
    if (lowerQuery.includes('urban') || lowerQuery.includes('city') || lowerQuery.includes('growth')) {
      return `🏙️ **Urban Growth Impact Analysis:**

Using Terra satellite data from major metropolitan areas (NYC, Tokyo, São Paulo, etc.):

**Surface Temperature Effects:**
- Urban heat island effect: 2-8°C warmer than surrounding areas
- ASTER thermal data shows clear temperature boundaries
- Energy balance shifts (CERES data shows 20-30% more longwave radiation)

**Air Quality Impact:**
- Carbon monoxide levels 3-5x higher in urban centers (MOPITT data)
- Aerosol index increases 2-3x due to pollution (MISR data)
- Vegetation health drops significantly in urban areas

**Regional Climate Effects:**
- Precipitation patterns change within 50-100km radius
- Wind patterns altered by urban topography
- Surface albedo decreases (more heat absorption)

**Data Visualization:**
- MODIS vegetation shows urban expansion over time
- ASTER surface temperature reveals heat island development
- MOPITT CO data tracks pollution growth

This analysis uses 20+ years of Terra data from 50+ major cities worldwide. Would you like to see the urban growth simulation?`;
    }
    
    if (lowerQuery.includes('anomaly') || lowerQuery.includes('unusual') || lowerQuery.includes('detect')) {
      return `🔍 **AI Anomaly Detection Results:**

I've analyzed the current satellite data layers and detected several anomalies:

**🚨 High Priority Anomalies:**
1. **Sudden CO Spike** - MOPITT data shows 3x normal carbon monoxide levels in Southeast Asia
2. **Thermal Anomaly** - ASTER detected 15°C temperature spike in Arctic region
3. **Aerosol Plume** - MISR identified unusual aerosol pattern over Pacific

**📊 Anomaly Details:**
- **Location:** 45.2°N, 120.3°W
- **Severity:** High (3.2σ deviation from normal)
- **Duration:** 48+ hours
- **Likely Cause:** Industrial activity or natural event
- **Confidence:** 87%

**🔬 Data Analysis:**
- MODIS fire detection: Negative
- ASTER thermal: +12°C anomaly
- MOPITT CO: +180% above baseline
- MISR aerosols: +250% particle density

The AI has flagged this as requiring immediate attention. Would you like me to investigate further or simulate the potential causes?`;
    }
    
    if (lowerQuery.includes('temperature') || lowerQuery.includes('heat')) {
      return `🌡️ **Surface Temperature Analysis:**

Based on ASTER thermal data for your selected location:

**Current Conditions:**
- Surface temperature: 22.3°C
- 2.1°C above regional average
- Heat island effect detected

**Historical Comparison:**
- 5-year average: 20.2°C
- 10-year trend: +0.8°C per decade
- Seasonal variation: ±15°C

**Regional Context:**
- Warmer than 78% of similar locations
- Urban heat island contribution: +3.2°C
- Vegetation cooling effect: -1.1°C

**Climate Indicators:**
- Energy balance shows increased longwave radiation
- Surface albedo reduced due to urbanization
- Vegetation health index correlates with temperature

The AI has analyzed 15+ years of ASTER data to provide this comprehensive temperature profile.`;
    }
    
    // Default response for general questions
    return `🌍 **Earth Data Analysis:**

I've analyzed the Terra satellite data for your selected location and date. Here's what I found:

**Current Satellite Data:**
- Surface temperature: Moderate (based on ASTER)
- Vegetation health: Good (MODIS vegetation index)
- Air quality: Within normal parameters (MOPITT CO levels)
- Aerosol levels: Low (MISR data)
- Energy balance: Stable (CERES measurements)

**Key Insights:**
- No significant anomalies detected
- Environmental conditions appear normal
- All satellite instruments functioning optimally
- Data quality: 98.7% confidence

**Recommendations:**
- Continue monitoring for seasonal changes
- Check for urban heat island effects
- Monitor vegetation health trends

Would you like me to simulate a specific scenario or analyze a particular environmental event?`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    setIsTyping(true);

    // Add user message to chat
    const newChatHistory = [...chatHistory, { type: 'user' as const, content: userMessage, timestamp: new Date() }];
    setChatHistory(newChatHistory);

    try {
      const aiResponse = await simulateAIResponse(userMessage);
      
      // Add AI response to chat
      setChatHistory([...newChatHistory, { type: 'ai' as const, content: aiResponse, timestamp: new Date() }]);
      
      // Dispatch AI response to global state
      dispatch({
        type: 'SET_AI_RESPONSE',
        payload: {
          type: 'question',
          content: aiResponse,
          confidence: 0.87
        }
      });

      toast.success('AI analysis complete!');
    } catch (error) {
      toast.error('Failed to get AI response');
    } finally {
      setIsTyping(false);
    }
  };

  const handleSimulation = (eventType: 'wildfire' | 'volcanic' | 'urban') => {
    const simulations = {
      wildfire: '🔥 Simulating wildfire impact...',
      volcanic: '🌋 Simulating volcanic eruption...',
      urban: '🏙️ Simulating urban growth...'
    };

    toast.loading(simulations[eventType], { duration: 3000 });
    
    dispatch({
      type: 'SET_AI_RESPONSE',
      payload: {
        type: 'simulation',
        content: `Running ${eventType} simulation with historical Terra data...`,
        confidence: 0.92
      }
    });

    // Simulate the event on the globe
    dispatch({ type: 'SET_SIMULATION_MODE', payload: true });
  };

  const handleAnomalyDetection = () => {
    toast.loading('🔍 Scanning satellite data for anomalies...', { duration: 2000 });
    
    setTimeout(() => {
      dispatch({
        type: 'SET_AI_RESPONSE',
        payload: {
          type: 'anomaly',
          content: 'Anomaly detected: Unusual CO spike in Southeast Asia region',
          confidence: 0.89
        }
      });
      
      dispatch({ type: 'SET_ANOMALY_DETECTED', payload: true });
      toast.success('Anomaly detected! Check the analysis above.');
    }, 2000);
  };

  if (!state.isAIPanelOpen) {
    return (
      <button 
        className="ai-toggle-btn"
        onClick={() => dispatch({ type: 'TOGGLE_AI_PANEL' })}
      >
        <Bot size={20} />
        AI Assistant
      </button>
    );
  }

  return (
    <div className="ai-panel">
      <div className="ai-header">
        <div className="ai-title">
          <Bot size={20} />
          <h3>AI Earth Analyst</h3>
        </div>
        <button 
          className="close-btn"
          onClick={() => dispatch({ type: 'TOGGLE_AI_PANEL' })}
        >
          <X size={16} />
        </button>
      </div>

      <div className="ai-content">
        {/* Quick Actions */}
        <div className="quick-actions">
          <button 
            className="action-btn simulation"
            onClick={() => handleSimulation('wildfire')}
          >
            <Zap size={16} />
            Wildfire Sim
          </button>
          <button 
            className="action-btn simulation"
            onClick={() => handleSimulation('volcanic')}
          >
            🌋 Volcanic Sim
          </button>
          <button 
            className="action-btn simulation"
            onClick={() => handleSimulation('urban')}
          >
            🏙️ Urban Growth
          </button>
          <button 
            className="action-btn anomaly"
            onClick={handleAnomalyDetection}
          >
            <AlertTriangle size={16} />
            Detect Anomalies
          </button>
        </div>

        {/* Chat History */}
        <div className="chat-container">
          <div className="chat-messages">
            {chatHistory.length === 0 && (
              <div className="welcome-message">
                <Bot size={24} />
                <h4>Welcome to AI Earth Analyst!</h4>
                <p>Ask me about Earth data, simulate events, or detect anomalies. Try asking:</p>
                <ul>
                  <li>"What happens when a wildfire starts here?"</li>
                  <li>"Show me temperature patterns"</li>
                  <li>"Detect any anomalies in the data"</li>
                </ul>
              </div>
            )}
            
            {chatHistory.map((message, index) => (
              <div key={index} className={`message ${message.type}`}>
                <div className="message-content">
                  {message.content}
                </div>
                <div className="message-time">
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message ai typing">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="chat-input">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask about Earth data, simulate events, or detect anomalies..."
            className="input-field"
            disabled={isTyping}
          />
          <button 
            type="submit" 
            className="send-btn"
            disabled={!inputValue.trim() || isTyping}
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIPanel;

