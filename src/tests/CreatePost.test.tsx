import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import CreatePost from '../components/CreatePost';
import { addDoc } from 'firebase/firestore';

describe('CreatePost Component', () => {
  const mockUser = {
    uid: 'test-uid',
    displayName: 'Test User',
    photoURL: 'https://test.com/photo.jpg',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the create post trigger', () => {
    render(<CreatePost user={mockUser as any} onPostCreated={() => {}} />);
    expect(screen.getByText(/Share your thoughts — honestly/i)).toBeInTheDocument();
  });

  it('opens modal when clicking the trigger', async () => {
    render(<CreatePost user={mockUser as any} onPostCreated={() => {}} />);
    const trigger = screen.getByText(/Share your thoughts — honestly/i);
    fireEvent.click(trigger);
    // Use findByRole to wait for the Post button in the modal
    expect(await screen.findByRole('button', { name: /Post/i })).toBeInTheDocument();
  });

  it('validates empty content', async () => {
    render(<CreatePost user={mockUser as any} onPostCreated={() => {}} />);
    fireEvent.click(screen.getByText(/Share your thoughts — honestly/i));
    
    // Wait for modal to be ready
    const postButton = await screen.findByRole('button', { name: /Post/i });
    // The button might be disabled if content is empty, so we need to bypass that for validation test if necessary
    // But in CreatePost.tsx, handleSubmit is called on form submit.
    // Wait, the Post button is disabled if !content.trim()
    // 398:                     disabled={!content.trim() || loading}
    // So we can't click it if it's empty.
    // I should check if it's disabled.
    expect(postButton).toBeDisabled();
  });

  it('submits a post successfully', async () => {
    const onPostCreated = vi.fn();
    render(<CreatePost user={mockUser as any} onPostCreated={onPostCreated} />);
    
    fireEvent.click(screen.getByText(/Share your thoughts — honestly/i));
    
    const textarea = await screen.findByPlaceholderText(/Share your thoughts — honestly/i);
    fireEvent.change(textarea, { target: { value: 'Test post content' } });
    
    const postButton = screen.getByRole('button', { name: /Post/i });
    expect(postButton).not.toBeDisabled();
    fireEvent.click(postButton);
    
    await waitFor(() => {
      expect(addDoc).toHaveBeenCalled();
      expect(onPostCreated).toHaveBeenCalled();
    });
  });
});
