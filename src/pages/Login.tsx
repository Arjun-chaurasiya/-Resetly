import React, { useState, useEffect } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup,
  updateProfile,
  sendPasswordResetEmail
} from "firebase/auth";
import { doc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "../lib/firebase";
import { Link, useSearchParams } from "react-router-dom";
import { LogIn, Mail, Lock, User as UserIcon, Globe, ArrowLeft, AlertCircle, CheckCircle, ShieldCheck } from "lucide-react";
import CommunityGuidelines from "../components/CommunityGuidelines";
import { cn } from "../lib/utils";

export default function Login() {
  const [searchParams] = useSearchParams();
  const [isLogin, setIsLogin] = useState(true);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "signup") {
      setIsLogin(false);
    }
  }, [searchParams]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [showGuidelines, setShowGuidelines] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      if (isResetting) {
        await sendPasswordResetEmail(auth, email);
        setSuccess("Password reset email sent! Please check your inbox.");
      } else if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        // Non-blocking update
        updateDoc(doc(db, "users", user.uid), {
          lastLogin: serverTimestamp()
        }).catch(e => console.warn("Could not update lastLogin:", e));
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        if (name) {
          await updateProfile(user, { displayName: name });
        }

        // Create user doc
        const isAdmin = user.email?.toLowerCase() === "arjunkmr1997@gmail.com";
        const displayName = name || user.displayName || "Anonymous User";
        await setDoc(doc(db, "users", user.uid), {
          name: displayName,
          searchName: displayName.toLowerCase(),
          email: user.email,
          isAnonymousDefault: true,
          createdAt: serverTimestamp(),
          lastLogin: serverTimestamp(),
          role: isAdmin ? "admin" : "user"
        });
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === "auth/operation-not-allowed") {
        setError("Email/Password login is not enabled in the Firebase Console. Go to Authentication > Sign-in method and enable 'Email/Password'.");
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/user-not-found" || err.code === "auth/wrong-password") {
        setError(isLogin ? "Invalid email or password. If you don't have an account yet, please join now." : "Invalid credentials. Please try again.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("An account already exists with this email. Please sign in instead.");
      } else if (err.code === "auth/weak-password") {
        setError("Password is too weak. Please use at least 6 characters.");
      } else {
        setError(err.message || "An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Create user doc if it doesn't exist
      const isAdmin = user.email?.toLowerCase() === "arjunkmr1997@gmail.com";
      const displayName = user.displayName || "Anonymous User";
      await setDoc(doc(db, "users", user.uid), {
        name: displayName,
        searchName: displayName.toLowerCase(),
        email: user.email,
        isAnonymousDefault: true,
        createdAt: serverTimestamp(),
        role: isAdmin ? "admin" : "user"
      }, { merge: true });
    } catch (err: any) {
      console.error("Google login error:", err);
      if (err.code === "auth/operation-not-allowed") {
        setError("Google Sign-In is not enabled in the Firebase Console. Go to Authentication > Sign-in method and enable 'Google'.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (showGuidelines) {
    return (
      <div className="max-w-2xl mx-auto py-8">
        <CommunityGuidelines onClose={() => setShowGuidelines(false)} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center space-x-2 text-gray-500 hover:text-brand-primary mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold">Back to Home</span>
        </Link>
        
        <div className="card-resetly p-8 md:p-10">
          <div className="text-center mb-10">
            <Link to="/" className="inline-block mb-6">
              <div className="w-16 h-16 gradient-brand rounded-2xl flex items-center justify-center shadow-lg shadow-brand-primary/20">
                <span className="text-white font-black text-3xl">R</span>
              </div>
            </Link>
            <h1 className="text-3xl font-bold text-brand-dark mb-2">
              {isResetting ? "Reset Password" : (isLogin ? "Welcome Back" : "Join Resetly")}
            </h1>
            <p className="text-gray-500 text-sm font-medium leading-relaxed">
              {isResetting 
                ? "Enter your email to receive a password reset link."
                : (isLogin 
                  ? "Continue your journey towards mindful habits." 
                  : "Start your journey in a space where you can speak freely — without judgment.")}
            </p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="font-medium">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl text-sm flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="font-medium">{success}</p>
            </div>
          )}

          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && !isResetting && (
              <div className="relative">
                <div className="absolute top-1/2 -translate-y-1/2 left-0 pl-4 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Full Name (Optional)"
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-brand-border rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all font-medium"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={loading}
                />
              </div>
            )}
            <div className="relative">
              <div className="absolute top-1/2 -translate-y-1/2 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                required
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-brand-border rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
            {!isResetting && (
              <div className="relative">
                <div className="absolute top-1/2 -translate-y-1/2 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  placeholder="Password"
                  required
                  className="w-full pl-12 pr-4 py-3.5 bg-white border border-brand-border rounded-xl focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary outline-none transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
              </div>
            )}

            {isLogin && !isResetting && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsResetting(true)}
                  className="text-xs font-bold text-brand-primary hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-brand-primary text-white rounded-xl font-bold hover:bg-brand-primary/90 transition-all shadow-lg shadow-brand-primary/20 disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  {isResetting ? <Mail className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                  <span>{isResetting ? "Send Reset Link" : (isLogin ? "Sign In" : "Join Now")}</span>
                </>
              )}
            </button>

            {isResetting && (
              <button
                type="button"
                onClick={() => {
                  setIsResetting(false);
                  setError("");
                  setSuccess("");
                }}
                className="w-full py-2 text-sm font-bold text-gray-500 hover:text-brand-dark transition-colors"
              >
                Back to Sign In
              </button>
            )}
          </form>

          {!isResetting && (
            <>
              <div className="mt-8 flex items-center justify-between">
                <div className="h-[1px] bg-brand-border flex-grow" />
                <span className="px-4 text-gray-400 text-xs font-bold uppercase tracking-widest">or</span>
                <div className="h-[1px] bg-brand-border flex-grow" />
              </div>

              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="mt-8 w-full py-4 bg-white border border-brand-border text-brand-dark rounded-xl font-bold hover:bg-brand-bg transition-all flex items-center justify-center space-x-3 disabled:opacity-50"
              >
                <Globe className="w-5 h-5 text-blue-500" />
                <span>Continue with Google</span>
              </button>
            </>
          )}

          <div className="mt-10 text-center space-y-4">
            <p className="text-gray-500 text-sm font-medium">
              {isLogin ? "New to Resetly?" : "Already on Resetly?"}{" "}
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setIsResetting(false);
                  setError("");
                  setSuccess("");
                }}
                className="text-brand-primary font-bold hover:underline ml-1"
              >
                {isLogin ? "Join now" : "Sign in"}
              </button>
            </p>
            
            {isLogin && !isResetting && (
              <div className="pt-6 border-t border-brand-border">
                <Link
                  to="/admin-login"
                  className="w-full py-4 bg-brand-dark text-white rounded-xl text-sm font-bold uppercase tracking-widest hover:bg-black transition-all flex items-center justify-center space-x-3 shadow-lg shadow-black/10"
                >
                  <ShieldCheck className="w-5 h-5" />
                  <span>Login to Admin Panel</span>
                </Link>
                <p className="text-[10px] text-gray-400 text-center mt-3 font-medium">
                  Quick access for authorized administrators only.
                </p>
              </div>
            )}
          </div>
        </div>
        
        <p className="mt-8 text-center text-[10px] text-gray-400 font-medium uppercase tracking-widest leading-relaxed">
          By joining, you agree to our <button onClick={() => setShowGuidelines(true)} className="text-brand-primary hover:underline">Community Guidelines</button><br />
          and terms of service.
        </p>
      </div>
    </div>
  );
}
