import React, { useState } from 'react';
import { Habit, Goal } from '../types';
import { Plus, Check, Flame, Trophy, Calendar, Sparkles, PlusCircle, CheckCircle2, Circle, Trash2, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HabitsProps {
  habits: Habit[];
  setHabits: React.Dispatch<React.SetStateAction<Habit[]>>;
  goals: Goal[];
  setGoals: React.Dispatch<React.SetStateAction<Goal[]>>;
}

export default function Habits({ habits, setHabits, goals, setGoals }: HabitsProps) {
  const [activeTab, setActiveTab] = useState<'habits' | 'goals'>('habits');

  // Habit Form state
  const [newHabitTitle, setNewHabitTitle] = useState('');
  const [newHabitFreq, setNewHabitFreq] = useState<'daily' | 'weekly'>('daily');

  // Goal Form state
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalCat, setNewGoalCat] = useState<'professional' | 'personal'>('professional');
  const [newGoalDate, setNewGoalDate] = useState('');
  const [newKrTitle, setNewKrTitle] = useState('');

  // Handle Habit Checks
  const handleCheckHabit = (id: string) => {
    const today = new Date().toISOString().split('T')[0];
    
    setHabits(prev => prev.map(habit => {
      if (habit.id === id) {
        const history = { ...habit.completionHistory };
        const isChecked = !!history[today];
        
        history[today] = !isChecked;
        
        // Simple streak logic
        let streak = habit.streak;
        if (!isChecked) {
          // If checking off today, add to streak
          streak = habit.lastCompletedDate === getYesterdayDate() || !habit.lastCompletedDate ? streak + 1 : 1;
        } else {
          // If unchecking, subtract from streak
          streak = Math.max(0, streak - 1);
        }

        return {
          ...habit,
          streak,
          lastCompletedDate: !isChecked ? today : habit.lastCompletedDate,
          completionHistory: history
        };
      }
      return habit;
    }));
  };

  const getYesterdayDate = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d.toISOString().split('T')[0];
  };

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitTitle.trim()) return;

    const newHabit: Habit = {
      id: Math.random().toString(),
      title: newHabitTitle.trim(),
      frequency: newHabitFreq,
      streak: 0,
      completionHistory: {}
    };

    setHabits(prev => [newHabit, ...prev]);
    setNewHabitTitle('');
  };

  const handleDeleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  // Goals logic
  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    const targetDate = newGoalDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newGoal: Goal = {
      id: Math.random().toString(),
      title: newGoalTitle.trim(),
      category: newGoalCat,
      targetDate: targetDate,
      progress: 0,
      keyResults: []
    };

    setGoals(prev => [newGoal, ...prev]);
    setNewGoalTitle('');
    setNewGoalDate('');
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleAddKeyResult = (goalId: string) => {
    if (!newKrTitle.trim()) return;

    setGoals(prev => prev.map(goal => {
      if (goal.id === goalId) {
        const krs = [...goal.keyResults, { id: Math.random().toString(), title: newKrTitle.trim(), completed: false }];
        const comp = krs.filter(k => k.completed).length;
        const progress = krs.length > 0 ? Math.round((comp / krs.length) * 100) : 0;
        return { ...goal, keyResults: krs, progress };
      }
      return goal;
    }));

    setNewKrTitle('');
  };

  const handleToggleKeyResult = (goalId: string, krId: string) => {
    setGoals(prev => prev.map(goal => {
      if (goal.id === goalId) {
        const krs = goal.keyResults.map(kr => kr.id === krId ? { ...kr, completed: !kr.completed } : kr);
        const comp = krs.filter(k => k.completed).length;
        const progress = krs.length > 0 ? Math.round((comp / krs.length) * 100) : 0;
        return { ...goal, keyResults: krs, progress };
      }
      return goal;
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* Switcher & Form Panel */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Tracker Tabs */}
        <div className="bg-[#0A0A0B] border border-white/10 p-2 rounded-xl flex flex-col gap-1.5 shadow-xl">
          <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest px-2 pt-1">Calibrate Habit System</span>
          <button
            onClick={() => setActiveTab('habits')}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'habits' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <Flame className="w-4 h-4 text-[#F27D26]" />
            <span>Atomic Habits</span>
          </button>
          <button
            onClick={() => setActiveTab('goals')}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'goals' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>OKRs & Master Goals</span>
          </button>
        </div>

        {/* Dynamic add form */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-4">
          {activeTab === 'habits' ? (
            <form onSubmit={handleAddHabit} className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
                <PlusCircle className="w-4 h-4 text-[#F27D26]" /> Seed Atomic Habit
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Habit Name</label>
                <input
                  type="text"
                  value={newHabitTitle}
                  onChange={(e) => setNewHabitTitle(e.target.value)}
                  placeholder="e.g. Read 15 mins, Hydrate 3L"
                  className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-3 py-2.5 text-xs text-white outline-none placeholder-gray-600 transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Frequency</label>
                <select
                  value={newHabitFreq}
                  onChange={(e) => setNewHabitFreq(e.target.value as any)}
                  className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-300 outline-none"
                >
                  <option value="daily">Daily Habit</option>
                  <option value="weekly">Weekly Habit</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 mt-2 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold rounded-xl text-xs shadow-lg hover:shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" /> Add Habit
              </button>
            </form>
          ) : (
            <form onSubmit={handleAddGoal} className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
                <Trophy className="w-4 h-4 text-[#F27D26]" /> Establish Goal
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Goal Title</label>
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="e.g. Launch SaaS startup MVP"
                  className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-3 py-2.5 text-xs text-white outline-none placeholder-gray-600 transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Category</label>
                  <select
                    value={newGoalCat}
                    onChange={(e) => setNewGoalCat(e.target.value as any)}
                    className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-300 outline-none"
                  >
                    <option value="professional">Work/Career</option>
                    <option value="personal">Personal Life</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Target Date</label>
                  <input
                    type="date"
                    value={newGoalDate}
                    onChange={(e) => setNewGoalDate(e.target.value)}
                    className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 mt-2 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold rounded-xl text-xs shadow-lg hover:shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-black" /> Add Goal
              </button>
            </form>
          )}
        </div>

      </div>

      {/* Habits & Goals Active Displays */}
      <div className="lg:col-span-3 space-y-6">

        {activeTab === 'habits' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div>
                <h3 className="text-base font-bold text-white">Atomic Habits Loop Tracker</h3>
                <p className="text-xs text-gray-400">Atomic systems create consistent wins. Tick off tasks daily to build compound results.</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-mono font-bold text-[#F27D26]">
                <Flame className="w-4 h-4 animate-bounce text-[#F27D26]" /> Keep Streaks Alive
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {habits.length === 0 ? (
                <div className="col-span-2 py-12 text-center bg-[#0A0A0B] border border-white/10 rounded-2xl text-gray-500 text-xs italic">
                  No active habits established. Seed some using the generator or add above!
                </div>
              ) : (
                habits.map((habit) => {
                  const today = new Date().toISOString().split('T')[0];
                  const completedToday = !!habit.completionHistory[today];
                  
                  return (
                    <div key={habit.id} className="bg-[#0A0A0B] border border-white/10 p-4 rounded-2xl flex items-center justify-between gap-4 shadow-md hover:border-white/20 transition-all">
                      <div className="space-y-1.5 min-w-0">
                        <span className="text-[9px] font-mono font-bold text-gray-500 uppercase tracking-widest">{habit.frequency}</span>
                        <h4 className="text-sm font-bold text-white truncate">{habit.title}</h4>
                        
                        <div className="flex items-center gap-2">
                          {/* Streak Badge */}
                          <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-[10px] font-mono font-bold">
                            <Flame className="w-3.5 h-3.5 text-[#F27D26]" />
                            <span>{habit.streak} day streak</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-shrink-0">
                        <button
                          onClick={() => handleCheckHabit(habit.id)}
                          className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
                            completedToday
                              ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400'
                              : 'bg-[#111112] border-white/5 text-gray-550 hover:border-[#F27D26]'
                          }`}
                        >
                          <Check className="w-5 h-5" />
                        </button>
                        <button onClick={() => handleDeleteHabit(habit.id)} className="text-gray-600 hover:text-red-400 p-1 cursor-pointer">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div>
                <h3 className="text-base font-bold text-white">Objectives & Key Results (OKRs)</h3>
                <p className="text-xs text-gray-400">Track high-impact, long-term personal and professional master goals.</p>
              </div>
            </div>

            <div className="space-y-4">
              {goals.length === 0 ? (
                <div className="py-12 text-center bg-[#0A0A0B] border border-white/10 rounded-2xl text-gray-500 text-xs italic">
                  No OKRs established. Track long-term targets here!
                </div>
              ) : (
                goals.map((goal) => (
                  <div key={goal.id} className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl space-y-4 shadow-md relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />

                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono font-bold text-[#F27D26] bg-[#F27D26]/10 border border-[#F27D26]/30 px-1.5 py-0.5 rounded uppercase tracking-widest">{goal.category}</span>
                          <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1"><Calendar className="w-3 h-3 text-[#F27D26]" /> Target: {goal.targetDate}</span>
                        </div>
                        <h4 className="text-sm font-black text-white">{goal.title}</h4>
                      </div>
                      <button onClick={() => handleDeleteGoal(goal.id)} className="text-gray-600 hover:text-red-400 cursor-pointer">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-400 font-medium">Completion Progress</span>
                        <span className="font-mono text-[#F27D26] font-bold">{goal.progress}%</span>
                      </div>
                      <div className="h-2 w-full bg-[#111112] border border-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#F27D26] to-[#FF4E00] rounded-full transition-all duration-500" style={{ width: `${goal.progress}%` }} />
                      </div>
                    </div>

                    {/* Key Results Checklist */}
                    <div className="pt-2 border-t border-white/5 space-y-3">
                      <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider block">Key Deliverables (KRs)</span>
                      
                      <div className="space-y-1.5 max-h-[10rem] overflow-y-auto">
                        {goal.keyResults.map((kr) => (
                          <div key={kr.id} className="flex items-center gap-2.5 bg-[#111112] border border-white/5 p-2.5 rounded-xl">
                            <button
                              onClick={() => handleToggleKeyResult(goal.id, kr.id)}
                              className="text-gray-500 hover:text-[#F27D26] cursor-pointer"
                            >
                              {kr.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                            </button>
                            <span className={`text-xs ${kr.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>{kr.title}</span>
                          </div>
                        ))}
                      </div>

                      {/* Add new Key Result inline */}
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newKrTitle}
                          onChange={(e) => setNewKrTitle(e.target.value)}
                          placeholder="Define high-impact key result deliverable..."
                          className="flex-1 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none placeholder-gray-600"
                          onKeyDown={(e) => { if (e.key === 'Enter') handleAddKeyResult(goal.id); }}
                        />
                        <button
                          onClick={() => handleAddKeyResult(goal.id)}
                          className="px-3 bg-[#111112] hover:bg-white/5 border border-white/10 hover:border-white/20 text-[#F27D26] rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Add KR
                        </button>
                      </div>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
