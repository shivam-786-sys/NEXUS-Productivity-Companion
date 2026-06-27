import React from 'react';
import { Task, Habit, Goal, PomodoroSession } from '../types';
import { BarChart3, PieChart, TrendingUp, Flame, CheckCircle, Brain, Calendar } from 'lucide-react';

interface MetricsProps {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  pomodoroSessions: PomodoroSession[];
}

export default function Metrics({ tasks, habits, goals, pomodoroSessions }: MetricsProps) {
  const completedTasks = tasks.filter(t => t.completed);
  const completionRate = tasks.length > 0 ? Math.round((completedTasks.length / tasks.length) * 100) : 0;

  // Eisenhower Distribution
  const q1Count = tasks.filter(t => t.quadrant === 'urgent-important').length;
  const q2Count = tasks.filter(t => t.quadrant === 'not-urgent-important').length;
  const q3Count = tasks.filter(t => t.quadrant === 'urgent-not-important').length;
  const q4Count = tasks.filter(t => t.quadrant === 'not-urgent-not-important').length;
  const totalQuadrantTasks = q1Count + q2Count + q3Count + q4Count || 1;

  const q1Percent = Math.round((q1Count / totalQuadrantTasks) * 100);
  const q2Percent = Math.round((q2Count / totalQuadrantTasks) * 100);
  const q3Percent = Math.round((q3Count / totalQuadrantTasks) * 100);
  const q4Percent = Math.round((q4Count / totalQuadrantTasks) * 100);

  // Focus Stats
  const totalFocusMinutes = pomodoroSessions
    .filter(s => s.type === 'work')
    .reduce((acc, s) => acc + s.totalMinutes, 0);

  // Streaks Leader
  const maxStreakHabit = habits.length > 0 
    ? habits.reduce((max, h) => h.streak > max.streak ? h : max, habits[0]) 
    : null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      
      {/* Task Completion Velocity */}
      <div className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider flex items-center gap-1">
            <BarChart3 className="w-4 h-4 text-[#F27D26]" /> Task Velocity
          </span>
          <span className="text-[10px] font-mono text-gray-500">Inbox Stats</span>
        </div>

        <div className="flex justify-between items-center py-4">
          <div className="space-y-1">
            <h4 className="text-3xl font-black text-white">{completionRate}%</h4>
            <p className="text-xs text-gray-400">Inbox Completion Rate</p>
          </div>
          <div className="w-16 h-16 rounded-full border-4 border-[#F27D26]/10 border-t-[#F27D26] flex items-center justify-center animate-spin-slow">
            <span className="text-[10px] font-bold text-[#F27D26]">SPEED</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5">
          <div className="bg-[#111112] p-2.5 rounded-xl text-center">
            <span className="text-[10px] font-mono text-gray-500 uppercase">Completed</span>
            <p className="text-sm font-bold text-emerald-400 mt-0.5">{completedTasks.length} tasks</p>
          </div>
          <div className="bg-[#111112] p-2.5 rounded-xl text-center">
            <span className="text-[10px] font-mono text-gray-500 uppercase">Pending</span>
            <p className="text-sm font-bold text-gray-400 mt-0.5">{tasks.length - completedTasks.length} tasks</p>
          </div>
        </div>
      </div>

      {/* Eisenhower Matrix Distribution */}
      <div className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider flex items-center gap-1">
            <PieChart className="w-4 h-4 text-[#F27D26]" /> Priority Breakdown
          </span>
          <span className="text-[10px] font-mono text-gray-500">Priority Matrix</span>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-red-400">Quadrant I: Urgent & Important</span>
              <span className="text-gray-400 font-bold">{q1Percent}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#111112] rounded-full overflow-hidden">
              <div className="h-full bg-red-500 rounded-full" style={{ width: `${q1Percent}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-blue-400">Quadrant II: Important, Not Urgent</span>
              <span className="text-gray-400 font-bold">{q2Percent}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#111112] rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${q2Percent}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-amber-400">Quadrant III: Urgent, Not Important</span>
              <span className="text-gray-400 font-bold">{q3Percent}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#111112] rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${q3Percent}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[10px] font-mono">
              <span className="text-gray-400">Quadrant IV: Not Urgent / Important</span>
              <span className="text-gray-400 font-bold">{q4Percent}%</span>
            </div>
            <div className="h-1.5 w-full bg-[#111112] rounded-full overflow-hidden">
              <div className="h-full bg-gray-600 rounded-full" style={{ width: `${q4Percent}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Focus & Habits Compound stats */}
      <div className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl space-y-4 md:col-span-2 lg:col-span-1">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider flex items-center gap-1">
            <TrendingUp className="w-4 h-4 text-[#F27D26]" /> Focus Dynamics
          </span>
          <span className="text-[10px] font-mono text-gray-500">Flow State</span>
        </div>

        <div className="space-y-3 pt-1">
          {/* Total Focus Minutes */}
          <div className="p-3 bg-[#111112] rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono text-gray-500 uppercase">Committed Deep Focus</span>
              <p className="text-lg font-black text-white">{totalFocusMinutes} mins</p>
            </div>
            <Brain className="w-7 h-7 text-[#F27D26] opacity-60" />
          </div>

          {/* Habit Streak Leader */}
          <div className="p-3 bg-[#111112] rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[9px] font-mono text-gray-500 uppercase">Streak Leader</span>
              <p className="text-xs font-bold text-gray-200 truncate max-w-[10rem]">
                {maxStreakHabit ? maxStreakHabit.title : 'None active'}
              </p>
            </div>
            <div className="flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-[10px] font-mono font-bold">
              <Flame className="w-4 h-4 text-[#F27D26]" />
              <span>{maxStreakHabit ? maxStreakHabit.streak : 0}d</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
