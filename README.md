# Memora

AI-powered flashcard study app built with React, TypeScript, and IndexedDB.

## Features

- **Study Sets Management**: Create, organize, and study flashcard sets
- **IndexedDB Storage**: All data persists locally in your browser
- **Apple-inspired Design**: Clean, modern UI with light/dark themes
- **Keyboard-first Navigation**: Full keyboard accessibility with ARIA support
- **Theme System**: Light, Dark, and System theme modes
- **Type-safe Storage**: Fully typed storage API with TypeScript

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Storage**: localForage (IndexedDB)
- **Routing**: React Router v6
- **Testing**: Vitest + React Testing Library
- **Code Quality**: ESLint + Prettier + Husky

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Available Scripts

```bash
# Development
npm run dev          # Start dev server with hot reload

# Building
npm run build        # Build for production
npm run preview      # Preview production build

# Testing
npm test             # Run unit tests
npm run test:ui      # Run tests with UI

# Code Quality
npm run lint         # Run ESLint
npm run format       # Format code with Prettier
npm run type-check   # Run TypeScript type checking
```

## Project Structure

```
memora/
├── src/
│   ├── components/      # React components
│   │   ├── TopNav.tsx
│   │   ├── SetCard.tsx
│   │   └── ToolsPanel.tsx
│   ├── routes/          # Route components
│   │   └── Home.tsx
│   ├── lib/             # Core library code
│   │   ├── storage.ts   # Storage API
│   │   └── types.ts     # TypeScript types
│   ├── hooks/           # Custom React hooks
│   │   ├── useTheme.ts
│   │   └── useAutosave.ts
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # App entry point
│   └── index.css        # Global styles
├── tests/               # Test files
│   ├── setup.ts
│   ├── storage.test.ts
│   └── Home.test.tsx
├── seed-data.json       # Sample data
├── STORAGE_API.md       # Storage API documentation
└── package.json
```

## Storage API

The app uses IndexedDB for local storage via localForage. See [STORAGE_API.md](./STORAGE_API.md) for complete documentation.

### Quick Example

```typescript
import { createSet, createCard, getAllSets } from '@/lib/storage';

// Create a study set
const set = await createSet({
  title: 'JavaScript Fundamentals',
  cardIds: [],
});

// Add a card
const card = await createCard({
  setId: set.id,
  front: 'What is a closure?',
  back: 'A function that captures variables from its outer scope',
  tags: ['javascript', 'closures'],
});

// Get all sets
const sets = await getAllSets();
```

## Theme System

The app supports three theme modes:
- **Light**: Light theme
- **Dark**: Dark theme  
- **System**: Follows system preference

Theme preference is persisted to IndexedDB and automatically applied on app load.

## Keyboard Navigation

- `Tab` / `Shift+Tab`: Navigate between interactive elements
- `Enter` / `Space`: Activate buttons and links
- `Escape`: Close modals and cancel actions

All interactive elements have visible focus indicators and proper ARIA labels.

## Accessibility

- Semantic HTML with proper heading hierarchy
- ARIA labels and landmarks for screen readers
- Keyboard-first navigation with focus management
- High contrast colors meeting WCAG AA standards
- Focus indicators on all interactive elements

## Development

### Code Style

The project uses:
- **ESLint** for code linting
- **Prettier** for code formatting
- **Husky** for pre-commit hooks

Code is automatically formatted and linted on commit.

### Testing

Tests are written using Vitest and React Testing Library:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run tests with coverage
npm test -- --coverage
```

### Type Checking

TypeScript strict mode is enabled. Run type checking with:

```bash
npm run type-check
```

## Seed Data

Sample data is available in `seed-data.json`. To import:

```typescript
import seedData from './seed-data.json';
import { createSet, createCard } from '@/lib/storage';

// Import the seed set and cards
const set = await createSet(seedData.set);
for (const card of seedData.cards) {
  await createCard(card);
}
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

IndexedDB is required for storage functionality.

## License

See [LICENSE](./LICENSE) file for details.

## Next Steps

This is the foundation scaffold for Memora. Future tasks will add:

1. Flashcard study interface with spaced repetition
2. Rich text editor for card content
3. Quiz generation and testing
4. AI-powered features (chat, smart suggestions)
5. Import/export functionality
6. Study statistics and progress tracking
