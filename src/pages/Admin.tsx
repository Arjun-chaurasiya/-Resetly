import React, { useEffect, useState } from "react";
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  limit,
  deleteDoc, 
  doc, 
  getDoc,
  updateDoc
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";
import { Shield, Flag, Trash2, CheckCircle, AlertTriangle, Loader2, User as UserIcon, Globe, Database } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "../lib/utils";
import { seedDummyData } from "../lib/seedData";
import { toast } from "react-hot-toast";

export default function Admin() {
  const [reports, setReports] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"reports" | "users" | "activity">("users");

  useEffect(() => {
    // Listen to reports
    const reportsQuery = query(collection(db, "reports"));

    const unsubReports = onSnapshot(reportsQuery, (snapshot) => {
      setReports(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, "reports");
      setLoading(false);
    });

    // Listen to users
    const usersQuery = query(collection(db, "users"));
    const unsubUsers = onSnapshot(usersQuery, (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      // Sort manually in memory to avoid index requirements
      usersList.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setUsers(usersList);
      setTotalUsers(snapshot.size);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "users"));

    // Listen to posts (Activity)
    const postsQuery = query(collection(db, "posts"), limit(50));
    const unsubPosts = onSnapshot(postsQuery, (snapshot) => {
      const postsList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      // Sort manually in memory
      postsList.sort((a: any, b: any) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setPosts(postsList);
    }, (err) => handleFirestoreError(err, OperationType.LIST, "posts"));

    return () => {
      unsubReports();
      unsubUsers();
      unsubPosts();
    };
  }, []);

  const handleDismissReport = async (reportId: string) => {
    try {
      await deleteDoc(doc(db, "reports", reportId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, "reports");
    }
  };

  const [seeding, setSeeding] = useState(false);
  const handleSeedData = async () => {
    if (seeding) return;
    setSeeding(true);
    const res = await seedDummyData();
    if (res.success) {
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
    setSeeding(false);
  };

  const handleDeleteContent = async (report: any) => {
    if (!window.confirm(`Are you sure you want to delete this ${report.type}?`)) return;
    try {
      if (report.type === "post") {
        await deleteDoc(doc(db, "posts", report.targetId));
      } else if (report.type === "comment") {
        // This is tricky because comments are subcollections. 
        // In a real app, we'd need the postId too. 
        // For now, we'll just dismiss the report if we can't find it easily, 
        // or assume targetId is enough if we had a flat structure.
        // Let's assume we'd need more info for comments.
        console.warn("Comment deletion from admin needs postId");
      }
      await deleteDoc(doc(db, "reports", report.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, report.type);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="card-resetly p-6 bg-white flex items-center space-x-4">
          <div className="w-12 h-12 bg-brand-primary/10 rounded-2xl flex items-center justify-center text-brand-primary">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Total Users</p>
            <h3 className="text-2xl font-bold text-brand-dark">{totalUsers}</h3>
          </div>
        </div>
        <div className="card-resetly p-6 bg-white flex items-center space-x-4">
          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
            <Flag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Active Reports</p>
            <h3 className="text-2xl font-bold text-brand-dark">{reports.length}</h3>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-3 mb-8">
        <div className="w-12 h-12 bg-brand-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
          <Shield className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-brand-dark">Moderation Panel</h1>
          <p className="text-gray-500">Review community reports and maintain safety.</p>
        </div>
        <button 
          onClick={handleSeedData}
          disabled={seeding}
          className="flex items-center space-x-2 px-4 py-2 bg-brand-bg border border-brand-border rounded-xl text-xs font-bold text-brand-primary hover:bg-brand-primary/10 transition-all"
        >
          {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
          <span>Seed Dummy Data</span>
        </button>
      </div>

      <div className="flex space-x-4 mb-8 border-b border-brand-border">
        <button
          onClick={() => setActiveTab("reports")}
          className={cn(
            "pb-4 px-2 text-sm font-bold transition-all relative",
            activeTab === "reports" ? "text-brand-primary" : "text-gray-400 hover:text-brand-dark"
          )}
        >
          Reports ({reports.length})
          {activeTab === "reports" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-primary rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={cn(
            "pb-4 px-2 text-sm font-bold transition-all relative",
            activeTab === "users" ? "text-brand-primary" : "text-gray-400 hover:text-brand-dark"
          )}
        >
          Users ({totalUsers})
          {activeTab === "users" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-primary rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("activity")}
          className={cn(
            "pb-4 px-2 text-sm font-bold transition-all relative",
            activeTab === "activity" ? "text-brand-primary" : "text-gray-400 hover:text-brand-dark"
          )}
        >
          Activity ({posts.length})
          {activeTab === "activity" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-brand-primary rounded-t-full" />
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {activeTab === "reports" ? (
          reports.length > 0 ? (
            reports.map(report => (
              <div key={report.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                        {report.type} Report
                      </span>
                      <span className="text-xs text-gray-400">
                        {report.createdAt?.toDate ? formatDistanceToNow(report.createdAt.toDate(), { addSuffix: true }) : "just now"}
                      </span>
                    </div>
                    <p className="text-gray-900 font-medium mb-2">Reason: {report.reason}</p>
                    <p className="text-sm text-gray-500">Target ID: {report.targetId}</p>
                    <p className="text-sm text-gray-500">Reported By: {report.reportedBy}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => handleDismissReport(report.id)}
                    className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                    title="Dismiss Report"
                  >
                    <CheckCircle className="w-5 h-5" />
                  </button>
                  <button 
                    onClick={() => handleDeleteContent(report)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Content"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-100">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">All clear!</h3>
              <p className="text-gray-500">No active reports to review.</p>
            </div>
          )
        ) : activeTab === "users" ? (
          users.length > 0 ? (
            <div className="bg-white rounded-3xl border border-brand-border overflow-x-auto custom-scrollbar">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-brand-bg border-b border-brand-border">
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">User</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Email</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Role</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Last Login</th>
                    <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-gray-400">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {users.map(user => (
                    <tr key={user.id} className="hover:bg-brand-bg transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
                            <UserIcon className="w-4 h-4" />
                          </div>
                          <span className="text-sm font-bold text-brand-dark">{user.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={cn(
                          "text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded",
                          user.role === "admin" ? "bg-brand-primary/10 text-brand-primary" : "bg-gray-100 text-gray-500"
                        )}>
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {user.lastLogin?.toDate ? formatDistanceToNow(user.lastLogin.toDate(), { addSuffix: true }) : "Never"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-400">
                        {user.createdAt?.toDate ? formatDistanceToNow(user.createdAt.toDate(), { addSuffix: true }) : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-100">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                <UserIcon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No users found</h3>
              <p className="text-gray-500">The users collection appears to be empty.</p>
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {posts.length > 0 ? (
              posts.map(post => (
                <div key={post.id} className="bg-white rounded-2xl border border-brand-border p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-brand-primary/10 rounded-full flex items-center justify-center text-brand-primary">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-brand-dark">{post.authorName || "Anonymous"}</p>
                        <p className="text-[10px] text-gray-400">
                          {post.createdAt?.toDate ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true }) : "just now"}
                        </p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDeleteContent({ type: "post", targetId: post.id, id: "manual" })}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">{post.content}</p>
                </div>
              ))
            ) : (
              <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-100">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300">
                  <Globe className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No activity yet</h3>
                <p className="text-gray-500">Recent posts will appear here once users start sharing.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
