import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send, Loader2, Bot, User, AlertTriangle, ChevronDown, RotateCcw } from 'lucide-react';

const CHAT_API = 'http://fastapi-alb-1399932013.eu-north-1.elb.amazonaws.com/chat';

interface Message {
  id: number;
  role: 'user' | 'assistant' | 'error';
  text: string;
  ts: Date;
}

let msgId = 0;
const makeId = () => ++msgId;

function Markdown({ text }: { text: string }) {
  const lines = text.split('\n');
  const elements: React.ReactNode[] = [];
  let listBuf: string[] = [];

  const flushList = (key: string) => {
    if (!listBuf.length) return;
    elements.push(
      <ul key={key} className="md" style={{ listStyle: 'disc', paddingLeft: 20, marginBottom: 8 }}>
        {listBuf.map((li, i) => (
          <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{renderInline(li)}</li>
        ))}
      </ul>
    );
    listBuf = [];
  };

  lines.forEach((line, i) => {
    const num = line.match(/^(\d+)\.\s+(.*)/);
    if (num) {
      flushList(`ul-${i}`);
      elements.push(
        <p key={i} className="md num" style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 4 }}>
          <span style={{ fontWeight: 600, color: 'var(--brand-text)', marginRight: 4 }}>{num[1]}.</span>
          {renderInline(num[2])}
        </p>
      );
      return;
    }
    if (/^[-*]\s+/.test(line)) { listBuf.push(line.replace(/^[-*]\s+/, '')); return; }
    flushList(`ul-${i}`);
    if (/^#{1,3}\s+/.test(line)) {
      elements.push(
        <p key={i} style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
          {renderInline(line.replace(/^#{1,3}\s+/, ''))}
        </p>
      );
      return;
    }
    if (line.trim() === '') { elements.push(<div key={i} style={{ height: 6 }} />); return; }
    elements.push(
      <p key={i} style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text-secondary)', marginBottom: 4 }}>
        {renderInline(line)}
      </p>
    );
  });
  flushList('ul-end');
  return <div className="md">{elements}</div>;
}

function renderInline(text: string): React.ReactNode {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**'))
      return <strong key={i} style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`'))
      return (
        <code key={i} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, background: 'var(--bg-hover)', color: 'var(--brand-text)', padding: '1px 5px', borderRadius: 4 }}>
          {p.slice(1, -1)}
        </code>
      );
    return p;
  });
}

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([{
    id: makeId(), role: 'assistant',
    text: "Hi! I'm the SigGuardian assistant. Ask me anything about drivers, infrastructure, or your monitoring setup.",
    ts: new Date(),
  }]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open, messages]);

  const send = useCallback(async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    setMessages(p => [...p, { id: makeId(), role: 'user', text: q, ts: new Date() }]);
    setLoading(true);
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 15000);
      const res = await fetch(CHAT_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
        signal: ctrl.signal,
      });
      clearTimeout(t);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json() as { response: string };
      setMessages(p => [...p, { id: makeId(), role: 'assistant', text: json.response, ts: new Date() }]);
      if (!open) setUnread(u => u + 1);
    } catch (err) {
      setMessages(p => [...p, {
        id: makeId(), role: 'error',
        text: err instanceof Error && err.name === 'AbortError'
          ? 'Request timed out. The assistant may be temporarily unavailable.'
          : `Failed to reach assistant: ${err instanceof Error ? err.message : 'Unknown error'}`,
        ts: new Date(),
      }]);
    } finally { setLoading(false); }
  }, [input, loading, open]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  };

  const clearChat = () => setMessages([{
    id: makeId(), role: 'assistant',
    text: "Hi! I'm the SigGuardian assistant. Ask me anything about drivers, infrastructure, or your monitoring setup.",
    ts: new Date(),
  }]);

  return (
    <>
      {/* FAB */}
      <button className="chat-fab" onClick={() => setOpen(v => !v)} aria-label="Toggle chat">
        {open ? <X size={22} /> : <MessageCircle size={22} />}
        {!open && unread > 0 && <span className="chat-unread">{unread}</span>}
      </button>

      {/* Panel */}
      <div className={`chat-panel ${open ? 'open' : 'closed'}`}>
        {/* Header */}
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="chat-bot-avatar"><Bot size={16} color="var(--brand-text)" /></div>
            <div>
              <div className="chat-title">SigGuardian AI</div>
              <div className="chat-status">
                <span className="chat-status-dot" />
                Online
              </div>
            </div>
          </div>
          <div className="chat-actions">
            <button className="btn-icon" onClick={clearChat} title="Clear chat" style={{ width: 30, height: 30 }}>
              <RotateCcw size={14} />
            </button>
            <button className="btn-icon" onClick={() => setOpen(false)} style={{ width: 30, height: 30 }}>
              <ChevronDown size={16} />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map(m => (
            <div key={m.id} className={`chat-msg${m.role === 'user' ? ' user' : ''}`}>
              <div
                className="chat-avatar"
                style={
                  m.role === 'user'
                    ? { background: 'var(--brand-default)' }
                    : m.role === 'error'
                    ? { background: 'var(--err-bg)', border: '1px solid var(--err-border)' }
                    : { background: 'var(--bg-hover)', border: '1px solid var(--border-default)' }
                }
              >
                {m.role === 'user'
                  ? <User size={13} color="white" />
                  : m.role === 'error'
                  ? <AlertTriangle size={13} color="var(--err-text)" />
                  : <Bot size={13} color="var(--brand-text)" />}
              </div>
              <div className={`chat-bubble ${m.role}`}>
                {m.role === 'user' || m.role === 'error'
                  ? <p style={{ fontSize: 13, margin: 0 }}>{m.text}</p>
                  : <Markdown text={m.text} />}
                <div className={`chat-ts${m.role === 'user' ? ' user' : ''}`}>
                  {m.ts.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {loading && (
            <div className="chat-typing">
              <div className="chat-avatar" style={{ background: 'var(--bg-hover)', border: '1px solid var(--border-default)' }}>
                <Bot size={13} color="var(--brand-text)" />
              </div>
              <div className="chat-typing-dots">
                <span className="chat-typing-dot" />
                <span className="chat-typing-dot" />
                <span className="chat-typing-dot" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <div className="chat-input-row">
            <textarea
              ref={inputRef}
              className="chat-input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={onKey}
              placeholder="Ask anything…"
              rows={1}
              disabled={loading}
              style={{ fieldSizing: 'content' } as React.CSSProperties}
            />
            <button className="chat-send" onClick={send} disabled={!input.trim() || loading}>
              {loading ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={16} />}
            </button>
          </div>
          <div className="chat-hint">Enter to send · Shift+Enter for newline</div>
        </div>
      </div>
    </>
  );
}
