import React from "react";
import { BookOpen } from "lucide-react";
import { STUDY_FOCUS_CATEGORIES } from "../data";

interface ConfigTrayProps {
  currentFocus: string;
  onFocusChange: (newFocus: string) => void;
  isLoading: boolean;
}

export default function ConfigTray({ currentFocus, onFocusChange, isLoading }: ConfigTrayProps) {
  return (
    <div className="bg-[#FAF4EB] px-6 py-3 border-b border-matcha-light/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        <BookOpen className="w-4 h-4 text-matcha-dark shrink-0" />
        <span className="text-xs md:text-sm font-extrabold text-matcha-dark font-sans shrink-0">
          Study Focus Area:
        </span>
        <select 
          id="focus-select"
          value={currentFocus}
          disabled={isLoading}
          onChange={(e) => onFocusChange(e.target.value)}
          className="w-full sm:w-64 px-3 py-1.5 bg-white border-2 border-matcha-light rounded-xl text-xs md:text-sm font-semibold text-matcha-dark outline-none cursor-pointer focus:border-strawberry-dark disabled:opacity-60 disabled:cursor-not-allowed transition-all"
        >
          {STUDY_FOCUS_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
