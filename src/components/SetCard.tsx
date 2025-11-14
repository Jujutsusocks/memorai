import type { Set } from '@/lib/types';

interface SetCardProps {
  set: Set;
  onClick?: () => void;
}

export function SetCard({ set, onClick }: SetCardProps) {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <button
      onClick={onClick}
      className="w-full text-left p-6 rounded-xl bg-white dark:bg-dark-bg-secondary border border-light-border dark:border-dark-border hover:shadow-apple-md hover:scale-[1.02] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent focus:ring-offset-2 dark:focus:ring-offset-dark-bg"
      aria-label={`Study set: ${set.title}`}
    >
      <div className="flex flex-col space-y-3">
        <h3 className="text-lg font-semibold text-light-text dark:text-dark-text">
          {set.title}
        </h3>
        
        <div className="flex items-center justify-between text-sm text-light-text-secondary dark:text-dark-text-secondary">
          <span>{set.cardIds.length} {set.cardIds.length === 1 ? 'card' : 'cards'}</span>
          <span>{formatDate(set.updatedAt)}</span>
        </div>
        
        {set.lastStudiedAt && (
          <div className="text-xs text-light-text-secondary dark:text-dark-text-secondary">
            Last studied: {formatDate(set.lastStudiedAt)}
          </div>
        )}
      </div>
    </button>
  );
}
