import React, { useState, useEffect, useRef } from 'react';
import { Bot, Send, Loader, Brain, Eye, TrendingUp, AlertTriangle } from 'lucide-react';
import { aiAgent, AIResponse, NASAData, AppContext } from '../services/aiAgent';
import './AIAgent.css';

interface AIAgentProps {
  appContext: AppContext;
  nasaData: NASAData[];
}

const AIAgent: React.FC<AIAgentProps> = ({ appContext, nasaData }) => {
  const [messages, setMessages] = useState<Array<{ id: string; type: 'user' | 'ai'; content: string; response?: AIResponse }>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: input.trim()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await aiAgent.analyzeEarthData(nasaData, appContext, input.trim());
      
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: response.content,
        response: response
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: `I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const getResponseIcon = (response?: AIResponse) => {
    if (!response) return <Bot size={16} />;
    
    switch (response.type) {
      case 'analysis': return <Brain size={16} />;
      case 'visualization': return <Eye size={16} />;
      case 'prediction': return <TrendingUp size={16} />;
      case 'insight': return <AlertTriangle size={16} />;
      default: return <Bot size={16} />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return '#4ade80'; // green
    if (confidence >= 0.6) return '#fbbf24'; // yellow
    return '#f87171'; // red
  };

  return (
    <div className={`ai-agent ${isExpanded ? 'expanded' : 'collapsed'}`}>
      <div className="ai-agent-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="ai-agent-title">
          <Bot size={20} />
          <span>AI Earth Analyst</span>
        </div>
        <div className="ai-agent-status">
          <div className="status-indicator active"></div>
          <span>Online</span>
        </div>
      </div>

      {isExpanded && (
        <div className="ai-agent-content">
          <div className="ai-agent-messages">
            {messages.length === 0 && (
              <div className="welcome-message">
                <Bot size={24} />
                <h3>Welcome to AI Earth Analyst</h3>
                <p>I can analyze NASA data, climate patterns, and provide insights about Earth's changing environment. Ask me anything!</p>
                <div className="suggested-queries">
                  <button onClick={() => setInput("What's the current CO2 concentration trend?")}>
                    CO2 Trends
                  </button>
                  <button onClick={() => setInput("Show me climate anomalies in the Arctic")}>
                    Arctic Anomalies
                  </button>
                  <button onClick={() => setInput("Predict future climate changes")}>
                    Future Predictions
                  </button>
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div key={message.id} className={`message ${message.type}`}>
                <div className="message-header">
                  {message.type === 'ai' ? getResponseIcon(message.response) : <div className="user-avatar">U</div>}
                  <span className="message-type">
                    {message.type === 'ai' ? 'AI Analyst' : 'You'}
                  </span>
                  {message.response && (
                    <span 
                      className="confidence-badge"
                      style={{ backgroundColor: getConfidenceColor(message.response.confidence) }}
                    >
                      {Math.round(message.response.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
                <div className="message-content">
                  {message.content}
                </div>
                {message.response?.visualization && (
                  <div className="visualization-suggestion">
                    <Eye size={16} />
                    <span>Suggested visualization: {message.response.visualization.type}</span>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="message ai">
                <div className="message-header">
                  <Loader size={16} className="spinning" />
                  <span>AI Analyst</span>
                </div>
                <div className="message-content">
                  Analyzing Earth data and NASA information...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="ai-agent-input">
            <div className="input-container">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about climate data, NASA observations, or Earth science..."
                disabled={isLoading}
              />
              <button 
                onClick={handleSendMessage}
                disabled={!input.trim() || isLoading}
                className="send-button"
              >
                {isLoading ? <Loader size={16} className="spinning" /> : <Send size={16} />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AIAgent;
