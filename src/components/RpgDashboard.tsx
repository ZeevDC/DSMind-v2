import React from "react";
import { Flame, Zap, Target, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { UserDataStore } from "../types";

interface RpgDashboardProps {
  stats: UserDataStore;
  onLogout: () => void;
  isGuest: boolean;
}

export default function RpgDashboard({ stats, onLogout, isGuest }: RpgDashboardProps) {
  const XP_PER_LEVEL = 300;
  const currentLevel = Math.floor(stats.totalXp / XP_PER_LEVEL) + 1;
  const xpInLevel = stats.totalXp % XP_PER_LEVEL;
  const xpPercentage = Math.min(100, (xpInLevel / XP_PER_LEVEL) * 100);

  const accuracy = stats.globalAttempts > 0 
    ? Math.round((stats.globalCorrect / stats.globalAttempts) * 100) 
    : 0;

  return (
    <div className="bg-strawberry-light/60 px-4 sm:px-6 py-3 sm:py-4 border-b-2 border-matcha-light/20 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
      {/* Level and XP Progress */}
      <div className="flex flex-col w-full md:w-56 shrink-0">
        <div className="flex justify-between items-baseline mb-1">
          <span id="level-txt" className="font-display font-black text-xs sm:text-sm text-matcha-dark">
            Level {currentLevel}
          </span>
          <span id="xp-txt" className="font-mono text-[10px] sm:text-xs text-matcha-medium font-bold">
            {xpInLevel} / {XP_PER_LEVEL} XP
          </span>
        </div>
        <div className="w-full bg-matcha-light/25 h-2.5 sm:h-3 rounded-full overflow-hidden border border-matcha-light/10">
          <motion.div 
            id="xp-indicator"
            className="h-full bg-matcha-medium rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${xpPercentage}%` }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* Gamified Stat Badges */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3">
        <div className="bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-sm border border-strawberry-pink flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs md:text-sm font-extrabold text-matcha-dark">
          <Flame className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-strawberry-dark fill-strawberry-pink/30 shrink-0" />
          <span>🔥 <span id="daily-streak-lbl">{stats.dailyStreak}</span> Day Streak</span>
        </div>

        <div className="bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-sm border border-matcha-medium/30 flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs md:text-sm font-extrabold text-matcha-dark">
          <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 fill-amber-100 shrink-0" />
          <span>⚡ Combo: <span id="combo-lbl">{stats.currentCombo}</span></span>
        </div>

        <div className="bg-white px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-sm border border-matcha-light flex items-center gap-1 sm:gap-1.5 text-[10px] sm:text-xs md:text-sm font-extrabold text-matcha-dark">
          <Target className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-matcha-medium shrink-0" />
          <span>🎯 Acc: <span id="accuracy-lbl">{accuracy}%</span></span>
        </div>

        <button 
          onClick={onLogout}
          className="flex items-center gap-1 text-[10px] sm:text-xs font-bold text-strawberry-dark hover:text-strawberry-dark/80 px-2 py-1 sm:py-1.5 rounded-lg hover:bg-strawberry-light transition-all cursor-pointer"
        >
          <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
          <span>{isGuest ? "Exit Guest" : "Logout"}</span>
        </button>
      </div>
    </div>
  );
}
