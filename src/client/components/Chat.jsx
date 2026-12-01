import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, Bot, CalendarCheck, Check, Copy, Eraser, Flame, Gauge, GraduationCap, HeartHandshake, ListChecks, MessagesSquare, Radar, Rocket, SendHorizontal, Sparkles, Square, Target, TrendingUp, UserRound } from 'lucide-react';
import { storage, streamApi } from '../lib/api';
import { useAuth } from '../auth';
import { usePlan } from '../hooks';
import { useLanguage } from '../i18n';
import { EASE } from '../lib/motion';
import Markdown from './Markdown';
import ChatWidget from './ChatWidgets';
import { Notice } from './ui';

export const MODE_LABEL = { live: 'Live AI', demo: 'Demo AI', fallback: 'Demo AI (fallback)', offline: 'Offline' };

// AI text uses English skill names; show them in the interface language.
export function useLocalize() {
  const { t, lang } = useLanguage();
  const { plan } = usePlan();
  const names = useMemo(() => [...(plan?.analysis?.skills || []).map((s) => s.skill), ...(plan?.soft?.items || []).map((s) => s.skill), ...(plan?.next?.advanced || []).map((s) => s.skill)], [plan]);
  return (text) => {
    if (lang !== 'vi') return String(text || '');
    let out = String(text || '');
    [...new Set(names)].sort((a, b) => b.length - a.length).forEach((name) => { const vi = t(name); if (vi && vi !== name) out = out.split(name).join(vi); });
    return out;
  };
}

// Used only when the API cannot be reached at all.
function offlineReply(plan, L) {
  const top = [...(plan?.analysis?.skills || [])].filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
  const head = L('Mình chưa kết nối được server, nên chỉ trả lời từ dữ liệu đang có trên màn hình.', 'I cannot reach the server, so this comes from the data on screen.');
  if (!top.length) return head;
  return `${head}\n${L('Nên ưu tiên:', 'Prioritise:')}\n${top.map((s, i) => `${i + 1}. **${s.skill}**: ${s.current}/100`).join('\n')}`;
}

function CopyButton({ text }) {
  const { L } = useLanguage();
  const [done, setDone] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(String(text).replace(/\[\[widget:[a-z-]+\]\]\n?/g, '').trim()); setDone(true); setTimeout(() => setDone(false), 1400); } catch { /* clipboard blocked */ } };
  return <button type="button" className="msg-action" onClick={copy} aria-label={L('Sao chép', 'Copy')}>{done ? <Check size={12} /> : <Copy size={12} />} {done ? L('Đã chép', 'Copied') : L('Sao chép', 'Copy')}</button>;
}

const MAX = 4000;

// Example questions, grouped, so students see what the AI can do — including live charts of their own data.
export function usePromptGroups() {
  const { L } = useLanguage();
  return [
    { title: L('Xem kết quả của tôi', 'See my results'), hint: L('AI vẽ biểu đồ ngay trong khung chat', 'Charts appear right in the chat'), items: [
      [Radar, L('Radar năng lực của tôi', 'My capability radar')], [Gauge, L('Đánh giá tổng quát của tôi', 'My overall readiness')],
      [Target, L('Kế hoạch tăng điểm tổng', 'Plan to raise my score')], [BarChart3, L('Điểm mạnh và điểm yếu của tôi', 'My strengths and weaknesses')],
      [TrendingUp, L('Radar chuyên môn so với lần đầu', 'Technical radar vs my first test')], [HeartHandshake, L('Độ tin cậy kỹ năng mềm', 'How reliable are my soft-skill scores')],
      [ListChecks, L('Tổng hợp kỹ năng của tôi', 'All my skills')], [Sparkles, L('Báo cáo đầy đủ', 'Full report')]] },
    { title: L('Lên kế hoạch', 'Plan'), items: [
      [CalendarCheck, L('Hôm nay mình nên học gì?', 'What should I do today?')], [Bot, L('Gợi ý cho tuần này', 'Advice for this week')],
      [Rocket, L('Sau lộ trình học gì tiếp?', 'What next after the roadmap?')], [Flame, L('Chuỗi lửa của mình', 'My streak')],
      [TrendingUp, L('Tiến bộ của mình', 'My progress')], [CalendarCheck, L('Còn bao nhiêu ngày đến hạn nộp hồ sơ?', 'How many days until I apply?')]] },
    { title: L('Học & luyện', 'Learn & practise'), items: [
      [GraduationCap, L('Giải thích REST API cho người mới', 'Explain REST APIs for a beginner')], [ListChecks, L('Kiểm tra mình về SQL', 'Quiz me on SQL')],
      [MessagesSquare, L('Phỏng vấn thử', 'Mock interview')], [UserRound, L('Giúp mình sửa CV', 'Fix my CV')],
      [GraduationCap, L('let và const khác nhau thế nào?', 'let vs const?')], [Sparkles, L('Cách học hiệu quả và nhớ lâu', 'How to study and remember')]] }
  ];
}

export default function ChatPanel({ variant = 'full', topic = '', ask = null, suggestions = null }) {
  const { user } = useAuth();
  const { plan } = usePlan();
  const { L, lang, t } = useLanguage();
  const localize = useLocalize();
  const storeKey = `careerbridge_chat_${user?.id || 'guest'}${variant === 'embedded' ? `_${topic}` : ''}`;
  const [messages, setMessages] = useState(() => storage.json(storeKey, []));
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('');
  const logRef = useRef(null);
  const inputRef = useRef(null);
  const abortRef = useRef(null);
  const stick = useRef(true);

  useEffect(() => { storage.set(storeKey, JSON.stringify(messages.filter((m) => !m.pending).slice(-40))); }, [messages, storeKey]);
  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    const el = logRef.current;
    if (el && stick.current) el.scrollTo({ top: el.scrollHeight, behavior: busy ? 'auto' : 'smooth' });
  }, [messages, busy]);
  useEffect(() => { if (ask?.text) send(ask.text); }, [ask?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = () => { const el = logRef.current; if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; };

  const send = async (raw) => {
    const text = String(raw ?? input).trim().slice(0, MAX);
    if (!text || busy) return;
    setInput(''); setError(''); stick.current = true;
    const history = [...messages.filter((m) => !m.pending), { role: 'user', content: text }];
    setMessages([...history, { role: 'assistant', content: '', pending: true }]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    let reply = '';
    let replyMode = '';
    const update = (patch) => setMessages((list) => { const next = [...list]; next[next.length - 1] = { ...next[next.length - 1], ...patch }; return next; });
    try {
      await streamApi('/ai/chat/stream', { messages: history.map(({ role, content }) => ({ role, content })), lang }, (event, data) => {
        if (event === 'meta') { replyMode = data.mode; setMode(data.mode); }
        if (event === 'delta') { reply += data.text; update({ content: reply }); }
        if (event === 'error') throw new Error(data.message);
      }, controller.signal);
      update({ content: reply || L('(Không có nội dung)', '(Empty reply)'), pending: false, mode: replyMode });
    } catch (err) {
      if (err?.name === 'AbortError') { update({ content: reply ? `${reply}\n\n_${L('Đã dừng.', 'Stopped.')}_` : L('_Đã dừng._', '_Stopped._'), pending: false }); }
      else if (/reach the API/.test(err.message)) { setMode('offline'); update({ content: offlineReply(plan, L), pending: false, mode: 'offline' }); }
      else { setError(err.message); setMessages(history); }
    } finally { setBusy(false); abortRef.current = null; inputRef.current?.focus(); }
  };
  const stop = () => abortRef.current?.abort();
  const clear = () => { stop(); setMessages([]); setError(''); setMode(''); };

  const skills = plan?.analysis?.skills || [];
  const top = [...skills].filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap)[0];
  const groups = usePromptGroups();
  const chips = suggestions || (variant === 'embedded'
    ? [L(`Giải thích ${topic} cho người mới`, `Explain ${topic} for a beginner`), L(`Kiểm tra mình về ${topic}`, `Quiz me on ${topic}`), L('Mình bị kẹt ở bài tập', 'I am stuck on the exercise')]
    : [L('Radar năng lực của tôi', 'My capability radar'), L('Kế hoạch tăng điểm tổng', 'Plan to raise my score'), L('Hôm nay mình nên học gì?', 'What should I do today?'), top ? L(`Giải thích ${t(top.skill)}`, `Explain ${top.skill}`) : L('REST API là gì?', 'What is a REST API?'), L('Phỏng vấn thử', 'Mock interview'), L('Chuỗi lửa của mình', 'My streak')]);
  const renderWidget = (name) => <ChatWidget name={name} />;

  return <div className={`chat ${variant}`}>
    <div className="chat-log" ref={logRef} onScroll={onScroll} aria-live="polite">
      {!messages.length && <motion.div className="chat-hello" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <span className="chat-hello-icon"><Sparkles size={20} /></span>
        <h3>{variant === 'embedded' ? L(`Hỏi AI về ${topic}`, `Ask the AI about ${topic}`) : L('Mình giúp bạn chuẩn bị thế nào?', 'How can I help you prepare?')}</h3>
        <p className="muted small">{L('Hỏi về kiến thức, lỗi code, kế hoạch học, CV hay phỏng vấn thử. AI biết kỹ năng, tiến độ và mục tiêu của bạn — và vẽ được biểu đồ của chính bạn.', 'Ask about concepts, code errors, a study plan, your CV or a mock interview. The AI knows your skills, progress and goal — and can draw your own charts.')}</p>
        {variant === 'full' && <div className="prompt-groups">{groups.map((g) => <div key={g.title} className="prompt-group">
          <span className="label">{g.title}{g.hint && <small className="muted"> · {g.hint}</small>}</span>
          <div className="prompt-grid">{g.items.map(([Icon, text]) => <button key={text} type="button" className="prompt-card" disabled={busy} onClick={() => send(text)}><Icon size={15} /><span>{text}</span></button>)}</div>
        </div>)}</div>}
      </motion.div>}
      <AnimatePresence initial={false}>
        {messages.map((m, i) => <motion.div key={i} className={`msg ${m.role}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }}>
          <span className="msg-avatar">{m.role === 'user' ? <UserRound size={15} /> : <Bot size={15} />}</span>
          <div className="msg-body">
            {m.role === 'assistant'
              ? (m.pending && !m.content ? <span className="typing"><i /><i /><i /></span> : <Markdown text={localize(m.content)} streaming={m.pending} renderWidget={renderWidget} />)
              : <p className="msg-user-text">{m.content}</p>}
            {m.role === 'assistant' && !m.pending && m.content && <div className="msg-actions"><CopyButton text={m.content} />{m.mode && <span className="tiny muted">{MODE_LABEL[m.mode] || m.mode}</span>}</div>}
          </div>
        </motion.div>)}
      </AnimatePresence>
    </div>
    <Notice>{error}</Notice>
    {(variant === 'embedded' || messages.length > 0) && <div className="chat-chips">{chips.map((c) => <button key={c} type="button" className="chip" disabled={busy} onClick={() => send(c)}>{c}</button>)}</div>}
    <form className="composer" onSubmit={(e) => { e.preventDefault(); send(); }}>
      <textarea ref={inputRef} rows={1} value={input} maxLength={MAX} onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
        placeholder={L('Nhập câu hỏi hoặc dán code/lỗi… (Enter để gửi, Shift+Enter xuống dòng)', 'Ask anything or paste code/errors… (Enter to send, Shift+Enter for a new line)')} aria-label={L('Tin nhắn', 'Message')} />
      <div className="composer-actions">
        {messages.length > 0 && !busy && <button type="button" className="btn btn-ghost btn-icon" onClick={clear} aria-label={L('Cuộc trò chuyện mới', 'New chat')} title={L('Cuộc trò chuyện mới', 'New chat')}><Eraser size={16} /></button>}
        {busy ? <button type="button" className="btn btn-secondary btn-icon" onClick={stop} aria-label={L('Dừng', 'Stop')}><Square size={14} fill="currentColor" /></button>
          : <button type="submit" className="btn btn-primary btn-icon" disabled={!input.trim()} aria-label={L('Gửi', 'Send')}><SendHorizontal size={16} /></button>}
      </div>
    </form>
    {variant === 'full' && <p className="tiny muted chat-foot">{mode ? `${MODE_LABEL[mode]} · ` : ''}{L('AI có thể sai; hãy kiểm tra lại thông tin quan trọng. Không gửi tên hay email của bạn cho AI.', 'AI can be wrong; double-check important facts. Your name and email are never sent to the AI.')}</p>}
  </div>;
}
