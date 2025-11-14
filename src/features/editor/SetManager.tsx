import React, { useState, useEffect } from 'react';
import { Set, Card } from '../../lib/types';
import { storage } from '../../lib/storage';
import { SetEditor } from './SetEditor';
import { StudyCenter } from '../study/StudyCenter';
import { Button } from '../ui/Button';
import { Plus, BookOpen, Trash2, Edit, Clock, FileText, ArrowLeft } from 'lucide-react';
import { formatDistanceToNow, stripHtml, truncateText } from '../../lib/utils';

type View = 'list' | 'editor' | 'study';

interface SetManagerProps {
  onBack: () => void;
}

export function SetManager({ onBack }: SetManagerProps) {
  const [view, setView] = useState<View>('list');
  const [sets, setSets] = useState<Set[]>([]);
  const [selectedSet, setSelectedSet] = useState<Set | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSets();
  }, []);

  const loadSets = async () => {
    try {
      const allSets = await storage.getAllSets();
      setSets(allSets);
    } catch (error) {
      console.error('Error loading sets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSet = async () => {
    const newSet = await storage.createSet({
      title: 'New Study Set',
      cardIds: [],
    });
    
    setSelectedSet(newSet);
    setView('editor');
    await loadSets();
  };

  const handleEditSet = (set: Set) => {
    setSelectedSet(set);
    setView('editor');
  };

  const handleStudySet = (set: Set) => {
    setSelectedSet(set);
    setView('study');
  };

  const handleDeleteSet = async (setId: string) => {
    if (confirm('Are you sure you want to delete this set? This action cannot be undone.')) {
      await storage.deleteSet(setId);
      await loadSets();
    }
  };

  const handleSetUpdate = (updatedSet: Set) => {
    setSelectedSet(updatedSet);
    loadSets();
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedSet(null);
  };

  const getSetStats = async (setId: string) => {
    try {
      const cards = await storage.getCardsBySetId(setId);
      return {
        cardCount: cards.length,
        lastStudied: cards.some(card => card.srsData) 
          ? Math.max(...cards.filter(card => card.srsData).map(card => card.srsData!.nextReview))
          : undefined,
      };
    } catch {
      return { cardCount: 0 };
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading study sets...</p>
        </div>
      </div>
    );
  }

  if (view === 'editor' && selectedSet) {
    return (
      <div>
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-6xl mx-auto px-6 py-4">
            <Button variant="outline" onClick={handleBackToList}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Sets
            </Button>
          </div>
        </div>
        <SetEditor set={selectedSet} onSetUpdate={handleSetUpdate} />
      </div>
    );
  }

  if (view === 'study' && selectedSet) {
    return (
      <StudyCenter set={selectedSet} onBack={handleBackToList} />
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Study Sets
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Create and manage your flashcard sets
          </p>
        </div>
        
        <div className="flex gap-3">
          <Button onClick={handleCreateSet} data-testid="create-set-button">
            <Plus className="w-4 h-4 mr-2" />
            Create Set
          </Button>
          <Button variant="outline" onClick={onBack} data-testid="back-button">
            Back to App
          </Button>
        </div>
      </div>

      {sets.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            No Study Sets Yet
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first study set to get started with flashcards
          </p>
          <Button onClick={handleCreateSet} size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Create Your First Set
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sets.map((set) => (
            <SetCard
              key={set.id}
              set={set}
              onEdit={() => handleEditSet(set)}
              onStudy={() => handleStudySet(set)}
              onDelete={() => handleDeleteSet(set.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface SetCardProps {
  set: Set;
  onEdit: () => void;
  onStudy: () => void;
  onDelete: () => void;
}

function SetCard({ set, onEdit, onStudy, onDelete }: SetCardProps) {
  const [stats, setStats] = useState({ cardCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const cards = await storage.getCardsBySetId(set.id);
        setStats({ cardCount: cards.length });
      } catch (error) {
        console.error('Error loading stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, [set.id]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
         onClick={() => handleStudySet(set)}
         data-testid="set-card">
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 line-clamp-2">
            {set.title}
          </h3>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); handleEdit(set); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid="edit-set-button"
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => { e.stopPropagation(); handleDelete(set.id); }}
              className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-800"
              data-testid="delete-set-button"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="flex items-center gap-1">
            <FileText className="w-4 h-4" />
            {loading ? '...' : `${stats.cardCount} cards`}
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            Updated {formatDistanceToNow(set.updatedAt)}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 pb-6">
        <Button
          onClick={onStudy}
          className="w-full"
          disabled={stats.cardCount === 0}
          data-testid="study-button"
        >
          <BookOpen className="w-4 h-4 mr-2" />
          Study
        </Button>
      </div>

      {/* Preview */}
      {stats.cardCount > 0 && (
        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4 bg-gray-50 dark:bg-gray-700">
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            Preview cards:
          </div>
          <div className="space-y-2">
            {/* This would show actual card previews - for now just a placeholder */}
            <div className="text-xs text-gray-500 dark:text-gray-500">
              Cards preview would appear here...
            </div>
          </div>
        </div>
      )}
    </div>
  );
}