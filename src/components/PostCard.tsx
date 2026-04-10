import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  setDoc, 
  doc, 
  deleteDoc,
  getDocs,
  where,
  limit
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import UserAvatar from "./UserAvatar";
import { toast } from "react-hot-toast";
import Modal, { ConfirmModal } from "./Modal";
import { 
  ThumbsUp, 
  Shield, 
  Users, 
  MessageSquare, 
  Repeat2, 
  Send as SendIcon, 
  Trash2, 
  Flag, 
  User as UserIcon,
  Heart,
  Edit2,
  Loader2,
  Share2,
  Zap,
  Handshake,
  MoreVertical,
  ChevronDown,
  XCircle,
  Check
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";

interface Props {
  post: any;
  currentUser: User;
  isAdmin: boolean;
}

const REACTION_TYPES = [
  { id: "support", label: "Support", emoji: "❤️", icon: Heart, color: "text-red-500", tooltip: "Show support and empathy" },
  { id: "strong", label: "Stay Strong", emoji: "💪", icon: Zap, color: "text-amber-500", tooltip: "Encourage strength and motivation" },
  { id: "relate", label: "I Relate", emoji: "🤝", icon: Handshake, color: "text-brand-primary", tooltip: "Show you understand and relate" }
];

export default function PostCard({ post, currentUser, isAdmin }: Props) {
  const [comments, setComments] = useState<any[]>([]);
  const [reactions, setReactions] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [isAnonymousComment, setIsAnonymousComment] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReporting, setIsReporting] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [localSupportCount, setLocalSupportCount] = useState(post.supportCount || 0);
  const [showActions, setShowActions] = useState(false);

  useEffect(() => {
    if (post.isPagePost) {
      setLocalSupportCount(post.supportCount || 0);
    }
  }, [post.supportCount, post.isPagePost]);

  useEffect(() => {
    if (!showComments) return;

    const commentsPath = post.isPagePost 
      ? `pages/${post.pageId}/posts/${post.id}/comments`
      : `posts/${post.id}/comments`;

    const commentsQuery = query(
      collection(db, commentsPath),
      orderBy("createdAt", "asc"),
      limit(50)
    );

    const unsubComments = onSnapshot(commentsQuery, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, commentsPath));

    return () => unsubComments();
  }, [post.id, post.pageId, post.isPagePost, showComments]);

  useEffect(() => {
    if (post.isPagePost) return;

    const reactionsQuery = collection(db, `posts/${post.id}/reactions`);
    const unsubReactions = onSnapshot(reactionsQuery, (snapshot) => {
      setReactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    }, (err) => handleFirestoreError(err, OperationType.LIST, `posts/${post.id}/reactions`));

    return () => unsubReactions();
  }, [post.id, post.isPagePost]);

  const handleDeleteComment = async () => {
    if (!commentToDelete) return;

    const commentsPath = post.isPagePost 
      ? `pages/${post.pageId}/posts/${post.id}/comments`
      : `posts/${post.id}/comments`;

    try {
      setIsDeleting(true);
      await deleteDoc(doc(db, commentsPath, commentToDelete));
      toast.success("Comment deleted");
      setCommentToDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, commentsPath);
    } finally {
      setIsDeleting(false);
    }
  };

  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editCommentContent, setEditCommentContent] = useState("");

  const handleEditComment = async (commentId: string) => {
    if (!editCommentContent.trim()) return;

    const commentsPath = post.isPagePost 
      ? `pages/${post.pageId}/posts/${post.id}/comments`
      : `posts/${post.id}/comments`;

    try {
      await setDoc(doc(db, commentsPath, commentId), {
        content: editCommentContent.trim(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      setEditingCommentId(null);
      setEditCommentContent("");
      toast.success("Comment updated");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, commentsPath);
    }
  };

  const handleSupportPagePost = async () => {
    if (!post.isPagePost || !post.pageId) return;
    try {
      const postRef = doc(db, "pages", post.pageId, "posts", post.id);
      await setDoc(postRef, {
        supportCount: (post.supportCount || 0) + 1
      }, { merge: true });
      setLocalSupportCount(prev => prev + 1);
      toast.success("Supported!");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `pages/${post.pageId}/posts`);
    }
  };

  const handleReaction = async (type: string) => {
    if (post.isPagePost) {
      if (type === "support") {
        handleSupportPagePost().catch(err => console.error("Error in handleSupportPagePost:", err));
      } else {
        toast.success("Only 'Support' is available for page posts right now!");
      }
      return;
    }

    try {
      const reactionId = currentUser.uid;
      const reactionRef = doc(db, `posts/${post.id}/reactions`, reactionId);
      
      const existing = reactions.find(r => r.id === reactionId);
      if (existing && existing.type === type) {
        await deleteDoc(reactionRef);
      } else {
        await setDoc(reactionRef, {
          userId: currentUser.uid,
          postId: post.id,
          type,
          createdAt: serverTimestamp()
        });

        // Create notification for post owner
        if (post.userId !== currentUser.uid) {
          await addDoc(collection(db, "notifications"), {
            userId: post.userId,
            senderId: currentUser.uid,
            senderName: currentUser.displayName || "Someone",
            senderPhoto: currentUser.photoURL || null,
            type, // Use the specific reaction type
            content: `reacted with ${type} to your post: "${post.content.substring(0, 30)}..."`,
            read: false,
            createdAt: serverTimestamp()
          });
        }
      }
    } catch (error) {
      console.error("Error handling reaction:", error);
      toast.error("Failed to update reaction. Please try again.");
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentsPath = post.isPagePost 
      ? `pages/${post.pageId}/posts/${post.id}/comments`
      : `posts/${post.id}/comments`;

    try {
      await addDoc(collection(db, commentsPath), {
        userId: currentUser.uid,
        postId: post.id,
        content: newComment.trim(),
        isAnonymous: isAnonymousComment,
        createdAt: serverTimestamp(),
        authorName: isAnonymousComment ? "Anonymous" : (currentUser.displayName || "User"),
        authorPhoto: isAnonymousComment ? null : currentUser.photoURL
      });

      // Create notification for post owner
      const targetUserId = post.isPagePost ? post.authorId : post.userId;
      if (targetUserId && targetUserId !== currentUser.uid) {
        await addDoc(collection(db, "notifications"), {
          userId: targetUserId,
          senderId: currentUser.uid,
          senderName: isAnonymousComment ? "Anonymous" : (currentUser.displayName || "Someone"),
          senderPhoto: isAnonymousComment ? null : (currentUser.photoURL || null),
          type: "comment",
          content: `commented on your ${post.isPagePost ? "page's " : ""}post: "${post.content.substring(0, 30)}..."`,
          read: false,
          createdAt: serverTimestamp()
        });
      }

      setNewComment("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, commentsPath);
    }
  };

  const handleDeletePost = async () => {
    const postPath = post.isPagePost 
      ? `pages/${post.pageId}/posts`
      : `posts`;

    try {
      setIsDeleting(true);
      await deleteDoc(doc(db, postPath, post.id));
      toast.success("Post deleted");
      setShowDeleteModal(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, postPath);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReport = async () => {
    if (!reportReason.trim()) return;
    try {
      setIsReporting(true);
      await addDoc(collection(db, "reports"), {
        reportedBy: currentUser.uid,
        targetId: post.id,
        type: "post",
        reason: reportReason.trim(),
        createdAt: serverTimestamp()
      });
      toast.success("Report submitted. Thank you for keeping Resetly safe.");
      setShowReportModal(false);
      setReportReason("");
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "reports");
    } finally {
      setIsReporting(false);
    }
  };

  const reactionCounts = reactions.reduce((acc: any, r: any) => {
    acc[r.type] = (acc[r.type] || 0) + 1;
    return acc;
  }, {});

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/post/${post.id}${post.isPagePost ? `?pageId=${post.pageId}` : ''}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'Resetly Post',
        text: post.content.substring(0, 100),
        url: shareUrl,
      }).catch(() => {
        // Fallback to clipboard if share fails or is cancelled
        copyToClipboard(shareUrl);
      });
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast.success("Post link copied to clipboard!");
    }).catch(() => {
      toast.error("Failed to copy link.");
    });
  };

  const myReaction = reactions.find(r => r.userId === currentUser.uid)?.type;

  return (
    <div className="card-resetly mb-6">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link to={post.isAnonymous ? "#" : (post.isPagePost ? `/pages/${post.pageId}` : `/profile/${post.userId}`)} className={cn("flex-shrink-0", post.isAnonymous && "cursor-default")}>
              <UserAvatar 
                src={post.isAnonymous ? null : post.authorPhoto} 
                name={post.isAnonymous ? "Anonymous" : post.authorName} 
                uid={post.isAnonymous ? "anonymous" : (post.isPagePost ? post.pageId : post.userId)}
                size="lg"
                className="rounded-xl"
              />
            </Link>
            <div>
              <div className="flex items-center space-x-2">
                {post.isAnonymous ? (
                  <p className="font-bold text-brand-dark text-base">Anonymous Member</p>
                ) : (
                  <Link to={post.isPagePost ? `/pages/${post.pageId}` : `/profile/${post.userId}`} className="font-bold text-brand-dark text-base hover:text-brand-primary hover:underline transition-colors">
                    {post.authorName}
                  </Link>
                )}
                {post.isAnonymous && (
                  <span className="px-1.5 py-0.5 bg-brand-bg border border-brand-border text-[10px] font-bold text-brand-primary rounded uppercase tracking-widest">Anon</span>
                )}
                {post.isPagePost && (
                  <span className="px-1.5 py-0.5 bg-brand-primary/10 border border-brand-primary/20 text-[10px] font-bold text-brand-primary rounded uppercase tracking-widest">Page</span>
                )}
              </div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                {post.createdAt?.toDate ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "just now"}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1 relative">
            <button onClick={handleShare} className="p-2 text-gray-400 hover:text-brand-primary hover:bg-brand-bg rounded-lg transition-colors" title="Share Post">
              <Share2 className="w-4 h-4" />
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setShowActions(!showActions)} 
                className={cn(
                  "p-2 text-gray-400 hover:text-brand-primary hover:bg-brand-bg rounded-lg transition-colors",
                  showActions && "text-brand-primary bg-brand-bg"
                )}
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              <AnimatePresence>
                {showActions && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setShowActions(false)} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-brand-border z-20 overflow-hidden"
                    >
                      <div className="py-1">
                        <button 
                          onClick={() => {
                            setShowReportModal(true);
                            setShowActions(false);
                          }}
                          className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm font-bold text-gray-600 hover:bg-brand-bg hover:text-brand-primary transition-colors"
                        >
                          <Flag className="w-4 h-4" />
                          <span>Report Post</span>
                        </button>
                        
                        {((post.isPagePost ? post.authorId === currentUser.uid : post.userId === currentUser.uid) || isAdmin) && (
                          <button 
                            onClick={() => {
                              setShowDeleteModal(true);
                              setShowActions(false);
                            }}
                            className="w-full flex items-center space-x-2 px-4 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete Post</span>
                          </button>
                        )}
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        <p className="text-gray-700 text-base leading-relaxed font-medium whitespace-pre-wrap mb-6">
          {post.content}
        </p>

        {/* Reaction Counts Summary */}
        {reactions.length > 0 && (
          <div className="flex items-center space-x-4 mb-6 px-1">
            <div className="flex items-center -space-x-1">
              {REACTION_TYPES.map(rt => {
                const count = reactionCounts[rt.id] || 0;
                if (count === 0) return null;
                return (
                  <motion.div 
                    key={rt.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={cn(
                      "flex items-center justify-center w-6 h-6 rounded-full border-2 border-white shadow-sm",
                      rt.id === "support" ? "bg-red-50" : rt.id === "strong" ? "bg-amber-50" : "bg-brand-bg"
                    )}
                  >
                    <rt.icon className={cn("w-3 h-3 fill-current", rt.color)} />
                  </motion.div>
                );
              })}
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-brand-dark">
                {reactions.length} {reactions.length === 1 ? 'reaction' : 'reactions'}
              </span>
              <div className="h-3 w-px bg-brand-border" />
              <div className="flex items-center space-x-2">
                {REACTION_TYPES.map(rt => {
                  const count = reactionCounts[rt.id] || 0;
                  if (count === 0) return null;
                  return (
                    <span key={rt.id} className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {count} {rt.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Media Display */}
        {post.media && post.media.length > 0 && (
          <div className={cn(
            "mb-6 rounded-2xl overflow-hidden border border-brand-border bg-gray-50 shadow-sm",
            post.media.length === 1 ? "grid-cols-1" : "grid grid-cols-2 gap-2"
          )}>
            {post.media.map((m: any, i: number) => (
              <div key={i} className="relative aspect-video">
                {m.type === 'image' ? (
                  <img src={m.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <video src={m.url} controls className="w-full h-full object-cover" />
                )}
              </div>
            ))}
          </div>
        )}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map((tag: string) => (
              <span key={tag} className="text-brand-primary text-xs font-bold hover:underline cursor-pointer">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-6 border-t border-brand-border">
          <div className="flex items-center w-full gap-2">
            {REACTION_TYPES.map((reaction) => (
              <motion.button 
                key={reaction.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleReaction(reaction.id)}
                title={reaction.tooltip}
                aria-label={reaction.label}
                className={cn(
                  "flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all",
                  (post.isPagePost && reaction.id === "support")
                    ? (localSupportCount > 0 ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : "text-gray-500 hover:bg-brand-bg hover:text-brand-primary")
                    : (myReaction === reaction.id 
                      ? (reaction.id === "support" ? "bg-brand-primary text-white shadow-md shadow-brand-primary/20" : 
                         reaction.id === "strong" ? "bg-amber-500 text-white shadow-md shadow-amber-500/20" : 
                         "bg-brand-dark text-white shadow-md shadow-brand-dark/20")
                      : "text-gray-500 hover:bg-brand-bg hover:text-brand-primary")
                )}
              >
                <reaction.icon className={cn("w-4 h-4", (post.isPagePost && reaction.id === "support" ? localSupportCount > 0 : myReaction === reaction.id) && "fill-current")} />
                <span className="hidden sm:inline">{reaction.label}</span>
                {post.isPagePost && reaction.id === "support" ? (
                  localSupportCount > 0 && <span className="ml-1 opacity-60">({localSupportCount})</span>
                ) : (
                  reactionCounts[reaction.id] > 0 && (
                    <motion.span 
                      key={reactionCounts[reaction.id]}
                      initial={{ scale: 1.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 0.6 }}
                      className="ml-1"
                    >
                      ({reactionCounts[reaction.id]})
                    </motion.span>
                  )
                )}
              </motion.button>
            ))}

            <button 
              onClick={() => setShowComments(!showComments)}
              className={cn(
                "flex-1 flex items-center justify-center space-x-2 py-2.5 rounded-xl text-xs font-bold transition-all",
                showComments ? "bg-brand-primary/10 text-brand-primary" : "text-gray-500 hover:bg-brand-bg hover:text-brand-primary"
              )}
            >
              <MessageSquare className="w-4 h-4" />
              <span className="hidden sm:inline">Comment</span>
              {comments.length > 0 && <span className="ml-1 opacity-60">({comments.length})</span>}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-brand-bg/30 border-t border-brand-border"
          >
            <div className="p-6 space-y-6">
              <form onSubmit={handleAddComment} className="flex items-start space-x-3">
                <UserAvatar 
                  src={currentUser.photoURL} 
                  name={currentUser.displayName} 
                  uid={currentUser.uid}
                  size="sm"
                  className="rounded-lg flex-shrink-0"
                />
                <div className="flex-grow relative">
                  <textarea
                    placeholder="Add a supportive comment..."
                    className="w-full bg-white border border-brand-border rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary transition-all resize-none"
                    rows={1}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                  />
                  <button 
                    type="submit"
                    disabled={!newComment.trim()}
                    className="absolute right-2 bottom-2 p-1.5 text-brand-primary hover:bg-brand-primary hover:text-white rounded-lg transition-all disabled:opacity-50"
                  >
                    <SendIcon className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <div className="space-y-4">
                {comments.map(comment => (
                  <div key={comment.id} className="flex items-start space-x-3 group">
                    <UserAvatar 
                      src={comment.isAnonymous ? null : comment.authorPhoto} 
                      name={comment.isAnonymous ? "Anonymous" : comment.authorName} 
                      uid={comment.isAnonymous ? "anonymous" : comment.userId}
                      size="sm"
                      className="rounded-lg flex-shrink-0"
                    />
                    <div className="flex-grow">
                      <div className="bg-white border border-brand-border rounded-2xl px-4 py-2">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-brand-dark">
                            {comment.isAnonymous ? "Anonymous" : comment.authorName}
                          </span>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">
                              {comment.createdAt?.toDate ? formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true }) : "just now"}
                            </span>
                            {(comment.userId === currentUser.uid || isAdmin) && (
                              <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    setEditingCommentId(comment.id);
                                    setEditCommentContent(comment.content);
                                  }}
                                  className="p-1 text-gray-400 hover:text-brand-primary"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button 
                                  onClick={() => setCommentToDelete(comment.id)}
                                  className="p-1 text-gray-400 hover:text-red-500"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                        {editingCommentId === comment.id ? (
                          <div className="mt-2 space-y-3">
                            <textarea
                              autoFocus
                              className="w-full bg-brand-bg border border-brand-primary/30 rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-primary/10 transition-all resize-none font-medium"
                              value={editCommentContent}
                              onChange={(e) => setEditCommentContent(e.target.value)}
                              rows={2}
                            />
                            <div className="flex justify-end space-x-2">
                              <button 
                                onClick={() => setEditingCommentId(null)}
                                className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-1"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Cancel</span>
                              </button>
                              <button 
                                onClick={() => handleEditComment(comment.id)}
                                className="px-4 py-1.5 bg-brand-primary text-white text-xs font-bold rounded-lg hover:bg-brand-primary/90 transition-all shadow-sm flex items-center space-x-1"
                              >
                                <Check className="w-3 h-3" />
                                <span>Save Changes</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-600 leading-relaxed font-medium">{comment.content}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <ConfirmModal 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeletePost}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmText="Delete"
        type="danger"
        loading={isDeleting}
      />

      <ConfirmModal 
        isOpen={!!commentToDelete}
        onClose={() => setCommentToDelete(null)}
        onConfirm={handleDeleteComment}
        title="Delete Comment"
        message="Are you sure you want to delete this comment?"
        confirmText="Delete"
        type="danger"
        loading={isDeleting}
      />

      <Modal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        title="Report Post"
        footer={
          <>
            <button onClick={() => setShowReportModal(false)} className="px-4 py-2 text-sm font-bold text-gray-500">Cancel</button>
            <button 
              onClick={handleReport}
              disabled={!reportReason.trim() || isReporting}
              className="px-6 py-2 bg-brand-primary text-white rounded-xl text-sm font-bold shadow-lg shadow-brand-primary/20 disabled:opacity-50 flex items-center space-x-2"
            >
              {isReporting && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Submit Report</span>
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600 font-medium">Please tell us why you are reporting this post. Our moderators will review it shortly.</p>
          <textarea 
            className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 text-sm outline-none focus:border-brand-primary transition-all resize-none"
            rows={4}
            placeholder="Reason for reporting..."
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
          />
        </div>
      </Modal>
    </div>
  );
}
