
import React from 'react';

export type AppView = 'newchat' | 'dashboard';

export type AIMode = 'talkdraft' | 'visionart' | 'vocalmind' | 'codemaster' | 'promptmaster' | 'cutscene' | 'hearsounds' | 'investigationprocess';

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  sources?: { title: string; uri: string }[];
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  mode: AIMode;
  messages: Message[];
  createdAt: Date;
}

export interface AIModeConfig {
  id: AIMode;
  label: string;
  icon: React.ReactNode;
  description: string;
}

export interface ModeOption {
  id: string;
  label: string;
  value: string;
}

export interface ModeOptionsGroup {
  modeId: AIMode;
  title: string;
  options: ModeOption[];
}
