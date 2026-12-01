import { Component, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, Check, CheckCircle2, Info, RefreshCw, X } from 'lucide-react';
import { useLanguage } from '../i18n';
import { EASE, item, list, spring } from '../lib/motion';
import { RATING_LABELS } from '../lib/skillModel';

export function Page({ children, className = '' }) {
  const reduce = useReducedMotion();
  return <motion.div className={`page ${className}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>{children}</motion.div>;
}

export function PageHead({ eyebrow, title, lead, actions, icon: Icon }) {
  return <header className="page-head">
    <div className="page-head-text">
      {eyebrow && <span className="eyebrow">{Icon && <Icon size={13} />} {eyebrow}</span>}
      <h1>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
    </div>
    {actions && <div className="page-actions no-print">{actions}</div>}
  </header>;
}

// Cards fade up the first time they scroll into view.
export function Card({ children, className = '', delay = 0, as = 'section', ...props }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.section;
  return <Tag className={`card ${className}`} initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -40px 0px' }} transition={{ duration: 0.45, delay, ease: EASE }} {...props}>{children}</Tag>;
}

export function CardHead({ icon: Icon, tone = '', eyebrow, title, sub, actions }) {
  return <div className="card-head">
    {Icon && <span className={`card-icon ${tone}`}><Icon size={17} /></span>}
    <div className="card-head-text">
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      {title && <h2>{title}</h2>}
      {sub && <p className="sub">{sub}</p>}
    </div>
    {actions && <div className="card-actions">{actions}</div>}
  </div>;
}

export function Stagger({ children, className = '', as = 'div' }) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  return <Tag className={className} variants={list} initial={reduce ? false : 'hidden'} animate="show">{children}</Tag>;
}
export function StaggerItem({ children, className = '', as = 'div', ...props }) {
  const Tag = motion[as] || motion.div;
  return <Tag className={className} variants={item} {...props}>{children}</Tag>;
}

export function Notice({ type = 'error', children }) {
  const { t } = useLanguage();
  if (!children) return null;
  const Icon = type === 'success' ? CheckCircle2 : type === 'info' ? Info : AlertCircle;
  return <motion.div className={`notice notice-${type}`} role={type === 'error' ? 'alert' : 'status'} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}><Icon size={16} /><span>{typeof children === 'string' ? t(children) : children}</span></motion.div>;
}

export function Skeleton({ h = 16, w = '100%', r }) {
  return <div className="skeleton" style={{ height: h, width: w, borderRadius: r }} />;
}
export function PageLoader() {
  const { L } = useLanguage();
  return <div className="page loader-page" role="status" aria-label={L('Đang tải', 'Loading')}>
    <Skeleton h={14} w="18%" /><Skeleton h={32} w="46%" />
    <div className="grid g-main"><Skeleton h={280} r={16} /><Skeleton h={280} r={16} /></div>
    <div className="grid g-3"><Skeleton h={120} r={16} /><Skeleton h={120} r={16} /><Skeleton h={120} r={16} /></div>
  </div>;
}

export function ErrorState({ message, onRetry }) {
  const { L, t } = useLanguage();
  return <div className="page"><div className="empty card">
    <span className="empty-icon danger"><AlertCircle size={22} /></span>
    <h2>{L('Không tải được dữ liệu', 'Could not load your data')}</h2>
    <p className="muted">{t(message)}</p>
    <p className="small muted">{L('Dữ liệu của bạn vẫn còn. Kiểm tra server đang chạy rồi thử lại.', 'Your data is safe. Check that the server is running, then try again.')}</p>
    {onRetry && <button type="button" className="btn btn-primary" onClick={onRetry}><RefreshCw size={15} /> {L('Thử lại', 'Try again')}</button>}
  </div></div>;
}

export function Empty({ icon: Icon = Info, title, children, action }) {
  return <div className="empty">
    <span className="empty-icon"><Icon size={22} /></span>
    {title && <h3>{title}</h3>}
    {children && <p className="muted small">{children}</p>}
    {action}
  </div>;
}

// Accessible modal: focus moves in, Escape closes, scroll is locked behind it.
export function Modal({ open, onClose, title, children, footer, size = '' }) {
  const { L } = useLanguage();
  const id = useId();
  const panel = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    const timer = setTimeout(() => panel.current?.querySelector('button, input, textarea, select, [tabindex]')?.focus(), 30);
    return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); document.body.classList.remove('modal-open'); previous?.focus?.(); };
  }, [open, onClose]);
  return createPortal(<AnimatePresence>
    {open && <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <motion.div ref={panel} className={`modal ${size}`} role="dialog" aria-modal="true" aria-labelledby={id} initial={{ opacity: 0, y: 18, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} transition={spring}>
        <div className="modal-head"><h2 id={id}>{title}</h2>{onClose && <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label={L('Đóng', 'Close')}><X size={18} /></button>}</div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </motion.div>
    </motion.div>}
  </AnimatePresence>, document.body);
}

// 1–5 rating as a segmented control with a sliding highlight.
export function RatingScale({ name, value, onChange, tone = '', compact = false, disabled = false }) {
  const { L } = useLanguage();
  const id = useId();
  return <div className={`rating ${tone} ${compact ? 'compact' : ''}`} role="radiogroup" aria-label={name}>
    {[1, 2, 3, 4, 5].map((n) => {
      const on = value === n;
      return <button key={n} type="button" role="radio" aria-checked={on} disabled={disabled} className={on ? 'on' : ''} onClick={() => onChange(n)} title={L(...RATING_LABELS[n - 1])}>
        {on && <motion.span layoutId={`rating-${id}`} className="rating-pill" transition={spring} />}
        <b>{n}</b>{!compact && <small>{L(...RATING_LABELS[n - 1])}</small>}
      </button>;
    })}
  </div>;
}

export function Segmented({ value, onChange, options, size = '' }) {
  const id = useId();
  return <div className={`segmented ${size}`} role="tablist">
    {options.map((o) => <button key={o.value} type="button" role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
      {value === o.value && <motion.span layoutId={`seg-${id}`} className="seg-pill" transition={spring} />}
      <span className="seg-label">{o.icon && <o.icon size={14} />}{o.label}{o.count !== undefined && <i className="seg-count">{o.count}</i>}</span>
    </button>)}
  </div>;
}

export function PriorityBadge({ priority }) {
  const { t, L } = useLanguage();
  if (!priority) return <span className="badge badge-ok"><Check size={11} strokeWidth={3} /> {L('Đạt', 'On target')}</span>;
  const tone = priority === 'High' ? 'badge-wine' : priority === 'Medium' ? 'badge-warn' : 'badge-soft';
  return <span className={`badge ${tone}`}>{t(priority)}</span>;
}

export class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { console.error(error); }
  componentDidUpdate(prev) { if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null }); }
  render() {
    if (!this.state.error) return this.props.children;
    const vi = document.documentElement.lang !== 'en';
    return <div className="page"><div className="empty card">
      <span className="empty-icon danger"><AlertCircle size={22} /></span>
      <h2>{vi ? 'Trang này gặp sự cố' : 'This page ran into a problem'}</h2>
      <p className="muted small">{vi ? 'Hãy tải lại trang hoặc quay về Tổng quan.' : 'Please reload the page or return to Overview.'}</p>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}><RefreshCw size={15} /> {vi ? 'Tải lại' : 'Reload'}</button>
    </div></div>;
  }
}
