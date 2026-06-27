import React, { useState, useEffect } from 'react';
import { UserProfile, Task, Habit, Goal, Timeblock, ChatMessage, PomodoroSession } from './types';
import Onboarding from './components/Onboarding';
import Chat from './components/Chat';
import Tasks from './components/Tasks';
import Habits from './components/Habits';
import Pomodoro from './components/Pomodoro';
import DistractionShield from './components/DistractionShield';
import WeeklyReview from './components/WeeklyReview';
import Metrics from './components/Metrics';
import { Sparkles, Terminal, LogOut, Brain, Layers, Flame, Trophy, Calendar, Volume2, ShieldAlert, Award, Clock, Activity, Coffee, Heart } from 'lucide-react';
import { motion } from 'motion/react';

// Mock initial templates
const defaultProfile: UserProfile = {
  name: '',
  goals: [],
  peakHours: '',
  distractions: [],
  tools: [],
  chronotype: 'morning',
  energyLevel: 8,
  mood: 'Focused',
  onboarded: false
};

const initialTasks: Task[] = [
  {
    id: '1',
    title: 'Conduct competitor strategy analysis for Q3 Plan',
    priority: 'high',
    category: 'work',
    quadrant: 'urgent-important',
    duration: 90,
    completed: false,
    dueDate: new Date().toISOString().split('T')[0],
    subtasks: [
      { id: '1-1', title: 'Compile competitor pricing structures', completed: true },
      { id: '1-2', title: 'Highlight value gaps and feature advantages', completed: false },
      { id: '1-3', title: 'Draft strategic response summary', completed: false }
    ],
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'Block focus window to construct marketing guidelines',
    priority: 'medium',
    category: 'work',
    quadrant: 'not-urgent-important',
    duration: 60,
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Hydrate 3 Liters of water and take brief active walk',
    priority: 'low',
    category: 'health',
    quadrant: 'urgent-not-important',
    duration: 15,
    completed: false,
    createdAt: new Date().toISOString()
  }
];

const initialHabits: Habit[] = [
  { id: 'h1', title: 'Morning Deep Focus Sprint (90m)', frequency: 'daily', streak: 4, completionHistory: {} },
  { id: 'h2', title: 'Read high-impact strategy book for 15m', frequency: 'daily', streak: 2, completionHistory: {} }
];

const initialGoals: Goal[] = [
  {
    id: 'g1',
    title: 'Deliver core deliverables for Q3 product priorities',
    category: 'professional',
    targetDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    progress: 33,
    keyResults: [
      { id: 'k1', title: 'Construct end-to-end user onboarding module', completed: true },
      { id: 'k2', title: 'Refine latency parameters below 200ms', completed: false },
      { id: 'k3', title: 'Launch beta segment to 150 early reviewers', completed: false }
    ]
  }
];

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [timeblocks, setTimeblocks] = useState<Timeblock[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [pomodoroSessions, setPomodoroSessions] = useState<PomodoroSession[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'tasks' | 'habits' | 'pomodoro' | 'shield' | 'review' | 'metrics'>('chat');

  // Load state from LocalStorage on mount
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('nexus_profile');
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }

      const storedTasks = localStorage.getItem('nexus_tasks');
      setTasks(storedTasks ? JSON.parse(storedTasks) : initialTasks);

      const storedHabits = localStorage.getItem('nexus_habits');
      setHabits(storedHabits ? JSON.parse(storedHabits) : initialHabits);

      const storedGoals = localStorage.getItem('nexus_goals');
      setGoals(storedGoals ? JSON.parse(storedGoals) : initialGoals);

      const storedBlocks = localStorage.getItem('nexus_blocks');
      setTimeblocks(storedBlocks ? JSON.parse(storedBlocks) : []);

      const storedMsgs = localStorage.getItem('nexus_msgs');
      setChatMessages(storedMsgs ? JSON.parse(storedMsgs) : []);

      const storedSessions = localStorage.getItem('nexus_sessions');
      setPomodoroSessions(storedSessions ? JSON.parse(storedSessions) : []);
    } catch (e) {
      console.error('Error parsing storage context', e);
    }
  }, []);

  // Save changes to LocalStorage
  useEffect(() => {
    if (profile.onboarded) {
      localStorage.setItem('nexus_profile', JSON.stringify(profile));
    }
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('nexus_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('nexus_habits', JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem('nexus_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('nexus_blocks', JSON.stringify(timeblocks));
  }, [timeblocks]);

  useEffect(() => {
    localStorage.setItem('nexus_msgs', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('nexus_sessions', JSON.stringify(pomodoroSessions));
  }, [pomodoroSessions]);

  const handleOnboardingComplete = (newProfile: UserProfile) => {
    setProfile(newProfile);
    // Initial welcome message from NEXUS
    const welcomeMsg: ChatMessage = {
      id: 'welcome',
      sender: 'nexus',
      text: `✅ **NEXUS Connection Established.**\n\nWelcome aboard, **${newProfile.name}**!\n\nI am fully calibrated as your dedicated AI-powered productivity companion. Here's what we are protecting and executing:\n- **Master Goals**: ${newProfile.goals.join(', ')}\n- **Peak Energy Hours**: ${newProfile.peakHours}\n- **Focus System**: Calibrated to shield against *${newProfile.distractions.join(', ') || 'general focus noise'}*.\n\nLet's get straight to work. Open your **GTD Master List** or type an objective below so we can break it down!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages([welcomeMsg]);
    setActiveTab('chat');
  };

  // Co-Pilot Click-to-Apply Callbacks
  const handleAddTaskFromAI = (taskPart: Partial<Task>) => {
    const newTask: Task = {
      id: Math.random().toString(),
      title: taskPart.title || 'New Suggested Task',
      priority: taskPart.priority || 'medium',
      category: taskPart.category || 'work',
      quadrant: taskPart.quadrant || 'urgent-important',
      duration: taskPart.duration || 30,
      completed: false,
      subtasks: [],
      createdAt: new Date().toISOString()
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleAddHabitFromAI = (title: string) => {
    const newHabit: Habit = {
      id: Math.random().toString(),
      title,
      frequency: 'daily',
      streak: 0,
      completionHistory: {}
    };
    setHabits(prev => [newHabit, ...prev]);
  };

  const handleAddTimeblockFromAI = (blockPart: Partial<Timeblock>) => {
    const block: Timeblock = {
      id: Math.random().toString(),
      title: blockPart.title || 'Focus block',
      startTime: blockPart.startTime || '10:00',
      endTime: blockPart.endTime || '11:30',
      date: new Date().toISOString().split('T')[0]
    };
    setTimeblocks(prev => [...prev, block].sort((a, b) => a.startTime.localeCompare(b.startTime)));
  };

  const handleCompleteTaskFromShield = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t));
  };

  const handleAddWeeklyPlanToChat = (planText: string) => {
    const planMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'nexus',
      text: `🚀 **Weekly Review Master Plan Completed!**\n\nHere is your custom formulated layout for the upcoming week:\n\n${planText}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, planMsg]);
  };

  const handleLogOut = () => {
    if (confirm("Reset connection? This will clear local workspace cache.")) {
      localStorage.clear();
      setProfile(defaultProfile);
      setTasks(initialTasks);
      setHabits(initialHabits);
      setGoals(initialGoals);
      setTimeblocks([]);
      setChatMessages([]);
      setPomodoroSessions([]);
      setActiveTab('chat');
    }
  };

  if (!profile.onboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] flex flex-col font-sans select-none overflow-x-hidden antialiased">
      {/* Dynamic Background Glows */}
      <div className="absolute top-0 left-1/4 w-[36rem] h-[36rem] bg-orange-500/[0.02] rounded-full blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-10 right-1/4 w-[28rem] h-[28rem] bg-orange-600/[0.01] rounded-full blur-3xl pointer-events-none" />

      {/* Workspace Header Panel */}
      <header className="border-b border-white/10 bg-[#0A0A0B]/80 backdrop-blur-md sticky top-0 z-50 px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
            <Sparkles className="w-5 h-5 text-black stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-black uppercase tracking-widest text-white">NEXUS Co-Pilot</h1>
              <span className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)] animate-pulse" />
            </div>
            <p className="text-[10px] font-mono text-[#F27D26] uppercase font-bold tracking-widest">Co-Pilot v4.2 — Deep Focus Mode</p>
          </div>
        </div>

        {/* Realtime Energy & Mood Logs */}
        <div className="flex items-center gap-4 flex-wrap justify-center md:justify-end">
          
          {/* Energy gauge slider */}
          <div className="flex items-center gap-2 bg-[#111112] px-3 py-1.5 rounded-xl border border-white/5 text-xs">
            <Activity className="w-3.5 h-3.5 text-[#F27D26]" />
            <span className="text-gray-500 font-mono text-[10px] uppercase">Current Energy:</span>
            <input
              type="range"
              min="1"
              max="10"
              value={profile.energyLevel}
              onChange={(e) => setProfile(prev => ({ ...prev, energyLevel: Number(e.target.value) }))}
              className="w-16 accent-[#F27D26] cursor-pointer h-1 rounded-full bg-white/10"
            />
            <span className="font-mono text-emerald-400 font-bold">{profile.energyLevel * 10}%</span>
          </div>

          {/* Mood Logging select dropdown */}
          <div className="flex items-center gap-2 bg-[#111112] px-3 py-1.5 rounded-xl border border-white/5 text-xs">
            <Heart className="w-3.5 h-3.5 text-red-500" />
            <span className="text-gray-500 font-mono text-[10px] uppercase">Mood:</span>
            <select
              value={profile.mood}
              onChange={(e) => setProfile(prev => ({ ...prev, mood: e.target.value }))}
              className="bg-transparent border-none text-[#E0E0E0] focus:outline-none text-[11px] font-semibold cursor-pointer"
            >
              <option value="Focused">🎯 Focused</option>
              <option value="Energized">🔥 Energized</option>
              <option value="Overwhelmed">🤯 Overwhelmed</option>
              <option value="Tired">😴 Tired</option>
              <option value="Distracted">🌀 Distracted</option>
            </select>
          </div>

          <button
            onClick={handleLogOut}
            className="p-2 rounded-xl bg-[#111112] hover:bg-white/5 border border-white/5 text-gray-500 hover:text-red-400 transition-all text-xs cursor-pointer"
            title="Reset Connection"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container Area */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Navigation Sidebar Drawer */}
        <aside className="lg:col-span-3 bg-[#0A0A0B] border border-white/10 p-4 rounded-2xl flex flex-col gap-5 overflow-x-auto lg:overflow-visible h-full min-h-[400px]">
          <div className="px-2 py-1">
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Workspace Navigation</p>
          </div>
          
          <nav className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'chat' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Brain className="w-4 h-4 text-gray-500" />
              )}
              <span>Command Center</span>
            </button>
            
            <button
              onClick={() => setActiveTab('tasks')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'tasks'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'tasks' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Layers className="w-4 h-4 text-gray-500" />
              )}
              <span>Priorities & Blocks</span>
            </button>

            <button
              onClick={() => setActiveTab('habits')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'habits'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'habits' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Flame className="w-4 h-4 text-gray-500" />
              )}
              <span>Habits & OKRs</span>
            </button>

            <button
              onClick={() => setActiveTab('pomodoro')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'pomodoro'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'pomodoro' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Clock className="w-4 h-4 text-gray-500" />
              )}
              <span>Focus Timer</span>
            </button>

            <button
              onClick={() => setActiveTab('shield')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'shield'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'shield' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-gray-500" />
              )}
              <span>Distraction Shield</span>
            </button>

            <button
              onClick={() => setActiveTab('review')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'review' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Calendar className="w-4 h-4 text-gray-500" />
              )}
              <span>Weekly Review</span>
            </button>

            <button
              onClick={() => setActiveTab('metrics')}
              className={`flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl w-full transition-all whitespace-nowrap lg:whitespace-normal cursor-pointer ${
                activeTab === 'metrics'
                  ? 'bg-white/5 border border-white/10 text-white'
                  : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
              }`}
            >
              {activeTab === 'metrics' ? (
                <div className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_8px_rgba(242,125,38,0.8)]" />
              ) : (
                <Award className="w-4 h-4 text-gray-500" />
              )}
              <span>Productivity Stats</span>
            </button>
          </nav>

          <div className="mt-auto pt-6 hidden lg:block">
            <div className="bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-xl p-4">
              <p className="text-[11px] text-gray-400 uppercase font-bold tracking-tighter mb-2 italic">Deep Work Shield</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-300">Distractions Blocked</span>
                <span className="text-[#F27D26] font-mono font-bold text-sm shadow-[0_0_10px_rgba(242,125,38,0.3)] bg-[#F27D26]/10 px-2 py-0.5 rounded border border-[#F27D26]/20">
                  {tasks.filter(t => t.completed).length * 3 + 14}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Core Workspace Module Content */}
        <main className="lg:col-span-9 space-y-6">
          {activeTab === 'chat' && (
            <Chat
              profile={profile}
              messages={chatMessages}
              setMessages={setChatMessages}
              onAddTask={handleAddTaskFromAI}
              onAddHabit={handleAddHabitFromAI}
              onAddTimeblock={handleAddTimeblockFromAI}
            />
          )}

          {activeTab === 'tasks' && (
            <Tasks
              tasks={tasks}
              setTasks={setTasks}
              timeblocks={timeblocks}
              setTimeblocks={setTimeblocks}
            />
          )}

          {activeTab === 'habits' && (
            <Habits
              habits={habits}
              setHabits={setHabits}
              goals={goals}
              setGoals={setGoals}
            />
          )}

          {activeTab === 'pomodoro' && (
            <Pomodoro
              onSessionComplete={(session) => setPomodoroSessions(prev => [session, ...prev])}
              completedSessions={pomodoroSessions}
            />
          )}

          {activeTab === 'shield' && (
            <DistractionShield
              tasks={tasks}
              onCompleteTask={handleCompleteTaskFromShield}
            />
          )}

          {activeTab === 'review' && (
            <WeeklyReview
              tasks={tasks}
              habits={habits}
              goals={goals}
              onAddPlanToChat={handleAddWeeklyPlanToChat}
            />
          )}

          {activeTab === 'metrics' && (
            <Metrics
              tasks={tasks}
              habits={habits}
              goals={goals}
              pomodoroSessions={pomodoroSessions}
            />
          )}
        </main>

      </div>
    </div>
  );
}
