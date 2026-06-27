import React, { useState } from 'react';
import { Task, Timeblock, EisenhowerQuadrant, Priority, TaskCategory } from '../types';
import { Plus, Trash2, CheckCircle2, Circle, Clock, Tag, LayoutGrid, Calendar, ListTodo, PlusCircle, Sparkles, ChevronRight, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TasksProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  timeblocks: Timeblock[];
  setTimeblocks: React.Dispatch<React.SetStateAction<Timeblock[]>>;
}

export default function Tasks({ tasks, setTasks, timeblocks, setTimeblocks }: TasksProps) {
  const [activeTab, setActiveTab] = useState<'matrix' | 'gtd' | 'timeblock'>('matrix');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  
  // New Task form state
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [newCategory, setNewCategory] = useState<TaskCategory>('work');
  const [newQuadrant, setNewQuadrant] = useState<EisenhowerQuadrant>('urgent-important');
  const [newDuration, setNewDuration] = useState(30);
  const [newDueDate, setNewDueDate] = useState('');

  // New Subtask form state
  const [subtaskInput, setSubtaskInput] = useState('');

  // New Timeblock form state
  const [tbTitle, setTbTitle] = useState('');
  const [tbStart, setTbStart] = useState('09:00');
  const [tbEnd, setTbEnd] = useState('10:00');

  // Matrix quadrants definition
  const quadrants: { id: EisenhowerQuadrant; title: string; color: string; desc: string }[] = [
    { id: 'urgent-important', title: 'Quadrant I: Do First', color: 'border-red-500/20 bg-red-500/[0.02] text-red-400', desc: 'Urgent & Important' },
    { id: 'not-urgent-important', title: 'Quadrant II: Schedule', color: 'border-[#F27D26]/20 bg-[#F27D26]/[0.02] text-[#F27D26]', desc: 'Important, Not Urgent' },
    { id: 'urgent-not-important', title: 'Quadrant III: Delegate', color: 'border-amber-500/20 bg-amber-500/[0.02] text-amber-400', desc: 'Urgent, Not Important' },
    { id: 'not-urgent-not-important', title: 'Quadrant IV: Eliminate', color: 'border-white/10 bg-white/[0.01] text-gray-400', desc: 'Not Urgent & Not Important' },
  ];

  const categories: TaskCategory[] = ['work', 'personal', 'health', 'learning', 'other'];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newTask: Task = {
      id: Math.random().toString(),
      title: newTitle.trim(),
      priority: newPriority,
      category: newCategory,
      quadrant: newQuadrant,
      duration: Number(newDuration),
      completed: false,
      dueDate: newDueDate || undefined,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTitle('');
    // Auto reset some
    setNewDuration(30);
  };

  const toggleTaskCompleted = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    if (selectedTask && selectedTask.id === id) {
      setSelectedTask(prev => prev ? { ...prev, completed: !prev.completed } : null);
    }
  };

  const handleDeleteTask = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTasks(prev => prev.filter(t => t.id !== id));
    setTimeblocks(prev => prev.filter(b => b.taskId !== id));
    if (selectedTask?.id === id) {
      setSelectedTask(null);
    }
  };

  const handleAddSubtask = (taskId: string) => {
    if (!subtaskInput.trim()) return;
    const newSub = { id: Math.random().toString(), title: subtaskInput.trim(), completed: false };
    
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        const subs = t.subtasks ? [...t.subtasks, newSub] : [newSub];
        return { ...t, subtasks: subs };
      }
      return t;
    }));

    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(prev => {
        if (!prev) return null;
        const subs = prev.subtasks ? [...prev.subtasks, newSub] : [newSub];
        return { ...prev, subtasks: subs };
      });
    }

    setSubtaskInput('');
  };

  const toggleSubtask = (taskId: string, subId: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId && t.subtasks) {
        return {
          ...t,
          subtasks: t.subtasks.map(s => s.id === subId ? { ...s, completed: !s.completed } : s)
        };
      }
      return t;
    }));

    if (selectedTask && selectedTask.id === taskId && selectedTask.subtasks) {
      setSelectedTask(prev => {
        if (!prev || !prev.subtasks) return null;
        return {
          ...prev,
          subtasks: prev.subtasks.map(s => s.id === subId ? { ...s, completed: !s.completed } : s)
        };
      });
    }
  };

  const handleMoveQuadrant = (taskId: string, quad: EisenhowerQuadrant) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, quadrant: quad } : t));
    if (selectedTask && selectedTask.id === taskId) {
      setSelectedTask(prev => prev ? { ...prev, quadrant: quad } : null);
    }
  };

  const handleAddTimeblock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tbTitle.trim()) return;

    const block: Timeblock = {
      id: Math.random().toString(),
      title: tbTitle,
      startTime: tbStart,
      endTime: tbEnd,
      date: new Date().toISOString().split('T')[0]
    };

    setTimeblocks(prev => [...prev, block].sort((a, b) => a.startTime.localeCompare(b.startTime)));
    setTbTitle('');
  };

  const handleDeleteTimeblock = (id: string) => {
    setTimeblocks(prev => prev.filter(b => b.id !== id));
  };

  // Generate hourly slots for time-blocking
  const hours = Array.from({ length: 15 }, (_, i) => {
    const hourNum = i + 8; // 8 AM to 10 PM
    const formatHour = hourNum < 12 ? `${hourNum}:00 AM` : hourNum === 12 ? '12:00 PM' : `${hourNum - 12}:00 PM`;
    const checkValue = `${hourNum.toString().padStart(2, '0')}:00`;
    return { label: formatHour, value: checkValue };
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* Left Workspace Panel: Add and Switch Modes */}
      <div className="lg:col-span-1 space-y-6">
        
        {/* Navigation Tabs */}
        <div className="bg-[#0A0A0B] border border-white/10 p-2 rounded-xl flex flex-col gap-1.5 shadow-xl">
          <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest px-2 pt-1">Productivity Views</span>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'matrix' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Eisenhower Matrix</span>
          </button>
          <button
            onClick={() => setActiveTab('gtd')}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'gtd' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <ListTodo className="w-4 h-4" />
            <span>GTD Master List</span>
          </button>
          <button
            onClick={() => setActiveTab('timeblock')}
            className={`flex items-center gap-2.5 px-3 py-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === 'timeblock' ? 'bg-white/5 border border-white/10 text-white shadow' : 'text-gray-500 hover:bg-white/5 hover:text-gray-300'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Daily Time Blocks</span>
          </button>
        </div>

        {/* Dynamic Add Form */}
        <div className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
            <PlusCircle className="w-4 h-4 text-[#F27D26]" /> Add Objective
          </div>
          
          <form onSubmit={handleAddTask} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What needs to be done?"
                className="w-full bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-3 py-2.5 text-xs text-white outline-none placeholder-gray-600 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                  className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-300 outline-none"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Priority</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as Priority)}
                  className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-300 outline-none"
                >
                  <option value="high">🔥 High</option>
                  <option value="medium">⚡ Medium</option>
                  <option value="low">💤 Low</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Eisenhower Quadrant</label>
              <select
                value={newQuadrant}
                onChange={(e) => setNewQuadrant(e.target.value as EisenhowerQuadrant)}
                className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-2 text-xs text-gray-300 outline-none"
              >
                <option value="urgent-important">Q1: Urgent & Important (Do First)</option>
                <option value="not-urgent-important">Q2: Not Urgent & Important (Schedule)</option>
                <option value="urgent-not-important">Q3: Urgent & Not Important (Delegate)</option>
                <option value="not-urgent-not-important">Q4: Not Urgent & Not Important (Eliminate)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Est. Duration (m)</label>
                <input
                  type="number"
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  min={5}
                  step={5}
                  className="w-full bg-[#111112] border border-white/10 rounded-xl px-3 py-2 text-xs text-white outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-gray-500 uppercase">Due Date</label>
                <input
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full bg-[#111112] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs text-white outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 mt-2 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] text-black font-bold rounded-xl text-xs shadow-lg hover:shadow-orange-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-black" /> Add Task
            </button>
          </form>
        </div>

      </div>

      {/* Main Mode Display */}
      <div className="lg:col-span-3 space-y-6">

        {activeTab === 'matrix' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div>
                <h3 className="text-base font-bold text-white">Eisenhower Priority Matrix</h3>
                <p className="text-xs text-gray-400">Divide objectives according to urgency and importance to stay strategically aligned.</p>
              </div>
              <div className="px-2.5 py-1 rounded bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-[10px] font-mono uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#F27D26]" /> Auto-Categorized
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quadrants.map((quad) => {
                const quadTasks = tasks.filter(t => t.quadrant === quad.id);
                return (
                  <div key={quad.id} className={`border rounded-2xl p-4 min-h-[16rem] flex flex-col justify-between ${quad.color} transition-all`}>
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-xs uppercase tracking-wider">{quad.title}</span>
                        <span className="text-[9px] font-mono bg-black/40 px-1.5 py-0.5 rounded border border-white/5">{quadTasks.length} tasks</span>
                      </div>
                      <p className="text-[10px] opacity-60 mb-3">{quad.desc}</p>

                      <div className="space-y-1.5 max-h-[11rem] overflow-y-auto pr-1">
                        {quadTasks.length === 0 ? (
                          <div className="text-[10px] text-gray-600 italic py-6 text-center">Empty quadrant. High performance mode.</div>
                        ) : (
                          quadTasks.map((task) => (
                            <div
                              key={task.id}
                              onClick={() => setSelectedTask(task)}
                              className={`p-2 bg-[#111112] border border-white/5 rounded-lg flex items-center justify-between gap-2 hover:border-[#F27D26] cursor-pointer transition-all ${task.completed ? 'opacity-50' : ''}`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <button
                                  onClick={(e) => { e.stopPropagation(); toggleTaskCompleted(task.id); }}
                                  className="text-gray-500 hover:text-[#F27D26] flex-shrink-0"
                                >
                                  {task.completed ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Circle className="w-4 h-4" />}
                                </button>
                                <span className={`text-xs truncate ${task.completed ? 'line-through text-gray-500' : 'text-gray-300'}`}>{task.title}</span>
                              </div>
                              <div className="flex items-center gap-1.5 flex-shrink-0">
                                <span className="text-[9px] font-mono text-gray-500 flex items-center gap-0.5"><Clock className="w-2.5 h-2.5 text-gray-650" />{task.duration}m</span>
                                <button onClick={(e) => handleDeleteTask(task.id, e)} className="text-gray-600 hover:text-red-400">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'gtd' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div>
                <h3 className="text-base font-bold text-white">Getting Things Done (GTD) Master Inbox</h3>
                <p className="text-xs text-gray-400">Capture everything immediately, refine priorities, and trace daily checklists.</p>
              </div>
            </div>

            <div className="bg-[#0A0A0B] border border-white/10 rounded-2xl p-4">
              <div className="space-y-2">
                {tasks.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 space-y-2">
                    <CheckSquare className="w-8 h-8 text-gray-700 mx-auto" />
                    <p className="text-xs">No active tasks in your inbox. Add some above or ask NEXUS in chat!</p>
                  </div>
                ) : (
                  tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTask(task)}
                      className={`p-3 bg-[#111112] hover:bg-black/30 border border-white/5 hover:border-[#F27D26]/40 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all ${task.completed ? 'opacity-55' : ''} ${selectedTask?.id === task.id ? 'ring-1 ring-[#F27D26] bg-black/40' : ''}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleTaskCompleted(task.id); }}
                          className="text-gray-500 hover:text-[#F27D26] flex-shrink-0"
                        >
                          {task.completed ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" /> : <Circle className="w-4.5 h-4.5" />}
                        </button>
                        <div className="min-w-0 space-y-0.5">
                          <p className={`text-xs font-semibold truncate ${task.completed ? 'line-through text-gray-500' : 'text-white'}`}>{task.title}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono bg-black/50 border border-white/5 text-gray-400 uppercase tracking-wider">{task.category}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider ${
                              task.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                              task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                              'bg-[#F27D26]/10 text-[#F27D26] border border-[#F27D26]/20'
                            }`}>{task.priority} Priority</span>
                            {task.dueDate && <span className="text-[9px] font-mono text-gray-500">Due: {task.dueDate}</span>}
                            {task.subtasks && task.subtasks.length > 0 && (
                              <span className="text-[9px] font-mono text-[#F27D26] font-medium">
                                Subtasks: {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-gray-550 flex items-center gap-0.5"><Clock className="w-3.5 h-3.5 text-gray-650" />{task.duration}m</span>
                        <button
                          onClick={(e) => handleDeleteTask(task.id, e)}
                          className="text-gray-600 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeblock' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Timeblock Allocation Timeline */}
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <div>
                  <h3 className="text-base font-bold text-white">Daily Time Blocking Planner</h3>
                  <p className="text-xs text-gray-400">Lock down dedicated hourly slots. Zero multitasking, full intensity.</p>
                </div>
              </div>

              <div className="bg-[#0A0A0B] border border-white/10 rounded-2xl p-4 space-y-2">
                {timeblocks.length === 0 ? (
                  <div className="py-12 text-center text-gray-650 italic text-xs">No time blocks committed for today. Generate some in chat or allocate below.</div>
                ) : (
                  timeblocks.map((block) => (
                    <div key={block.id} className="p-3 bg-[#111112] border border-white/5 rounded-xl flex items-center justify-between gap-3">
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-white">{block.title}</p>
                        <p className="text-[10px] font-mono text-[#F27D26] flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#F27D26]" /> {block.startTime} - {block.endTime}
                        </p>
                      </div>
                      <button onClick={() => handleDeleteTimeblock(block.id)} className="text-gray-600 hover:text-red-400 p-1 cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Add custom Timeblock slot */}
              <div className="bg-[#0A0A0B] border border-white/10 p-4 rounded-xl space-y-3">
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Allocate Direct Time Block</span>
                <form onSubmit={handleAddTimeblock} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    value={tbTitle}
                    onChange={(e) => setTbTitle(e.target.value)}
                    placeholder="Block Objective (e.g. Deep Work Strategy)"
                    className="sm:col-span-2 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-lg px-3 py-1.5 text-xs text-white outline-none placeholder-gray-600"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={tbStart}
                      onChange={(e) => setTbStart(e.target.value)}
                      placeholder="09:00"
                      className="w-1/2 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-lg px-2 py-1.5 text-center text-xs text-white outline-none"
                    />
                    <input
                      type="text"
                      value={tbEnd}
                      onChange={(e) => setTbEnd(e.target.value)}
                      placeholder="10:30"
                      className="w-1/2 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-lg px-2 py-1.5 text-center text-xs text-white outline-none"
                    />
                  </div>
                  <button type="submit" className="bg-[#F27D26] hover:bg-[#FF4E00] text-black rounded-lg text-xs font-semibold py-1.5 transition-all cursor-pointer">Lock</button>
                </form>
              </div>
            </div>

            {/* Quick block tips */}
            <div className="bg-[#0A0A0B] border border-white/10 rounded-2xl p-4 h-fit space-y-3">
              <h4 className="text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">Chronotype Guide</h4>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                NEXUS recommends blocking your highest cognitive difficulty tasks during your **Peak Focus Window** (e.g., 9:00 AM - 12:00 PM). Schedule administrative tasks (e.g., emails, follow-ups) for low energy hours.
              </p>
              <div className="border-t border-white/10 pt-2.5">
                <span className="text-[10px] font-mono text-gray-500 uppercase block mb-1">Recommended Blocks</span>
                <div className="space-y-1">
                  {['Deep Focus Sprint (90m)', 'Email & Comms Buffer (30m)', 'Habit Stacking (15m)', 'Weekly Review Align (45m)'].map((p, i) => (
                    <button
                      key={i}
                      onClick={() => setTbTitle(p)}
                      className="w-full text-left p-1.5 text-[10px] bg-[#111112] hover:bg-white/5 border border-white/5 rounded text-gray-400 hover:text-[#F27D26] cursor-pointer"
                    >
                      + {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Task Details & Subtasks Editor (Reveal when selected) */}
        <AnimatePresence>
          {selectedTask && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#0A0A0B] border border-white/10 p-5 rounded-2xl shadow-2xl relative overflow-hidden space-y-4"
            >
              {/* Corner accent glow */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#F27D26]/5 rounded-full blur-xl pointer-events-none" />

              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono font-bold text-[#F27D26] uppercase tracking-widest">Active Task Details</span>
                  <h4 className="text-sm font-bold text-white">{selectedTask.title}</h4>
                </div>
                <button
                  onClick={() => setSelectedTask(null)}
                  className="text-gray-400 hover:text-white text-xs font-mono px-2 py-1 bg-[#111112] rounded border border-white/5 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {/* Quadrant Shift Option */}
              <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/5">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Eisenhower Quadrant</label>
                  <select
                    value={selectedTask.quadrant}
                    onChange={(e) => handleMoveQuadrant(selectedTask.id, e.target.value as EisenhowerQuadrant)}
                    className="w-full bg-[#111112] border border-white/10 rounded-lg px-2 py-1 text-[11px] text-gray-300 outline-none"
                  >
                    <option value="urgent-important">Do First (Urgent & Important)</option>
                    <option value="not-urgent-important">Schedule (Important, Not Urgent)</option>
                    <option value="urgent-not-important">Delegate (Urgent, Not Important)</option>
                    <option value="not-urgent-not-important">Eliminate (Not Urgent & Not Important)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Task Status</label>
                  <button
                    onClick={() => toggleTaskCompleted(selectedTask.id)}
                    className={`w-full py-1 px-2.5 rounded-lg text-[11px] font-medium border text-center transition-all cursor-pointer ${
                      selectedTask.completed
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                        : 'bg-[#F27D26]/10 border border-[#F27D26]/20 text-[#F27D26] hover:bg-[#F27D26] hover:text-black font-semibold'
                    }`}
                  >
                    {selectedTask.completed ? '✓ Completed' : 'Mark Completed'}
                  </button>
                </div>
              </div>

              {/* Subtasks Checklist */}
              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest block">Micro-steps & Subtasks</span>
                
                <div className="space-y-1.5 max-h-[10rem] overflow-y-auto">
                  {!selectedTask.subtasks || selectedTask.subtasks.length === 0 ? (
                    <div className="text-[10px] text-gray-600 italic py-2">No micro-steps added yet. Break down this task to perform better execution.</div>
                  ) : (
                    selectedTask.subtasks.map((sub) => (
                      <div key={sub.id} className="flex items-center gap-2 bg-[#111112] border border-white/5 p-2 rounded-lg">
                        <button
                          onClick={() => toggleSubtask(selectedTask.id, sub.id)}
                          className="text-gray-500 hover:text-[#F27D26]"
                        >
                          {sub.completed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : <Circle className="w-3.5 h-3.5" />}
                        </button>
                        <span className={`text-xs ${sub.completed ? 'line-through text-gray-550' : 'text-gray-300'}`}>{sub.title}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={subtaskInput}
                    onChange={(e) => setSubtaskInput(e.target.value)}
                    placeholder="Add actionable subtask step..."
                    className="flex-1 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-lg px-2.5 py-1.5 text-xs text-white outline-none placeholder-gray-650"
                    onKeyDown={(e) => { if (e.key === 'Enter') handleAddSubtask(selectedTask.id); }}
                  />
                  <button
                    onClick={() => handleAddSubtask(selectedTask.id)}
                    className="px-3 bg-[#111112] hover:bg-white/5 border border-white/10 hover:border-white/20 text-[#F27D26] rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
