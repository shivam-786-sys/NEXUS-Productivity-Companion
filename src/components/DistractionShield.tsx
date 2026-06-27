import React, { useState, useEffect, useRef } from 'react';
import { Task } from '../types';
import { ShieldAlert, Wind, Zap, HelpCircle, ArrowRight, Brain, CheckCircle2, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DistractionShieldProps {
  tasks: Task[];
  onCompleteTask: (id: string) => void;
}

export default function DistractionShield({ tasks, onCompleteTask }: DistractionShieldProps) {
  const [activeShield, setActiveShield] = useState<'none' | 'breath' | 'win' | 'mindset'>('none');
  
  // Breathing state
  const [breathState, setBreathState] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Ready'>('Ready');
  const [breathCount, setBreathCount] = useState(4);
  const [breathCycles, setBreathCycles] = useState(0);
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const breathTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Easy Win state
  const [randomWin, setRandomWin] = useState<Task | null>(null);

  // Mindset State
  const [mindsetIndex, setMindsetIndex] = useState(0);
  const mindsetShifts = [
    {
      title: "Eliminate Choice Friction",
      quote: "Decision fatigue is the primary killer of focus. Don't think about what to do next — let the schedule dictate your action.",
      action: "Pick your single highest priority and hide everything else from your desk."
    },
    {
      title: "The 2-Minute Rule",
      quote: "If a task takes less than two minutes to complete, do it immediately. Action builds positive momentum.",
      action: "Knock out one quick email or file upload right now."
    },
    {
      title: "Protect Cognitive Energy",
      quote: "Deep focus is a finite daily biological resource. Limit multitasking, close open browser tabs, and block notifications.",
      action: "Set your phone to 'Do Not Disturb' and put it in another room."
    },
    {
      title: "Embrace the Friction",
      quote: "The first 10 minutes of starting any hard task always feels painful and cluttered. Keep going — flow state lies just beyond this friction.",
      action: "Open your active document and write just one single paragraph."
    }
  ];

  // Breathing Loop
  useEffect(() => {
    if (isBreathingActive) {
      setBreathState('Inhale');
      setBreathCount(4);
      
      breathTimerRef.current = setInterval(() => {
        setBreathCount((prev) => {
          if (prev <= 1) {
            // Shift breath state
            setBreathState((currentState) => {
              if (currentState === 'Inhale') {
                return 'Hold';
              } else if (currentState === 'Hold') {
                return 'Exhale';
              } else {
                setBreathCycles(c => c + 1);
                return 'Inhale';
              }
            });
            return 4; // Reset to 4 seconds
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
      setBreathState('Ready');
      setBreathCount(4);
    }

    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, [isBreathingActive]);

  // Handle Quick Win selection
  const handlePickEasyWin = () => {
    // Find uncompleted tasks that are relatively short (< 40m)
    const candidates = tasks.filter(t => !t.completed && t.duration <= 45);
    if (candidates.length === 0) {
      setRandomWin(null);
      return;
    }
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    setRandomWin(picked);
  };

  const handleStopBreathing = () => {
    setIsBreathingActive(false);
    setBreathCycles(0);
  };

  return (
    <div className="space-y-6">
      
      {/* Visual Dashboard Welcome */}
      <div className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />
        <div className="space-y-1.5 max-w-xl text-center md:text-left">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <ShieldAlert className="w-5 h-5 text-[#F27D26] animate-pulse" />
            <span className="font-mono text-xs text-[#F27D26] uppercase tracking-widest font-bold">NEXUS Distraction Shield</span>
          </div>
          <h3 className="text-lg font-bold text-white">Feeling Overwhelmed, Scattered, or Distracted?</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Don't let cognitive chaos derail your day. Use our evidence-backed neurological resets to ground your focus, quiet the mental noise, and restore execution velocity.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 justify-center flex-shrink-0">
          <button
            onClick={() => { setActiveShield('breath'); setIsBreathingActive(false); }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeShield === 'breath' ? 'bg-white/5 border border-[#F27D26]/50 text-white shadow' : 'bg-[#111112] border-white/10 text-gray-400 hover:border-white/25'
            }`}
          >
            <Wind className="w-4 h-4 text-[#F27D26]" /> 2-Min Guided Reset
          </button>
          <button
            onClick={() => { setActiveShield('win'); handlePickEasyWin(); }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeShield === 'win' ? 'bg-white/5 border border-[#F27D26]/50 text-white shadow' : 'bg-[#111112] border-white/10 text-gray-400 hover:border-white/25'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-500" /> Easy-Win Dopamine
          </button>
          <button
            onClick={() => { setActiveShield('mindset'); setMindsetIndex(0); }}
            className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
              activeShield === 'mindset' ? 'bg-white/5 border border-[#F27D26]/50 text-white shadow' : 'bg-[#111112] border-white/10 text-gray-400 hover:border-white/25'
            }`}
          >
            <Brain className="w-4 h-4 text-purple-400" /> Mindset Calibration
          </button>
        </div>
      </div>

      {/* Selected Shield View */}
      <AnimatePresence mode="wait">
        {activeShield === 'breath' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="bg-[#0A0A0B] border border-white/10 p-8 rounded-2xl shadow-2xl flex flex-col items-center justify-center space-y-6 relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="text-center space-y-1">
              <span className="text-[10px] font-mono font-bold text-[#F27D26] uppercase tracking-widest">Somatic Calibration</span>
              <h4 className="text-base font-bold text-white">Box Breathing Reset Loop</h4>
              <p className="text-xs text-gray-500 max-w-sm">Quiet the sympathetic nervous system. Inhale 4s, Hold 4s, Exhale 4s.</p>
            </div>

            {/* Breathing Animation Canvas */}
            <div className="relative w-48 h-48 flex items-center justify-center">
              {/* Pulsing ring */}
              <div
                className={`absolute rounded-full border border-[#F27D26]/20 fill-transparent transition-all duration-1000 ${
                  breathState === 'Inhale' ? 'scale-125 bg-[#F27D26]/5 w-40 h-40' :
                  breathState === 'Hold' ? 'scale-125 bg-[#F27D26]/10 w-40 h-40' :
                  breathState === 'Exhale' ? 'scale-75 bg-transparent w-24 h-24' : 'w-32 h-32'
                }`}
              />

              {/* Core Circle */}
              <div className="w-32 h-32 rounded-full bg-[#111112] border border-[#F27D26]/30 shadow-2xl flex flex-col items-center justify-center z-10">
                <span className="text-lg font-black text-white uppercase tracking-wide animate-pulse">{breathState}</span>
                {isBreathingActive && (
                  <span className="text-xs font-mono font-bold text-[#F27D26] mt-1">{breathCount}s</span>
                )}
              </div>
            </div>

            <div className="text-xs font-mono text-gray-400">
              Completed Loops: <span className="text-[#F27D26] font-bold">{breathCycles}</span>
            </div>

            <div className="flex gap-3">
              {!isBreathingActive ? (
                <button
                  onClick={() => setIsBreathingActive(true)}
                  className="px-6 py-2.5 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold rounded-xl text-xs shadow-lg hover:shadow-orange-500/10 transition-all cursor-pointer"
                >
                  Initiate Reset
                </button>
              ) : (
                <button
                  onClick={handleStopBreathing}
                  className="px-6 py-2.5 bg-[#111112] hover:bg-white/5 border border-white/10 text-gray-400 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Pause Loop
                </button>
              )}
            </div>
          </motion.div>
        )}

        {activeShield === 'win' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="space-y-0.5">
                <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-widest">Dopamine Engineering</span>
                <h4 className="text-base font-bold text-white">The "Easy Win" Momentum Builder</h4>
              </div>
              <button
                onClick={handlePickEasyWin}
                className="px-2.5 py-1 rounded bg-[#111112] border border-white/10 hover:border-white/20 text-[#F27D26] hover:text-orange-400 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Re-roll Option
              </button>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Facing huge resistance? Procrastination is often caused by overwhelm. We analyzed your inbox and extracted a **highly accessible, short task** to help you break through the friction immediately.
            </p>

            {randomWin ? (
              <div className="p-4 bg-[#111112] border border-white/10 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center sm:text-left">
                  <span className="text-[8px] font-mono bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/20 px-1.5 py-0.5 rounded uppercase tracking-wider">Fast Execution</span>
                  <h5 className="font-bold text-gray-200 text-sm">{randomWin.title}</h5>
                  <p className="text-[10px] text-gray-500">Category: {randomWin.category} • Estimate: {randomWin.duration} mins • Priority: {randomWin.priority}</p>
                </div>
                
                <button
                  onClick={() => {
                    onCompleteTask(randomWin.id);
                    setRandomWin(prev => prev ? { ...prev, completed: true } : null);
                  }}
                  disabled={randomWin.completed}
                  className={`px-5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 shadow cursor-pointer ${
                    randomWin.completed
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                      : 'bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold shadow-orange-500/10'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{randomWin.completed ? 'Win Claimed!' : 'Complete Right Now'}</span>
                </button>
              </div>
            ) : (
              <div className="py-8 text-center text-gray-500 italic text-xs bg-[#111112] rounded-xl border border-white/5">
                No accessible, short tasks (≤ 45m) left incomplete in your GTD board. Add some tasks first!
              </div>
            )}
          </motion.div>
        )}

        {activeShield === 'mindset' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-2xl space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-white/10 pb-2">
              <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest">Cognitive Calibration</span>
              <span className="text-xs font-mono text-gray-500">{mindsetIndex + 1} of {mindsetShifts.length}</span>
            </div>

            <div className="space-y-4 py-2">
              <div className="space-y-1">
                <h4 className="text-base font-bold text-white">{mindsetShifts[mindsetIndex].title}</h4>
                <p className="text-gray-400 italic text-xs leading-relaxed">
                  "{mindsetShifts[mindsetIndex].quote}"
                </p>
              </div>

              <div className="bg-purple-500/5 border border-purple-500/20 p-3.5 rounded-xl space-y-1">
                <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-widest block">Immediate Action Shield</span>
                <p className="text-xs text-gray-300 font-medium">{mindsetShifts[mindsetIndex].action}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
              <button
                onClick={() => setMindsetIndex(prev => (prev + 1) % mindsetShifts.length)}
                className="px-4 py-2 bg-[#111112] hover:bg-white/5 border border-white/10 hover:border-white/20 text-gray-300 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer"
              >
                <span>Next Shift</span> <ArrowRight className="w-3.5 h-3.5 text-[#F27D26]" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
