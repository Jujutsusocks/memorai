import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SetCard } from '@/components/SetCard';
import { ToolsPanel } from '@/components/ToolsPanel';
import { getAllSets, createSet } from '@/lib/storage';
import { Button } from '@/components/ui/Button';
import { BookOpen, Plus } from 'lucide-react';
import type { Set } from '@/lib/types';

export function Home() {
  const [sets, setSets] = useState<Set[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newSetTitle, setNewSetTitle] = useState('');

  useEffect(() => {
    loadSets();
  }, []);

  const loadSets = async () => {
    const allSets = await getAllSets();
    setSets(allSets);
  };

  const handleCreateSet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetTitle.trim()) return;

    const newSet = await createSet({
      title: newSetTitle,
      cardIds: [],
    });

    setSets(prev => [newSet, ...prev]);
    setNewSetTitle('');
    setIsCreating(false);
  };

  return (
    <main className="flex-1 overflow-auto">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Welcome to Memora
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            Master any subject with intelligent flashcards and spaced repetition
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/sets">
              <Button size="lg">
                <BookOpen className="w-5 h-5 mr-2" />
                Manage Study Sets
              </Button>
            </Link>
            <Link to="/sets">
              <Button variant="outline" size="lg">
                <Plus className="w-5 h-5 mr-2" />
                Create New Set
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2" aria-labelledby="your-sets-heading">
            <div className="flex items-center justify-between mb-6">
              <h2
                id="your-sets-heading"
                className="text-2xl font-bold text-light-text dark:text-dark-text"
              >
                Your Sets
              </h2>
              
              <Link to="/sets">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  View All Sets
                </Button>
              </Link>
            </div>

            {sets.length === 0 ? (
              <div className="text-center py-16 px-6 rounded-xl bg-light-bg-secondary dark:bg-dark-bg-secondary border border-dashed border-light-border dark:border-dark-border">
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  No sets yet
                </h3>
                <p className="text-light-text-secondary dark:text-dark-text-secondary text-lg mb-6">
                  Create your first study set to get started with flashcards
                </p>
                <Link to="/sets">
                  <Button size="lg">
                    <Plus className="w-5 h-5 mr-2" />
                    Create Your First Set
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sets.slice(0, 6).map(set => (
                  <div key={set.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                      {set.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      {set.cardIds.length} cards • Updated {new Date(set.updatedAt).toLocaleDateString()}
                    </p>
                    <Link 
                      to={`/sets`}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View Details →
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="lg:col-span-1">
            <ToolsPanel />
          </section>
        </div>
      </div>
    </main>
  );
}
