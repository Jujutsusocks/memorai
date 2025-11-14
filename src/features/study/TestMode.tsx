import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../lib/types';
import { Button } from '../ui/Button';
import { Clock, CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import { generateDistractors, shuffleArray, calculateScore, formatTime } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface Question {
  id: string;
  cardId: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  question: string;
  correctAnswer: string;
  options?: string[];
  userAnswer?: string;
  isCorrect?: boolean;
  timeSpent: number;
}

interface TestModeProps {
  cards: Card[];
  onComplete: (results: {
    score: number;
    timeSpent: number;
    questions: Question[];
  }) => void;
  onExit: () => void;
}

interface TestConfig {
  multipleChoice: number;
  trueFalse: number;
  shortAnswer: number;
  timeLimit?: number; // in seconds
}

export function TestMode({ cards, onComplete, onExit }: TestModeProps) {
  const [config, setConfig] = useState<TestConfig>({
    multipleChoice: 5,
    trueFalse: 3,
    shortAnswer: 2,
    timeLimit: 600, // 10 minutes
  });
  const [showConfig, setShowConfig] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [startTime, setStartTime] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [timer]);

  useEffect(() => {
    if (!showConfig && !isComplete && config.timeLimit) {
      setTimer(setInterval(() => {
        setTimeSpent(prev => {
          const newTime = prev + 1;
          if (newTime >= config.timeLimit!) {
            handleComplete();
          }
          return newTime;
        });
      }, 1000));
    }
  }, [showConfig, isComplete, config.timeLimit]);

  const generateQuestions = useCallback(() => {
    const generatedQuestions: Question[] = [];
    const shuffledCards = shuffleArray([...cards]);
    
    let cardIndex = 0;
    let questionId = 0;

    // Generate Multiple Choice Questions
    for (let i = 0; i < Math.min(config.multipleChoice, shuffledCards.length); i++) {
      const card = shuffledCards[cardIndex++];
      const frontText = typeof card.front === 'string' ? card.front : '';
      const backText = typeof card.back === 'string' ? card.back : '';
      
      const question: Question = {
        id: `q_${questionId++}`,
        cardId: card.id,
        type: 'multiple-choice',
        question: frontText,
        correctAnswer: backText,
        options: [],
        timeSpent: 0,
      };

      // Generate distractors
      const distractors = generateDistractors(backText, cards, 3);
      const allOptions = [backText, ...distractors];
      question.options = shuffleArray(allOptions);
      
      generatedQuestions.push(question);
    }

    // Generate True/False Questions
    for (let i = 0; i < Math.min(config.trueFalse, shuffledCards.length - cardIndex); i++) {
      const card = shuffledCards[cardIndex++];
      const frontText = typeof card.front === 'string' ? card.front : '';
      const backText = typeof card.back === 'string' ? card.back : '';
      
      // Create a statement that might be true or false
      const isTrue = Math.random() > 0.5;
      const statement = isTrue 
        ? `${frontText} = ${backText}`
        : `${frontText} = ${generateFalseAnswer(backText, cards)}`;
      
      const question: Question = {
        id: `q_${questionId++}`,
        cardId: card.id,
        type: 'true-false',
        question: statement,
        correctAnswer: isTrue ? 'true' : 'false',
        timeSpent: 0,
      };
      
      generatedQuestions.push(question);
    }

    // Generate Short Answer Questions
    for (let i = 0; i < Math.min(config.shortAnswer, shuffledCards.length - cardIndex); i++) {
      const card = shuffledCards[cardIndex++];
      const frontText = typeof card.front === 'string' ? card.front : '';
      const backText = typeof card.back === 'string' ? card.back : '';
      
      const question: Question = {
        id: `q_${questionId++}`,
        cardId: card.id,
        type: 'short-answer',
        question: frontText,
        correctAnswer: backText,
        timeSpent: 0,
      };
      
      generatedQuestions.push(question);
    }

    return shuffleArray(generatedQuestions);
  }, [cards, config]);

  const generateFalseAnswer = (correctAnswer: string, allCards: Card[]): string => {
    const otherAnswers = allCards
      .map(card => typeof card.back === 'string' ? card.back : '')
      .filter(answer => answer && answer !== correctAnswer);
    
    if (otherAnswers.length > 0) {
      return otherAnswers[Math.floor(Math.random() * otherAnswers.length)];
    }
    
    // Fallback: modify the correct answer slightly
    return correctAnswer + ' (modified)';
  };

  const startTest = useCallback(() => {
    const generatedQuestions = generateQuestions();
    setQuestions(generatedQuestions);
    setShowConfig(false);
    setStartTime(Date.now());
    setTimeSpent(0);
  }, [generateQuestions]);

  const handleAnswerChange = useCallback((questionId: string, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [questionId]: answer }));
  }, []);

  const handleNext = useCallback(() => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      handleComplete();
    }
  }, [currentQuestion, questions.length]);

  const handlePrevious = useCallback(() => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  }, [currentQuestion]);

  const handleComplete = useCallback(() => {
    if (timer) clearInterval(timer);
    
    const finalTime = Date.now() - startTime;
    const results = questions.map(question => {
      const userAnswer = userAnswers[question.id] || '';
      let isCorrect = false;
      
      if (question.type === 'multiple-choice' || question.type === 'true-false') {
        isCorrect = userAnswer.toLowerCase() === question.correctAnswer.toLowerCase();
      } else if (question.type === 'short-answer') {
        // Simple string matching for short answers
        isCorrect = userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();
      }
      
      return {
        ...question,
        userAnswer,
        isCorrect,
      };
    });
    
    const score = calculateScore(results.map(r => ({ correct: r.isCorrect || false })));
    
    setIsComplete(true);
    setShowResults(true);
    setTimeSpent(finalTime);
    
    onComplete({
      score,
      timeSpent: finalTime,
      questions: results,
    });
  }, [questions, userAnswers, startTime, timer, onComplete]);

  const getRemainingTime = () => {
    if (!config.timeLimit) return null;
    const remaining = config.timeLimit - timeSpent;
    return Math.max(0, remaining);
  };

  if (showConfig) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          Test Configuration
        </h2>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Multiple Choice
              </label>
              <input
                type="number"
                min="0"
                max={cards.length}
                value={config.multipleChoice}
                onChange={(e) => setConfig(prev => ({ ...prev, multipleChoice: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                True/False
              </label>
              <input
                type="number"
                min="0"
                max={cards.length}
                value={config.trueFalse}
                onChange={(e) => setConfig(prev => ({ ...prev, trueFalse: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Short Answer
              </label>
              <input
                type="number"
                min="0"
                max={cards.length}
                value={config.shortAnswer}
                onChange={(e) => setConfig(prev => ({ ...prev, shortAnswer: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Time Limit (minutes)
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={Math.floor((config.timeLimit || 600) / 60)}
              onChange={(e) => setConfig(prev => ({ 
                ...prev, 
                timeLimit: (parseInt(e.target.value) || 10) * 60 
              }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
          
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Total Questions: {config.multipleChoice + config.trueFalse + config.shortAnswer}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Available Cards: {cards.length}
            </p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Button 
            onClick={startTest}
            disabled={config.multipleChoice + config.trueFalse + config.shortAnswer === 0}
            className="flex-1"
          >
            Start Test
          </Button>
          <Button variant="outline" onClick={onExit}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  if (!question) return null;

  const remainingTime = getRemainingTime();
  const isTimeRunningOut = remainingTime && remainingTime < 60;

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Test Mode
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>
        
        {remainingTime !== null && (
          <div className={cn(
            'flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium',
            isTimeRunningOut 
              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
          )}>
            <Clock className="w-4 h-4" />
            {formatTime(remainingTime * 1000)}
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
        <div className="mb-4">
          <span className="inline-block px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 mb-2">
            {question.type.replace('-', ' ').toUpperCase()}
          </span>
        </div>
        
        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          {question.question}
        </h3>

        {/* Answer Options */}
        {question.type === 'multiple-choice' && (
          <div className="space-y-2">
            {question.options?.map((option, index) => (
              <label
                key={index}
                className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <input
                  type="radio"
                  name="answer"
                  value={option}
                  checked={userAnswers[question.id] === option}
                  onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                  className="mr-3"
                />
                <span className="text-gray-900 dark:text-gray-100">{option}</span>
              </label>
            ))}
          </div>
        )}

        {question.type === 'true-false' && (
          <div className="space-y-2">
            <label className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
              <input
                type="radio"
                name="answer"
                value="true"
                checked={userAnswers[question.id] === 'true'}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                className="mr-3"
              />
              <span className="text-gray-900 dark:text-gray-100">True</span>
            </label>
            <label className="flex items-center p-3 border border-gray-200 dark:border-gray-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700">
              <input
                type="radio"
                name="answer"
                value="false"
                checked={userAnswers[question.id] === 'false'}
                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                className="mr-3"
              />
              <span className="text-gray-900 dark:text-gray-100">False</span>
            </label>
          </div>
        )}

        {question.type === 'short-answer' && (
          <textarea
            value={userAnswers[question.id] || ''}
            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
            placeholder="Type your answer here..."
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
            rows={3}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentQuestion === 0}
        >
          Previous
        </Button>
        
        <Button onClick={handleNext}>
          {currentQuestion === questions.length - 1 ? 'Finish Test' : 'Next'}
        </Button>
      </div>
    </div>
  );
}