import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { Card } from '../../lib/types';
import { Button } from '../ui/Button';
import { Clock, RotateCcw, Trophy } from 'lucide-react';
import { cn, shuffleArray, formatTime } from '../../lib/utils';

interface MatchItem {
  id: string;
  content: string;
  type: 'front' | 'back';
  cardId: string;
  matched: boolean;
}

interface MatchModeProps {
  cards: Card[];
  onComplete: (results: {
    timeSpent: number;
    moves: number;
    perfect: boolean;
  }) => void;
  onExit: () => void;
}

export function MatchMode({ cards, onComplete, onExit }: MatchModeProps) {
  const [items, setItems] = useState<MatchItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<MatchItem[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [timeSpent, setTimeSpent] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showMismatch, setShowMismatch] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    initializeGame();
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [cards]);

  useEffect(() => {
    if (!isComplete) {
      setTimer(setInterval(() => {
        setTimeSpent(Date.now() - startTime);
      }, 100));
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isComplete, startTime, timer]);

  const initializeGame = useCallback(() => {
    const gameItems: MatchItem[] = [];
    
    cards.forEach((card, index) => {
      const frontText = typeof card.front === 'string' ? card.front : '';
      const backText = typeof card.back === 'string' ? card.back : '';
      
      gameItems.push({
        id: `front_${index}`,
        content: frontText,
        type: 'front',
        cardId: card.id,
        matched: false,
      });
      
      gameItems.push({
        id: `back_${index}`,
        content: backText,
        type: 'back',
        cardId: card.id,
        matched: false,
      });
    });
    
    setItems(shuffleArray(gameItems));
    setSelectedItems([]);
    setMatchedPairs(new Set());
    setMoves(0);
    setStartTime(Date.now());
    setTimeSpent(0);
    setIsComplete(false);
    setShowMismatch(false);
  }, [cards]);

  const handleItemClick = useCallback((item: MatchItem) => {
    if (item.matched || showMismatch) return;
    
    const newSelectedItems = [...selectedItems, item];
    
    if (newSelectedItems.length === 1) {
      setSelectedItems(newSelectedItems);
    } else if (newSelectedItems.length === 2) {
      const [first, second] = newSelectedItems;
      
      if (first.cardId === second.cardId && first.type !== second.type) {
        // Match found!
        const newMatchedPairs = new Set(matchedPairs);
        newMatchedPairs.add(first.cardId);
        
        setMatchedPairs(newMatchedPairs);
        setItems(prev => prev.map(i => 
          i.cardId === first.cardId ? { ...i, matched: true } : i
        ));
        
        // Check if game is complete
        if (newMatchedPairs.size === cards.length) {
          setIsComplete(true);
          const finalTime = Date.now() - startTime;
          onComplete({
            timeSpent: finalTime,
            moves: moves + 1,
            perfect: moves + 1 === cards.length, // Perfect if moves equals number of pairs
          });
        }
      } else {
        // No match
        setShowMismatch(true);
        setTimeout(() => {
          setShowMismatch(false);
        }, 1000);
      }
      
      setMoves(prev => prev + 1);
      setSelectedItems([]);
    }
  }, [selectedItems, matchedPairs, showMismatch, moves, startTime, cards.length, onComplete]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const activeItem = items.find(item => item.id === active.id);
    const overItem = items.find(item => item.id === over.id);

    if (activeItem && overItem && activeItem.id !== overItem.id) {
      if (activeItem.cardId === overItem.cardId && activeItem.type !== overItem.type) {
        // Match found!
        const newMatchedPairs = new Set(matchedPairs);
        newMatchedPairs.add(activeItem.cardId);
        
        setMatchedPairs(newMatchedPairs);
        setItems(prev => prev.map(i => 
          i.cardId === activeItem.cardId ? { ...i, matched: true } : i
        ));
        
        // Check if game is complete
        if (newMatchedPairs.size === cards.length) {
          setIsComplete(true);
          const finalTime = Date.now() - startTime;
          onComplete({
            timeSpent: finalTime,
            moves: moves + 1,
            perfect: moves + 1 === cards.length,
          });
        }
      } else {
        // No match
        setShowMismatch(true);
        setTimeout(() => {
          setShowMismatch(false);
        }, 1000);
      }
      
      setMoves(prev => prev + 1);
    }
  }, [items, matchedPairs, moves, startTime, cards.length, onComplete]);

  const handleReset = useCallback(() => {
    initializeGame();
  }, [initializeGame]);

  const getItemColor = (item: MatchItem) => {
    if (item.matched) {
      return 'bg-green-100 border-green-300 dark:bg-green-900 dark:border-green-700';
    }
    
    const isSelected = selectedItems.some(selected => selected.id === item.id);
    const isMismatched = showMismatch && selectedItems.some(selected => selected.id === item.id);
    
    if (isMismatched) {
      return 'bg-red-100 border-red-300 dark:bg-red-900 dark:border-red-700';
    }
    
    if (isSelected) {
      return item.type === 'front' 
        ? 'bg-blue-100 border-blue-300 dark:bg-blue-900 dark:border-blue-700'
        : 'bg-purple-100 border-purple-300 dark:bg-purple-900 dark:border-purple-700';
    }
    
    return 'bg-white border-gray-200 dark:bg-gray-700 dark:border-gray-600';
  };

  if (isComplete) {
    return (
      <div className="max-w-4xl mx-auto p-6 text-center">
        <Trophy className="w-16 h-16 mx-auto mb-4 text-yellow-500" />
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          Match Complete!
        </h2>
        
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-6 mb-6">
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div>
              <div className="text-2xl font-bold text-blue-600">{formatTime(timeSpent)}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Time</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{moves}</div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Moves</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {moves === cards.length ? 'Perfect!' : 'Good!'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">Performance</div>
            </div>
          </div>
          
          {moves === cards.length && (
            <div className="text-center text-green-600 dark:text-green-400 font-medium">
              Perfect game! You matched all pairs in minimum moves.
            </div>
          )}
        </div>
        
        <div className="flex gap-4 justify-center">
          <Button onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
          <Button variant="outline" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Match Mode
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Match the front and back of each card
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            <Clock className="w-4 h-4" />
            {formatTime(timeSpent)}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Moves: {moves}
          </div>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={onExit}>
            Exit
          </Button>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {matchedPairs.size} of {cards.length} pairs matched
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {Math.round((matchedPairs.size / cards.length) * 100)}% Complete
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(matchedPairs.size / cards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Game Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={cn(
                'p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md',
                getItemColor(item),
                item.matched && 'opacity-60 cursor-not-allowed',
                !item.matched && 'hover:scale-105'
              )}
            >
              <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {item.type === 'front' ? 'Front' : 'Back'}
              </div>
              <div 
                className="text-gray-900 dark:text-gray-100 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: item.content }}
              />
            </div>
          ))}
        </div>
        
        <DragOverlay>
          {activeId ? (
            <div className="p-4 rounded-lg border-2 border-blue-300 bg-blue-50 dark:bg-blue-900 dark:border-blue-700 shadow-lg opacity-90">
              <div className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
                {items.find(item => item.id === activeId)?.type === 'front' ? 'Front' : 'Back'}
              </div>
              <div 
                className="text-gray-900 dark:text-gray-100 prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ 
                  __html: items.find(item => item.id === activeId)?.content || '' 
                }}
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Instructions */}
      <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>Click or drag items to match fronts with backs. Matched pairs will turn green.</p>
      </div>
    </div>
  );
}