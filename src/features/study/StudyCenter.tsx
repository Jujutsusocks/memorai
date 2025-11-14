import React, { useState, useEffect } from 'react';
import { Set, Card, QuizAttempt } from '../../lib/types';
import { storage } from '../../lib/storage';
import { LearnMode } from './LearnMode';
import { WriteMode } from './WriteMode';
import { SpellMode } from './SpellMode';
import { TestMode } from './TestMode';
import { MatchMode } from './MatchMode';
import { Button } from '../ui/Button';
import { 
  BookOpen, 
  Edit, 
  Volume2, 
  FileQuestion, 
  Grid3x3, 
  ArrowLeft,
  Clock,
  Target,
  Zap,
  Brain
} from 'lucide-react';

type StudyMode = 'menu' | 'learn' | 'write' | 'spell' | 'test' | 'match';

interface StudyCenterProps {
  set: Set;
  onBack: () => void;
}

export function StudyCenter({ set, onBack }: StudyCenterProps) {
  const [mode, setMode] = useState<StudyMode>('menu');
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [recentAttempts, setRecentAttempts] = useState<QuizAttempt[]>([]);

  useEffect(() => {
    loadData();
  }, [set.id]);

  const loadData = async () => {
    try {
      const [setCards, attempts] = await Promise.all([
        storage.getCardsBySetId(set.id),
        // Get recent quiz attempts for this set
        (async () => {
          const all: QuizAttempt[] = [];
          await storage.quizAttempts.iterate<QuizAttempt, void>((attempt) => {
            if (attempt.setId === set.id) {
              all.push(attempt);
            }
          });
          return all.sort((a, b) => b.startedAt - a.startedAt).slice(0, 5);
        })()
      ]);
      
      setCards(setCards);
      setRecentAttempts(attempts);
    } catch (error) {
      console.error('Error loading study data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeSelect = (newMode: StudyMode) => {
    setMode(newMode);
  };

  const handleBackToMenu = () => {
    setMode('menu');
  };

  const handleWriteComplete = (results: Array<{ cardId: string; correct: boolean; attempts: number }>) => {
    // Store the write session as a quiz attempt
    const score = Math.round((results.filter(r => r.correct).length / results.length) * 100);
    storage.createQuizAttempt({
      quizId: `write_${Date.now()}`,
      setId: set.id,
      startedAt: Date.now() - results.length * 30000, // Estimate
      completedAt: Date.now(),
      responses: results.map(r => ({
        cardId: r.cardId,
        correct: r.correct,
        timeSpent: 30000, // Estimate
      })),
      score,
    });
    
    loadData(); // Reload to show recent attempts
    handleBackToMenu();
  };

  const handleTestComplete = (results: {
    score: number;
    timeSpent: number;
    questions: any[];
  }) => {
    storage.createQuizAttempt({
      quizId: `test_${Date.now()}`,
      setId: set.id,
      startedAt: Date.now() - results.timeSpent,
      completedAt: Date.now(),
      responses: results.questions.map(q => ({
        cardId: q.cardId,
        correct: q.isCorrect || false,
        timeSpent: q.timeSpent,
      })),
      score: results.score,
    });
    
    loadData();
    handleBackToMenu();
  };

  const handleMatchComplete = (results: {
    timeSpent: number;
    moves: number;
    perfect: boolean;
  }) => {
    // Store match session as a quiz attempt
    const score = results.perfect ? 100 : Math.max(0, 100 - (results.moves - cards.length) * 5);
    storage.createQuizAttempt({
      quizId: `match_${Date.now()}`,
      setId: set.id,
      startedAt: Date.now() - results.timeSpent,
      completedAt: Date.now(),
      responses: cards.map(card => ({
        cardId: card.id,
        correct: true, // Assume all were eventually correct
        timeSpent: results.timeSpent / cards.length,
      })),
      score,
    });
    
    loadData();
    handleBackToMenu();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Brain className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading study center...</p>
        </div>
      </div>
    );
  }

  if (mode === 'learn') {
    return (
      <LearnMode
        setId={set.id}
        onExit={handleBackToMenu}
      />
    );
  }

  if (mode === 'write') {
    return (
      <WriteMode
        cards={cards}
        onComplete={handleWriteComplete}
        onExit={handleBackToMenu}
      />
    );
  }

  if (mode === 'spell') {
    return (
      <SpellMode
        cards={cards}
        onComplete={handleWriteComplete}
        onExit={handleBackToMenu}
      />
    );
  }

  if (mode === 'test') {
    return (
      <TestMode
        cards={cards}
        onComplete={handleTestComplete}
        onExit={handleBackToMenu}
      />
    );
  }

  if (mode === 'match') {
    return (
      <MatchMode
        cards={cards}
        onComplete={handleMatchComplete}
        onExit={handleBackToMenu}
      />
    );
  }

  // Menu view
  const studyModes = [
    {
      id: 'learn' as StudyMode,
      title: 'Learn',
      description: 'Study cards using spaced repetition (SM-2 algorithm)',
      icon: Brain,
      color: 'bg-blue-500',
      features: ['Smart scheduling', 'Mastery tracking', 'Optimal review timing'],
    },
    {
      id: 'write' as StudyMode,
      title: 'Write',
      description: 'Type answers from memory with fuzzy matching',
      icon: Edit,
      color: 'bg-green-500',
      features: ['Fuzzy matching', 'Multiple attempts', 'Immediate feedback'],
    },
    {
      id: 'spell' as StudyMode,
      title: 'Spell',
      description: 'Listen and type what you hear',
      icon: Volume2,
      color: 'bg-purple-500',
      features: ['Text-to-speech', 'Spelling practice', 'Audio learning'],
    },
    {
      id: 'test' as StudyMode,
      title: 'Test',
      description: 'Take a quiz with multiple question types',
      icon: FileQuestion,
      color: 'bg-orange-500',
      features: ['Multiple choice', 'True/false', 'Short answer', 'Timed'],
    },
    {
      id: 'match' as StudyMode,
      title: 'Match',
      description: 'Drag and drop to pair fronts with backs',
      icon: Grid3x3,
      color: 'bg-pink-500',
      features: ['Drag & drop', 'Timed mode', 'Visual matching'],
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" size="sm" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Set
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Study Center
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {set.title} • {cards.length} cards
          </p>
        </div>
      </div>

      {/* Study Modes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {studyModes.map((studyMode) => (
          <div
            key={studyMode.id}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow cursor-pointer"
            onClick={() => handleModeSelect(studyMode.id)}
            data-testid={`${studyMode.id}-mode`}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className={`p-2 rounded-lg ${studyMode.color}`}>
                <studyMode.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {studyMode.title}
              </h3>
            </div>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {studyMode.description}
            </p>
            
            <ul className="space-y-1">
              {studyMode.features.map((feature, index) => (
                <li key={index} className="text-sm text-gray-500 dark:text-gray-500 flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      {recentAttempts.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Recent Study Sessions
          </h2>
          
          <div className="space-y-3">
            {recentAttempts.map((attempt) => (
              <div
                key={attempt.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    attempt.score && attempt.score >= 80 ? 'bg-green-500' :
                    attempt.score && attempt.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}>
                    {attempt.id.startsWith('learn') && <Brain className="w-4 h-4 text-white" />}
                    {attempt.id.startsWith('write') && <Edit className="w-4 h-4 text-white" />}
                    {attempt.id.startsWith('spell') && <Volume2 className="w-4 h-4 text-white" />}
                    {attempt.id.startsWith('test') && <FileQuestion className="w-4 h-4 text-white" />}
                    {attempt.id.startsWith('match') && <Grid3x3 className="w-4 h-4 text-white" />}
                  </div>
                  
                  <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">
                      {attempt.id.startsWith('learn') && 'Learn Mode'}
                      {attempt.id.startsWith('write') && 'Write Mode'}
                      {attempt.id.startsWith('spell') && 'Spell Mode'}
                      {attempt.id.startsWith('test') && 'Test Mode'}
                      {attempt.id.startsWith('match') && 'Match Mode'}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(attempt.startedAt).toLocaleDateString()} • {attempt.responses.length} cards
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  {attempt.score !== undefined && (
                    <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                      {attempt.score}%
                    </div>
                  )}
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {attempt.completedAt && attempt.startedAt && (
                      <span>
                        {Math.round((attempt.completedAt - attempt.startedAt) / 1000 / 60)} min
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Study Time</div>
              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {Math.round(
                  recentAttempts.reduce((total, attempt) => 
                    total + (attempt.completedAt || 0) - attempt.startedAt, 0
                  ) / 1000 / 60
                )} min
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <Target className="w-5 h-5 text-green-500" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Average Score</div>
              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {recentAttempts.length > 0 && recentAttempts.some(a => a.score !== undefined)
                  ? Math.round(
                      recentAttempts
                        .filter(a => a.score !== undefined)
                        .reduce((sum, a) => sum + (a.score || 0), 0) / 
                      recentAttempts.filter(a => a.score !== undefined).length
                    )
                  : 0}%
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-purple-500" />
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Study Sessions</div>
              <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {recentAttempts.length}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}