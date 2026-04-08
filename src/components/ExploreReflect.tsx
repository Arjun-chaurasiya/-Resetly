import React, { useState } from "react";
import { 
  Wine, 
  Brain, 
  Moon, 
  Lock, 
  Briefcase, 
  MessageSquare, 
  ChevronRight,
  ArrowLeft,
  ShieldAlert,
  User,
  Users,
  X,
  Plus,
  Image as ImageIcon,
  Film
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";
import { toast } from "react-hot-toast";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, handleFirestoreError, OperationType } from "../lib/firebase";
import { User as FirebaseUser } from "firebase/auth";

interface Props {
  user: FirebaseUser;
  onClose?: () => void;
  onPostCreated?: () => void;
}

const CATEGORIES = [
  {
    id: "alcohol",
    title: "🍷 Alcohol-related (CORE)",
    icon: Wine,
    color: "text-red-500",
    bg: "bg-red-50",
    cards: [
      { id: "a1", label: "Had a drink today", prompt: "How are you feeling about it?" },
      { id: "a2", label: "Feeling the urge to drink", prompt: "What’s making you feel this way right now?" },
      { id: "a3", label: "Trying to stay sober", prompt: "What’s helping you stay on track today?" },
      { id: "a4", label: "Drank more than expected", prompt: "What do you think led to this?" },
      { id: "a5", label: "Social pressure to drink", prompt: "What happened, and how did it affect you?" },
    ]
  },
  {
    id: "emotional",
    title: "🧠 Emotional & Mental",
    icon: Brain,
    color: "text-purple-500",
    bg: "bg-purple-50",
    cards: [
      { id: "e1", label: "Feeling stressed", prompt: "What’s been on your mind lately?" },
      { id: "e2", label: "Feeling anxious", prompt: "What’s making you feel uneasy?" },
      { id: "e3", label: "Feeling lonely", prompt: "Do you want to share what you're going through?" },
      { id: "e4", label: "Overthinking", prompt: "What thoughts keep coming back?" },
      { id: "e5", label: "Feeling low", prompt: "What’s making today feel difficult?" },
    ]
  },
  {
    id: "lifestyle",
    title: "🌙 Lifestyle & Behavior",
    icon: Moon,
    color: "text-blue-500",
    bg: "bg-blue-50",
    cards: [
      { id: "l1", label: "Trouble sleeping", prompt: "What’s been affecting your sleep?" },
      { id: "l2", label: "Feeling unmotivated", prompt: "What feels hard to start today?" },
      { id: "l3", label: "No routine", prompt: "What part of your day feels unstructured?" },
      { id: "l4", label: "Spending too much time on distractions", prompt: "What’s taking most of your time lately?" },
    ]
  },
  {
    id: "sensitive",
    title: "🔒 Sensitive Personal Habits",
    icon: Lock,
    color: "text-amber-500",
    bg: "bg-amber-50",
    cards: [
      { id: "s1", label: "Struggling with self-control", prompt: "What feels hardest to manage right now?" },
      { id: "s2", label: "Repeating a habit I want to change", prompt: "What pattern are you noticing?" },
      { id: "s3", label: "Feeling guilt about a behavior", prompt: "Do you want to share what’s been on your mind?" },
      { id: "s4", label: "Acting on impulse and regretting it", prompt: "What happened, and how are you feeling about it?" },
    ]
  },
  {
    id: "workplace",
    title: "💼 Workplace & Daily Life",
    icon: Briefcase,
    color: "text-emerald-500",
    bg: "bg-emerald-50",
    cards: [
      { id: "w1", label: "Feeling stressed at work", prompt: "What’s been weighing on you at work lately?" },
      { id: "w2", label: "Work pressure affecting my habits", prompt: "How is work affecting your habits or mood?" },
      { id: "w3", label: "Difficulty setting boundaries", prompt: "What’s been difficult to manage?" },
      { id: "w4", label: "Conflict with someone at work", prompt: "Do you want to share what happened?" },
      { id: "w5", label: "Feeling burned out", prompt: "What’s making things feel overwhelming?" },
      { id: "w6", label: "Work affecting personal life", prompt: "How is work affecting your personal life?" },
    ]
  },
  {
    id: "general",
    title: "💬 General",
    icon: MessageSquare,
    color: "text-gray-500",
    bg: "bg-gray-50",
    cards: [
      { id: "g1", label: "Just want to share something", prompt: "Share whatever is on your mind." },
    ]
  }
];

const OTHERS_WORKING_ON = [
  "Going for a walk instead of drinking",
  "Talking to someone when feeling low",
  "Keeping busy in the evening",
  "Tracking progress day by day",
  "Taking a pause before reacting",
  "Setting small boundaries at work"
];

import { GoogleGenAI } from "@google/genai";

const RISKY_KEYWORDS = [
  "drink", "alcohol", "beer", "wine", "vodka", "whiskey", "party", "club", "bar"
];

export default function ExploreReflect({ user, onClose, onPostCreated }: Props) {
  const [step, setStep] = useState<"explore" | "create">("explore");
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showWarning, setShowWarning] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [media, setMedia] = useState<{ file: File; url: string; type: 'image' | 'video' }[]>([]);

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

  const handleCardClick = (card: any) => {
    setSelectedCard(card);
    setContent(card.prompt + "\n\n");
    setStep("create");
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const newMedia = files.map(file => ({
        file,
        url: URL.createObjectURL(file),
        type: (file.type.startsWith('image/') ? 'image' : 'video') as 'image' | 'video'
      }));
      setMedia(prev => [...prev, ...newMedia]);
    }
  };

  const removeMedia = (index: number) => {
    const item = media[index];
    if (item.url) URL.revokeObjectURL(item.url);
    setMedia(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!content.trim() || isSubmitting) return;

    if (content.length > 3000) {
      toast.error("Reflection is too long (max 3000 characters).");
      return;
    }

    // Content filtering
    const lowerContent = content.toLowerCase();
    const hasRiskyContent = RISKY_KEYWORDS.some(kw => lowerContent.includes(kw));
    
    if (hasRiskyContent && !showWarning) {
      setShowWarning(true);
      setWarningMessage("This platform is for support and reflection. Please reconsider your wording.");
      return;
    }

    setIsSubmitting(true);
    try {
      const check = await checkContent(content);
      if (check.violation && !showWarning) {
        setWarningMessage(`This platform is for support and awareness. Please reconsider your post: ${check.reason}`);
        setShowWarning(true);
        setIsSubmitting(false);
        return;
      }

      // Upload media to Firebase Storage
      const uploadedMedia = await Promise.all(media.map(async (m) => {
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
        authorName: isAnonymous ? "Anonymous" : (user.displayName || "User"),
        authorPhoto: isAnonymous ? null : user.photoURL,
        content: content.trim(),
        isAnonymous,
        createdAt: serverTimestamp(),
        likes: [],
        commentsCount: 0,
        media: uploadedMedia,
        category: selectedCard?.id || "general"
      });

      setContent("");
      setMedia([]);
      if (onPostCreated) onPostCreated();
      if (onClose) onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "posts");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-dark/40 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[32px] shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-8 py-6 border-b border-brand-border flex items-center justify-between bg-white sticky top-0 z-10">
          <div className="flex items-center space-x-4">
            {step === "create" && (
              <button 
                onClick={() => {
                  setStep("explore");
                  setShowWarning(false);
                }}
                className="p-2 hover:bg-brand-bg rounded-full transition-colors"
              >
                <ArrowLeft className="w-6 h-6 text-gray-600" />
              </button>
            )}
            <div>
              <h2 className="text-2xl font-bold text-brand-dark">
                {step === "explore" ? "What would you like to reflect on today?" : "Reflect & Share"}
              </h2>
              {step === "explore" && (
                <p className="text-sm text-gray-500 font-medium">You don’t have to have it figured out. Just start where you are.</p>
              )}
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-brand-bg rounded-full transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto p-4 sm:p-8 custom-scrollbar min-h-0">
          <AnimatePresence mode="wait">
            {step === "explore" ? (
              <motion.div 
                key="explore"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-12"
              >
                {CATEGORIES.map((cat) => (
                  <div key={cat.id} className="space-y-6">
                    <div className="flex items-center space-x-3">
                      <div className={cn("p-2 rounded-xl", cat.bg)}>
                        <cat.icon className={cn("w-5 h-5", cat.color)} />
                      </div>
                      <h3 className="text-lg font-bold text-brand-dark">{cat.title}</h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {cat.cards.map((card) => (
                        <motion.button
                          key={card.id}
                          layoutId={card.id}
                          whileHover={{ 
                            scale: 1.05, 
                            y: -4,
                            boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)"
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleCardClick({ ...card, categoryId: cat.id })}
                          className="p-5 text-left bg-white border border-brand-border rounded-2xl hover:border-brand-primary transition-all group relative overflow-hidden"
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                          <div className="relative flex justify-between items-start">
                            <span className="text-sm font-bold text-gray-700 leading-snug">{card.label}</span>
                            <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-primary transition-colors transform group-hover:translate-x-1" />
                          </div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Things others are working on */}
                <div className="pt-8 border-t border-brand-border">
                  <h3 className="text-lg font-bold text-brand-dark mb-6">Things others are working on</h3>
                  <div className="flex flex-wrap gap-3">
                    {OTHERS_WORKING_ON.map((item, i) => (
                      <motion.div 
                        key={i}
                        whileHover={{ scale: 1.05, backgroundColor: "#fdf8f4", borderColor: "#e8d5c4" }}
                        className="px-4 py-2 bg-brand-bg border border-brand-border rounded-full text-sm font-medium text-gray-600 cursor-default transition-colors"
                      >
                        {item}
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center pt-8">
                  <button 
                    onClick={() => handleCardClick({ id: "free", label: "Write freely", prompt: "" })}
                    className="btn-secondary px-8 py-3 text-lg"
                  >
                    Write freely
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="create"
                layoutId={selectedCard?.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 text-brand-primary">
                    <MessageSquare className="w-5 h-5" />
                    <span className="font-bold">{selectedCard?.label}</span>
                  </div>
                  <div className="relative">
                    <textarea
                      autoFocus
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Share your thoughts..."
                      className="w-full h-64 p-6 text-lg bg-brand-bg rounded-3xl border-2 border-transparent focus:border-brand-primary focus:bg-white outline-none transition-all resize-none font-medium"
                    />
                    <div className="absolute bottom-4 right-6 text-xs font-bold text-gray-400">
                      {content.length} / 3000
                    </div>
                    
                    {/* Media Previews */}
                    {media.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-4">
                        {media.map((m, i) => (
                          <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden group border border-brand-border shadow-sm">
                            {m.type === 'image' ? (
                              <img src={m.url} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                                <Film className="w-8 h-8 text-gray-400" />
                              </div>
                            )}
                            <button 
                              onClick={() => removeMedia(i)}
                              className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {showWarning && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-start space-x-3"
                    >
                      <ShieldAlert className="w-5 h-5 text-amber-500 mt-0.5" />
                      <p className="text-sm text-amber-700 font-medium">
                        {warningMessage || "This platform is for support and reflection. Please reconsider your wording."}
                      </p>
                    </motion.div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center bg-brand-bg p-1 rounded-full border border-brand-border">
                      <button 
                        onClick={() => setIsAnonymous(true)}
                        className={cn(
                          "flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-bold transition-all",
                          isAnonymous ? "bg-white text-brand-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
                        )}
                      >
                        <Lock className="w-4 h-4" />
                        <span>Anonymous</span>
                      </button>
                      <button 
                        onClick={() => setIsAnonymous(false)}
                        className={cn(
                          "flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-bold transition-all",
                          !isAnonymous ? "bg-white text-brand-primary shadow-sm" : "text-gray-500 hover:text-gray-700"
                        )}
                      >
                        <Users className="w-4 h-4" />
                        <span>Public</span>
                      </button>
                    </div>

                    <div className="flex items-center space-x-2">
                      <label className="p-2 hover:bg-brand-bg rounded-full cursor-pointer transition-colors">
                        <input type="file" multiple accept="image/*" className="hidden" onChange={handleMediaChange} />
                        <ImageIcon className="w-5 h-5 text-gray-500" />
                      </label>
                      <label className="p-2 hover:bg-brand-bg rounded-full cursor-pointer transition-colors">
                        <input type="file" multiple accept="video/*" className="hidden" onChange={handleMediaChange} />
                        <Film className="w-5 h-5 text-gray-500" />
                      </label>
                    </div>
                  </div>

                  <button 
                    onClick={handleSubmit}
                    disabled={!content.trim() || isSubmitting}
                    className="btn-primary px-10 py-3 text-lg w-full sm:w-auto disabled:opacity-50"
                  >
                    {isSubmitting ? "Posting..." : "Share Reflection"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
