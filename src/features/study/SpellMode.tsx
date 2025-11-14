import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../lib/types';
import { Button } from '../ui/Button';
import { Volume2, VolumeX, CheckCircle, XCircle, RotateCcw, SkipForward } from 'lucide-react';
import { fuzzyMatch, stripHtml } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface SpellModeProps {
  cards: Card[];
  onComplete: (results: Array<{ cardId: string; correct: boolean; attempts: number }>) => void;
  onExit: () => void;
}

interface SpellResult {
  cardId: string;
  correct: boolean;
  attempts: number;
  userAnswer: string;
  correctAnswer: string;
}

export function SpellMode({ cards, onComplete, onExit }: SpellModeProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [results, setResults] = useState<SpellResult[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentSide, setCurrentSide] = useState<'front' | 'back'>('front');

  const currentCard = cards[currentIndex];
  const isLastCard = currentIndex === cards.length - 1;

  const currentText = currentSide === 'front' 
    ? stripHtml(typeof currentCard.front === 'string' ? currentCard.front : '')
    : stripHtml(typeof currentCard.back === 'string' ? currentCard.back : '');
  
  const answerText = currentSide === 'back'
    ? stripHtml(typeof currentCard.front === 'string' ? currentCard.front : '')
    : stripHtml(typeof currentCard.back === 'string' ? currentCard.back : '');

  useEffect(() => {
    setUserAnswer('');
    setShowResult(false);
    setAttempts(0);
    setCurrentSide(Math.random() > 0.5 ? 'front' : 'back');
    setIsSpeaking(false);
  }, [currentIndex]);

  const speakText = useCallback((text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any ongoing speech
      window.speechSynthesis.cancel();
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const checkAnswer = useCallback(() => {
    if (!userAnswer.trim()) return;

    const isCorrect = fuzzyMatch(userAnswer.trim(), answerText, 0.8);
    setShowResult(true);
    setAttempts(attempts + 1);

    const result: SpellResult = {
      cardId: currentCard.id,
      correct: isCorrect,
      attempts: attempts + 1,
      userAnswer: userAnswer.trim(),
      correctAnswer: answerText,
    };

    if (isCorrect) {
      setResults(prev => [...prev, result]);
      setTimeout(() => {
        handleNext();
      }, 1500);
    }
  }, [userAnswer, answerText, attempts, currentCard.id]);

  const handleNext = useCallback(() => {
    if (isLastCard) {
      setIsComplete(true);
      onComplete(results);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
  }, [isLastCard, results, onComplete]);

  const handleSkip = useCallback(() => {
    const result: SpellResult = {
      cardId: currentCard.id,
      correct: false,
      attempts: 0,
      userAnswer: '',
      correctAnswer: answerText,
    };
    setResults(prev => [...prev, result]);
    handleNext();
  }, [currentCard.id, answerText, handleNext]);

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

  const toggleSpeech = useCallback(() => {
    if (isSpeaking) {
      stopSpeaking();
    } else {
      speakText(currentText);
    }
  }, [isSpeaking, currentText, speakText, stopSpeaking]);

  if (isComplete) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Spell Mode Complete!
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
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">
            Listen and Spell
          </h3>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleSpeech}
            disabled={!currentText}
          >
            {isSpeaking ? (
              <VolumeX className="w-4 h-4 mr-2" />
            ) : (
              <Volume2 className="w-4 h-4 mr-2" />
            )}
            {isSpeaking ? 'Stop' : 'Play'}
          </Button>
        </div>
        
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full mb-4">
            <Volume2 className="w-8 h-8 text-blue-600 dark:text-blue-300" />
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-2">
            Click the Play button to hear the text, then type what you hear.
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            Spelling {currentSide === 'front' ? 'the back of the card' : 'the front of the card'}
          </p>
        </div>

        {currentText && (
          <div className="text-center">
            <Button
              variant="outline"
              onClick={() => speakText(currentText)}
              className="text-lg px-8 py-3"
            >
              <Volume2 className="w-5 h-5 mr-2" />
              Play Audio
            </Button>
          </div>
        )}
      </div>

      {/* Answer Input */}
      <form onSubmit={handleSubmit} className="mb-6">
        <label className="block text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2">
          Type what you heard:
        </label>
        <textarea
          value={userAnswer}
          onChange={(e) => setUserAnswer(e.target.value)}
          disabled={showResult}
          placeholder="Type the text you heard..."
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
            Check Spelling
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
          fuzzyMatch(userAnswer.trim(), answerText, 0.8)
            ? 'bg-green-50 dark:bg-green-900 border-green-200 dark:border-green-700'
            : 'bg-red-50 dark:bg-red-900 border-red-200 dark:border-red-700'
        )}>
          <div className="flex items-center gap-3 mb-4">
            {fuzzyMatch(userAnswer.trim(), answerText, 0.8) ? (
              <CheckCircle className="w-6 h-6 text-green-500" />
            ) : (
              <XCircle className="w-6 h-6 text-red-500" />
            )}
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-100">
                {fuzzyMatch(userAnswer.trim(), answerText, 0.8) ? 'Correct!' : 'Not quite right'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {fuzzyMatch(userAnswer.trim(), answerText, 0.8) 
                  ? (attempts > 1 ? `Got it in ${attempts} attempts!` : 'Perfect spelling!')
                  : 'Your spelling doesn\'t match closely enough'
                }
              </div>
            </div>
          </div>
          
          {!fuzzyMatch(userAnswer.trim(), answerText, 0.8) && (
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Your spelling:
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                  {userAnswer.trim()}
                </div>
              </div>
              
              <div>
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Correct spelling:
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                  {answerText}
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={() => speakText(answerText)}>
                  <Volume2 className="w-4 h-4 mr-2" />
                  Hear Again
                </Button>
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
        <p>Listen carefully to the audio and type exactly what you hear. The system uses fuzzy matching for minor spelling differences.</p>
      </div>
    </div>
  );
}