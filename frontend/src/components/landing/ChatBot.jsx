import { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { CHAT, TOPICS, topicOf } from './chatText';

// The website's language switch sets <html lang>; portal pages are always English.
const readLang = () => (document.documentElement.lang === 'hi' ? 'hi' : 'en');
const watchLang = (changed) => {
  const mo = new MutationObserver(changed);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  return () => mo.disconnect();
};

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <div className="w-7 h-7 rounded-full bg-[#2FBF71] flex items-center justify-center text-xs flex-shrink-0">M</div>
      <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
        <div className="flex gap-1 items-center h-4">
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const lang = useSyncExternalStore(watchLang, readLang);
  const t = CHAT[lang];
  // { say } bot answer and { ask } ready-made question follow the page's language; { text } is what the visitor typed
  const [messages, setMessages] = useState(() => [{ from: 'bot', say: 'welcome', time: new Date() }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [quickRepliesUsed, setQuickRepliesUsed] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    // Show attention bubble after 3s
    const timer = setTimeout(() => setShowBubble(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (open) {
      setShowBubble(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const send = (question, topic, answerLang) => {
    setMessages(prev => [...prev, { from: 'user', ...question, time: new Date() }]);
    setInput('');
    setQuickRepliesUsed(true);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages(prev => [...prev, { from: 'bot', say: topic, lang: answerLang, time: new Date() }]);
    }, 1200 + Math.random() * 600);
  };
  const sendTyped = () => {
    const text = input.trim();
    // a question written in Hindi script gets a Hindi answer, also on the English site
    if (text) send({ text }, topicOf(text), /[\u0900-\u097F]/.test(text) ? 'hi' : undefined);
  };
  const textOf = (m) => m.text || (m.ask ? t.ask[m.ask] : CHAT[m.lang || lang].say[m.say]);

  const formatText = (text) => {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line.split('**').map((part, j) =>
          j % 2 === 1 ? <strong key={j}>{part}</strong> : part
        )}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  const formatTime = (date) => date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const font = lang === 'hi' ? { fontFamily: "'Noto Sans Devanagari', sans-serif" } : undefined;

  return (
    <div style={font}>
      {/* Floating Button */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-2">
        {/* Attention bubble */}
        {showBubble && !open && (
          <div
            className="bg-white border border-slate-200 rounded-2xl rounded-br-none px-3 py-2 shadow-lg text-xs font-medium text-slate-700 max-w-[170px] leading-snug cursor-pointer animate-bounce-slow"
            onClick={() => setOpen(true)}
            style={{ animation: 'fadeInUp 0.4s ease' }}
          >
            {t.bubble}
            <div className="absolute -bottom-2 right-4 w-3 h-3 bg-white border-b border-r border-slate-200 rotate-45" />
          </div>
        )}

        <button
          onClick={() => setOpen(o => !o)}
          id="chatbot-toggle"
          aria-label={open ? t.close : t.openLabel}
          className="relative w-12 h-12 rounded-full bg-gradient-to-br from-[#2FBF71] to-emerald-600 text-white shadow-lg shadow-emerald-500/30 flex items-center justify-center hover:scale-105 transition-transform duration-300"
        >
          {open ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          )}
          {/* unread dot */}
          {!open && (
            <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full border-2 border-white animate-pulse" />
          )}
        </button>
      </div>

      {/* Chat Window */}
      <div
        className="fixed bottom-20 right-4 z-50 w-[calc(100vw-2rem)] max-w-[360px] bg-white rounded-3xl shadow-2xl shadow-slate-900/20 border border-slate-200/80 flex flex-col overflow-hidden"
        style={{
          maxHeight: '560px',
          opacity: open ? 1 : 0,
          transform: open ? 'translateY(0) scale(1)' : 'translateY(20px) scale(0.95)',
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.3s ease, transform 0.3s ease',
        }}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2FBF71] to-emerald-600 px-5 py-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl font-bold text-white border-2 border-white/40">
            M
          </div>
          <div className="flex-1">
            <p className="text-white font-bold text-sm">{t.name}</p>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-300 rounded-full animate-pulse" />
              <span className="text-white/80 text-xs">{t.online}</span>
            </div>
          </div>
          <button onClick={() => setOpen(false)} aria-label={t.close} className="text-white/70 hover:text-white transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-5 h-5">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F8F9FB]" style={{ minHeight: 0 }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex items-end gap-2 ${msg.from === 'user' ? 'flex-row-reverse' : ''}`}>
              {msg.from === 'bot' && (
                <div className="w-7 h-7 rounded-full bg-[#2FBF71] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">M</div>
              )}
              <div className={`max-w-[80%] ${msg.from === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.from === 'user'
                  ? 'bg-[#2FBF71] text-white rounded-br-sm'
                  : 'bg-white text-slate-700 border border-slate-200 rounded-bl-sm shadow-sm'
                }`}>
                  {formatText(textOf(msg))}
                </div>
                <span className="text-[10px] text-slate-400 px-1">{formatTime(msg.time)}</span>
              </div>
            </div>
          ))}
          {typing && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Replies */}
        {!quickRepliesUsed && (
          <div className="px-4 py-2 bg-[#F8F9FB] border-t border-slate-200/60 flex gap-2 overflow-x-auto no-scrollbar">
            {TOPICS.map(topic => (
              <button
                key={topic}
                onClick={() => send({ ask: topic }, topic)}
                className="flex-shrink-0 text-xs bg-white border border-[#2FBF71]/40 text-[#2FBF71] font-semibold px-3 py-2 rounded-full hover:bg-emerald-50 transition-colors whitespace-nowrap"
              >
                {t.ask[topic]}
              </button>
            ))}
          </div>
        )}

        {/* Input */}
        <div className="px-4 py-3 bg-white border-t border-slate-200 flex items-center gap-2">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.nativeEvent.isComposing && sendTyped()}
            placeholder={t.placeholder}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-full px-4 py-2.5 text-sm text-[#1C1C1C] placeholder-slate-400 outline-none focus:border-[#2FBF71] focus:ring-2 focus:ring-[#2FBF71]/10 transition"
          />
          <button
            onClick={sendTyped}
            aria-label={t.send}
            disabled={!input.trim()}
            className="w-10 h-10 rounded-full bg-[#2FBF71] disabled:bg-slate-200 text-white flex items-center justify-center transition-colors flex-shrink-0"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-4 h-4 rotate-90">
              <line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" />
            </svg>
          </button>
        </div>

        {/* Footer brand */}
        <div className="text-center py-2 bg-white border-t border-slate-100">
          <p className="text-[10px] text-slate-400">{t.powered} <span className="font-bold text-[#2FBF71]">MyClaim India</span></p>
        </div>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
