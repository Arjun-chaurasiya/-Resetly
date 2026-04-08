import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

export interface UserProfile {
  id: string;
  name: string;
  profileImage?: string;
  bio?: string;
  role?: string;
  createdAt?: any;
}

class UserService {
  private cache: Map<string, UserProfile> = new Map();
  private pendingRequests: Map<string, Promise<UserProfile | null>> = new Map();

  async getUserProfile(userId: string): Promise<UserProfile | null> {
    // Check cache first
    if (this.cache.has(userId)) {
      return this.cache.get(userId)!;
    }

    // Check if there's already a pending request for this user
    if (this.pendingRequests.has(userId)) {
      return this.pendingRequests.get(userId)!;
    }

    // Fetch from Firestore
    const request = (async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", userId));
        if (userDoc.exists()) {
          const profile = { id: userDoc.id, ...userDoc.data() } as UserProfile;
          this.cache.set(userId, profile);
          return profile;
        }
        return null;
      } catch (error) {
        console.error(`Error fetching user profile for ${userId}:`, error);
        return null;
      } finally {
        this.pendingRequests.delete(userId);
      }
    })();

    this.pendingRequests.set(userId, request);
    return request;
  }

  async getUserProfiles(userIds: string[]): Promise<UserProfile[]> {
    const profiles = await Promise.all(userIds.map(id => this.getUserProfile(id)));
    return profiles.filter((p): p is UserProfile => p !== null);
  }

  clearCache() {
    this.cache.clear();
  }
}

export const userService = new UserService();
