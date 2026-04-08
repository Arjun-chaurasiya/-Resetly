import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  orderBy, 
  limit,
  updateDoc,
  doc,
  deleteDoc,
  addDoc,
  serverTimestamp,
  getDoc
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import UserAvatar from "../components/UserAvatar";
import { 
  Bell, 
  Heart, 
  Shield,
  MessageSquare, 
  UserPlus, 
  Users,
  Zap,
  Handshake,
  Loader2,
  MoreHorizontal,
  Check,
  X
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link } from "react-router-dom";
import { NotificationSkeleton } from "../components/Skeleton";

interface Props {
  user: User;
}

export default function Notifications({ user }: Props) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const notificationsQuery = query(
      collection(db, "notifications"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc"),
      limit(50)
    );

    const unsub = onSnapshot(notificationsQuery, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "notifications"));

    return () => unsub();
  }, [user.uid]);

  const handleAccept = async (notif: any) => {
    try {
      if (!notif.connectionId) return;
      
      await updateDoc(doc(db, "connections", notif.connectionId), {
        status: "accepted"
      });

      // Mark notification as read
      await updateDoc(doc(db, "notifications", notif.id), {
        read: true
      });

      // Create notification for the user who initiated the request
      await addDoc(collection(db, "notifications"), {
        userId: notif.senderId,
        senderId: user.uid,
        senderName: user.displayName || "Someone",
        senderPhoto: user.photoURL || null,
        type: "connection",
        content: "accepted your connection request",
        read: false,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `connections/${notif.connectionId}`);
    }
  };

  const handleDecline = async (notif: any) => {
    try {
      if (notif.connectionId) {
        await deleteDoc(doc(db, "connections", notif.connectionId));
      }
      // Mark notification as read or delete it
      await deleteDoc(doc(db, "notifications", notif.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notifications/${notif.id}`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "support": return <Heart className="w-5 h-5 text-red-500 fill-current" />;
      case "strong": return <Zap className="w-5 h-5 text-amber-500 fill-current" />;
      case "relate": return <Handshake className="w-5 h-5 text-brand-primary fill-current" />;
      case "like": return <Heart className="w-5 h-5 text-red-500 fill-current" />;
      case "comment": return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case "connection": return <UserPlus className="w-5 h-5 text-green-500" />;
      case "follow": return <Users className="w-5 h-5 text-purple-500" />;
      case "message": return <MessageSquare className="w-5 h-5 text-brand-primary" />;
      default: return <Bell className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Left Sidebar */}
        <div className="md:col-span-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h2 className="font-bold text-gray-900">Notifications</h2>
            </div>
            <div className="p-4 space-y-4">
              <p className="text-sm text-gray-600">Stay updated with your network activity.</p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="md:col-span-9">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-100">
            {loading ? (
              <div className="divide-y divide-brand-border">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="p-6 flex items-start space-x-4">
                    <div className="animate-pulse w-12 h-12 rounded-xl bg-gray-200/60 flex-shrink-0" />
                    <div className="flex-grow space-y-2">
                      <div className="animate-pulse h-4 w-full bg-gray-200/60 rounded-md" />
                      <div className="animate-pulse h-3 w-24 bg-gray-200/60 rounded-md" />
                    </div>
                  </div>
                ))}
              </div>
            ) : notifications.length > 0 ? (
              notifications.map((notif) => (
                <div key={notif.id} className={`p-4 flex items-start space-x-4 hover:bg-gray-50 transition-colors ${!notif.read ? 'bg-blue-50/50' : ''}`}>
                  <UserAvatar 
                    src={notif.senderPhoto} 
                    name={notif.senderName} 
                    uid={notif.senderId}
                    size="md"
                  />
                  <div className="mt-1">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-grow">
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-bold">{notif.senderName}</span> {notif.content}
                        </p>
                        {notif.type === 'connection' && notif.content.includes('received one connection request') && (
                          <Link to="/mynetwork" className="text-xs text-linkedin-blue font-bold hover:underline block mt-1">
                            View Request
                          </Link>
                        )}
                        <span className="text-xs text-gray-500">
                          {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                        </span>
                        
                        {notif.type === 'connection' && notif.content.includes('received one connection request') && !notif.read && (
                          <div className="flex items-center space-x-2 mt-3">
                            <button 
                              onClick={() => handleAccept(notif)}
                              className="px-4 py-1 bg-linkedin-blue text-white text-xs font-bold rounded-full hover:bg-linkedin-blue/90 flex items-center space-x-1"
                            >
                              <Check className="w-3 h-3" />
                              <span>Accept</span>
                            </button>
                            <button 
                              onClick={() => handleDecline(notif)}
                              className="px-4 py-1 border border-gray-300 text-gray-600 text-xs font-bold rounded-full hover:bg-gray-50 flex items-center space-x-1"
                            >
                              <X className="w-3 h-3" />
                              <span>Decline</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-12 text-center space-y-4">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                  <Bell className="w-10 h-10 text-gray-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold text-gray-900">No notifications yet</h3>
                  <p className="text-gray-500 text-sm">When you have new notifications, they'll appear here.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
