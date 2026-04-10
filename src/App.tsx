import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDocFromServer } from "firebase/firestore";
import { auth, db } from "./lib/firebase";
import firebaseConfig from "../firebase-applet-config.json";
import ErrorBoundary from "./components/ErrorBoundary";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import MyNetwork from "./pages/MyNetwork";
import Messaging from "./pages/Messaging";
import Events from "./pages/Events";
import Pages from "./pages/Pages";
import PageDetail from "./pages/PageDetail";
import PostDetail from "./pages/PostDetail";
import Landing from "./pages/Landing";
import About from "./pages/About";
import CommunityGuidelines from "./pages/CommunityGuidelines";
import HelpCenter from "./pages/HelpCenter";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Notifications from "./pages/Notifications";
import AdminLogin from "./pages/AdminLogin";
import { Toaster, toast } from "react-hot-toast";
import Navbar from "./components/Navbar";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Global error listener for unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      console.error("Unhandled promise rejection:", reason);
      
      // Extract error message
      let message = "An unexpected error occurred.";
      if (typeof reason === 'string') message = reason;
      else if (reason instanceof Error) message = reason.message;
      else if (reason && typeof reason === 'object' && 'message' in reason) message = String(reason.message);
      else if (reason) message = JSON.stringify(reason);

      // Handle Firestore permission errors specifically
      if (message.includes('permission-denied') || message.includes('Missing or insufficient permissions')) {
        toast.error("You don't have permission to perform this action.", { id: 'permission-error' });
      } else if (message.includes('offline') || message.includes('unavailable')) {
        toast.error("Network connection issue. Please check your internet.", { id: 'network-error' });
      } else {
        // Only show toast for non-benign errors
        if (!message.includes('user-cancelled') && !message.includes('popup-closed-by-user')) {
          toast.error(message, { id: 'global-error' });
        }
      }
    };

    window.addEventListener("unhandledrejection", handleUnhandledRejection);
    return () => window.removeEventListener("unhandledrejection", handleUnhandledRejection);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        setUser(user);
        if (user) {
          const userEmail = user.email?.toLowerCase();
          // Immediate check for hardcoded admin email to prevent UI flicker
          if (userEmail === "arjunkmr1997@gmail.com") {
            setIsAdmin(true);
          }

          try {
            // Check for admin role in Firestore
            const userDoc = await getDocFromServer(doc(db, "users", user.uid));
            if (userDoc.exists() && userDoc.data().role === "admin") {
              setIsAdmin(true);
            } else if (userEmail === "arjunkmr1997@gmail.com") {
              setIsAdmin(true);
            } else {
              // Only set to false if it's not the hardcoded admin
              if (userEmail !== "arjunkmr1997@gmail.com") {
                setIsAdmin(false);
              }
            }
          } catch (error) {
            console.error("Error checking admin status:", error);
            // Fallback to email check if Firestore fails
            if (userEmail === "arjunkmr1997@gmail.com") {
              setIsAdmin(true);
            } else {
              setIsAdmin(false);
            }
          }
        } else {
          setIsAdmin(false);
        }
      } catch (err) {
        console.error("Fatal error in auth state change:", err);
      } finally {
        setLoading(false);
      }
    });

    // Test connection
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        console.log("Firestore connection successful.");
      } catch (error) {
        if (error instanceof Error && (error.message.includes('the client is offline') || error.message.includes('unavailable'))) {
          console.error("Firestore connection failed. This may be due to an incorrect database ID or network restrictions. Current Database ID: " + firebaseConfig.firestoreDatabaseId);
        }
      }
    };
    testConnection();

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-bg">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 gradient-brand rounded-[32px] flex items-center justify-center shadow-2xl shadow-brand-primary/20 animate-bounce">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-12 h-12">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                <circle cx="12" cy="11" r="1.5" fill="white" />
                <path d="M15 9l4-4m0 0h-3m3 0v3" />
              </svg>
            </div>
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-2 bg-brand-dark/10 rounded-full blur-md animate-pulse" />
          </div>
          <div className="mt-12 flex flex-col items-center space-y-3">
            <h2 className="text-3xl font-extrabold text-brand-dark tracking-tighter">Resetly</h2>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 bg-brand-primary rounded-full animate-bounce" />
            </div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] mt-2">One day at a time</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Toaster position="top-right" />
      <Router>
        <div className="min-h-screen bg-[#f3f2f0] flex flex-col">
          {user && <Navbar user={user} isAdmin={isAdmin} />}
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={user ? <Home user={user} /> : <Landing />} />
              <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
              <Route path="/profile/:userId" element={user ? <Profile currentUser={user} /> : <Navigate to="/login" />} />
              <Route path="/mynetwork" element={user ? <MyNetwork user={user} /> : <Navigate to="/login" />} />
              <Route path="/messaging" element={user ? <Messaging user={user} /> : <Navigate to="/login" />} />
              <Route path="/messaging/:userId" element={user ? <Messaging user={user} /> : <Navigate to="/login" />} />
              <Route path="/events" element={user ? <Events user={user} isAdmin={isAdmin} /> : <Navigate to="/login" />} />
              <Route path="/pages" element={user ? <Pages user={user} /> : <Navigate to="/login" />} />
              <Route path="/pages/:pageId" element={user ? <PageDetail user={user} /> : <Navigate to="/login" />} />
              <Route path="/post/:postId" element={user ? <PostDetail /> : <Navigate to="/login" />} />
              <Route path="/notifications" element={user ? <Notifications user={user} /> : <Navigate to="/login" />} />
              <Route path="/admin" element={isAdmin ? <Admin /> : <Navigate to="/" />} />
              <Route path="/admin-login" element={!user ? <AdminLogin /> : <Navigate to="/admin" />} />
              <Route path="/about" element={<About />} />
              <Route path="/guidelines" element={<CommunityGuidelines />} />
              <Route path="/help" element={<HelpCenter />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />
            </Routes>
          </main>
        </div>
      </Router>
    </ErrorBoundary>
  );
}
