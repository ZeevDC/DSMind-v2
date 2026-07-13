import React, { useState } from "react";
import { Brain, Mail, Lock, UserPlus, LogIn, Sparkles } from "lucide-react";
import { motion } from "motion/react";

interface AuthOverlayProps {
  onLogin: (email: string, pass: string, isSignUp: boolean) => Promise<void>;
  onGuest: () => void;
  isLoading: boolean;
  errorMsg: string;
}

export default function AuthOverlay({ onLogin, onGuest, isLoading, errorMsg }: AuthOverlayProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    onLogin(email, password, isSignUp);
  };

  return (
    <div 
      id="auth-shield" 
      className="absolute inset-0 bg-cream/95 backdrop-blur-md z-50 flex flex-col justify-start sm:justify-center items-center p-3 sm:p-6 overflow-y-auto"
    >
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white p-5 sm:p-8 rounded-3xl border-4 border-strawberry-pink shadow-lg flex flex-col my-auto"
      >
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 bg-matcha-dark text-cream rounded-2xl flex items-center justify-center mb-3 shadow-md">
            <Brain className="w-9 h-9" />
          </div>
          <h2 id="auth-title" className="font-display text-2xl font-extrabold text-matcha-dark tracking-tight">
            {isSignUp ? "Create DSMind Account" : "Welcome to DSMind"}
          </h2>
          <p className="text-xs text-matcha-medium font-mono uppercase tracking-wider mt-1">
            Endless Cloud-Gamified DSM-5 Suite
          </p>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3.5 bg-strawberry-light text-strawberry-dark text-xs font-semibold rounded-xl border border-strawberry-pink text-left flex flex-col gap-2">
            <span className="font-extrabold text-center block">⚠️ {errorMsg}</span>
            {errorMsg.toLowerCase().includes("operation-not-allowed") && (
              <div className="mt-1.5 p-2.5 bg-white/80 rounded-lg text-[11px] font-sans text-matcha-dark leading-relaxed space-y-1">
                <p className="font-extrabold text-strawberry-dark">How to resolve this in Firebase:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Go to your <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="underline font-bold hover:text-strawberry-dark inline-flex items-center gap-0.5">Firebase Console</a>.</li>
                  <li>Navigate to <span className="font-bold">Build &gt; Authentication</span> in the sidebar.</li>
                  <li>Select the <span className="font-bold">Sign-in method</span> tab at the top.</li>
                  <li>Click <span className="font-bold">Add new provider</span> and select <span className="font-bold">Email/Password</span>.</li>
                  <li>Enable the switch and click <span className="font-bold">Save</span>!</li>
                </ol>
                <p className="text-[10px] mt-1.5 text-matcha-medium italic">Or click "Play as Guest" on the right to start playing instantly.</p>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-matcha-light" />
            <input 
              id="auth-email"
              type="email" 
              placeholder="Email Address" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-matcha-bg/50 border-2 border-matcha-light rounded-xl outline-none text-text-dark font-sans placeholder-matcha-light focus:border-strawberry-dark focus:bg-white transition-all text-sm"
              required
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-matcha-light" />
            <input 
              id="auth-password"
              type="password" 
              placeholder="Password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-matcha-bg/50 border-2 border-matcha-light rounded-xl outline-none text-text-dark font-sans placeholder-matcha-light focus:border-strawberry-dark focus:bg-white transition-all text-sm"
              required
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button 
              id="auth-primary-btn"
              type="submit" 
              disabled={isLoading}
              className="flex-1 bg-matcha-dark text-cream hover:bg-matcha-medium disabled:bg-matcha-light font-display py-3 rounded-xl font-bold cursor-pointer transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              {isLoading ? (
                <span className="w-5 h-5 border-2 border-cream border-t-transparent rounded-full animate-spin" />
              ) : isSignUp ? (
                <>
                  <UserPlus className="w-4 h-4" /> Sign Up
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" /> Log In
                </>
              )}
            </button>
            
            <button 
              id="guest-btn"
              type="button" 
              onClick={onGuest}
              className="bg-strawberry-light text-strawberry-dark hover:bg-strawberry-pink/20 font-display py-3 px-4 rounded-xl font-bold cursor-pointer transition-all border border-strawberry-pink text-sm"
            >
              Play as Guest
            </button>
          </div>
        </form>

        <div 
          id="auth-toggle-str"
          onClick={() => {
            setIsSignUp(!isSignUp);
          }}
          className="mt-6 text-center text-xs font-semibold text-matcha-medium hover:text-matcha-dark cursor-pointer underline decoration-dotted transition-all"
        >
          {isSignUp ? "Already have an account? Log In" : "Don't have an account? Sign Up"}
        </div>
      </motion.div>
    </div>
  );
}
