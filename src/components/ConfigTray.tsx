import React from "react";
import { BookOpen, Cpu, ShieldAlert } from "lucide-react";
import { STUDY_FOCUS_CATEGORIES } from "../data";

interface ConfigTrayProps {
  currentFocus: string;
  onFocusChange: (newFocus: string) => void;
  currentEngine: string;
  onEngineChange: (newEngine: string) => void;
  currentDifficulty: string;
  onDifficultyChange: (newDifficulty: string) => void;
  isLoading: boolean;
}

export default function ConfigTray({ 
  currentFocus, 
  onFocusChange, 
  currentEngine, 
  onEngineChange, 
  currentDifficulty, 
  onDifficultyChange, 
  isLoading 
}: ConfigTrayProps) {
  return (
    <div className="bg-[#FAF4EB] px-4 sm:px-6 py-3 sm:py-3.5 border-b border-matcha-light/10 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 lg:gap-4">
      {/* Study Focus Area Select */}
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <BookOpen className="w-4 h-4 text-matcha-dark shrink-0" />
        <span className="text-[11px] sm:text-xs md:text-sm font-extrabold text-matcha-dark font-sans shrink-0">
          Focus:
        </span>
        <select 
          id="focus-select"
          value={currentFocus}
          disabled={isLoading}
          onChange={(e) => onFocusChange(e.target.value)}
          className="flex-grow max-w-full sm:max-w-md px-2.5 sm:px-3 py-1.5 sm:py-2 bg-white border-2 border-matcha-light rounded-xl text-[11px] sm:text-xs md:text-sm font-semibold text-matcha-dark outline-none cursor-pointer focus:border-strawberry-dark disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          {STUDY_FOCUS_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center">
        {/* AI Engine Persona Selection */}
        <div className="flex items-center gap-2 flex-grow sm:flex-grow-0">
          <Cpu className="w-4 h-4 text-matcha-dark shrink-0" />
          <span className="text-[11px] sm:text-xs md:text-sm font-extrabold text-matcha-dark font-sans shrink-0">
            Engine:
          </span>
          <select 
            id="engine-select"
            value={currentEngine}
            disabled={isLoading}
            onChange={(e) => onEngineChange(e.target.value)}
            className="w-full sm:w-40 md:w-44 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-white border-2 border-matcha-light rounded-xl text-[11px] sm:text-xs md:text-sm font-semibold text-matcha-dark outline-none cursor-pointer focus:border-strawberry-dark disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <option value="gemini">Gemini (Default)</option>
            <option value="gpt">GPT-4o (Simulated)</option>
            <option value="claude">Claude 3.5 (Simulated)</option>
            <option value="llama">Llama 3.1 (Simulated)</option>
          </select>
        </div>

        {/* Difficulty Level Selection */}
        <div className="flex items-center gap-2 flex-grow sm:flex-grow-0">
          <ShieldAlert className="w-4 h-4 text-matcha-dark shrink-0" />
          <span className="text-[11px] sm:text-xs md:text-sm font-extrabold text-matcha-dark font-sans shrink-0">
            Difficulty:
          </span>
          <select 
            id="difficulty-select"
            value={currentDifficulty}
            disabled={isLoading}
            onChange={(e) => onDifficultyChange(e.target.value)}
            className="w-full sm:w-36 md:w-40 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-white border-2 border-matcha-light rounded-xl text-[11px] sm:text-xs md:text-sm font-semibold text-matcha-dark outline-none cursor-pointer focus:border-strawberry-dark disabled:opacity-60 disabled:cursor-not-allowed transition-all"
          >
            <option value="easy">Easy (Criteria Only)</option>
            <option value="medium">Medium (Specifiers)</option>
            <option value="hard">Hard (Differential / No DX)</option>
            <option value="random">Random (Varying)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
