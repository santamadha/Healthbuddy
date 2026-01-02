
export type AnimationType = 'wave' | 'thinking' | 'dance' | 'disappointment' | 'comfort' | 'idle';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  animation?: AnimationType;
  timestamp: number;
}

export interface GeminiResponse {
  text: string;
  animation: AnimationType;
}
