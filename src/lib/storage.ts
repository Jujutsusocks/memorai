import localforage from 'localforage';
import type {
  Set,
  Card,
  Quiz,
  QuizAttempt,
  ChatMessage,
  UserPrefs,
} from './types';

const DB_NAME = 'memora';
const DB_VERSION = 1;

const stores = {
  sets: localforage.createInstance({
    name: DB_NAME,
    storeName: 'sets',
    version: DB_VERSION,
  }),
  cards: localforage.createInstance({
    name: DB_NAME,
    storeName: 'cards',
    version: DB_VERSION,
  }),
  quizzes: localforage.createInstance({
    name: DB_NAME,
    storeName: 'quizzes',
    version: DB_VERSION,
  }),
  quizAttempts: localforage.createInstance({
    name: DB_NAME,
    storeName: 'quizAttempts',
    version: DB_VERSION,
  }),
  chatMessages: localforage.createInstance({
    name: DB_NAME,
    storeName: 'chatMessages',
    version: DB_VERSION,
  }),
  userPrefs: localforage.createInstance({
    name: DB_NAME,
    storeName: 'userPrefs',
    version: DB_VERSION,
  }),
};

export async function initializeStorage(): Promise<void> {
  const prefs = await getUserPrefs();
  if (!prefs) {
    await setUserPrefs({
      theme: 'system',
      aiEnabled: false,
    });
  }
}

export async function createSet(data: Omit<Set, 'id' | 'createdAt' | 'updatedAt'>): Promise<Set> {
  const id = `set_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const now = Date.now();
  const set: Set = {
    id,
    ...data,
    createdAt: now,
    updatedAt: now,
  };
  await stores.sets.setItem(id, set);
  return set;
}

export async function getSet(id: string): Promise<Set | null> {
  return stores.sets.getItem<Set>(id);
}

export async function getAllSets(): Promise<Set[]> {
  const sets: Set[] = [];
  await stores.sets.iterate<Set, void>((value: Set) => {
    sets.push(value);
  });
  return sets.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function updateSet(id: string, data: Partial<Omit<Set, 'id' | 'createdAt'>>): Promise<Set | null> {
  const existing = await getSet(id);
  if (!existing) return null;
  
  const updated: Set = {
    ...existing,
    ...data,
    updatedAt: Date.now(),
  };
  await stores.sets.setItem(id, updated);
  return updated;
}

export async function deleteSet(id: string): Promise<void> {
  await stores.sets.removeItem(id);
  const cards = await getCardsBySetId(id);
  for (const card of cards) {
    await deleteCard(card.id);
  }
}

export async function createCard(data: Omit<Card, 'id' | 'createdAt'>): Promise<Card> {
  const id = `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const card: Card = {
    id,
    ...data,
    createdAt: Date.now(),
  };
  await stores.cards.setItem(id, card);
  
  const set = await getSet(data.setId);
  if (set) {
    await updateSet(set.id, {
      cardIds: [...set.cardIds, id],
    });
  }
  
  return card;
}

export async function getCard(id: string): Promise<Card | null> {
  return stores.cards.getItem<Card>(id);
}

export async function getCardsBySetId(setId: string): Promise<Card[]> {
  const cards: Card[] = [];
  await stores.cards.iterate<Card, void>((value: Card) => {
    if (value.setId === setId) {
      cards.push(value);
    }
  });
  return cards.sort((a, b) => a.createdAt - b.createdAt);
}

export async function updateCard(id: string, data: Partial<Omit<Card, 'id' | 'createdAt'>>): Promise<Card | null> {
  const existing = await getCard(id);
  if (!existing) return null;
  
  const updated: Card = {
    ...existing,
    ...data,
  };
  await stores.cards.setItem(id, updated);
  return updated;
}

export async function deleteCard(id: string): Promise<void> {
  const card = await getCard(id);
  if (card) {
    const set = await getSet(card.setId);
    if (set) {
      await updateSet(set.id, {
        cardIds: set.cardIds.filter(cid => cid !== id),
      });
    }
  }
  await stores.cards.removeItem(id);
}

export async function createQuiz(data: Omit<Quiz, 'id' | 'createdAt'>): Promise<Quiz> {
  const id = `quiz_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const quiz: Quiz = {
    id,
    ...data,
    createdAt: Date.now(),
  };
  await stores.quizzes.setItem(id, quiz);
  return quiz;
}

export async function getQuiz(id: string): Promise<Quiz | null> {
  return stores.quizzes.getItem<Quiz>(id);
}

export async function createQuizAttempt(data: Omit<QuizAttempt, 'id'>): Promise<QuizAttempt> {
  const id = `attempt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const attempt: QuizAttempt = {
    id,
    ...data,
  };
  await stores.quizAttempts.setItem(id, attempt);
  return attempt;
}

export async function getQuizAttempt(id: string): Promise<QuizAttempt | null> {
  return stores.quizAttempts.getItem<QuizAttempt>(id);
}

export async function updateQuizAttempt(id: string, data: Partial<Omit<QuizAttempt, 'id'>>): Promise<QuizAttempt | null> {
  const existing = await getQuizAttempt(id);
  if (!existing) return null;
  
  const updated: QuizAttempt = {
    ...existing,
    ...data,
  };
  await stores.quizAttempts.setItem(id, updated);
  return updated;
}

export async function createChatMessage(data: Omit<ChatMessage, 'id' | 'timestamp'>): Promise<ChatMessage> {
  const id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const message: ChatMessage = {
    id,
    ...data,
    timestamp: Date.now(),
  };
  await stores.chatMessages.setItem(id, message);
  return message;
}

export async function getChatMessages(setId?: string, cardId?: string): Promise<ChatMessage[]> {
  const messages: ChatMessage[] = [];
  await stores.chatMessages.iterate<ChatMessage, void>((value: ChatMessage) => {
    if (
      (!setId || value.setId === setId) &&
      (!cardId || value.cardId === cardId)
    ) {
      messages.push(value);
    }
  });
  return messages.sort((a, b) => a.timestamp - b.timestamp);
}

export async function getUserPrefs(): Promise<UserPrefs | null> {
  return stores.userPrefs.getItem<UserPrefs>('preferences');
}

export async function setUserPrefs(prefs: UserPrefs): Promise<UserPrefs> {
  await stores.userPrefs.setItem('preferences', prefs);
  return prefs;
}

export async function updateUserPrefs(data: Partial<UserPrefs>): Promise<UserPrefs | null> {
  const existing = await getUserPrefs();
  if (!existing) return null;
  
  const updated: UserPrefs = {
    ...existing,
    ...data,
  };
  await stores.userPrefs.setItem('preferences', updated);
  return updated;
}

export async function clearAllData(): Promise<void> {
  await Promise.all([
    stores.sets.clear(),
    stores.cards.clear(),
    stores.quizzes.clear(),
    stores.quizAttempts.clear(),
    stores.chatMessages.clear(),
  ]);
}

export async function exportData(): Promise<{
  sets: Set[];
  cards: Card[];
  quizzes: Quiz[];
  quizAttempts: QuizAttempt[];
  chatMessages: ChatMessage[];
  userPrefs: UserPrefs | null;
}> {
  const [sets, cards, quizzes, quizAttempts, chatMessages, userPrefs] = await Promise.all([
    getAllSets(),
    (async () => {
      const allCards: Card[] = [];
      await stores.cards.iterate<Card, void>((value: Card) => {
        allCards.push(value);
      });
      return allCards;
    })(),
    (async () => {
      const allQuizzes: Quiz[] = [];
      await stores.quizzes.iterate<Quiz, void>((value: Quiz) => {
        allQuizzes.push(value);
      });
      return allQuizzes;
    })(),
    (async () => {
      const allAttempts: QuizAttempt[] = [];
      await stores.quizAttempts.iterate<QuizAttempt, void>((value: QuizAttempt) => {
        allAttempts.push(value);
      });
      return allAttempts;
    })(),
    getChatMessages(),
    getUserPrefs(),
  ]);

  return { sets, cards, quizzes, quizAttempts, chatMessages, userPrefs };
}

export const storage = {
  initialize: initializeStorage,
  createSet,
  getSet,
  getAllSets,
  updateSet,
  deleteSet,
  createCard,
  getCard,
  getCardsBySetId,
  updateCard,
  deleteCard,
  createQuiz,
  getQuiz,
  createQuizAttempt,
  getQuizAttempt,
  updateQuizAttempt,
  createChatMessage,
  getChatMessages,
  getUserPrefs,
  setUserPrefs,
  updateUserPrefs,
  clearAllData,
  exportData,
};
