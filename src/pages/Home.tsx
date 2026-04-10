import React, { useEffect, useState, useRef, useCallback } from "react";
import { User } from "firebase/auth";
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  doc, 
  addDoc,
  serverTimestamp,
  getDocs,
  where,
  collectionGroup,
  startAfter,
  QueryDocumentSnapshot
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { userService } from "../lib/userService";
import { toast } from "react-hot-toast";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";
import ProfileSidebar from "../components/ProfileSidebar";
import NewsSidebar from "../components/NewsSidebar";
import ExploreReflect from "../components/ExploreReflect";
import HabitList from "../components/HabitList";
import UserAvatar from "../components/UserAvatar";
import { PostSkeleton } from "../components/Skeleton";
import { 
  Loader2, 
  ChevronDown, 
  Sparkles, 
  List, 
  User as UserIcon,
  ArrowRight,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { Link } from "react-router-dom";

interface Props {
  user: User;
}

export default function Home({ user }: Props) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [viewMode, setViewMode] = useState<"feed" | "explore">("feed");
  const [followedPageIds, setFollowedPageIds] = useState<string[]>([]);
  
  const observer = useRef<IntersectionObserver | null>(null);
  const lastPostElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchPosts(true);
      }
    }, { threshold: 0.5 });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, hasMore]);

  useEffect(() => {
    const fetchFollows = async () => {
      try {
        const { onSnapshot } = await import("firebase/firestore");
        const followsQuery = query(collection(db, "pageFollows"), where("userId", "==", user.uid));
        const unsubFollows = onSnapshot(followsQuery, (snapshot) => {
          const ids = snapshot.docs.map(doc => doc.data().pageId);
          setFollowedPageIds(ids);
        }, (err) => {
          console.error("Error in pageFollows snapshot:", err);
        });
        return unsubFollows;
      } catch (error) {
        console.error("Error setting up pageFollows listener:", error);
        return () => {};
      }
    };
    
    let unsub: (() => void) | undefined;
    fetchFollows()
      .then(u => { unsub = u; })
      .catch(err => console.error("Error fetching follows:", err));
    
    return () => unsub?.();
  }, [user.uid]);

  useEffect(() => {
    fetchPosts();
  }, [user.uid, followedPageIds]);

  const fetchPosts = async (isNextPage = false) => {
    if (isNextPage) {
      if (!hasMore || loadingMore) return;
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      let postsQuery = query(
        collectionGroup(db, "posts"),
        orderBy("createdAt", "desc"),
        limit(20)
      );

      if (isNextPage && lastVisible) {
        postsQuery = query(postsQuery, startAfter(lastVisible));
      }

      const snapshot = await getDocs(postsQuery);
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];
      setLastVisible(lastDoc || null);
      setHasMore(snapshot.docs.length === 20);

      const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Filter page posts: only show if followed
      // Note: In a production app, this filtering should ideally happen at the query level
      // but Firestore collectionGroup doesn't easily support complex OR filters across collections
      const filteredPosts = fetchedPosts.filter((p: any) => {
        if (p.isPagePost) {
          return followedPageIds.includes(p.pageId);
        }
        return true;
      });

      if (isNextPage) {
        setPosts(prev => {
          // Prevent duplicates
          const existingIds = new Set(prev.map(p => p.id));
          const uniqueNewPosts = filteredPosts.filter(p => !existingIds.has(p.id));
          return [...prev, ...uniqueNewPosts];
        });
      } else {
        setPosts(filteredPosts);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "posts");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    const checkInitialView = async () => {
      try {
        const userPostsQuery = query(collection(db, "posts"), where("userId", "==", user.uid), limit(1));
        const userPostsSnapshot = await getDocs(userPostsQuery);
        if (userPostsSnapshot.empty) {
          setViewMode("explore");
        }
      } catch (error) {
        console.error("Error checking initial view:", error);
      }
    };
    checkInitialView().catch(err => console.error("Initial view check error:", err));
    fetchPosts().catch(err => console.error("Initial posts fetch error:", err));

    const checkAdmin = async () => {
      const userData = await userService.getUserProfile(user.uid);
      if (userData && userData.role === "admin") {
        setIsAdmin(true);
      } else if (user.email?.toLowerCase() === "arjunkmr1997@gmail.com") {
        setIsAdmin(true);
      }
    };
    checkAdmin().catch(err => console.error("Admin check error:", err));
  }, [user.uid, user.email, followedPageIds]);

  const addDummyPosts = async () => {
    setLoading(true);
    try {
      const dummyData = [
        {
          userId: user.uid,
          content: "Just started my journey with Resetly. It's been 3 days and I already feel more mindful about my habits. Grateful for this community! #NewBeginnings #Mindfulness",
          isAnonymous: false,
          authorName: user.displayName || "User",
          authorPhoto: user.photoURL || null,
          createdAt: serverTimestamp(),
          likes: [],
          commentsCount: 0,
          category: "general"
        },
        {
          userId: user.uid,
          content: "One day at a time. Today was tough, but I stayed strong. Remember, progress isn't linear. #Sobriety #Strength",
          isAnonymous: false,
          authorName: user.displayName || "User",
          authorPhoto: user.photoURL || null,
          createdAt: serverTimestamp(),
          likes: [],
          commentsCount: 0,
          category: "milestone"
        },
        {
          userId: user.uid,
          content: "Found a great meditation app today. It really helps with the morning anxiety. Anyone else have tips for early morning routines? #MentalHealth #Routine",
          isAnonymous: true,
          authorName: "Anonymous",
          authorPhoto: null,
          createdAt: serverTimestamp(),
          likes: [],
          commentsCount: 0,
          category: "question"
        }
      ];
      
      const { writeBatch, doc, collection } = await import("firebase/firestore");
      const batch = writeBatch(db);
      dummyData.forEach(post => {
        const docRef = doc(collection(db, "posts"));
        batch.set(docRef, post);
      });
      await batch.commit();
      toast.success("Sample posts added!");
      setViewMode("feed");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Sidebar - Desktop Only */}
        <div className="hidden lg:block lg:col-span-3 space-y-6 sticky top-24 h-fit">
          <ProfileSidebar user={user} />
          
          <div className="card-resetly p-6 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400">Navigation</h4>
            <div className="space-y-2">
              <button 
                onClick={() => setViewMode("feed")}
                className={cn(
                  "w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-sm transition-all",
                  viewMode === "feed" ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "text-gray-500 hover:bg-brand-bg"
                )}
              >
                <List className="w-4 h-4" />
                <span>Community Feed</span>
              </button>
              <button 
                onClick={() => setViewMode("explore")}
                className={cn(
                  "w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-sm transition-all",
                  viewMode === "explore" ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" : "text-gray-500 hover:bg-brand-bg"
                )}
              >
                <Sparkles className="w-4 h-4" />
                <span>Explore & Reflect</span>
              </button>
            </div>
          </div>

          <HabitList user={user} />
        </div>

        {/* Main Content */}
        <div className="col-span-1 lg:col-span-6 space-y-6">
          {/* Mobile Profile Summary - Compact */}
          <div className="lg:hidden mb-6">
            <div className="card-resetly p-4 flex items-center justify-between bg-white/80 backdrop-blur-sm sticky top-20 z-10 shadow-sm border-brand-border/50">
              <div className="flex items-center space-x-3">
                <UserAvatar 
                  src={user.photoURL} 
                  name={user.displayName} 
                  uid={user.uid}
                  size="md"
                  className="rounded-xl"
                />
                <div>
                  <p className="font-bold text-brand-dark text-sm leading-tight">{user.displayName || "User"}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">My Journey</p>
                </div>
              </div>
              <Link to={`/profile/${user.uid}`} className="flex items-center space-x-1 text-brand-primary text-xs font-bold hover:underline">
                <span>View Stats</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
          <AnimatePresence mode="wait">
            {viewMode === "explore" ? (
              <motion.div
                key="explore"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <ExploreReflect user={user} onPostCreated={() => setViewMode("feed")} />
              </motion.div>
            ) : (
              <motion.div
                key="feed"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <CreatePost user={user} />
                
                <div className="flex items-center space-x-4">
                  <div className="h-[1px] bg-brand-border flex-grow" />
                  <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
                    <span>Sort by:</span>
                    <button className="text-brand-primary flex items-center hover:text-brand-primary transition-colors">
                      Recent <ChevronDown className="w-3 h-3 ml-1" />
                    </button>
                  </div>
                </div>

                <div className="space-y-8">
                  {loading ? (
                    <div className="space-y-8">
                      <PostSkeleton />
                      <PostSkeleton />
                      <PostSkeleton />
                    </div>
                  ) : posts.length > 0 ? (
                    <>
                      {posts.map((post, index) => (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index % 5 * 0.1 }}
                        >
                          <PostCard 
                            post={post} 
                            currentUser={user} 
                            isAdmin={isAdmin} 
                          />
                        </motion.div>
                      ))}
                      
                      {/* Sentinel for Infinite Scroll */}
                      <div ref={lastPostElementRef} className="h-10 flex items-center justify-center">
                        {loadingMore && (
                          <div className="flex items-center space-x-2 text-brand-primary">
                            <Loader2 className="w-5 h-5 animate-spin" />
                            <span className="text-sm font-bold">Loading more reflections...</span>
                          </div>
                        )}
                        {!hasMore && posts.length > 0 && (
                          <div className="flex flex-col items-center space-y-2 py-8">
                            <div className="w-12 h-12 bg-brand-bg rounded-full flex items-center justify-center text-brand-primary/40">
                              <Sparkles className="w-6 h-6" />
                            </div>
                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">You've reached the end of the journey</p>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="card-resetly p-20 text-center space-y-8">
                      <div className="w-24 h-24 bg-brand-bg rounded-2xl flex items-center justify-center mx-auto text-brand-primary">
                        <MessageSquare className="w-12 h-12" />
                      </div>
                      <div className="space-y-3">
                        <h3 className="text-3xl font-bold text-brand-dark">Your journey starts here.</h3>
                        <p className="text-gray-500 font-medium max-w-sm mx-auto leading-relaxed">Share your first thought or reflection with the community. We're here to listen, without judgment.</p>
                      </div>
                      <button 
                        onClick={() => setViewMode("explore")}
                        className="btn-primary"
                      >
                        Explore & Reflect
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Sidebar */}
        <div className="hidden lg:block lg:col-span-3 sticky top-24 h-fit">
          <NewsSidebar onSeed={addDummyPosts} />
        </div>
      </div>
    </div>
  );
}
