import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Loader2, Send, Sparkles, X } from 'lucide-react';
import { SUGGESTED_RESEARCH_QUESTIONS } from '../../data/economicReview2026';

interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  focus?: string;
}

interface AiResearcherDeskProps {
  externalPrompt?: { id: number; focus: string; question: string } | null;
  onClearExternal?: () => void;
  variant?: 'paper' | 'dark';
  defaultFocus?: string;
  suggestedPrompts?: string[];
  description?: string;
}

/** Lightweight safe formatter for model prose (bold **text** and bullet lines) — zero raw HTML */
function renderInlineBold(text: string, isDark: boolean): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className={isDark ? 'font-semibold text-[#FAF6EC]' : 'font-semibold text-[#141310]'}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedReply(text: string, isDark: boolean): React.ReactNode {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let bulletBuffer: string[] = [];

  const flushBullets = (keyPrefix: string) => {
    if (bulletBuffer.length === 0) return;
    blocks.push(
      <ul key={`${keyPrefix}-ul`} className="space-y-1.5 pl-4">
        {bulletBuffer.map((item, idx) => (
          <li
            key={idx}
            className={`relative font-reading text-[14px] leading-[1.6] before:content-['▪'] before:absolute before:-left-3.5 before:text-[10px] before:top-[0.3em] ${
              isDark
                ? 'text-[#E3DCD0] before:text-[#F2C94C]'
                : 'text-[#221F1B] before:text-[#F23026]'
            }`}
          >
            {renderInlineBold(item, isDark)}
          </li>
        ))}
      </ul>
    );
    bulletBuffer = [];
  };

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      flushBullets(`b-${idx}`);
      return;
    }
    if (/^[-*•]\s+/.test(line)) {
      bulletBuffer.push(line.replace(/^[-*•]\s+/, ''));
    } else if (/^#{1,4}\s+/.test(line)) {
      flushBullets(`h-${idx}`);
      blocks.push(
        <div
          key={`h-${idx}`}
          className={`font-mono text-[10.5px] font-bold uppercase tracking-[0.12em] pt-1 ${
            isDark ? 'text-[#F2C94C]' : 'text-[#141310]'
          }`}
        >
          {line.replace(/^#{1,4}\s+/, '')}
        </div>
      );
    } else {
      flushBullets(`p-${idx}`);
      blocks.push(
        <p
          key={`p-${idx}`}
          className={`font-reading text-[14.5px] leading-[1.64] ${
            isDark ? 'text-[#EAE4D7]' : 'text-[#221F1B]'
          }`}
        >
          {renderInlineBold(line, isDark)}
        </p>
      );
    }
  });

  flushBullets('end');
  return <div className="space-y-2.5">{blocks}</div>;
}

export const AiResearcherDesk: React.FC<AiResearcherDeskProps> = ({
  externalPrompt,
  onClearExternal,
  variant = 'paper',
  defaultFocus = '',
  suggestedPrompts,
  description,
}) => {
  const isDark = variant === 'dark';
  const prompts = suggestedPrompts ?? SUGGESTED_RESEARCH_QUESTIONS;

  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState('');
  const [focusLabel, setFocusLabel] = useState(defaultFocus);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastHandledIdRef = useRef<number | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFocusLabel(defaultFocus);
  }, [defaultFocus]);

  const sendQuestion = async (rawQuestion: string, customFocus?: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const activeFocus = (customFocus ?? focusLabel).trim();
    setError(null);
    setLoading(true);
    setInput('');

    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
      focus: activeFocus || undefined,
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/researcher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          focus: activeFocus || undefined,
          history: historyPayload,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = (isJson ? await res.json().catch(() => ({})) : {}) as {
        answer?: string;
        error?: string;
      };

      if (!res.ok || !data.answer) {
        if (!isJson && (res.status === 404 || res.status === 405 || res.ok)) {
          setError(
            `AI Researcher server route is not running here (HTTP ${res.status}). On Render, deploy as a Web Service running "npm start" with GROQ_API_KEY set.`
          );
          return;
        }
        setError(
          data.error ||
            `Unable to get an answer from the AI Researcher (HTTP ${res.status}). Please try again.`
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer!,
        },
      ]);
    } catch {
      setError(
        'Connection error while contacting the AI Researcher. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!externalPrompt || lastHandledIdRef.current === externalPrompt.id) return;
    lastHandledIdRef.current = externalPrompt.id;
    setFocusLabel(externalPrompt.focus);
    setInput(externalPrompt.question);
    onClearExternal?.();
  }, [externalPrompt, onClearExternal]);

  useEffect(() => {
    if (messages.length === 0 && !loading) return;
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages.length, loading]);

  return (
    <section
      id={isDark ? 'visualizer-ai-researcher' : 'ai-researcher-desk'}
      aria-label="AI Researcher Desk"
      className={
        isDark
          ? 'print:hidden border-t border-b border-[#2E2A25] bg-[#161411] text-[#F0EBE1]'
          : 'border-t-2 border-b-2 border-[#141310] bg-[#EFECE3] text-[#141310]'
      }
    >
      <div
        className={
          isDark
            ? 'px-5 sm:px-7 py-8 sm:py-10'
            : 'mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-10 py-10 sm:py-14'
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Editorial Desk Column */}
          <div className="lg:col-span-4 space-y-4">
            <div
              className={`inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.16em] ${
                isDark ? 'text-[#F2C94C]' : 'text-[#F23026]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isDark ? 'Visualizer Research Desk' : 'Archive Research Desk'}</span>
            </div>
            <h3
              className={
                isDark
                  ? 'font-condensed text-3xl font-bold uppercase leading-none text-[#F0EBE1]'
                  : 'font-display text-3xl sm:text-[34px] font-bold leading-[1.06] tracking-[-0.02em] text-[#141310]'
              }
            >
              Ask the AI Researcher
            </h3>
            <p
              className={`font-reading text-[14.5px] leading-[1.6] ${
                isDark ? 'text-[#C8BFAF]' : 'text-[#353028]'
              }`}
            >
              {description ??
                'Interrogate any chapter of The Economic Review | 2026, cross-reference figures across the twelve monthly dispatches, or test economic claims against our six archival dossiers.'}
            </p>

            <div
              className={`pt-2 space-y-2 border-t ${
                isDark ? 'border-[#2E2A25]' : 'border-[#141310]/20'
              }`}
            >
              <div
                className={`font-mono text-[9.5px] uppercase tracking-[0.14em] ${
                  isDark ? 'text-[#9E9587]' : 'text-[#5B5449]'
                }`}
              >
                Suggested Prompts
              </div>
              <div className="flex flex-col items-start gap-1.5">
                {prompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendQuestion(q)}
                    className={`group w-full text-left border-b pb-1.5 pt-0.5 flex items-start justify-between gap-2 font-reading text-[13px] leading-snug transition-colors cursor-pointer disabled:opacity-50 ${
                      isDark
                        ? 'border-[#2E2A25] text-[#E3DCD0] hover:text-[#F2C94C]'
                        : 'border-[#141310]/15 text-[#221F1B] hover:text-[#F23026]'
                    }`}
                  >
                    <span>{q}</span>
                    <ArrowUpRight
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        isDark
                          ? 'text-[#8F8679] group-hover:text-[#F2C94C]'
                          : 'text-[#5B5449] group-hover:text-[#F23026]'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Interactive Reading Desk Column */}
          <div
            className={`lg:col-span-8 flex flex-col border ${
              isDark
                ? 'border-[#3E3831] bg-[#0F0E0C]'
                : 'border-[#141310] bg-[#FAF8F3]'
            }`}
          >
            {/* Desk Header Bar */}
            <div
              className={`flex items-center justify-between gap-3 px-4 py-2.5 border-b ${
                isDark
                  ? 'border-[#2E2A25] bg-[#181613]'
                  : 'border-[#141310] bg-[#F4F1EA]'
              }`}
            >
              <div
                className={`flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] ${
                  isDark ? 'text-[#F0EBE1]' : 'text-[#141310]'
                }`}
              >
                <span className="font-bold">Briefing Terminal</span>
                <span className={isDark ? 'text-[#7D7467]' : 'text-[#5B5449]'}>·</span>
                <span className={`truncate max-w-[240px] ${isDark ? 'text-[#B8AFA0]' : 'text-[#5B5449]'}`}>
                  {isDark && defaultFocus ? defaultFocus : '2026 Annual Edition'}
                </span>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                    setFocusLabel(defaultFocus);
                  }}
                  className={`font-mono text-[10px] uppercase tracking-[0.1em] cursor-pointer ${
                    isDark
                      ? 'text-[#9E9587] hover:text-[#F2C94C]'
                      : 'text-[#5B5449] hover:text-[#F23026]'
                  }`}
                >
                  Clear Desk
                </button>
              )}
            </div>

            {/* Conversation Transcript */}
            <div className="min-h-[210px] max-h-[420px] overflow-y-auto px-5 py-5 space-y-5">
              {messages.length === 0 && !loading && (
                <div
                  className={`h-full min-h-[165px] flex flex-col items-start justify-center space-y-2 ${
                    isDark ? 'text-[#9E9587]' : 'text-[#5B5449]'
                  }`}
                >
                  <p
                    className={`font-display italic text-xl ${
                      isDark ? 'text-[#E3DCD0]' : 'text-[#3A352E]'
                    }`}
                  >
                    {isDark
                      ? '“What claim or dataset would you like to stress-test?”'
                      : '“What thread would you like to pull from 2026?”'}
                  </p>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.1em]">
                    Pick a suggested prompt or ask your own research question below.
                  </p>
                </div>
              )}

              {messages.map((msg) => (
                <article
                  key={msg.id}
                  className={
                    msg.role === 'user'
                      ? isDark
                        ? 'border-l-2 border-[#F23026] pl-4 space-y-1'
                        : 'border-l-2 border-[#F23026] pl-4 space-y-1'
                      : isDark
                      ? 'border-l-2 border-[#F2C94C] pl-4 space-y-2 bg-[#1A1714] py-3 pr-3'
                      : 'border-l-2 border-[#141310] pl-4 space-y-2 bg-[#F4F1EA]/65 py-3 pr-3'
                  }
                >
                  <div
                    className={`flex flex-wrap items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] ${
                      isDark ? 'text-[#9E9587]' : 'text-[#5B5449]'
                    }`}
                  >
                    <span
                      className={
                        msg.role === 'user'
                          ? 'font-bold text-[#F23026]'
                          : isDark
                          ? 'font-bold text-[#F2C94C]'
                          : 'font-bold text-[#141310]'
                      }
                    >
                      {msg.role === 'user' ? 'Reader Inquiry' : 'AI Researcher'}
                    </span>
                    {msg.focus && <span>· {msg.focus}</span>}
                  </div>
                  {msg.role === 'user' ? (
                    <p
                      className={`font-reading text-[15px] leading-[1.55] ${
                        isDark ? 'text-[#FAF6EC]' : 'text-[#141310]'
                      }`}
                    >
                      {msg.text}
                    </p>
                  ) : (
                    renderFormattedReply(msg.text, isDark)
                  )}
                </article>
              ))}

              {loading && (
                <div
                  className={`border-l-2 pl-4 py-2 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.1em] ${
                    isDark
                      ? 'border-[#F2C94C] text-[#C8BFAF]'
                      : 'border-[#141310] text-[#4E483F]'
                  }`}
                >
                  <Loader2
                    className={`w-3.5 h-3.5 animate-spin ${
                      isDark ? 'text-[#F2C94C]' : 'text-[#F23026]'
                    }`}
                  />
                  <span>Cross-checking research archive...</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className={`border border-[#F23026] px-3.5 py-2.5 font-mono text-[11px] leading-relaxed ${
                    isDark
                      ? 'bg-[#F23026]/12 text-[#FCA5A5]'
                      : 'bg-[#F23026]/8 text-[#991B1B]'
                  }`}
                >
                  {error}
                </div>
              )}

              <div ref={threadEndRef} />
            </div>

            {/* Active Focus Context Bar */}
            {focusLabel && (
              <div
                className={`px-4 py-1.5 border-t flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.1em] ${
                  isDark
                    ? 'border-[#2E2A25] bg-[#181613] text-[#D7CFC1]'
                    : 'border-[#141310]/20 bg-[#ECE8DE] text-[#353028]'
                }`}
              >
                <span className="truncate">Focused on: {focusLabel}</span>
                <button
                  type="button"
                  onClick={() => setFocusLabel('')}
                  aria-label="Clear focus"
                  className={`cursor-pointer shrink-0 ${
                    isDark ? 'hover:text-[#F2C94C]' : 'hover:text-[#F23026]'
                  }`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Composer Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendQuestion(input);
              }}
              className={`border-t p-3 flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 ${
                isDark
                  ? 'border-[#2E2A25] bg-[#0F0E0C]'
                  : 'border-[#141310] bg-[#FAF8F3]'
              }`}
            >
              <textarea
                rows={2}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void sendQuestion(input);
                  }
                }}
                maxLength={1200}
                placeholder={
                  isDark
                    ? `Ask about "${defaultFocus || 'this report'}", methodology, caveats, or 2026 macro context...`
                    : "Ask about the March oil shock, India's 7.9% GDP, Fed & BoJ hikes, or AI capex..."
                }
                aria-label="Ask the AI Researcher"
                className={`flex-1 bg-transparent px-2 py-1 font-reading text-[14.5px] leading-[1.45] outline-none resize-none ${
                  isDark
                    ? 'text-[#F0EBE1] placeholder:text-[#7D7467]'
                    : 'text-[#141310] placeholder:text-[#7D7467]'
                }`}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 font-mono text-[10.5px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0 ${
                  isDark
                    ? 'bg-[#F2C94C] text-[#11100E] hover:bg-[#F23026] hover:text-[#FFFFFF]'
                    : 'bg-[#141310] text-[#FAF8F3] hover:bg-[#F23026]'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>Analyze</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

interface FloatingAiResearcherProps {
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  externalPrompt?: { id: number; focus: string; question: string } | null;
  onClearExternal?: () => void;
}

export const FloatingAiResearcher: React.FC<FloatingAiResearcherProps> = ({
  open,
  onToggle,
  onClose,
  externalPrompt,
  onClearExternal,
}) => {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [input, setInput] = useState('');
  const [focusLabel, setFocusLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastHandledIdRef = useRef<number | null>(null);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  const sendQuestion = async (rawQuestion: string, customFocus?: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const activeFocus = (customFocus ?? focusLabel).trim();
    setError(null);
    setLoading(true);
    setInput('');

    const userMsg: MessageItem = {
      id: `fu-${Date.now()}`,
      role: 'user',
      text: question,
      focus: activeFocus || undefined,
    };

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await fetch('/api/researcher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          focus: activeFocus || undefined,
          history: historyPayload,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const isJson = contentType.includes('application/json');
      const data = (isJson ? await res.json().catch(() => ({})) : {}) as {
        answer?: string;
        error?: string;
      };

      if (!res.ok || !data.answer) {
        if (!isJson && (res.status === 404 || res.status === 405 || res.ok)) {
          setError(
            `AI Researcher server route is not running here (HTTP ${res.status}). On Render, deploy as a Web Service running "npm start" with GROQ_API_KEY set.`
          );
          return;
        }
        setError(
          data.error ||
            `Unable to get an answer from the AI Researcher (HTTP ${res.status}). Please try again.`
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `fa-${Date.now()}`,
          role: 'assistant',
          text: data.answer!,
        },
      ]);
    } catch {
      setError(
        'Connection error while contacting the AI Researcher. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!externalPrompt || lastHandledIdRef.current === externalPrompt.id) return;
    lastHandledIdRef.current = externalPrompt.id;
    setFocusLabel(externalPrompt.focus);
    setInput(externalPrompt.question);
    onClearExternal?.();
  }, [externalPrompt, onClearExternal]);

  useEffect(() => {
    if (!open || (messages.length === 0 && !loading)) return;
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [open, messages.length, loading]);

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-6 z-50 flex flex-col items-end gap-2.5">
      {open && (
        <div
          role="dialog"
          aria-label="AI Researcher Chatbox"
          className="w-[min(92vw,375px)] border-2 border-[#141310] bg-[#FAF8F3] text-[#141310] shadow-[0_18px_46px_rgba(20,18,16,0.28)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-3.5 py-2.5 border-b border-[#141310] bg-[#EFECE3] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#141310]">
              <Sparkles className="w-3.5 h-3.5 text-[#F23026]" />
              <span>AI Researcher</span>
            </div>
            <div className="flex items-center gap-2.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMessages([]);
                    setError(null);
                    setFocusLabel('');
                  }}
                  className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#5B5449] hover:text-[#F23026] cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close AI Researcher"
                className="text-[#4E483F] hover:text-[#F23026] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="h-[260px] overflow-y-auto px-3.5 py-3 space-y-3 bg-[#FAF8F3]">
            {messages.length === 0 && !loading && (
              <div className="space-y-2.5">
                <p className="font-reading italic text-[13.5px] text-[#353028]">
                  Ask anything about 2026 macro shocks, India&apos;s growth &amp;
                  trade deals, or the six archival dossiers.
                </p>
                <div className="space-y-1.5 pt-1 border-t border-[#141310]/15">
                  {SUGGESTED_RESEARCH_QUESTIONS.slice(0, 3).map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendQuestion(q)}
                      className="w-full text-left font-reading text-[12px] leading-snug text-[#221F1B] hover:text-[#F23026] border-b border-[#141310]/10 pb-1.5 flex items-start justify-between gap-1.5 cursor-pointer"
                    >
                      <span>{q}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0 mt-0.5 text-[#5B5449]" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.role === 'user'
                    ? 'border-l-2 border-[#F23026] pl-2.5 space-y-0.5'
                    : 'border-l-2 border-[#141310] pl-2.5 py-2 pr-2 bg-[#EFECE3]/70 space-y-1.5'
                }
              >
                <div className="font-mono text-[9px] uppercase tracking-[0.12em] text-[#5B5449]">
                  <span
                    className={
                      msg.role === 'user'
                        ? 'font-bold text-[#F23026]'
                        : 'font-bold text-[#141310]'
                    }
                  >
                    {msg.role === 'user' ? 'You' : 'Researcher'}
                  </span>
                  {msg.focus && <span> · {msg.focus}</span>}
                </div>
                {msg.role === 'user' ? (
                  <p className="font-reading text-[13px] leading-[1.48] text-[#141310]">
                    {msg.text}
                  </p>
                ) : (
                  <div className="[&_p]:text-[13px] [&_li]:text-[12.5px]">
                    {renderFormattedReply(msg.text, false)}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[#4E483F] py-1">
                <Loader2 className="w-3 h-3 animate-spin text-[#F23026]" />
                <span>Analyzing archive...</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="border border-[#F23026] bg-[#F23026]/8 px-2.5 py-2 font-mono text-[10.5px] leading-snug text-[#991B1B]"
              >
                {error}
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          {/* Focus Chip */}
          {focusLabel && (
            <div className="px-3 py-1 border-t border-[#141310]/15 bg-[#EFECE3] flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-[#353028]">
              <span className="truncate">Focus: {focusLabel}</span>
              <button
                type="button"
                onClick={() => setFocusLabel('')}
                aria-label="Clear focus"
                className="hover:text-[#F23026] cursor-pointer shrink-0"
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
            className="border-t border-[#141310] bg-[#FAF8F3] p-2 flex items-end gap-2"
          >
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendQuestion(input);
                }
              }}
              maxLength={1200}
              placeholder="Ask the researcher..."
              aria-label="Ask the AI Researcher"
              className="flex-1 bg-transparent px-1.5 py-1 font-reading text-[13px] leading-[1.4] text-[#141310] placeholder:text-[#7D7467] outline-none resize-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question"
              className="p-2 bg-[#141310] text-[#FAF8F3] hover:bg-[#F23026] transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Tiny Chatbox Icon Trigger in the Drawer Area */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-label={open ? 'Close AI Researcher' : 'Open AI Researcher'}
        title="AI Researcher"
        className={`w-9 h-9 border border-[#141310] flex items-center justify-center shadow-[0_6px_18px_rgba(20,18,16,0.22)] transition-colors cursor-pointer ${
          open
            ? 'bg-[#F23026] text-[#FFFFFF] border-[#F23026]'
            : 'bg-[#141310] text-[#FAF8F3] hover:bg-[#F23026] hover:border-[#F23026]'
        }`}
      >
        {open ? (
          <X className="w-4 h-4" />
        ) : (
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="square"
            strokeLinejoin="miter"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>
    </div>
  );
};

