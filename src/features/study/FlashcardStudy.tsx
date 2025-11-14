import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../lib/types';
import { Button } from '../ui/Button';
import { ChevronLeft, ChevronRight, RotateCcw, Volume2 } from 'lucide-react';
import { cn, stripHtml } from '../../lib/utils';

interface FlashcardStudyProps {
  cards: Card[];
  onCardAnswer: (cardId: string, quality: number) => void;
  onStudyComplete: () => void;
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export function FlashcardStudy({ 
  cards, 
  onCardAnswer, 
  onStudyComplete, 
  currentIndex, 
  onIndexChange 
}: FlashcardStudyProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [showAnswer, setShowAnswer] = useState(false);

  const currentCard = cards[currentIndex];
  const isLastCard = currentIndex === cards.length - 1;
  const isFirstCard = currentIndex === 0;

  useEffect(() => {
    setIsFlipped(false);
    setShowAnswer(false);
    setStartTime(Date.now());
  }, [currentIndex]);

  const handleFlip = useCallback(() => {
    setIsFlipped(!isFlipped);
    setShowAnswer(!showAnswer);
  }, [isFlipped, showAnswer]);

  const handleNext = useCallback(() => {
    if (isLastCard) {
      onStudyComplete();
    } else {
      onIndexChange(currentIndex + 1);
    }
  }, [isLastCard, currentIndex, onIndexChange, onStudyComplete]);

  const handlePrevious = useCallback(() => {
    if (!isFirstCard) {
      onIndexChange(currentIndex - 1);
    }
  }, [isFirstCard, currentIndex, onIndexChange]);

  const handleAnswer = useCallback((quality: number) => {
    const timeSpent = Date.now() - startTime;
    onCardAnswer(currentCard.id, quality);
    handleNext();
  }, [currentCard.id, startTime, onCardAnswer, handleNext]);

  const handleKeyPress = useCallback((e: KeyboardEvent) => {
    switch (e.key) {
      case ' ':
      case 'Enter':
        e.preventDefault();
        if (!showAnswer) {
          handleFlip();
        }
        break;
      case 'ArrowLeft':
        e.preventDefault();
        handlePrevious();
        break;
      case 'ArrowRight':
        e.preventDefault();
        if (showAnswer) {
          handleNext();
        } else {
          handleFlip();
        }
        break;
      case '1':
      case '2':
      case '3':
      case '4':
      case '5':
        if (showAnswer) {
          e.preventDefault();
          handleAnswer(parseInt(e.key));
        }
        break;
    }
  }, [showAnswer, handleFlip, handlePrevious, handleNext, handleAnswer]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [handleKeyPress]);

  const handleTextToSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(stripHtml(text));
      utterance.rate = 0.9;
      speechSynthesis.speak(utterance);
    }
  };

  if (!currentCard) return null;

  const frontText = typeof currentCard.front === 'string' ? currentCard.front : '';
  const backText = typeof currentCard.back === 'string' ? currentCard.back : '';

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Card {currentIndex + 1} of {cards.length}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {Math.round(((currentIndex + 1) / cards.length) * 100)}% Complete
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
      <div className="relative mb-6">
        <div 
          className="relative h-96 cursor-pointer"
          onClick={handleFlip}
          data-testid="flashcard"
        >
          <div className={`absolute inset-0 transition-transform duration-360 transform-gpu ${isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Front */}
            <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
                  Front
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTextToSpeech(frontText);
                  }}
                >
                  <Volume2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <div 
                  className="prose prose-lg dark:prose-invert max-w-none text-center"
                  dangerouslySetInnerHTML={{ __html: frontText }}
                  data-testid="card-content"
                />
              </div>
              
              <div className="text-center text-sm text-gray-500 dark:text-gray-400">
                Click to flip
              </div>
            </div>
            
            {/* Back */}
            <div className="absolute inset-0 bg-blue-50 dark:bg-blue-900 rounded-xl shadow-lg border border-blue-200 dark:border-blue-700 p-8 flex flex-col rotate-y-180 backface-hidden">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-300">
                  Back
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTextToSpeech(backText);
                  }}
                >
                  <Volume2 className="w-4 h-4" />
                </Button>
              </div>
              
              <div className="flex-1 flex items-center justify-center">
                <div 
                  className="prose prose-lg dark:prose-invert max-w-none text-center"
                  dangerouslySetInnerHTML={{ __html: backText }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-between items-center mb-6">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={isFirstCard}
          data-testid="previous-button"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          Previous
        </Button>

        <Button
          variant="outline"
          onClick={() => onIndexChange(0)}
          data-testid="reset-button"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Reset
        </Button>

        <Button
          onClick={isLastCard ? onStudyComplete : handleNext}
          data-testid="next-button"
        >
          {isLastCard ? 'Complete' : 'Next'}
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>

      {/* Answer Options */}
      {showAnswer && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6">
          <h4 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            How well did you know this?
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            <Button
              variant="destructive"
              onClick={() => handleAnswer(1)}
              className="text-sm"
              data-testid="rating-again"
            >
              Again
              <span className="block text-xs opacity-75">1 min</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => handleAnswer(2)}
              className="text-sm"
              data-testid="rating-hard"
            >
              Hard
              <span className="block text-xs opacity-75">6 min</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => handleAnswer(3)}
              className="text-sm"
              data-testid="rating-good"
            >
              Good
              <span className="block text-xs opacity-75">10 min</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => handleAnswer(4)}
              className="text-sm"
              data-testid="rating-easy"
            >
              Easy
              <span className="block text-xs opacity-75">4 days</span>
            </Button>
            <Button
              variant="outline"
              onClick={() => handleAnswer(5)}
              className="text-sm"
              data-testid="rating-perfect"
            >
              Perfect
              <span className="block text-xs opacity-75">10 days</span>
            </Button>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts */}
      <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Keyboard shortcuts: Space/Enter to flip • Arrow keys to navigate • 1-5 to rate answer</p>
      </div>
    </div>
  );
}