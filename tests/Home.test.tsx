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

  it('should show create set form when clicking new set button', async () => {
    const user = userEvent.setup();
    renderHome();
    
    const newSetButton = screen.getByRole('button', { name: /new set/i });
    await user.click(newSetButton);
    
    expect(screen.getByPlaceholderText(/enter set title/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^create$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });

  it('should create a new set and display it', async () => {
    const user = userEvent.setup();
    renderHome();
    
    const newSetButton = screen.getByRole('button', { name: /new set/i });
    await user.click(newSetButton);
    
    const input = screen.getByPlaceholderText(/enter set title/i);
    await user.type(input, 'My Test Set');
    
    const createButton = screen.getByRole('button', { name: /^create$/i });
    await user.click(createButton);
    
    await waitFor(() => {
      expect(screen.getByText('My Test Set')).toBeInTheDocument();
    });
    
    expect(screen.getByText(/0 cards/i)).toBeInTheDocument();
  });

  it('should cancel set creation', async () => {
    const user = userEvent.setup();
    renderHome();
    
    const newSetButton = screen.getByRole('button', { name: /new set/i });
    await user.click(newSetButton);
    
    const input = screen.getByPlaceholderText(/enter set title/i);
    await user.type(input, 'Test Set');
    
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);
    
    expect(screen.queryByPlaceholderText(/enter set title/i)).not.toBeInTheDocument();
  });

  it('should render tools panel with tool items', () => {
    renderHome();
    
    expect(screen.getByText(/ai chat/i)).toBeInTheDocument();
    expect(screen.getByText(/quick quiz/i)).toBeInTheDocument();
    expect(screen.getByText(/study stats/i)).toBeInTheDocument();
    expect(screen.getByText(/import\/export/i)).toBeInTheDocument();
  });
});
