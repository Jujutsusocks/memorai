import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../lib/types';
import { Button } from '../ui/Button';
import { CheckCircle, XCircle, RotateCcw, SkipForward } from 'lucide-react';
import { fuzzyMatch, stripHtml } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface WriteModeProps {
  cards: Card[];
  onComplete: (results: Array<{ cardId: string; correct: boolean; attempts: number }>) => void;
  onExit: () => void;
}

interface WriteResult {
  cardId: string;
  correct: boolean;
  attempts: number;
  userAnswer: string;
  correctAnswer: string;
}

export function WriteMode({ cards, onComplete, onExit }: WriteModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [results, setResults] = useState<WriteResult[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [isComplete, setIsComplete] = useState(false);

  const currentCard = cards[currentIndex];
  const correctAnswer = stripHtml(typeof currentCard.back === 'string' ? currentCard.back : '').trim();
  const isLastCard = currentIndex === cards.length - 1;

  useEffect(() => {
    setUserAnswer('');
    setShowResult(false);
    setAttempts(0);
  }, [currentIndex]);

  const checkAnswer = useCallback(() => {
    if (!userAnswer.trim()) return;

    const isCorrect = fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7);
    setShowResult(true);
    setAttempts(attempts + 1);

    const result: WriteResult = {
      cardId: currentCard.id,
      correct: isCorrect,
      attempts: attempts + 1,
      userAnswer: userAnswer.trim(),
      correctAnswer,
    };

    if (isCorrect) {
      setResults(prev => [...prev, result]);
      setTimeout(() => {
        handleNext();
      }, 1500);
    }
  }, [userAnswer, correctAnswer, attempts, currentCard.id]);

  const handleNext = useCallback(() => {
    if (isLastCard) {
      setIsComplete(true);
      onComplete(results);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  }, [isLastCard, results, onComplete]);

  const handleSkip = useCallback(() => {
    const result: WriteResult = {
      cardId: currentCard.id,
      correct: false,
      attempts: 0,
      userAnswer: '',
      correctAnswer,
    };
    setResults(prev => [...prev, result]);
    handleNext();
  }, [currentCard.id, correctAnswer, handleNext]);

  const handleRetry = useCallback(() => {
    setUserAnswer('');
    setShowResult(false);
  }, []);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!showResult) {
      checkAnswer();
    }
  }, [showResult, checkAnswer]);

  const getScore = () => {
    if (results.length === 0) return 0;
    const correctCount = results.filter(r => r.correct).length;
    return Math.round((correctCount / results.length) * 100);
  };

  const getResultMessage = (isCorrect: boolean) => {
    if (isCorrect) {
      return {
        icon: <CheckCircle className="w-6 h-6 text-green-500" />,
        message: 'Correct!',
        submessage: attempts > 1 ? `Got it in ${attempts} attempts!` : 'Perfect!',
        bgColor: 'bg-green-50 dark:bg-green-900',
        borderColor: 'border-green-200 dark:border-green-700',
      };
    } else {
      return {
        icon: <XCircle className="w-6 h-6 text-red-500" />,
        message: 'Not quite right',
        submessage: 'Try again or skip to see the answer',
        bgColor: 'bg-red-50 dark:bg-red-900',
        borderColor: 'border-red-200 dark:border-red-700',
      };
    }
  };

  if (isComplete) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Write Mode Complete!
          </h2>
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
            <div className="text-4xl font-bold text-blue-600 mb-2">{getScore()}%</div>
            <div className="text-gray-600 dark:text-gray-400 mb-4">
              {results.filter(r => r.correct).length} of {results.length} cards correct
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">
                  Average Attempts
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {results.length > 0 
                    ? (results.reduce((sum, r) => sum + r.attempts, 0) / results.length).toFixed(1)
                    : '0'
                  }
                </div>
              </div>
              <div>
                <div className="font-semibold text-gray-900 dark:text-gray-100">
                  Perfect Answers
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  {results.filter(r => r.correct && r.attempts === 1).length}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={onExit}>
            Back to Study
          </Button>
        </div>
      </div>
    );
  }

  const frontText = stripHtml(typeof currentCard.front === 'string' ? currentCard.front : '');

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Card {currentIndex + 1} of {cards.length}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Score: {getScore()}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8 mb-6">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
          Front
        </h3>
        <div className="prose prose-lg dark:prose-invert max-w-none">
          <div dangerouslySetInnerHTML={{ __html: typeof currentCard.front === 'string' ? currentCard.front : '' }} />
        </div>
      </div>

      {/* Answer Input */}
      <form onSubmit={handleSubmit} className="mb-6">
        <label className="block text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Your Answer:
        </label>
        <textarea
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          disabled={showResult}
          placeholder="Type your answer here..."
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 text-lg"
          rows={3}
          autoFocus
        />
        
        <div className="flex gap-2 mt-4">
          <Button
            type="submit"
            disabled={!userAnswer.trim() || showResult}
            className="flex-1"
          >
            Check Answer
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleSkip}
            disabled={showResult}
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip
          </Button>
        </div>
      </form>

      {/* Result */}
      {showResult && (
        <div className={cn(
          'rounded-lg border p-6 mb-6',
          fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7)
            ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
            : 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700'
        )}>
          <div className="flex items-center gap-3 mb-4">
            {fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7) ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <XCircle className="w-6 h-6 text-red-500" />
            )}
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-100">
                {fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7) ? 'Correct!' : 'Not quite right'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7) 
                  ? (attempts > 1 ? `Got it in ${attempts} attempts!` : 'Perfect!')
                  : 'Your answer doesn\'t match closely enough'
                }
              </div>
            </div>
          </div>
          
          {!fuzzyMatch(userAnswer.trim(), correctAnswer, 0.7) && (
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Your answer:
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                  {userAnswer.trim()}
                </div>
              </div>
              
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Correct answer:
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                  {correctAnswer}
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleRetry}>
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button variant="outline" onClick={handleNext}>
                  Continue
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Instructions */}
      <div className="text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Type your answer and press Enter to check. The system uses fuzzy matching to allow for minor differences.</p>
      </div>
    </div>
  );
}