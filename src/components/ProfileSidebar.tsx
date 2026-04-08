import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { Link } from "react-router-dom";
import UserAvatar from "./UserAvatar";
import { User as UserIcon, Bookmark, SquarePlus, Users } from "lucide-react";
import { collection, query, where, getCountFromServer, doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

interface Props {
  user: User;
}

export default function ProfileSidebar({ user }: Props) {
  const [followerCount, setFollowerCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const [connectionCount, setConnectionCount] = useState(0);
  const [postCount, setPostCount] = useState(0);
  const [daysActive, setDaysActive] = useState(0);

  useEffect(() => {
    if (!user) return;

    const fetchCounts = async () => {
      try {
        const followersQuery = query(collection(db, "follows"), where("followingId", "==", user.uid));
        const followingQuery = query(collection(db, "follows"), where("followerId", "==", user.uid));
        const connectionsQuery = query(
          collection(db, "connections"),
          where("users", "array-contains", user.uid),
          where("status", "==", "accepted")
        );
        const postsQuery = query(collection(db, "posts"), where("userId", "==", user.uid));
        
        const [followersSnapshot, followingSnapshot, connectionsSnapshot, postsSnapshot] = await Promise.all([
          getCountFromServer(followersQuery),
          getCountFromServer(followingQuery),
          getCountFromServer(connectionsQuery),
          getCountFromServer(postsQuery)
        ]);

        setFollowerCount(followersSnapshot.data().count);
        setFollowingCount(followingSnapshot.data().count);
        setConnectionCount(connectionsSnapshot.data().count);
        setPostCount(postsSnapshot.data().count);

        // Calculate days active
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const createdAt = userDoc.data().createdAt?.toDate();
          if (createdAt) {
            const diffTime = Math.abs(new Date().getTime() - createdAt.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDaysActive(diffDays || 1); // Minimum 1 day
          }
        }
      } catch (error) {
        console.error("Error fetching user stats:", error);
      }
    };

    fetchCounts();
  }, [user]);

  return (
    <div className="space-y-4">
      <div className="card-resetly overflow-hidden">
        <div className="h-16 gradient-brand relative">
          <div className="absolute -bottom-8 left-4">
            <UserAvatar 
              src={user?.photoURL} 
              name={user?.displayName} 
              uid={user?.uid}
              size="lg"
              className="w-16 h-16 rounded-xl border-4 border-white shadow-sm"
            />
          </div>
        </div>
        <div className="pt-10 pb-4 px-4">
          <h2 className="text-lg font-bold text-brand-dark truncate">{user?.displayName || "User"}</h2>
          <p className="text-xs text-gray-500 font-medium italic">One day at a time.</p>
          
          <div className="mt-4 pt-4 border-t border-brand-border grid grid-cols-2 gap-2">
            <div className="text-center border-r border-brand-border">
              <p className="text-base font-bold text-brand-primary">{daysActive}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Days Active</p>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-brand-primary">{postCount}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Posts</p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-brand-border grid grid-cols-2 gap-2">
            <div className="text-center border-r border-brand-border">
              <p className="text-base font-bold text-brand-primary">{followerCount}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-base font-bold text-brand-primary">{followingCount}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Following</p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-brand-border">
            <div className="text-center">
              <p className="text-base font-bold text-brand-primary">{connectionCount}</p>
              <p className="text-[9px] font-bold uppercase tracking-widest text-gray-400">Connections</p>
            </div>
          </div>
        </div>
        <div className="px-4 pb-4">
          <Link 
            to={`/profile/${user?.uid}`}
            className="block w-full py-2 text-center text-[10px] font-bold text-brand-primary hover:bg-brand-bg rounded-lg transition-colors border border-brand-border uppercase tracking-widest"
          >
            My Journey
          </Link>
        </div>
      </div>

      <div className="card-resetly p-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-brand-sand mb-4">Trending Tags</h3>
        <div className="flex flex-wrap gap-2">
          {["mindfulness", "sobriety", "growth", "community", "health"].map(tag => (
            <span key={tag} className="px-3 py-1 bg-brand-bg border border-brand-border rounded-full text-xs text-gray-600 hover:border-brand-primary hover:text-brand-primary cursor-pointer transition-colors">
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
