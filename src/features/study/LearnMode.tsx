import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../../lib/types';
import { calculateNextReview, initializeSRS, isCardDue, getMasteryLevel, getMasteryBadgeColor } from '../../lib/srs';
import { FlashcardStudy } from './FlashcardStudy';
import { Button } from '../ui/Button';
import { CheckCircle, Clock, Trophy, Brain } from 'lucide-react';
import { cn } from '../../lib/utils';
import { storage } from '../../lib/storage';

interface LearnModeProps {
  setId: string;
  onExit: () => void;
}

export function LearnMode({ setId, onExit }: LearnModeProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [studyCards, setStudyCards] = useState<Card[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [studiedCards, setStudiedCards] = useState<Card[]>([]);
  const [newCards, setNewCards] = useState<Card[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCards();
  }, [setId]);

  const loadCards = async () => {
    try {
      const allCards = await storage.getCardsBySetId(setId);
      
      // Initialize SRS data for cards that don't have it
      const cardsWithSRS = await Promise.all(
        allCards.map(async (card) => {
          if (!card.srsData) {
            const srsData = initializeSRS();
            await storage.updateCard(card.id, { srsData });
            return { ...card, srsData };
          }
          return card;
        })
      );

      setCards(cardsWithSRS);
      
      // Filter cards that are due for study
      const now = Date.now();
      const dueCards = cardsWithSRS.filter(card => 
        !card.srsData || isCardDue(card.srsData.nextReview, now)
      );
      
      setStudyCards(dueCards);
      setNewCards(cardsWithSRS.filter(card => !card.srsData));
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading cards:', error);
      setIsLoading(false);
    }
  };

  const handleCardAnswer = useCallback(async (cardId: string, quality: number) => {
    const card = cards.find(c => c.id === cardId);
    if (!card || !card.srsData) return;

    // Calculate next review using SM-2 algorithm
    const newSRSData = calculateNextReview(card.srsData, quality);
    
    // Update card with new SRS data and due date
    await storage.updateCard(cardId, {
      srsData: newSRSData,
      due: newSRSData.nextReview,
    });

    // Update local state
    setCards(prev => prev.map(c => 
      c.id === cardId 
        ? { ...c, srsData: newSRSData, due: newSRSData.nextReview }
        : c
    ));

    // Add to studied cards
    setStudiedCards(prev => [...prev, card]);
  }, [cards]);

  const handleStudyComplete = useCallback(() => {
    setIsComplete(true);
  }, []);

  const handleContinue = useCallback(() => {
    // Reload cards to get updated due status
    loadCards();
    setCurrentIndex(0);
    setStudiedCards([]);
    setIsComplete(false);
  }, []);

  const handleExit = useCallback(() => {
    onExit();
  }, [onExit]);

  const getStats = () => {
    const now = Date.now();
    const due = cards.filter(card => 
      !card.srsData || isCardDue(card.srsData.nextReview, now)
    ).length;
    
    const newCount = cards.filter(card => !card.srsData).length;
    const learning = cards.filter(card => 
      card.srsData && getMasteryLevel(card.srsData) === 'learning'
    ).length;
    const young = cards.filter(card => 
      card.srsData && getMasteryLevel(card.srsData) === 'young'
    ).length;
    const mature = cards.filter(card => 
      card.srsData && getMasteryLevel(card.srsData) === 'mature'
    ).length;

    return { due, newCount, learning, young, mature };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Brain className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600 dark:text-gray-400">Loading study session...</p>
        </div>
      </div>
    );
  }

  if (isComplete) {
    const stats = getStats();
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Study Session Complete!
        </h2>
        
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Session Summary
          </h3>
          <div className="grid grid-cols-2 gap-4 text-left">
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{studiedCards.length}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Cards Studied</div>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">{stats.mature}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Mature Cards</div>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-yellow-600">{stats.young}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Young Cards</div>
            </div>
            <div className="bg-white dark:bg-gray-700 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{stats.learning}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Learning</div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Button onClick={handleContinue} disabled={studyCards.length === 0}>
            Continue Studying
          </Button>
          <Button variant="outline" onClick={handleExit}>
            Exit Study Mode
          </Button>
        </div>
      </div>
    );
  }

  if (studyCards.length === 0) {
    const stats = getStats();
    return (
      <div className="max-w-2xl mx-auto p-6 text-center">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          All Caught Up!
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          You have no cards due for review right now. Great job staying on top of your studies!
        </p>
        
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            Progress Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.newCount}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">New</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.learning}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Learning</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.young}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Young</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.mature}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Mature</div>
            </div>
          </div>
        </div>

        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={handleExit}>
            Back to Set
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                Learn Mode
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {studyCards.length} cards due • {studiedCards.length} studied this session
              </p>
            </div>
            <Button variant="outline" onClick={handleExit}>
              Exit
            </Button>
          </div>
        </div>
      </div>

      {/* Study Interface */}
      <FlashcardStudy
        cards={studyCards}
        currentIndex={currentIndex}
        onIndexChange={setCurrentIndex}
        onCardAnswer={handleCardAnswer}
        onStudyComplete={handleStudyComplete}
      />
    </div>
  );
}