import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import Messaging from '../pages/Messaging';
import { addDoc, onSnapshot } from 'firebase/firestore';

describe('Messaging Component', () => {
  const mockUser = {
    uid: 'test-uid',
    displayName: 'Test User',
    photoURL: 'https://test.com/photo.jpg',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock onSnapshot to return empty connections initially
    (onSnapshot as any).mockImplementation((query, callback) => {
      callback({ docs: [] });
      return () => {};
    });
  });

  it('renders messaging sidebar', () => {
    render(<Messaging user={mockUser as any} />);
    // Target the header specifically
    expect(screen.getAllByText(/Messaging/i)[0]).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Search messages/i)).toBeInTheDocument();
  });

  it('shows empty state when no connections', async () => {
    render(<Messaging user={mockUser as any} />);
    expect(await screen.findByText(/No connections yet/i)).toBeInTheDocument();
  });

  it('seeding sample chat works', async () => {
    render(<Messaging user={mockUser as any} />);
    const seedButton = await screen.findByText(/Seed Sample Chat/i);
    fireEvent.click(seedButton);
    
    await waitFor(() => {
      expect(addDoc).toHaveBeenCalled();
    });
  });
});
