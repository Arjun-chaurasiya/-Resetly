import React, { useEffect, useState } from "react";
import { User } from "firebase/auth";
import { 
  doc, 
  onSnapshot, 
  setDoc, 
  serverTimestamp, 
  getDoc 
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  Calendar, 
  Trophy, 
  RefreshCw, 
  Plus, 
  Minus, 
  Eye, 
  Info, 
  TrendingUp, 
  BarChart3, 
  ChevronRight,
  Users
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";

interface Props {
  user: User;
}

export default function ProgressTracker({ user }: Props) {
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "progress", user.uid), (snapshot) => {
      if (snapshot.exists()) {
        setProgress(snapshot.data());
      } else {
        setProgress({ soberDays: 0, lastUpdated: null, startDate: null });
      }
      setLoading(false);
    }, (err) => handleFirestoreError(err, OperationType.GET, `progress/${user.uid}`));

    return () => unsub();
  }, [user.uid]);

  const updateProgress = async (days: number) => {
    try {
      await setDoc(doc(db, "progress", user.uid), {
        userId: user.uid,
        soberDays: Math.max(0, days),
        lastUpdated: serverTimestamp(),
        startDate: progress?.startDate || serverTimestamp()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `progress/${user.uid}`);
    }
  };

  const resetProgress = async () => {
    if (!window.confirm("Are you sure you want to reset your progress? It's okay to start again.")) return;
    try {
      await setDoc(doc(db, "progress", user.uid), {
        userId: user.uid,
        soberDays: 0,
        lastUpdated: serverTimestamp(),
        startDate: serverTimestamp()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `progress/${user.uid}`);
    }
  };

  if (loading) return null;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-4">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-900 text-base">Analytics</h2>
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Eye className="w-3 h-3" />
            <span>Private to you</span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={resetProgress} className="p-1.5 text-gray-400 hover:text-linkedin-blue hover:bg-gray-100 rounded transition-colors" title="Reset Progress">
            <RefreshCw className="w-4 h-4" />
          </button>
          <Info className="w-4 h-4 text-gray-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
        <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-bold text-gray-900 group-hover:text-linkedin-blue group-hover:underline">
                {progress.soberDays} days
              </span>
            </div>
            <div className="flex items-center space-x-1">
              <button onClick={() => updateProgress(progress.soberDays - 1)} className="p-1 hover:bg-gray-200 rounded-full text-gray-500">
                <Minus className="w-3 h-3" />
              </button>
              <button onClick={() => updateProgress(progress.soberDays + 1)} className="p-1 hover:bg-gray-200 rounded-full text-gray-500">
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
          <p className="text-xs text-gray-500">Continuous reflection streak</p>
          <div className="mt-2 flex items-center text-xs text-emerald-600 font-bold">
            <TrendingUp className="w-3 h-3 mr-1" />
            <span>Active</span>
          </div>
        </div>

        <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
          <div className="flex items-center space-x-2 mb-1">
            <Trophy className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-bold text-gray-900 group-hover:text-linkedin-blue group-hover:underline">
              Milestones
            </span>
          </div>
          <p className="text-xs text-gray-500">
            Started: {progress.startDate ? progress.startDate.toDate().toLocaleDateString() : "Not started"}
          </p>
          <div className="mt-2 flex items-center text-xs text-gray-400 font-bold">
            <span>Next: 30 days</span>
          </div>
        </div>

        <div className="p-4 hover:bg-gray-50 cursor-pointer transition-colors group">
          <div className="flex items-center space-x-2 mb-1">
            <BarChart3 className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-bold text-gray-900 group-hover:text-linkedin-blue group-hover:underline">
              Last Updated
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {progress.lastUpdated ? formatDistanceToNow(progress.lastUpdated.toDate(), { addSuffix: true }) : "Never"}
          </p>
          <div className="mt-2 flex items-center text-xs text-linkedin-blue font-bold">
            <span>View details</span>
          </div>
        </div>
      </div>

      <button className="w-full py-3 border-t border-gray-100 text-sm font-bold text-gray-500 hover:bg-gray-100 flex items-center justify-center space-x-1 transition-colors">
        <span>Show all analytics</span>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
