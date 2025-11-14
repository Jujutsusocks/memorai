export interface SRSData {
  easeFactor: number;
  interval: number;
  repetitions: number;
  nextReview: number;
  quality?: number;
}

export interface SRSOptions {
  initialEaseFactor?: number;
  initialInterval?: number;
  minimumEaseFactor?: number;
  maximumInterval?: number;
}

const DEFAULT_OPTIONS: Required<SRSOptions> = {
  initialEaseFactor: 2.5,
  initialInterval: 1,
  minimumEaseFactor: 1.3,
  maximumInterval: 36500, // ~100 years
};

export function initializeSRS(options: SRSOptions = {}): SRSData {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  return {
    easeFactor: opts.initialEaseFactor,
    interval: opts.initialInterval,
    repetitions: 0,
    nextReview: Date.now() + opts.initialInterval * 24 * 60 * 60 * 1000, // days to ms
  };
}

export function calculateNextReview(
  srsData: SRSData,
  quality: number, // 0-5: 0=total blackout, 5=perfect response
  options: SRSOptions = {}
): SRSData {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const { easeFactor, interval, repetitions } = srsData;
  
  let newEaseFactor = easeFactor;
  let newInterval = interval;
  let newRepetitions = repetitions;
  
  // Update ease factor
  newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  
  // Clamp ease factor
  newEaseFactor = Math.max(opts.minimumEaseFactor, newEaseFactor);
  
  // Calculate new interval and repetitions
  if (quality < 3) {
    // Quality 0, 1, 2: Reset repetitions
    newRepetitions = 0;
    newInterval = 1;
  } else {
    // Quality 3, 4, 5: Increase repetitions
    newRepetitions += 1;
    
    if (newRepetitions === 1) {
      newInterval = 1;
    } else if (newRepetitions === 2) {
      newInterval = 6;
    } else {
      newInterval = Math.round(interval * newEaseFactor);
    }
  }
  
  // Clamp interval
  newInterval = Math.min(opts.maximumInterval, newInterval);
  
  // Calculate next review time
  const nextReview = Date.now() + newInterval * 24 * 60 * 60 * 1000;
  
  return {
    easeFactor: newEaseFactor,
    interval: newInterval,
    repetitions: newRepetitions,
    nextReview,
    quality,
  };
}

export function isCardDue(nextReview: number, now: number = Date.now()): boolean {
  return nextReview <= now;
}

export function getDaysUntilDue(nextReview: number, now: number = Date.now()): number {
  return Math.ceil((nextReview - now) / (24 * 60 * 60 * 1000));
}

export function getDueStatus(nextReview: number, now: number = Date.now()): {
  isDue: boolean;
  daysUntilDue: number;
  status: 'overdue' | 'due' | 'due-soon' | 'scheduled';
} {
  const daysUntil = getDaysUntilDue(nextReview, now);
  
  if (daysUntil < 0) {
    return {
      isDue: true,
      daysUntilDue: daysUntil,
      status: 'overdue',
    };
  } else if (daysUntil === 0) {
    return {
      isDue: true,
      daysUntilDue: 0,
      status: 'due',
    };
  } else if (daysUntil <= 3) {
    return {
      isDue: false,
      daysUntilDue: daysUntil,
      status: 'due-soon',
    };
  } else {
    return {
      isDue: false,
      daysUntilDue: daysUntil,
      status: 'scheduled',
    };
  }
}

export function getQualityLabel(quality: number): string {
  switch (quality) {
    case 0:
      return 'Total Blackout';
    case 1:
      return 'Incorrect Response';
    case 2:
      return 'Incorrect but Easy';
    case 3:
      return 'Correct but Difficult';
    case 4:
      return 'Correct but Hesitant';
    case 5:
      return 'Perfect Response';
    default:
      return 'Unknown';
  }
}

export function getMasteryLevel(srsData: SRSData): 'new' | 'learning' | 'young' | 'mature' | 'relearning' {
  const { repetitions, interval } = srsData;
  
  if (repetitions === 0) {
    return 'new';
  } else if (repetitions <= 3) {
    return 'learning';
  } else if (interval < 21) {
    return 'young';
  } else if (interval >= 21) {
    return 'mature';
  } else if (repetitions > 0 && interval === 1) {
    return 'relearning';
  }
  
  return 'new';
}

export function getMasteryBadgeColor(masteryLevel: string): string {
  switch (masteryLevel) {
    case 'new':
      return 'bg-gray-500';
    case 'learning':
      return 'bg-blue-500';
    case 'young':
      return 'bg-green-500';
    case 'mature':
      return 'bg-purple-500';
    case 'relearning':
      return 'bg-orange-500';
    default:
      return 'bg-gray-500';
  }
}