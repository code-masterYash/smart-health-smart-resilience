import React, { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';
import {
  Bot,
  Sparkles,
  X,
  Send,
  Globe,
  Radio,
  ArrowRight,
  Shield,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface CopilotModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  onNavigateTab: (tab: string) => void;
  onSelectPhc: (phcId: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  suggestedAction?: string;
  relatedPhcs?: string[];
}

export const MultilingualCopilotModal: React.FC<CopilotModalProps> = ({
  isOpen,
  onClose,
  language,
  setLanguage,
  onNavigateTab,
  onSelectPhc,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      text: `Hello! I am HEALTHGRID AI Copilot, your multilingual clinical & supply-chain decision-support assistant. Ask me anything in English, Telugu (తెలుగు), Hindi (हिन्दी), Tamil (தமிழ்), Kannada (ಕನ್ನಡ), or Bengali (বাংলা) regarding inventory shortages, outbreak clusters, bed capacity, or redistribution plans.`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [inputQuery, setInputQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (!isOpen) return null;

  const quickPromptChips = [
    { label: 'Which PHCs face shortages next week?', query: 'Which PHCs face critical medicine stockouts within the next 7 days?' },
    { label: 'తెలుగు: విశాఖపట్నం పరిస్థితి', query: 'విశాఖపట్నం జిల్లాలోని పీహెచ్‌సీలలో అత్యవసర ఔషధాల కొరత మరియు డెంగ్యూ తీవ్రత ఎలా ఉంది?' },
    { label: 'हिन्दी: बिस्तर और स्टाफ की स्थिति', query: 'किन प्राथमिक स्वास्थ्य केंद्रों में बिस्तरों और डॉक्टरों की सबसे अधिक कमी है?' },
    { label: 'Explain PHC-204 score', query: 'Explain in detail why PHC Bheemili (PHC-204) has a critical risk score and what actions are recommended.' },
    { label: 'Show top redistribution routes', query: 'What are the top 3 AI resource redistribution transfers recommended right now?' },
  ];

  const handleSendMessage = async (queryToSend?: string) => {
    const text = queryToSend || inputQuery;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryToSend) setInputQuery('');
    setIsLoading(true);

    try {
      const response = await api.askCopilot(text, language);
      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: response.reply,
        timestamp: new Date().toLocaleTimeString(),
        suggestedAction: response.suggestedAction,
        relatedPhcs: response.relatedPhcs,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'bot',
        text: `Sorry, I encountered an issue: ${err.message}. Please try again.`,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-3xl h-[650px] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="bg-slate-950 px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow text-white">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center">
                HEALTHGRID Multilingual AI Copilot
                <Sparkles className="w-3.5 h-3.5 text-amber-300 ml-1.5" />
              </h3>
              <p className="text-[11px] text-slate-400">
                Powered by Gemini • Real-time clinical telemetry & sovereign federated context
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Language Selector */}
            <div className="flex items-center bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-emerald-400 mr-1.5" />
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer"
              >
                <option value="en" className="bg-slate-900">English</option>
                <option value="te" className="bg-slate-900">తెలుగు (Telugu)</option>
                <option value="hi" className="bg-slate-900">हिन्दी (Hindi)</option>
                <option value="ta" className="bg-slate-900">தமிழ் (Tamil)</option>
                <option value="kn" className="bg-slate-900">ಕನ್ನಡ (Kannada)</option>
                <option value="bn" className="bg-slate-900">বাংলা (Bengali)</option>
              </select>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Prompt Chips */}
        <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 overflow-x-auto flex space-x-2">
          {quickPromptChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip.query)}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 rounded-full text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Message Stream */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3.5 shadow ${
                  m.sender === 'user'
                    ? 'bg-cyan-600 text-white rounded-tr-none'
                    : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none leading-relaxed'
                }`}
              >
                <div className="text-[10px] text-slate-400 mb-1 flex items-center justify-between">
                  <span>{m.sender === 'user' ? 'You (Authorized Officer)' : 'HealthGrid Copilot'}</span>
                  <span>{m.timestamp}</span>
                </div>
                <div className="whitespace-pre-wrap font-sans text-xs">{m.text}</div>

                {/* Optional Action or PHC chips from Bot */}
                {m.relatedPhcs && m.relatedPhcs.length > 0 && (
                  <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[10px] text-slate-400">Jump to Node:</span>
                    {m.relatedPhcs.map((pid) => (
                      <button
                        key={pid}
                        onClick={() => {
                          onSelectPhc(pid);
                          onClose();
                        }}
                        className="px-2 py-0.5 bg-slate-900 hover:bg-cyan-950 text-cyan-300 rounded border border-slate-700 text-[10px] font-semibold flex items-center space-x-1"
                      >
                        <span>{pid}</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none p-3 text-xs text-slate-400 flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
                <span>HealthGrid AI is analyzing live hospital telemetry and formulating response...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 bg-slate-950 border-t border-slate-800 flex items-center space-x-2"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder={`Ask in ${language.toUpperCase()} (e.g., తెలుగు / हिन्दी / English)...`}
            className="flex-1 bg-slate-900 border border-slate-700 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl font-bold text-xs flex items-center space-x-1.5 shadow disabled:opacity-40 cursor-pointer transition-all"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
