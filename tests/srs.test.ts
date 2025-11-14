import { describe, it, expect } from 'vitest';
import { 
  initializeSRS, 
  calculateNextReview, 
  isCardDue, 
  getDaysUntilDue, 
  getDueStatus,
  getMasteryLevel,
  getMasteryBadgeColor
} from '../../src/lib/srs';

describe('SM-2 SRS Algorithm', () => {
  describe('initializeSRS', () => {
    it('should initialize with default values', () => {
      const srs = initializeSRS();
      
      expect(srs.easeFactor).toBe(2.5);
      expect(srs.interval).toBe(1);
      expect(srs.repetitions).toBe(0);
      expect(srs.nextReview).toBeGreaterThan(Date.now());
    });

    it('should accept custom options', () => {
      const srs = initializeSRS({
        initialEaseFactor: 3.0,
        initialInterval: 2,
      });
      
      expect(srs.easeFactor).toBe(3.0);
      expect(srs.interval).toBe(2);
      expect(srs.repetitions).toBe(0);
    });
  });

  describe('calculateNextReview', () => {
    it('should handle quality 0 (total blackout)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 0);
      
      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1);
      expect(result.easeFactor).toBeLessThan(srs.easeFactor);
      expect(result.quality).toBe(0);
    });

    it('should handle quality 1 (incorrect response)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 1);
      
      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1);
      expect(result.easeFactor).toBeLessThan(srs.easeFactor);
      expect(result.quality).toBe(1);
    });

    it('should handle quality 2 (incorrect but easy)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 2);
      
      expect(result.repetitions).toBe(0);
      expect(result.interval).toBe(1);
      expect(result.easeFactor).toBeLessThan(srs.easeFactor);
      expect(result.quality).toBe(2);
    });

    it('should handle quality 3 (correct but difficult)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 3);
      
      expect(result.repetitions).toBe(1);
      expect(result.interval).toBe(1);
      expect(result.quality).toBe(3);
    });

    it('should handle quality 4 (correct but hesitant)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 4);
      
      expect(result.repetitions).toBe(1);
      expect(result.interval).toBe(1);
      expect(result.quality).toBe(4);
    });

    it('should handle quality 5 (perfect response)', () => {
      const srs = initializeSRS();
      const result = calculateNextReview(srs, 5);
      
      expect(result.repetitions).toBe(1);
      expect(result.interval).toBe(1);
      expect(result.quality).toBe(5);
    });

    it('should increase interval correctly for repeated good responses', () => {
      let srs = initializeSRS();
      
      // First correct response
      srs = calculateNextReview(srs, 4);
      expect(srs.interval).toBe(1);
      expect(srs.repetitions).toBe(1);
      
      // Second correct response
      srs = calculateNextReview(srs, 4);
      expect(srs.interval).toBe(6);
      expect(srs.repetitions).toBe(2);
      
      // Third correct response
      srs = calculateNextReview(srs, 4);
      expect(srs.interval).toBeGreaterThan(6);
      expect(srs.repetitions).toBe(3);
    });

    it('should reset repetitions on failed responses', () => {
      let srs = initializeSRS();
      
      // Build up some progress
      srs = calculateNextReview(srs, 4);
      srs = calculateNextReview(srs, 4);
      srs = calculateNextReview(srs, 4);
      expect(srs.repetitions).toBe(3);
      expect(srs.interval).toBeGreaterThan(1);
      
      // Fail the card
      srs = calculateNextReview(srs, 2);
      expect(srs.repetitions).toBe(0);
      expect(srs.interval).toBe(1);
    });

    it('should clamp ease factor to minimum', () => {
      const srs = initializeSRS({ initialEaseFactor: 1.35 });
      const result = calculateNextReview(srs, 0);
      
      expect(result.easeFactor).toBeGreaterThanOrEqual(1.3);
    });

    it('should clamp interval to maximum', () => {
      let srs = initializeSRS();
      
      // Simulate many successful reviews to reach max interval
      for (let i = 0; i < 20; i++) {
        srs = calculateNextReview(srs, 5);
      }
      
      expect(srs.interval).toBeLessThanOrEqual(36500);
    });
  });

  describe('isCardDue', () => {
    it('should return true for cards due now', () => {
      const srs = initializeSRS();
      const pastTime = Date.now() - 1000;
      
      expect(isCardDue(pastTime)).toBe(true);
    });

    it('should return false for future cards', () => {
      const futureTime = Date.now() + 86400000; // 1 day from now
      
      expect(isCardDue(futureTime)).toBe(false);
    });

    it('should accept custom time parameter', () => {
      const futureTime = Date.now() + 86400000;
      const laterTime = Date.now() + 86400000 * 2;
      
      expect(isCardDue(futureTime, laterTime)).toBe(true);
    });
  });

  describe('getDaysUntilDue', () => {
    it('should calculate days until due correctly', () => {
      const tomorrow = Date.now() + 86400000;
      const daysUntil = getDaysUntilDue(tomorrow);
      
      expect(daysUntil).toBeCloseTo(1, 0);
    });

    it('should return negative for overdue cards', () => {
      const yesterday = Date.now() - 86400000;
      const daysUntil = getDaysUntilDue(yesterday);
      
      expect(daysUntil).toBeCloseTo(-1, 0);
    });

    it('should return 0 for due now', () => {
      const now = Date.now();
      const daysUntil = getDaysUntilDue(now);
      
      expect(daysUntil).toBe(0);
    });
  });

  describe('getDueStatus', () => {
    it('should identify overdue cards', () => {
      const overdue = Date.now() - 86400000;
      const status = getDueStatus(overdue);
      
      expect(status.isDue).toBe(true);
      expect(status.status).toBe('overdue');
      expect(status.daysUntilDue).toBeLessThan(0);
    });

    it('should identify due cards', () => {
      const now = Date.now();
      const status = getDueStatus(now);
      
      expect(status.isDue).toBe(true);
      expect(status.status).toBe('due');
      expect(status.daysUntilDue).toBe(0);
    });

    it('should identify due soon cards', () => {
      const soon = Date.now() + 2 * 86400000; // 2 days from now
      const status = getDueStatus(soon);
      
      expect(status.isDue).toBe(false);
      expect(status.status).toBe('due-soon');
      expect(status.daysUntilDue).toBeGreaterThan(0);
      expect(status.daysUntilDue).toBeLessThanOrEqual(3);
    });

    it('should identify scheduled cards', () => {
      const future = Date.now() + 7 * 86400000; // 7 days from now
      const status = getDueStatus(future);
      
      expect(status.isDue).toBe(false);
      expect(status.status).toBe('scheduled');
      expect(status.daysUntilDue).toBeGreaterThan(3);
    });
  });

  describe('getMasteryLevel', () => {
    it('should identify new cards', () => {
      const srs = initializeSRS();
      const level = getMasteryLevel(srs);
      
      expect(level).toBe('new');
    });

    it('should identify learning cards', () => {
      let srs = initializeSRS();
      srs = calculateNextReview(srs, 4);
      
      expect(getMasteryLevel(srs)).toBe('learning');
      
      srs = calculateNextReview(srs, 4);
      expect(getMasteryLevel(srs)).toBe('learning');
      
      srs = calculateNextReview(srs, 4);
      expect(getMasteryLevel(srs)).toBe('learning');
    });

    it('should identify young cards', () => {
      let srs = initializeSRS();
      
      // Build up to young level (interval < 21 days)
      for (let i = 0; i < 4; i++) {
        srs = calculateNextReview(srs, 4);
      }
      
      expect(srs.interval).toBeGreaterThan(0);
      expect(srs.interval).toBeLessThan(21);
      expect(getMasteryLevel(srs)).toBe('young');
    });

    it('should identify mature cards', () => {
      let srs = initializeSRS();
      
      // Build up to mature level (interval >= 21 days)
      for (let i = 0; i < 10; i++) {
        srs = calculateNextReview(srs, 5);
      }
      
      expect(srs.interval).toBeGreaterThanOrEqual(21);
      expect(getMasteryLevel(srs)).toBe('mature');
    });
  });

  describe('getMasteryBadgeColor', () => {
    it('should return correct colors for each level', () => {
      expect(getMasteryBadgeColor('new')).toBe('bg-gray-500');
      expect(getMasteryBadgeColor('learning')).toBe('bg-blue-500');
      expect(getMasteryBadgeColor('young')).toBe('bg-green-500');
      expect(getMasteryBadgeColor('mature')).toBe('bg-purple-500');
      expect(getMasteryBadgeColor('relearning')).toBe('bg-orange-500');
      expect(getMasteryBadgeColor('unknown')).toBe('bg-gray-500');
    });
  });

  describe('Edge Cases', () => {
    it('should handle repeated failures correctly', () => {
      let srs = initializeSRS();
      
      // Multiple failures
      for (let i = 0; i < 5; i++) {
        srs = calculateNextReview(srs, 1);
      }
      
      expect(srs.repetitions).toBe(0);
      expect(srs.interval).toBe(1);
      expect(srs.easeFactor).toBeGreaterThanOrEqual(1.3);
    });

    it('should handle mixed success and failure pattern', () => {
      let srs = initializeSRS();
      
      // Success
      srs = calculateNextReview(srs, 4);
      expect(srs.repetitions).toBe(1);
      
      // Another success
      srs = calculateNextReview(srs, 4);
      expect(srs.repetitions).toBe(2);
      
      // Failure should reset
      srs = calculateNextReview(srs, 2);
      expect(srs.repetitions).toBe(0);
      expect(srs.interval).toBe(1);
    });

    it('should handle boundary quality values', () => {
      const srs = initializeSRS();
      
      // Test quality 0 (minimum)
      const result0 = calculateNextReview(srs, 0);
      expect(result0.quality).toBe(0);
      
      // Test quality 5 (maximum)
      const result5 = calculateNextReview(srs, 5);
      expect(result5.quality).toBe(5);
    });
  });
});