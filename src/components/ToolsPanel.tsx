export function ToolsPanel() {
  const tools = [
    {
      id: 'ai-chat',
      name: 'AI Chat',
      description: 'Talk to AI about your study materials',
      icon: '🤖',
      disabled: true,
    },
    {
      id: 'quick-quiz',
      name: 'Quick Quiz',
      description: 'Generate a quiz from any set',
      icon: '📝',
      disabled: true,
    },
    {
      id: 'study-stats',
      name: 'Study Stats',
      description: 'Track your learning progress',
      icon: '📊',
      disabled: true,
    },
    {
      id: 'import-export',
      name: 'Import/Export',
      description: 'Backup or share your sets',
      icon: '💾',
      disabled: true,
    },
  ];

  return (
    <aside
      className="bg-white dark:bg-dark-bg-secondary rounded-xl border border-light-border dark:border-dark-border p-6"
      aria-label="Tools panel"
    >
      <h2 className="text-lg font-semibold text-light-text dark:text-dark-text mb-4">
        Tools
      </h2>
      
      <div className="space-y-3">
        {tools.map(tool => (
          <button
            key={tool.id}
            disabled={tool.disabled}
            className="w-full text-left p-4 rounded-lg bg-light-bg-secondary dark:bg-dark-bg-tertiary hover:bg-light-bg-tertiary dark:hover:bg-dark-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-light-accent dark:focus:ring-dark-accent"
            aria-label={tool.name}
          >
            <div className="flex items-start space-x-3">
              <span className="text-2xl" aria-hidden="true">
                {tool.icon}
              </span>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-light-text dark:text-dark-text">
                  {tool.name}
                </h3>
                <p className="text-xs text-light-text-secondary dark:text-dark-text-secondary mt-1">
                  {tool.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </aside>
  );
}
