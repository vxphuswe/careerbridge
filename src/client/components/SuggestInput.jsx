import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, ChevronDown } from 'lucide-react';
import { useLanguage } from '../i18n';

const splitList = (value) => String(value || '').split(/\s*,\s*/).map((x) => x.trim()).filter(Boolean);
const fold = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

// A text field whose suggestions live inside the field: they open as a small list when the field
// is focused (or the arrow is pressed) instead of a row of chips under every input.
//  mode "single"   : one value, picking replaces it
//  mode "list"     : comma list, picking adds/removes an item
//  mode "sentence" : free text, picking adds/removes a sentence
//  mode "template" : picking replaces the whole text with a sample (options are [label, text])
export default function SuggestInput({ value, onChange, options = [], mode = 'single', multiline = false, rows = 2, placeholder, maxLength, required, label }) {
  const { L } = useLanguage();
  const id = useId();
  const wrap = useRef(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const items = useMemo(() => options.map((o) => (Array.isArray(o) ? { label: o[0], text: o[1] } : { label: o, text: o })), [options]);
  const isOn = (text) => {
    if (mode === 'list') return splitList(value).some((x) => fold(x) === fold(text));
    if (mode === 'sentence') return String(value || '').includes(text);
    return String(value || '').trim() === text;
  };
  // Filter by what is being typed: the whole value, or the last item of a comma list.
  // A finished item (or an exact pick in single mode) shows the whole list again.
  const lastPart = fold(String(value || '').split(',').at(-1)).trim();
  const exact = items.some((i) => fold(i.text) === lastPart);
  const query = exact ? '' : mode === 'list' || mode === 'single' ? lastPart : '';
  const shown = items.filter((i) => !query || fold(i.label).includes(query) || isOn(i.text)).slice(0, 10);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [open]);

  const pick = (text) => {
    if (mode === 'list') {
      let parts = splitList(value);
      // A half-typed last item ("Gi" while picking "Git/GitHub") is replaced by the pick.
      const last = parts.at(-1);
      if (last && fold(text).includes(fold(last)) && fold(last) !== fold(text) && !items.some((i) => fold(i.text) === fold(last))) parts = parts.slice(0, -1);
      const exists = parts.some((x) => fold(x) === fold(text));
      onChange((exists ? parts.filter((x) => fold(x) !== fold(text)) : [...parts, text]).join(', '));
    } else if (mode === 'sentence') {
      const current = String(value || '');
      onChange(current.includes(text) ? current.replace(text, '').replace(/\s{2,}/g, ' ').trim() : `${current.trim()} ${text}`.trim());
    } else if (mode === 'template') {
      const known = items.some((i) => i.text === String(value || '').trim());
      if (value && String(value).trim() && !known && !window.confirm(L('Thay nội dung hiện tại bằng mẫu này?', 'Replace your current text with this sample?'))) return;
      onChange(isOn(text) ? '' : text);
      setOpen(false);
    } else { onChange(text); setOpen(false); }
  };
  const onKey = (e) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(shown.length - 1, a + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    if (e.key === 'Enter' && open && shown[active] && !multiline) { e.preventDefault(); pick(shown[active].text); }
  };
  const Field = multiline ? 'textarea' : 'input';
  return <div className={`suggest ${open ? 'open' : ''}`} ref={wrap}>
    <Field id={id} value={value} rows={multiline ? rows : undefined} maxLength={maxLength} required={required} placeholder={placeholder} aria-label={label}
      role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
      onFocus={() => mode !== 'template' && setOpen(true)} onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0); }} onKeyDown={onKey} />
    <button type="button" className="suggest-toggle" tabIndex={-1} aria-label={L('Gợi ý', 'Suggestions')} onClick={() => setOpen((v) => !v)}>
      {mode === 'template' ? <span className="suggest-tag">{L('Mẫu', 'Samples')}</span> : null}<ChevronDown size={15} className={`chev ${open ? 'open' : ''}`} />
    </button>
    <AnimatePresence>
      {open && shown.length > 0 && <motion.ul id={`${id}-list`} role="listbox" className="suggest-list" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
        {shown.map((item, i) => { const on = isOn(item.text); return <li key={item.label} role="option" aria-selected={on}
          className={`${i === active ? 'active' : ''} ${on ? 'on' : ''}`} onMouseEnter={() => setActive(i)} onPointerDown={(e) => { e.preventDefault(); pick(item.text); }}>
          <span>{item.label}</span>{on && <Check size={14} />}
        </li>; })}
        {mode === 'list' && <li className="suggest-hint" aria-hidden="true">{L('Chọn nhiều mục · gõ để thêm kỹ năng khác', 'Pick several · type to add your own')}</li>}
      </motion.ul>}
    </AnimatePresence>
  </div>;
}
