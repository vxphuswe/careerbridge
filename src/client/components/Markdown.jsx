import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

// Small, safe Markdown renderer (no innerHTML): fenced code, headings, lists, quotes,
// **bold**, *italic* / _italic_, `code` and [links](https://…).
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
function inline(text, keyBase = '') {
  return String(text).split(INLINE).filter((part) => part !== '').map((part, i) => {
    const key = `${keyBase}-${i}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={key}>{inline(part.slice(2, -2), key)}</strong>;
    if (/^`[^`]+`$/.test(part)) return <code key={key}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if (link) return <a key={key} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>;
    if (/^\*[^*]+\*$/.test(part) || /^_[^_]+_$/.test(part)) return <em key={key}>{part.slice(1, -1)}</em>;
    return part;
  });
}

export function parseBlocks(text) {
  const lines = String(text || '').replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = line.match(/^\s*```\s*([\w+-]*)/);
    if (fence) {
      const code = [];
      i += 1;
      while (i < lines.length && !/^\s*```/.test(lines[i])) { code.push(lines[i]); i += 1; }
      blocks.push({ kind: 'code', lang: fence[1], text: code.join('\n') });
      i += 1;
      continue;
    }
    // [[widget:radar]] on its own line becomes a live chart (rendered by the caller).
    const widget = line.match(/^\s*\[\[widget:([a-z-]+)\]\]\s*$/);
    if (widget) { blocks.push({ kind: 'widget', name: widget[1] }); i += 1; continue; }
    const heading = line.match(/^\s*(#{1,4})\s+(.*)/);
    if (heading) { blocks.push({ kind: 'h', text: heading[2] }); i += 1; continue; }
    const bullet = line.match(/^\s*[-•*]\s+(.*)/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (bullet || numbered) {
      const kind = bullet ? 'ul' : 'ol';
      const last = blocks.at(-1);
      if (last && last.kind === kind) last.items.push((bullet || numbered)[1]);
      else blocks.push({ kind, items: [(bullet || numbered)[1]] });
      i += 1;
      continue;
    }
    const quote = line.match(/^\s*>\s?(.*)/);
    if (quote) { blocks.push({ kind: 'quote', text: quote[1] }); i += 1; continue; }
    if (line.trim()) blocks.push({ kind: 'p', text: line });
    i += 1;
  }
  return blocks;
}

function CodeBlock({ text, lang }) {
  const [done, setDone] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1200); } catch { /* blocked */ } };
  return <div className="code">
    <div className="code-bar"><span>{lang || 'code'}</span><button type="button" onClick={copy} aria-label="Copy code">{done ? <Check size={12} /> : <Copy size={12} />}</button></div>
    <pre><code>{text}</code></pre>
  </div>;
}

export default function Markdown({ text, streaming = false, renderWidget = null }) {
  const blocks = parseBlocks(text);
  const last = blocks.length - 1;
  const caret = streaming ? <span className="caret" /> : null;
  return <div className="md">
    {blocks.map((b, i) => {
      const tail = i === last ? caret : null;
      if (b.kind === 'code') return <CodeBlock key={i} text={b.text} lang={b.lang} />;
      if (b.kind === 'widget') return renderWidget ? <div key={i} className="md-widget">{renderWidget(b.name)}</div> : null;
      if (b.kind === 'h') return <h4 key={i}>{inline(b.text, i)}{tail}</h4>;
      if (b.kind === 'quote') return <blockquote key={i}>{inline(b.text, i)}{tail}</blockquote>;
      if (b.kind === 'p') return <p key={i}>{inline(b.text, i)}{tail}</p>;
      const Tag = b.kind;
      return <Tag key={i}>{b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}{i === last && j === b.items.length - 1 ? tail : null}</li>)}</Tag>;
    })}
    {streaming && (!blocks.length || blocks.at(-1).kind === 'code') && caret}
  </div>;
}
