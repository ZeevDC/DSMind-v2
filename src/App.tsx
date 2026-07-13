import React, { useState, useEffect } from "react";
import { Brain, Sparkles, Award, Key } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  User 
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

import { CaseData, UserDataStore } from "./types";
import { LOCAL_QUESTION_BANK } from "./data";
import AuthOverlay from "./components/AuthOverlay";
import RpgDashboard from "./components/RpgDashboard";
import ConfigTray from "./components/ConfigTray";
import CaseView from "./components/CaseView";
import ApiKeyModal from "./components/ApiKeyModal";
import firebaseConfig from "../firebase-applet-config.json";

// Initialize Firebase App
const fbApp = initializeApp(firebaseConfig);
const fbAuth = getAuth(fbApp);
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);

const LOCAL_STORAGE_KEY = "dsmind-local-progress";
const DEFAULT_STATS: UserDataStore = {
  totalXp: 0,
  currentCombo: 0,
  globalAttempts: 0,
  globalCorrect: 0,
  dailyStreak: 0,
  lastStudyDate: ""
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isGuestMode, setIsGuestMode] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [stats, setStats] = useState<UserDataStore>(DEFAULT_STATS);
  const [currentFocus, setCurrentFocus] = useState("any random DSM-5 disorder chapter");
  const [currentEngine, setCurrentEngine] = useState("gemini");
  const [currentDifficulty, setCurrentDifficulty] = useState("medium");
  const [caseData, setCaseData] = useState<CaseData | null>(null);
  const [isCaseLoading, setIsCaseLoading] = useState(false);
  const [apiState, setApiState] = useState<"pending" | "connected" | "failed">("pending");
  const [customGeminiKey, setCustomGeminiKey] = useState(() => {
    return localStorage.getItem("dsmind-custom-gemini-key") || "";
  });
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);

  // In-app celebration overlay states
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [leveledUpTo, setLeveledUpTo] = useState(1);

  // Check backend health on mount
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data.apiConnected) {
          setApiState("connected");
        } else {
          setApiState("failed");
        }
      })
      .catch(() => {
        setApiState("failed");
      });
  }, []);

  // Monitor Auth Changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(fbAuth, async (user) => {
      if (user) {
        setIsGuestMode(false);
        setCurrentUser(user);
        await loadUserData(user.uid, false);
      } else {
        setCurrentUser(null);
        if (!isGuestMode) {
          setStats(DEFAULT_STATS);
        }
      }
    });
    return () => unsubscribe();
  }, [isGuestMode]);

  // Handle Load User Data (Firestore or LocalStorage fallback)
  const loadUserData = async (uid: string, guest: boolean) => {
    if (guest) {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (raw) {
          const loadedStats = JSON.parse(raw);
          const validated = processStreakLogic(loadedStats);
          setStats(validated);
        } else {
          const freshStats = processStreakLogic(DEFAULT_STATS);
          setStats(freshStats);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(freshStats));
        }
      } catch (e) {
        console.warn("Local storage retrieval issue:", e);
      }
    } else {
      try {
        const userDocRef = doc(db, "users", uid);
        const snapshot = await getDoc(userDocRef);
        if (snapshot.exists()) {
          const cloudStats = snapshot.data() as UserDataStore;
          const validated = processStreakLogic(cloudStats);
          setStats(validated);
          // Sync cloud validated stats back
          await updateDoc(userDocRef, { ...validated });
        } else {
          const freshStats = processStreakLogic(DEFAULT_STATS);
          setStats(freshStats);
          await setDoc(userDocRef, freshStats);
        }
      } catch (e) {
        console.warn("Cloud DB fetch failure, using local backup:", e);
        // Fallback to local storage if Cloud DB fails
        const raw = localStorage.getItem(`${LOCAL_STORAGE_KEY}-${uid}`);
        if (raw) {
          setStats(JSON.parse(raw));
        }
      }
    }
  };

  // Process Streak Check
  const processStreakLogic = (currentStats: UserDataStore): UserDataStore => {
    const todayStr = new Date().toISOString().split("T")[0];
    const updatedStats = { ...currentStats };

    if (!updatedStats.lastStudyDate) {
      updatedStats.dailyStreak = 1;
    } else if (updatedStats.lastStudyDate !== todayStr) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      if (updatedStats.lastStudyDate === yesterdayStr) {
        updatedStats.dailyStreak += 1;
      } else {
        updatedStats.dailyStreak = 1;
      }
    }
    updatedStats.lastStudyDate = todayStr;
    return updatedStats;
  };

  // Save Progress
  const saveStats = async (updatedStats: UserDataStore) => {
    setStats(updatedStats);
    if (isGuestMode) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedStats));
    } else if (currentUser) {
      try {
        const userDocRef = doc(db, "users", currentUser.uid);
        await setDoc(userDocRef, updatedStats, { merge: true });
        localStorage.setItem(`${LOCAL_STORAGE_KEY}-${currentUser.uid}`, JSON.stringify(updatedStats));
      } catch (e) {
        console.warn("Failed to sync progress to cloud database:", e);
      }
    }
  };

  // Auth Action Handlers
  const handleLogin = async (email: string, pass: string, isSignUp: boolean) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(fbAuth, email, pass);
        const freshStats = processStreakLogic(DEFAULT_STATS);
        const userDocRef = doc(db, "users", credential.user.uid);
        await setDoc(userDocRef, freshStats);
        setStats(freshStats);
      } else {
        await signInWithEmailAndPassword(fbAuth, email, pass);
      }
    } catch (err: any) {
      setAuthError(err?.message || "Authentication process failed.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuest = () => {
    setIsGuestMode(true);
    loadUserData("guest", true);
  };

  const handleLogout = async () => {
    if (isGuestMode) {
      setIsGuestMode(false);
      setStats(DEFAULT_STATS);
    } else {
      try {
        await signOut(fbAuth);
      } catch (e) {
        console.error("Logout error:", e);
      }
    }
  };

  // Clinical Case Generation & Setup
  const fetchNextAICase = async (
    focusArea = currentFocus, 
    engine = currentEngine, 
    difficulty = currentDifficulty,
    customKey = customGeminiKey
  ) => {
    setIsCaseLoading(true);

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (customKey && customKey.trim() !== "") {
        headers["x-gemini-key"] = customKey.trim();
      }

      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers,
        body: JSON.stringify({ focus: focusArea, engine, difficulty })
      });
      if (!res.ok) throw new Error("API failure status");
      const data = await res.json();
      setCaseData(data);
      setApiState("connected");
    } catch (err) {
      console.warn("Backend API not reachable. Using offline local quiz bank...", err);
      setApiState("failed");
      fallbackToLocalQuestion(focusArea);
    } finally {
      setIsCaseLoading(false);
    }
  };

  const fallbackToLocalQuestion = (focusArea: string) => {
    const filtered = LOCAL_QUESTION_BANK.filter(
      (q) => focusArea === "any random DSM-5 disorder chapter" || q.category === focusArea
    );
    const selected = filtered.length > 0 
      ? filtered[Math.floor(Math.random() * filtered.length)]
      : LOCAL_QUESTION_BANK[Math.floor(Math.random() * LOCAL_QUESTION_BANK.length)];
    
    setCaseData({ ...selected });
  };

  // Evaluate clinical board answer
  const handleConfirmAnswer = (isCorrect: boolean) => {
    const XP_PER_LEVEL = 300;
    const oldLevel = Math.floor(stats.totalXp / XP_PER_LEVEL) + 1;

    let pointsAwarded = 10;
    const newCombo = isCorrect ? stats.currentCombo + 1 : 0;
    
    if (isCorrect) {
      pointsAwarded += 40 + (newCombo * 5);
    }

    const updatedStats: UserDataStore = {
      ...stats,
      globalAttempts: stats.globalAttempts + 1,
      globalCorrect: isCorrect ? stats.globalCorrect + 1 : stats.globalCorrect,
      currentCombo: newCombo,
      totalXp: stats.totalXp + pointsAwarded
    };

    const newLevel = Math.floor(updatedStats.totalXp / XP_PER_LEVEL) + 1;
    if (newLevel > oldLevel) {
      setLeveledUpTo(newLevel);
      setTimeout(() => {
        setShowLevelUp(true);
      }, 500);
    }

    saveStats(updatedStats);
  };

  // Automatically fetch first case when user is authorized
  useEffect(() => {
    if (currentUser || isGuestMode) {
      fetchNextAICase(currentFocus, currentEngine, currentDifficulty);
    }
  }, [currentUser, isGuestMode]);

  // Focus Category change handler
  const handleFocusChange = (newFocus: string) => {
    setCurrentFocus(newFocus);
    fetchNextAICase(newFocus, currentEngine, currentDifficulty);
  };

  const handleEngineChange = (newEngine: string) => {
    setCurrentEngine(newEngine);
    fetchNextAICase(currentFocus, newEngine, currentDifficulty);
  };

  const handleDifficultyChange = (newDifficulty: string) => {
    setCurrentDifficulty(newDifficulty);
    fetchNextAICase(currentFocus, currentEngine, newDifficulty);
  };

  const handleSaveCustomKey = (newKey: string) => {
    setCustomGeminiKey(newKey);
    if (newKey) {
      localStorage.setItem("dsmind-custom-gemini-key", newKey);
    } else {
      localStorage.removeItem("dsmind-custom-gemini-key");
    }
    fetchNextAICase(currentFocus, currentEngine, currentDifficulty, newKey);
  };

  const hasAuthorizedAccess = currentUser || isGuestMode;

  return (
    <div className="min-h-screen bg-matcha-bg text-text-dark flex items-center justify-center p-2 sm:p-4 md:p-6 lg:p-8 selection:bg-strawberry-pink selection:text-strawberry-dark">
      <div className="w-full max-w-4xl bg-cream rounded-2xl sm:rounded-[2rem] shadow-2xl border-4 border-strawberry-pink overflow-hidden flex flex-col relative min-h-[500px] sm:min-h-[600px]">
        
        {/* Auth shield overlay if not signed in or guest */}
        {!hasAuthorizedAccess && (
          <AuthOverlay 
            onLogin={handleLogin}
            onGuest={handleGuest}
            isLoading={authLoading}
            errorMsg={authError}
          />
        )}

        {/* Level Up Banner celebratory modal overlay */}
        <AnimatePresence>
          {showLevelUp && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLevelUp(false)}
              className="absolute inset-0 bg-matcha-dark/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 sm:p-6"
            >
              <motion.div 
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white p-6 sm:p-8 rounded-3xl border-4 border-strawberry-pink shadow-2xl max-w-sm w-full text-center flex flex-col items-center gap-3 sm:gap-4"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-strawberry-light text-strawberry-dark rounded-full flex items-center justify-center animate-bounce shadow-inner">
                  <Award className="w-10 h-10 sm:w-12 sm:h-12" />
                </div>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-matcha-dark">
                  LEVEL UP!
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-matcha-medium leading-relaxed">
                  Excellent clinical diagnostics! You've advanced to <span className="text-strawberry-dark font-extrabold">Level {leveledUpTo}</span>.
                </p>
                <button 
                  onClick={() => setShowLevelUp(false)}
                  className="w-full mt-1 sm:mt-2 bg-matcha-dark hover:bg-matcha-medium text-cream py-2.5 sm:py-3 rounded-xl font-display font-bold transition-all shadow-sm text-xs sm:text-sm"
                >
                  Continue Review
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ApiKeyModal overlay */}
        <ApiKeyModal
          isOpen={isKeyModalOpen}
          onClose={() => setIsKeyModalOpen(false)}
          savedKey={customGeminiKey}
          onSaveKey={handleSaveCustomKey}
        />

        {/* App Header */}
        <header className="bg-matcha-dark text-cream p-4 sm:p-6 text-center border-bottom border-4 border-strawberry-pink relative flex flex-col items-center gap-1 sm:gap-1.5">
          {hasAuthorizedAccess && (
            <button
              id="open-api-key-config"
              onClick={() => setIsKeyModalOpen(true)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 bg-matcha-medium/40 hover:bg-[#FAF4EB] hover:text-matcha-dark border border-matcha-light/20 text-cream px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-[10px] sm:text-xs font-bold transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer"
              title="Configure Custom Gemini API Key"
            >
              <Key className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-strawberry-pink" />
              <span className="hidden sm:inline">Gemini Key</span>
              {customGeminiKey ? (
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-pulse" />
              ) : (
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400" />
              )}
            </button>
          )}

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-strawberry-pink text-matcha-dark rounded-lg flex items-center justify-center shadow-xs">
              <Brain className="w-5 h-5" />
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-black tracking-widest uppercase">
              DSMind
            </h1>
          </div>
          <p className="text-[10px] md:text-xs text-strawberry-pink font-mono uppercase tracking-widest font-black">
            Endless Cloud-Gamified DSM-5 Board Review
          </p>
        </header>

        {/* Gamified Dashboard */}
        {hasAuthorizedAccess && (
          <>
            <RpgDashboard 
              stats={stats}
              onLogout={handleLogout}
              isGuest={isGuestMode}
            />

            <ConfigTray 
              currentFocus={currentFocus}
              onFocusChange={handleFocusChange}
              currentEngine={currentEngine}
              onEngineChange={handleEngineChange}
              currentDifficulty={currentDifficulty}
              onDifficultyChange={handleDifficultyChange}
              isLoading={isCaseLoading}
            />

            <CaseView 
              caseData={caseData}
              apiState={apiState}
              isLoading={isCaseLoading}
              onConfirmAnswer={handleConfirmAnswer}
              onNextCase={() => fetchNextAICase(currentFocus)}
            />
          </>
        )}
      </div>
    </div>
  );
}
