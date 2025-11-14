import React, { useState, useEffect } from 'react';
import { Card } from '../../lib/types';
import { RichTextEditor } from '../RichTextEditor';
import { Button } from '../ui/Button';
import { X, Upload, Save, Eye, EyeOff } from 'lucide-react';
import { cn, generateId, debounce } from '../../lib/utils';

interface CardEditorProps {
  card?: Card;
  setId: string;
  onSave: (cardData: Partial<Card>) => void;
  onCancel: () => void;
  isNew?: boolean;
}

export function CardEditor({ card, setId, onSave, onCancel, isNew = false }: CardEditorProps) {
  const [frontContent, setFrontContent] = useState('');
  const [backContent, setBackContent] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (card) {
      setFrontContent(typeof card.front === 'string' ? card.front : '');
      setBackContent(typeof card.back === 'string' ? card.back : '');
      setTags(card.tags || []);
    }
  }, [card]);

  const debouncedSave = debounce(async (cardData: Partial<Card>) => {
    setIsSaving(true);
    try {
      await onSave(cardData);
      setIsDirty(false);
    } finally {
      setIsSaving(false);
    }
  }, 1000);

  const handleContentChange = (field: 'front' | 'back', content: string) => {
    if (field === 'front') {
      setFrontContent(content);
    } else {
      setBackContent(content);
    }
    setIsDirty(true);
    
    if (!isNew) {
      // Auto-save for existing cards
      debouncedSave({
        [field]: content,
      });
    }
  };

  const handleAddTag = () => {
    const trimmedTag = tagInput.trim().toLowerCase();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      const newTags = [...tags, trimmedTag];
      setTags(newTags);
      setTagInput('');
      setIsDirty(true);
      
      if (!isNew) {
        debouncedSave({ tags: newTags });
      }
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const newTags = tags.filter(tag => tag !== tagToRemove);
    setTags(newTags);
    setIsDirty(true);
    
    if (!isNew) {
      debouncedSave({ tags: newTags });
    }
  };

  const handleSave = async () => {
    if (!frontContent.trim() || !backContent.trim()) {
      alert('Both front and back content are required');
      return;
    }

    setIsSaving(true);
    try {
      await onSave({
        front: frontContent,
        back: backContent,
        tags,
      });
      onCancel();
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = (field: 'front' | 'back') => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imageUrl = e.target?.result as string;
          const imgTag = `<img src="${imageUrl}" alt="Uploaded image" />`;
          if (field === 'front') {
            handleContentChange('front', frontContent + imgTag);
          } else {
            handleContentChange('back', backContent + imgTag);
          }
        };
        reader.readAsDataURL(file);
      }
    };
    input.click();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          {isNew ? 'Create New Card' : 'Edit Card'}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowPreview(!showPreview)}
          >
            {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPreview ? 'Edit' : 'Preview'}
          </Button>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Front Content */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Front
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleImageUpload('front')}
            >
              <Upload className="w-4 h-4" />
              Add Image
            </Button>
          </div>
          {showPreview ? (
            <div 
              className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 min-h-[200px] prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: frontContent }}
            />
          ) : (
            <RichTextEditor
              content={frontContent}
              onChange={(content) => handleContentChange('front', content)}
              placeholder="Enter the front side of the card..."
              className="min-h-[200px]"
              data-testid="card-front-input"
            />
          )}
        </div>

        {/* Back Content */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Back
            </label>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleImageUpload('back')}
            >
              <Upload className="w-4 h-4" />
              Add Image
            </Button>
          </div>
          {showPreview ? (
            <div 
              className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 min-h-[200px] prose prose-sm dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: backContent }}
            />
          ) : (
            <RichTextEditor
              content={backContent}
              onChange={(content) => handleContentChange('back', content)}
              placeholder="Enter the back side of the card..."
              className="min-h-[200px]"
              data-testid="card-back-input"
            />
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="mt-6">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Tags
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
            >
              {tag}
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                className="ml-2 text-blue-600 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-100"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Add a tag..."
            className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100"
          />
          <Button onClick={handleAddTag} disabled={!tagInput.trim()}>
            Add Tag
          </Button>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-between items-center">
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {isDirty && <span>Unsaved changes</span>}
          {isSaving && <span>Saving...</span>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onCancel} data-testid="cancel-button">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || (!frontContent.trim() || !backContent.trim())} data-testid="save-card-button">
            <Save className="w-4 h-4 mr-2" />
            {isNew ? 'Create Card' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}