# Type Definitions Export

## Core Types

All type definitions are exported from `src/lib/types.ts`:

```typescript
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
```

## Supporting Types

```typescript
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

export type StorageKey = 'sets' | 'cards' | 'quizzes' | 'quizAttempts' | 'chatMessages' | 'userPrefs';
```

## Usage

Import types in your code:

```typescript
import type { Set, Card, UserPrefs } from '@/lib/types';
```

## Field Descriptions

### Set
- `id`: Unique identifier (auto-generated)
- `title`: Display name of the set
- `createdAt`: Unix timestamp of creation
- `updatedAt`: Unix timestamp of last update
- `lastStudiedAt`: Optional Unix timestamp of last study session
- `cardIds`: Array of card IDs belonging to this set

### Card
- `id`: Unique identifier (auto-generated)
- `setId`: ID of parent set
- `front`: Question/prompt (can be rich text Delta or plain string)
- `back`: Answer/response (can be rich text Delta or plain string)
- `media`: Optional images and audio attachments
- `tags`: Optional array of tag strings for organization
- `createdAt`: Unix timestamp of creation
- `due`: Optional Unix timestamp for spaced repetition scheduling

### Quiz
- `id`: Unique identifier (auto-generated)
- `setId`: ID of set this quiz is based on
- `createdAt`: Unix timestamp of creation
- `questions`: Array of question definitions with type

### QuizAttempt
- `id`: Unique identifier (auto-generated)
- `quizId`: ID of quiz being attempted
- `setId`: ID of set (denormalized for quick access)
- `startedAt`: Unix timestamp when attempt started
- `completedAt`: Optional Unix timestamp when completed
- `responses`: Array of user responses with correctness and timing
- `score`: Optional calculated score (percentage or points)

### ChatMessage
- `id`: Unique identifier (auto-generated)
- `setId`: Optional ID of related set
- `cardId`: Optional ID of related card
- `role`: Message sender (user, assistant, or system)
- `content`: Message text content
- `timestamp`: Unix timestamp of message

### UserPrefs
- `theme`: UI theme preference (light, dark, or system)
- `aiEnabled`: Whether AI features are enabled
- `providerMeta`: Optional AI provider configuration

## Timestamps

All timestamps are Unix timestamps (milliseconds since epoch):

```typescript
const now = Date.now(); // Current timestamp
const date = new Date(timestamp); // Convert to Date object
```

## Delta Format

The `Delta` type is based on Quill.js/Draft.js rich text format. Future tasks will implement rich text editing using this format. For now, cards can use plain strings.

Example Delta:
```json
{
  "ops": [
    { "insert": "Hello " },
    { "insert": "World", "attributes": { "bold": true } },
    { "insert": "\n" }
  ]
}
```
