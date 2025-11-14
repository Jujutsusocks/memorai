import { useEffect, useState } from 'react';
import { SetCard } from '@/components/SetCard';
import { ToolsPanel } from '@/components/ToolsPanel';
import { getAllSets, createSet } from '@/lib/storage';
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2" aria-labelledby="your-sets-heading">
            <div className="flex items-center justify-between mb-6">
              <h2
                id="your-sets-heading"
                className="text-2xl font-bold text-light-text dark:text-dark-text"
              >
                Your Sets
              </h2>
              
              <button
                onClick={() => setIsCreating(true)}
                className="px-4 py-2 bg-light-accent dark:bg-dark-accent text-white rounded-lg hover:bg-light-accent-hover dark:hover:bg-dark-accent-hover transition-colors focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
                aria-label="Create new set"
              >
                + New Set
              </button>
            </div>

            {isCreating && (
              <form
                onSubmit={handleCreateSet}
                className="mb-6 p-6 rounded-xl bg-white dark:bg-dark-bg-secondary border border-light-border dark:border-dark-border"
              >
                <label htmlFor="set-title" className="sr-only">
                  Set title
                </label>
                <input
                  id="set-title"
                  type="text"
                  value={newSetTitle}
                  onChange={e => setNewSetTitle(e.target.value)}
                  placeholder="Enter set title..."
                  autoFocus
                  className="w-full px-4 py-2 bg-light-bg-secondary dark:bg-dark-bg-tertiary text-light-text dark:text-dark-text rounded-lg border border-light-border dark:border-dark-border focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent"
                />
                <div className="flex space-x-3 mt-4">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-light-accent dark:bg-dark-accent text-white rounded-lg hover:bg-light-accent-hover dark:hover:bg-dark-accent-hover transition-colors focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setNewSetTitle('');
                    }}
                    className="px-4 py-2 bg-light-bg-tertiary dark:bg-dark-bg-tertiary text-light-text dark:text-dark-text rounded-lg hover:bg-light-border dark:hover:bg-dark-border transition-colors focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {sets.length === 0 && !isCreating ? (
              <div className="text-center py-16 px-6 rounded-xl bg-light-bg-secondary dark:bg-dark-bg-secondary border border-dashed border-light-border dark:border-dark-border">
                <p className="text-light-text-secondary dark:text-dark-text-secondary text-lg mb-4">
                  No sets yet. Create your first study set to get started!
                </p>
                <button
                  onClick={() => setIsCreating(true)}
                  className="px-6 py-3 bg-light-accent dark:bg-dark-accent text-white rounded-lg hover:bg-light-accent-hover dark:hover:bg-dark-accent-hover transition-colors focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
                >
                  Create Your First Set
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sets.map(set => (
                  <SetCard
                    key={set.id}
                    set={set}
                    onClick={() => console.log('Navigate to set:', set.id)}
                  />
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
