import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { User } from "firebase/auth";
import { 
  doc, 
  onSnapshot, 
  updateDoc, 
  query, 
  collection, 
  where, 
  orderBy, 
  getDocs,
  addDoc, 
  serverTimestamp, 
  deleteDoc,
  limit,
  startAfter,
  QueryDocumentSnapshot
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { userService } from "../lib/userService";
import PostCard from "../components/PostCard";
import UserAvatar from "../components/UserAvatar";
import { toast } from "react-hot-toast";
import Modal, { ConfirmModal } from "../components/Modal";
import { ProfileSkeleton } from "../components/Skeleton";
import { 
  User as UserIcon, 
  Edit2, 
  Check, 
  X, 
  Loader2, 
  Calendar, 
  Shield, 
  UserPlus, 
  MessageSquare, 
  UserCheck,
  UserMinus,
  Camera,
  Image as ImageIcon,
  Sparkles
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion } from "motion/react";

interface Props {
  currentUser: User;
}

export default function Profile({ currentUser }: Props) {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string | null>(null);
  const [connectionId, setConnectionId] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followId, setFollowId] = useState<string | null>(null);
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [updatingImage, setUpdatingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const fetchPosts = async (isNextPage = false) => {
    if (!userId) return;
    if (isNextPage) {
      if (!hasMore || loadingMore) return;
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      let postsQuery = query(
        collection(db, "posts"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc"),
        limit(10)
      );

      if (isNextPage && lastVisible) {
        postsQuery = query(postsQuery, startAfter(lastVisible));
      }

      const snapshot = await getDocs(postsQuery);
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];
      setLastVisible(lastDoc || null);
      setHasMore(snapshot.docs.length === 10);

      const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      if (isNextPage) {
        setPosts(prev => {
          const existingIds = new Set(prev.map(p => p.id));
          const uniqueNewPosts = fetchedPosts.filter(p => !existingIds.has(p.id));
          return [...prev, ...uniqueNewPosts];
        });
      } else {
        setPosts(fetchedPosts);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "posts");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!userId) return;

    const unsubProfile = onSnapshot(doc(db, "users", userId), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setProfile(data);
        setEditName(data.name || "");
        setEditBio(data.bio || "");
      } else {
        navigate("/");
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${userId}`));

    fetchPosts().catch(err => console.error("Error in fetchPosts:", err));

    // Check connection status
    const connectionQuery = query(
      collection(db, "connections"),
      where("users", "array-contains", currentUser.uid)
    );

    const unsubConnection = onSnapshot(connectionQuery, (snapshot) => {
      const conn = snapshot.docs.find(doc => doc.data().users.includes(userId));
      if (conn) {
        setConnectionStatus(conn.data().status);
        setConnectionId(conn.id);
      } else {
        setConnectionStatus(null);
        setConnectionId(null);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, "connections"));

    // Check follow status
    const followQuery = query(
      collection(db, "follows"),
      where("followerId", "==", currentUser.uid),
      where("followingId", "==", userId)
    );

    const unsubFollow = onSnapshot(followQuery, (snapshot) => {
      if (!snapshot.empty) {
        setIsFollowing(true);
        setFollowId(snapshot.docs[0].id);
      } else {
        setIsFollowing(false);
        setFollowId(null);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, "follows"));

    // Fetch counts - Use getDocs instead of onSnapshot for performance
    const fetchCounts = async () => {
      try {
        const followersQuery = query(collection(db, "follows"), where("followingId", "==", userId));
        const followingQuery = query(collection(db, "follows"), where("followerId", "==", userId));
        
        const [followersSnap, followingSnap] = await Promise.all([
          getDocs(followersQuery),
          getDocs(followingQuery)
        ]);
        
        setFollowerCount(followersSnap.size);
        setFollowingCount(followingSnap.size);
      } catch (error) {
        console.error("Error fetching counts:", error);
      }
    };
    fetchCounts().catch(err => console.error("Error in fetchCounts:", err));

    const checkAdmin = async () => {
      const userData = await userService.getUserProfile(currentUser.uid);
      if (userData && userData.role === "admin") {
        setIsAdmin(true);
      } else if (currentUser.email?.toLowerCase() === "arjunkmr1997@gmail.com") {
        setIsAdmin(true);
      }
    };
    checkAdmin().catch(err => console.error("Error in checkAdmin:", err));

    return () => {
      unsubProfile();
      unsubConnection();
      unsubFollow();
    };
  }, [userId, navigate, currentUser.uid, currentUser.email]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;

    try {
      setUpdatingImage(true);
      // In a real app, we would upload to Firebase Storage
      // For this demo, we'll use a placeholder or base64 if small
      // But to avoid document size limits, let's use a high-quality placeholder with a seed
      const mockUrl = `https://picsum.photos/seed/${userId}-${Date.now()}/400/400`;
      
      await updateDoc(doc(db, "users", userId), {
        profileImage: mockUrl
      });
      
      // Also update any posts by this user to reflect the new photo
      // Note: In a large app, this would be a background task or handled by denormalization logic
      const postsQuery = query(collection(db, "posts"), where("userId", "==", userId));
      const postsSnapshot = await getDocs(postsQuery);
      const updatePromises = postsSnapshot.docs.map(postDoc => 
        updateDoc(doc(db, "posts", postDoc.id), { authorPhoto: mockUrl })
      );
      await Promise.all(updatePromises);

      toast.success("Profile image updated! (Using a placeholder for this demo)");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    } finally {
      setUpdatingImage(false);
    }
  };
  const handleUpdateProfile = async () => {
    if (!userId) return;
    try {
      await updateDoc(doc(db, "users", userId), {
        name: editName,
        bio: editBio
      });
      setIsEditing(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const handleConnect = async () => {
    if (!userId) return;
    try {
      // Prevent duplicate requests - More efficient query
      const sortedUsers = [currentUser.uid, userId].sort();
      const q = query(
        collection(db, "connections"),
        where("users", "==", sortedUsers)
      );
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        toast.error("Connection already exists or is pending.");
        return;
      }

      const docRef = await addDoc(collection(db, "connections"), {
        users: sortedUsers,
        status: "pending",
        initiatedBy: currentUser.uid,
        createdAt: serverTimestamp()
      });

      toast.success("Connection request sent!");
      // Create notification for target user
      await addDoc(collection(db, "notifications"), {
        userId: userId,
        senderId: currentUser.uid,
        senderName: currentUser.displayName || "Someone",
        senderPhoto: currentUser.photoURL || null,
        type: "connection",
        content: "wants to connect with you",
        read: false,
        createdAt: serverTimestamp(),
        connectionId: docRef.id
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "connections");
    }
  };

  const handleFollow = async () => {
    if (!userId) return;
    try {
      if (isFollowing && followId) {
        await deleteDoc(doc(db, "follows", followId));
      } else {
        await addDoc(collection(db, "follows"), {
          followerId: currentUser.uid,
          followingId: userId,
          createdAt: serverTimestamp()
        });

        // Create notification for target user
        await addDoc(collection(db, "notifications"), {
          userId: userId,
          senderId: currentUser.uid,
          senderName: currentUser.displayName || "Someone",
          senderPhoto: currentUser.photoURL || null,
          type: "connection", // Using connection type for follow as well, or could add 'follow' type
          content: "started following you",
          read: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, isFollowing ? OperationType.DELETE : OperationType.CREATE, "follows");
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-8">
        <ProfileSkeleton />
      </div>
    );
  }

  const isOwnProfile = currentUser.uid === userId;

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      <div className="bg-white rounded-2xl shadow-sm border border-brand-border overflow-hidden">
        <div className="h-48 gradient-brand relative">
          <div className="absolute inset-0 bg-black/10"></div>
        </div>
        <div className="px-8 pb-8 relative">
          <div className="absolute -top-24 left-8">
            <div className="relative group">
              <UserAvatar 
                src={profile?.profileImage} 
                name={profile?.name} 
                uid={userId}
                size="xl"
                className="w-40 h-40 rounded-3xl shadow-xl border-4 border-white"
              />
              {updatingImage && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-3xl">
                  <Loader2 className="w-8 h-8 animate-spin text-white" />
                </div>
              )}
              {isOwnProfile && (
                <>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 p-2 bg-brand-primary text-white rounded-xl shadow-lg hover:scale-110 transition-transform"
                    title="Change profile photo"
                  >
                    <Camera className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="pt-20 flex items-start justify-between">
            <div className="flex-grow">
              <div className="flex items-center space-x-3">
                <h1 className="text-3xl font-bold text-brand-dark">{profile?.name || "Anonymous User"}</h1>
                {profile?.role === "admin" && (
                  <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-[10px] font-bold uppercase rounded tracking-widest flex items-center space-x-1">
                    <Shield className="w-3 h-3" />
                    <span>Admin</span>
                  </span>
                )}
              </div>
              <p className="text-gray-600 mt-2 max-w-xl text-lg leading-relaxed">{profile?.bio || "No bio yet."}</p>
              <div className="flex items-center space-x-8 mt-6 text-sm">
                <div className="flex flex-col">
                  <span className="font-bold text-brand-dark text-xl">{followerCount}</span>
                  <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Followers</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-brand-dark text-xl">{followingCount}</span>
                  <span className="text-gray-400 font-bold uppercase tracking-widest text-[10px]">Following</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-400 font-bold uppercase tracking-widest text-[10px] self-end pb-1">
                  <Calendar className="w-4 h-4 text-brand-primary" />
                  <span>Joined {profile?.createdAt?.toDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                </div>
              </div>

              {!isOwnProfile && (
                <div className="flex items-center space-x-3 mt-8">
                  {connectionStatus === "accepted" ? (
                    <button 
                      onClick={() => navigate(`/messaging/${userId}`)}
                      className="flex items-center space-x-2 px-6 py-2.5 bg-brand-primary text-white rounded-xl text-sm font-bold hover:bg-brand-primary/90 transition-all shadow-lg shadow-brand-primary/20"
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>Message</span>
                    </button>
                  ) : connectionStatus === "pending" ? (
                    <button className="flex items-center space-x-2 px-6 py-2.5 bg-brand-bg text-gray-500 rounded-xl text-sm font-bold cursor-default border border-brand-border">
                      <Check className="w-4 h-4" />
                      <span>Request Pending</span>
                    </button>
                  ) : (
                    <button 
                      onClick={handleConnect}
                      className="flex items-center space-x-2 px-6 py-2.5 bg-brand-primary text-white rounded-xl text-sm font-bold hover:bg-brand-primary/90 transition-all shadow-lg shadow-brand-primary/20"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Connect</span>
                    </button>
                  )}

                  <button 
                    onClick={handleFollow}
                    className={cn(
                      "flex items-center space-x-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all border",
                      isFollowing 
                        ? "bg-brand-bg text-gray-600 border-brand-border hover:bg-gray-100" 
                        : "bg-white border-brand-primary text-brand-primary hover:bg-brand-primary/5"
                    )}
                  >
                    {isFollowing ? <UserMinus className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                    <span>{isFollowing ? "Unfollow" : "Follow"}</span>
                  </button>
                </div>
              )}
            </div>

            {isOwnProfile && (
              <button 
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-2 px-6 py-2.5 bg-white border border-brand-border text-gray-600 rounded-xl text-sm font-bold hover:bg-brand-bg transition-all group"
              >
                <Edit2 className="w-4 h-4 group-hover:text-brand-primary transition-colors" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit Profile"
      >
        <form onSubmit={(e) => { e.preventDefault(); handleUpdateProfile(); }} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Display Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 bg-brand-bg border border-brand-border rounded-2xl outline-none focus:border-brand-primary transition-all font-bold text-brand-dark"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">Bio</label>
            <textarea
              className="w-full px-4 py-3 bg-brand-bg border border-brand-border rounded-2xl outline-none focus:border-brand-primary transition-all resize-none h-32 font-medium text-gray-600"
              placeholder="Tell us about yourself..."
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
            />
          </div>
          <div className="flex space-x-3 pt-4">
            <button 
              type="submit"
              className="flex-grow btn-primary py-3 flex items-center justify-center space-x-2"
            >
              <Check className="w-5 h-5" />
              <span>Save Changes</span>
            </button>
            <button 
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-6 py-3 bg-white border border-brand-border text-gray-600 rounded-2xl font-bold hover:bg-brand-bg transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-brand-dark">Recent Activity</h2>
          <div className="h-px flex-grow mx-6 bg-brand-border"></div>
        </div>
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index % 5 * 0.1 }}
              >
                <PostCard 
                  post={post} 
                  currentUser={currentUser} 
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
                  <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">End of activity</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-brand-border shadow-sm">
            <UserIcon className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">No posts shared yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
