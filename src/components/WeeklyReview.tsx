import React, { useState } from 'react';
import { Task, Habit, Goal } from '../types';
import { Calendar, CheckSquare, Brain, ArrowRight, Loader2, Sparkles, TrendingUp, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WeeklyReviewProps {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  onAddPlanToChat: (planText: string) => void;
}

export default function WeeklyReview({ tasks, habits, goals, onAddPlanToChat }: WeeklyReviewProps) {
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [weeklyPlan, setWeeklyPlan] = useState<string | null>(null);
  
  // Custom user reflection inputs
  const [learningLog, setLearningLog] = useState('');
  const [blockerLog, setBlockerLog] = useState('');

  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);

  const handleGeneratePlan = async () => {
    setLoadingPlan(true);
    setWeeklyPlan(null);

    const promptText = `
Perform a structured Weekly review and formulate next week's master plan based on these metrics:
- Completed Tasks (Wins): ${completedTasks.map(t => t.title).join(', ') || 'None completed yet'}
- Incomplete Tasks: ${pendingTasks.map(t => t.title).join(', ') || 'None pending'}
- Goals/OKRs Progress: ${goals.map(g => `${g.title} (${g.progress}% progress)`).join(', ') || 'None tracked'}
- Reflection Lessons Learned: ${learningLog || 'None logged'}
- Main Obstacles/Blockers: ${blockerLog || 'None logged'}

Generate:
1. An objective critique of this week's achievements.
2. A list of 3-5 high-priority, actionable focuses for next week.
3. An hour-by-hour timeblock or strategy advice considering their peak productivity hours.
Respond with highly encouraging, coaching, and motivating language.
`;

    try {
      const response = await fetch('/api/nexus/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptText,
          history: [],
          profile: { name: 'User' }
        })
      });

      if (!response.ok) throw new Error();
      const data = await response.json();
      setWeeklyPlan(data.reply);
      onAddPlanToChat(data.reply);
    } catch (err) {
      setWeeklyPlan("⚠️ Connection with server failed. Please ensure your API keys are established in Settings > Secrets.");
    } finally {
      setLoadingPlan(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Reflection Workbook */}
      <div className="lg:col-span-2 space-y-6">
        
        <div className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="border-b border-white/10 pb-2">
            <h3 className="text-base font-bold text-white">Weekly Review & Reflection</h3>
            <p className="text-xs text-gray-400">Structured reviews calibrate your direction. Conduct this every Sunday to stay focused.</p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-1">
                <Brain className="w-3.5 h-3.5 text-[#F27D26]" /> What did you learn this week?
              </label>
              <textarea
                value={learningLog}
                onChange={(e) => setLearningLog(e.target.value)}
                placeholder="Log core insights, wins, or discoveries..."
                className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-3.5 py-3 text-xs text-white outline-none h-24 resize-none leading-relaxed placeholder-gray-600 transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 text-red-400" /> What were your biggest friction points?
              </label>
              <textarea
                value={blockerLog}
                onChange={(e) => setBlockerLog(e.target.value)}
                placeholder="What slowed you down? Distractions, meetings, unclear goals..."
                className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-3.5 py-3 text-xs text-white outline-none h-24 resize-none leading-relaxed placeholder-gray-600 transition-all"
              />
            </div>

            <button
              onClick={handleGeneratePlan}
              disabled={loadingPlan}
              className="w-full py-3 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold rounded-xl text-xs shadow-lg hover:shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              {loadingPlan ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Master Plan...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-black animate-pulse" />
                  <span>Generate Next Week's Master Plan</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Plan Output displaying inline */}
        <AnimatePresence>
          {weeklyPlan && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden space-y-4"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />
              <div className="border-b border-white/10 pb-2">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#F27D26]" /> NEXUS Strategic Action Plan
                </h4>
              </div>
              <pre className="text-xs font-sans text-gray-300 whitespace-pre-wrap leading-relaxed max-h-[24rem] overflow-y-auto">
                {weeklyPlan}
              </pre>
              <div className="text-[10px] text-gray-500 font-mono italic">
                *This plan has also been injected into your Co-Pilot Chat logs.
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Historical Stats sidebar */}
      <div className="space-y-6">
        
        {/* Weekly accomplishments */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
            <Trophy className="w-4 h-4 text-amber-500" /> Accomplishments Summary
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center bg-[#111112] p-3 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Incomplete Objectives</span>
              <span className="text-xs font-mono font-bold text-white">{pendingTasks.length}</span>
            </div>
            
            <div className="flex justify-between items-center bg-[#111112] p-3 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Wins Completed This Week</span>
              <span className="text-xs font-mono font-bold text-emerald-400">+{completedTasks.length}</span>
            </div>

            <div className="flex justify-between items-center bg-[#111112] p-3 rounded-xl border border-white/5">
              <span className="text-xs text-gray-400">Active Streaks</span>
              <span className="text-xs font-mono font-bold text-amber-500">
                {habits.filter(h => h.streak > 0).length} habits active
              </span>
            </div>
          </div>
        </div>

        {/* Review checklist */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-3">
          <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Review Protocol Checklist</span>
          <div className="space-y-2">
            {[
              "Clear task inbox (process all open tasks)",
              "Audit habits (review streak health)",
              "Calibrate long-term goals & OKRs progress",
              "Reflect on blockers (mental and physical)",
              "Generate next week's master strategy plan"
            ].map((stepText, idx) => (
              <div key={idx} className="flex items-start gap-2 bg-[#111112] p-2.5 rounded-lg border border-white/5">
                <input type="checkbox" className="mt-0.5 rounded border-white/10 bg-transparent accent-[#F27D26] cursor-pointer" />
                <span className="text-[11px] text-gray-300 leading-tight">{stepText}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
