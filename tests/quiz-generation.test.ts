import { describe, it, expect, beforeEach } from 'vitest';
import { 
  generateDistractors, 
  shuffleArray, 
  calculateScore,
  fuzzyMatch,
  stripHtml
} from '../../src/lib/utils';
import { Card } from '../../src/lib/types';

describe('Quiz Generation Logic', () => {
  let mockCards: Card[];

  beforeEach(() => {
    mockCards = [
      {
        id: 'card1',
        setId: 'set1',
        front: 'What is the capital of France?',
        back: 'Paris',
        createdAt: Date.now(),
      },
      {
        id: 'card2',
        setId: 'set1',
        front: 'What is the capital of Germany?',
        back: 'Berlin',
        createdAt: Date.now(),
      },
      {
        id: 'card3',
        setId: 'set1',
        front: 'What is the capital of Italy?',
        back: 'Rome',
        createdAt: Date.now(),
      },
      {
        id: 'card4',
        setId: 'set1',
        front: 'What is the capital of Spain?',
        back: 'Madrid',
        createdAt: Date.now(),
      },
      {
        id: 'card5',
        setId: 'set1',
        front: 'What is the capital of UK?',
        back: 'London',
        createdAt: Date.now(),
      },
    ];
  });

  describe('generateDistractors', () => {
    it('should generate correct number of distractors', () => {
      const distractors = generateDistractors('Paris', mockCards, 3);
      expect(distractors).toHaveLength(3);
    });

    it('should not include the correct answer in distractors', () => {
      const distractors = generateDistractors('Paris', mockCards, 3);
      expect(distractors).not.toContain('Paris');
    });

    it('should return unique distractors', () => {
      const distractors = generateDistractors('Paris', mockCards, 3);
      const uniqueDistractors = [...new Set(distractors)];
      expect(distractors).toEqual(uniqueDistractors);
    });

    it('should use answers from other cards as distractors', () => {
      const distractors = generateDistractors('Paris', mockCards, 3);
      const allAnswers = mockCards.map(card => stripHtml(card.back));
      
      distractors.forEach(distractor => {
        expect(allAnswers).toContain(distractor);
      });
    });

    it('should handle empty card list', () => {
      const distractors = generateDistractors('Paris', [], 3);
      expect(distractors).toHaveLength(0);
    });

    it('should handle when not enough unique answers exist', () => {
      const limitedCards = [
        ...mockCards.slice(0, 2), // Only 2 other cards
      ];
      
      const distractors = generateDistractors('Paris', limitedCards, 3);
      expect(distractors.length).toBeLessThanOrEqual(2);
    });

    it('should handle HTML content in card answers', () => {
      const cardsWithHtml = [
        {
          id: 'card1',
          setId: 'set1',
          front: 'Question 1',
          back: '<p>Answer 1</p>',
          createdAt: Date.now(),
        },
        {
          id: 'card2',
          setId: 'set1',
          front: 'Question 2',
          back: '<strong>Answer 2</strong>',
          createdAt: Date.now(),
        },
      ];
      
      const distractors = generateDistractors('Answer 1', cardsWithHtml, 1);
      expect(distractors[0]).toBe('Answer 2');
    });

    it('should handle case when correct answer is not in cards', () => {
      const distractors = generateDistractors('Not in cards', mockCards, 3);
      expect(distractors).toHaveLength(3);
      expect(distractors).not.toContain('Not in cards');
    });
  });

  describe('shuffleArray', () => {
    it('should return array of same length', () => {
      const original = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(original);
      expect(shuffled).toHaveLength(original.length);
    });

    it('should contain same elements', () => {
      const original = [1, 2, 3, 4, 5];
      const shuffled = shuffleArray(original);
      expect(shuffled.sort()).toEqual(original.sort());
    });

    it('should create different order (most of the time)', () => {
      const original = Array.from({ length: 10 }, (_, i) => i);
      
      // Try multiple times to account for random chance
      let differentOrderFound = false;
      for (let i = 0; i < 10; i++) {
        const shuffled = shuffleArray(original);
        if (JSON.stringify(shuffled) !== JSON.stringify(original)) {
          differentOrderFound = true;
          break;
        }
      }
      
      expect(differentOrderFound).toBe(true);
    });

    it('should not modify original array', () => {
      const original = [1, 2, 3, 4, 5];
      const originalCopy = [...original];
      shuffleArray(original);
      expect(original).toEqual(originalCopy);
    });

    it('should handle empty array', () => {
      const shuffled = shuffleArray([]);
      expect(shuffled).toEqual([]);
    });

    it('should handle single element array', () => {
      const shuffled = shuffleArray([1]);
      expect(shuffled).toEqual([1]);
    });
  });

  describe('calculateScore', () => {
    it('should calculate 100% for all correct', () => {
      const responses = [
        { correct: true },
        { correct: true },
        { correct: true },
      ];
      expect(calculateScore(responses)).toBe(100);
    });

    it('should calculate 0% for all incorrect', () => {
      const responses = [
        { correct: false },
        { correct: false },
        { correct: false },
      ];
      expect(calculateScore(responses)).toBe(0);
    });

    it('should calculate correct percentage', () => {
      const responses = [
        { correct: true },
        { correct: false },
        { correct: true },
        { correct: false },
        { correct: true },
      ];
      expect(calculateScore(responses)).toBe(60);
    });

    it('should handle empty responses', () => {
      const responses: Array<{ correct: boolean }> = [];
      expect(calculateScore(responses)).toBe(0);
    });

    it('should round to nearest integer', () => {
      const responses = [
        { correct: true },
        { correct: true },
        { correct: false },
      ];
      expect(calculateScore(responses)).toBe(67); // 2/3 * 100 = 66.66... rounded to 67
    });
  });

  describe('fuzzyMatch', () => {
    it('should match exact strings', () => {
      expect(fuzzyMatch('hello', 'hello')).toBe(true);
    });

    it('should match case-insensitive', () => {
      expect(fuzzyMatch('Hello', 'hello')).toBe(true);
      expect(fuzzyMatch('HELLO', 'hello')).toBe(true);
    });

    it('should match with extra whitespace', () => {
      expect(fuzzyMatch('  hello  ', 'hello')).toBe(true);
      expect(fuzzyMatch('hello', '  hello  ')).toBe(true);
    });

    it('should match when target contains input', () => {
      expect(fuzzyMatch('hello', 'hello world')).toBe(true);
    });

    it('should match when input contains target', () => {
      expect(fuzzyMatch('hello world', 'hello')).toBe(true);
    });

    it('should use default threshold for close matches', () => {
      expect(fuzzyMatch('helo', 'hello')).toBe(true);
      expect(fuzzyMatch('helloo', 'hello')).toBe(true);
    });

    it('should respect custom threshold', () => {
      expect(fuzzyMatch('helo', 'hello', 0.9)).toBe(false);
      expect(fuzzyMatch('helo', 'hello', 0.5)).toBe(true);
    });

    it('should reject very different strings', () => {
      expect(fuzzyMatch('hello', 'goodbye')).toBe(false);
    });

    it('should handle empty strings', () => {
      expect(fuzzyMatch('', '')).toBe(true);
      expect(fuzzyMatch('', 'hello')).toBe(false);
      expect(fuzzyMatch('hello', '')).toBe(false);
    });

    it('should handle single character differences', () => {
      expect(fuzzyMatch('cat', 'car')).toBe(true);
      expect(fuzzyMatch('cat', 'bat')).toBe(true);
    });

    it('should handle transpositions', () => {
      expect(fuzzyMatch('teh', 'the')).toBe(true);
    });

    it('should handle punctuation differences', () => {
      expect(fuzzyMatch('hello!', 'hello')).toBe(true);
      expect(fuzzyMatch('hello', 'hello!')).toBe(true);
    });
  });

  describe('stripHtml', () => {
    it('should remove HTML tags', () => {
      expect(stripHtml('<p>Hello</p>')).toBe('Hello');
      expect(stripHtml('<strong>Bold</strong> text')).toBe('Bold text');
    });

    it('should handle nested tags', () => {
      expect(stripHtml('<div><p><strong>Hello</strong></p></div>')).toBe('Hello');
    });

    it('should handle self-closing tags', () => {
      expect(stripHtml('Hello<br/>world')).toBe('Helloworld');
    });

    it('should handle attributes', () => {
      expect(stripHtml('<a href="https://example.com">Link</a>')).toBe('Link');
    });

    it('should handle empty strings', () => {
      expect(stripHtml('')).toBe('');
    });

    it('should handle plain text without HTML', () => {
      expect(stripHtml('Plain text')).toBe('Plain text');
    });

    it('should handle malformed HTML gracefully', () => {
      expect(stripHtml('<p>Unclosed paragraph')).toBe('Unclosed paragraph');
      expect(stripHtml('Broken</p>HTML')).toBe('BrokenHTML');
    });
  });

  describe('Integration Tests', () => {
    it('should generate complete multiple choice question', () => {
      const correctAnswer = 'Paris';
      const distractors = generateDistractors(correctAnswer, mockCards, 3);
      const allOptions = [correctAnswer, ...distractors];
      const shuffledOptions = shuffleArray(allOptions);
      
      expect(shuffledOptions).toHaveLength(4);
      expect(shuffledOptions).toContain(correctAnswer);
      expect(distractors).not.toContain(correctAnswer);
      expect(distractors.length).toBe(3);
    });

    it('should handle quiz generation for small sets', () => {
      const smallSet = mockCards.slice(0, 3);
      const correctAnswer = stripHtml(smallSet[0].back);
      const distractors = generateDistractors(correctAnswer, smallSet, 2);
      
      expect(distractors.length).toBeLessThanOrEqual(2);
      expect(distractors).not.toContain(correctAnswer);
    });

    it('should calculate scores for mixed question types', () => {
      const responses = [
        { correct: true, timeSpent: 5000 },
        { correct: false, timeSpent: 3000 },
        { correct: true, timeSpent: 7000 },
        { correct: true, timeSpent: 2000 },
        { correct: false, timeSpent: 4000 },
      ];
      
      const score = calculateScore(responses);
      expect(score).toBe(60);
    });
  });
});