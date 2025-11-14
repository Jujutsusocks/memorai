import React, { useState, useEffect } from 'react';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Set, Card } from '../../lib/types';
import { Button } from '../../components/ui/Button';
import { CardEditor } from './CardEditor';
import { Plus, GripVertical, Edit, Trash2, Eye, Download, Upload } from 'lucide-react';
import { cn, formatDistanceToNow, stripHtml, truncateText, debounce } from '../../lib/utils';
import { storage } from '../../lib/storage';

interface SortableCardItemProps {
  card: Card;
  onEdit: (card: Card) => void;
  onDelete: (cardId: string) => void;
  onPreview: (card: Card) => void;
}

function SortableCardItem({ card, onEdit, onDelete, onPreview }: SortableCardItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const frontText = stripHtml(typeof card.front === 'string' ? card.front : '');
  const backText = stripHtml(typeof card.back === 'string' ? card.back : '');

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow',
        isDragging && 'opacity-50'
      )}
    >
      <div className="flex items-start gap-3">
        <div
          {...attributes}
          {...listeners}
          className="flex items-center justify-center w-6 h-6 text-gray-400 cursor-grab hover:text-gray-600 dark:hover:text-gray-300"
        >
          <GripVertical className="w-4 h-4" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
              {truncateText(frontText, 50)}
            </h3>
            <div className="flex gap-1 ml-2">
              <Button variant="ghost" size="sm" onClick={() => onPreview(card)}>
                <Eye className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onEdit(card)}>
                <Edit className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => onDelete(card.id)}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {truncateText(backText, 80)}
          </p>
          
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
            <span>Created {formatDistanceToNow(card.createdAt)}</span>
            {card.tags && card.tags.length > 0 && (
              <div className="flex gap-1">
                {card.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                    {tag}
                  </span>
                ))}
                {card.tags.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full">
                    +{card.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface BulkEditModalProps {
  cards: Card[];
  onSave: (updatedCards: Card[]) => void;
  onClose: () => void;
}

function BulkEditModal({ cards, onSave, onClose }: BulkEditModalProps) {
  const [updatedCards, setUpdatedCards] = useState(cards);

  const handleCellChange = (cardId: string, field: 'front' | 'back', value: string) => {
    setUpdatedCards(prev => prev.map(card => 
      card.id === cardId ? { ...card, [field]: value } : card
    ));
  };

  const handleSave = () => {
    onSave(updatedCards);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-6xl w-full max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Bulk Edit Cards
          </h2>
        </div>
        
        <div className="overflow-auto max-h-[60vh]">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">Front</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">Back</th>
                <th className="px-4 py-2 text-left text-sm font-medium text-gray-900 dark:text-gray-100">Tags</th>
              </tr>
            </thead>
            <tbody>
              {updatedCards.map((card) => (
                <tr key={card.id} className="border-t border-gray-200 dark:border-gray-700">
                  <td className="px-4 py-2">
                    <textarea
                      value={typeof card.front === 'string' ? card.front : ''}
                      onChange={(e) => handleCellChange(card.id, 'front', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-gray-100"
                      rows={2}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <textarea
                      value={typeof card.back === 'string' ? card.back : ''}
                      onChange={(e) => handleCellChange(card.id, 'back', e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-gray-100"
                      rows={2}
                    />
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={card.tags?.join(', ') || ''}
                      onChange={(e) => {
                        const tags = e.target.value.split(',').map(t => t.trim()).filter(Boolean);
                        setUpdatedCards(prev => prev.map(c => 
                          c.id === card.id ? { ...c, tags } : c
                        ));
                      }}
                      className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm dark:bg-gray-700 dark:text-gray-100"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
}

interface CardPreviewProps {
  card: Card;
  onClose: () => void;
}

function CardPreview({ card, onClose }: CardPreviewProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
            Card Preview
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>
        
        <div className="p-6">
          <div 
            className="relative h-64 cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
          >
            <div className={`absolute inset-0 transition-transform duration-360 transform-gpu ${isFlipped ? 'rotate-y-180' : ''}`}>
              {/* Front */}
              <div className="absolute inset-0 bg-gray-50 dark:bg-gray-700 rounded-lg p-6 flex items-center justify-center">
                <div 
                  className="prose prose-sm dark:prose-invert max-w-none text-center"
                  dangerouslySetInnerHTML={{ __html: typeof card.front === 'string' ? card.front : '' }}
                />
              </div>
              
              {/* Back */}
              <div className="absolute inset-0 bg-blue-50 dark:bg-blue-900 rounded-lg p-6 flex items-center justify-center rotate-y-180 backface-hidden">
                <div 
                  className="prose prose-sm dark:prose-invert max-w-none text-center"
                  dangerouslySetInnerHTML={{ __html: typeof card.back === 'string' ? card.back : '' }}
                />
              </div>
            </div>
          </div>
          
          <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            Click to flip
          </p>
        </div>
      </div>
    </div>
  );
}

interface SetEditorProps {
  set: Set;
  onSetUpdate: (set: Set) => void;
}

export function SetEditor({ set: initialSet, onSetUpdate }: SetEditorProps) {
  const [set, setSet] = useState(initialSet);
  const [cards, setCards] = useState<Card[]>([]);
  const [editingCard, setEditingCard] = useState<Card | undefined>();
  const [isCreatingCard, setIsCreatingCard] = useState(false);
  const [showBulkEdit, setShowBulkEdit] = useState(false);
  const [previewCard, setPreviewCard] = useState<Card | undefined>();
  const [activeId, setActiveId] = useState<string | null>(null);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    loadCards();
  }, [set.id]);

  const loadCards = async () => {
    const setCards = await storage.getCardsBySetId(set.id);
    setCards.sort((a, b) => set.cardIds.indexOf(a.id) - set.cardIds.indexOf(b.id));
    setCards(setCards);
  };

  const handleSetTitleChange = debounce(async (newTitle: string) => {
    const updatedSet = await storage.updateSet(set.id, { title: newTitle });
    if (updatedSet) {
      setSet(updatedSet);
      onSetUpdate(updatedSet);
    }
  }, 1000);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = cards.findIndex(card => card.id === active.id);
      const newIndex = cards.findIndex(card => card.id === over?.id);
      
      const newCards = arrayMove(cards, oldIndex, newIndex);
      const newCardIds = newCards.map(card => card.id);
      
      setCards(newCards);
      
      const updatedSet = await storage.updateSet(set.id, { cardIds: newCardIds });
      if (updatedSet) {
        setSet(updatedSet);
        onSetUpdate(updatedSet);
      }
    }
    
    setActiveId(null);
  };

  const handleCreateCard = async (cardData: Partial<Card>) => {
    const newCard = await storage.createCard({
      setId: set.id,
      front: cardData.front || '',
      back: cardData.back || '',
      tags: cardData.tags || [],
    });
    
    await loadCards();
    setIsCreatingCard(false);
  };

  const handleUpdateCard = async (cardData: Partial<Card>) => {
    if (editingCard) {
      await storage.updateCard(editingCard.id, cardData);
      await loadCards();
      setEditingCard(undefined);
    }
  };

  const handleDeleteCard = async (cardId: string) => {
    if (confirm('Are you sure you want to delete this card?')) {
      await storage.deleteCard(cardId);
      await loadCards();
    }
  };

  const handleBulkSave = async (updatedCards: Card[]) => {
    for (const card of updatedCards) {
      await storage.updateCard(card.id, {
        front: card.front,
        back: card.back,
        tags: card.tags,
      });
    }
    await loadCards();
  };

  const handleExport = () => {
    const data = {
      set,
      cards,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${set.title.replace(/\s+/g, '_')}_export.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <input
          type="text"
          value={set.title}
          onChange={(e) => {
            setSet(prev => ({ ...prev, title: e.target.value }));
            handleSetTitleChange(e.target.value);
          }}
          className="text-2xl font-bold bg-transparent border-none outline-none text-gray-900 dark:text-gray-100 w-full"
          placeholder="Set Title"
        />
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {cards.length} {cards.length === 1 ? 'card' : 'cards'} • Last modified {formatDistanceToNow(set.updatedAt)}
        </p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <Button onClick={() => setIsCreatingCard(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Card
          </Button>
          <Button variant="outline" onClick={() => setShowBulkEdit(true)} disabled={cards.length === 0}>
            Bulk Edit
          </Button>
          <Button variant="outline" onClick={handleExport} disabled={cards.length === 0}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            No cards yet. Create your first card to get started!
          </p>
          <Button onClick={() => setIsCreatingCard(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create First Card
          </Button>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={cards.map(card => card.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {cards.map((card) => (
                <SortableCardItem
                  key={card.id}
                  card={card}
                  onEdit={setEditingCard}
                  onDelete={handleDeleteCard}
                  onPreview={setPreviewCard}
                />
              ))}
            </div>
          </SortableContext>
          
          <DragOverlay>
            {activeId ? (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-4 opacity-90">
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 text-gray-400" />
                  <span className="font-medium text-gray-900 dark:text-gray-100">
                    {cards.find(card => card.id === activeId && 
                      typeof card.front === 'string' && stripHtml(card.front).slice(0, 50)
                    )}
                  </span>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Modals */}
      {(isCreatingCard || editingCard) && (
        <CardEditor
          card={editingCard}
          setId={set.id}
          onSave={isCreatingCard ? handleCreateCard : handleUpdateCard}
          onCancel={() => {
            setIsCreatingCard(false);
            setEditingCard(undefined);
          }}
          isNew={isCreatingCard}
        />
      )}

      {showBulkEdit && (
        <BulkEditModal
          cards={cards}
          onSave={handleBulkSave}
          onClose={() => setShowBulkEdit(false)}
        />
      )}

      {previewCard && (
        <CardPreview
          card={previewCard}
          onClose={() => setPreviewCard(undefined)}
        />
      )}
    </div>
  );
}