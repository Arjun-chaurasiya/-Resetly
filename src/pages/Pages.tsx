import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { 
  collection, 
  query, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  orderBy,
  where,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  updateDoc,
  increment
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { cn } from "../lib/utils";
import { 
  FileText, 
  Plus, 
  Users, 
  MoreHorizontal,
  ChevronRight,
  Info,
  Globe,
  X,
  Loader2
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { toast } from "react-hot-toast";
import { PageSkeleton } from "../components/Skeleton";

interface Page {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  createdAt: any;
  followerCount?: number;
  category: string;
  coverImage?: string;
}

const CATEGORIES = ["Support Group", "Discussion Forum", "Event Hub", "General Support", "Educational"];

interface Props {
  user: User;
}

export default function Pages({ user }: Props) {
  const navigate = useNavigate();
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newPage, setNewPage] = useState({ name: "", description: "", category: CATEGORIES[0] });
  const [followedPageIds, setFollowedPageIds] = useState<string[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"recommended" | "my-pages" | "followed" | "invites">("recommended");

  useEffect(() => {
    const pagesQuery = query(
      collection(db, "pages"),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(pagesQuery, (snapshot) => {
      setPages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Page)));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "pages"));

    // Fetch followed pages
    const followsQuery = query(
      collection(db, "pageFollows"),
      where("userId", "==", user.uid)
    );
    const unsubFollows = onSnapshot(followsQuery, (snapshot) => {
      setFollowedPageIds(snapshot.docs.map(doc => doc.data().pageId));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "pageFollows"));

    return () => {
      unsub();
      unsubFollows();
    };
  }, [user.uid]);

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPage.name.trim() || !newPage.description.trim() || !newPage.category) return;
    
    setCreating(true);
    try {
      await addDoc(collection(db, "pages"), {
        ...newPage,
        searchName: newPage.name.toLowerCase(),
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        followerCount: 0
      });
      toast.success("Page created successfully!");
      setIsModalOpen(false);
      setNewPage({ name: "", description: "", category: CATEGORIES[0] });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "pages");
    } finally {
      setCreating(false);
    }
  };

  const handleFollowPage = async (pageId: string) => {
    if (processingId) return;
    setProcessingId(pageId);
    try {
      const isFollowing = followedPageIds.includes(pageId);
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
        const pageRef = doc(db, "pages", pageId);
        await updateDoc(pageRef, {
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
        const pageRef = doc(db, "pages", pageId);
        await updateDoc(pageRef, {
          followerCount: increment(1)
        });

        toast.success("Following page");
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "pages");
    } finally {
      setProcessingId(null);
    }
  };

  const myPagesCount = pages.filter(p => p.ownerId === user.uid).length;
  const followedPagesCount = followedPageIds.length;

  if (loading) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Pages</h2>
            </div>
            <div className="py-2">
              {[
                { id: "recommended", label: "Recommended", count: pages.length },
                { id: "my-pages", label: "My pages", count: myPagesCount },
                { id: "followed", label: "Followed pages", count: followedPagesCount },
                { id: "invites", label: "Invites", count: 0 },
              ].map((item) => (
                <button 
                  key={item.id} 
                  onClick={() => setActiveTab(item.id as any)}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-3 transition-colors text-sm font-medium",
                    activeTab === item.id 
                      ? "bg-brand-primary/5 text-brand-primary border-r-4 border-brand-primary" 
                      : "text-gray-600 hover:bg-gray-100"
                  )}
                >
                  <span>{item.label}</span>
                  <span>{item.count}</span>
                </button>
              ))}
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="w-full py-3 border-t border-gray-100 text-sm font-bold text-brand-primary hover:bg-gray-100 flex items-center justify-center space-x-1 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create page</span>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="md:col-span-9 space-y-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-gray-900">
                {activeTab === "recommended" && "Recommended for you"}
                {activeTab === "my-pages" && "My Pages"}
                {activeTab === "followed" && "Followed Pages"}
                {activeTab === "invites" && "Page Invitations"}
              </h2>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading ? (
                <div className="col-span-full flex justify-center py-10">
                  <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
                </div>
              ) : (
                <>
                  {activeTab === "invites" ? (
                    <div className="col-span-full text-center py-10 text-gray-500">
                      <Info className="w-12 h-12 mx-auto mb-4 opacity-20" />
                      <p>You don't have any page invitations yet.</p>
                    </div>
                  ) : (
                    (() => {
                      const filteredPages = pages.filter(p => {
                        if (activeTab === "my-pages") return p.ownerId === user.uid;
                        if (activeTab === "followed") return followedPageIds.includes(p.id);
                        return true; // recommended
                      });

                      if (filteredPages.length === 0) {
                        return (
                          <div className="col-span-full text-center py-10 text-gray-500">
                            {activeTab === "my-pages" ? "You haven't created any pages yet." : "No pages found."}
                          </div>
                        );
                      }

                      return filteredPages.map((page) => (
                        <div 
                          key={page.id} 
                          onClick={() => navigate(`/pages/${page.id}`)}
                          className="border border-gray-200 rounded-lg overflow-hidden flex flex-col group cursor-pointer hover:shadow-md transition-shadow"
                        >
                          <div className="h-24 bg-brand-bg flex items-center justify-center text-brand-primary relative overflow-hidden">
                            {page.coverImage ? (
                              <img src={page.coverImage} alt={page.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <Globe className="w-10 h-10" />
                            )}
                            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-brand-primary border border-brand-border">
                              {page.category}
                            </div>
                          </div>
                          <div className="p-4 flex-grow">
                            <h3 className="font-bold text-gray-900 text-sm group-hover:text-brand-primary group-hover:underline">{page.name}</h3>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">{page.description}</p>
                            <div className="flex items-center space-x-1 mt-3 text-xs text-gray-500">
                              <Users className="w-3 h-3" />
                              <span>{page.followerCount || 0} followers</span>
                            </div>
                          </div>
                          <div className="p-4 pt-0">
                            <button 
                              onClick={(e) => { e.stopPropagation(); handleFollowPage(page.id); }}
                              disabled={processingId === page.id || page.ownerId === user.uid}
                              className={cn(
                                "w-full py-1 border font-bold rounded-full transition-colors text-xs",
                                followedPageIds.includes(page.id)
                                  ? "bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200"
                                  : "border-brand-primary text-brand-primary hover:bg-brand-primary/5",
                                page.ownerId === user.uid && "opacity-50 cursor-not-allowed"
                              )}
                            >
                              {processingId === page.id ? (
                                <Loader2 className="w-3 h-3 animate-spin mx-auto" />
                              ) : followedPageIds.includes(page.id) ? (
                                "Following"
                              ) : page.ownerId === user.uid ? (
                                "Owner"
                              ) : (
                                "Follow"
                              )}
                            </button>
                          </div>
                        </div>
                      ));
                    })()
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Page Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-brand-dark/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-brand-border flex items-center justify-between">
                <h2 className="text-xl font-bold text-brand-dark">Create a Page</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-brand-bg rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <form onSubmit={handleCreatePage} className="p-6 space-y-4">
                <div>
                  <label htmlFor="page-name" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Page Name</label>
                  <input 
                    id="page-name"
                    required
                    type="text"
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors"
                    placeholder="E.g., Sobriety Support Group"
                    value={newPage.name}
                    onChange={e => setNewPage({...newPage, name: e.target.value})}
                  />
                </div>
                <div>
                  <label htmlFor="page-desc" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Description</label>
                  <textarea 
                    id="page-desc"
                    required
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors resize-none h-32"
                    placeholder="What is this page about?"
                    value={newPage.description}
                    onChange={e => setNewPage({...newPage, description: e.target.value})}
                  />
                </div>
                <div>
                  <label htmlFor="page-category" className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Category</label>
                  <select 
                    id="page-category"
                    required
                    className="w-full px-4 py-2 bg-brand-bg border border-brand-border rounded-xl outline-none focus:border-brand-primary transition-colors appearance-none cursor-pointer"
                    value={newPage.category}
                    onChange={e => setNewPage({...newPage, category: e.target.value})}
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                
                <button 
                  type="submit"
                  disabled={creating}
                  className="w-full btn-primary py-3 mt-4 flex items-center justify-center space-x-2"
                >
                  {creating ? <Loader2 className="w-5 h-5 animate-spin" /> : <span>Create Page</span>}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
