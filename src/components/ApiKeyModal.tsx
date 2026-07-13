import React, { useState } from "react";
import { Key, HelpCircle, ExternalLink, ShieldCheck, Trash2, X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedKey: string;
  onSaveKey: (key: string) => void;
}

export default function ApiKeyModal({ isOpen, onClose, savedKey, onSaveKey }: ApiKeyModalProps) {
  const [inputKey, setInputKey] = useState(savedKey);
  const [showInstructions, setShowInstructions] = useState(false);
  const [isSavedAlert, setIsSavedAlert] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveKey(inputKey.trim());
    setIsSavedAlert(true);
    setTimeout(() => {
      setIsSavedAlert(false);
      onClose();
    }, 1500);
  };

  const handleClear = () => {
    setInputKey("");
    onSaveKey("");
    setIsSavedAlert(true);
    setTimeout(() => {
      setIsSavedAlert(false);
      onClose();
    }, 1200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="api-key-modal-overlay" className="fixed inset-0 bg-matcha-dark/75 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4">
          <motion.div
            id="api-key-modal-content"
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="w-full max-w-lg bg-cream rounded-3xl border-4 border-strawberry-pink shadow-2xl p-5 sm:p-6 flex flex-col gap-3 sm:gap-4 relative overflow-y-auto max-h-[90vh]"
          >
            {/* Close button */}
            <button
              id="close-api-key-modal"
              onClick={onClose}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-strawberry-light text-matcha-medium hover:text-strawberry-dark transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Title */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-strawberry-light text-strawberry-dark rounded-xl flex items-center justify-center shadow-sm">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 id="api-key-modal-title" className="font-display font-black text-lg md:text-xl text-matcha-dark">
                  Configure Gemini API Key
                </h3>
                <p className="text-[10px] md:text-xs font-mono text-matcha-medium uppercase tracking-wider">
                  Unlock Unlimited Generation Queries
                </p>
              </div>
            </div>

            {isSavedAlert && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold text-center flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>Configuration synchronized successfully!</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-matcha-dark font-sans mb-1.5">
                  Your Personal API Key:
                </label>
                <div className="relative">
                  <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-matcha-light" />
                  <input
                    id="user-gemini-key-input"
                    type="password"
                    placeholder="AIzaSy..."
                    value={inputKey}
                    onChange={(e) => setInputKey(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-matcha-light rounded-xl outline-none text-text-dark font-mono text-xs md:text-sm focus:border-strawberry-dark transition-all placeholder:text-matcha-light/40"
                  />
                </div>
                <p className="text-[10px] text-matcha-medium mt-1 font-sans">
                  *Stored securely in your local browser cache. Your key never leaves this application context.
                </p>
              </div>

              {/* Status Banner */}
              {savedKey ? (
                <div className="p-3 bg-emerald-50/50 border border-emerald-200/50 rounded-xl flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Key Status: Active Custom Key
                  </span>
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-[10px] font-bold text-strawberry-dark hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove Key
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-[#FAF4EB] border border-matcha-light/20 rounded-xl">
                  <span className="text-[11px] font-bold text-matcha-dark">
                    ℹ️ Current Status: Using shared host pool API limits.
                  </span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-grow bg-matcha-dark text-cream hover:bg-matcha-medium font-display py-2.5 px-4 rounded-xl font-bold cursor-pointer transition-all text-xs md:text-sm shadow-sm"
                >
                  Save API Key
                </button>
                <button
                  type="button"
                  onClick={() => setShowInstructions(!showInstructions)}
                  className="bg-strawberry-light text-strawberry-dark hover:bg-strawberry-pink/20 font-display py-2.5 px-3 rounded-xl font-bold cursor-pointer transition-all border border-strawberry-pink text-xs md:text-sm flex items-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" />
                  <span>Instructions</span>
                </button>
              </div>
            </form>

            {/* Expandable Instructions */}
            <AnimatePresence>
              {showInstructions && (
                <motion.div
                  id="api-instructions-pane"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-matcha-light/10 pt-4 flex flex-col gap-2 bg-[#FAF4EB]/60 p-4 rounded-2xl"
                >
                  <h4 className="font-display font-extrabold text-xs text-matcha-dark uppercase tracking-wider flex items-center gap-1">
                    <HelpCircle className="w-4 h-4 text-strawberry-dark" />
                    How to get a free Google Gemini API Key:
                  </h4>
                  <ol className="list-decimal list-inside text-[11px] text-text-dark font-sans space-y-2 leading-relaxed">
                    <li>
                      Go to the free{" "}
                      <a
                        href="https://aistudio.google.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-strawberry-dark font-extrabold hover:underline inline-flex items-center gap-0.5"
                      >
                        Google AI Studio <ExternalLink className="w-3 h-3" />
                      </a>
                    </li>
                    <li>Sign in with your Google account.</li>
                    <li>
                      Click on the blue <span className="font-bold text-matcha-dark">"Get API key"</span> button on the top-left sidebar.
                    </li>
                    <li>
                      Click <span className="font-bold text-matcha-dark">"Create API key"</span>, choose or create a Google Cloud project, and select the free tier key.
                    </li>
                    <li>
                      Copy the generated key (starts with <code className="bg-white px-1 py-0.5 rounded font-mono border text-[10px]">AIzaSy...</code>) and paste it into the field above!
                    </li>
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
