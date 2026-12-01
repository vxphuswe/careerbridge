import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Flag, GraduationCap, Hammer, Lightbulb, Medal, Route } from 'lucide-react';
import { api, storage } from '../lib/api';
import { useAuth } from '../auth';
import { usePlan } from '../hooks';
import { useLanguage } from '../i18n';
import { Bar, Collapse, EASE, spring } from '../lib/motion';
import { Card, CardHead } from './ui';

const RESOURCES = [
  [/html|css|javascript|frontend|web|react|typescript|responsive|performance/i, [['MDN Web Docs', 'https://developer.mozilla.org'], ['javascript.info', 'https://javascript.info'], ['react.dev', 'https://react.dev/learn']]],
  [/git|team workflow/i, [['Pro Git', 'https://git-scm.com/book'], ['Learn Git Branching', 'https://learngitbranching.js.org']]],
  [/sql|database/i, [['SQLBolt', 'https://sqlbolt.com'], ['SQLZoo', 'https://sqlzoo.net']]],
  [/api|rest|auth|security|programming|testing/i, [['MDN HTTP', 'https://developer.mozilla.org/docs/Web/HTTP'], ['roadmap.sh Backend', 'https://roadmap.sh/backend'], ['OWASP Top 10', 'https://owasp.org/www-project-top-ten/']]],
  [/docker|deploy|ci|system/i, [['Docker Get Started', 'https://docs.docker.com/get-started/'], ['GitHub Actions', 'https://docs.github.com/actions']]],
  [/python|data|excel|statistic|machine|bi |dashboard|storytelling|clean/i, [['Kaggle Learn', 'https://www.kaggle.com/learn'], ['roadmap.sh Data', 'https://roadmap.sh/data-analyst']]],
  [/design|figma|research|prototyp|usability|accessib|motion|handoff|product/i, [['Figma Help', 'https://help.figma.com'], ['NN/g Articles', 'https://www.nngroup.com/articles/'], ['roadmap.sh UX', 'https://roadmap.sh/ux-design']]],
  [/english/i, [['BBC Learning English', 'https://www.bbc.co.uk/learningenglish']]],
  [/cv|portfolio|interview|presentation|communication|job/i, [['TopDev Blog', 'https://topdev.vn/blog'], ['roadmap.sh', 'https://roadmap.sh']]]
];
const resourcesFor = (skill) => RESOURCES.find(([re]) => re.test(skill))?.[1] || [['roadmap.sh', 'https://roadmap.sh'], ['freeCodeCamp', 'https://www.freecodecamp.org']];

export function buildPhases(plan, L) {
  const skills = [...(plan.analysis?.skills || [])].sort((a, b) => b.gap - a.gap);
  const days = plan.tasks?.length || (Number(plan.profile?.timelineMonths) || 1) * 30;
  const weeks = Math.max(1, Math.ceil(days / 7));
  const end1 = Math.max(1, Math.round(weeks * 0.35));
  const end2 = Math.max(Math.min(weeks, end1 + 1), Math.round(weeks * 0.75));
  const minutes = Math.max(10, Number(plan.profile?.dailyMinutes) || 45);
  const finishing = skills.filter((s) => s.kind === 'career' || s.kind === 'english');
  const core = skills.filter((s) => !finishing.includes(s));
  return [
    { id: 'p1', title: L('Xây nền tảng', 'Build the foundation'), range: [1, end1], focus: core.slice(0, 2),
      goal: L('Nắm chắc kiến thức cốt lõi và tạo thói quen học đều. Mục tiêu là đều đặn, không phải học thật nhiều.', 'Get the core knowledge and a steady habit. Consistency beats volume.'),
      checks: [L('Đánh giá kỹ năng lần đầu và lưu mốc ban đầu', 'Save the first self-assessment as a baseline'), L('Hoàn thành ít nhất 5 nhiệm vụ trong lộ trình', 'Complete at least 5 roadmap tasks'), L('Viết tóm tắt 1 trang cho mỗi kỹ năng ưu tiên', 'Write a one-page summary for each priority skill'), L(`Học đủ ${minutes} phút/ngày ít nhất 5 ngày mỗi tuần`, `Study ${minutes} min/day on at least 5 days a week`)],
      checkpoint: L('Cuối giai đoạn: đánh giá lại ở trang Kỹ năng và so với mốc ban đầu.', 'End of phase: re-assess on the Skills page and compare with the baseline.') },
    { id: 'p2', title: L('Thực hành và dự án', 'Practice and projects'), range: [Math.min(weeks, end1 + 1), end2], focus: core.slice(2).length ? core.slice(2) : core.slice(0, 2),
      goal: L('Biến kiến thức thành một sản phẩm nhỏ người khác xem được. Nhà tuyển dụng tin minh chứng hơn lời tự nhận.', 'Turn knowledge into a small piece of work others can see. Evidence beats claims.'),
      checks: [L('Chọn 1 sản phẩm nhỏ cho vị trí mục tiêu, giới hạn phạm vi trong 1 trang', 'Pick one small project and scope it on one page'), L('Hoàn thành bản đầu tiên và lưu minh chứng (ảnh, link, báo cáo)', 'Finish a first version and save evidence'), L('Nhờ bạn hoặc giảng viên góp ý, sửa ít nhất 3 điểm', 'Ask for feedback and fix at least 3 points'), L('Nhờ một người xác nhận ít nhất 2 kỹ năng mềm', 'Ask someone to confirm at least 2 soft skills')],
      checkpoint: L('Giữa lộ trình: nếu điểm chưa tăng, thu nhỏ dự án thay vì bỏ cuộc.', 'Mid-way: if scores have not moved, shrink the project instead of quitting.') },
    { id: 'p3', title: L('Hồ sơ và phỏng vấn', 'CV and interviews'), range: [Math.min(weeks, end2 + 1), weeks], focus: finishing.length ? finishing : skills.slice(0, 2),
      goal: L('Đóng gói những gì đã làm thành CV, portfolio và câu trả lời phỏng vấn thuyết phục.', 'Package your work into a CV, portfolio and confident interview answers.'),
      checks: [L('Viết CV 1 trang có link dự án', 'Write a one-page CV with project links'), L('Chuẩn bị 2 câu chuyện STAR', 'Prepare two STAR stories'), L('Luyện "phỏng vấn thử" với AI Coach ít nhất 2 lần', 'Run the AI mock interview at least twice'), L('Nộp hồ sơ cho ít nhất 5 nơi phù hợp', 'Apply to at least 5 well-matched places')],
      checkpoint: L('Kết thúc: xem trang Đánh giá tổng quát và mục "Sau lộ trình" để đi tiếp.', 'Finish: check the Overall report and "After the roadmap".') }
  ];
}

function SkillPath({ row, minutes }) {
  const { t, L } = useLanguage();
  const [open, setOpen] = useState(false);
  const name = t(row.skill);
  const weeks = Math.min(8, Math.max(1, Math.ceil(row.gap / 12)));
  const ex = (row.exercises || []).slice(0, 3).map((x) => t(x));
  const steps = [
    [L('Hiểu', 'Understand'), L(`Đọc nhanh khái niệm cốt lõi của ${name} và ghi 5 ý chính bằng lời của bạn.`, `Skim the core ideas of ${name} and write 5 key points in your own words.`)],
    [L('Làm', 'Practise'), ex.length ? `${ex.join('; ')}.` : L(`3 bài tập nhỏ về ${name}, mỗi bài ${Math.round(minutes * 0.6)} phút.`, `3 small ${name} exercises, ${Math.round(minutes * 0.6)} min each.`)],
    [L('Xây', 'Build'), L(`Gộp những gì đã học thành một sản phẩm nhỏ có dùng ${name}.`, `Combine what you learned into one small piece of work using ${name}.`)],
    [L('Chứng minh', 'Prove'), L('Lưu link, ảnh hoặc báo cáo; đánh dấu hoàn thành nhiệm vụ để tích điểm minh chứng.', 'Save a link or screenshot; complete tasks to earn evidence points.')]
  ];
  return <div className={`path-skill ${open ? 'open' : ''}`}>
    <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
      <b>{name}</b>
      <small>{row.gap > 0 ? L(`Thiếu ${row.gap} điểm · ~${weeks} tuần`, `${row.gap} pts to go · ~${weeks} wk`) : L('Đạt mục tiêu', 'On target')}</small>
      <ChevronDown size={16} className={`chev ${open ? 'open' : ''}`} />
    </button>
    <Collapse open={open}>
      <ol className="path-steps">
        {steps.map(([title, text], i) => <li key={title}><i>{i + 1}</i><span><b>{title}</b>{text}</span></li>)}
        <li><i><Lightbulb size={13} /></i><span><b>{L('Tài nguyên gợi ý', 'Suggested resources')}</b><span className="res">{resourcesFor(row.skill).map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={11} /></a>)}</span></span></li>
      </ol>
    </Collapse>
  </div>;
}

export default function LearningPath({ plan }) {
  const { user } = useAuth();
  const { setPlan } = usePlan();
  const { t, L } = useLanguage();
  const [selected, setSelected] = useState('p1');
  const phases = useMemo(() => buildPhases(plan, L), [plan, L]);
  const minutes = Math.max(10, Number(plan.profile?.dailyMinutes) || 45);
  const skills = useMemo(() => [...(plan.analysis?.skills || [])].sort((a, b) => b.gap - a.gap), [plan]);
  const done = plan.marks?.path || {};

  // One-time move of checklist ticks saved by older versions in this browser.
  useEffect(() => {
    const key = `careerbridge_path_${user?.id || 'guest'}`;
    const old = storage.json(key, null);
    if (!old || !Object.keys(old).length) return;
    const items = Object.entries(old).filter(([id]) => /^p[1-3]-\d{1,2}$/.test(id)).map(([id, v]) => ({ id, done: Boolean(v) }));
    storage.remove(key);
    if (items.length) api('/plan/marks', { method: 'POST', body: { kind: 'path', items } }).then((d) => setPlan(d.state)).catch(() => {});
  }, [user?.id, setPlan]);

  const toggle = async (id) => {
    const nextDone = !done[id];
    setPlan({ ...plan, marks: { ...plan.marks, path: { ...done, [id]: nextDone } } });
    try { const d = await api('/plan/marks', { method: 'POST', body: { kind: 'path', id, done: nextDone } }); setPlan(d.state); } catch { /* keep optimistic */ }
  };
  const keyOf = (p, i) => `${p.id}-${i}`;
  const stat = (p) => { const n = p.checks.filter((_, i) => done[keyOf(p, i)]).length; return { n, total: p.checks.length, pct: Math.round((n / p.checks.length) * 100) }; };
  const all = phases.reduce((acc, p) => { const s = stat(p); return { n: acc.n + s.n, total: acc.total + s.total }; }, { n: 0, total: 0 });
  const overall = all.total ? Math.round((all.n / all.total) * 100) : 0;
  const current = phases.find((p) => p.id === selected) || phases[0];
  const weeks = phases[2].range[1];
  const rhythm = [
    [Math.round(minutes * 0.15), L('Ôn lại', 'Review'), L('Xem lại ghi chú và lỗi hôm qua.', 'Revisit yesterday’s notes and mistakes.')],
    [Math.round(minutes * 0.55), L('Thực hành', 'Practice'), L('Làm nhiệm vụ trong lộ trình.', 'Do a roadmap task.')],
    [Math.round(minutes * 0.2), L('Tạo sản phẩm', 'Build'), L('Thêm một phần nhỏ vào dự án.', 'Add one small piece to your project.')],
    [Math.max(1, minutes - Math.round(minutes * 0.9)), L('Ghi lại', 'Log'), L('2 dòng: đã học gì, vướng ở đâu.', '2 lines: what you learned, where you got stuck.')]
  ];

  return <Card className="stack-lg">
    <CardHead icon={Route} eyebrow={L('Lộ trình học chi tiết', 'Detailed learning path')} title={L(`${weeks} tuần · 3 giai đoạn`, `${weeks} weeks · 3 phases`)}
      sub={L('Mỗi giai đoạn có mục tiêu, việc cần làm và mốc kiểm tra. Tick được lưu theo tài khoản.', 'Each phase has a goal, to-dos and a checkpoint. Ticks are saved to your account.')}
      actions={<div style={{ minWidth: 150 }}><div className="small muted num" style={{ textAlign: 'right', marginBottom: 4 }}>{overall}% · {all.n}/{all.total}</div><Bar percent={overall} /></div>} />
    <div className="phases" role="tablist">
      {phases.map((p, i) => { const s = stat(p); return <button key={p.id} type="button" role="tab" aria-selected={p.id === selected} className={`phase ${p.id === selected ? 'on' : ''}`} onClick={() => setSelected(p.id)}>
        {p.id === selected && <motion.span layoutId="phase-on" className="phase-on" transition={spring} />}
        <small>{L('Giai đoạn', 'Phase')} {i + 1} · {L('Tuần', 'Week')} {p.range[0]}{p.range[1] > p.range[0] ? `–${p.range[1]}` : ''}</small>
        <b>{p.title}</b>
        <span className="phase-bar"><i style={{ width: `${s.pct}%` }} /></span>
        <small className="num">{s.n}/{s.total}</small>
      </button>; })}
    </div>
    <motion.div key={current.id} className="grid g-2" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
      <div className="box">
        <h3><Flag size={14} /> {L('Mục tiêu giai đoạn', 'Phase goal')}</h3>
        <p className="small">{current.goal}</p>
        <span className="tiny muted">{L('Kỹ năng tập trung', 'Focus skills')}</span>
        <div className="row wrap" style={{ gap: 6 }}>{current.focus.map((s) => <span key={s.skill} className="badge badge-soft">{t(s.skill)}</span>)}</div>
        <div className="callout"><Medal size={15} /><span className="small">{current.checkpoint}</span></div>
      </div>
      <div className="box">
        <h3><Hammer size={14} /> {L('Việc cần làm', 'To do')}</h3>
        <div className="checks">{current.checks.map((text, i) => { const k = keyOf(current, i); return <label key={k} className={`check ${done[k] ? 'on' : ''}`}><input type="checkbox" checked={Boolean(done[k])} onChange={() => toggle(k)} /><span>{text}</span></label>; })}</div>
      </div>
    </motion.div>
    <div className="stack-sm">
      <span className="label"><GraduationCap size={13} /> {L('Lộ trình từng kỹ năng (bấm để mở)', 'Path per skill (tap to open)')}</span>
      <div className="path-skills">{skills.map((row) => <SkillPath key={row.skill} row={row} minutes={minutes} />)}</div>
    </div>
    <div className="stack-sm">
      <span className="label">{L(`Nhịp học mỗi ngày (${minutes} phút)`, `Daily rhythm (${minutes} min)`)}</span>
      <div className="rhythm">{rhythm.map(([m, title, text]) => <div key={title}><strong className="num">{m}′</strong><b>{title}</b><span>{text}</span></div>)}</div>
    </div>
  </Card>;
}
