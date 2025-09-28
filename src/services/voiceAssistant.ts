// Voice Assistant Service with Low Latency
export interface VoiceConfig {
  language: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
}

export interface TTSConfig {
  voice: string;
  rate: number;
  pitch: number;
  volume: number;
}

export interface VoiceResponse {
  transcript: string;
  confidence: number;
  isFinal: boolean;
  timestamp: number;
}

class VoiceAssistant {
  private recognition: SpeechRecognition | null = null;
  private synthesis: SpeechSynthesis | null = null;
  private isListening: boolean = false;
  private isSpeaking: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private onTranscriptCallback?: (response: VoiceResponse) => void;
  private onSpeakingCallback?: (isSpeaking: boolean) => void;

  constructor() {
    this.initializeSpeechRecognition();
    this.initializeSpeechSynthesis();
  }

  private initializeSpeechRecognition(): void {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.setupRecognition();
        console.log('✅ Speech recognition initialized');
      } else {
        console.warn('❌ Speech recognition not supported in this browser');
        alert('Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.');
      }
    }
  }

  private initializeSpeechSynthesis(): void {
    if (typeof window !== 'undefined') {
      this.synthesis = window.speechSynthesis;
    }
  }

  private setupRecognition(): void {
    if (!this.recognition) return;

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';
    this.recognition.maxAlternatives = 1;
    
    // Optimize for speed and US English
    (this.recognition as any).serviceURI = 'https://www.google.com/speech-api/v2/recognize';

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('Voice recognition started');
    };

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.resultIndex];
      const transcript = result[0].transcript;
      const confidence = result[0].confidence;

      if (this.onTranscriptCallback) {
        this.onTranscriptCallback({
          transcript,
          confidence,
          isFinal: result.isFinal,
          timestamp: Date.now()
        });
      }
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('Voice recognition ended');
    };
  }

  startListening(): void {
    if (this.recognition && !this.isListening) {
      try {
        // Request microphone permission first
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then(() => {
            this.recognition!.start();
            console.log('🎤 Voice recognition started successfully');
          })
          .catch((error) => {
            console.error('❌ Microphone permission denied:', error);
            alert('Microphone access is required for voice assistant. Please enable it in your browser settings.');
          });
      } catch (error) {
        console.error('Failed to start voice recognition:', error);
      }
    }
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  speak(text: string, config?: Partial<TTSConfig>): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Speech synthesis not supported'));
        return;
      }

      // Stop any current speech
      this.synthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Configure voice for US English - wait for voices to load
      const getVoice = () => {
        const voices = this.synthesis!.getVoices();
        if (voices.length === 0) {
          // Voices not loaded yet, try again in 100ms
          setTimeout(() => {
            const voices = this.synthesis!.getVoices();
            const preferredVoice = voices.find(voice => 
              (voice.name.includes('Google') && voice.lang.startsWith('en-US')) ||
              (voice.name.includes('Microsoft') && voice.lang.startsWith('en-US')) ||
              voice.name.includes('Samantha') ||
              voice.name.includes('Alex') ||
              voice.lang === 'en-US'
            );
            
            if (preferredVoice) {
              utterance.voice = preferredVoice;
            }
          }, 100);
        } else {
          const preferredVoice = voices.find(voice => 
            (voice.name.includes('Google') && voice.lang.startsWith('en-US')) ||
            (voice.name.includes('Microsoft') && voice.lang.startsWith('en-US')) ||
            voice.name.includes('Samantha') ||
            voice.name.includes('Alex') ||
            voice.lang === 'en-US'
          );
          
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }
        }
      };
      
      getVoice();

      // Apply configuration for faster speech
      utterance.rate = config?.rate || 1.2; // Faster default rate
      utterance.pitch = config?.pitch || 1.0;
      utterance.volume = config?.volume || 1.0;
      utterance.lang = 'en-US';

      utterance.onstart = () => {
        this.isSpeaking = true;
        console.log('🗣️ TTS started speaking');
        if (this.onSpeakingCallback) {
          this.onSpeakingCallback(true);
        }
      };

      utterance.onend = () => {
        this.isSpeaking = false;
        console.log('🗣️ TTS finished speaking');
        if (this.onSpeakingCallback) {
          this.onSpeakingCallback(false);
        }
        resolve();
      };

      utterance.onerror = (event) => {
        console.error('🗣️ TTS error:', event);
        this.isSpeaking = false;
        if (this.onSpeakingCallback) {
          this.onSpeakingCallback(false);
        }
        reject(new Error(`Speech synthesis error: ${event.error}`));
      };

      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  stopSpeaking(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.isSpeaking = false;
      if (this.onSpeakingCallback) {
        this.onSpeakingCallback(false);
      }
    }
  }

  // Streaming TTS for real-time responses
  async speakStreaming(text: string, onChunk?: (chunk: string) => void): Promise<void> {
    // Split text into smaller chunks for faster streaming
    const chunks = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i].trim();
      if (chunk.length === 0) continue;

      if (onChunk) {
        onChunk(chunk);
      }

      await this.speak(chunk, {
        rate: 1.4, // Much faster for real-time
        pitch: 1.0,
        volume: 1.0
      });

      // Minimal pause between chunks
      await new Promise(resolve => setTimeout(resolve, 50));
    }
  }

  // Quick response for low latency
  async speakQuick(text: string): Promise<void> {
    return this.speak(text, {
      rate: 1.5, // Much faster speech for real-time
      pitch: 1.0, // Normal pitch
      volume: 1.0
    });
  }

  // Set up event callbacks
  onTranscript(callback: (response: VoiceResponse) => void): void {
    this.onTranscriptCallback = callback;
  }

  onSpeakingChange(callback: (isSpeaking: boolean) => void): void {
    this.onSpeakingCallback = callback;
  }

  // Getters
  get listening(): boolean {
    return this.isListening;
  }

  get speaking(): boolean {
    return this.isSpeaking;
  }

  // Check browser support
  static isSupported(): boolean {
    if (typeof window === 'undefined') return false;
    
    const hasRecognition = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    const hasSynthesis = !!window.speechSynthesis;
    
    return hasRecognition && hasSynthesis;
  }

  // Get available voices
  getVoices(): SpeechSynthesisVoice[] {
    if (!this.synthesis) return [];
    return this.synthesis.getVoices();
  }

  // Cleanup
  // Test TTS functionality
  async testTTS(): Promise<void> {
    console.log('🧪 Testing TTS...');
    await this.speak('Hello, this is a test of the text to speech system.');
  }

  destroy(): void {
    this.stopListening();
    this.stopSpeaking();
    this.onTranscriptCallback = undefined;
    this.onSpeakingCallback = undefined;
  }
}

export const voiceAssistant = new VoiceAssistant();
export default voiceAssistant;
