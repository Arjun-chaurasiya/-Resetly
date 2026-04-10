import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  updateDoc, 
  deleteDoc, 
  addDoc, 
  serverTimestamp,
  getDocs,
  getCountFromServer,
  limit,
  startAfter,
  QueryDocumentSnapshot
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { userService } from "../lib/userService";
import { cn } from "../lib/utils";
import { toast } from "react-hot-toast";
import UserAvatar from "../components/UserAvatar";
import { NetworkSkeleton } from "../components/Skeleton";
import { 
  Users, 
  UserPlus, 
  Check, 
  X, 
  User as UserIcon,
  Calendar,
  FileText,
  Hash,
  ChevronRight,
  MessageSquare,
  Loader2,
  Settings,
  Bell,
  Search,
  Filter,
  Sparkles,
  Clock,
  UserCheck,
  Bookmark
} from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  user: User;
}

export default function MyNetwork({ user }: Props) {
  const [connections, setConnections] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [connectionCount, setConnectionCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<"suggestions" | "connections" | "following" | "invitations">("suggestions");
  const [connectionUsers, setConnectionUsers] = useState<any[]>([]);
  const [followingUsers, setFollowingUsers] = useState<any[]>([]);
  const [loadingViewData, setLoadingViewData] = useState(false);
  const [loadingMoreViewData, setLoadingMoreViewData] = useState(false);
  const [lastVisibleConnection, setLastVisibleConnection] = useState<QueryDocumentSnapshot | null>(null);
  const [lastVisibleFollowing, setLastVisibleFollowing] = useState<QueryDocumentSnapshot | null>(null);
  const [hasMoreConnections, setHasMoreConnections] = useState(false);
  const [hasMoreFollowing, setHasMoreFollowing] = useState(false);

  // Fetch counts separately
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const connectionsQuery = query(
          collection(db, "connections"),
          where("users", "array-contains", user.uid),
          where("status", "==", "accepted")
        );
        const followingQuery = query(
          collection(db, "follows"),
          where("followerId", "==", user.uid)
        );

        const [connSnapshot, followSnapshot] = await Promise.all([
          getCountFromServer(connectionsQuery),
          getCountFromServer(followingQuery)
        ]);

        setConnectionCount(connSnapshot.data().count);
        setFollowingCount(followSnapshot.data().count);
      } catch (error) {
        console.error("Error fetching counts:", error);
      }
    };

    fetchCounts().catch(err => console.error("Error in fetchCounts:", err));
  }, [user.uid, connections.length]); // Re-fetch when connections change locally

  useEffect(() => {
    setLoading(true);
    // Keep pending requests real-time as they are usually few
    const pendingQuery = query(
      collection(db, "connections"),
      where("users", "array-contains", user.uid),
      where("status", "==", "pending")
    );

    const unsubPending = onSnapshot(pendingQuery, async (snapshot) => {
      try {
        const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const pendingToMe = requests.filter((req: any) => req.initiatedBy !== user.uid);
        
        const requestsWithUsers = await Promise.all(pendingToMe.map(async (req: any) => {
          const otherUserId = req.users?.find((id: string) => id !== user.uid);
          if (!otherUserId) return { ...req, senderName: "Anonymous User" };
          const userData = await userService.getUserProfile(otherUserId);
          return { ...req, senderName: userData?.name || "Anonymous User", senderPhoto: userData?.profileImage, senderId: otherUserId };
        }));
        
        setPendingRequests(requestsWithUsers);
        setLoading(false);
      } catch (error) {
        console.error("Error processing pending requests:", error);
        setLoading(false);
      }
    }, (err) => {
      setLoading(false);
      handleFirestoreError(err, OperationType.LIST, "connections");
    });

    return () => unsubPending();
  }, [user.uid]);

  // Fetch Connections with pagination
  const fetchConnections = async (isNextPage = false) => {
    if (isNextPage) {
      if (!hasMoreConnections || loadingMoreViewData) return;
      setLoadingMoreViewData(true);
    } else {
      setLoadingViewData(true);
      setConnectionUsers([]);
      setLastVisibleConnection(null);
    }

    try {
      let q = query(
        collection(db, "connections"),
        where("users", "array-contains", user.uid),
        where("status", "==", "accepted"),
        limit(20)
      );

      if (isNextPage && lastVisibleConnection) {
        q = query(q, startAfter(lastVisibleConnection));
      }

      const snapshot = await getDocs(q);
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];
      setLastVisibleConnection(lastDoc || null);
      setHasMoreConnections(snapshot.docs.length === 20);

      const conns = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const users = await Promise.all(conns.map(async (c: any) => {
        const otherUserId = c.users?.find((id: string) => id !== user.uid);
        if (!otherUserId) return null;
        return await userService.getUserProfile(otherUserId);
      }));

      const validUsers = users.filter(u => u !== null);

      if (isNextPage) {
        setConnectionUsers(prev => [...prev, ...validUsers]);
      } else {
        setConnectionUsers(validUsers);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "connections");
    } finally {
      setLoadingViewData(false);
      setLoadingMoreViewData(false);
    }
  };

  // Fetch Following with pagination
  const fetchFollowing = async (isNextPage = false) => {
    if (isNextPage) {
      if (!hasMoreFollowing || loadingMoreViewData) return;
      setLoadingMoreViewData(true);
    } else {
      setLoadingViewData(true);
      setFollowingUsers([]);
      setLastVisibleFollowing(null);
    }

    try {
      let q = query(
        collection(db, "follows"),
        where("followerId", "==", user.uid),
        limit(20)
      );

      if (isNextPage && lastVisibleFollowing) {
        q = query(q, startAfter(lastVisibleFollowing));
      }

      const snapshot = await getDocs(q);
      const lastDoc = snapshot.docs[snapshot.docs.length - 1];
      setLastVisibleFollowing(lastDoc || null);
      setHasMoreFollowing(snapshot.docs.length === 20);

      const follows = snapshot.docs.map(doc => doc.data());
      const users = await Promise.all(follows.map(async (f: any) => {
        if (!f.followingId) return null;
        return await userService.getUserProfile(f.followingId);
      }));

      const validUsers = users.filter(u => u !== null);

      if (isNextPage) {
        setFollowingUsers(prev => [...prev, ...validUsers]);
      } else {
        setFollowingUsers(validUsers);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "follows");
    } finally {
      setLoadingViewData(false);
      setLoadingMoreViewData(false);
    }
  };

  useEffect(() => {
    if (activeView === "connections") {
      fetchConnections().catch(err => console.error("Error in fetchConnections:", err));
    } else if (activeView === "following") {
      fetchFollowing().catch(err => console.error("Error in fetchFollowing:", err));
    }
  }, [activeView, user.uid]);

  // Fetch suggestions (other users) - Re-run when connections change to filter out newly connected users
  useEffect(() => {
    let isMounted = true;
    const fetchSuggestions = async () => {
      try {
        setLoadingSuggestions(true);
        
        // Parallel fetch for better performance
        const [usersSnapshot, connectionsSnapshot, followsSnapshot] = await Promise.all([
          getDocs(query(collection(db, "users"), limit(15))),
          getDocs(query(collection(db, "connections"), where("users", "array-contains", user.uid), limit(50))),
          getDocs(query(collection(db, "follows"), where("followerId", "==", user.uid), limit(50)))
        ]);

        if (!isMounted) return;

        const allUsers = usersSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(u => u.id !== user.uid);
        
        const existingConnections = connectionsSnapshot.docs.map(doc => doc.data());
        const followingIds = followsSnapshot.docs.map(doc => doc.data().followingId);

        const usersWithStatus = allUsers.map((u: any) => {
          const conn = existingConnections.find(c => c.users?.includes(u.id));
          return {
            ...u,
            connectionStatus: conn ? conn.status : null,
            isInitiator: conn ? conn.initiatedBy === user.uid : false,
            isFollowing: followingIds.includes(u.id)
          };
        }).filter((u: any) => u.connectionStatus !== 'accepted');

        // Sort suggestions: non-connected first, then pending
        const sortedSuggestions = usersWithStatus.sort((a, b) => {
          if (a.connectionStatus === null && b.connectionStatus !== null) return -1;
          if (a.connectionStatus !== null && b.connectionStatus === null) return 1;
          return 0;
        });

        setSuggestions(sortedSuggestions);
        setLoadingSuggestions(false);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
        setLoadingSuggestions(false);
      }
    };

    if (activeView === "suggestions") {
      fetchSuggestions().catch(err => console.error("Error in fetchSuggestions:", err));
    }
  }, [user.uid, activeView, connections.length]);

  const handleAccept = async (requestId: string) => {
    try {
      setProcessingId(requestId);
      await updateDoc(doc(db, "connections", requestId), {
        status: "accepted"
      });

      // Create notification for the user who initiated the request
      const connection = pendingRequests.find(c => c.id === requestId);
      if (connection) {
        const targetUserId = connection.initiatedBy;
        await addDoc(collection(db, "notifications"), {
          userId: targetUserId,
          senderId: user.uid,
          senderName: user.displayName || "Someone",
          type: "connection",
          content: "accepted your connection request",
          read: false,
          createdAt: serverTimestamp()
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `connections/${requestId}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (requestId: string) => {
    try {
      setProcessingId(requestId);
      await deleteDoc(doc(db, "connections", requestId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `connections/${requestId}`);
    } finally {
      setProcessingId(null);
    }
  };

  const handleConnect = async (targetUserId: string) => {
    if (!targetUserId || targetUserId === user.uid || processingId === targetUserId) return;
    
    try {
      setProcessingId(targetUserId);
      
      // Prevent duplicate requests - More efficient query
      const sortedUsers = [user.uid, targetUserId].sort();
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
        initiatedBy: user.uid,
        createdAt: serverTimestamp()
      });

      // Create notification for target user
      await addDoc(collection(db, "notifications"), {
        userId: targetUserId,
        senderId: user.uid,
        senderName: user.displayName || "Someone",
        type: "connection",
        content: "sent you a connection request",
        read: false,
        createdAt: serverTimestamp(),
        connectionId: docRef.id
      });

      // Update local state to show pending
      setSuggestions(prev => prev.map(u => 
        u.id === targetUserId ? { ...u, connectionStatus: 'pending', isInitiator: true } : u
      ));
      toast.success("Connection request sent!");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "connections");
    } finally {
      setProcessingId(null);
    }
  };

  const handleFollow = async (targetUserId: string, isFollowing: boolean) => {
    try {
      setProcessingId(targetUserId);
      if (isFollowing) {
        // Unfollow
        const q = query(
          collection(db, "follows"),
          where("followerId", "==", user.uid),
          where("followingId", "==", targetUserId)
        );
        const snapshot = await getDocs(q);
        const deletePromises = snapshot.docs.map(d => deleteDoc(doc(db, "follows", d.id)));
        await Promise.all(deletePromises);
      } else {
        // Follow
        await addDoc(collection(db, "follows"), {
          followerId: user.uid,
          followingId: targetUserId,
          createdAt: serverTimestamp()
        });

        // Optional: notification for follow
        await addDoc(collection(db, "notifications"), {
          userId: targetUserId,
          senderId: user.uid,
          senderName: user.displayName || "Someone",
          type: "follow",
          content: "started following you",
          read: false,
          createdAt: serverTimestamp()
        });
      }

      // Update local state
      setSuggestions(prev => prev.map(u => 
        u.id === targetUserId ? { ...u, isFollowing: !isFollowing } : u
      ));
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "follows");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <div className="md:col-span-3 space-y-6">
          <div className="card-resetly overflow-hidden">
            <div className="p-5 border-b border-brand-border bg-brand-bg/30">
              <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                <Users className="w-5 h-5 text-brand-primary" />
                <span>My Network</span>
              </h2>
            </div>
            <div className="py-2">
              {[
                { id: "suggestions", icon: Sparkles, label: "People you may know", count: 0 },
                { id: "connections", icon: Users, label: "Connections", count: connectionCount },
                { id: "following", icon: UserPlus, label: "Following", count: followingCount },
                { id: "invitations", icon: Bell, label: "Invitations", count: pendingRequests.length },
                { id: "events", icon: Calendar, label: "Events", count: 0, path: "/events" },
                { id: "pages", icon: FileText, label: "Pages", count: 0, path: "/pages" },
              ].map((item) => {
                const isActive = activeView === item.id;
                const content = (
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center space-x-3">
                      <item.icon className={cn("w-5 h-5 transition-transform group-hover:scale-110", isActive ? "text-brand-primary" : "text-gray-400")} />
                      <span>{item.label}</span>
                    </div>
                    {item.count > 0 && (
                      <span className={cn(
                        "px-2 py-0.5 rounded-full text-[10px] font-bold",
                        isActive ? "bg-brand-primary text-white" : "bg-gray-100 text-gray-500"
                      )}>
                        {item.count}
                      </span>
                    )}
                  </div>
                );

                if (item.path) {
                  return (
                    <Link 
                      key={item.id} 
                      to={item.path}
                      className="w-full flex items-center justify-between px-5 py-3.5 transition-all text-sm font-bold group text-gray-500 hover:bg-brand-bg hover:text-brand-dark"
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <button 
                    key={item.id} 
                    onClick={() => setActiveView(item.id as any)}
                    className={cn(
                      "w-full flex items-center justify-between px-5 py-3.5 transition-all text-sm font-bold group",
                      isActive ? "bg-brand-primary/5 text-brand-primary border-r-4 border-brand-primary" : "text-gray-500 hover:bg-brand-bg hover:text-brand-dark"
                    )}
                  >
                    {content}
                  </button>
                );
              })}
            </div>
            <div className="p-4 bg-brand-bg/10 border-t border-brand-border">
              <button 
                onClick={() => toast.success("Network settings coming soon!")}
                className="w-full py-2 text-xs font-bold text-brand-primary hover:bg-brand-primary/5 rounded-lg transition-colors flex items-center justify-center space-x-1"
              >
                <span>Network Settings</span>
                <Settings className="w-3 h-3" />
              </button>
            </div>
          </div>

          <div className="card-resetly p-6 bg-gradient-to-br from-brand-primary to-brand-secondary text-white">
            <h3 className="font-bold text-lg leading-tight">Grow your circle.</h3>
            <p className="text-white/80 text-xs mt-2 font-medium">Connecting with others who understand your journey makes all the difference.</p>
            <button 
              onClick={() => {
                const inviteUrl = `${window.location.origin}/login?mode=signup`;
                navigator.clipboard.writeText(inviteUrl).then(() => {
                  toast.success("Invitation link copied to clipboard!");
                }).catch((err) => {
                  console.error("Failed to copy link:", err);
                  toast.error("Failed to copy link. Please copy manually.");
                });
              }}
              className="mt-4 w-full py-2 bg-white text-brand-primary font-bold rounded-xl text-sm shadow-lg hover:scale-105 transition-transform"
            >
              Invite Friends
            </button>
          </div>

          {/* Sidebar Suggestions Widget (only when not in suggestions view) */}
          {activeView !== "suggestions" && suggestions.length > 0 && (
            <div className="card-resetly overflow-hidden">
              <div className="p-4 border-b border-brand-border bg-white flex items-center justify-between">
                <h3 className="font-bold text-brand-dark text-sm">People you may know</h3>
                <button 
                  onClick={() => setActiveView("suggestions")}
                  className="text-[10px] font-bold text-brand-primary hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="p-4 space-y-4">
                {suggestions.slice(0, 3).map((suggestedUser) => (
                  <div key={suggestedUser.id} className="flex items-center justify-between group">
                    <div className="flex items-center space-x-3">
                      <UserAvatar 
                        src={suggestedUser.profileImage} 
                        name={suggestedUser.name} 
                        uid={suggestedUser.id}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-brand-dark truncate">{suggestedUser.name}</p>
                        <p className="text-[10px] text-gray-500 truncate">{suggestedUser.bio || "Resetly member"}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleConnect(suggestedUser.id)}
                      disabled={processingId === suggestedUser.id}
                      className="p-1.5 text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors"
                    >
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="md:col-span-9 space-y-6">
          {activeView === "invitations" && (
            <div className="card-resetly overflow-hidden">
              <div className="p-5 border-b border-brand-border flex items-center justify-between bg-white">
                <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-brand-primary" />
                  <span>Pending Invitations</span>
                </h2>
                <button 
                  onClick={() => setActiveView("suggestions")}
                  className="text-xs font-bold text-brand-primary hover:underline"
                >
                  Find more people
                </button>
              </div>
              <div className="divide-y divide-brand-border">
                {pendingRequests.length > 0 ? (
                  pendingRequests.map((req) => (
                    <div key={req.id} className="p-5 flex items-center justify-between hover:bg-brand-bg/20 transition-colors">
                      <div className="flex items-center space-x-4">
                        <UserAvatar 
                          src={req.senderPhoto} 
                          name={req.senderName} 
                          uid={req.senderId}
                          size="lg"
                        />
                        <div>
                          <p className="font-bold text-brand-dark">{req.senderName}</p>
                          <p className="text-xs text-gray-500 font-medium">Wants to connect with you</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => handleDecline(req.id)}
                          disabled={processingId === req.id}
                          className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all disabled:opacity-50"
                          title="Decline"
                        >
                          <X className="w-5 h-5" />
                        </button>
                        <button 
                          onClick={() => handleAccept(req.id)}
                          disabled={processingId === req.id}
                          className="px-6 py-2 bg-brand-primary text-white font-bold rounded-xl hover:bg-brand-primary/90 transition-all shadow-md shadow-brand-primary/10 disabled:opacity-50 flex items-center space-x-2 text-sm"
                        >
                          {processingId === req.id && <Loader2 className="w-3 h-3 animate-spin" />}
                          <span>Accept</span>
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-10 text-center text-gray-500">
                    <Bell className="w-12 h-12 mx-auto mb-4 opacity-10" />
                    <p className="font-bold text-sm">No pending invitations</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === "connections" && (
            <div className="card-resetly overflow-hidden">
              <div className="p-5 border-b border-brand-border flex items-center justify-between bg-white">
                <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                  <Users className="w-5 h-5 text-brand-primary" />
                  <span>Your Connections</span>
                </h2>
                <span className="text-xs font-bold text-gray-400">{connectionCount} total</span>
              </div>
              <div className="p-6">
                {loadingViewData ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
                  </div>
                ) : connectionUsers.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {connectionUsers.map((connUser, idx) => (
                        <div 
                          key={connUser.id} 
                          className="border border-brand-border rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all"
                          ref={idx === connectionUsers.length - 1 ? (node) => {
                            if (node) {
                              const observer = new IntersectionObserver(entries => {
                                if (entries[0].isIntersecting && hasMoreConnections) {
                                  fetchConnections(true);
                                }
                              });
                              observer.observe(node);
                            }
                          } : null}
                        >
                          <UserAvatar src={connUser.profileImage} name={connUser.name} uid={connUser.id} size="xl" className="mb-4" />
                          <h3 className="font-bold text-brand-dark line-clamp-1">{connUser.name}</h3>
                          <p className="text-xs text-gray-500 line-clamp-1 mb-4">{connUser.bio || "Resetly member"}</p>
                          <Link 
                            to={`/messaging/${connUser.id}`}
                            className="w-full py-2 bg-brand-primary text-white font-bold rounded-xl text-sm hover:bg-brand-primary/90 transition-colors flex items-center justify-center space-x-2"
                          >
                            <MessageSquare className="w-4 h-4" />
                            <span>Message</span>
                          </Link>
                        </div>
                      ))}
                    </div>
                    {loadingMoreViewData && (
                      <div className="flex justify-center py-6">
                        <Loader2 className="w-6 h-6 animate-spin text-brand-primary" />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-20 text-center text-gray-400">
                    <Users className="w-16 h-16 mx-auto mb-4 opacity-10" />
                    <p className="font-bold uppercase tracking-widest text-xs">No connections yet</p>
                    <button 
                      onClick={() => setActiveView("suggestions")}
                      className="mt-4 text-brand-primary font-bold text-sm hover:underline"
                    >
                      Find people to connect with
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === "following" && (
            <div className="card-resetly overflow-hidden">
              <div className="p-5 border-b border-brand-border flex items-center justify-between bg-white">
                <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                  <UserPlus className="w-5 h-5 text-brand-primary" />
                  <span>People you follow</span>
                </h2>
                <span className="text-xs font-bold text-gray-400">{followingCount} total</span>
              </div>
              <div className="p-6">
                {loadingViewData ? (
                  <div className="flex justify-center py-10">
                    <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
                  </div>
                ) : followingUsers.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {followingUsers.map((fUser, idx) => (
                        <div 
                          key={fUser.id} 
                          className="border border-brand-border rounded-2xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-all"
                          ref={idx === followingUsers.length - 1 ? (node) => {
                            if (node) {
                              const observer = new IntersectionObserver(entries => {
                                if (entries[0].isIntersecting && hasMoreFollowing) {
                                  fetchFollowing(true);
                                }
                              });
                              observer.observe(node);
                            }
                          } : null}
                        >
                          <UserAvatar src={fUser.profileImage} name={fUser.name} uid={fUser.id} size="xl" className="mb-4" />
                          <h3 className="font-bold text-brand-dark line-clamp-1">{fUser.name}</h3>
                          <p className="text-xs text-gray-500 line-clamp-1 mb-4">{fUser.bio || "Resetly member"}</p>
                          <button 
                            onClick={() => handleFollow(fUser.id, true)}
                            className="w-full py-2 border-2 border-brand-primary text-brand-primary font-bold rounded-xl text-sm hover:bg-brand-primary hover:text-white transition-all"
                          >
                            Unfollow
                          </button>
                        </div>
                      ))}
                    </div>
                    {loadingMoreViewData && (
                      <div className="flex justify-center py-6">
                        <Loader2 className="w-6 h-6 animate-spin text-brand-primary" />
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-20 text-center text-gray-400">
                    <UserPlus className="w-16 h-16 mx-auto mb-4 opacity-10" />
                    <p className="font-bold uppercase tracking-widest text-xs">You're not following anyone</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeView === "suggestions" && (
            <>
              {/* Pending Invitations Preview */}
              {pendingRequests.length > 0 && (
                <div className="card-resetly overflow-hidden">
                  <div className="p-5 border-b border-brand-border flex items-center justify-between bg-white">
                    <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                      <Bell className="w-5 h-5 text-brand-primary" />
                      <span>Pending Invitations</span>
                    </h2>
                    <button 
                      onClick={() => setActiveView("invitations")}
                      className="text-xs font-bold text-brand-primary hover:underline"
                    >
                      Manage All
                    </button>
                  </div>
                  <div className="divide-y divide-brand-border">
                    {pendingRequests.slice(0, 3).map((req) => (
                      <div key={req.id} className="p-5 flex items-center justify-between hover:bg-brand-bg/20 transition-colors">
                        <div className="flex items-center space-x-4">
                          <UserAvatar 
                            src={req.senderPhoto} 
                            name={req.senderName} 
                            uid={req.senderId}
                            size="lg"
                          />
                          <div>
                            <p className="font-bold text-brand-dark">{req.senderName}</p>
                            <p className="text-xs text-gray-500 font-medium">Wants to connect with you</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <button 
                            onClick={() => handleDecline(req.id)}
                            disabled={processingId === req.id}
                            className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all disabled:opacity-50"
                            title="Decline"
                          >
                            <X className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => handleAccept(req.id)}
                            disabled={processingId === req.id}
                            className="px-6 py-2 bg-brand-primary text-white font-bold rounded-xl hover:bg-brand-primary/90 transition-all shadow-md shadow-brand-primary/10 disabled:opacity-50 flex items-center space-x-2 text-sm"
                          >
                            {processingId === req.id && <Loader2 className="w-3 h-3 animate-spin" />}
                            <span>Accept</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Suggestions */}
              <div className="card-resetly overflow-hidden">
                <div className="p-5 border-b border-brand-border flex items-center justify-between bg-white">
                  <h2 className="font-bold text-brand-dark flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-brand-primary" />
                    <span>People you may know</span>
                  </h2>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-gray-400 hover:text-brand-primary hover:bg-brand-bg rounded-lg transition-colors">
                      <Filter className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-brand-primary hover:bg-brand-bg rounded-lg transition-colors">
                      <Search className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loadingSuggestions ? (
                    Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="border border-brand-border rounded-2xl p-6 flex flex-col items-center space-y-4 animate-pulse">
                        <div className="w-20 h-20 bg-brand-bg rounded-3xl" />
                        <div className="h-4 bg-brand-bg rounded w-3/4" />
                        <div className="h-3 bg-brand-bg rounded w-1/2" />
                        <div className="h-10 bg-brand-bg rounded w-full mt-4" />
                      </div>
                    ))
                  ) : suggestions.length > 0 ? (
                    suggestions.map((suggestedUser) => (
                      <div key={suggestedUser.id} className="bg-white border border-brand-border rounded-2xl overflow-hidden flex flex-col items-center p-6 text-center relative group hover:shadow-xl hover:border-brand-primary/30 transition-all duration-300">
                        <div className="w-full h-20 bg-brand-bg absolute top-0 left-0 z-0" />
                        <Link to={`/profile/${suggestedUser.id}`} className="relative z-10">
                          <UserAvatar 
                            src={suggestedUser.profileImage} 
                            name={suggestedUser.name} 
                            uid={suggestedUser.id}
                            size="xl"
                            className="mb-3 group-hover:scale-105 transition-transform duration-300 ring-4 ring-white shadow-sm"
                          />
                        </Link>
                        <Link to={`/profile/${suggestedUser.id}`} className="relative z-10 hover:text-brand-primary transition-colors">
                          <h3 className="font-bold text-brand-dark text-base line-clamp-1">{suggestedUser.name || "Anonymous User"}</h3>
                        </Link>
                        <p className="relative z-10 text-xs text-gray-500 font-medium line-clamp-2 mt-1 h-8 leading-relaxed">{suggestedUser.bio || "Resetly member"}</p>
                        
                        <div className="relative z-10 mt-6 w-full space-y-2.5">
                          {suggestedUser.connectionStatus === 'accepted' ? (
                            <Link 
                              to={`/messaging/${suggestedUser.id}`}
                              className="w-full py-2.5 bg-brand-primary text-white font-bold rounded-xl transition-all flex items-center justify-center space-x-2 text-sm hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>Message</span>
                            </Link>
                          ) : (
                            <button 
                              onClick={() => {
                                if (suggestedUser.connectionStatus === 'pending' && !suggestedUser.isInitiator) {
                                  const fetchAndAccept = async () => {
                                    try {
                                      setProcessingId(suggestedUser.id);
                                      const q = query(
                                        collection(db, "connections"),
                                        where("users", "array-contains", user.uid),
                                        where("status", "==", "pending")
                                      );
                                      const snapshot = await getDocs(q);
                                      const req = snapshot.docs.find(d => d.data().users.includes(suggestedUser.id));
                                      if (req) await handleAccept(req.id);
                                    } finally {
                                      setProcessingId(null);
                                    }
                                  };
                                  fetchAndAccept();
                                } else if (!suggestedUser.connectionStatus) {
                                  handleConnect(suggestedUser.id);
                                }
                              }}
                              disabled={suggestedUser.isInitiator || processingId === suggestedUser.id}
                              className={cn(
                                "w-full py-2.5 border-2 font-bold rounded-xl transition-all flex items-center justify-center space-x-2 text-sm",
                                suggestedUser.isInitiator
                                  ? "bg-brand-bg border-brand-border text-gray-400 cursor-default"
                                  : "border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white"
                              )}
                            >
                              {processingId === suggestedUser.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : suggestedUser.connectionStatus === 'pending' ? (
                                suggestedUser.isInitiator ? (
                                  <span className="flex items-center space-x-1">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>Pending</span>
                                  </span>
                                ) : (
                                  <span>Accept Request</span>
                                )
                              ) : (
                                <>
                                  <UserPlus className="w-4 h-4" />
                                  <span>Connect</span>
                                </>
                              )}
                            </button>
                          )}

                          <button 
                            onClick={() => handleFollow(suggestedUser.id, suggestedUser.isFollowing)}
                            disabled={processingId === suggestedUser.id}
                            className={cn(
                              "w-full py-2 border-2 font-bold rounded-xl transition-all flex items-center justify-center space-x-2 text-sm",
                              suggestedUser.isFollowing
                                ? "bg-brand-bg border-brand-border text-gray-600 hover:bg-gray-100"
                                : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                            )}
                          >
                            {processingId === suggestedUser.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              suggestedUser.isFollowing ? "Following" : "Follow"
                            )}
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full py-20 text-center text-gray-400">
                      <Users className="w-16 h-16 mx-auto mb-4 opacity-10" />
                      <p className="font-bold uppercase tracking-widest text-xs">No suggestions found</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
