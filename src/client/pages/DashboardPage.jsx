import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Bot, CalendarClock, CalendarDays, Check, CheckCircle2, Crosshair, Gauge as GaugeIcon, MessageSquareHeart, Radar, Rocket, Route, Target, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { usePlan } from '../hooks';
import { api } from '../lib/api';
import { Card, CardHead, Empty, ErrorState, Page, PageLoader, Stagger, StaggerItem } from '../components/ui';
import { TaskCard } from '../components/tasks';
import StreakCard from '../components/Streak';
import { Gauge } from '../components/charts';
import { Bar, CountUp, EASE } from '../lib/motion';
import { firstName, formatDate, formatMinutes } from '../lib/format';
import { useLanguage } from '../i18n';
import { lessonLink } from '../lib/skillModel';
import { useSeason } from '../lib/season';
import HeroDecor from '../components/HeroDecor';


function Feedback({ plan, refresh }) {
  const { L } = useLanguage();
  const [busy, setBusy] = useState(false);
  const fb = plan.feedback || {};
  const choices = [['yes', L('Có', 'Yes')], ['partly', L('Một phần', 'Partly')], ['no', L('Chưa', 'Not yet')]];
  const send = async (key, value) => { setBusy(true); try { await api('/plan/feedback', { method: 'POST', body: { [key]: value } }); await refresh(); } catch { /* stays unselected */ } finally { setBusy(false); } };
  const Q = ({ k, q }) => <div className="stack-sm"><span className="small">{q}</span><div className="choice-row">{choices.map(([v, label]) => <button key={v} type="button" disabled={busy} className={`chip ${fb[k] === v ? 'on' : ''}`} onClick={() => send(k, v)}>{fb[k] === v && <Check size={12} />}{label}</button>)}</div></div>;
  return <Card>
    <CardHead icon={MessageSquareHeart} tone="navy" eyebrow={L('Góp ý', 'Feedback')} title={L('Gợi ý có hữu ích không?', 'Are the suggestions useful?')} sub={L('Giúp nhóm cải thiện sản phẩm, không ảnh hưởng điểm của bạn.', 'Helps us improve; it does not affect your score.')} />
    <div className="grid g-2"><Q k="fit" q={L('Nhiệm vụ có vừa sức?', 'Do the tasks fit you?')} /><Q k="understanding" q={L('Bạn hiểu kết quả phân tích?', 'Do you understand your results?')} /></div>
  </Card>;
}

export default function DashboardPage() {
  const { plan, loading, error, refresh } = usePlan();
  const { L, t, pick, lang } = useLanguage();
  const navigate = useNavigate();
  const { season } = useSeason();
  if (loading) return <PageLoader />;
  if (error || !plan) return <ErrorState message={error} onRetry={() => refresh().catch(() => {})} />;
  const { progress, todayTasks, profile, overview, analysis, stage, streak, schedule } = plan;
  const hour = new Date().getHours();
  const greeting = hour < 11 ? L('Chào buổi sáng', 'Good morning') : hour < 14 ? L('Chào buổi trưa', 'Good afternoon') : hour < 18 ? L('Chào buổi chiều', 'Good afternoon') : L('Chào buổi tối', 'Good evening');
  const name = firstName(profile.fullName, lang);
  const todayIds = new Set(todayTasks.map((x) => x.id));
  const upcoming = plan.tasks.filter((x) => x.status !== 'completed' && !todayIds.has(x.id)).slice(0, 4);
  const remaining = todayTasks.reduce((sum, task) => sum + (task.status === 'completed' ? 0 : task.durationMins), 0);
  const allDone = todayTasks.length > 0 && todayTasks.every((x) => x.status === 'completed');
  const nextTask = todayTasks.find((x) => x.status !== 'completed') || upcoming[0];
  const daysLeft = schedule?.applyDate ? Math.max(0, Math.round((new Date(`${schedule.applyDate}T00:00:00`) - new Date(`${plan.today}T00:00:00`)) / 86400000)) : null;
  const ask = (q) => navigate(`/coach?ask=${encodeURIComponent(q)}`);
  const kpis = [
    { icon: Route, label: L('Lộ trình', 'Roadmap'), value: progress.percent, suffix: '%', hint: `${progress.completed}/${progress.total} ${L('nhiệm vụ', 'tasks')}`, bar: progress.percent, to: '/plan' },
    { icon: Crosshair, label: L('Kỹ năng TB', 'Avg. skill'), value: analysis.averageCurrent, suffix: '/100', hint: analysis.testedCount ? L(`${analysis.testedCount} kỹ năng đã test`, `${analysis.testedCount} skills tested`) : L('Chưa làm bài test', 'Not tested yet'), bar: analysis.averageCurrent, to: analysis.testedCount ? '/skills' : '/assessment?kind=tech' },
    { icon: BookOpen, label: L('Bài học', 'Lessons'), value: overview.lessonsDone, suffix: `/${overview.lessonsTotal}`, hint: L('Lý thuyết, bài tập, ôn tập 20 câu', 'Theory, exercises, 20-question reviews'), bar: (overview.lessonsDone / Math.max(1, overview.lessonsTotal)) * 100, to: '/learn' },
    { icon: CalendarClock, label: L('Đến hạn nộp hồ sơ', 'Until you apply'), value: daysLeft ?? 0, suffix: L(' ngày', ' days'), hint: schedule?.applyDate ? formatDate(schedule.applyDate, lang, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '—', bar: schedule?.days ? 100 - ((daysLeft || 0) / schedule.days) * 100 : 0, to: '/profile?tab=schedule' }
  ];
  const prompts = [
    [Radar, L('Radar năng lực của tôi', 'My capability radar')], [Target, L('Kế hoạch tăng điểm tổng', 'Plan to raise my score')],
    [Bot, L('Gợi ý cho tuần này', 'Advice for this week')], [Rocket, L('Sau lộ trình học gì tiếp?', 'What next after the roadmap?')],
    [TrendingUp, L('Tiến bộ của mình', 'My progress')], [GaugeIcon, L('Đánh giá tổng quát của tôi', 'My overall readiness')]
  ];

  return <Page>
    <motion.section className="hero" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>
      <HeroDecor />
      <div className="hero-text">
        <span className="hero-date"><CalendarDays size={13} /> {new Date().toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}{season && <b className="hero-season">{season.emoji} {L(...season.greeting)}</b>}</span>
        <h1>{greeting}{name ? `, ${name}` : ''}!</h1>
        <p>{allDone ? L('Bạn đã xong việc hôm nay. Làm thêm một bài ôn tập hoặc nghỉ ngơi nhé.', 'You are done for today. Take a review quiz or rest.')
          : L(`Hôm nay còn ${formatMinutes(remaining, lang)} luyện tập${daysLeft !== null ? `, còn ${daysLeft} ngày đến hạn nộp hồ sơ` : ''}. Mỗi ngày một chút là đủ.`, `${formatMinutes(remaining, lang)} of practice left today${daysLeft !== null ? `, ${daysLeft} days until you apply` : ''}. A little each day is enough.`)}</p>
        <div className="row wrap">
          {nextTask && <button type="button" className="btn btn-light" onClick={() => navigate(lessonLink(nextTask))}>{L('Vào học ngay', 'Start learning')} <ArrowRight size={15} /></button>}
          <Link to="/coach" className="btn btn-ghost-light"><Bot size={15} /> {L('Hỏi AI Coach', 'Ask AI Coach')}</Link>
        </div>
        <span className="hero-stage">{stage === 2 ? L('Giai đoạn 2 · Nâng cao', 'Stage 2 · Advanced') : L('Giai đoạn 1 · Nền tảng thực tập', 'Stage 1 · Internship foundation')} · {t(profile.targetRole || profile.major)}</span>
      </div>
      <Link to="/report" className="hero-gauge" aria-label={L('Xem đánh giá', 'Open report')}>
        <Gauge value={overview.readiness} label={pick(overview.level.label)} />
        <small>{L('Mức sẵn sàng thực tập', 'Internship readiness')}</small>
      </Link>
    </motion.section>

    <Stagger className="kpis">
      {kpis.map((k) => <StaggerItem key={k.label}><Link to={k.to} className="kpi link">
        <span className="kpi-top"><k.icon size={15} /> {k.label}</span>
        <b><CountUp value={k.value} /><small>{k.suffix}</small></b>
        <Bar percent={k.bar} />
        <small className="muted">{k.hint}</small>
      </Link></StaggerItem>)}
    </Stagger>

    <div className="grid g-main">
      <Card>
        <CardHead icon={Target} eyebrow={L('Hôm nay', 'Today')} title={allDone ? L('Đã xong hết!', 'All done!') : L('Việc cần làm', 'Your tasks')} sub={L('Bấm "Bắt đầu" để vào thẳng bài học của nhiệm vụ.', 'Press "Start" to jump straight into the lesson.')}
          actions={<Link to="/plan" className="btn btn-ghost btn-sm">{L('Cả lộ trình', 'Full roadmap')} <ArrowRight size={14} /></Link>} />
        {todayTasks.length ? <div className="task-list">{todayTasks.map((task) => <TaskCard key={task.id} task={task} onClick={() => navigate(lessonLink(task))} />)}</div>
          : <Empty icon={CheckCircle2} title={L('Bạn đã hoàn thành lộ trình!', 'Roadmap complete!')}>{L('Hỏi AI "học gì tiếp" để đi tiếp.', 'Ask the AI "what next" to keep growing.')}</Empty>}
        {upcoming.length > 0 && <div className="upcoming">
          <span className="label">{L('Sắp tới', 'Coming up')}</span>
          {upcoming.map((task) => <button key={task.id} type="button" className="upcoming-row" onClick={() => navigate(lessonLink(task))}>
            <span>{t(task.title)} <span className="muted">· {t(task.skill)}</span></span><span className="muted num">{L('Ngày', 'Day')} {task.dayNumber}</span>
          </button>)}
        </div>}
      </Card>
      <Card className="streak-card">
        <CardHead icon={CalendarDays} tone="wine" eyebrow={L('Chuỗi lửa', 'Streak')} title={L('Học đều mỗi ngày', 'Study every day')} sub={L('Nhiệm vụ, bài học, bài ôn tập, bài test hay hỏi AI đều tính.', 'Tasks, lessons, reviews, tests or AI questions all count.')} />
        <StreakCard streak={streak} />
      </Card>
    </div>

    <Card className="ask-card">
      <CardHead icon={Bot} tone="wine" eyebrow="AI Coach" title={L('Muốn xem đánh giá, gợi ý tuần này hay học gì tiếp?', 'Want your report, this week’s advice or what is next?')} sub={L('Hỏi AI — biểu đồ của bạn hiện ngay trong khung chat. Thử một câu:', 'Ask the AI — your charts appear right in the chat. Try one:')} actions={<Link to="/coach" className="btn btn-secondary btn-sm">{L('Mở AI Coach', 'Open AI Coach')} <ArrowRight size={14} /></Link>} />
      <div className="prompt-grid">{prompts.map(([Icon, text]) => <button key={text} type="button" className="prompt-card" onClick={() => ask(text)}><Icon size={15} /><span>{text}</span><ArrowRight size={13} className="prompt-go" /></button>)}</div>
    </Card>
    <Feedback plan={plan} refresh={refresh} />
  </Page>;
}
