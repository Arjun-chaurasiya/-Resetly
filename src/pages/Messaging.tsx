import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { User } from "firebase/auth";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  doc, 
  addDoc, 
  serverTimestamp,
  orderBy,
  limit,
  getDocs,
  updateDoc,
  writeBatch,
  setDoc,
  deleteDoc
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import UserAvatar from "../components/UserAvatar";
import { 
  Search, 
  MoreHorizontal, 
  Edit, 
  Send, 
  User as UserIcon,
  Image as ImageIcon,
  Paperclip,
  Smile,
  Loader2,
  ArrowLeft,
  MessageSquare
} from "lucide-react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { MessagingSkeleton } from "../components/Skeleton";

interface Props {
  user: User;
}

export default function Messaging({ user }: Props) {
  const { userId } = useParams();
  const [connections, setConnections] = useState<any[]>([]);
  const [activeConnection, setActiveConnection] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const filteredConnections = connections.filter(conn => 
    conn.otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    // Fetch accepted connections
    const connectionsQuery = query(
      collection(db, "connections"),
      where("users", "array-contains", user.uid),
      where("status", "==", "accepted")
    );

    const unsubConnections = onSnapshot(connectionsQuery, async (snapshot) => {
      const fetchedConnections = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // Fetch user details for each connection
      const connectionsWithDetails = await Promise.all(fetchedConnections.map(async (conn: any) => {
        try {
          const otherUserId = conn.users.find((id: string) => id !== user.uid);
          const userSnapshot = await getDocs(query(collection(db, "users"), where("__name__", "==", otherUserId)));
          const otherUser = userSnapshot.docs[0]?.data();
          return { ...conn, otherUser, otherUserId };
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, "users");
          return { ...conn, otherUserId: conn.users.find((id: string) => id !== user.uid) };
        }
      }));

      setConnections(connectionsWithDetails);
      
      // If userId is provided in URL, set that connection as active
      if (userId) {
        const targetConn = connectionsWithDetails.find(c => c.otherUserId === userId);
        if (targetConn) {
          setActiveConnection(targetConn);
        }
      } else if (connectionsWithDetails.length > 0 && !activeConnection) {
        setActiveConnection(connectionsWithDetails[0]);
      }
      setLoading(false);
    }, (err) => {
      setError("Failed to load connections.");
      handleFirestoreError(err, OperationType.LIST, "connections");
    });

    return () => unsubConnections();
  }, [user.uid, userId]);

  useEffect(() => {
    if (!activeConnection) return;

    const messagesQuery = query(
      collection(db, "messages"),
      where("connectionId", "==", activeConnection.id),
      where("participants", "array-contains", user.uid),
      orderBy("createdAt", "asc"),
      limit(100)
    );

    const unsubMessages = onSnapshot(messagesQuery, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      scrollToBottom();
    }, (err) => {
      setError("Failed to load messages.");
      handleFirestoreError(err, OperationType.LIST, "messages");
    });

    return () => unsubMessages();
  }, [activeConnection]);

  useEffect(() => {
    if (!activeConnection || messages.length === 0) return;

    const unreadMessages = messages.filter(msg => msg.receiverId === user.uid && !msg.read);
    if (unreadMessages.length > 0) {
      const markAsRead = async () => {
        try {
          const batch = writeBatch(db);
          unreadMessages.forEach(msg => {
            batch.update(doc(db, "messages", msg.id), { read: true });
          });
          await batch.commit();
        } catch (err) {
          console.error("Error marking messages as read:", err);
        }
      };
      markAsRead().catch(err => console.error("Error in markAsRead:", err));
    }
  }, [activeConnection, messages, user.uid]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const seedSampleChat = async () => {
    try {
      setLoading(true);
      const dummyUserId = "dummy_user_123";
      
      // 1. Create dummy user if not exists
      await addDoc(collection(db, "users"), {
        uid: dummyUserId,
        name: "Badal Agrawal",
        bio: "Habit coach and mindfulness enthusiast.",
        profileImage: "https://picsum.photos/seed/badal/200/200",
        isAnonymousDefault: false,
        createdAt: serverTimestamp()
      });

      // 2. Create accepted connection
      const connRef = await addDoc(collection(db, "connections"), {
        users: [user.uid, dummyUserId],
        status: "accepted",
        initiatedBy: dummyUserId,
        createdAt: serverTimestamp()
      });

      // 3. Add initial messages
      const initialMessages = [
        {
          connectionId: connRef.id,
          senderId: dummyUserId,
          receiverId: user.uid,
          participants: [user.uid, dummyUserId],
          content: "Hi there! I saw your recent post about habit building. I'd love to connect and share some tips.",
          read: true,
          createdAt: serverTimestamp()
        },
        {
          connectionId: connRef.id,
          senderId: user.uid,
          receiverId: dummyUserId,
          participants: [user.uid, dummyUserId],
          content: "Hello Badal! Thanks for reaching out. I'm always looking for new ways to stay consistent. What's your top tip?",
          read: true,
          createdAt: serverTimestamp()
        },
        {
          connectionId: connRef.id,
          senderId: dummyUserId,
          receiverId: user.uid,
          participants: [user.uid, dummyUserId],
          content: "My #1 tip is to start so small it's impossible to fail. Like doing just 1 pushup or reading 1 page. Consistency first, intensity later!",
          read: true,
          createdAt: serverTimestamp()
        }
      ];

      for (const msg of initialMessages) {
        await addDoc(collection(db, "messages"), msg);
      }

      alert("Sample chat seeded successfully! You can now start messaging Badal.");
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, "seeding");
      setError("Failed to seed sample chat. You may need to connect with someone manually.");
    } finally {
      setLoading(false);
    }
  };

  const [isOtherTyping, setIsOtherTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!activeConnection) {
      setIsOtherTyping(false);
      return;
    }

    const typingRef = doc(db, "typing", activeConnection.id);
    const unsub = onSnapshot(typingRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const otherUserId = activeConnection.otherUserId;
        const lastTypedAt = data[otherUserId];
        
        if (lastTypedAt) {
          const now = Date.now();
          const lastTime = lastTypedAt.toMillis ? lastTypedAt.toMillis() : lastTypedAt;
          if (now - lastTime < 5000) {
            setIsOtherTyping(true);
            return;
          }
        }
      }
      setIsOtherTyping(false);
    }, (err) => handleFirestoreError(err, OperationType.GET, `typing/${activeConnection.id}`));

    return () => unsub();
  }, [activeConnection]);

  const handleTyping = async () => {
    if (!activeConnection) return;

    const typingRef = doc(db, "typing", activeConnection.id);
    await setDoc(typingRef, {
      [user.uid]: serverTimestamp()
    }, { merge: true });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(async () => {
      await setDoc(typingRef, {
        [user.uid]: null
      }, { merge: true });
    }, 3000);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConnection || sending) return;

    try {
      setSending(true);
      await addDoc(collection(db, "messages"), {
        connectionId: activeConnection.id,
        senderId: user.uid,
        receiverId: activeConnection.otherUserId,
        participants: [user.uid, activeConnection.otherUserId],
        content: newMessage.trim(),
        read: false,
        createdAt: serverTimestamp()
      });

      // Create notification for receiver
      await addDoc(collection(db, "notifications"), {
        userId: activeConnection.otherUserId,
        senderId: user.uid,
        senderName: user.displayName || "Someone",
        type: "message",
        content: "sent you a message",
        read: false,
        createdAt: serverTimestamp(),
        connectionId: activeConnection.id
      });

      setNewMessage("");
      setError(null);
    } catch (err: any) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError("Failed to send message. Please try again.");
      handleFirestoreError(err, OperationType.CREATE, "messages");
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      alert(`File upload functionality for "${file.name}" would be integrated with Firebase Storage here.`);
    }
  };

  const addEmoji = (emoji: string) => {
    setNewMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  if (loading) {
    return <MessagingSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-6 h-[calc(100vh-120px)]">
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md flex justify-between items-center">
          <span className="text-sm">{error}</span>
          <button onClick={() => setError(null)} className="text-red-700 hover:text-red-900 font-bold">×</button>
        </div>
      )}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 h-full flex overflow-hidden relative">
        {/* Left: Connection List */}
        <div className={cn(
          "w-full md:w-1/3 border-r border-gray-200 flex flex-col transition-all duration-300",
          activeConnection ? "hidden md:flex" : "flex"
        )}>
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-bold text-gray-900">Messaging</h2>
            <div className="flex items-center space-x-2">
              <MoreHorizontal className="w-5 h-5 text-gray-500 cursor-pointer" />
              <Edit className="w-5 h-5 text-gray-500 cursor-pointer" />
            </div>
          </div>
          <div className="p-4 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search messages" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-brand-primary"
              />
            </div>
          </div>
          <div className="flex-grow overflow-y-auto custom-scrollbar min-h-0">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin text-brand-primary" />
              </div>
            ) : filteredConnections.length > 0 ? (
              filteredConnections.map((conn) => (
                <div 
                  key={conn.id} 
                  onClick={() => {
                    setActiveConnection(conn);
                    setError(null);
                  }}
                  className={`p-4 flex items-center space-x-3 cursor-pointer hover:bg-gray-50 transition-colors ${activeConnection?.id === conn.id ? 'bg-brand-bg border-l-4 border-brand-primary' : ''}`}
                >
                  <UserAvatar 
                    src={conn.otherUser?.profileImage} 
                    name={conn.otherUser?.name} 
                    uid={conn.otherUserId}
                    size="lg"
                  />
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-gray-900 truncate">{conn.otherUser?.name || "Anonymous User"}</h3>
                      <span className="text-xs text-gray-500">Just now</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate">Click to start messaging</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center space-y-4">
                <p className="text-gray-500 text-sm">No connections yet. Connect with people to start messaging.</p>
                <button 
                  onClick={seedSampleChat}
                  className="px-4 py-2 bg-linkedin-blue text-white rounded-full text-xs font-bold hover:bg-linkedin-blue-hover transition-colors"
                >
                  Seed Sample Chat
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Chat Window */}
        <div className={cn(
          "flex-grow flex flex-col bg-white transition-all duration-300",
          !activeConnection ? "hidden md:flex" : "flex"
        )}>
          {activeConnection ? (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center justify-between relative">
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setActiveConnection(null)}
                    className="md:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <ArrowLeft className="w-5 h-5 text-gray-500" />
                  </button>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">{activeConnection.otherUser?.name || "Anonymous User"}</h3>
                    <p className="text-xs text-gray-500">Active now</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button 
                    onClick={() => setShowMenu(!showMenu)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <MoreHorizontal className="w-5 h-5 text-gray-500 cursor-pointer" />
                  </button>
                  {showMenu && (
                    <div className="absolute right-4 top-14 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                      <Link 
                        to={`/profile/${activeConnection.otherUserId}`}
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowMenu(false)}
                      >
                        View Profile
                      </Link>
                      <button 
                        className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => {
                          alert("Reported user");
                          setShowMenu(false);
                        }}
                      >
                        Report
                      </button>
                      <button 
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                        onClick={() => {
                          alert("Blocked user");
                          setShowMenu(false);
                        }}
                      >
                        Block
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-grow overflow-y-auto p-4 space-y-4 custom-scrollbar min-h-0">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.senderId === user.uid ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-lg text-sm ${msg.senderId === user.uid ? 'bg-linkedin-blue text-white rounded-tr-none' : 'bg-gray-100 text-gray-900 rounded-tl-none'}`}>
                      <p>{msg.content}</p>
                      <p className={`text-[10px] mt-1 ${msg.senderId === user.uid ? 'text-blue-100' : 'text-gray-400'}`}>
                        {msg.createdAt ? formatDistanceToNow(msg.createdAt.toDate(), { addSuffix: true }) : "Just now"}
                      </p>
                    </div>
                  </div>
                ))}
                {isOtherTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-100 text-gray-400 p-2 rounded-lg text-[10px] font-bold animate-pulse">
                      {activeConnection.otherUserName} is typing...
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
              <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100">
                <div className="bg-gray-100 rounded-lg p-2">
                  <textarea 
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      handleTyping().catch(err => console.error("Error in handleTyping:", err));
                    }}
                    placeholder="Write a message..."
                    className="w-full bg-transparent border-none focus:ring-0 text-sm resize-none h-20"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                  />
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center space-x-3 text-gray-500 relative">
                      <input 
                        type="file" 
                        ref={imageInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        onChange={handleFileUpload}
                      />
                      <ImageIcon 
                        className="w-5 h-5 cursor-pointer hover:text-brand-primary transition-colors" 
                        onClick={() => imageInputRef.current?.click()}
                      />
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        onChange={handleFileUpload}
                      />
                      <Paperclip 
                        className="w-5 h-5 cursor-pointer hover:text-brand-primary transition-colors" 
                        onClick={() => fileInputRef.current?.click()}
                      />
                      <div className="relative">
                        <Smile 
                          className="w-5 h-5 cursor-pointer hover:text-brand-primary transition-colors" 
                          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        />
                        {showEmojiPicker && (
                          <div className="absolute bottom-8 left-0 bg-white border border-gray-200 rounded-lg shadow-xl p-2 flex gap-2 z-50">
                            {['😊', '👍', '❤️', '🙌', '🔥', '✨'].map(emoji => (
                              <button 
                                key={emoji} 
                                onClick={() => addEmoji(emoji)}
                                className="hover:scale-125 transition-transform"
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <button 
                      type="submit"
                      disabled={!newMessage.trim() || sending}
                      className="px-4 py-1 bg-brand-primary text-white font-bold rounded-full hover:bg-brand-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
                    >
                      {sending && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-gray-500 space-y-4">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                <Send className="w-10 h-10 text-gray-400" />
              </div>
              <p className="text-sm">Select a connection to start messaging</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
