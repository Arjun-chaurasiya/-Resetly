import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Firebase
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(),
  getApps: vi.fn(() => []),
  getApp: vi.fn(),
}));

vi.mock('firebase/auth', () => {
  const mockAuth = {
    currentUser: {
      uid: 'test-uid',
      displayName: 'Test User',
      email: 'test@example.com',
      emailVerified: true,
      isAnonymous: false,
      providerData: [],
    },
    onAuthStateChanged: vi.fn((cb) => {
      cb({ uid: 'test-uid' });
      return () => {};
    }),
    signOut: vi.fn(),
    signInWithPopup: vi.fn(),
  };
  return {
    getAuth: vi.fn(() => mockAuth),
    signInWithPopup: vi.fn(),
    signOut: vi.fn(),
    onAuthStateChanged: vi.fn(),
    GoogleAuthProvider: vi.fn(),
    browserLocalPersistence: {},
    initializeAuth: vi.fn(() => mockAuth),
  };
});

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  initializeFirestore: vi.fn(),
  collection: vi.fn((db, path) => ({ path })),
  query: vi.fn((q) => q),
  onSnapshot: vi.fn(() => () => {}),
  addDoc: vi.fn(() => Promise.resolve({ id: 'mock-id' })),
  serverTimestamp: vi.fn(),
  orderBy: vi.fn(),
  where: vi.fn(),
  doc: vi.fn((db, path, id) => ({ path: id ? `${path}/${id}` : path, id })),
  setDoc: vi.fn(() => Promise.resolve()),
  deleteDoc: vi.fn(() => Promise.resolve()),
  getDocs: vi.fn(),
  getDoc: vi.fn(() => Promise.resolve({ exists: () => true, data: () => ({}) })),
  updateDoc: vi.fn(() => Promise.resolve()),
  getCountFromServer: vi.fn(() => Promise.resolve({ data: () => ({ count: 0 }) })),
  writeBatch: vi.fn(),
  limit: vi.fn(),
}));

vi.mock('firebase/storage', () => ({
  getStorage: vi.fn(),
  ref: vi.fn(),
  uploadBytes: vi.fn(),
  getDownloadURL: vi.fn(),
}));

// Mock Google GenAI
vi.mock('@google/genai', () => {
  const mockGenerateContent = vi.fn().mockResolvedValue({ text: '{"violation": false}' });
  
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
  }
  
  return {
    GoogleGenAI: MockGoogleGenAI,
    Type: {
      STRING: 'STRING',
      OBJECT: 'OBJECT',
      ARRAY: 'ARRAY',
    },
  };
});

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock userService
vi.mock('../lib/userService', () => ({
  userService: {
    getUserProfile: vi.fn((id) => Promise.resolve({
      id,
      name: 'Mock User ' + id,
      bio: 'Mock Bio',
      profileImage: null
    })),
    getUserProfiles: vi.fn((ids) => Promise.resolve(ids.map(id => ({
      id,
      name: 'Mock User ' + id,
      bio: 'Mock Bio',
      profileImage: null
    })))),
    clearCache: vi.fn(),
  }
}));

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}

Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

Object.defineProperty(global, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

// Mock navigator.clipboard
Object.defineProperty(navigator, 'clipboard', {
  value: {
    writeText: vi.fn(() => Promise.resolve()),
  },
  writable: true,
});
