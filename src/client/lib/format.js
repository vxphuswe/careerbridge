export function formatMinutes(minutes = 0, lang = 'vi') {
  const unit = lang === 'vi' ? 'phút' : 'min';
  if (minutes < 60) return `${minutes} ${unit}`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const h = lang === 'vi' ? 'giờ' : 'h';
  return rest ? `${hours} ${h} ${rest} ${unit}` : `${hours} ${h}`;
}
export function formatCountdown(seconds = 0) {
  const safe = Math.max(0, Math.round(seconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
export function getInitials(name = 'You') {
  return String(name).trim().split(/[\s@.]+/).filter(Boolean).slice(-2).map((p) => p[0]?.toUpperCase() || '').join('') || 'U';
}
// Vietnamese names put the given name last. A name written with Vietnamese letters keeps that
// order in both languages; other names use the first word in English.
export function firstName(fullName = '', lang = 'vi') {
  const parts = String(fullName).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '';
  const vietnamese = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(fullName);
  return lang === 'vi' || vietnamese ? parts.at(-1) : parts[0];
}
export function formatDate(value, lang, opts = { day: '2-digit', month: '2-digit' }) {
  try { return new Date(value).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', opts); } catch { return ''; }
}
