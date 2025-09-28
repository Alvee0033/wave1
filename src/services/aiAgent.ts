// AI Agent Service using Google GenAI SDK
import { GoogleGenAI } from '@google/genai';

export interface AIResponse {
  type: 'analysis' | 'visualization' | 'prediction' | 'insight';
  content: string;
  data?: any;
  visualization?: {
    type: 'chart' | 'map' | 'timeline' | '3d';
    config: any;
  };
  confidence: number;
  timestamp: string;
}

export interface NASAData {
  source: string;
  type: 'satellite' | 'atmospheric' | 'oceanic' | 'terrestrial' | 'climate';
  data: any;
  timestamp: string;
  coordinates?: {
    lat: number;
    lon: number;
    radius?: number;
  };
}

export interface AppContext {
  currentView: string;
  selectedYear: number;
  co2Data: any;
  anomalies: any[];
  userLocation?: {
    lat: number;
    lon: number;
  };
}

class AIAgent {
  private ai: GoogleGenAI;
  private model: string;

         constructor() {
           this.ai = new GoogleGenAI({
             apiKey: 'AIzaSyCGYNwiZz-LZSURDdQZhmLVFTRI6cjtqm8',
           });
           this.model = 'gemini-2.0-flash';
         }

  async analyzeEarthData(
    nasaData: NASAData[],
    appContext: AppContext,
    userQuery: string
  ): Promise<AIResponse> {
    try {
      const prompt = this.buildAnalysisPrompt(nasaData, appContext, userQuery);
      
             const config = {
               thinkingConfig: {
                 thinkingBudget: 0, // Disable thinking for faster responses with 2.0 Flash
               },
             };

      const contents = [
        {
          role: 'user',
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ];

      const response = await this.ai.models.generateContentStream({
        model: this.model,
        config,
        contents,
      });

      let fullResponse = '';
      for await (const chunk of response) {
        fullResponse += chunk.text || '';
      }
      
      return this.parseAIResponse(fullResponse, nasaData, appContext);
    } catch (error) {
      console.error('AI Agent Error:', error);
      return {
        type: 'insight',
        content: `I encountered an error analyzing the data: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        confidence: 0,
        timestamp: new Date().toISOString()
      };
    }
  }

  private buildAnalysisPrompt(nasaData: NASAData[], appContext: AppContext, userQuery: string): string {
    return `
You are an advanced AI Earth Science Analyst with access to real-time NASA data and climate information. 

CONTEXT:
- Current View: ${appContext.currentView}
- Selected Year: ${appContext.selectedYear}
- User Query: "${userQuery}"

NASA DATA AVAILABLE:
${nasaData.map(data => `
- Source: ${data.source}
- Type: ${data.type}
- Timestamp: ${data.timestamp}
- Coordinates: ${data.coordinates ? `${data.coordinates.lat}, ${data.coordinates.lon}` : 'Global'}
- Data: ${JSON.stringify(data.data, null, 2)}
`).join('\n')}

APP CONTEXT:
- CO2 Data: ${JSON.stringify(appContext.co2Data, null, 2)}
- Anomalies: ${appContext.anomalies.length} detected
- User Location: ${appContext.userLocation ? `${appContext.userLocation.lat}, ${appContext.userLocation.lon}` : 'Not specified'}

INSTRUCTIONS:
1. Analyze the provided NASA data in context of the user's query
2. Provide scientific insights about Earth's climate, atmosphere, and environmental changes
3. Suggest relevant visualizations that would help understand the data
4. Make predictions based on current trends
5. Explain complex scientific concepts in accessible language
6. Identify patterns, anomalies, and significant changes
7. Provide actionable insights for climate awareness

RESPONSE FORMAT:
Provide your analysis in JSON format:
{
  "type": "analysis|visualization|prediction|insight",
  "content": "Your detailed analysis here",
  "visualization": {
    "type": "chart|map|timeline|3d",
    "config": "Visualization configuration"
  },
  "confidence": 0.85,
  "timestamp": "2024-01-01T00:00:00Z"
}

Focus on providing actionable, scientifically accurate insights that help users understand Earth's changing climate.
    `;
  }

  private parseAIResponse(content: string, nasaData: NASAData[], appContext: AppContext): AIResponse {
    try {
      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          type: parsed.type || 'insight',
          content: parsed.content || content,
          data: parsed.data,
          visualization: parsed.visualization,
          confidence: parsed.confidence || 0.8,
          timestamp: parsed.timestamp || new Date().toISOString()
        };
      }
    } catch (error) {
      console.warn('Failed to parse AI response as JSON:', error);
    }

    // Fallback to plain text response
    return {
      type: 'insight',
      content: content,
      confidence: 0.7,
      timestamp: new Date().toISOString()
    };
  }

  async generateVisualization(
    data: any,
    visualizationType: string,
    userQuery: string
  ): Promise<any> {
    const prompt = `
Generate a visualization configuration for ${visualizationType} based on the following data and user query: "${userQuery}"

Data: ${JSON.stringify(data, null, 2)}

Provide a JSON configuration that can be used to render the visualization in a web application.
Include:
- Chart type and configuration
- Color schemes appropriate for climate data
- Interactive features
- Data mapping
- Styling options

Focus on making the visualization scientifically accurate and visually appealing for climate data.
    `;

    try {
             const config = {
               thinkingConfig: {
                 thinkingBudget: 0, // Disable thinking for faster responses with 2.0 Flash
               },
             };

      const contents = [
        {
          role: 'user',
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ];

      const response = await this.ai.models.generateContentStream({
        model: this.model,
        config,
        contents,
      });

      let fullResponse = '';
      for await (const chunk of response) {
        fullResponse += chunk.text || '';
      }
      
      // Try to parse as JSON
      const jsonMatch = fullResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return { error: 'Failed to generate visualization configuration' };
    } catch (error) {
      console.error('Visualization generation error:', error);
      return { error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  async getClimateInsights(year: number, location?: { lat: number; lon: number }): Promise<string> {
    const prompt = `
Provide climate insights for year ${year}${location ? ` at coordinates ${location.lat}, ${location.lon}` : ' globally'}.

Focus on:
- Atmospheric changes
- Temperature trends
- CO2 concentration levels
- Environmental impacts
- Future projections
- Scientific significance

Keep the response concise but informative, suitable for a climate dashboard.
    `;

    try {
             const config = {
               thinkingConfig: {
                 thinkingBudget: 0, // Disable thinking for faster responses with 2.0 Flash
               },
             };

      const contents = [
        {
          role: 'user',
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ];

      const response = await this.ai.models.generateContentStream({
        model: this.model,
        config,
        contents,
      });

      let fullResponse = '';
      for await (const chunk of response) {
        fullResponse += chunk.text || '';
      }

      return fullResponse || 'Unable to generate insights';
    } catch (error) {
      console.error('Climate insights error:', error);
      return `Error generating climate insights: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  // Real-time streaming analysis for voice assistant
  async analyzeEarthDataStreaming(
    nasaData: NASAData[],
    appContext: AppContext,
    userQuery: string,
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    try {
      const prompt = this.buildAnalysisPrompt(nasaData, appContext, userQuery);

             const config = {
               thinkingConfig: {
                 thinkingBudget: 0, // Disable thinking for faster responses with 2.0 Flash
               },
             };

      const contents = [
        {
          role: 'user',
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ];

      const response = await this.ai.models.generateContentStream({
        model: this.model,
        config,
        contents,
      });

      let fullResponse = '';
      for await (const chunk of response) {
        const chunkText = chunk.text || '';
        fullResponse += chunkText;
        onChunk(chunkText); // Stream chunks for real-time TTS
      }

      return this.parseAIResponse(fullResponse, nasaData, appContext);
    } catch (error) {
      console.error('AI Agent Streaming Error:', error);
      return {
        type: 'insight',
        content: `I encountered an error analyzing the data: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        confidence: 0,
        timestamp: new Date().toISOString()
      };
    }
  }
}

export const aiAgent = new AIAgent();
export default aiAgent;
