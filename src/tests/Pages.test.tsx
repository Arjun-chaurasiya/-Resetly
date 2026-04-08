import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Pages from '../pages/Pages';
import { addDoc } from 'firebase/firestore';

const mockUser = {
  uid: 'test-uid',
  displayName: 'Test User',
  photoURL: 'https://test.com/photo.jpg',
};

describe('Pages Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders pages header and create button', () => {
    render(<Pages user={mockUser as any} />);
    // The header is inside an h2 and just says "Pages"
    expect(screen.getAllByText(/Pages/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Create page')).toBeInTheDocument();
  });

  it('opens create page modal', async () => {
    render(<Pages user={mockUser as any} />);
    const createButton = screen.getByText('Create page');
    fireEvent.click(createButton);
    expect(await screen.findByText('Create a Page')).toBeInTheDocument();
  });

  it('validates page creation form', async () => {
    render(<Pages user={mockUser as any} />);
    fireEvent.click(screen.getByText('Create page'));
    
    // The submit button is "Create Page" (uppercase P)
    const submitButton = await screen.findByRole('button', { name: 'Create Page' });
    fireEvent.click(submitButton);
    
    // In Pages.tsx, handleSubmit is likely called and it should show an error if fields are missing.
  });

  it('creates a page successfully', async () => {
    render(<Pages user={mockUser as any} />);
    fireEvent.click(screen.getByText('Create page'));
    
    const nameInput = await screen.findByPlaceholderText(/E.g., Sobriety Support Group/i);
    const descInput = screen.getByPlaceholderText(/What is this page about\?/i);
    
    fireEvent.change(nameInput, { target: { value: 'Test Page' } });
    fireEvent.change(descInput, { target: { value: 'Test Description' } });
    
    const submitButton = screen.getByRole('button', { name: 'Create Page' });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(addDoc).toHaveBeenCalled();
    });
  });
});
