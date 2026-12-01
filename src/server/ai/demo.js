// Demo AI: a rule-based mentor that runs with no API key. It is not a language model, but it
// reads the whole conversation, understands Vietnamese typed with or without accents, keeps
// multi-turn flows (mock interview, self-check quiz, CV rewrite), explains pasted errors and
// answers ~65 study and career topics from a built-in knowledge base, always grounded in the
// student's own data.
import { ERRORS, KB } from './kb.js';
import { WIDGETS, widget } from './widgets.js';

export const normalize = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/đ/g, 'd').replace(/[“”"'`’]/g, ' ').replace(/\s+/g, ' ').trim();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
// Whole-word match on normalised text; a trailing * allows a stem ("motivat*").
const has = (text, words) => words.some((w) => {
  const stem = w.endsWith('*');
  const word = esc(normalize(stem ? w.slice(0, -1) : w));
  return new RegExp(`(^|[^a-z0-9])${word}${stem ? '' : '([^a-z0-9]|$)'}`).test(text);
});

const VI_CHARS = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const EN_HINT = /\b(the|what|how|why|is|are|am|i|my|me|you|your|please|can|could|should|would|explain|help|plan|week|interview|feel|do|does|want|need|learn|study|about|with|tell)\b/i;
const VI_HINT = /\b(minh|ban|toi|em|giup|hoc|lam|gi|nao|sao|khong|duoc|cho|voi|cua|la|co|nhu|the)\b/;
export function detectLang(message, fallback = 'vi') {
  const raw = String(message || '');
  if (VI_CHARS.test(raw)) return 'vi';
  const n = normalize(raw);
  if (EN_HINT.test(raw) && !VI_HINT.test(n)) return 'en';
  if (VI_HINT.test(n)) return 'vi';
  return fallback;
}

// ───────────────────────── Understanding informal Vietnamese ─────────────────────────
// Students type fast: "ko bt hoc j", "mk muon lm dc". Short forms are expanded before intents are matched.
const ABBREV = {
  ko: 'khong', k: 'khong', hok: 'khong', hong: 'khong', kh: 'khong', khg: 'khong', kg: 'khong', dc: 'duoc', dk: 'duoc', đc: 'duoc', j: 'gi', gj: 'gi', z: 'vay', v: 'vay',
  mk: 'minh', mik: 'minh', m: 'minh', t: 'toi', b: 'ban', bn: 'ban', ns: 'noi', vs: 'voi', lm: 'lam', bh: 'bao gio', r: 'roi', ntn: 'nhu the nao', bt: 'biet', bik: 'biet',
  cx: 'cung', cg: 'cung', ms: 'moi', nt: 'nhan tin', tl: 'tra loi', hc: 'hoc', hk: 'hoc ky', ng: 'nguoi', nc: 'noi chuyen', thik: 'thich', iu: 'yeu', ok: 'ok', oke: 'ok', okie: 'ok',
  pls: 'please', plz: 'please', u: 'you', ur: 'your', thx: 'thanks', ty: 'thank you', cv: 'cv', pv: 'phong van', kn: 'ky nang', knm: 'ky nang mem', lt: 'lap trinh', db: 'database', csdl: 'co so du lieu', fe: 'frontend', be: 'backend', ui: 'ui', ux: 'ux', ai: 'ai'
};
export const expand = (text) => text.split(' ').map((w) => ABBREV[w] ?? w).join(' ');

// Typo tolerance: words of 5+ letters may differ by one edit ("interveiw", "readines").
function oneEdit(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; let j = 0; let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i += 1; j += 1; continue; }
    edits += 1;
    if (edits > 1) return false;
    // Two neighbouring letters swapped ("interveiw") also count as one typo.
    if (a.length === b.length && a[i + 1] === b[j] && a[j] === b[i + 1] && a.slice(i + 2) === b.slice(j + 2)) return true;
    if (a.length > b.length) i += 1; else if (a.length < b.length) j += 1; else { i += 1; j += 1; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}
function fuzzyHas(text, phrases) {
  const toks = text.split(' ');
  return phrases.some((p) => {
    const pt = normalize(p).split(' ');
    if (pt.length > toks.length || !pt.some((w) => w.length >= 5)) return false;
    for (let s = 0; s <= toks.length - pt.length; s += 1) {
      if (pt.every((w, k) => w === toks[s + k] || (w.length >= 5 && oneEdit(w, toks[s + k])))) return true;
    }
    return false;
  });
}
const intent = (text, phrases) => has(text, phrases) || fuzzyHas(text, phrases);

// Synonyms widen knowledge-base search ("co so du lieu" also searches "database").
const SYNONYMS = [
  [['co so du lieu', 'csdl'], 'database sql'], [['giao dien'], 'ui css'], [['huong doi tuong'], 'oop'], [['bat dong bo'], 'async'],
  [['kiem thu'], 'testing'], [['go loi', 'sua loi', 'bi loi', 'loi code'], 'debug'], [['trien khai', 'deploy len', 'dua len mang'], 'deploy cicd vercel'],
  [['nhanh', 'branch'], 'git branch'], [['thuc tap'], 'internship'], [['phong van'], 'interview'], [['ho so xin viec', 'so yeu ly lich'], 'cv'],
  [['bieu do'], 'chart'], [['thong ke'], 'stats'], [['bao mat'], 'security'], [['may hoc', 'tri tue nhan tao'], 'ml ai'], [['tieng anh'], 'english']
];
export function widen(text) {
  const extra = SYNONYMS.filter(([keys]) => has(text, keys)).map(([, add]) => add);
  return extra.length ? `${text} ${extra.join(' ')}` : text;
}

// ───────────────────────── Knowledge-base retrieval ─────────────────────────
// Language and tool names say little about the topic ("closure trong javascript" is about closures).
const GENERIC = new Set(['javascript', 'js', 'sql', 'python', 'java', 'react', 'git', 'github', 'css', 'html', 'api', 'database', 'co so du lieu', 'test', 'data', 'design', 'node', 'server', 'backend', 'english', 'tieng anh']);
function scoreEntry(entry, text) {
  let score = 0;
  for (const key of entry.keys) {
    const stem = key.endsWith('*');
    const k = normalize(stem ? key.slice(0, -1) : key);
    if (!k) continue;
    const re = new RegExp(`(^|[^a-z0-9])${esc(k)}${stem ? '' : '([^a-z0-9]|$)'}`);
    // Short generic keys (git, sql, api) weigh less than specific phrases (merge conflict).
    if (re.test(text)) score += GENERIC.has(k) ? 1.5 : k.length <= 3 ? 2 : 2 + k.split(' ').length;
  }
  return score;
}
export function searchKb(text, limit = 3) {
  return KB.map((entry) => ({ entry, score: scoreEntry(entry, text) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
}
const kbById = (id) => KB.find((e) => e.id === id);
const kbByTitle = (title) => KB.find((e) => e.title.vi === title || e.title.en === title);

// Which knowledge-base entry teaches each catalogue skill.
const SKILL_KB = {
  'HTML & CSS': 'css-layout', JavaScript: 'js-basics', 'Git & GitHub': 'git', 'Responsive UI': 'responsive', 'Technical English': 'english-tips', 'Professional English': 'english-tips',
  'Interview practice': 'star', 'Programming fundamentals': 'ds', 'REST APIs': 'rest', 'Databases & SQL': 'sql-join', 'Testing & debugging': 'testing', 'Excel / spreadsheets': 'excel',
  SQL: 'sql-group', 'Python for data': 'pandas', 'Data visualisation': 'chart', 'Portfolio case study': 'portfolio', 'Portfolio project': 'portfolio', 'Design fundamentals': 'design-principles',
  'Figma workflow': 'figma', 'User research': 'uxui', Prototyping: 'uxui', 'Presentation skills': 'communication', 'Professional communication': 'communication', 'CV & portfolio': 'cv',
  'Role fundamentals': 'selflearn', 'Practical project': 'portfolio', TypeScript: 'typescript', 'React in depth': 'hooks', 'Frontend testing': 'testing',
  'Web performance & accessibility': 'a11y', 'Deployment & CI': 'cicd', 'Team workflow': 'pr', 'Docker & deployment': 'docker', 'Authentication & security': 'jwt',
  'Database design & performance': 'index', 'Automated testing & CI': 'cicd', 'System design basics': 'mvc', 'Statistics for analysis': 'stats', 'Advanced SQL': 'sql-group',
  'BI dashboards': 'chart', 'Data cleaning pipelines': 'pandas', 'Machine learning basics': 'ml', 'Data storytelling': 'chart', 'Design systems': 'figma',
  'Usability testing': 'uxui', 'Interaction & motion': 'design-principles', 'Accessibility in design': 'a11y', 'Developer handoff': 'figma', 'Product thinking': 'uxui',
  'Role specialisation': 'selflearn', 'Team project': 'teamwork', 'Job applications': 'find-intern',
  Teamwork: 'teamwork', Communication: 'communication', 'Time management': 'time', 'Problem solving': 'debug', 'Self-learning': 'selflearn', Adaptability: 'teamwork', Responsibility: 'teamwork', Initiative: 'linkedin'
};

const RESOURCES = [
  [/html|css|responsive|accessib|performance/, 'developer.mozilla.org, web.dev/learn, freecodecamp.org'],
  [/javascript|typescript|react|frontend/, 'javascript.info, react.dev/learn, typescriptlang.org/docs'],
  [/git|team workflow/, 'git-scm.com/book, learngitbranching.js.org'],
  [/sql|database/, 'sqlbolt.com, sqlzoo.net, mode.com/sql-tutorial'],
  [/rest|api|auth|security|docker|deploy|ci|system/, 'developer.mozilla.org/docs/Web/HTTP, roadmap.sh/backend, owasp.org, docs.docker.com/get-started'],
  [/test|debug/, 'vitest.dev, jestjs.io, developer.chrome.com/docs/devtools'],
  [/python|data|excel|statistic|machine|bi |storytelling|clean/, 'kaggle.com/learn, roadmap.sh/data-analyst, support.microsoft.com (Excel)'],
  [/design|figma|research|prototyp|usability|interaction|handoff|product/, 'help.figma.com, nngroup.com/articles, roadmap.sh/ux-design'],
  [/english/, 'bbc.co.uk/learningenglish, Anki (từ vựng), YouTube: Fireship'],
  [/cv|portfolio|interview|job|presentation|communication/, 'TopDev/ITviec blog, LinkedIn Learning, roadmap.sh']
];
const resourcesFor = (skill) => RESOURCES.find(([re]) => re.test(normalize(skill)))?.[1] || 'roadmap.sh, freecodecamp.org, developer.mozilla.org';

// ───────────────────────── Mock interview ─────────────────────────
const INTERVIEW = {
  intro: { vi: 'Hãy giới thiệu về bản thân trong khoảng 1 phút.', en: 'Please introduce yourself in about one minute.', keys: ['sinh vien', 'nam', 'nganh', 'du an', 'muc tieu', 'student', 'year', 'project', 'goal', 'hoc', 'study'] },
  project: { vi: 'Kể về một dự án bạn đã làm: bạn phụ trách phần nào và gặp khó khăn gì?', en: 'Tell me about a project you built: what was your part and what was hard?', keys: ['toi', 'phu trach', 'xay dung', 'kho khan', 'giai quyet', 'cong nghe', 'ket qua', 'i built', 'my part', 'challenge', 'solved', 'result', 'used'] },
  tech: {
    web: { vi: 'Hãy giải thích sự khác nhau giữa let, const và var, và khi nào dùng mỗi loại.', en: 'Explain the difference between let, const and var, and when to use each.', keys: ['scope', 'pham vi', 'block', 'khoi', 'gan lai', 'reassign', 'hoisting', 'function'] },
    backend: { vi: 'REST API là gì? Khi nào dùng POST, khi nào dùng PUT? Status code 401 và 403 khác nhau thế nào?', en: 'What is a REST API? When do you use POST vs PUT? How do 401 and 403 differ?', keys: ['tai nguyen', 'resource', 'tao', 'create', 'cap nhat', 'update', 'dang nhap', 'quyen', 'authenticat', 'permission', 'http'] },
    data: { vi: 'Bạn sẽ làm gì khi bộ dữ liệu có nhiều giá trị thiếu và dòng trùng lặp?', en: 'What would you do with a dataset that has many missing values and duplicates?', keys: ['xoa', 'drop', 'fillna', 'trung binh', 'median', 'trung vi', 'kiem tra', 'duplicate', 'trung lap', 'nguyen nhan', 'pandas'] },
    design: { vi: 'Bạn bắt đầu một dự án thiết kế mới như thế nào trước khi mở Figma?', en: 'How do you start a new design project before opening Figma?', keys: ['nguoi dung', 'user', 'nghien cuu', 'research', 'phong van', 'interview', 'van de', 'problem', 'persona', 'muc tieu'] },
    general: { vi: 'Kỹ năng nào quan trọng nhất cho vị trí này, và bạn đã thể hiện nó qua việc gì?', en: 'Which skill matters most for this role, and how have you shown it?', keys: ['vi du', 'example', 'du an', 'project', 'ket qua', 'result', 'toi da', 'i did'] }
  },
  team: { vi: 'Kể về một lần bạn bất đồng ý kiến với bạn cùng nhóm. Bạn đã xử lý thế nào?', en: 'Tell me about a time you disagreed with a teammate. How did you handle it?', keys: ['lang nghe', 'listen', 'thao luan', 'discuss', 'thong nhat', 'agree', 'du lieu', 'data', 'ket qua', 'result', 'nhom', 'team'] },
  why: { vi: 'Vì sao bạn muốn thực tập ở vị trí này, và bạn muốn học được gì?', en: 'Why do you want this internship, and what do you hope to learn?', keys: ['hoc', 'learn', 'cong ty', 'company', 'san pham', 'product', 'muc tieu', 'goal', 'phat trien', 'grow', 'dong gop', 'contribute'] }
};
const interviewQuestions = (roleId) => [INTERVIEW.intro, INTERVIEW.project, INTERVIEW.tech[roleId] || INTERVIEW.tech.general, INTERVIEW.team, INTERVIEW.why];
// "dừng" normalises to "dung", which also appears in "người dùng": only a short message stops a flow.
const isStop = (n) => n.split(' ').length <= 3 && /^(dung|dung lai|stop|thoi|ket thuc|exit|quit|end|huy|cancel)\b/.test(n);
const INTERVIEW_MARK = /\*\*(?:Câu|Question) (\d)\/5:\*\*/;

function scoreAnswer(answer, q) {
  const n = normalize(answer);
  const words = n.split(' ').filter(Boolean).length;
  const hits = q.keys.filter((k) => has(n, [k.endsWith('*') ? k : k])).length;
  const star = ['khi', 'luc do', 'nhiem vu', 'toi da', 'sau do', 'ket qua', 'when', 'my task', 'i did', 'then', 'result', 'as a result'].filter((k) => has(n, [k])).length;
  const number = /\d/.test(answer);
  const score = Math.max(1, Math.min(10, 2 + (words >= 45 ? 3 : words >= 20 ? 2 : words >= 8 ? 1 : 0) + Math.min(3, Math.round(hits * 1.2)) + Math.min(1, star) + (number ? 1 : 0)));
  return { score, words, hits, star, number };
}

function interviewTurn(messages, ctx, L, lang) {
  const lastBot = [...messages].reverse().find((m) => m.role === 'assistant')?.content || '';
  const match = lastBot.match(INTERVIEW_MARK);
  if (!match) return null;
  const qs = interviewQuestions(ctx.roleId);
  const index = Number(match[1]) - 1;
  const answer = messages.at(-1).content;
  const n = normalize(answer);
  if (isStop(n)) return interviewSummary(messages, L, true);
  const r = scoreAnswer(answer, qs[index]);
  const good = [];
  const fix = [];
  if (r.words >= 20) good.push(L('độ dài vừa đủ', 'good length')); else fix.push(L('trả lời dài hơn (4–6 câu)', 'answer in more detail (4–6 sentences)'));
  if (r.hits >= 2) good.push(L('có ý đúng trọng tâm', 'on-topic points')); else fix.push(L('nêu ý cụ thể hơn, gắn với vị trí ' + ctx.targetRole, 'add concrete points tied to ' + ctx.targetRole));
  if (r.number) good.push(L('có số liệu', 'uses numbers')); else fix.push(L('thêm một con số (thời gian, số người dùng, kết quả)', 'add one number (time, users, result)'));
  if (index === 1 || index === 3) { if (r.star) good.push(L('có cấu trúc STAR', 'STAR structure')); else fix.push(L('kể theo STAR: bối cảnh → nhiệm vụ → bạn làm gì → kết quả', 'use STAR: situation → task → action → result')); }
  const hintKb = index === 2 && r.score <= 5 ? kbById({ web: 'js-basics', backend: 'rest', data: 'pandas', design: 'uxui' }[ctx.roleId] || 'star') : null;
  if (hintKb) fix.push(L(`ôn lại "${hintKb.title.vi}" (hỏi mình "${hintKb.title.vi}")`, `review "${hintKb.title.en}"`));
  const feedback = L(
    `**Nhận xét câu ${index + 1}: ${r.score}/10**\n- Điểm tốt: ${good.join(', ') || 'bạn đã dám trả lời — đó là bước đầu'}\n- Cần cải thiện: ${fix.join('; ') || 'rất ổn, thử nói gọn hơn trong 1 phút'}`,
    `**Feedback on question ${index + 1}: ${r.score}/10**\n- Good: ${good.join(', ') || 'you answered — a good start'}\n- Improve: ${fix.join('; ') || 'solid; try to keep it within one minute'}`);
  if (index + 1 >= qs.length) return `${feedback}\n\n${interviewSummary([...messages, { role: 'assistant', content: feedback }], L, false)}`;
  const nextQ = qs[index + 1][lang];
  return `${feedback}\n\n**${L('Câu', 'Question')} ${index + 2}/5:** ${nextQ}\n_${L('Gõ "dừng" để kết thúc.', 'Type "stop" to finish.')}_`;
}

function interviewSummary(messages, L, stopped) {
  const scores = messages.filter((m) => m.role === 'assistant').map((m) => m.content.match(/\*\*(?:Nhận xét câu|Feedback on question) \d: (\d+)\/10\*\*/)).filter(Boolean).map((m) => Number(m[1]));
  if (!scores.length) return L('Đã dừng phỏng vấn thử. Gõ "phỏng vấn thử" bất cứ lúc nào để bắt đầu lại.', 'Mock interview stopped. Type "mock interview" any time to start again.');
  const avg = Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
  const verdict = avg >= 8 ? L('Rất tốt, bạn đã sẵn sàng cho vòng phỏng vấn thật.', 'Very good — you are ready for real interviews.') : avg >= 6 ? L('Khá ổn; luyện thêm phần số liệu và STAR.', 'Fairly good; practise numbers and STAR.') : L('Cần luyện thêm; hãy chuẩn bị trước 2 câu chuyện STAR.', 'Needs practice; prepare two STAR stories first.');
  return L(`**${stopped ? 'Đã dừng. ' : ''}Tổng kết phỏng vấn thử: ${avg}/10** (${scores.length} câu)\n${verdict}\n- Đọc lại **Bài học > CV, portfolio và phỏng vấn** để ôn STAR.\n- Luyện lại bất cứ lúc nào: gõ "phỏng vấn thử".`,
    `**${stopped ? 'Stopped. ' : ''}Mock interview summary: ${avg}/10** (${scores.length} questions)\n${verdict}\n- Review Lessons > CV, portfolio and interviews.\n- Practise again any time: type "mock interview".`);
}

// ───────────────────────── Self-check quiz ─────────────────────────
// Each question lists groups of key ideas; an answer earns a point per group it mentions.
const QUIZ = {
  http: { vi: 'HTTP', en: 'HTTP', qs: [
    ['Status code 401 và 404 nghĩa là gì?', 'What do 401 and 404 mean?', [['dang nhap', 'xac thuc', 'auth', 'login', 'unauthori'], ['khong tim thay', 'not found', 'khong ton tai']], '401 = chưa đăng nhập/xác thực; 404 = không tìm thấy tài nguyên.', '401 = not authenticated; 404 = resource not found.'],
    ['GET và POST khác nhau thế nào?', 'How do GET and POST differ?', [['lay', 'doc', 'read', 'get data'], ['tao', 'gui', 'create', 'send', 'body']], 'GET lấy dữ liệu (không có body), POST gửi dữ liệu để tạo mới (có body).', 'GET reads data; POST sends a body to create something.'],
    ['HTTPS khác HTTP ở điểm nào?', 'How is HTTPS different from HTTP?', [['ma hoa', 'encrypt', 'tls', 'ssl', 'bao mat', 'secure']], 'HTTPS mã hóa dữ liệu bằng TLS.', 'HTTPS encrypts traffic with TLS.']] },
  rest: { vi: 'REST API', en: 'REST API', qs: [
    ['Vì sao endpoint nên là /todos thay vì /getTodos?', 'Why /todos instead of /getTodos?', [['tai nguyen', 'resource', 'danh tu', 'noun'], ['method', 'phuong thuc', 'get', 'hanh dong']], 'Endpoint đặt theo tài nguyên (danh từ); hành động nằm ở method.', 'Endpoints name resources; the method is the action.'],
    ['Tạo mới thành công nên trả status code nào?', 'Which status for a successful create?', [['201']], '201 Created.', '201 Created.'],
    ['Lọc danh sách việc đã xong thì viết URL thế nào?', 'How do you filter done todos in the URL?', [['query', '?', 'done true', 'done=true']], 'Dùng query: /todos?done=true.', 'Use a query: /todos?done=true.']] },
  sql: { vi: 'SQL', en: 'SQL', qs: [
    ['WHERE và HAVING khác nhau thế nào?', 'How do WHERE and HAVING differ?', [['truoc', 'before'], ['sau', 'after', 'group', 'nhom']], 'WHERE lọc trước khi gộp nhóm, HAVING lọc sau GROUP BY.', 'WHERE filters before grouping, HAVING after GROUP BY.'],
    ['INNER JOIN và LEFT JOIN khác nhau thế nào?', 'INNER vs LEFT JOIN?', [['khop', 'match', 'ca hai', 'both'], ['tat ca', 'all', 'ben trai', 'left', 'null']], 'INNER chỉ lấy dòng khớp cả hai bảng; LEFT lấy hết bảng trái, không khớp thì NULL.', 'INNER keeps matches only; LEFT keeps all left rows with NULLs.'],
    ['Vì sao UPDATE luôn cần WHERE?', 'Why does UPDATE need WHERE?', [['tat ca', 'all', 'moi dong', 'every row', 'toan bo']], 'Không có WHERE sẽ sửa toàn bộ các dòng trong bảng.', 'Without WHERE every row is updated.']] },
  git: { vi: 'Git', en: 'Git', qs: [
    ['git add và git commit khác nhau thế nào?', 'git add vs git commit?', [['chon', 'stage', 'staging', 'chuan bi'], ['luu', 'save', 'snapshot', 'lich su', 'history']], 'add chọn thay đổi đưa vào staging; commit lưu ảnh chụp vào lịch sử.', 'add stages changes; commit saves a snapshot to history.'],
    ['Merge conflict xảy ra khi nào?', 'When does a merge conflict happen?', [['cung dong', 'same line', 'cung cho', 'same part']], 'Khi hai nhánh sửa cùng dòng của cùng file.', 'When two branches change the same lines.'],
    ['Vì sao nên làm việc trên nhánh riêng?', 'Why work on a branch?', [['main', 'an toan', 'safe', 'rieng', 'separate', 'khong anh huong', 'review']], 'Để không ảnh hưởng main và có thể review trước khi gộp.', 'To keep main safe and allow review before merging.']] },
  js: { vi: 'JavaScript', en: 'JavaScript', qs: [
    ['let, const và var khác nhau thế nào?', 'let vs const vs var?', [['gan lai', 'reassign', 'thay doi'], ['scope', 'pham vi', 'block', 'khoi']], 'const không gán lại; let/const có phạm vi khối; var phạm vi hàm, nên tránh.', 'const cannot be reassigned; let/const are block scoped; var is function scoped.'],
    ['map và filter khác nhau thế nào?', 'map vs filter?', [['bien doi', 'transform', 'moi phan tu', 'each'], ['loc', 'filter', 'dieu kien', 'condition']], 'map biến đổi mọi phần tử, filter giữ phần tử thỏa điều kiện.', 'map transforms every item; filter keeps those passing a test.'],
    ['await dùng để làm gì?', 'What does await do?', [['cho', 'wait', 'promise', 'bat dong bo', 'async']], 'await chờ Promise hoàn thành trong hàm async.', 'await waits for a Promise inside an async function.']] },
  css: { vi: 'CSS', en: 'CSS', qs: [
    ['Flexbox và Grid khác nhau thế nào?', 'Flexbox vs Grid?', [['mot chieu', 'one dimension', 'hang hoac cot', 'row or column'], ['hai chieu', 'two dimension', 'luoi']], 'Flexbox một chiều; Grid hai chiều.', 'Flexbox is one-dimensional; Grid two-dimensional.'],
    ['box-sizing: border-box làm gì?', 'What does box-sizing: border-box do?', [['padding', 'border', 'tinh ca', 'include']], 'Width tính cả padding và border.', 'Width includes padding and border.'],
    ['Mobile first nghĩa là gì?', 'What is mobile first?', [['dien thoai truoc', 'phone first', 'mobile', 'min width', 'min-width']], 'Viết CSS cho điện thoại trước rồi mở rộng bằng min-width.', 'Style phones first, then expand with min-width.']] },
  react: { vi: 'React', en: 'React', qs: [
    ['Props và state khác nhau thế nào?', 'Props vs state?', [['cha', 'parent', 'truyen', 'passed', 'chi doc', 'read only'], ['rieng', 'own', 'thay doi', 'change', 'render']], 'Props do cha truyền xuống (chỉ đọc); state là dữ liệu riêng, đổi thì render lại.', 'Props come from the parent; state is owned and triggers re-render.'],
    ['Vì sao danh sách cần key?', 'Why do lists need keys?', [['nhan dien', 'identify', 'phan biet', 'on dinh', 'stable', 'cap nhat', 'update']], 'Để React nhận diện phần tử khi cập nhật danh sách.', 'So React can identify items between updates.'],
    ['useEffect với mảng [] chạy khi nào?', 'When does useEffect with [] run?', [['mot lan', 'once', 'lan dau', 'mount']], 'Một lần sau lần render đầu tiên.', 'Once after the first render.']] },
  oop: { vi: 'OOP', en: 'OOP', qs: [
    ['Kể tên 4 tính chất của OOP.', 'Name the 4 pillars of OOP.', [['dong goi', 'encapsulation'], ['ke thua', 'inheritance'], ['da hinh', 'polymorphism'], ['truu tuong', 'abstraction']], 'Đóng gói, kế thừa, đa hình, trừu tượng.', 'Encapsulation, inheritance, polymorphism, abstraction.'],
    ['Class và object khác nhau thế nào?', 'Class vs object?', [['ban thiet ke', 'blueprint', 'khuon'], ['the hien', 'instance', 'thuc the']], 'Class là bản thiết kế; object là thực thể tạo từ class.', 'A class is a blueprint; an object is an instance.'],
    ['Đóng gói giúp gì?', 'Why encapsulation?', [['an', 'hide', 'private', 'bao ve', 'protect']], 'Ẩn dữ liệu bên trong, chỉ lộ phương thức cần thiết.', 'It hides internal data behind methods.']] },
  data: { vi: 'Phân tích dữ liệu', en: 'Data analysis', qs: [
    ['Khi nào nên dùng trung vị thay cho trung bình?', 'When use the median instead of the mean?', [['ngoai lai', 'outlier', 'lech', 'skew']], 'Khi có giá trị ngoại lai hoặc dữ liệu lệch (ví dụ lương).', 'With outliers or skewed data (e.g. salaries).'],
    ['groupby trong pandas dùng làm gì?', 'What is groupby for?', [['nhom', 'group', 'gop'], ['tinh', 'sum', 'mean', 'tong', 'trung binh', 'aggregate']], 'Gộp dòng theo nhóm rồi tính tổng, trung bình...', 'Group rows and aggregate them.'],
    ['Biểu đồ nào hợp để thể hiện xu hướng theo thời gian?', 'Which chart shows a trend over time?', [['duong', 'line']], 'Biểu đồ đường.', 'A line chart.']] },
  design: { vi: 'UI/UX', en: 'UI/UX', qs: [
    ['UX và UI khác nhau thế nào?', 'UX vs UI?', [['trai nghiem', 'experience', 'de dung', 'van de', 'problem'], ['giao dien', 'interface', 'mau', 'color', 'trong the nao', 'look']], 'UX là trải nghiệm và giải quyết vấn đề; UI là giao diện nhìn thấy.', 'UX is experience and problem solving; UI is the visual interface.'],
    ['Nên kiểm thử khả dụng với bao nhiêu người cho mỗi vòng?', 'How many people per usability round?', [['3', '4', '5', 'ba', 'nam']], '3–5 người mỗi vòng là đủ để thấy phần lớn vấn đề.', '3–5 people per round.'],
    ['Độ tương phản tối thiểu cho chữ thường là bao nhiêu?', 'Minimum contrast for body text?', [['4.5', '4,5']], '4.5:1 theo WCAG AA.', '4.5:1 (WCAG AA).']] }
};
const QUIZ_FOR = { http: 'http', rest: 'rest', json: 'rest', jwt: 'http', node: 'rest', 'sql-basic': 'sql', 'sql-join': 'sql', 'sql-group': 'sql', normalization: 'sql', index: 'sql', git: 'git', 'merge-conflict': 'git', pr: 'git',
  'js-basics': 'js', closure: 'js', async: 'js', 'event-loop': 'js', dom: 'js', typescript: 'js', html: 'css', 'css-layout': 'css', responsive: 'css', react: 'react', hooks: 'react', oop: 'oop', java: 'oop', pandas: 'data', stats: 'data', chart: 'data', excel: 'data', uxui: 'design', figma: 'design', 'design-principles': 'design', a11y: 'design' };
const QUIZ_MARK = /\*\*(?:Tự kiểm tra|Quiz) · (.+?) · (\d)\/3\*\*/;

function quizTopicFrom(text, ctx) {
  const direct = Object.entries(QUIZ).find(([id, q]) => has(text, [id, normalize(q.vi), normalize(q.en)]));
  if (direct) return direct[0];
  const top = searchKb(text, 1)[0]?.entry;
  if (top && QUIZ_FOR[top.id]) return QUIZ_FOR[top.id];
  for (const s of ctx.skills.filter((x) => x.gap > 0).sort((a, b) => b.gap - a.gap)) {
    const id = QUIZ_FOR[SKILL_KB[s.skill]];
    if (id) return id;
  }
  return 'js';
}
const quizQuestion = (id, i, L) => { const q = QUIZ[id]; return `**${L('Tự kiểm tra', 'Quiz')} · ${L(q.vi, q.en)} · ${i + 1}/3**\n${L(q.qs[i][0], q.qs[i][1])}\n_${L('Trả lời bằng lời của bạn, ngắn gọn cũng được.', 'Answer in your own words; short is fine.')}_`; };

function quizTurn(messages, ctx, L) {
  const lastBot = [...messages].reverse().find((m) => m.role === 'assistant')?.content || '';
  const match = lastBot.match(QUIZ_MARK);
  if (!match) return null;
  const id = Object.keys(QUIZ).find((k) => QUIZ[k].vi === match[1] || QUIZ[k].en === match[1]);
  if (!id) return null;
  const i = Number(match[2]) - 1;
  const answer = normalize(messages.at(-1).content);
  if (isStop(answer)) return L('Đã dừng phần tự kiểm tra. Gõ "kiểm tra mình" để làm lại.', 'Quiz stopped. Type "quiz me" to try again.');
  const [, , groups, viKey, enKey] = QUIZ[id].qs[i];
  const got = groups.filter((g) => has(answer, g)).length;
  const verdict = got === groups.length ? L('✅ Chính xác!', '✅ Correct!') : got > 0 ? L('🟡 Đúng một phần.', '🟡 Partly right.') : L('❌ Chưa đúng.', '❌ Not quite.');
  const feedback = `${verdict} ${L('Ý chính', 'Key idea')}: ${L(viKey, enKey)} _(${got}/${groups.length})_`;
  if (i < 2) return `${feedback}\n\n${quizQuestion(id, i + 1, L)}`;
  const prev = messages.filter((m) => m.role === 'assistant').map((m) => m.content.match(/_\((\d)\/(\d)\)_/)).filter(Boolean).slice(-2);
  const total = prev.reduce((s, m) => s + Number(m[1]) / Number(m[2]), 0) + got / groups.length;
  const pct = Math.round((total / 3) * 100);
  return `${feedback}\n\n**${L('Kết quả', 'Result')}: ${pct}%** — ${pct >= 80 ? L('Rất tốt! Thử một chủ đề khác nhé.', 'Great! Try another topic.') : L('Ôn lại phần lý thuyết trong trang Bài học rồi làm lại sau 1 ngày (lặp lại cách quãng).', 'Review the Lessons page and retry tomorrow (spaced repetition).')}`;
}

// ───────────────────────── CV rewrite ─────────────────────────
const CV_ASK = /(dán một dòng CV|paste one CV line)/i;
function rewriteCv(line, ctx, L) {
  const n = normalize(line);
  const weak = has(n, ['tham gia', 'ho tro', 'giup', 'lam', 'helped', 'participated', 'worked on', 'responsible for']);
  const number = /\d/.test(line);
  const tools = (line.match(/\b(react|vue|angular|node|express|java|spring|python|pandas|sql|mysql|postgres|mongodb|figma|excel|power bi|tableau|git|docker|html|css|javascript|typescript|firebase|flutter)\b/gi) || []);
  const issues = [];
  if (weak) issues.push(L('động từ yếu ("tham gia", "hỗ trợ") → dùng động từ mạnh: Xây dựng, Thiết kế, Tối ưu, Phân tích, Triển khai', 'weak verb → use Built, Designed, Optimised, Analysed, Deployed'));
  if (!tools.length) issues.push(L('chưa có công cụ/công nghệ', 'no tool or technology'));
  if (!number) issues.push(L('chưa có con số (số người dùng, % cải thiện, thời gian)', 'no number (users, % improvement, time)'));
  const core = line.replace(/^[-•*\s]+/, '').replace(/^(tham gia|hỗ trợ|giúp|làm|helped|participated in|worked on|responsible for)\s*/i, '').trim();
  const tool = tools.length ? [...new Set(tools)].join(', ') : L('[công cụ]', '[tool]');
  return L(`**Dòng CV của bạn:** ${line.trim()}\n**Vấn đề:** ${issues.length ? issues.join('; ') : 'khá tốt rồi, chỉ cần gọn hơn'}.\n\n**Viết lại (điền số thật của bạn):**\n- Xây dựng ${core.charAt(0).toLowerCase() + core.slice(1)} bằng ${tool}, phục vụ [X] người dùng, giúp [giảm/tăng Y%].\n- Hoặc: Thiết kế và triển khai ${core.charAt(0).toLowerCase() + core.slice(1)} (${tool}), hoàn thành trong [N] tuần cùng nhóm [M] người.\n\nCông thức: **Động từ mạnh + việc đã làm + công cụ + kết quả có số**. Dán thêm một dòng nữa nếu muốn mình sửa tiếp.`,
    `**Your line:** ${line.trim()}\n**Issues:** ${issues.length ? issues.join('; ') : 'good — just tighten it'}.\n\n**Rewrite (fill in real numbers):**\n- Built ${core} with ${tool}, used by [X] people, [reducing/increasing Y%].\n- Or: Designed and shipped ${core} (${tool}) in [N] weeks with a team of [M].\n\nFormula: **strong verb + what + tool + measurable result**. Paste another line to continue.`);
}

// ───────────────────────── Code review (pasted code without an error) ─────────────────────────
function looksLikeCode(raw) {
  if (/```/.test(raw)) return true;
  const lines = raw.split('\n');
  const codeLines = lines.filter((l) => /[;{}]\s*$|=>|^\s*(def|class|function|const|let|var|import|SELECT|FROM|public|return)\b/i.test(l)).length;
  return lines.length >= 3 && codeLines >= 2;
}
function reviewCode(raw, L) {
  const notes = [];
  if (/\bvar\s+\w/.test(raw)) notes.push(L('Dùng `var` → đổi sang `const`/`let` để phạm vi rõ ràng.', 'Uses `var` → prefer `const`/`let`.'));
  if (/[^=!]==[^=]/.test(raw) && /(function|=>|const|let)/.test(raw)) notes.push(L('So sánh bằng `==` → dùng `===` để tránh ép kiểu ngầm.', 'Uses `==` → prefer `===`.'));
  if (/fetch\(/.test(raw) && !/await|\.then/.test(raw)) notes.push(L('Gọi `fetch` mà không `await`/`.then` → kết quả là Promise, chưa phải dữ liệu.', '`fetch` without `await` returns a Promise, not data.'));
  if (/(SELECT|INSERT|UPDATE|DELETE)[^;]*["'`]\s*\+\s*\w/i.test(raw) || /\$\{[^}]+\}[^`]*\b(WHERE|VALUES)\b/i.test(raw) || /\b(WHERE|VALUES)\b[^`]*\$\{/i.test(raw)) notes.push(L('Nối chuỗi vào câu SQL → nguy cơ **SQL injection**; dùng tham số `?`.', 'SQL built by string concatenation → **SQL injection** risk; use parameters.'));
  if (/password\s*[:=]\s*["'][^"']+["']/i.test(raw)) notes.push(L('Mật khẩu/bí mật viết thẳng trong code → chuyển vào `.env`.', 'Hard-coded secret → move it to `.env`.'));
  if (/console\.log/.test(raw)) notes.push(L('Còn `console.log` → xóa trước khi commit hoặc dùng logger.', 'Leftover `console.log` → remove before committing.'));
  if (/async\s/.test(raw) && !/try\s*{/.test(raw)) notes.push(L('Hàm `async` chưa có `try/catch` → lỗi mạng sẽ không được xử lý.', '`async` code without `try/catch`.'));
  if (/\.map\([^)]*=>\s*<[^>]+>/.test(raw) && !/key=/.test(raw)) notes.push(L('Render danh sách React thiếu `key`.', 'React list without `key`.'));
  if (/SELECT\s+\*/i.test(raw)) notes.push(L('`SELECT *` → chỉ lấy cột cần dùng.', '`SELECT *` → select only needed columns.'));
  return L(`**Mình đã đọc đoạn code của bạn.** ${notes.length ? 'Một số điểm nên xem:' : 'Mình chưa thấy lỗi phổ biến nào.'}\n${notes.map((x) => `- ${x}`).join('\n')}\n\n**Để mình giúp chính xác hơn:** cho biết code *cần làm gì*, *đang ra kết quả gì*, và dán **thông báo lỗi đầy đủ** (nếu có). Chế độ Demo không chạy được code; bật **Live AI** để được phân tích từng dòng.`,
    `**I read your code.** ${notes.length ? 'Things to check:' : 'I see no common problems.'}\n${notes.map((x) => `- ${x}`).join('\n')}\n\n**To help further:** tell me what it should do, what happens instead, and paste the **full error**. Demo mode cannot run code; enable **Live AI** for line-by-line analysis.`);
}

// ───────────────────────── Helpers grounded in the student's data ─────────────────────────
const nameOf = (s, lang) => (lang === 'vi' ? s.vi || s.skill : s.skill);
function mentionedSkill(ctx, text) {
  const all = [...ctx.skills, ...(ctx.soft?.items || []), ...(ctx.next?.advanced || [])];
  return all.find((s) => has(text, [normalize(s.skill)]) || (s.vi && has(text, [normalize(s.vi)])));
}
const learningDay = (ctx) => Math.max(10, Math.min(90, Math.round((ctx.dailyMinutes || 45) * 0.65)));

function statusReply(ctx, L, lang) {
  const r = ctx.overview;
  if (!r) return null;
  const dims = r.dims.map((d) => `- ${L(d.label.vi, d.label.en)}: **${d.score ?? L('chưa có', 'n/a')}**`).join('\n');
  const weak = r.dims.find((d) => d.id === r.weakest);
  const tip = { technical: L('làm nhiệm vụ hôm nay và đánh giá lại kỹ năng', 'do today’s task and re-assess'), soft: L('đánh giá kỹ năng mềm và nhờ một bạn cùng nhóm xác nhận', 'rate soft skills and ask a teammate to confirm'), english: L('đọc một trang tài liệu tiếng Anh mỗi ngày', 'read one English docs page daily'), practice: L(`hoàn thành nhiệm vụ hôm nay (${learningDay(ctx)} phút) và 1 bài học`, `finish today’s task (${learningDay(ctx)} min) and one lesson`), career: L('sửa CV và luyện "phỏng vấn thử"', 'polish your CV and run a mock interview'), direction: L('bổ sung mục tiêu nghề nghiệp và mô tả công việc trong Hồ sơ', 'add a career goal and job description in Profile') }[r.weakest] || '';
  return L(`**Mức sẵn sàng tổng quát: ${r.readiness}/100 (${r.level.label.vi})**\n${dims}\n\nĐiểm cần kéo lên trước: **${weak ? weak.label.vi : '-'}** — ${tip}.\nXem biểu đồ đầy đủ ở trang **Đánh giá tổng quát**.`,
    `**Overall readiness: ${r.readiness}/100 (${r.level.label.en})**\n${dims}\n\nLift first: **${weak ? weak.label.en : '-'}** — ${tip}.\nSee the full chart on the **Overall report** page.`);
}

function softReply(ctx, L, lang) {
  const s = ctx.soft;
  if (!s) return null;
  const rated = s.items.filter((x) => x.score !== null).sort((a, b) => a.score - b.score);
  const unrated = s.items.filter((x) => x.score === null).map((x) => nameOf(x, lang));
  return L(`**Kỹ năng mềm của bạn:** đã đánh giá ${s.assessedCount}/${s.total}, ${s.verifiedCount} kỹ năng có người khác xác nhận.${rated.length ? `\nThấp nhất: **${nameOf(rated[0], lang)}** (${rated[0].score}/100). Cao nhất: **${nameOf(rated.at(-1), lang)}** (${rated.at(-1).score}/100).` : ''}${unrated.length ? `\nChưa đánh giá: ${unrated.join(', ')}.` : ''}\n\n**Vì sao cần người khác chấm?** Kỹ năng mềm thể hiện qua **hành vi** khi làm việc với người khác, nên cả AI lẫn bản thân bạn đều khó tự chấm chính xác. Điểm được tính từ 4 nguồn:\n1. Tự đánh giá (40% khi có người xác nhận)\n2. Bạn cùng nhóm / giảng viên / mentor chấm (60%)\n3. Checklist hành vi bạn đã làm được\n4. Minh chứng viết ra + nhiệm vụ kỹ năng mềm trong lộ trình\nVào **Kỹ năng > Kỹ năng mềm**, bấm "Sao chép lời nhờ" để gửi cho người xác nhận.`,
    `**Your soft skills:** ${s.assessedCount}/${s.total} assessed, ${s.verifiedCount} confirmed by others.${rated.length ? `\nLowest: **${rated[0].skill}** (${rated[0].score}/100). Highest: **${rated.at(-1).skill}** (${rated.at(-1).score}/100).` : ''}${unrated.length ? `\nNot assessed: ${unrated.join(', ')}.` : ''}\n\n**Why ask someone else?** Soft skills show in **behaviour** with others, so neither AI nor you can judge them alone. The score combines: self rating (40%), a teammate/lecturer/mentor rating (60%), a behaviour checklist, and written evidence plus soft-skill tasks.\nOpen **Skills > Soft skills** and use "Copy request".`);
}

function nextReply(ctx, L, lang) {
  const n = ctx.next;
  if (!n) return null;
  if (ctx.stage === 2) return L(`Bạn đang ở **giai đoạn 2 (nâng cao)**. Sau giai đoạn này:\n- Hoàn thành 1 **dự án lớn**: ${n.projects.map((p) => p.vi).join(' / ')}\n- Chứng chỉ nên cân nhắc: ${n.certificates.map((c) => c.vi).join(', ')}\n- Tham gia cộng đồng: ${n.communities.map((c) => c.name).join(', ')}\n- Nấc tiếp theo: Fresher → Junior (làm trọn tính năng, review code cho người khác, chọn hướng chuyên sâu).`,
    `You are in **stage 2 (advanced)**. Next:\n- Ship one **large project**: ${n.projects.map((p) => p.en).join(' / ')}\n- Certificates: ${n.certificates.map((c) => c.en).join(', ')}\n- Communities: ${n.communities.map((c) => c.name).join(', ')}\n- Next rung: Fresher → Junior.`);
  return L(`**Sau lộ trình hiện tại, để phát triển hơn (giai đoạn 2 · Fresher → Junior):**\n${n.advanced.map((s, i) => `${i + 1}. **${s.vi}** — ${s.desc.vi}`).join('\n')}\n\n**Dự án nên làm:** ${n.projects.map((p) => p.vi).join(' / ')}\n**Chứng chỉ:** ${n.certificates.map((c) => c.vi).join(', ')}\nGiai đoạn 2 ${n.unlocked ? '**đã mở** — vào trang **Lộ trình > Sau lộ trình** để bắt đầu.' : `mở khi bạn hoàn thành ${n.unlockPercent}% lộ trình (hiện ${ctx.progress.percent}%). Bạn vẫn có thể chuyển sớm ở trang **Lộ trình**.`}`,
    `**After this roadmap (stage 2 · Fresher → Junior):**\n${n.advanced.map((s, i) => `${i + 1}. **${s.skill}** — ${s.desc.en}`).join('\n')}\n\n**Projects:** ${n.projects.map((p) => p.en).join(' / ')}\n**Certificates:** ${n.certificates.map((c) => c.en).join(', ')}\nStage 2 ${n.unlocked ? '**is unlocked** — open **Roadmap > After the roadmap**.' : `opens at ${n.unlockPercent}% (now ${ctx.progress.percent}%). You can still move early from the Roadmap page.`}`);
}

function orderReply(ctx, L, lang) {
  const top = ctx.skills.filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap);
  const tech = top.filter((s) => s.kind === 'technical');
  const career = top.filter((s) => s.kind !== 'technical');
  const m = learningDay(ctx);
  if (!top.length) return L('Mọi kỹ năng của giai đoạn này đã đạt mục tiêu 80. Hãy hỏi "học gì tiếp" để xem giai đoạn nâng cao.', 'Every skill in this stage is on target. Ask "what next" for the advanced stage.');
  return L(`**Thứ tự nên học cho ${ctx.targetRole}:**\n1. **Nền tảng:** ${(tech[0] || top[0]) ? `${nameOf(tech[0] || top[0], lang)} (${(tech[0] || top[0]).current}/100)` : '-'}\n2. **Thực hành:** ${tech[1] ? nameOf(tech[1], lang) : nameOf(top[0], lang)}, mỗi khái niệm một bài nhỏ\n3. **Dự án:** gộp ${tech.slice(2, 4).map((s) => nameOf(s, lang)).join(', ') || 'các kỹ năng trên'} vào một sản phẩm\n4. **Hồ sơ:** ${career.map((s) => nameOf(s, lang)).join(', ') || 'CV và phỏng vấn'}\nHôm nay chỉ cần: ${m} phút cho **${nameOf(top[0], lang)}**.`,
    `**Suggested order for ${ctx.targetRole}:**\n1. **Foundation:** ${(tech[0] || top[0]).skill} (${(tech[0] || top[0]).current}/100)\n2. **Practice:** ${(tech[1] || top[0]).skill}, one small exercise per concept\n3. **Project:** combine ${tech.slice(2, 4).map((s) => s.skill).join(', ') || 'the skills above'}\n4. **Profile:** ${career.map((s) => s.skill).join(', ') || 'CV and interviews'}\nToday: ${m} minutes on **${top[0].skill}**.`);
}

function todayReply(ctx, L, lang) {
  const t = ctx.upcomingTasks?.[0];
  if (!t) return L('Bạn đã hoàn thành toàn bộ nhiệm vụ! Hỏi "học gì tiếp" để xem giai đoạn tiếp theo.', 'All tasks are done! Ask "what next" for the next stage.');
  return L(`**Hôm nay (${t.minutes} phút):** ${t.titleVi || t.title} — *${t.skillVi || t.skill}*\n1. 5 phút: đọc lại ghi chú hôm trước.\n2. ${Math.max(5, t.minutes - 10)} phút: làm nhiệm vụ, bấm **Bắt đầu** để bật đồng hồ.\n3. 5 phút: ghi 2 dòng "đã học gì, vướng ở đâu", rồi bấm **Hoàn thành** để cộng điểm minh chứng.\nBạn đã xong ${ctx.progress.completed}/${ctx.progress.total} nhiệm vụ.`,
    `**Today (${t.minutes} min):** ${t.title} — *${t.skill}*\n1. 5 min: review yesterday’s notes.\n2. ${Math.max(5, t.minutes - 10)} min: do the task (press **Start** for the timer).\n3. 5 min: write 2 lines, then **Complete** to earn evidence points.\nDone so far: ${ctx.progress.completed}/${ctx.progress.total}.`);
}

function weekReply(ctx, L, lang) {
  const tasks = (ctx.upcomingTasks || []).slice(0, 7);
  if (!tasks.length) return todayReply(ctx, L, lang);
  return L(`**7 ngày tới (${learningDay(ctx)} phút/ngày):**\n${tasks.map((t) => `- Ngày ${t.day}: ${t.titleVi || t.title} (*${t.skillVi || t.skill}*)`).join('\n')}\n- Cuối tuần: vào trang **Kỹ năng** đánh giá lại để thấy điểm thay đổi.`,
    `**Next 7 days (${learningDay(ctx)} min/day):**\n${tasks.map((t) => `- Day ${t.day}: ${t.title} (*${t.skill}*)`).join('\n')}\n- Weekend: re-assess on the **Skills** page.`);
}

function skillReply(s, ctx, L, lang) {
  const kb = kbById(SKILL_KB[s.skill]);
  const isSoft = (ctx.soft?.items || []).some((x) => x.skill === s.skill);
  const score = isSoft ? s.score : s.current;
  const head = L(`**${nameOf(s, lang)}:** ${score === null || score === undefined ? 'chưa đánh giá' : `đang ${score}/100`}${s.gap > 0 ? `, thiếu ${s.gap} điểm so với mục tiêu ${ctx.targetLevel}` : ''}${s.completedTasks ? `, đã làm ${s.completedTasks} bài thực hành` : ''}.`,
    `**${s.skill}:** ${score === null || score === undefined ? 'not assessed' : `${score}/100`}${s.gap > 0 ? `, ${s.gap} points below ${ctx.targetLevel}` : ''}${s.completedTasks ? `, ${s.completedTasks} tasks done` : ''}.`);
  const body = kb ? `\n\n**${kb.title[lang]}**\n${kb.body[lang]}` : '';
  return `${head}${body}\n\n${L(`**Tài liệu miễn phí:** ${resourcesFor(s.skill)}`, `**Free resources:** ${resourcesFor(s.skill)}`)}`;
}

function appHelp(L) {
  return L(`**Cách dùng CareerBridge:**\n- **Tổng quan**: nhiệm vụ hôm nay, chuỗi lửa, mức sẵn sàng.\n- **Đánh giá**: điểm 6 tiêu chí so với mục tiêu và biểu đồ tiến bộ; các biểu đồ khác hỏi mình là hiện ngay trong chat.\n- **Kỹ năng**: làm **bài test** chuyên môn (trắc nghiệm có trừ điểm đoán mò) và kỹ năng mềm (tình huống + tần suất hành vi), rồi nhờ người khác xác nhận.
- **Chuỗi lửa 🔥**: mỗi ngày học (nhiệm vụ, bài học, bài ôn tập hoặc hỏi AI) giữ lửa thêm một ngày.\n- **Lộ trình**: nhiệm vụ mỗi ngày, 3 giai đoạn học, phần "Sau lộ trình".\n- **Bài học**: lý thuyết, ví dụ, bài tập từng bước.\n\n**Điểm được tính thế nào?** Kỹ năng chuyên môn = điểm bài test (đúng +1, sai −1/3, "chưa biết" 0; câu khó nặng hơn; quy về 10–95) + 4 điểm mỗi nhiệm vụ hoàn thành (tối đa 20). Chưa làm test thì dùng mức tự chấm. Mục tiêu là 80. Đây là công cụ định hướng, không phải dự đoán tuyển dụng.`,
    `**Using CareerBridge:**\n- **Overview**: today’s tasks, readiness, AI tips.\n- **Overall report**: 6-dimension chart, printable.\n- **Skills**: take the technical test (wrong answers cost a third of a point, so guessing does not pay) and the soft-skill scenario test, then ask others to confirm.\n- **Streak 🔥**: any study each day keeps it alive.\n- **Roadmap**: daily tasks up to your application date.\n- **Lessons**: theory, examples, links, step-by-step exercises and a 20-question review.\n\n**Scoring:** test score (10–95) or self rating + 4 points per completed task (max 20). Target 80. A guide, not a hiring prediction.`);
}

// ───────────────────────── Live charts in the chat ─────────────────────────
// Picks the chart whose trigger phrase is the most specific match ("radar chuyên môn" beats "radar").
function pickWidget(text) {
  let best = null;
  for (const w of WIDGETS) {
    for (const p of w.phrases) {
      if (!intent(text, [p])) continue;
      const weight = p.split(' ').length * 10 + p.length;
      if (!best || weight > best.weight) best = { w, weight };
    }
  }
  return best?.w || null;
}
const ASKS = {
  readiness: [['radar năng lực', 'capability radar'], ['kế hoạch tăng điểm', 'action plan']],
  radar: [['kế hoạch tăng điểm', 'action plan'], ['điểm mạnh và điểm yếu', 'strengths and weaknesses']],
  'tech-radar': [['tiến bộ của tôi', 'my progress'], ['tổng hợp kỹ năng', 'all my skills']],
  progress: [['radar chuyên môn', 'technical radar'], ['hôm nay học gì', 'what to do today']],
  summary: [['kế hoạch tăng điểm', 'action plan'], ['radar năng lực', 'capability radar']],
  'action-plan': [['gợi ý tuần này', 'this week'], ['hôm nay học gì', 'what to do today']],
  soft: [['kế hoạch tăng điểm', 'action plan'], ['giải thích làm việc nhóm', 'explain teamwork']],
  coach: [['hôm nay học gì', 'what to do today'], ['chuỗi lửa', 'my streak']],
  streak: [['hôm nay học gì', 'what to do today'], ['gợi ý tuần này', 'this week']],
  skills: [['radar chuyên môn', 'technical radar'], ['kế hoạch tăng điểm', 'action plan']],
  schedule: [['gợi ý tuần này', 'this week'], ['chuỗi lửa', 'my streak']]
};
const relatedAsks = (id, L) => (ASKS[id] || ASKS.readiness).map(([vi, en]) => `"${L(vi, en)}"`);

function fullReport(ctx, L, lang) {
  const parts = ['readiness', 'radar', 'summary', 'action-plan'].map((id) => {
    const w = WIDGETS.find((x) => x.id === id);
    const body = w?.text?.(ctx, L, lang);
    return body ? `${body}\n\n${widget(id)}` : '';
  }).filter(Boolean);
  return `${L('**Báo cáo đầy đủ của bạn** — 4 phần, đọc từ trên xuống:', '**Your full report** — four parts:')}\n\n${parts.join('\n\n')}`;
}

// ───────────────────────── Main entry ─────────────────────────
export function demoReply(messages, ctx, uiLang = 'vi') {
  const raw = String(messages.at(-1)?.content || '');
  const lang = detectLang(raw, uiLang);
  const L = (vi, en) => (lang === 'vi' ? vi : en);
  const text = normalize(raw);
  const t2 = expand(text);
  const lastBot = [...messages].reverse().find((m) => m.role === 'assistant')?.content || '';

  // 1. Multi-turn flows continue first.
  const flow = interviewTurn(messages, ctx, L, lang) || quizTurn(messages, ctx, L);
  if (flow) return flow;
  if (CV_ASK.test(lastBot) && raw.trim().length >= 12 && !raw.includes('?')) return rewriteCv(raw, ctx, L);

  // 2. Safety: serious distress always comes first.
  if (has(text, ['tu tu', 'tu sat', 'muon chet', 'khong muon song', 'tu hai', 'kill myself', 'suicide', 'self harm', 'end my life'])) {
    return L('Mình rất tiếc khi bạn đang thấy nặng nề như vậy. Bạn không cần tự mình chịu đựng: hãy nói ngay với một người bạn tin tưởng, người thân, hoặc liên hệ phòng tư vấn tâm lý của trường. Nếu bạn đang gặp nguy hiểm, hãy gọi **115** hoặc đến cơ sở y tế gần nhất. Mình vẫn ở đây nếu bạn muốn kể thêm.',
      'I am really sorry you are feeling this way. You do not have to carry it alone: please talk to someone you trust or your university counselling service now. If you are in danger, call your local emergency number (115 in Vietnam). I am here if you want to talk.');
  }

  // 3. Pasted errors and code.
  const err = ERRORS.find(([re]) => re.test(raw));
  if (err && (raw.length > 25 || looksLikeCode(raw))) {
    const [title, body] = lang === 'vi' ? err[1] : err[2];
    return `**${title}**\n${body}\n\n${L('Vẫn chưa được? Dán thêm đoạn code liên quan và cho mình biết bạn mong đợi kết quả gì.', 'Still stuck? Paste the related code and tell me what you expected.')}`;
  }
  if (looksLikeCode(raw)) return reviewCode(raw, L);

  // 4. Small talk.
  const short = text.split(' ').length <= 4;
  if (short && has(t2, ['xin chao', 'chao', 'hello', 'hi', 'hey', 'alo', 'chao ban', 'good morning', 'hii', 'helo'])) {
    return L(`Chào bạn! Mình là **CareerBridge Coach**. Bạn đang ở mức **${ctx.averageLevel}/${ctx.targetLevel}** cho vị trí **${ctx.targetRole}**${ctx.overview ? `, mức sẵn sàng tổng quát **${ctx.overview.readiness}/100**` : ''}.\nBạn muốn bắt đầu từ đâu: *"hôm nay học gì"*, *"giải thích REST API"*, *"phỏng vấn thử"*, *"kiểm tra mình về SQL"* hay *"sửa CV"*?`,
      `Hi! I am **CareerBridge Coach**. You are at **${ctx.averageLevel}/${ctx.targetLevel}** for **${ctx.targetRole}**${ctx.overview ? `, overall readiness **${ctx.overview.readiness}/100**` : ''}.\nTry: *"what should I do today"*, *"explain REST API"*, *"mock interview"*, *"quiz me on SQL"* or *"fix my CV"*.`);
  }
  if (short && has(t2, ['cam on', 'thanks', 'thank you', 'cam on ban', 'ok cam on', 'tks', 'camon'])) return L('Không có gì! Chúc bạn học tốt — cần gì cứ hỏi mình nhé.', 'You are welcome! Ask me anything any time.');
  if (has(text, ['ban la ai', 'ban la gi', 'who are you', 'what are you', 'ban co phai ai', 'demo ai la gi', 'live ai'])) {
    return L(`Mình là **CareerBridge Coach**, trợ lý học tập trong ứng dụng.\n- Ở chế độ **${ctx.mode === 'live' ? 'Live AI' : 'Demo AI'}**${ctx.mode === 'live' ? ', mình dùng mô hình ngôn ngữ lớn để trả lời mọi câu hỏi.' : `, mình trả lời từ kho kiến thức ~${KB.length} chủ đề và dữ liệu học tập của bạn, không cần Internet. Thêm ANTHROPIC_API_KEY ở server để bật Live AI và hỏi tự do mọi chủ đề.`}\n- Mình vẽ được biểu đồ của chính bạn ngay trong khung chat: thử hỏi *"radar năng lực của tôi"*, *"kế hoạch tăng điểm"*, *"chuỗi lửa"*.\n- Mình chỉ dùng dữ liệu học tập tổng hợp, không dùng tên hay email của bạn.`,
      `I am **CareerBridge Coach**. In **${ctx.mode === 'live' ? 'Live AI' : 'Demo AI'}** mode ${ctx.mode === 'live' ? 'I use a large language model.' : 'I answer from a ~65-topic knowledge base and your study data, offline. Add ANTHROPIC_API_KEY on the server for Live AI.'} I never use your name or email.`);
  }

  // Stress or low motivation: answer with care before any study plan.
  const stress = kbById('stress');
  if (scoreEntry(stress, text) >= 3 && !has(text, ['stress test', 'load test'])) {
    return `**${stress.title[lang]}**\n${stress.body[lang]}\n\n${L(`Bạn đã hoàn thành **${ctx.progress.completed}/${ctx.progress.total}** nhiệm vụ — đó là tiến bộ thật. Hôm nay chỉ cần một nhiệm vụ ${learningDay(ctx)} phút.`, `You have completed **${ctx.progress.completed}/${ctx.progress.total}** tasks — real progress. Today, just one ${learningDay(ctx)}-minute task.`)}`;
  }

  // 5. Start flows.
  if (intent(t2, ['phong van thu', 'luyen phong van', 'phong van minh', 'mock interview', 'interview me', 'practice interview', 'mock']) || /^(phong van|interview)$/.test(t2)) {
    const q = interviewQuestions(ctx.roleId)[0];
    return L(`Bắt đầu **phỏng vấn thử** cho vị trí **${ctx.targetRole}** (5 câu, mỗi lần một câu, có chấm điểm).\n\n**Câu 1/5:** ${q.vi}\n_Trả lời 4–6 câu. Gõ "dừng" để kết thúc._`,
      `Starting a **mock interview** for **${ctx.targetRole}** (5 questions, one at a time, scored).\n\n**Question 1/5:** ${q.en}\n_Answer in 4–6 sentences. Type "stop" to finish._`);
  }
  if (intent(t2, ['kiem tra minh', 'kiem tra kien thuc', 'quiz', 'trac nghiem', 'cau hoi on tap', 'test me', 'quiz me', 'hoi minh', 'tu kiem tra', 'cau hoi tu kiem tra', 'dat cau hoi'])) {
    return `${L('Làm 3 câu tự kiểm tra nhé (trả lời bằng lời của bạn).', 'Three quick self-check questions (answer in your own words).')}\n\n${quizQuestion(quizTopicFrom(text, ctx), 0, L)}`;
  }
  if (intent(t2, ['sua cv', 'viet lai cv', 'cv cua minh', 'review cv', 'xem cv', 'fix my cv', 'rewrite my cv', 'improve my cv', 'cv bullet', 'dong cv'])) {
    const inline = raw.split(/[:\n]/).slice(1).join(' ').trim();
    if (inline.length >= 15) return rewriteCv(inline, ctx, L);
    return L(`Được! Hãy **dán một dòng CV** (một gạch đầu dòng về dự án hoặc kinh nghiệm), mình sẽ chỉ ra điểm yếu và viết lại theo công thức *động từ + việc + công cụ + kết quả*.\nVí dụ: "Tham gia làm website cho câu lạc bộ".`,
      `Sure! **Paste one CV line** (a bullet about a project or experience) and I will rewrite it as *verb + what + tool + result*.\nExample: "Worked on a website for my club".`);
  }

  // 6. "Explain more" follows the previous knowledge-base answer.
  if (has(t2, ['giai thich ky hon', 'ky hon', 'chi tiet hon', 'noi them', 'vi du', 'cho vi du', 'more detail', 'explain more', 'example', 'tell me more', 'tiep di', 'roi sao nua', 'chua hieu', 'khong hieu', 'van chua hieu', 'giai thich lai', 'de hieu hon', 'i dont understand', 'simpler', 'cai do la gi', 'no la gi'])) {
    const prev = kbByTitle(lastBot.match(/^\*\*(.+?)\*\*/)?.[1] || '');
    const other = searchKb(text, 1)[0];
    if (prev && !(other && other.score >= 3 && other.entry.id !== prev.id)) {
      const rel = prev.related.map(kbById).filter(Boolean);
      return L(`**Đào sâu: ${prev.title.vi}**\n1. Đọc lại phần trên và tự viết 3 ý chính bằng lời của bạn (không nhìn).\n2. Làm phần **Thử ngay** ở cuối câu trả lời trước.\n3. Gõ **"kiểm tra mình về ${prev.title.vi}"** để mình đặt 3 câu hỏi.${rel.length ? `\n\n**Chủ đề liên quan nên học tiếp:** ${rel.map((r) => r.title.vi).join(', ')}.\n\n**${rel[0].title.vi}**\n${rel[0].body.vi}` : ''}`,
        `**Going deeper: ${prev.title.en}**\n1. Re-read and write 3 key points from memory.\n2. Do the **Try it** step.\n3. Type **"quiz me on ${prev.title.en}"**.${rel.length ? `\n\n**Related:** ${rel.map((r) => r.title.en).join(', ')}.\n\n**${rel[0].title.en}**\n${rel[0].body.en}` : ''}`);
    }
  }

  // 7. Questions about the student's own data are answered with a short reading plus a live chart.
  if (intent(t2, ['bao cao day du', 'toan bo ket qua', 'tong hop ket qua', 'xem het ket qua', 'full report', 'everything about me', 'all my results'])) return fullReport(ctx, L, lang);
  if (intent(t2, ['cach dung', 'huong dan su dung', 'ung dung nay', 'app nay', 'trang nao', 'how to use', 'cach tinh diem', 'diem duoc tinh', 'diem tinh the nao', 'tinh diem', 'how is the score', 'bai test tinh', 'test tinh diem'])) return appHelp(L);
  if (intent(t2, ['hom nay', 'today', 'bay gio lam gi', 'now what'])) return `${todayReply(ctx, L, lang)}\n\n${widget('today')}`;
  const shown = pickWidget(t2);
  if (shown?.id === 'next') return `${nextReply(ctx, L, lang)}\n\n${widget('next')}`;
  if (shown?.id === 'coach') return `${weekReply(ctx, L, lang)}\n\n${L('**Ưu tiên của tuần:**', '**This week\'s priorities:**')}\n\n${widget('coach')}`;
  if (shown?.text) {
    const body = shown.text(ctx, L, lang);
    if (body) return `${body}\n\n${widget(shown.id)}\n\n_${L(`Hỏi tiếp: ${relatedAsks(shown.id, L).join(' · ')}`, `Ask next: ${relatedAsks(shown.id, L).join(' · ')}`)}_`;
  }
  if (intent(t2, ['tien do', 'my progress', 'ket qua cua minh', 'ket qua cua toi'])) return `${statusReply(ctx, L, lang)}\n\n${widget('readiness')}`;

  // 8. Resources for a skill or topic.
  const mentioned = mentionedSkill(ctx, text);
  const kbTop = searchKb(widen(t2), 3);
  // "A vs B", "A và B khác nhau": put two topics side by side.
  if (intent(t2, ['khac nhau', 'so sanh', 'khac gi', 'vs', 'versus', 'difference', 'compare', 'hay la', 'nen chon']) && kbTop.length >= 2 && kbTop[1].score >= 2) {
    const [a, b] = kbTop.map((x) => x.entry);
    const head = (e) => e.body[lang].split('\n').filter((ln) => ln.startsWith('-')).slice(0, 3).join('\n');
    return L(`**So sánh: ${a.title.vi} và ${b.title.vi}**\n\n**${a.title.vi}**\n${head(a)}\n\n**${b.title.vi}**\n${head(b)}\n\n**Cách chọn:** dùng cái phù hợp với vấn đề bạn đang giải; nếu vẫn phân vân, hỏi mình "giải thích ${a.title.vi}" hoặc "giải thích ${b.title.vi}" để xem ví dụ đầy đủ.`,
      `**Compare: ${a.title.en} vs ${b.title.en}**\n\n**${a.title.en}**\n${head(a)}\n\n**${b.title.en}**\n${head(b)}\n\nAsk "explain ${a.title.en}" or "explain ${b.title.en}" for full examples.`);
  }
  if (intent(t2, ['o dau', 'cho nao', 'nguon', 'tai lieu', 'khoa hoc', 'hoc o', 'resource', 'resources', 'course', 'courses', 'where to learn', 'website hoc', 'link hoc'])) {
    const name = mentioned?.skill || kbTop[0]?.entry.title.en || ctx.skills[0]?.skill || '';
    const label = mentioned ? nameOf(mentioned, lang) : kbTop[0]?.entry.title[lang] || name;
    return L(`**Học ${label} ở đâu và thế nào:**\n1. Mở trang **Bài học**, chọn chủ đề liên quan: có lý thuyết, ví dụ và bài tập chia bước.\n2. Đọc lý thuyết 10–15 phút, rồi làm bài tập **từng bước**, đừng xem hết đáp án.\n3. Bị kẹt thì bấm "Mình bị kẹt" hoặc dán lỗi vào đây.\n4. Tài liệu miễn phí: ${resourcesFor(name)}.\nBạn đang ở bước nào?`,
      `**Where and how to learn ${label}:**\n1. Open **Lessons** and pick the related topic.\n2. Read 10–15 minutes, then do the exercise step by step.\n3. Stuck? Use the hint or paste the error here.\n4. Free resources: ${resourcesFor(name)}.`);
  }

  // 9. What to learn / order.
  if (intent(t2, ['hoc gi', 'nen hoc', 'can hoc', 'hoc nhung gi', 'bat dau tu dau', 'lo trinh', 'uu tien', 'where to start', 'what should i learn', 'what to learn', 'roadmap', 'priority', 'priorities'])) {
    if (mentioned && !has(text, ['lo trinh', 'roadmap', 'uu tien'])) return skillReply(mentioned, ctx, L, lang);
    return orderReply(ctx, L, lang);
  }

  // 10. Knowledge base, then the student's own skill.
  if (kbTop.length && (kbTop[0].score >= 3 || (kbTop[0].score >= 1.5 && text.split(' ').length <= 6))) {
    const e = kbTop[0].entry;
    const link = ctx.skills.find((s) => SKILL_KB[s.skill] === e.id);
    const tie = link ? L(`\n\n_Liên quan đến lộ trình của bạn: **${nameOf(link, lang)}** đang ${link.current}/100._`, `\n\n_Your roadmap: **${link.skill}** is at ${link.current}/100._`) : '';
    const more = kbTop[1] && kbTop[1].score >= 3 ? L(`\n_Có thể bạn cũng quan tâm: ${kbTop[1].entry.title.vi}._`, `\n_See also: ${kbTop[1].entry.title.en}._`) : '';
    return `**${e.title[lang]}**\n${e.body[lang]}${tie}${more}\n_${L('Gõ "giải thích kỹ hơn" hoặc "kiểm tra mình".', 'Type "explain more" or "quiz me".')}_`;
  }
  if (mentioned) return skillReply(mentioned, ctx, L, lang);
  if (kbTop.length) {
    const e = kbTop[0].entry;
    return `**${e.title[lang]}**\n${e.body[lang]}\n_${L('Mình đoán bạn hỏi về chủ đề này. Nếu không đúng, hãy hỏi cụ thể hơn nhé.', 'I guessed this topic; ask more specifically if not.')}_`;
  }

  // 11. Honest fallback.
  const top = ctx.skills.filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
  return L(`Mình chưa có câu trả lời chắc chắn cho câu này trong chế độ **Demo AI** (kho kiến thức ~${KB.length} chủ đề về học tập, kỹ thuật và nghề nghiệp), nên mình không đoán bừa.\n- Bật **Live AI** (thêm ANTHROPIC_API_KEY ở server) để hỏi tự do mọi chủ đề.\n- Hoặc hỏi mình về: ${top.map((s) => `*"giải thích ${nameOf(s, lang)}"*`).join(', ') || '*"REST API là gì"*'}, *"phỏng vấn thử"*, *"radar năng lực của tôi"*, *"kế hoạch tăng điểm"*, *"học gì tiếp"*.`,
    `I do not have a reliable answer to that in **Demo AI** mode (a ~${KB.length}-topic study and career knowledge base), so I will not guess.\n- Enable **Live AI** (ANTHROPIC_API_KEY on the server) for free-form questions.\n- Or ask: ${top.map((s) => `*"explain ${s.skill}"*`).join(', ') || '*"what is a REST API"*'}, *"mock interview"*, *"my readiness"*, *"what next"*.`);
}
