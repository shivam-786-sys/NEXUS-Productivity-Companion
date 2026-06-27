import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Sparkles, ArrowRight, Clock, ShieldAlert, CheckCircle2, User, HelpCircle, Laptop } from 'lucide-react';
import { motion } from 'motion/react';

interface OnboardingProps {
  onComplete: (profile: UserProfile) => void;
}

export default function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [goals, setGoals] = useState(['', '', '']);
  const [peakHours, setPeakHours] = useState('09:00 AM - 12:00 PM');
  const [chronotype, setChronotype] = useState<'morning' | 'night' | 'flexible'>('morning');
  const [distractions, setDistractions] = useState<string[]>([]);
  const [tools, setTools] = useState<string[]>([]);

  const availableDistractions = ['Social Media', 'Meetings', 'Cluttered Workspace', 'Slack/Teams Notifications', 'Noisy Environment', 'Lack of Plan'];
  const availableTools = ['Notion', 'Gmail', 'Google Calendar', 'Slack', 'Jira', 'Trello', 'Github'];

  const handleGoalChange = (index: number, value: string) => {
    const updatedGoals = [...goals];
    updatedGoals[index] = value;
    setGoals(updatedGoals);
  };

  const toggleDistraction = (item: string) => {
    setDistractions(prev =>
      prev.includes(item) ? prev.filter(d => d !== item) : [...prev, item]
    );
  };

  const toggleTool = (item: string) => {
    setTools(prev =>
      prev.includes(item) ? prev.filter(t => t !== item) : [...prev, item]
    );
  };

  const handleFinish = () => {
    if (!name.trim()) return;
    const finalGoals = goals.filter(g => g.trim() !== '');
    onComplete({
      name,
      goals: finalGoals.length > 0 ? finalGoals : ['Master daily tasks', 'Build steady focus', 'Unlock full potential'],
      peakHours,
      chronotype,
      distractions,
      tools,
      energyLevel: 8,
      mood: 'Focused',
      onboarded: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E0E0E0] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(242,125,38,0.04),transparent)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(255,78,0,0.02),transparent)] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 15 }} 
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-xl bg-[#0A0A0B] border border-white/10 rounded-2xl p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden"
      >
        {/* Glow indicator */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-[2px] bg-gradient-to-r from-[#F27D26] via-[#FF4E00] to-[#F27D26] rounded-full" />

        {/* Step progress */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#F27D26] animate-pulse" />
            <span className="font-mono text-xs text-[#F27D26] uppercase tracking-widest font-semibold">NEXUS Co-Pilot</span>
          </div>
          <div className="text-xs font-mono text-gray-500">
            Step {step} of 4
          </div>
        </div>

        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-[#F27D26] tracking-tight">
                Activate NEXUS
              </h1>
              <p className="text-sm text-gray-400">
                The most advanced AI-powered productivity companion. Proactive, intelligent, and designed for unstoppable execution.
              </p>
            </div>

            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-white font-semibold">
                  What should we call you?
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-500" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl pl-10 pr-4 py-3 outline-none text-white placeholder-gray-600 transition-all text-sm"
                    autoFocus
                  />
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-[#F27D26] font-medium text-xs font-mono uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-[#F27D26]" />
                  NEXUS Core Directive
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  "We combine GTD, Eisenhower Matrix, Pomodoro, Atomic Habits, and Deep Work to deliver elite, highly adaptive task execution."
                </p>
              </div>
            </div>

            <button
              onClick={() => name.trim() && setStep(2)}
              disabled={!name.trim()}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] disabled:from-white/5 disabled:to-white/5 disabled:text-gray-600 disabled:cursor-not-allowed text-black font-bold rounded-xl shadow-lg hover:shadow-orange-500/10 transition-all text-sm cursor-pointer"
            >
              Initialize Connection <ArrowRight className="w-4 h-4 text-black" />
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                Define Your Mission
              </h2>
              <p className="text-sm text-gray-400">
                Hi <span className="text-[#F27D26] font-semibold">{name}</span>. What are your top 1-3 critical goals right now? We will prioritize everything around these.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {goals.map((goal, index) => (
                <div key={index} className="space-y-1">
                  <label className="block text-[10px] font-mono uppercase tracking-wider text-gray-500">
                    Goal #{index + 1}
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => handleGoalChange(index, e.target.value)}
                    placeholder={`e.g., ${index === 0 ? 'Launch Q3 Marketing Campaign' : index === 1 ? 'Build daily fitness habit' : 'Read 2 books this month'}`}
                    className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-4 py-3 outline-none text-white placeholder-gray-600 transition-all text-sm"
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-[#111112] hover:bg-white/5 border border-white/10 text-gray-400 rounded-xl text-sm font-medium transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold rounded-xl text-sm transition-all cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Understand Your Biology
              </h2>
              <p className="text-sm text-gray-400">
                Productivity starts with biological alignment. Let's calibrate your peak performance window.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#F27D26] font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#F27D26]" /> What is your chronotype?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'morning', label: 'Morning Owl', desc: 'Peak: 7 AM - Noon' },
                    { id: 'night', label: 'Night Owl', desc: 'Peak: 6 PM - 11 PM' },
                    { id: 'flexible', label: 'Flexible / Varying', desc: 'Changes often' },
                  ].map((type) => (
                    <button
                      key={type.id}
                      onClick={() => setChronotype(type.id as any)}
                      className={`p-3 rounded-xl border text-left transition-all flex flex-col justify-between cursor-pointer ${
                        chronotype === type.id
                          ? 'bg-[#F27D26]/10 border-[#F27D26] text-white shadow-lg shadow-orange-500/5'
                          : 'bg-[#111112] border-white/5 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      <span className="font-semibold text-xs text-white">{type.label}</span>
                      <span className="text-[10px] text-gray-500 mt-1">{type.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-white font-semibold">
                  Specify Peak Productivity Hours
                </label>
                <input
                  type="text"
                  value={peakHours}
                  onChange={(e) => setPeakHours(e.target.value)}
                  placeholder="e.g., 09:00 AM - 12:00 PM"
                  className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-4 py-3 outline-none text-white placeholder-gray-600 transition-all text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(2)}
                className="flex-1 py-3 bg-[#111112] hover:bg-white/5 border border-white/10 text-gray-400 rounded-xl text-sm font-medium transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={() => setStep(4)}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#F27D26] hover:bg-[#FF4E00] text-black font-bold rounded-xl text-sm transition-all cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white tracking-tight">
                Environmental Shields & Integrations
              </h2>
              <p className="text-sm text-gray-400">
                Identify obstacles we need to block, and workspace tools we'll assist you with.
              </p>
            </div>

            <div className="space-y-4 pt-2">
              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-red-400 font-semibold flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-500" /> What distracts you most? (Select all)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableDistractions.map((item) => (
                    <button
                      key={item}
                      onClick={() => toggleDistraction(item)}
                      className={`px-3 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                        distractions.includes(item)
                          ? 'bg-red-500/10 border-red-500/30 text-red-400'
                          : 'bg-[#111112] border-white/10 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#F27D26] font-semibold flex items-center gap-1">
                  <Laptop className="w-3.5 h-3.5" /> Tools you use regularly
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTools.map((item) => (
                    <button
                      key={item}
                      onClick={() => toggleTool(item)}
                      className={`px-3 py-1.5 rounded-lg border text-xs transition-all cursor-pointer ${
                        tools.includes(item)
                          ? 'bg-[#F27D26]/10 border-[#F27D26]/30 text-[#F27D26]'
                          : 'bg-[#111112] border-white/10 text-gray-400 hover:border-white/20'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setStep(3)}
                className="flex-1 py-3 bg-[#111112] hover:bg-white/5 border border-white/10 text-gray-400 rounded-xl text-sm font-medium transition-all cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleFinish}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black rounded-xl text-sm font-bold shadow-lg shadow-orange-500/20 transition-all font-mono uppercase tracking-wider cursor-pointer"
              >
                Launch NEXUS <Sparkles className="w-4 h-4 text-black animate-spin-slow" />
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
