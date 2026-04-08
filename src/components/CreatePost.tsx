import React, { useState, useRef } from "react";
import { User } from "firebase/auth";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../lib/firebase";
import { GoogleGenAI } from "@google/genai";
import { toast } from "react-hot-toast";
import UserAvatar from "./UserAvatar";
import { 
  Send, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Loader2, 
  User as UserIcon, 
  X, 
  Image as ImageIcon, 
  Video, 
  Calendar, 
  MoreHorizontal,
  Hash,
  Trash2
} from "lucide-react";
import { cn } from "../lib/utils";
import { motion, AnimatePresence } from "motion/react";

import { useNavigate } from "react-router-dom";

interface Props {
  user: User;
  onPostCreated?: () => void;
}

export default function CreatePost({ user, onPostCreated }: Props) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [loading, setLoading] = useState(false);
  const [warning, setWarning] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [media, setMedia] = useState<{ url: string; type: string; file?: File }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newMedia: { url: string; type: string; file?: File }[] = [];
    for (const file of Array.from(files)) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Max 5MB.`);
        continue;
      }
      // Validate file type
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        toast.error(`${file.name} is not a valid image or video.`);
        continue;
      }

      const reader = new FileReader();
      const promise = new Promise<void>((resolve) => {
        reader.onloadend = () => {
          newMedia.push({ 
            url: reader.result as string, 
            type: file.type.startsWith('image/') ? 'image' : 'video',
            file: file
          });
          resolve();
        };
      });
      reader.readAsDataURL(file);
      await promise;
    }
    setMedia(prev => [...prev, ...newMedia]);
    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeMedia = (index: number) => {
    setMedia(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const tag = tagInput.trim().replace(/^#/, "").toLowerCase();
      if (tag && !tags.includes(tag) && tags.length < 10) {
        setTags([...tags, tag]);
        setTagInput("");
      }
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const checkContent = async (text: string) => {
    try {
      if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "undefined") {
        console.warn("Gemini API key not found, skipping AI check.");
        return { violation: false };
      }
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following text for community guideline violations. 
        Resetly is a support platform for habit awareness (alcohol). 
        Violations include: promoting alcohol, encouraging heavy drinking, toxic/abusive language, harassment, judgment.
        If it violates, return a JSON object with "violation": true and "reason": "short explanation".
        If it's safe, return "violation": false.
        Text: "${text}"`,
        config: {
          responseMimeType: "application/json",
        }
      });
      const resultText = response.text || "{}";
      return JSON.parse(resultText);
    } catch (error) {
      console.error("AI check error:", error);
      return { violation: false };
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent && media.length === 0) {
      toast.error("Please add some content or media to your post.");
      return;
    }
    if (trimmedContent.length > 3000) {
      toast.error("Post content is too long (max 3000 characters).");
      return;
    }
    if (loading) return;

    setLoading(true);
    setWarning(null);

    // AI Content Check
    if (trimmedContent) {
      const check = await checkContent(trimmedContent);
      if (check.violation) {
        setWarning(`This platform is for support and awareness. Please reconsider your post: ${check.reason}`);
        setLoading(false);
        return;
      }
    }

    try {
      // Upload media to Firebase Storage
      const uploadedMedia = await Promise.all(media.map(async (m: any) => {
        if (m.file) {
          const storageRef = ref(storage, `posts/${user.uid}/${Date.now()}-${m.file.name}`);
          const snapshot = await uploadBytes(storageRef, m.file);
          const url = await getDownloadURL(snapshot.ref);
          return { url, type: m.type };
        }
        return { url: m.url, type: m.type };
      }));

      await addDoc(collection(db, "posts"), {
        userId: user.uid,
        content: trimmedContent,
        isAnonymous,
        tags,
        media: uploadedMedia,
        createdAt: serverTimestamp(),
        authorName: isAnonymous ? "Anonymous" : (user.displayName || "User"),
        authorPhoto: isAnonymous ? null : user.photoURL,
      });

      toast.success("Post shared successfully!");
      setContent("");
      setTags([]);
      setMedia([]);
      setIsModalOpen(false);
      if (onPostCreated) onPostCreated();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "posts");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Area */}
      <div className="card-resetly p-6 mb-6">
        <div className="flex space-x-4">
          <UserAvatar 
            src={user.photoURL} 
            name={user.displayName} 
            uid={user.uid}
            size="lg"
            className="rounded-xl flex-shrink-0"
          />
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex-grow text-left px-6 py-3 bg-brand-bg border border-brand-border rounded-xl hover:border-brand-primary/30 text-gray-400 font-medium transition-all"
          >
            Share your thoughts — honestly.
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-6 pt-6 border-t border-brand-border">
          <button 
            onClick={() => { setIsModalOpen(true); }}
            className="flex items-center space-x-2 px-4 py-2 hover:bg-brand-bg rounded-xl transition-colors text-gray-500 font-bold text-xs"
          >
            <ImageIcon className="w-4 h-4 text-brand-primary" />
            <span>Media</span>
          </button>
          <button 
            onClick={() => navigate("/events")}
            className="flex items-center space-x-2 px-4 py-2 hover:bg-brand-bg rounded-xl transition-colors text-gray-500 font-bold text-xs"
          >
            <Calendar className="w-4 h-4 text-brand-sand" />
            <span>Event</span>
          </button>
          <button 
            onClick={() => { setIsModalOpen(true); }}
            className="flex items-center space-x-2 px-4 py-2 hover:bg-brand-bg rounded-xl transition-colors text-gray-500 font-bold text-xs"
          >
            <Video className="w-4 h-4 text-brand-secondary" />
            <span>Video</span>
          </button>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-start justify-center pt-20 px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !loading && setIsModalOpen(false)}
              className="absolute inset-0 bg-brand-forest/40 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border border-brand-border"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between px-8 py-6 border-b border-brand-border">
                <div className="flex items-center space-x-4">
                  <UserAvatar 
                    src={user.photoURL} 
                    name={user.displayName} 
                    uid={user.uid}
                    size="lg"
                    className="rounded-xl flex-shrink-0"
                  />
                  <div>
                    <p className="font-bold text-brand-dark text-lg">{user.displayName || "User"}</p>
                    <button 
                      onClick={() => setIsAnonymous(!isAnonymous)}
                      className={cn(
                        "flex items-center space-x-2 text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border transition-all",
                        isAnonymous 
                          ? "bg-brand-primary text-white border-brand-primary" 
                          : "bg-white text-gray-500 border-brand-border hover:border-brand-primary"
                      )}
                    >
                      {isAnonymous ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{isAnonymous ? "Anonymous" : "Public"}</span>
                    </button>
                  </div>
                </div>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-brand-bg rounded-full text-gray-400 hover:text-brand-primary transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Modal Body */}
              <form onSubmit={handleSubmit}>
                <div className="p-8">
                  <div className="relative">
                    <textarea
                      autoFocus
                      placeholder="Share your thoughts — honestly."
                      className="w-full min-h-[200px] text-xl text-brand-dark placeholder-gray-300 outline-none resize-none font-medium leading-relaxed"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      disabled={loading}
                    />
                    <div className="absolute bottom-0 right-0 text-xs font-bold text-gray-300">
                      {content.length} / 3000
                    </div>
                  </div>

                  {/* Tags Input */}
                  <div className="mt-8 space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {tags.map(tag => (
                        <span key={tag} className="inline-flex items-center space-x-2 px-3 py-1.5 bg-brand-bg border border-brand-border text-brand-primary rounded-xl text-xs font-bold">
                          <span>#{tag}</span>
                          <button 
                            type="button"
                            onClick={() => removeTag(tag)}
                            className="hover:text-red-500 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center space-x-3 border-b border-brand-border py-3">
                      <Hash className="w-4 h-4 text-brand-secondary" />
                      <input
                        type="text"
                        placeholder="Add relevant tags (press enter or comma)"
                        className="flex-grow text-sm text-brand-dark outline-none placeholder-gray-300 font-medium"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={handleAddTag}
                        disabled={loading || tags.length >= 10}
                      />
                    </div>
                  </div>

                  <AnimatePresence>
                    {warning && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="mt-6 p-4 bg-red-50 border border-red-100 text-red-700 rounded-xl flex items-start space-x-3 text-sm"
                      >
                        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <p className="font-light">{warning}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Media Previews */}
                  {media.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 mt-6">
                      {media.map((m, i) => (
                        <div key={i} className="relative group rounded-2xl overflow-hidden border border-brand-border bg-gray-50 aspect-video shadow-sm">
                          {m.type === 'image' ? (
                            <img src={m.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <video src={m.url} className="w-full h-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={() => removeMedia(i)}
                            className="absolute top-2 right-2 p-2 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="px-8 py-6 bg-brand-bg/30 border-t border-brand-border flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      onChange={handleFileSelect} 
                      multiple 
                      accept="image/*,video/*" 
                      className="hidden" 
                    />
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2.5 text-gray-400 hover:text-brand-forest hover:bg-white rounded-xl transition-all"
                    >
                      <ImageIcon className="w-5 h-5" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-2.5 text-gray-400 hover:text-brand-forest hover:bg-white rounded-xl transition-all"
                    >
                      <Video className="w-5 h-5" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => {
                        setIsModalOpen(false);
                        navigate("/events");
                      }}
                      className="p-2.5 text-gray-400 hover:text-brand-forest hover:bg-white rounded-xl transition-all"
                    >
                      <Calendar className="w-5 h-5" />
                    </button>
                    <button 
                      type="button" 
                      onClick={() => toast("More features coming soon!", { icon: "🚀" })}
                      className="p-2.5 text-gray-400 hover:text-brand-forest hover:bg-white rounded-xl transition-all"
                    >
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={!content.trim() || loading}
                    className="btn-primary px-8 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <span className="flex items-center space-x-2">
                        <span>Post</span>
                        <Send className="w-4 h-4" />
                      </span>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
