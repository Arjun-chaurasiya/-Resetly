import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import MyNetwork from '../pages/MyNetwork';
import { db } from '../lib/firebase';
import * as firestore from 'firebase/firestore';
import { MemoryRouter } from 'react-router-dom';

// Rely on global mocks from setup.ts but override for specific tests if needed
// We don't need to vi.mock('firebase/firestore') again here if setup.ts handles it.
// But we need to cast the mocked functions to vi.Mock to use mockImplementation.

describe('MyNetwork Component', () => {
  const mockUser = {
    uid: 'user-1',
    displayName: 'Test User',
    photoURL: 'https://test.com/photo.jpg',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    
    // Default mock for onSnapshot (pending requests)
    (firestore.onSnapshot as any).mockImplementation((q: any, callback: any) => {
      callback({ 
        docs: [],
        forEach: (cb: any) => []
      });
      return () => {};
    });

    // Default mock for getDocs (suggestions)
    (firestore.getDocs as any).mockResolvedValue({ 
      docs: [],
      empty: true,
      forEach: (cb: any) => []
    });

    // Mock getCountFromServer
    (firestore.getCountFromServer as any).mockResolvedValue({
      data: () => ({ count: 0 })
    });
  });

  it('renders MyNetwork component', () => {
    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    expect(screen.getByText(/My Network/i)).toBeInTheDocument();
  });

  it('handles accepting a connection request', async () => {
    const mockRequestId = 'request-123';
    
    // Mock pending requests
    (firestore.onSnapshot as any).mockImplementation((q: any, callback: any) => {
      callback({
        docs: [
          {
            id: mockRequestId,
            data: () => ({
              users: ['user-1', 'user-2'],
              status: 'pending',
              initiatedBy: 'user-2',
              createdAt: 'some-time'
            })
          }
        ]
      });
      return () => {};
    });

    // Mock doc function to return a mock doc ref
    (firestore.doc as any).mockReturnValue({ id: mockRequestId });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Wait for the Accept button to appear
    const acceptButton = await screen.findByRole('button', { name: /Accept/i });
    fireEvent.click(acceptButton);

    await waitFor(() => {
      expect(firestore.updateDoc).toHaveBeenCalledWith(
        expect.anything(),
        { status: 'accepted' }
      );
    });
  });

  it('handles declining a connection request', async () => {
    const mockRequestId = 'request-456';
    
    // Mock pending requests
    (firestore.onSnapshot as any).mockImplementation((q: any, callback: any) => {
      callback({
        docs: [
          {
            id: mockRequestId,
            data: () => ({
              users: ['user-1', 'user-2'],
              status: 'pending',
              initiatedBy: 'user-2',
              createdAt: 'some-time'
            })
          }
        ]
      });
      return () => {};
    });

    // Mock doc function
    (firestore.doc as any).mockReturnValue({ id: mockRequestId });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Wait for the Decline button to appear
    const declineButton = await screen.findByRole('button', { name: /Decline/i });
    fireEvent.click(declineButton);

    await waitFor(() => {
      expect(firestore.deleteDoc).toHaveBeenCalledWith(
        expect.anything()
      );
    });
  });

  it('handles inviting friends (clipboard copy)', async () => {
    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );

    const inviteButton = await screen.findByRole('button', { name: /Invite Friends/i });
    fireEvent.click(inviteButton);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      expect.stringContaining('/login')
    );
    expect(navigator.clipboard.writeText).not.toHaveBeenCalledWith(
      expect.stringContaining('mode=signup')
    );
  });

  it('handles connecting with a user', async () => {
    const targetUserId = 'user-3';
    
    // Mock suggestions (initial fetch)
    (firestore.getDocs as any).mockImplementation((q: any) => {
      // If query is for users collection (suggestions)
      if (q && q.path === 'users') {
        return Promise.resolve({
          docs: [
            {
              id: targetUserId,
              data: () => ({
                name: 'Suggested User',
                bio: 'Hello',
                profileImage: null,
              })
            }
          ],
          empty: false,
          forEach: function(cb: any) { this.docs.forEach(cb); }
        });
      }
      // Otherwise (connections check) return empty
      return Promise.resolve({
        docs: [],
        empty: true,
        forEach: function(cb: any) { this.docs.forEach(cb); }
      });
    });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Switch to suggestions view
    const suggestionsNavButton = await screen.findByRole('button', { name: /People you may know/i });
    fireEvent.click(suggestionsNavButton);
    
    // Find the connect button
    const connectButton = await screen.findByRole('button', { name: /^Connect$/i });
    fireEvent.click(connectButton);

    await waitFor(() => {
      expect(firestore.addDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          users: expect.arrayContaining(['user-1', 'user-3']),
          status: 'pending',
          initiatedBy: 'user-1'
        })
      );
    });
  });

  it('handles following a user', async () => {
    const targetUserId = 'user-4';
    
    // Mock suggestions
    (firestore.getDocs as any).mockImplementation((q: any) => {
      if (q && q.path === 'users') {
        return Promise.resolve({
          docs: [
            {
              id: targetUserId,
              data: () => ({
                name: 'User to Follow',
                bio: 'Follow me',
                profileImage: null,
                isFollowing: false,
              })
            }
          ],
          empty: false,
          forEach: function(cb: any) { this.docs.forEach(cb); }
        });
      }
      return Promise.resolve({
        docs: [],
        empty: true,
        forEach: function(cb: any) { this.docs.forEach(cb); }
      });
    });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Switch to suggestions view
    const suggestionsNavButton = await screen.findByRole('button', { name: /People you may know/i });
    fireEvent.click(suggestionsNavButton);
    
    const followButton = await screen.findByRole('button', { name: /^Follow$/i });
    fireEvent.click(followButton);

    await waitFor(() => {
      expect(firestore.addDoc).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          followerId: 'user-1',
          followingId: 'user-4'
        })
      );
    });
  });

  it('handles unfollowing a user', async () => {
    const targetUserId = 'user-5';
    
    // Mock following view data
    (firestore.getDocs as any).mockImplementation((q: any) => {
      return Promise.resolve({
        docs: [
          {
            id: 'follow-id-1',
            data: () => ({
              followingId: targetUserId,
              followerId: 'user-1'
            })
          }
        ],
        empty: false,
        forEach: function(cb: any) { this.docs.forEach(cb); }
      });
    });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Switch to following view
    const followingNavButton = await screen.findByRole('button', { name: /^Following$/i });
    fireEvent.click(followingNavButton);
    
    const unfollowButton = await screen.findByRole('button', { name: /Unfollow/i });
    fireEvent.click(unfollowButton);

    await waitFor(() => {
      expect(firestore.deleteDoc).toHaveBeenCalled();
    });
  });

  it('renders connections view', async () => {
    const targetUserId = 'user-6';
    
    // Mock connections data
    (firestore.getDocs as any).mockImplementation((q: any) => {
      return Promise.resolve({
        docs: [
          {
            id: 'conn-id-1',
            data: () => ({
              users: ['user-1', 'user-6'],
              status: 'accepted'
            })
          }
        ],
        empty: false,
        forEach: function(cb: any) { this.docs.forEach(cb); }
      });
    });

    render(
      <MemoryRouter>
        <MyNetwork user={mockUser as any} />
      </MemoryRouter>
    );
    
    // Switch to connections view
    const connectionsNavButton = await screen.findByRole('button', { name: /^Connections$/i });
    fireEvent.click(connectionsNavButton);
    
    // Check if the user is rendered
    expect(await screen.findByText(/Mock User user-6/i)).toBeInTheDocument();
    expect(screen.getByText(/Message/i)).toBeInTheDocument();
  });
});
