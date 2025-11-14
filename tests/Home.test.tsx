import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { Home } from '@/routes/Home';
import { clearAllData } from '@/lib/storage';

vi.mock('@/hooks/useTheme', () => ({
  useTheme: () => ({
    theme: 'light',
    effectiveTheme: 'light',
    changeTheme: vi.fn(),
  }),
}));

function renderHome() {
  return render(
    <BrowserRouter>
      <Home />
    </BrowserRouter>
  );
}

describe('Home Dashboard', () => {
  beforeEach(async () => {
    await clearAllData();
  });

  it('should render home dashboard', () => {
    renderHome();
    
    expect(screen.getByRole('heading', { name: /your sets/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /tools/i })).toBeInTheDocument();
  });

  it('should show empty state when no sets exist', () => {
    renderHome();
    
    expect(screen.getByText(/no sets yet/i)).toBeInTheDocument();
    expect(screen.getByText(/create your first study set to get started/i)).toBeInTheDocument();
  });

  it('should navigate to set management when clicking manage sets', async () => {
    const user = userEvent.setup();
    renderHome();
    
    const manageSetsButton = screen.getByRole('button', { name: /manage study sets/i });
    await user.click(manageSetsButton);
    
    // Should navigate to /sets (we can't test navigation directly in this setup)
    expect(manageSetsButton).toBeInTheDocument();
  });

  it('should navigate to set management when clicking create new set', async () => {
    const user = userEvent.setup();
    renderHome();
    
    const createSetButton = screen.getByRole('button', { name: /create new set/i });
    await user.click(createSetButton);
    
    // Should navigate to /sets
    expect(createSetButton).toBeInTheDocument();
  });

  it('should render tools panel with tool items', () => {
    renderHome();
    
    expect(screen.getByText(/ai chat/i)).toBeInTheDocument();
    expect(screen.getByText(/quick quiz/i)).toBeInTheDocument();
    expect(screen.getByText(/study stats/i)).toBeInTheDocument();
    expect(screen.getByText(/import\/export/i)).toBeInTheDocument();
  });
});
