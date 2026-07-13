import React, { useState } from "react";
import { Sparkles, AlertTriangle, CheckCircle, HelpCircle, Loader2, Play } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { CaseData } from "../types";

interface CaseViewProps {
  caseData: CaseData | null;
  apiState: "pending" | "connected" | "failed";
  isLoading: boolean;
  onConfirmAnswer: (isCorrect: boolean) => void;
  onNextCase: () => void;
}

export default function CaseView({ caseData, apiState, isLoading, onConfirmAnswer, onNextCase }: CaseViewProps) {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [tickerMessage, setTickerMessage] = useState<{ text: string; isCorrect: boolean } | null>(null);

  const handleSelect = (idx: number) => {
    if (hasEvaluated) return;
    setSelectedIdx(idx);
  };

  const handleConfirm = () => {
    if (selectedIdx === null || !caseData) return;
    
    const isCorrect = selectedIdx === caseData.correctIndex;
    setHasEvaluated(true);
    
    if (isCorrect) {
      setTickerMessage({
        text: `🎯 Correct! High-Yield Diagnostic Match!`,
        isCorrect: true
      });
    } else {
      setTickerMessage({
        text: `❌ Incorrect. Diagnostic criteria mismatch!`,
        isCorrect: false
      });
    }
    
    onConfirmAnswer(isCorrect);
  };

  const handleNext = () => {
    setSelectedIdx(null);
    setHasEvaluated(false);
    setTickerMessage(null);
    onNextCase();
  };

  return (
    <div className="flex-grow p-4 sm:p-5 md:p-6 flex flex-col gap-3 sm:gap-4">
      {/* API connection status badge */}
      <div className="flex items-center justify-between gap-4">
        {apiState === "pending" && (
          <div id="api-status" className="w-full py-2 px-3 bg-amber-50 text-amber-800 border border-amber-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>⏳ Checking live API connection…</span>
          </div>
        )}
        {apiState === "connected" && (
          <div id="api-status" className="w-full py-2 px-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>✅ Live API connected — generating AI questions</span>
          </div>
        )}
        {apiState === "failed" && (
          <div id="api-status" className="w-full py-2 px-3 bg-strawberry-light text-strawberry-dark border border-strawberry-pink/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>⚠️ Live API unavailable — using local review mode</span>
          </div>
        )}
      </div>

      {/* Rewards Ticker Banner */}
      <AnimatePresence>
        {tickerMessage && (
          <motion.div 
            id="rewards-banner"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-3 sm:p-3.5 rounded-xl font-display font-black text-center text-xs sm:text-sm border flex items-center justify-center gap-2 ${
              tickerMessage.isCorrect 
                ? "bg-emerald-50 text-emerald-800 border-emerald-200" 
                : "bg-strawberry-light text-strawberry-dark border-strawberry-pink"
            }`}
          >
            {tickerMessage.isCorrect ? (
              <CheckCircle className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{tickerMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading overlay spinner */}
      {isLoading ? (
        <div id="loading-spinner" className="flex-grow py-16 sm:py-20 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-strawberry-pink border-t-matcha-dark rounded-full animate-spin" />
          <p className="color-matcha-dark font-display font-bold text-xs sm:text-sm">
            Sifting database modules...
          </p>
        </div>
      ) : (
        <div id="interactive-quiz-workspace" className="flex flex-col gap-3 sm:gap-4">
          {caseData ? (
            <>
              {/* Category Badge */}
              <div>
                <span id="question-category" className="inline-block bg-matcha-light text-matcha-dark px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-extrabold uppercase tracking-wide">
                  {caseData.category}
                </span>
              </div>

              {/* Clinical Vignette Card */}
              <div 
                id="question-vignette" 
                className="bg-white p-4 sm:p-5 border-l-4 sm:border-l-5 border-strawberry-dark rounded-r-xl shadow-xs text-text-dark font-sans leading-relaxed text-xs sm:text-sm md:text-base font-medium"
              >
                {caseData.vignette}
              </div>

              {/* Multiple Choice Options List */}
              <div id="options-box" className="grid grid-cols-1 gap-2 sm:gap-3 my-1 sm:my-2">
                {caseData.options.map((option, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selectedIdx === idx;
                  const isCorrect = caseData.correctIndex === idx;
                  
                  let optionStyle = "border-matcha-light hover:border-strawberry-dark hover:bg-strawberry-light bg-white text-text-dark";
                  if (hasEvaluated) {
                    if (isCorrect) {
                      optionStyle = "border-emerald-600 bg-emerald-50 text-emerald-900 font-bold";
                    } else if (isSelected) {
                      optionStyle = "border-strawberry-dark bg-strawberry-light text-strawberry-dark line-through font-bold";
                    } else {
                      optionStyle = "border-matcha-light/30 bg-white text-text-dark/40 opacity-70";
                    }
                  } else if (isSelected) {
                    optionStyle = "border-matcha-dark bg-matcha-light/30 text-matcha-dark font-bold scale-[1.01]";
                  }

                  return (
                    <motion.div 
                      key={idx}
                      whileHover={!hasEvaluated ? { scale: 1.005 } : {}}
                      onClick={() => handleSelect(idx)}
                      className={`option-item border-2 rounded-xl p-3 sm:p-4 flex items-center gap-2.5 sm:gap-3.5 cursor-pointer transition-all ${optionStyle}`}
                    >
                      <span className="option-prefix font-display font-extrabold text-[10px] sm:text-xs w-6 h-6 sm:w-7 sm:h-7 shrink-0 rounded-full bg-matcha-bg flex items-center justify-center border border-matcha-light/20">
                        {letter}
                      </span>
                      <span className="text-xs sm:text-sm md:text-base font-semibold">{option}</span>
                    </motion.div>
                  );
                })}
              </div>

              {/* Actions Button */}
              <div className="flex justify-end pt-1 sm:pt-2">
                {!hasEvaluated ? (
                  <button 
                    id="submit-btn"
                    onClick={handleConfirm}
                    disabled={selectedIdx === null}
                    className="btn btn-primary bg-matcha-dark text-cream font-display font-bold py-2.5 sm:py-3 px-5 sm:px-6 rounded-xl text-xs sm:text-sm cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-matcha-medium transition-all shadow-sm flex items-center gap-1.5 sm:gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm Response</span>
                  </button>
                ) : (
                  <button 
                    id="next-btn"
                    onClick={handleNext}
                    className="btn btn-primary bg-matcha-dark text-cream font-display font-bold py-2.5 sm:py-3 px-5 sm:px-6 rounded-xl text-xs sm:text-sm cursor-pointer hover:bg-matcha-medium transition-all shadow-sm flex items-center gap-1.5 sm:gap-2 animate-bounce"
                  >
                    <span>Next Board Item</span>
                    <Play className="w-4 h-4 fill-cream" />
                  </button>
                )}
              </div>

              {/* High-Yield Diagnostic Breakdown Explanation */}
              <AnimatePresence>
                {hasEvaluated && (
                  <motion.div 
                    id="explanation-box"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 sm:mt-4 p-4 sm:p-5 bg-[#FAF4EB] border-2 border-dashed border-matcha-medium rounded-2xl flex flex-col gap-1.5 sm:gap-2"
                  >
                    <h3 className="font-display font-black text-xs sm:text-sm text-matcha-dark tracking-wide flex items-center gap-1.5 uppercase">
                      <HelpCircle className="w-4 h-4 text-strawberry-dark" />
                      <span>🍵 High-Yield Diagnostic Breakdown</span>
                    </h3>
                    <p id="explanation-content" className="text-xs sm:text-sm text-text-dark font-sans leading-relaxed">
                      {caseData.explanation}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            <div className="py-12 text-center text-matcha-medium font-medium">
              No clinical board question available. Change study area or refresh.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
