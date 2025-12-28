export enum MessageRole {
  USER = 'user',
  MODEL = 'model'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: Date;
  isError?: boolean;
  sources?: { title: string; uri: string }[];
}

export interface QuickPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface LegalCategory {
  name: string;
  description: string;
  icon: string;
}