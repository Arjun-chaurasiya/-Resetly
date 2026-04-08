import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { CheckCircle2, Circle, Plus, Trash2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Habit {
  id: string;
  name: string;
  completed: boolean;
  userId: string;
  createdAt: any;
}

interface Props {
  user: User;
}

export default function HabitList({ user }: Props) {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "habits"),
      where("userId", "==", user.uid)
    );

    const unsub = onSnapshot(q, (snapshot) => {
      setHabits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Habit)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "habits"));

    return () => unsub();
  }, [user]);

  const addHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setLoading(true);
    try {
      await addDoc(collection(db, "habits"), {
        name: newName.trim(),
        completed: false,
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      setNewName("");
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "habits");
    } finally {
      setLoading(false);
    }
  };

  const toggleHabit = async (habit: Habit) => {
    try {
      await updateDoc(doc(db, "habits", habit.id), {
        completed: !habit.completed
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `habits/${habit.id}`);
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await deleteDoc(doc(db, "habits", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `habits/${id}`);
    }
  };

  return (
    <div className="card-resetly p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400">Daily Habits</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-1.5 bg-brand-bg text-brand-primary rounded-lg hover:bg-brand-primary hover:text-white transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={addHabit}
            className="mb-6 overflow-hidden"
          >
            <div className="flex items-center space-x-2">
              <input 
                autoFocus
                type="text" 
                placeholder="E.g., Drink 2L water"
                className="flex-grow bg-brand-bg border border-brand-border rounded-xl px-4 py-2 text-sm outline-none focus:border-brand-primary transition-colors"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                disabled={loading}
              />
              <button 
                type="submit"
                disabled={loading || !newName.trim()}
                className="p-2 bg-brand-primary text-white rounded-xl disabled:opacity-50"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        {habits.length === 0 ? (
          <p className="text-xs text-gray-400 italic text-center py-4">No habits added yet. Start small.</p>
        ) : (
          habits.map(habit => (
            <motion.div 
              key={habit.id} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              className="flex items-center justify-between group"
            >
              <button 
                onClick={() => toggleHabit(habit)}
                className="flex items-center space-x-3 text-left flex-grow py-1"
              >
                <motion.div
                  whileTap={{ scale: 0.8 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {habit.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-brand-primary" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-300" />
                  )}
                </motion.div>
                <span className={`text-sm font-medium transition-all ${habit.completed ? 'text-gray-400 line-through' : 'text-brand-dark'}`}>
                  {habit.name}
                </span>
              </button>
              <button 
                onClick={() => deleteHabit(habit.id)}
                className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
