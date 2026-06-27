import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, UserProfile, Task, Habit, Timeblock } from '../types';
import { Send, Sparkles, Terminal, Layers, Plus, Calendar, Mail, FileText, Check, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ChatProps {
  profile: UserProfile;
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  onAddTask: (task: Partial<Task>) => void;
  onAddHabit: (title: string) => void;
  onAddTimeblock: (block: Partial<Timeblock>) => void;
}

// Simple custom markdown renderer that styles paragraphs, headers, bold, list items, and code blocks beautifully
function formatMarkdown(text: string) {
  if (!text) return '';
  
  const lines = text.split('\n');
  return lines.map((line, index) => {
    let cleanLine = line;
    
    // Checkboxes
    if (cleanLine.startsWith('- [ ] ') || cleanLine.startsWith('* [ ] ')) {
      return (
        <div key={index} className="flex items-start gap-2 my-1.5 pl-2">
          <input type="checkbox" disabled className="mt-1 rounded border-white/10 bg-[#111112] accent-[#F27D26]" />
          <span className="text-gray-300 text-sm">{cleanLine.substring(6)}</span>
        </div>
      );
    }
    if (cleanLine.startsWith('- [x] ') || cleanLine.startsWith('* [x] ')) {
      return (
        <div key={index} className="flex items-start gap-2 my-1.5 pl-2">
          <input type="checkbox" checked disabled className="mt-1 rounded border-white/10 bg-[#111112] accent-[#F27D26]" />
          <span className="text-gray-500 line-through text-sm">{cleanLine.substring(6)}</span>
        </div>
      );
    }

    // Bullet points
    if (cleanLine.startsWith('- ') || cleanLine.startsWith('* ')) {
      const boldText = parseBold(cleanLine.substring(2));
      return (
        <li key={index} className="list-disc list-inside text-slate-300 text-sm ml-2 my-1 leading-relaxed">
          {boldText}
        </li>
      );
    }

    // Numbered lists
    if (/^\d+\.\s/.test(cleanLine)) {
      const match = cleanLine.match(/^(\d+)\.\s(.*)/);
      if (match) {
        const num = match[1];
        const content = parseBold(match[2]);
        return (
          <div key={index} className="flex gap-2 text-sm text-gray-300 ml-2 my-1 leading-relaxed">
            <span className="font-mono text-[#F27D26] font-semibold">{num}.</span>
            <span>{content}</span>
          </div>
        );
      }
    }

    // Headers
    if (cleanLine.startsWith('### ')) {
      return <h4 key={index} className="text-sm font-semibold text-white mt-4 mb-2 uppercase tracking-wider">{cleanLine.substring(4)}</h4>;
    }
    if (cleanLine.startsWith('## ')) {
      return <h3 key={index} className="text-base font-bold text-white mt-5 mb-2 border-b border-white/10 pb-1">{cleanLine.substring(3)}</h3>;
    }
    if (cleanLine.startsWith('# ')) {
      return <h2 key={index} className="text-lg font-black text-white mt-6 mb-3">{cleanLine.substring(2)}</h2>;
    }

    // Code blocks
    if (cleanLine.startsWith('```')) {
      return null; // Handle standard container styling outside or skip line
    }

    // Empty lines
    if (!cleanLine.trim()) {
      return <div key={index} className="h-2" />;
    }

    // Standard paragraph with bold parsing
    return (
      <p key={index} className="text-slate-300 text-sm leading-relaxed my-1.5">
        {parseBold(cleanLine)}
      </p>
    );
  });
}

function parseBold(text: string) {
  const parts = text.split(/\*\*([^*]+)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="font-bold text-[#F27D26]">{part}</strong>;
    }
    return part;
  });
}

export default function Chat({ profile, messages, setMessages, onAddTask, onAddHabit, onAddTimeblock }: ChatProps) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [appliedActions, setAppliedActions] = useState<{ [key: string]: boolean }>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const presetPrompts = [
    { label: "⚡ Prioritize Daily Tasks", text: "NEXUS, look at my goals and energy levels. Let's intelligently prioritize and structure my daily roadmap right now." },
    { label: "🔥 Create Notion Database Template", text: "Create a complete, copy-pasteable Notion database structure to track my core tasks and goals, with property definitions and standard templates." },
    { label: "⏳ Suggest Time Block Schedule", text: "Create an optimal daily timeblock schedule for a high-focus deep work day, taking into account my peak hours." },
    { label: "🚀 Draft a Follow-up Email", text: "Help me draft a professional, high-impact follow-up email to a project stakeholder summarizing our core deliverables." }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/nexus/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-10), // Pass recent context
          profile
        })
      });

      if (!response.ok) {
        throw new Error('Failed to get companion advice');
      }

      const data = await response.json();

      const nexusMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'nexus',
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actions: {
          tasks: data.suggestedTasks,
          habits: data.suggestedHabits,
          timeblocks: data.suggestedTimeblocks,
          emailDraft: data.suggestedEmailDraft,
          notionTemplate: data.suggestedNotionTemplate
        }
      };

      setMessages(prev => [...prev, nexusMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'nexus',
        text: "⚡ **Transmission Interrupted**: I had trouble contacting my core intelligence modules. Please make sure your Gemini API key is configured in **Settings > Secrets**.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyAction = (type: 'task' | 'habit' | 'timeblock', item: any, actionId: string) => {
    if (appliedActions[actionId]) return;

    if (type === 'task') {
      onAddTask(item);
    } else if (type === 'habit') {
      onAddHabit(item);
    } else if (type === 'timeblock') {
      onAddTimeblock(item);
    }

    setAppliedActions(prev => ({ ...prev, [actionId]: true }));
  };

  const handleCopyText = (text: string, actionId: string) => {
    navigator.clipboard.writeText(text);
    setAppliedActions(prev => ({ ...prev, [actionId]: true }));
    setTimeout(() => {
      setAppliedActions(prev => ({ ...prev, [actionId]: false }));
    }, 3000);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] bg-[#1A1A1C] border border-white/10 rounded-2xl overflow-hidden relative shadow-xl">
      {/* Background Matrix Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(242,125,38,0.03),transparent)] pointer-events-none" />

      {/* Header */}
      <div className="px-6 py-4 border-b border-white/10 bg-[#0A0A0B]/80 flex items-center justify-between z-10 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] flex items-center justify-center shadow-lg shadow-orange-500/20 text-black">
            <Sparkles className="w-5 h-5 text-black stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white tracking-tight text-sm">NEXUS Productivity Co-Pilot</h3>
              <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase tracking-wider bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26]">Proactive</span>
            </div>
            <p className="text-xs text-gray-400">Peak hour analysis, GTD prioritizing, habit loops.</p>
          </div>
        </div>
        <div className="text-xs font-mono text-gray-500 flex items-center gap-1.5">
          <Terminal className="w-3.5 h-3.5 text-[#F27D26]" />
          <span>SYS_CONNECTED</span>
        </div>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 z-10">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center items-center text-center max-w-md mx-auto space-y-6 py-8">
            <div className="w-16 h-16 rounded-2xl bg-[#0A0A0B] border border-white/10 flex items-center justify-center text-[#F27D26] shadow-xl">
              <Sparkles className="w-8 h-8 animate-spin-slow" />
            </div>
            <div className="space-y-2">
              <h4 className="text-lg font-bold text-white">Welcome back, {profile.name}</h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                NEXUS is calibrated and ready. How can we accelerate your execution velocity today? Choose a preset prompt or type an objective.
              </p>
            </div>

            {/* Presets */}
            <div className="grid grid-cols-1 gap-2 w-full pt-4">
              {presetPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(p.text)}
                  className="p-3 text-left bg-[#0A0A0B] hover:bg-white/5 border border-white/5 hover:border-white/10 text-gray-300 hover:text-white rounded-xl text-xs font-medium transition-all duration-250 flex items-center justify-between cursor-pointer"
                >
                  <span>{p.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'} space-y-1`}
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider">{msg.sender}</span>
                <span className="text-[10px] font-mono text-gray-600">{msg.timestamp}</span>
              </div>
              <div className="flex gap-3 max-w-[85%]">
                {msg.sender === 'nexus' && (
                  <div className="w-8 h-8 rounded-lg bg-[#0A0A0B] border border-white/10 flex items-center justify-center flex-shrink-0 text-[#F27D26] mt-1">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}
                <div
                  className={`p-4 rounded-2xl text-sm leading-relaxed shadow-lg ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] text-black font-semibold rounded-tr-none border border-[#FF4E00]/20'
                      : 'bg-[#0A0A0B] text-gray-300 rounded-tl-none border border-white/10'
                  }`}
                >
                  {formatMarkdown(msg.text)}

                  {/* PROACTIVE SUGGESTIONS PANEL */}
                  {msg.sender === 'nexus' && msg.actions && (
                    <div className="mt-5 pt-4 border-t border-white/5 space-y-4">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#F27D26] uppercase tracking-wider">
                        <Layers className="w-3.5 h-3.5" /> Proactive Co-Pilot Deliverables
                      </div>

                      {/* Suggested Tasks */}
                      {msg.actions.tasks && msg.actions.tasks.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Suggested Actionable Tasks</span>
                          <div className="grid grid-cols-1 gap-1.5">
                            {msg.actions.tasks.map((task, tid) => {
                              const actionKey = `task-${msg.id}-${tid}`;
                              return (
                                <div key={tid} className="flex items-center justify-between bg-[#111112] border border-white/5 p-2.5 rounded-lg">
                                  <div className="space-y-0.5">
                                    <div className="flex items-center gap-2">
                                      <span className="font-medium text-white text-xs">{task.title}</span>
                                      <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase tracking-wider ${
                                        task.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                        task.priority === 'medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                        'bg-white/5 text-gray-400 border border-white/10'
                                      }`}>{task.priority}</span>
                                    </div>
                                    <p className="text-[10px] text-gray-500">Category: {task.category} • Estim: {task.duration}m</p>
                                  </div>
                                  <button
                                    onClick={() => handleApplyAction('task', task, actionKey)}
                                    className={`p-1.5 rounded-lg text-xs transition-all flex items-center gap-1 font-medium cursor-pointer ${
                                      appliedActions[actionKey]
                                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                                        : 'bg-[#F27D26]/10 hover:bg-[#F27D26] border border-[#F27D26]/30 text-white hover:text-black'
                                    }`}
                                  >
                                    {appliedActions[actionKey] ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                    <span>{appliedActions[actionKey] ? 'Added' : 'Add to Board'}</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Suggested Habits */}
                      {msg.actions.habits && msg.actions.habits.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Recommended Atomic Habits</span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.actions.habits.map((habit, hid) => {
                              const actionKey = `habit-${msg.id}-${hid}`;
                              return (
                                <div key={hid} className="flex items-center gap-2 bg-[#111112] border border-white/5 px-2.5 py-1.5 rounded-lg">
                                  <span className="text-xs text-gray-300 font-medium">{habit}</span>
                                  <button
                                    onClick={() => handleApplyAction('habit', habit, actionKey)}
                                    className={`p-1 rounded-md text-xs transition-all cursor-pointer ${
                                      appliedActions[actionKey]
                                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                                        : 'bg-[#F27D26]/10 hover:bg-[#F27D26] border border-[#F27D26]/30 text-white hover:text-black'
                                    }`}
                                  >
                                    {appliedActions[actionKey] ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Suggested Timeblocks */}
                      {msg.actions.timeblocks && msg.actions.timeblocks.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Suggested Daily Time Blocks</span>
                          <div className="grid grid-cols-1 gap-1.5">
                            {msg.actions.timeblocks.map((block, bid) => {
                              const actionKey = `block-${msg.id}-${bid}`;
                              return (
                                <div key={bid} className="flex items-center justify-between bg-[#111112] border border-white/5 p-2.5 rounded-lg">
                                  <div className="space-y-0.5">
                                    <span className="font-medium text-white text-xs">{block.title}</span>
                                    <p className="text-[10px] font-mono text-[#F27D26] flex items-center gap-1">
                                      <Calendar className="w-3 h-3 text-[#F27D26]" />
                                      {block.startTime} - {block.endTime}
                                    </p>
                                  </div>
                                  <button
                                    onClick={() => handleApplyAction('timeblock', block, actionKey)}
                                    className={`p-1.5 rounded-lg text-xs transition-all flex items-center gap-1 font-medium cursor-pointer ${
                                      appliedActions[actionKey]
                                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                                        : 'bg-[#F27D26]/10 hover:bg-[#F27D26] border border-[#F27D26]/30 text-white hover:text-black'
                                    }`}
                                  >
                                    {appliedActions[actionKey] ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                    <span>{appliedActions[actionKey] ? 'Allocated' : 'Lock Block'}</span>
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Suggested Email Draft */}
                      {msg.actions.emailDraft && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Generated Email Draft</span>
                          <div className="bg-[#111112] border border-white/5 p-3 rounded-lg space-y-2">
                            <div className="text-xs font-mono border-b border-white/5 pb-1 text-gray-400">
                              <span className="text-gray-600">Subject:</span> {msg.actions.emailDraft.subject}
                            </div>
                            <pre className="text-[11px] font-sans text-gray-400 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                              {msg.actions.emailDraft.body}
                            </pre>
                            <button
                              onClick={() => handleCopyText(`${msg.actions.emailDraft?.subject}\n\n${msg.actions.emailDraft?.body}`, `email-${msg.id}`)}
                              className={`w-full py-1.5 border rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                appliedActions[`email-${msg.id}`]
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  : 'bg-[#0A0A0B] border border-white/5 hover:border-[#F27D26] text-[#F27D26] hover:text-white'
                              }`}
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>{appliedActions[`email-${msg.id}`] ? 'Copied to Clipboard' : 'Copy Email Draft'}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Suggested Notion Template */}
                      {msg.actions.notionTemplate && (
                        <div className="space-y-2">
                          <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Notion-Ready Database Workspace</span>
                          <div className="bg-[#111112] border border-white/5 p-3 rounded-lg space-y-2">
                            <pre className="text-[10px] font-mono text-gray-400 max-h-36 overflow-y-auto whitespace-pre-wrap bg-black/40 p-2 rounded border border-white/5">
                              {msg.actions.notionTemplate}
                            </pre>
                            <button
                              onClick={() => handleCopyText(msg.actions.notionTemplate || '', `notion-${msg.id}`)}
                              className={`w-full py-1.5 border rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                                appliedActions[`notion-${msg.id}`]
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                                  : 'bg-[#0A0A0B] border border-white/5 hover:border-[#F27D26] text-[#F27D26] hover:text-white'
                              }`}
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>{appliedActions[`notion-${msg.id}`] ? 'Copied Markdown' : 'Copy Notion Workspace'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#111112] border border-white/5 flex items-center justify-center text-[#F27D26] animate-spin">
              <Loader2 className="w-4 h-4 animate-spin-slow" />
            </div>
            <div className="p-3 bg-[#0A0A0B] border border-white/10 rounded-2xl text-gray-400 text-xs italic tracking-wide font-mono flex items-center gap-1.5">
              <span>NEXUS processing objectives...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-white/10 bg-[#0A0A0B] z-10">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(input);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder={`Talk to NEXUS, e.g., "Draft an email about Q3 roadmap" or "Help me prioritize goals"...`}
            className="flex-1 bg-[#111112] border border-white/10 focus:border-[#F27D26] rounded-xl px-4 py-3 outline-none text-white placeholder-gray-600 text-xs focus:ring-1 focus:ring-[#F27D26] transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="px-5 bg-gradient-to-tr from-[#F27D26] to-[#FF4E00] hover:from-[#FF4E00] hover:to-[#F27D26] disabled:bg-[#111112] disabled:text-gray-700 disabled:cursor-not-allowed rounded-xl text-black font-bold transition-all duration-200 flex items-center justify-center shadow-lg hover:shadow-orange-500/10 cursor-pointer"
          >
            <Send className="w-4 h-4 text-black" />
          </button>
        </form>
      </div>
    </div>
  );
}
