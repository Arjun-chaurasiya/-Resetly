import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { User, signOut } from "firebase/auth";
import { auth, db } from "../lib/firebase";
import UserAvatar from "./UserAvatar";
import { 
  Home, 
  Users, 
  Briefcase, 
  MessageSquare, 
  Bell, 
  LogOut, 
  Search, 
  Grid,
  ChevronDown,
  User as UserIcon,
  Shield,
  Heart,
  Calendar,
  Globe,
  Loader2
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  getCountFromServer,
  getDocs,
  limit
} from "firebase/firestore";

interface Props {
  user: User | null;
  isAdmin: boolean;
}

const Logo = ({ className = "w-10 h-10" }: { className?: string }) => (
  <div className={cn("relative flex items-center justify-center rounded-xl overflow-hidden gradient-brand shadow-sm", className)}>
    <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      <circle cx="12" cy="11" r="1.5" fill="white" />
      <path d="M15 9l4-4m0 0h-3m3 0v3" />
    </svg>
  </div>
);

export default function Navbar({ user, isAdmin }: Props) {
  const navigate = useNavigate();
  const location = useLocation();
  const [notifCount, setNotifCount] = useState(0);
  const [networkCount, setNetworkCount] = useState(0);
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ users: any[], pages: any[] }>({ users: [], pages: [] });
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ users: [], pages: [] });
      setShowResults(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      setShowResults(true);
      try {
        const lowerQuery = searchQuery.toLowerCase();
        // Search users
        const usersQuery = query(
          collection(db, "users"),
          where("searchName", ">=", lowerQuery),
          where("searchName", "<=", lowerQuery + "\uf8ff"),
          limit(5)
        );
        const usersSnap = await getDocs(usersQuery);
        const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'user' }));

        // Search pages
        const pagesQuery = query(
          collection(db, "pages"),
          where("searchName", ">=", lowerQuery),
          where("searchName", "<=", lowerQuery + "\uf8ff"),
          limit(5)
        );
        const pagesSnap = await getDocs(pagesQuery);
        const pages = pagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data(), type: 'page' }));

        setSearchResults({ users, pages });
      } catch (error) {
        console.error("Search error:", error);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!user) return;

    // Notifications count (unread)
    const notifQuery = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      where("read", "==", false)
    );
    const unsubNotif = onSnapshot(notifQuery, (snapshot) => {
      setNotifCount(snapshot.size);
    }, (err) => console.error("Navbar Notif error:", err));

    // Network count (pending invitations)
    const networkQuery = query(
      collection(db, "connections"),
      where("users", "array-contains", user.uid),
      where("status", "==", "pending")
    );
    const unsubNetwork = onSnapshot(networkQuery, (snapshot) => {
      // Only count if the current user is NOT the initiator
      const pendingToMe = snapshot.docs.filter(doc => doc.data().initiatedBy !== user.uid);
      setNetworkCount(pendingToMe.length);
    }, (err) => console.error("Navbar Network error:", err));

    // Unread messages count
    const unreadMessagesQuery = query(
      collection(db, "messages"),
      where("receiverId", "==", user.uid),
      where("read", "==", false)
    );
    const unsubUnreadMessages = onSnapshot(unreadMessagesQuery, (snapshot) => {
      setUnreadMessagesCount(snapshot.size);
    }, (err) => {
      console.error("Navbar Messages error:", err);
      // If permission error, try to fallback or just log
    });

    return () => {
      unsubNotif();
      unsubNetwork();
      unsubUnreadMessages();
    };
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navItems = [
    { icon: Home, label: "Home", path: "/" },
    { icon: Users, label: "My Network", path: "/mynetwork", badge: networkCount },
    { icon: Globe, label: "Pages", path: "/pages" },
    { icon: Calendar, label: "Events", path: "/events" },
    { icon: MessageSquare, label: "Messaging", path: "/messaging", badge: unreadMessagesCount },
    { icon: Bell, label: "Notifications", path: "/notifications", badge: notifCount },
  ];

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-brand-border sticky top-0 z-50 h-[72px] shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        {/* Left: Logo & Search */}
        <div className="flex items-center space-x-6 h-full">
          <Link to="/" className="flex items-center space-x-3 group shrink-0">
            <Logo className="w-10 h-10 transition-transform group-hover:scale-105" />
            <span className="text-2xl font-extrabold text-brand-dark tracking-tighter hidden sm:block">Resetly</span>
          </Link>
          
          <div className="relative hidden md:block w-48 lg:w-72 transition-all duration-300">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search people or pages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.trim() && setShowResults(true)}
              className="block w-full pl-11 pr-4 py-2.5 bg-brand-bg border border-brand-border focus:bg-white focus:ring-4 focus:ring-brand-primary/10 focus:border-brand-primary rounded-2xl text-sm transition-all outline-none placeholder-gray-400 font-medium"
            />

            {/* Search Results Dropdown */}
            <AnimatePresence>
              {showResults && (
                <>
                  <div 
                    className="fixed inset-0 z-[-1]" 
                    onClick={() => setShowResults(false)} 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-white border border-brand-border rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[400px] overflow-y-auto"
                  >
                    {isSearching ? (
                      <div className="p-4 flex items-center justify-center space-x-2 text-gray-400">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span className="text-xs font-bold uppercase tracking-widest">Searching...</span>
                      </div>
                    ) : (searchResults.users.length === 0 && searchResults.pages.length === 0) ? (
                      <div className="p-8 text-center space-y-2">
                        <div className="w-12 h-12 bg-brand-bg rounded-full flex items-center justify-center mx-auto text-gray-300">
                          <Search className="w-6 h-6" />
                        </div>
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No results found</p>
                      </div>
                    ) : (
                      <div className="py-2">
                        {searchResults.users.length > 0 && (
                          <div className="px-4 py-2">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">People</h3>
                            <div className="space-y-1">
                              {searchResults.users.map((u) => (
                                <Link
                                  key={u.id}
                                  to={`/profile/${u.id}`}
                                  onClick={() => setShowResults(false)}
                                  className="flex items-center space-x-3 p-2 hover:bg-brand-bg rounded-xl transition-colors group"
                                >
                                  <UserAvatar src={u.profileImage} name={u.name} uid={u.id} size="sm" />
                                  <div className="min-w-0 flex-grow">
                                    <p className="text-sm font-bold text-brand-dark truncate group-hover:text-brand-primary transition-colors">{u.name}</p>
                                    <p className="text-[10px] text-gray-500 truncate leading-tight">{u.bio || "Resetly member"}</p>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}

                        {searchResults.pages.length > 0 && (
                          <div className="px-4 py-2 border-t border-brand-border mt-2 pt-2">
                            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Pages</h3>
                            <div className="space-y-1">
                              {searchResults.pages.map((p) => (
                                <Link
                                  key={p.id}
                                  to={`/pages/${p.id}`}
                                  onClick={() => setShowResults(false)}
                                  className="flex items-center space-x-3 p-2 hover:bg-brand-bg rounded-xl transition-colors group"
                                >
                                  <div className="w-8 h-8 bg-brand-primary/10 rounded-lg flex items-center justify-center text-brand-primary shrink-0">
                                    {p.coverImage ? (
                                      <img src={p.coverImage} alt={p.name} className="w-full h-full object-cover rounded-lg" referrerPolicy="no-referrer" />
                                    ) : (
                                      <Globe className="w-4 h-4" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-grow">
                                    <p className="text-sm font-bold text-brand-dark truncate group-hover:text-brand-primary transition-colors">{p.name}</p>
                                    <p className="text-[10px] text-gray-500 truncate leading-tight">{p.followerCount || 0} followers • {p.category || 'Community'}</p>
                                  </div>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right: Nav Items */}
        <div className="flex items-center h-full">
          {user && (
            <>
              <div className="flex items-center h-full">
                {navItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex flex-col items-center justify-center min-w-[64px] lg:min-w-[84px] h-full relative group transition-all",
                      location.pathname === item.path ? "text-brand-primary" : "text-gray-400 hover:text-brand-primary"
                    )}
                  >
                    <div className="relative p-1.5 rounded-xl group-hover:bg-brand-primary/5 transition-colors">
                      <item.icon className={cn("w-6 h-6", location.pathname === item.path && "stroke-[2.5px]")} />
                      {typeof item.badge === 'number' && item.badge > 0 && (
                        <span className="absolute -top-1 -right-1 bg-brand-sand text-white text-[10px] font-bold px-1.5 rounded-full min-w-[18px] h-4.5 flex items-center justify-center border-2 border-white shadow-sm">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-[0.05em] mt-1 hidden lg:block transition-all duration-200",
                      location.pathname === item.path ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-1 group-hover:opacity-100 group-hover:translate-y-0"
                    )}>
                      {item.label}
                    </span>
                    {location.pathname === item.path && (
                      <motion.div 
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-2 right-2 h-1 bg-brand-primary rounded-t-full shadow-[0_-2px_8px_rgba(38,166,154,0.3)]" 
                      />
                    )}
                  </Link>
                ))}
              </div>

              <div className="h-8 w-[1px] bg-brand-border mx-2 lg:mx-4 hidden sm:block" />

              {isAdmin && (
                <Link
                  to="/admin"
                  className={cn(
                    "flex flex-col items-center justify-center min-w-[64px] lg:min-w-[84px] h-full relative group transition-all",
                    location.pathname === "/admin" ? "text-brand-primary" : "text-gray-400 hover:text-brand-primary"
                  )}
                >
                  <div className="relative p-1.5 rounded-xl group-hover:bg-brand-primary/5 transition-colors">
                    <Shield className={cn("w-6 h-6", location.pathname === "/admin" && "stroke-[2.5px]")} />
                  </div>
                  <span className={cn(
                    "text-[10px] font-bold uppercase tracking-[0.05em] mt-1 hidden lg:block transition-all duration-200",
                    location.pathname === "/admin" ? "opacity-100 transform translate-y-0" : "opacity-0 transform translate-y-1 group-hover:opacity-100 group-hover:translate-y-0"
                  )}>
                    Admin
                  </span>
                  {location.pathname === "/admin" && (
                    <motion.div 
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-2 right-2 h-1 bg-brand-primary rounded-t-full shadow-[0_-2px_8px_rgba(38,166,154,0.3)]" 
                    />
                  )}
                </Link>
              )}

              <div className="relative group ml-2 lg:ml-4">
                <button className="flex items-center space-x-2 p-1 pr-3 rounded-full border border-brand-border hover:bg-brand-bg hover:border-brand-primary/30 transition-all duration-200">
                  <UserAvatar 
                    src={user.photoURL} 
                    name={user.displayName} 
                    uid={user.uid}
                    size="sm"
                    className="ring-2 ring-transparent group-hover:ring-brand-primary/20 transition-all"
                  />
                  <ChevronDown className="w-4 h-4 text-gray-400 group-hover:text-brand-primary transition-colors" />
                </button>
                
                {/* Dropdown */}
                <div className="absolute top-full right-0 mt-2 w-56 bg-white border border-brand-border rounded-2xl shadow-xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all transform origin-top-right scale-95 group-hover:scale-100 py-2 z-50">
                  <div className="px-4 py-3 border-b border-brand-border mb-2">
                    <p className="text-sm font-bold text-brand-dark truncate">{user.displayName || "User"}</p>
                    <p className="text-xs text-gray-500 truncate">{user.email}</p>
                  </div>
                  <Link to={`/profile/${user.uid}`} className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-600 hover:bg-brand-bg hover:text-brand-primary transition-colors">
                    <UserIcon className="w-4 h-4" />
                    <span>View Profile</span>
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
