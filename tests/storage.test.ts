import { describe, it, expect, beforeEach } from 'vitest';
import {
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
  clearAllData,
} from '@/lib/storage';

describe('Storage - Sets', () => {
  beforeEach(async () => {
    await clearAllData();
  });

  it('should create a new set', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    expect(set).toBeDefined();
    expect(set.id).toBeDefined();
    expect(set.title).toBe('Test Set');
    expect(set.cardIds).toEqual([]);
    expect(set.createdAt).toBeDefined();
    expect(set.updatedAt).toBeDefined();
  });

  it('should retrieve a set by id', async () => {
    const created = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const retrieved = await getSet(created.id);
    expect(retrieved).toEqual(created);
  });

  it('should return null for non-existent set', async () => {
    const result = await getSet('non-existent-id');
    expect(result).toBeNull();
  });

  it('should get all sets', async () => {
    await createSet({ title: 'Set 1', cardIds: [] });
    await createSet({ title: 'Set 2', cardIds: [] });
    await createSet({ title: 'Set 3', cardIds: [] });

    const sets = await getAllSets();
    expect(sets).toHaveLength(3);
    expect(sets[0].updatedAt).toBeGreaterThanOrEqual(sets[1].updatedAt);
  });

  it('should update a set', async () => {
    const created = await createSet({
      title: 'Original Title',
      cardIds: [],
    });

    await new Promise(resolve => setTimeout(resolve, 10));

    const updated = await updateSet(created.id, {
      title: 'Updated Title',
    });

    expect(updated).toBeDefined();
    expect(updated?.title).toBe('Updated Title');
    expect(updated?.updatedAt).toBeGreaterThanOrEqual(created.updatedAt);
  });

  it('should return null when updating non-existent set', async () => {
    const result = await updateSet('non-existent-id', { title: 'New Title' });
    expect(result).toBeNull();
  });

  it('should delete a set', async () => {
    const created = await createSet({
      title: 'To Delete',
      cardIds: [],
    });

    await deleteSet(created.id);
    const retrieved = await getSet(created.id);
    expect(retrieved).toBeNull();
  });

  it('should delete associated cards when deleting a set', async () => {
    const set = await createSet({
      title: 'Set with Cards',
      cardIds: [],
    });

    const card1 = await createCard({
      setId: set.id,
      front: 'Front 1',
      back: 'Back 1',
    });

    const card2 = await createCard({
      setId: set.id,
      front: 'Front 2',
      back: 'Back 2',
    });

    await deleteSet(set.id);

    const retrievedCard1 = await getCard(card1.id);
    const retrievedCard2 = await getCard(card2.id);

    expect(retrievedCard1).toBeNull();
    expect(retrievedCard2).toBeNull();
  });
});

describe('Storage - Cards', () => {
  beforeEach(async () => {
    await clearAllData();
  });

  it('should create a new card', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const card = await createCard({
      setId: set.id,
      front: 'Front text',
      back: 'Back text',
      tags: ['tag1', 'tag2'],
    });

    expect(card).toBeDefined();
    expect(card.id).toBeDefined();
    expect(card.setId).toBe(set.id);
    expect(card.front).toBe('Front text');
    expect(card.back).toBe('Back text');
    expect(card.tags).toEqual(['tag1', 'tag2']);
    expect(card.createdAt).toBeDefined();
  });

  it('should add card id to set when creating card', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const card = await createCard({
      setId: set.id,
      front: 'Front',
      back: 'Back',
    });

    const updatedSet = await getSet(set.id);
    expect(updatedSet?.cardIds).toContain(card.id);
  });

  it('should retrieve a card by id', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const created = await createCard({
      setId: set.id,
      front: 'Front',
      back: 'Back',
    });

    const retrieved = await getCard(created.id);
    expect(retrieved).toEqual(created);
  });

  it('should get all cards for a set', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    await createCard({ setId: set.id, front: 'F1', back: 'B1' });
    await createCard({ setId: set.id, front: 'F2', back: 'B2' });
    await createCard({ setId: set.id, front: 'F3', back: 'B3' });

    const cards = await getCardsBySetId(set.id);
    expect(cards).toHaveLength(3);
  });

  it('should update a card', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const created = await createCard({
      setId: set.id,
      front: 'Original Front',
      back: 'Original Back',
    });

    const updated = await updateCard(created.id, {
      front: 'Updated Front',
    });

    expect(updated).toBeDefined();
    expect(updated?.front).toBe('Updated Front');
    expect(updated?.back).toBe('Original Back');
  });

  it('should delete a card', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const created = await createCard({
      setId: set.id,
      front: 'Front',
      back: 'Back',
    });

    await deleteCard(created.id);
    const retrieved = await getCard(created.id);
    expect(retrieved).toBeNull();
  });

  it('should remove card id from set when deleting card', async () => {
    const set = await createSet({
      title: 'Test Set',
      cardIds: [],
    });

    const card = await createCard({
      setId: set.id,
      front: 'Front',
      back: 'Back',
    });

    await deleteCard(card.id);

    const updatedSet = await getSet(set.id);
    expect(updatedSet?.cardIds).not.toContain(card.id);
  });
});
