import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Bot,
  Send,
  ArrowRight
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Opportunity } from '../types';
import { calculateCompatibilityScore, searchOpportunitiesAI } from '../utils/aiMatcher';

interface Props {
  onSelectOpportunity: (opp: Opportunity) => void;
}

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  matchedOpps?: Opportunity[];
}

function renderBoldText(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function getNextMilestone(hours: number): { target: number; label: string } {
  const milestones = [
    { target: 25, label: 'Community Starter (25h)' },
    { target: 60, label: 'Seva Champion (60h)' },
    { target: 100, label: 'Century Club Gold (100h)' },
    { target: 150, label: 'Impact Ambassador (150h)' },
    { target: 250, label: 'Civic Legend (250h)' },
  ];
  return (
    milestones.find(m => m.target > hours) || {
      target: Math.ceil((hours + 1) / 50) * 50,
      label: 'Distinguished Volunteer Milestone',
    }
  );
}

export const AIAssistantDrawer: React.FC<Props> = ({ onSelectOpportunity }) => {
  const {
    aiAssistantOpen,
    setAiAssistantOpen,
    volunteerProfile,
    opportunities,
    ngos,
  } = useApp();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'ai',
      text: `Hello ${volunteerProfile.name}! 👋 I am your VolunteerMatch AI Assistant. I have analyzed your skills (${volunteerProfile.skills.slice(0, 3).join(', ')}), interests in ${volunteerProfile.interests[0] || 'community impact'}, and availability (${volunteerProfile.availability.days.slice(0, 2).join(' & ') || 'flexible'}). How can I help you make an impact today?`,
      timestamp: 'Just now'
    }
  ]);

  if (!aiAssistantOpen) return null;

  const featuredNgo = ngos[1] || ngos[0];
  const cityLabel = volunteerProfile.location.split(',')[0] || 'your area';

  const quickPrompts = [
    `What opportunities best match my ${volunteerProfile.skills[0] || 'top'} skills?`,
    `Show me upcoming weekend shifts near ${cityLabel}`,
    'How close am I to my next service badge?',
    featuredNgo ? `Tell me about ${featuredNgo.name}` : 'Show top verified NGOs',
  ];

  const handleSend = (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setInput('');

    setTimeout(() => {
      const lower = text.toLowerCase();
      let responseText = '';
      let matchedOpps: Opportunity[] = [];

      const matchedNgo = ngos.find(n => lower.includes(n.name.toLowerCase().split(' ')[0]));

      if (lower.includes('badge') || lower.includes('century') || lower.includes('hour') || lower.includes('milestone')) {
        const next = getNextMilestone(volunteerProfile.verifiedHours);
        const remaining = Math.max(0, Number((next.target - volunteerProfile.verifiedHours).toFixed(1)));
        responseText = `You currently have **${volunteerProfile.verifiedHours} verified service hours** across ${volunteerProfile.completedProjectsCount} completed projects! Just **${remaining} more hours** will unlock the **${next.label}** milestone badge.`;
      } else if (matchedNgo) {
        matchedOpps = opportunities.filter(o => o.ngoId === matchedNgo.id);
        responseText = `**${matchedNgo.name}** is a ${matchedNgo.rating}★ ${matchedNgo.verified ? 'verified ' : ''}non-profit based in ${matchedNgo.location}. They focus on **${matchedNgo.category}** and currently have **${matchedOpps.length} open ${matchedOpps.length === 1 ? 'opportunity' : 'opportunities'}** matching your profile.`;
      } else if (lower.includes('saturday') || lower.includes('sunday') || lower.includes('shift') || lower.includes('weekend')) {
        const weekendOpps = opportunities
          .filter(o => o.shifts.some(s => s.dayOfWeek === 'Saturday' || s.dayOfWeek === 'Sunday'))
          .map(o => ({ opp: o, score: calculateCompatibilityScore(volunteerProfile, o).overallScore }))
          .sort((a, b) => b.score - a.score);
        matchedOpps = weekendOpps.slice(0, 3).map(r => r.opp);
        const top = weekendOpps[0];
        responseText = top
          ? `Here are your highest-rated weekend shifts! Your top match is **${top.opp.title}** with **${top.opp.ngoName}** (**${top.score}% compatibility**).`
          : `I couldn't find any weekend-only shifts right now, so try asking about remote or weekday opportunities.`;
      } else {
        const aiSearch = searchOpportunitiesAI(text, opportunities, volunteerProfile);
        matchedOpps = aiSearch.slice(0, 3).map(r => r.opportunity);
        const top = aiSearch[0];
        responseText = top
          ? `Based on your query and profile (${volunteerProfile.experienceLevel}), your strongest match is **${top.opportunity.title}** with **${top.opportunity.ngoName}** (**${top.breakdown.overallScore}% compatibility**). ${top.aiExplanation}`
          : `I analyzed our community database for "${text}" and couldn't find a direct match yet. Try broadening your skills or location filter.`;
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        matchedOpps
      };

      setMessages(prev => [...prev, aiMsg]);
    }, 300);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] bg-white dark:bg-slate-900 shadow-2xl border-l border-emerald-200 dark:border-slate-800 flex flex-col animate-in slide-in-from-right duration-300">
      {/* Drawer Header */}
      <div className="p-4 bg-gradient-to-r from-[#f0faf6] to-[#e4f5ee] dark:from-slate-950 dark:via-emerald-950 dark:to-slate-900 text-slate-900 dark:text-white flex items-center justify-between border-b border-emerald-200 dark:border-emerald-500/20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">VolunteerMatch AI</h3>
              <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-300">Active Matchmaker Assistant</p>
          </div>
        </div>

        <button
          onClick={() => setAiAssistantOpen(false)}
          className="p-1.5 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-emerald-100/70 dark:hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f4f9f7] dark:bg-slate-950">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed shadow-xs ${msg.sender === 'user'
                ? 'bg-slate-900 dark:bg-emerald-600 text-white rounded-br-xs'
                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-emerald-200/70 dark:border-slate-800 rounded-bl-xs'
                }`}
            >
              {msg.sender === 'ai' && (
                <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-1">
                  <Sparkles className="w-3 h-3" />
                  AI Match Recommendation
                </div>
              )}
              <div className="whitespace-pre-line">{renderBoldText(msg.text)}</div>
            </div>

            {msg.matchedOpps && msg.matchedOpps.length > 0 && (
              <div className="mt-2.5 w-full space-y-2">
                {msg.matchedOpps.map(opp => {
                  const score = calculateCompatibilityScore(volunteerProfile, opp).overallScore;
                  return (
                    <div
                      key={opp.id}
                      onClick={() => {
                        onSelectOpportunity(opp);
                        setAiAssistantOpen(false);
                      }}
                      className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-emerald-200 dark:border-emerald-700/60 hover:border-emerald-500 hover:shadow-md transition-all cursor-pointer flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={opp.ngoLogo}
                          alt={opp.ngoName}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                            {opp.title}
                          </h4>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                            <span className="truncate">{opp.ngoName}</span> •{' '}
                            <span className="text-emerald-700 dark:text-emerald-400 font-bold">{score}% match</span>
                          </div>
                        </div>
                      </div>

                      <ArrowRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </div>
                  );
                })}
              </div>
            )}

            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 px-1">{msg.timestamp}</span>
          </div>
        ))}
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-3 bg-white dark:bg-slate-900 border-t border-emerald-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        {quickPrompts.map((p, i) => (
          <button
            key={i}
            onClick={() => handleSend(p)}
            className="text-[11px] whitespace-nowrap bg-emerald-50/70 dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 text-slate-700 dark:text-slate-200 hover:text-emerald-800 dark:hover:text-emerald-300 px-2.5 py-1 rounded-lg border border-emerald-200/80 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-700 transition-all cursor-pointer"
          >
            {p}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Ask about skills, weekend shifts, or NGOs..."
          className="flex-1 text-xs px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="p-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer shrink-0 shadow-xs"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
