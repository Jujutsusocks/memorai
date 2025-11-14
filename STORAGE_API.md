# Storage API Documentation

## Overview

Memora uses IndexedDB via localForage for client-side persistence. All data is stored locally in the browser.

## Type Definitions

### Core Types

```typescript
interface Set {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  lastStudiedAt?: number;
  cardIds: string[];
}

interface Card {
  id: string;
  setId: string;
  front: Delta | string;
  back: Delta | string;
  media?: MediaAttachment;
  tags?: string[];
  createdAt: number;
  due?: number;
}

interface Quiz {
  id: string;
  setId: string;
  createdAt: number;
  questions: Array<{
    cardId: string;
    type: 'recognition' | 'recall' | 'multiple-choice';
  }>;
}

interface QuizAttempt {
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

interface ChatMessage {
  id: string;
  setId?: string;
  cardId?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

interface UserPrefs {
  theme: 'light' | 'dark' | 'system';
  aiEnabled: boolean;
  providerMeta?: {
    provider: string;
    apiKey?: string;
    model?: string;
  };
}
```

## API Methods

### Sets

#### `createSet(data: Omit<Set, 'id' | 'createdAt' | 'updatedAt'>): Promise<Set>`
Creates a new study set.

```typescript
const set = await createSet({
  title: 'My Study Set',
  cardIds: [],
});
```

#### `getSet(id: string): Promise<Set | null>`
Retrieves a set by ID.

```typescript
const set = await getSet('set_123');
```

#### `getAllSets(): Promise<Set[]>`
Retrieves all sets, sorted by most recently updated.

```typescript
const sets = await getAllSets();
```

#### `updateSet(id: string, data: Partial<Omit<Set, 'id' | 'createdAt'>>): Promise<Set | null>`
Updates a set. Returns null if set doesn't exist.

```typescript
const updated = await updateSet('set_123', {
  title: 'Updated Title',
  lastStudiedAt: Date.now(),
});
```

#### `deleteSet(id: string): Promise<void>`
Deletes a set and all its associated cards.

```typescript
await deleteSet('set_123');
```

### Cards

#### `createCard(data: Omit<Card, 'id' | 'createdAt'>): Promise<Card>`
Creates a new card and adds it to the specified set.

```typescript
const card = await createCard({
  setId: 'set_123',
  front: 'Question',
  back: 'Answer',
  tags: ['tag1', 'tag2'],
});
```

#### `getCard(id: string): Promise<Card | null>`
Retrieves a card by ID.

```typescript
const card = await getCard('card_123');
```

#### `getCardsBySetId(setId: string): Promise<Card[]>`
Retrieves all cards for a specific set.

```typescript
const cards = await getCardsBySetId('set_123');
```

#### `updateCard(id: string, data: Partial<Omit<Card, 'id' | 'createdAt'>>): Promise<Card | null>`
Updates a card. Returns null if card doesn't exist.

```typescript
const updated = await updateCard('card_123', {
  front: 'Updated Question',
});
```

#### `deleteCard(id: string): Promise<void>`
Deletes a card and removes it from its set.

```typescript
await deleteCard('card_123');
```

### User Preferences

#### `getUserPrefs(): Promise<UserPrefs | null>`
Retrieves user preferences.

```typescript
const prefs = await getUserPrefs();
```

#### `setUserPrefs(prefs: UserPrefs): Promise<UserPrefs>`
Sets user preferences (replaces all).

```typescript
const prefs = await setUserPrefs({
  theme: 'dark',
  aiEnabled: true,
});
```

#### `updateUserPrefs(data: Partial<UserPrefs>): Promise<UserPrefs | null>`
Updates user preferences (partial update).

```typescript
const updated = await updateUserPrefs({
  theme: 'light',
});
```

### Utility Methods

#### `initializeStorage(): Promise<void>`
Initializes storage with default preferences if none exist. Should be called on app startup.

```typescript
await initializeStorage();
```

#### `clearAllData(): Promise<void>`
Clears all data (except user preferences). Useful for testing or reset functionality.

```typescript
await clearAllData();
```

#### `exportData(): Promise<ExportedData>`
Exports all data for backup or transfer.

```typescript
const data = await exportData();
console.log(data); // { sets, cards, quizzes, quizAttempts, chatMessages, userPrefs }
```

## Storage Schema

Data is stored in separate IndexedDB stores:

- `sets` - Study set metadata
- `cards` - Flashcard content
- `quizzes` - Quiz definitions
- `quizAttempts` - Quiz attempt history
- `chatMessages` - AI chat history
- `userPrefs` - User preferences

All stores are part of the `memora` database (version 1).

## ID Generation

IDs are generated using the pattern: `{type}_{timestamp}_{random}`

Example: `set_1700000000000_abc123def`

This ensures:
- Uniqueness across types
- Chronological ordering
- Low collision probability
