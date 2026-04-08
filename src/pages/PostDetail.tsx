import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, Link, Navigate } from "react-router-dom";
import { User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { auth } from "../lib/firebase";
import PostCard from "../components/PostCard";
import { PostSkeleton } from "../components/Skeleton";
import { ArrowLeft, Home as HomeIcon, AlertCircle } from "lucide-react";
import { cn } from "../lib/utils";

export default function PostDetail() {
  const { postId } = useParams<{ postId: string }>();
  const [searchParams] = useSearchParams();
  const pageId = searchParams.get("pageId");
  
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (u) {
        setIsAdmin(u.email?.toLowerCase() === "arjunkmr1997@gmail.com");
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const fetchPost = async () => {
      if (!postId) return;
      
      try {
        setLoading(true);
        setError(null);
        
        let postDoc;
        if (pageId) {
          postDoc = await getDoc(doc(db, "pages", pageId, "posts", postId));
        } else {
          postDoc = await getDoc(doc(db, "posts", postId));
        }

        if (postDoc.exists()) {
          setPost({ id: postDoc.id, ...postDoc.data() });
        } else {
          setError("Post not found. It may have been deleted or moved.");
        }
      } catch (err) {
        console.error("Error fetching post:", err);
        setError("Failed to load post. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId, pageId]);

  if (!user && !loading) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <Link 
          to="/" 
          className="inline-flex items-center space-x-2 text-gray-500 hover:text-brand-primary transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold">Back to Feed</span>
        </Link>
        <Link 
          to="/" 
          className="p-2 text-gray-400 hover:text-brand-primary hover:bg-brand-bg rounded-xl transition-all"
        >
          <HomeIcon className="w-5 h-5" />
        </Link>
      </div>

      {loading ? (
        <PostSkeleton />
      ) : error ? (
        <div className="card-resetly p-12 text-center space-y-6">
          <div className="w-20 h-20 bg-red-50 rounded-2xl flex items-center justify-center mx-auto text-red-500">
            <AlertCircle className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h3 className="text-2xl font-bold text-brand-dark">Something went wrong</h3>
            <p className="text-gray-500 font-medium max-w-sm mx-auto leading-relaxed">{error}</p>
          </div>
          <Link to="/" className="btn-primary inline-block">
            Return Home
          </Link>
        </div>
      ) : post && user ? (
        <PostCard 
          post={post} 
          currentUser={user} 
          isAdmin={isAdmin} 
        />
      ) : null}
    </div>
  );
}
