import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { User } from "firebase/auth";
import { 
  doc, 
  onSnapshot, 
  collection, 
  query, 
  where, 
  orderBy,
  addDoc,
  serverTimestamp,
  deleteDoc,
  updateDoc,
  getDocs,
  limit,
  increment,
  startAfter,
  QueryDocumentSnapshot
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../lib/firebase";
import { userService } from "../lib/userService";
import { 
  Globe, 
  Users, 
  Calendar, 
  Info, 
  MessageSquare, 
  Share2, 
  MoreHorizontal,
  ChevronLeft,
  Loader2,
  Trash2,
  Edit2,
  X,
  Check,
  Plus,
  Image as ImageIcon,
  Send,
  Clock,
  Heart,
  MessageCircle,
  Sparkles
} from "lucide-react";
import { cn } from "../lib/utils";
import { toast } from "react-hot-toast";
import { motion, AnimatePresence } from "motion/react";
import UserAvatar from "../components/UserAvatar";
import PostCard from "../components/PostCard";

interface Page {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  createdAt: any;
  followerCount?: number;
  coverImage?: string;
  profileImage?: string;
  category: string;
}

const CATEGORIES = ["Support Group", "Discussion Forum", "Event Hub", "General Support", "Educational"];

interface PagePost {
  id: string;
  pageId: string;
  content: string;
  authorId: string;
  createdAt: any;
  media?: { url: string; type: string }[];
}

interface Props {
  user: User;
}

type TabType = "Home" | "About" | "Posts" | "Followers";

export default function PageDetail({ user }: Props) {
  const { pageId } = useParams<{ pageId: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editData, setEditData] = useState({ name: "", description: "", category: "" });
  const [isDeleting, setIsDeleting] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTab, setActiveTab] = useState<TabType>("Home");
  const [posts, setPosts] = useState<PagePost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot | null>(null);
  const [newPostContent, setNewPostContent] = useState("");
  const [creatingPost, setCreatingPost] = useState(false);
  
  const [followers, setFollowers] = useState<any[]>([]);
  const [loadingFollowers, setLoadingFollowers] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const observer = useRef<IntersectionObserver | null>(null);
  const lastPostElementRef = useCallback((node: HTMLDivElement | null) => {
    if (loadingPosts || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchPosts(true);
      }
    }, { threshold: 0.5 });
    
    if (node) observer.current.observe(node);
  }, [loadingPosts, loadingMore, hasMore]);

  const fetchPosts = async (isNextPage = false) => {
    if (!pageId) return;
    if (isNextPage) {
      if (!hasMore || loadingMore) return;
      setLoadingMore(true);
    } else {
      setLoadingPosts(true);
    }

    try {
      let postsQuery = query(
        collection(db, "pages", pageId, "posts"),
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

      const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PagePost));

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
      console.error("Error fetching page posts:", error);
    } finally {
      setLoadingPosts(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!pageId) return;

    const unsub = onSnapshot(doc(db, "pages", pageId), (docSnap) => {
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Page;
        setPage(data);
        setEditData({ name: data.name, description: data.description, category: data.category || CATEGORIES[0] });
      } else {
        toast.error("Page not found");
        navigate("/pages");
      }
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.GET, `pages/${pageId}`));

    // Check if following
    const followQuery = query(
      collection(db, "pageFollows"),
      where("userId", "==", user.uid),
      where("pageId", "==", pageId)
    );
    const unsubFollow = onSnapshot(followQuery, (snapshot) => {
      setIsFollowing(!snapshot.empty);
    });

    fetchPosts();

    return () => {
      unsub();
      unsubFollow();
    };
  }, [pageId, user.uid, navigate]);

  // Fetch followers when tab changes
  useEffect(() => {
    if (activeTab === "Followers" && pageId) {
      const fetchFollowers = async () => {
        setLoadingFollowers(true);
        try {
          const q = query(
            collection(db, "pageFollows"),
            where("pageId", "==", pageId),
            limit(50)
          );
          const snapshot = await getDocs(q);
          const followerIds = snapshot.docs.map(doc => doc.data().userId);
          const userProfiles = await Promise.all(
            followerIds.map(id => userService.getUserProfile(id))
          );
          setFollowers(userProfiles.filter(u => u !== null));
        } catch (error) {
          console.error("Error fetching followers:", error);
        } finally {
          setLoadingFollowers(false);
        }
      };
      fetchFollowers();
    }
  }, [activeTab, pageId]);

  const handleFollow = async () => {
    if (!pageId || processing) return;
    setProcessing(true);
    try {
      if (isFollowing) {
        const q = query(
          collection(db, "pageFollows"),
          where("userId", "==", user.uid),
          where("pageId", "==", pageId)
        );
        const snapshot = await getDocs(q);
        for (const d of snapshot.docs) {
          await deleteDoc(doc(db, "pageFollows", d.id));
        }
        
        // Update follower count
        await updateDoc(doc(db, "pages", pageId), {
          followerCount: increment(-1)
        });
        
        toast.success("Unfollowed page");
      } else {
        await addDoc(collection(db, "pageFollows"), {
          userId: user.uid,
          pageId,
          createdAt: serverTimestamp()
        });
        
        // Update follower count
        await updateDoc(doc(db, "pages", pageId), {
          followerCount: increment(1)
        });
        
        toast.success("Following page");
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "pageFollows");
    } finally {
      setProcessing(false);
    }
  };

  const handleUpdatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageId || !editData.name.trim() || !editData.description.trim() || !editData.category) return;
    
    setProcessing(true);
    try {
      await updateDoc(doc(db, "pages", pageId), {
        name: editData.name,
        description: editData.description,
        category: editData.category
      });
      toast.success("Page updated successfully!");
      setIsEditModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `pages/${pageId}`);
    } finally {
      setProcessing(false);
    }
  };

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pageId) return;

    if (!file.type.startsWith('image/')) {
      toast.error("Please select an image file");
      return;
    }

    setUploadingCover(true);
    try {
      const storageRef = ref(storage, `pages/${pageId}/cover-${Date.now()}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      await updateDoc(doc(db, "pages", pageId), {
        coverImage: url
      });
      
      toast.success("Cover image updated!");
    } catch (error) {
      console.error("Error uploading cover image:", error);
      toast.error("Failed to upload cover image");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleDeletePage = async () => {
    if (!pageId || !window.confirm("Are you sure you want to delete this page? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, "pages", pageId));
      toast.success("Page deleted successfully");
      navigate("/pages");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `pages/${pageId}`);
      setIsDeleting(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageId || !page || !newPostContent.trim() || creatingPost) return;

    setCreatingPost(true);
    try {
      await addDoc(collection(db, "pages", pageId, "posts"), {
        pageId,
        content: newPostContent,
        authorId: user.uid,
        authorName: page.name,
        authorPhoto: page.profileImage || null,
        isPagePost: true,
        supportCount: 0,
        createdAt: serverTimestamp(),
      });
      setNewPostContent("");
      toast.success("Post published!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `pages/${pageId}/posts`);
    } finally {
      setCreatingPost(false);
    }
  };

  const handleSupportPost = async (postId: string, currentCount: number = 0) => {
    if (!pageId) return;
    try {
      await updateDoc(doc(db, "pages", pageId, "posts", postId), {
        supportCount: currentCount + 1
      });
      toast.success("Supported!");
    } catch (error) {
      console.error("Error supporting post:", error);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!pageId || !window.confirm("Delete this post?")) return;
    try {
      await deleteDoc(doc(db, "pages", pageId, "posts", postId));
      toast.success("Post deleted");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `pages/${pageId}/posts/${postId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-brand-primary" />
      </div>
    );
  }

  if (!page) return null;

  const isOwner = page.ownerId === user.uid;

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <button 
        onClick={() => navigate("/pages")}
        className="flex items-center space-x-2 text-gray-500 hover:text-brand-primary transition-colors mb-6 font-bold text-sm"
      >
        <ChevronLeft className="w-4 h-4" />
        <span>Back to Pages</span>
      </button>

      <div className="bg-white rounded-2xl shadow-sm border border-brand-border overflow-hidden">
        {/* Header/Cover */}
        <div className="h-64 bg-brand-bg relative group overflow-hidden">
          {page.coverImage ? (
            <img 
              src={page.coverImage} 
              alt={page.name} 
              className="w-full h-full object-cover" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-brand-primary/20 to-brand-secondary/20" />
          )}
          
          <div className="absolute -bottom-16 left-8 z-10">
            <div className="w-40 h-40 bg-white rounded-full p-1.5 shadow-xl border border-brand-border flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-brand-bg rounded-full flex items-center justify-center text-brand-primary">
                <Globe className="w-20 h-20" />
              </div>
            </div>
          </div>
          
          {isOwner && (
            <div className="absolute top-4 right-4 flex space-x-2">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleCoverImageUpload} 
                className="hidden" 
                accept="image/*"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingCover}
                className="p-2.5 bg-white/90 backdrop-blur-sm hover:bg-white rounded-xl shadow-lg transition-all text-gray-600 hover:text-brand-primary flex items-center space-x-2 text-sm font-bold"
              >
                {uploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                <span>{page.coverImage ? "Change Cover" : "Add Cover"}</span>
              </button>
              <button 
                onClick={() => setIsEditModalOpen(true)}
                className="p-2.5 bg-white/90 backdrop-blur-sm hover:bg-white rounded-xl shadow-lg transition-all text-gray-600 hover:text-brand-primary flex items-center space-x-2 text-sm font-bold"
              >
                <Edit2 className="w-4 h-4" />
                <span>Edit Page</span>
              </button>
              <button 
                onClick={handleDeletePage}
                disabled={isDeleting}
                className="p-2.5 bg-white/90 backdrop-blur-sm hover:bg-white rounded-xl shadow-lg transition-all text-gray-600 hover:text-red-500"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              </button>
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="pt-20 px-8 pb-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-4xl font-black text-brand-dark tracking-tight">{page.name}</h1>
              <div className="flex items-center space-x-4 text-sm text-gray-500 font-bold">
                <div className="flex items-center space-x-1.5">
                  <Users className="w-4 h-4 text-brand-primary" />
                  <span>{page.followerCount || 0} followers</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <Globe className="w-4 h-4 text-brand-primary" />
                  <span>Public Page</span>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {!isOwner && (
                <button 
                  onClick={handleFollow}
                  disabled={processing}
                  className={cn(
                    "px-10 py-3 rounded-xl font-bold transition-all flex items-center space-x-2 shadow-lg",
                    isFollowing 
                      ? "bg-gray-100 text-gray-600 hover:bg-gray-200 shadow-none" 
                      : "bg-brand-primary text-white hover:bg-brand-primary/90 shadow-brand-primary/20"
                  )}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isFollowing ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Following</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Follow</span>
                    </>
                  )}
                </button>
              )}
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Link copied to clipboard!");
                }}
                className="p-3 border border-brand-border rounded-xl hover:bg-brand-bg transition-colors text-gray-400 group"
                title="Share Page"
              >
                <Share2 className="w-5 h-5 group-hover:text-brand-primary" />
              </button>
              <button 
                onClick={() => toast.success("More options coming soon!")}
                className="p-3 border border-brand-border rounded-xl hover:bg-brand-bg transition-colors text-gray-400"
              >
                <MoreHorizontal className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-t border-brand-border px-8">
          <div className="flex space-x-10">
            {(["Home", "About", "Posts", "Followers"] as TabType[]).map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "py-5 text-sm font-bold border-b-4 transition-colors relative",
                  activeTab === tab 
                    ? "border-brand-primary text-brand-primary" 
                    : "border-transparent text-gray-400 hover:text-gray-600"
                )}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div 
                    layoutId="tab-underline"
                    className="absolute bottom-0 left-0 right-0 h-1 bg-brand-primary rounded-t-full"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-6">
        {/* Left Column: Info/About */}
        <div className="md:col-span-4 space-y-6">
          <div className="card-resetly p-6">
            <h2 className="font-bold text-brand-dark text-lg mb-4">Intro</h2>
            <div className="space-y-5">
              <p className="text-gray-600 text-sm leading-relaxed font-medium">
                {page.description}
              </p>
              <div className="space-y-3 pt-2">
                <div className="flex items-center space-x-3 text-gray-500">
                  <Info className="w-4 h-4" />
                  <span className="text-xs font-bold">Page · {page.category}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span className="text-xs font-bold">Joined {page.createdAt?.toDate().toLocaleDateString() || "Recently"}</span>
                </div>
                <div className="flex items-center space-x-3 text-gray-500">
                  <Globe className="w-4 h-4" />
                  <span className="text-xs font-bold">Public Page</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card-resetly p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold text-brand-dark text-lg">Followers</h2>
              <button onClick={() => setActiveTab("Followers")} className="text-xs font-bold text-brand-primary hover:underline">See all</button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {loadingFollowers ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="aspect-square bg-brand-bg rounded-lg animate-pulse" />
                ))
              ) : followers.length > 0 ? (
                followers.slice(0, 6).map((f) => (
                  <Link key={f.id} to={`/profile/${f.id}`} className="group">
                    <UserAvatar src={f.profileImage} name={f.name} uid={f.id} size="lg" className="rounded-lg group-hover:scale-105 transition-transform" />
                    <p className="text-[10px] font-bold text-gray-500 mt-1 truncate text-center">{f.name.split(' ')[0]}</p>
                  </Link>
                ))
              ) : (
                <p className="col-span-3 text-center py-4 text-xs text-gray-400 font-bold">No followers yet</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Main Content */}
        <div className="md:col-span-8 space-y-6">
          {activeTab === "Home" || activeTab === "Posts" ? (
            <>
              {/* Create Post */}
              {isOwner && (
                <div className="card-resetly p-5">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className="w-10 h-10 bg-brand-bg rounded-full flex items-center justify-center text-brand-primary">
                      <Globe className="w-6 h-6" />
                    </div>
                    <button 
                      onClick={() => textareaRef.current?.focus()}
                      className="flex-grow bg-brand-bg hover:bg-gray-100 transition-all text-left px-4 py-3 rounded-full text-gray-500 text-sm font-bold border border-brand-border/50 hover:border-brand-primary/30"
                    >
                      What's on your mind?
                    </button>
                  </div>
                  <form onSubmit={handleCreatePost} className="space-y-4">
                    <textarea 
                      ref={textareaRef}
                      required
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder={`Post as ${page.name}...`}
                      className="w-full bg-brand-bg border border-brand-border rounded-2xl p-4 text-sm outline-none focus:border-brand-primary transition-colors resize-none h-24"
                    />
                    <div className="flex items-center justify-between pt-2 border-t border-brand-border">
                      <div className="flex items-center space-x-2">
                        <button 
                          type="button" 
                          onClick={() => toast.success("Photo/Video upload coming soon!")}
                          className="p-2 hover:bg-brand-bg rounded-lg text-gray-500 transition-colors flex items-center space-x-2 text-xs font-bold"
                        >
                          <ImageIcon className="w-4 h-4 text-green-500" />
                          <span>Photo/Video</span>
                        </button>
                      </div>
                      <button 
                        type="submit"
                        disabled={creatingPost || !newPostContent.trim()}
                        className="px-6 py-2 bg-brand-primary text-white font-bold rounded-xl text-sm hover:bg-brand-primary/90 transition-all disabled:opacity-50 flex items-center space-x-2"
                      >
                        {creatingPost ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>Post</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Posts List */}
              <div className="space-y-6">
                {loadingPosts ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="card-resetly p-6 space-y-4 animate-pulse">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-brand-bg rounded-full" />
                        <div className="space-y-2">
                          <div className="h-3 bg-brand-bg rounded w-24" />
                          <div className="h-2 bg-brand-bg rounded w-16" />
                        </div>
                      </div>
                      <div className="h-4 bg-brand-bg rounded w-full" />
                      <div className="h-4 bg-brand-bg rounded w-3/4" />
                    </div>
                  ))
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
                          isAdmin={user.email?.toLowerCase() === "arjunkmr1997@gmail.com"} 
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
                  </>
                ) : (
                  <div className="card-resetly p-20 text-center text-gray-400">
                    <ImageIcon className="w-16 h-16 mx-auto mb-4 opacity-10" />
                    <p className="font-bold uppercase tracking-widest text-xs">No posts to show</p>
                  </div>
                )}
              </div>
            </>
          ) : activeTab === "About" ? (
            <div className="card-resetly p-8 space-y-8">
              <div>
                <h2 className="font-bold text-brand-dark text-xl mb-4">About</h2>
                <p className="text-gray-600 leading-relaxed font-medium">{page.description}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-brand-border">
                <div className="space-y-4">
                  <h3 className="font-bold text-brand-dark text-sm uppercase tracking-wider">Page Transparency</h3>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3">
                      <Calendar className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-bold text-brand-dark">Page Created</p>
                        <p className="text-xs text-gray-500">{page.createdAt?.toDate().toLocaleDateString() || "Recently"}</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3">
                      <Users className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-bold text-brand-dark">Followers</p>
                        <p className="text-xs text-gray-500">{page.followerCount || 0} people follow this</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold text-brand-dark text-sm uppercase tracking-wider">Contact Info</h3>
                  <p className="text-xs text-gray-400 font-bold italic">No contact information provided.</p>
                </div>
              </div>
            </div>
          ) : activeTab === "Followers" ? (
            <div className="card-resetly p-6">
              <h2 className="font-bold text-brand-dark text-xl mb-6">Followers</h2>
              {loadingFollowers ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
                </div>
              ) : followers.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {followers.map((f) => (
                    <div key={f.id} className="border border-brand-border rounded-2xl p-4 flex items-center space-x-4 hover:bg-brand-bg/30 transition-all group">
                      <UserAvatar src={f.profileImage} name={f.name} uid={f.id} size="lg" />
                      <div className="min-w-0">
                        <Link to={`/profile/${f.id}`} className="font-bold text-brand-dark hover:text-brand-primary transition-colors truncate block">{f.name}</Link>
                        <p className="text-[10px] text-gray-500 truncate">{f.bio || "Resetly member"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-20 text-center text-gray-400">
                  <Users className="w-16 h-16 mx-auto mb-4 opacity-10" />
                  <p className="font-bold uppercase tracking-widest text-xs">No followers yet</p>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-brand-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-brand-dark">Edit Page</h2>
                <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-brand-bg rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <form onSubmit={handleUpdatePage} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Page Name</label>
                  <input 
                    required
                    type="text"
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                    value={editData.name}
                    onChange={e => setEditData({...editData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
                  <select 
                    required
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors appearance-none cursor-pointer"
                    value={editData.category}
                    onChange={e => setEditData({...editData, category: e.target.value})}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
                  <textarea 
                    required
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors resize-none h-32"
                    value={editData.description}
                    onChange={e => setEditData({...editData, description: e.target.value})}
                  />
                </div>
                
                <button 
                  type="submit"
                  disabled={processing}
                  className="w-full btn-primary py-3 mt-4 flex items-center justify-center space-x-2"
                >
                  {processing ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Save Changes</span>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
