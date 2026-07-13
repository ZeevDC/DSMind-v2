export interface CaseData {
  category: string;
  vignette: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface UserDataStore {
  totalXp: number;
  currentCombo: number;
  globalAttempts: number;
  globalCorrect: number;
  dailyStreak: number;
  lastStudyDate: string;
}
