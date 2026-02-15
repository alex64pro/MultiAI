
import React from 'react';

export type AppView = 'newchat' | 'dashboard';

export type AIMode = 'talkdraft' | 'visionart' | 'vocalmind' | 'codemaster' | 'promptmaster' | 'cutscene' | 'hearsounds' | 'investigationprocess';

export interface Attitude {
  id: string;
  label: string;
  instruction: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  slideshow?: {
    images: string[];
    audio: string;
  };
  sources?: { title: string; uri: string }[];
  timestamp: Date;
}

export interface AIModeConfig {
  id: AIMode;
  label: string;
  icon: React.ReactNode;
  description: string;
}

export interface PromptTemplate {
  role: string;
  task: string;
  context: string;
  constraints: string;
  outputFormat: string;
}
