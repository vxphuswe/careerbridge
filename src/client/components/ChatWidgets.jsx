import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, CheckCircle2, CircleAlert, Clock3, Lock, Rocket, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth';
import { usePlan } from '../hooks';
import { useLanguage } from '../i18n';
import { Bar } from '../lib/motion';
import { formatDate, formatMinutes } from '../lib/format';
import { DimBars, Gauge, ProgressChart, RadarChart, levelColor } from './charts';
import { ConfidenceBadge } from './SoftSkills';
import StreakCard from './Streak';
import { Skeleton } from './ui';

// Live charts the AI can drop into a reply with a line like [[widget:radar]].
// They always show the student's current data from the shared plan state.
export const WIDGET_NAMES = ['readiness', 'radar', 'tech-radar', 'progress', 'summary', 'action-plan', 'soft', 'coach', 'next', 'streak', 'skills', 'today', 'schedule'];

const ACTIONS = {
  technical: [['Làm bài test kỹ năng và hoàn thành nhiệm vụ mỗi ngày.', 'Take the skill test and complete daily tasks.'], '/assessment?kind=tech'],
  soft: [['Làm bài test tình huống và nhờ 2 người xác nhận.', 'Take the scenario test and get 2 confirmations.'], '/skills?tab=soft'],
  english: [['Học "Tiếng Anh cho công việc" và đọc tài liệu tiếng Anh mỗi ngày.', 'Do "English for work" and read English docs daily.'], '/learn?topic=english'],
  practice: [['Làm nhiệm vụ đều đặn, học xong chủ đề và làm bài ôn tập 20 câu.', 'Do tasks, finish a topic and its 20-question review.'], '/learn'],
  career: [['Viết lại CV theo công thức và luyện phỏng vấn thử với AI.', 'Rewrite your CV and run an AI mock interview.'], '/coach?ask=mock'],
  direction: [['Bổ sung vị trí, mục tiêu và một JD thật trong Hồ sơ.', 'Add a role, goal and a real JD in Profile.'], '/profile']
};

const coachCache = new Map();
function CoachWidget() {
  const { L, t, lang } = useLanguage();
  const { user } = useAuth();
  const { plan } = usePlan();
  const key = `${user?.id}-${lang}-${plan?.progress?.completed}-${plan?.analysis?.averageCurrent}`;
  const [data, setData] = useState(coachCache.get(key) || null);
  useEffect(() => {
    if (coachCache.has(key)) return undefined;
    let active = true;
    api('/ai/coach', { method: 'POST', body: { lang } }).then((d) => { coachCache.set(key, d); if (active) setData(d); }).catch(() => {});
    return () => { active = false; };
  }, [key, lang]);
  if (!data) return <div className="stack-sm"><Skeleton h={54} r={12} /><Skeleton h={54} r={12} /></div>;
  const coach = data.coach;
  return <div className="stack-sm">
    <ol className="priorities">{coach.priorities.map((p, i) => <li key={p.skill}><span className="prio-no">{i + 1}</span><div><b>{t(p.skill)}</b><span className="small muted">{p.why}</span><span className="small"><Sparkles size={12} className="accent" /> {p.firstStep}</span></div></li>)}</ol>
    {coach.weekPlan?.length > 0 && <ul className="week-plan">{coach.weekPlan.map((w) => <li key={w} className="small">{w}</li>)}</ul>}
    {coach.softTip && <p className="small muted">{coach.softTip}</p>}
  </div>;
}

function Frame({ title, link, linkLabel, children }) {
  return <div className="chat-widget">
    {(title || link) && <div className="chat-widget-head"><b>{title}</b>{link && <Link to={link} className="tiny">{linkLabel} <ArrowRight size={12} /></Link>}</div>}
    {children}
  </div>;
}

export default function ChatWidget({ name }) {
  const { plan } = usePlan();
  const { L, t, pick, lang } = useLanguage();
  if (!plan || !WIDGET_NAMES.includes(name)) return null;
  const { overview, analysis, soft, assessment, next, streak, progress, todayTasks, schedule } = plan;
  const dims = overview.dims;
  const history = assessment.history || [];
  const usable = dims.filter((d) => d.score !== null);

  switch (name) {
    case 'readiness': return <Frame title={L('Đánh giá tổng quát', 'Overall readiness')} link="/report" linkLabel={L('Trang Đánh giá', 'Report')}>
      <div className="widget-readiness"><Gauge value={overview.readiness} label={pick(overview.level.label)} size="sm" /><DimBars dims={dims} highlight={overview.weakest} compact /></div>
    </Frame>;
    case 'radar': return <Frame title={L('Radar năng lực · 6 tiêu chí', 'Capability radar · 6 criteria')}>
      <RadarChart labels={dims.map((d) => pick(d.label))} values={dims.map((d) => d.score ?? 0)} targets={dims.map(() => 80)} size="sm" />
    </Frame>;
    case 'tech-radar': { const base = history[0];
      return <Frame title={L('Radar chuyên môn', 'Technical radar')} link="/skills" linkLabel={L('Kỹ năng', 'Skills')}>
        <RadarChart axes={analysis.skills.map((s) => s.skill)} values={analysis.skills.map((s) => s.current)} targets={analysis.skills.map((s) => s.target)} baseline={base ? analysis.skills.map((s) => base.scores?.[s.skill]) : null} size="sm" />
      </Frame>; }
    case 'progress': return <Frame title={L('Tiến bộ theo thời gian', 'Progress over time')} link="/report" linkLabel={L('Xem lớn', 'Open')}><ProgressChart history={history} current={analysis.averageCurrent} height={220} /></Frame>;
    case 'summary': { const sorted = [...usable].sort((a, b) => b.score - a.score);
      const strong = analysis.skills.filter((s) => s.current >= 60).sort((a, b) => b.current - a.current).slice(0, 3);
      const weak = analysis.skills.filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
      return <Frame title={L('Điểm mạnh & điểm cần cải thiện', 'Strengths & areas to improve')}>
        <div className="grid g-2 tight">
          <div className="stack-sm"><span className="label ok-text"><CheckCircle2 size={13} /> {L('Mạnh nhất', 'Strongest')}</span>
            {sorted.slice(0, 2).map((d) => <div key={d.id} className="sum-row"><b>{pick(d.label)}</b><span className="num">{d.score}</span></div>)}
            {strong.map((s) => <div key={s.skill} className="sum-row small"><span>{t(s.skill)}</span><span className="num muted">{s.current}</span></div>)}</div>
          <div className="stack-sm"><span className="label wine-text"><CircleAlert size={13} /> {L('Cần cải thiện', 'Improve')}</span>
            {[...sorted].reverse().slice(0, 2).map((d) => <div key={d.id} className="sum-row"><b>{pick(d.label)}</b><span className="num">{d.score}</span></div>)}
            {weak.map((s) => <div key={s.skill} className="sum-row small"><span>{t(s.skill)}</span><span className="num muted">{s.current}</span></div>)}</div>
        </div>
      </Frame>; }
    case 'action-plan': return <Frame title={L('Kế hoạch tăng điểm tổng', 'Plan to raise your score')}>
      <ol className="action-list">{[...usable].sort((a, b) => a.score - b.score).slice(0, 3).map((d) => <li key={d.id}><Link to={ACTIONS[d.id][1]}><b>{pick(d.label)} <span className="num muted">({d.score})</span></b><span className="small">{L(...ACTIONS[d.id][0])}</span></Link></li>)}</ol>
    </Frame>;
    case 'soft': return <Frame title={L('Kỹ năng mềm · độ tin cậy', 'Soft skills · reliability')} link="/skills?tab=soft" linkLabel={L('Cập nhật', 'Update')}>
      <div className="soft-table">{soft.items.map((s) => <div key={s.skill} className="soft-row">
        <span className="soft-row-name">{lang === 'vi' ? s.vi : s.skill}</span><span className="soft-row-bar"><Bar percent={s.score ?? 0} color={levelColor(s.score)} /></span><b className="num">{s.score ?? '—'}</b><ConfidenceBadge item={s} />
      </div>)}</div>
    </Frame>;
    case 'coach': return <Frame title={L('Gợi ý cho tuần này', 'Advice for this week')}><CoachWidget /></Frame>;
    case 'next': return <Frame title={plan.stage === 2 ? L('Giai đoạn nâng cao', 'Advanced stage') : L('Học gì tiếp theo?', 'What comes next?')} link="/plan?tab=next" linkLabel={L('Xem lộ trình', 'Open')}>
      <div className="skill-tiles">{next.advanced.slice(0, 7).map((s) => <div key={s.skill} className="skill-tile"><b>{lang === 'vi' ? s.vi : s.skill}</b><small>{pick(s.desc)}</small></div>)}</div>
      {plan.stage === 1 && <div className="stack-sm" style={{ marginTop: 10 }}><div className="row between"><span className="tiny muted">{next.unlocked ? <><Rocket size={12} /> {L('Đã mở', 'Unlocked')}</> : <><Lock size={12} /> {L(`Mở khi xong ${next.unlockPercent}% lộ trình`, `Opens at ${next.unlockPercent}%`)}</>}</span><span className="tiny num muted">{progress.percent}% / {next.unlockPercent}%</span></div><Bar percent={(progress.percent / next.unlockPercent) * 100} /></div>}
    </Frame>;
    case 'streak': return <Frame><StreakCard streak={streak} /></Frame>;
    case 'skills': return <Frame title={L('Tổng hợp các kỹ năng cần thiết', 'All the skills you need')} link="/skills" linkLabel={L('Chi tiết', 'Details')}>
      <div className="mini-skills">{analysis.skills.map((s) => <div key={s.skill} className="mini-skill">
        <span>{t(s.skill)} <i className={`src src-${s.source}`}>{s.source === 'test' ? L('test', 'test') : s.source === 'self' ? L('tự chấm', 'self') : L('ước tính', 'est.')}</i></span>
        <Bar percent={s.current} color={levelColor(s.current)} /><b className="num">{s.current}</b>
      </div>)}</div>
    </Frame>;
    case 'today': return <Frame title={L('Hôm nay', 'Today')} link="/dashboard" linkLabel={L('Tổng quan', 'Overview')}>
      <div className="stack-sm">{todayTasks.map((task) => <Link key={task.id} className={`mini-task ${task.status === 'completed' ? 'done' : ''}`} to={task.lessonId ? `/learn?topic=${task.topicId}&lesson=${task.lessonId}&task=${task.id}` : '/plan'}>
        <span>{t(task.title)}<small className="muted"> · {t(task.skill)}</small></span><span className="tiny muted"><Clock3 size={11} /> {formatMinutes(task.durationMins, lang)}</span>
      </Link>)}</div>
    </Frame>;
    case 'schedule': { const total = schedule.days || 1; const doneDays = Math.max(0, Math.round((new Date(`${plan.today}T00:00:00`) - new Date(`${schedule.start}T00:00:00`)) / 86400000));
      return <Frame title={L('Lịch đến ngày nộp hồ sơ', 'Countdown to applying')} link="/profile?tab=schedule" linkLabel={L('Đổi ngày', 'Change')}>
        <div className="row between"><span className="small"><CalendarClock size={13} /> {schedule.applyDate ? formatDate(schedule.applyDate, lang, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—'}</span><b className="num">{Math.max(0, total - doneDays)} {L('ngày còn lại', 'days left')}</b></div>
        <Bar percent={(doneDays / total) * 100} />
      </Frame>; }
    default: return null;
  }
}
