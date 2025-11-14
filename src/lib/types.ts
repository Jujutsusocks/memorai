import type { SRSData } from './srs';

export interface Delta {
  ops: Array<{
    insert?: string | { image?: string };
    attributes?: Record<string, unknown>;
  }>;
}

export interface MediaAttachment {
  images?: string[];
  audio?: string[];
}

export interface Set {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  lastStudiedAt?: number;
  cardIds: string[];
}

export interface Card {
  id: string;
  setId: string;
  front: Delta | string;
  back: Delta | string;
  media?: MediaAttachment;
  tags?: string[];
  createdAt: number;
  due?: number;
  srsData?: SRSData;
}

export interface Quiz {
  id: string;
  setId: string;
  createdAt: number;
  questions: Array<{
    cardId: string;
    type: 'recognition' | 'recall' | 'multiple-choice';
  }>;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  setId: string;
  startedAt: number;
  completedAt?: number;
  responses: Array<{
    cardId: string;
    correct: boolean;
    timeSpent: number;
  }>;
  score?: number;
}

export interface ChatMessage {
  id: string;
  setId?: string;
  cardId?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface UserPrefs {
  theme: 'light' | 'dark' | 'system';
  aiEnabled: boolean;
  providerMeta?: {
    provider: string;
    apiKey?: string;
    model?: string;
  };
}

export type StorageKey = 'sets' | 'cards' | 'quizzes' | 'quizAttempts' | 'chatMessages' | 'userPrefs';
