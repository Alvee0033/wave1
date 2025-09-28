import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Loader, Bot, User } from 'lucide-react';
import { voiceAssistant, VoiceResponse } from '../services/voiceAssistant';
import { aiAgent, NASAData, AppContext } from '../services/aiAgent';
import './VoiceAssistant.css';

interface VoiceAssistantProps {
  appContext: AppContext;
  nasaData: NASAData[];
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ appContext, nasaData }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversation, setConversation] = useState<Array<{
    id: string;
    type: 'user' | 'ai';
    content: string;
    timestamp: number;
  }>>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const conversationEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVoiceInput = useCallback(async (input: string) => {
    if (!input.trim()) return;

    // Add user message to conversation
    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: input.trim(),
      timestamp: Date.now()
    };
    setConversation(prev => [...prev, userMessage]);
    setIsProcessing(true);

    try {
      // Use streaming analysis for real-time responses
      let fullResponse = '';
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: '',
        timestamp: Date.now()
      };
      
      // Add empty AI message first for real-time updates
      setConversation(prev => [...prev, aiMessage]);

      const aiResponse = await aiAgent.analyzeEarthDataStreaming(
        nasaData, 
        appContext, 
        input.trim(),
        (chunk: string) => {
          // Update the AI message content in real-time
          fullResponse += chunk;
          setConversation(prev => 
            prev.map(msg => 
              msg.id === aiMessage.id 
                ? { ...msg, content: fullResponse }
                : msg
            )
          );
          
          // Speak chunks immediately for real-time feedback
          if (chunk.trim()) {
            voiceAssistant.speakQuick(chunk);
          }
        }
      );

      // Update final response
      setConversation(prev => 
        prev.map(msg => 
          msg.id === aiMessage.id 
            ? { ...msg, content: aiResponse.content }
            : msg
        )
      );

    } catch (error) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: `I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        timestamp: Date.now()
      };
      setConversation(prev => [...prev, errorMessage]);
      
      await voiceAssistant.speakQuick("I'm sorry, I encountered an error. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }, [nasaData, appContext]);

  useEffect(() => {
    // Set up voice assistant callbacks
    voiceAssistant.onTranscript((response: VoiceResponse) => {
      setTranscript(response.transcript);
      
      if (response.isFinal) {
        handleVoiceInput(response.transcript);
        setTranscript('');
      }
    });

    voiceAssistant.onSpeakingChange((speaking: boolean) => {
      setIsSpeaking(speaking);
    });

    // Auto-start listening for always-on voice assistant (with delay to ensure permissions)
    setTimeout(() => {
      voiceAssistant.startListening();
    }, 1000);

    return () => {
      voiceAssistant.destroy();
    };
  }, [handleVoiceInput]);

  useEffect(() => {
    scrollToBottom();
  }, [conversation]);

  const toggleListening = () => {
    if (isListening) {
      voiceAssistant.stopListening();
    } else {
      voiceAssistant.startListening();
    }
  };

  const toggleSpeaking = () => {
    if (isSpeaking) {
      voiceAssistant.stopSpeaking();
    }
  };

  const clearConversation = () => {
    setConversation([]);
    setTranscript('');
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      {/* Glowing Orb - Always visible at top center */}
      <div className="voice-orb-container">
        <div 
          className={`voice-orb ${isListening ? 'listening' : isSpeaking ? 'speaking' : 'idle'}`}
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="orb-inner">
            <div className="orb-core">
              {isProcessing ? (
                <Loader size={24} className="spinning" />
              ) : isSpeaking ? (
                <Volume2 size={24} />
              ) : isListening ? (
                <Mic size={24} />
              ) : (
                <Bot size={24} />
              )}
            </div>
          </div>
          <div className="orb-pulse"></div>
          <div className="orb-ripple"></div>
        </div>
        
        {/* Status text */}
        <div className="orb-status">
          {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : isProcessing ? 'Processing...' : 'Ready'}
        </div>
        
        {/* Manual start button if auto-start fails */}
        {!isListening && !isSpeaking && !isProcessing && (
          <button 
            className="manual-start-btn"
            onClick={() => voiceAssistant.startListening()}
            title="Click to start voice recognition"
          >
            🎤 Start Voice Assistant
          </button>
        )}
      </div>

      {/* Expanded conversation panel */}
      {isExpanded && (
        <div className="voice-conversation-panel">
          <div className="conversation-header">
            <h3>Voice Earth Analyst</h3>
            <button onClick={() => setIsExpanded(false)} className="close-btn">×</button>
          </div>
          
          <div className="conversation-container">
            {conversation.length === 0 && (
              <div className="welcome-message">
                <Bot size={32} />
                <h4>Voice Earth Analyst</h4>
                <p>Speak naturally to analyze climate data and NASA observations</p>
                <div className="voice-tips">
                  <div className="tip">🎤 "What's the CO2 trend?"</div>
                  <div className="tip">🌡️ "Temperature anomalies"</div>
                  <div className="tip">🌊 "Sea level rise"</div>
                  <div className="tip">⚡ "Real-time climate data"</div>
                </div>
              </div>
            )}

            {conversation.map((message) => (
              <div key={message.id} className={`conversation-message ${message.type}`}>
                <div className="message-avatar">
                  {message.type === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className="message-content">
                  <div className="message-text">{message.content}</div>
                  <div className="message-time">{formatTime(message.timestamp)}</div>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="conversation-message ai processing">
                <div className="message-avatar">
                  <Loader size={16} className="spinning" />
                </div>
                <div className="message-content">
                  <div className="message-text">Getting real-time analysis...</div>
                </div>
              </div>
            )}

            {transcript && (
              <div className="conversation-message user interim">
                <div className="message-avatar">
                  <User size={16} />
                </div>
                <div className="message-content">
                  <div className="message-text">{transcript}</div>
                  <div className="message-time">Listening...</div>
                </div>
              </div>
            )}

            <div ref={conversationEndRef} />
          </div>

          <div className="voice-controls">
            <div className="control-buttons">
              <button
                className={`control-btn ${isListening ? 'active' : ''}`}
                onClick={toggleListening}
                disabled={isSpeaking}
              >
                {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                <span>{isListening ? 'Stop' : 'Listen'}</span>
              </button>

              <button
                className={`control-btn ${isSpeaking ? 'active' : ''}`}
                onClick={toggleSpeaking}
                disabled={!isSpeaking}
              >
                {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
                <span>{isSpeaking ? 'Stop' : 'Mute'}</span>
              </button>

              <button
                className="control-btn clear"
                onClick={clearConversation}
                disabled={conversation.length === 0}
              >
                <span>Clear</span>
              </button>
            </div>

            <div className="voice-status">
              <div className="status-item">
                <div className={`status-dot ${isListening ? 'listening' : ''}`}></div>
                <span>Voice Recognition</span>
              </div>
              <div className="status-item">
                <div className={`status-dot ${isSpeaking ? 'speaking' : ''}`}></div>
                <span>Text-to-Speech</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VoiceAssistant;

