import React, { useState, useEffect, useRef } from 'react';
import { PomodoroSession } from '../types';
import { Play, Pause, RotateCcw, Volume2, Flame, Sparkles, CheckCircle, Brain, Coffee, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PomodoroProps {
  onSessionComplete: (session: PomodoroSession) => void;
  completedSessions: PomodoroSession[];
}

export default function Pomodoro({ onSessionComplete, completedSessions }: PomodoroProps) {
  const [workMinutes, setWorkMinutes] = useState(25);
  const [breakMinutes, setBreakMinutes] = useState(5);
  
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  
  // Ambient Sound simulation state
  const [sound, setSound] = useState<'none' | 'lofi' | 'rain' | 'cafe' | 'noise'>('none');
  const [isPlayingSound, setIsPlayingSound] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setTimeLeft((mode === 'work' ? workMinutes : breakMinutes) * 60);
    setIsActive(false);
  }, [workMinutes, breakMinutes, mode]);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  const handleTimerComplete = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Record session
    onSessionComplete({
      totalMinutes: mode === 'work' ? workMinutes : breakMinutes,
      completedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: mode === 'work' ? 'work' : 'short-break',
    });

    // Toggle Mode
    if (mode === 'work') {
      setMode('break');
      alert("🔥 Focus session complete! Time to take a recovery break.");
    } else {
      setMode('work');
      alert("⏰ Break over! Let's lock in and crush the next task.");
    }
  };

  const handlePlayPause = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft((mode === 'work' ? workMinutes : breakMinutes) * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const totalSeconds = (mode === 'work' ? workMinutes : breakMinutes) * 60;
  const progressPercent = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  const ambientTracks = [
    { id: 'none', label: '🔇 No Audio', desc: 'Silence focus' },
    { id: 'lofi', label: '🎧 Lo-Fi Beats', desc: 'Slight rhythmic chill beats' },
    { id: 'rain', label: '🌧️ Cozy Rain', desc: 'Relaxing background downpour' },
    { id: 'cafe', label: '☕ Paris Cafe', desc: 'Muffled chatter & coffee clinks' },
    { id: 'noise', label: '🌊 Pink Noise', desc: 'Steady, deep focus frequencies' },
  ];

  const handleToggleSound = (trackId: any) => {
    setSound(trackId);
    setIsPlayingSound(trackId !== 'none');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Interactive Timer Controls */}
      <div className="lg:col-span-2 bg-[#0A0A0B] border border-white/10 p-6 rounded-2xl shadow-xl flex flex-col items-center justify-center space-y-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-[#F27D26]/5 rounded-full blur-2xl pointer-events-none" />

        {/* Mode indicators */}
        <div className="flex gap-2 p-1.5 bg-[#111112] border border-white/10 rounded-xl">
          <button
            onClick={() => setMode('work')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === 'work' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Brain className="w-3.5 h-3.5 text-[#F27D26]" /> Deep Focus Work
          </button>
          <button
            onClick={() => setMode('break')}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
              mode === 'break' ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" /> Recovery Break
          </button>
        </div>

        {/* Timer numbers */}
        <div className="relative w-56 h-56 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90">
            {/* Background Circle */}
            <circle
              cx="112"
              cy="112"
              r="100"
              className="stroke-white/5 fill-transparent"
              strokeWidth="6"
            />
            {/* Ticking Progress */}
            <circle
              cx="112"
              cy="112"
              r="100"
              className={`fill-transparent transition-all duration-300 ${mode === 'work' ? 'stroke-[#F27D26]' : 'stroke-emerald-500'}`}
              strokeWidth="6"
              strokeDasharray="628"
              strokeDashoffset={628 - (628 * progressPercent) / 100}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-black font-mono tracking-wider text-white">{formatTime(timeLeft)}</span>
            <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest mt-1">
              {isActive ? 'LOCK IN SPRINT' : 'TIMER OFF'}
            </span>
          </div>
        </div>

        {/* Play Pause Reset */}
        <div className="flex gap-4">
          <button
            onClick={handleReset}
            className="p-3 rounded-full bg-[#111112] border border-white/10 hover:border-white/20 text-gray-400 hover:text-white transition-all shadow cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={handlePlayPause}
            className={`p-4 rounded-full text-black font-bold shadow-xl transition-all cursor-pointer ${
              isActive
                ? 'bg-amber-500 hover:bg-amber-400 shadow-amber-500/10'
                : 'bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] shadow-orange-500/15'
            }`}
          >
            {isActive ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black" />}
          </button>
        </div>

        {/* Timer Config Sliders */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm pt-4 border-t border-white/5">
          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 uppercase">
              <span>Work Duration</span>
              <span className="text-[#F27D26] font-bold">{workMinutes}m</span>
            </div>
            <input
              type="range"
              min="5"
              max="60"
              step="5"
              value={workMinutes}
              onChange={(e) => setWorkMinutes(Number(e.target.value))}
              disabled={isActive}
              className="w-full accent-[#F27D26] bg-[#111112] rounded-lg cursor-pointer h-1.5"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 uppercase">
              <span>Break Duration</span>
              <span className="text-emerald-400 font-bold">{breakMinutes}m</span>
            </div>
            <input
              type="range"
              min="1"
              max="30"
              step="1"
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
              disabled={isActive}
              className="w-full accent-emerald-500 bg-[#111112] rounded-lg cursor-pointer h-1.5"
            />
          </div>
        </div>
      </div>

      {/* Ambient Sound and Logs */}
      <div className="space-y-6">
        
        {/* Ambient focus simulation */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
            <Volume2 className="w-4 h-4 text-[#F27D26]" /> Focus Sound Shields
          </div>
          <div className="grid grid-cols-1 gap-2">
            {ambientTracks.map((track) => (
              <button
                key={track.id}
                onClick={() => handleToggleSound(track.id)}
                className={`p-3 text-left border rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                  sound === track.id
                    ? 'bg-[#F27D26]/10 border-[#F27D26]/30 text-[#F27D26]'
                    : 'bg-[#111112] border-white/5 text-gray-400 hover:border-white/15'
                }`}
              >
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-gray-200">{track.label}</span>
                  <p className="text-[10px] text-gray-500">{track.desc}</p>
                </div>
                {sound === track.id && isPlayingSound && (
                  <span className="flex gap-0.5 items-end h-3">
                    <span className="w-0.5 h-3 bg-[#F27D26] rounded animate-pulse" />
                    <span className="w-0.5 h-2 bg-[#F27D26] rounded animate-pulse delay-75" />
                    <span className="w-0.5 h-4 bg-[#F27D26] rounded animate-pulse delay-150" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Tally & Stats Logs */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
            <Award className="w-4 h-4 text-[#F27D26]" /> Focus Milestones
          </div>
          
          <div className="bg-[#111112] p-3.5 rounded-xl flex items-center justify-between">
            <div className="space-y-0.5">
              <span className="text-[10px] font-mono text-gray-500 uppercase">Focus Cycles today</span>
              <p className="text-2xl font-black text-white">{completedSessions.filter(s => s.type === 'work').length}</p>
            </div>
            <Flame className="w-8 h-8 text-[#F27D26] opacity-80" />
          </div>

          <div className="space-y-1 max-h-[8rem] overflow-y-auto pt-1">
            <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest block mb-1">Session Logs</span>
            {completedSessions.length === 0 ? (
              <div className="text-[10px] text-gray-500 italic py-1">No completed focus rounds logged yet. Let's initiate the first sprint!</div>
            ) : (
              completedSessions.map((session, idx) => (
                <div key={idx} className="p-2 bg-[#111112] border border-white/5 rounded-lg flex items-center justify-between">
                  <span className="text-[11px] font-medium text-gray-400">{session.type === 'work' ? '🧠 Deep Focus Sprint' : '☕ Recovery Break'}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono text-[#F27D26]">{session.totalMinutes}m</span>
                    <span className="text-[10px] font-mono text-gray-600">{session.completedAt}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
