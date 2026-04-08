import { 
  collection, 
  addDoc, 
  serverTimestamp, 
  getDocs, 
  query, 
  limit,
  setDoc,
  doc
} from "firebase/firestore";
import { db } from "./firebase";

export const seedDummyData = async () => {
  try {
    // Check if we already have users to avoid duplicate seeding
    const usersSnap = await getDocs(query(collection(db, "users"), limit(1)));
    if (!usersSnap.empty) {
      console.log("Database already has data. Skipping seed.");
      return { success: false, message: "Database already has data." };
    }

    console.log("Seeding dummy data...");

    // 1. Create Dummy Users
    const dummyUsers = [
      {
        uid: "dummy_user_1",
        name: "Sarah Johnson",
        email: "sarah@example.com",
        bio: "Recovery advocate and yoga enthusiast. Here to support and be supported.",
        profileImage: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        role: "user",
        createdAt: serverTimestamp(),
        isAnonymousDefault: false
      },
      {
        uid: "dummy_user_2",
        name: "Michael Chen",
        email: "michael@example.com",
        bio: "Day 450. One day at a time. Tech lead and marathon runner.",
        profileImage: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        role: "user",
        createdAt: serverTimestamp(),
        isAnonymousDefault: false
      },
      {
        uid: "dummy_user_3",
        name: "Emma Wilson",
        email: "emma@example.com",
        bio: "Artist, dreamer, and survivor. Let's build a better habit together.",
        profileImage: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop",
        role: "user",
        createdAt: serverTimestamp(),
        isAnonymousDefault: true
      }
    ];

    for (const u of dummyUsers) {
      await setDoc(doc(db, "users", u.uid), u);
      // Also create progress for them
      await setDoc(doc(db, "progress", u.uid), {
        userId: u.uid,
        soberDays: Math.floor(Math.random() * 500),
        lastUpdated: serverTimestamp(),
        startDate: serverTimestamp()
      });
    }

    // 2. Create Dummy Posts
    const dummyPosts = [
      {
        userId: "dummy_user_1",
        authorName: "Sarah Johnson",
        authorPhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
        content: "Just finished my 30-day challenge! Feeling more clear-headed than ever. To anyone starting today: you've got this! 🌟",
        isAnonymous: false,
        tags: ["milestone", "motivation"],
        createdAt: serverTimestamp(),
        media: []
      },
      {
        userId: "dummy_user_2",
        authorName: "Michael Chen",
        authorPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop",
        content: "Had a tough day at work, but instead of my old habits, I went for a 5k run. The urge passed. Grateful for this community.",
        isAnonymous: false,
        tags: ["resilience", "fitness"],
        createdAt: serverTimestamp(),
        media: []
      },
      {
        userId: "dummy_user_3",
        authorName: "Anonymous Member",
        authorPhoto: null,
        content: "Day 1 again. It's hard not to feel discouraged, but I'm showing up. That's a win, right?",
        isAnonymous: true,
        tags: ["day1", "honesty"],
        createdAt: serverTimestamp(),
        media: []
      }
    ];

    for (const p of dummyPosts) {
      await addDoc(collection(db, "posts"), p);
    }

    // 3. Create Dummy Pages
    const dummyPages = [
      {
        name: "Mindful Mornings",
        description: "A space to share morning routines that keep us grounded and sober.",
        ownerId: "dummy_user_1",
        createdAt: serverTimestamp(),
        followerCount: 125
      },
      {
        name: "The Habit Lab",
        description: "Discussing the science of habit formation and breaking the cycle.",
        ownerId: "dummy_user_2",
        createdAt: serverTimestamp(),
        followerCount: 89
      }
    ];

    for (const pg of dummyPages) {
      await addDoc(collection(db, "pages"), pg);
    }

    // 4. Create Dummy Events
    const dummyEvents = [
      {
        title: "Weekly Support Circle",
        description: "A safe, non-judgmental space to share our weekly wins and struggles.",
        date: new Date(Date.now() + 86400000 * 3), // 3 days from now
        location: "Zoom Meeting",
        type: "online",
        organizerId: "dummy_user_1",
        organizerName: "Sarah Johnson",
        attendees: ["dummy_user_1", "dummy_user_2"],
        createdAt: serverTimestamp()
      },
      {
        title: "Community Walk & Talk",
        description: "Getting some fresh air and connecting with local members.",
        date: new Date(Date.now() + 86400000 * 7), // 7 days from now
        location: "Central Park, NY",
        type: "in-person",
        organizerId: "dummy_user_2",
        organizerName: "Michael Chen",
        attendees: ["dummy_user_2", "dummy_user_3"],
        createdAt: serverTimestamp()
      }
    ];

    for (const ev of dummyEvents) {
      await addDoc(collection(db, "events"), ev);
    }

    console.log("Seeding complete!");
    return { success: true, message: "Dummy data seeded successfully!" };
  } catch (error) {
    console.error("Error seeding data:", error);
    return { success: false, message: "Error seeding data: " + (error instanceof Error ? error.message : String(error)) };
  }
};
