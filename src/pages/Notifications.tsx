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
  serverTimestamp
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import UserAvatar from "../components/UserAvatar";
import { 
  Bell, 
  Heart, 
  MessageSquare, 
  UserPlus, 
  Users,
  Zap,
  Handshake,
  MoreHorizontal,
  Check,
  X,
  ArrowRight,
  Trash2
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

interface Props {
  user: User;
}

export default function Notifications({ user }: Props) {
  const navigate = useNavigate();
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

  const handleNotificationClick = async (notif: any) => {
    // Mark as read if not already
    if (!notif.read) {
      try {
        await updateDoc(doc(db, "notifications", notif.id), {
          read: true
        });
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }

    // Redirect based on type
    switch (notif.type) {
      case "support":
      case "strong":
      case "relate":
      case "like":
      case "comment":
        if (notif.postId) navigate(`/post/${notif.postId}`);
        break;
      case "connection":
        if (notif.content.includes('accepted')) {
          navigate(`/profile/${notif.senderId}`);
        } else {
          navigate("/mynetwork");
        }
        break;
      case "follow":
        navigate(`/profile/${notif.senderId}`);
        break;
      case "message":
        navigate(`/messaging/${notif.senderId}`);
        break;
      default:
        break;
    }
  };

  const handleAccept = async (e: React.MouseEvent, notif: any) => {
    e.stopPropagation();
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
      toast.success("Connection request accepted!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `connections/${notif.connectionId}`);
    }
  };

  const handleDecline = async (e: React.MouseEvent, notif: any) => {
    e.stopPropagation();
    try {
      if (notif.connectionId) {
        await deleteDoc(doc(db, "connections", notif.connectionId));
      }
      await deleteDoc(doc(db, "notifications", notif.id));
      toast.success("Connection request declined.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notifications/${notif.id}`);
    }
  };

  const handleDelete = async (e: React.MouseEvent, notifId: string) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "notifications", notifId));
      toast.success("Notification deleted");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notifications/${notifId}`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "support": return <Heart className="w-4 h-4 text-red-500 fill-current" />;
      case "strong": return <Zap className="w-4 h-4 text-amber-500 fill-current" />;
      case "relate": return <Handshake className="w-4 h-4 text-brand-primary fill-current" />;
      case "like": return <Heart className="w-4 h-4 text-red-500 fill-current" />;
      case "comment": return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case "connection": return <UserPlus className="w-4 h-4 text-green-500" />;
      case "follow": return <Users className="w-4 h-4 text-purple-500" />;
      case "message": return <MessageSquare className="w-4 h-4 text-brand-primary" />;
      default: return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-brand-dark">Notifications</h1>
          <p className="text-gray-500 font-medium mt-1">Stay updated with your community activity.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={async () => {
              try {
                const unread = notifications.filter(n => !n.read);
                await Promise.all(unread.map(n => updateDoc(doc(db, "notifications", n.id), { read: true })));
                toast.success("All marked as read");
              } catch (err) {
                console.error("Error marking all as read:", err);
                toast.error("Failed to mark all as read");
              }
            }}
            className="px-4 py-2 text-xs font-bold text-brand-primary hover:bg-brand-primary/5 rounded-xl transition-colors"
          >
            Mark all as read
          </button>
        </div>
      </div>

      <div className="card-resetly overflow-hidden">
        {loading ? (
          <div className="divide-y divide-brand-border">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="p-6 flex items-start space-x-4 animate-pulse">
                <div className="w-12 h-12 rounded-2xl bg-brand-bg flex-shrink-0" />
                <div className="flex-grow space-y-3">
                  <div className="h-4 w-2/3 bg-brand-bg rounded-lg" />
                  <div className="h-3 w-24 bg-brand-bg rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length > 0 ? (
          <div className="divide-y divide-brand-border">
            {notifications.map((notif) => (
              <div 
                key={notif.id} 
                onClick={() => handleNotificationClick(notif).catch(err => console.error("Notification click error:", err))}
                className={`p-6 flex items-start space-x-4 hover:bg-brand-bg transition-all cursor-pointer relative group ${!notif.read ? 'bg-brand-primary/[0.02]' : ''}`}
              >
                {!notif.read && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-brand-primary rounded-r-full" />
                )}
                
                <div className="relative shrink-0">
                  <UserAvatar 
                    src={notif.senderPhoto} 
                    name={notif.senderName} 
                    uid={notif.senderId}
                    size="md"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white rounded-full shadow-sm flex items-center justify-center border border-brand-border">
                    {getIcon(notif.type)}
                  </div>
                </div>

                <div className="flex-grow min-w-0">
                  <div className="flex flex-col">
                    <p className="text-sm text-brand-dark leading-relaxed">
                      <span className="font-bold hover:text-brand-primary transition-colors">{notif.senderName}</span>
                      <span className="text-gray-600 ml-1.5">{notif.content}</span>
                    </p>
                    
                    <div className="flex items-center space-x-3 mt-1.5">
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                      </span>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 bg-brand-primary rounded-full" />
                      )}
                    </div>

                    {notif.type === 'connection' && notif.content.includes('received one connection request') && !notif.read && (
                      <div className="flex items-center space-x-3 mt-4">
                        <button 
                          onClick={(e) => handleAccept(e, notif)}
                          className="px-5 py-2 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-primary/90 shadow-lg shadow-brand-primary/20 flex items-center space-x-2 transition-all"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept</span>
                        </button>
                        <button 
                          onClick={(e) => handleDecline(e, notif)}
                          className="px-5 py-2 border border-brand-border text-gray-500 text-xs font-bold rounded-xl hover:bg-gray-50 flex items-center space-x-2 transition-all"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-end space-y-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <button 
                    onClick={(e) => handleDelete(e, notif.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Delete notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleNotificationClick(notif).catch(err => console.error("Notification click error:", err))}
                    className="p-2 text-brand-primary bg-brand-primary/5 rounded-lg hover:bg-brand-primary hover:text-white transition-all shadow-sm"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-24 text-center px-6">
            <div className="w-24 h-24 bg-brand-bg rounded-[32px] flex items-center justify-center mx-auto mb-8">
              <Bell className="w-10 h-10 text-brand-primary/30" />
            </div>
            <h3 className="text-2xl font-bold text-brand-dark mb-2">All caught up!</h3>
            <p className="text-gray-500 font-medium max-w-xs mx-auto">When you have new notifications, they'll appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
