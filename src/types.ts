export type Priority = 'high' | 'medium' | 'low';
export type TaskCategory = 'work' | 'personal' | 'health' | 'learning' | 'other';
export type EisenhowerQuadrant = 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important';

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: TaskCategory;
  quadrant: EisenhowerQuadrant;
  duration: number; // in minutes
  completed: boolean;
  dueDate?: string; // YYYY-MM-DD
  subtasks?: { id: string; title: string; completed: boolean }[];
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly';
  streak: number;
  lastCompletedDate?: string; // YYYY-MM-DD
  completionHistory: { [date: string]: boolean }; // date -> completed
}

export interface Goal {
  id: string;
  title: string;
  category: 'professional' | 'personal';
  targetDate: string;
  progress: number; // 0 to 100
  keyResults: { id: string; title: string; completed: boolean }[];
}

export interface Timeblock {
  id: string;
  title: string;
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  date: string; // YYYY-MM-DD
  taskId?: string;
}

export interface UserProfile {
  name: string;
  goals: string[];
  peakHours: string;
  distractions: string[];
  tools: string[];
  chronotype: 'morning' | 'night' | 'flexible';
  energyLevel: number; // 1-10
  mood: string; // positive, focused, tired, overwhelmed, etc.
  onboarded: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'nexus';
  text: string;
  timestamp: string;
  actions?: {
    tasks?: Partial<Task>[];
    notionTemplate?: string;
    emailDraft?: { subject: string; body: string };
    habits?: string[];
    timeblocks?: Partial<Timeblock>[];
  };
}

export interface PomodoroSession {
  totalMinutes: number;
  completedAt: string;
  type: 'work' | 'short-break' | 'long-break';
}
