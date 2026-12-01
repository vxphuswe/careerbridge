import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { AnimatePresence, motion } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Layers3, Rocket, Route } from 'lucide-react';
import { usePlan } from '../hooks';
import { Card, CardHead, Empty, ErrorState, Page, PageHead, PageLoader, Segmented } from '../components/ui';
import { TaskCard, TimerModal } from '../components/tasks';
import LearningPath from '../components/LearningPath';
import NextSteps from '../components/NextSteps';
import { Bar, EASE } from '../lib/motion';
import { formatMinutes } from '../lib/format';
import { lessonLink, localKey } from '../lib/skillModel';
import { useLanguage } from '../i18n';

function DailyPractice({ plan, onOpen }) {
  const { L, lang } = useLanguage();
  const { tasks, progress } = plan;
  const nextTask = tasks.find((t) => t.status !== 'completed');
  const weeks = Math.max(1, ...tasks.map((t) => t.weekNumber));
  const [view, setView] = useState('week');
  const [week, setWeek] = useState(nextTask?.weekNumber || 1);
  const [hideDone, setHideDone] = useState(false);
  const today = localKey();
  let shown = view === 'today' ? plan.todayTasks : view === 'all' ? tasks : tasks.filter((t) => t.weekNumber === week);
  if (hideDone) shown = shown.filter((t) => t.status !== 'completed');
  const byDay = useMemo(() => {
    const map = new Map();
    for (const t of shown) { if (!map.has(t.dueDate)) map.set(t.dueDate, []); map.get(t.dueDate).push(t); }
    return [...map.entries()];
  }, [shown]);
  const weekTasks = tasks.filter((t) => t.weekNumber === week);
  const weekDone = weekTasks.filter((t) => t.status === 'completed').length;
  const dayLabel = (key) => new Date(`${key}T12:00:00`).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB', { weekday: 'short', day: '2-digit', month: '2-digit' });
  return <Card>
    <CardHead icon={CalendarDays} eyebrow={L('Luyện tập mỗi ngày', 'Daily practice')} title={L('Đều đặn hơn dồn dập', 'Steady beats scattered')}
      sub={L(`Mỗi nhiệm vụ ~${formatMinutes(tasks[0]?.durationMins || 30, lang)}; cứ 7 ngày có 1 nhiệm vụ kỹ năng mềm.`, `Each task ~${formatMinutes(tasks[0]?.durationMins || 30, lang)}; every 7th day practises a soft skill.`)}
      actions={<div style={{ minWidth: 150 }}><div className="small muted num" style={{ textAlign: 'right', marginBottom: 4 }}>{progress.percent}% · {progress.completed}/{progress.total}</div><Bar percent={progress.percent} /></div>} />
    <div className="toolbar">
      <Segmented value={view} onChange={setView} size="sm" options={[{ value: 'today', label: L('Hôm nay', 'Today') }, { value: 'week', label: L('Theo tuần', 'Week') }, { value: 'all', label: L('Tất cả', 'All') }]} />
      <div className="row wrap">
        {view === 'week' && <div className="week-nav">
          <button type="button" className="btn btn-ghost btn-icon btn-sm" disabled={week <= 1} onClick={() => setWeek((w) => w - 1)} aria-label={L('Tuần trước', 'Previous week')}><ChevronLeft size={16} /></button>
          <b className="small num">{L('Tuần', 'Week')} {week}/{weeks} <span className="muted">· {weekDone}/{weekTasks.length}</span></b>
          <button type="button" className="btn btn-ghost btn-icon btn-sm" disabled={week >= weeks} onClick={() => setWeek((w) => w + 1)} aria-label={L('Tuần sau', 'Next week')}><ChevronRight size={16} /></button>
        </div>}
        <label className="toggle small muted"><input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /><span /> {L('Ẩn việc đã xong', 'Hide done')}</label>
      </div>
    </div>
    <AnimatePresence mode="wait">
      <motion.div key={`${view}-${week}-${hideDone}`} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.22, ease: EASE }}>
        {byDay.length ? <div className="days">{byDay.map(([key, list]) => <div key={key} className={`day ${key === today ? 'today' : ''}`}>
          <div className="day-label"><b>{dayLabel(key)}</b>{key === today && <span className="badge badge-wine">{L('Hôm nay', 'Today')}</span>}</div>
          <div className="task-list">{list.map((task) => <TaskCard key={task.id} task={task} onClick={() => onOpen(task)} showDay />)}</div>
        </div>)}</div> : <Empty title={L('Không có nhiệm vụ nào', 'Nothing here')}>{hideDone ? L('Mọi việc ở đây đã xong.', 'Everything here is done.') : L('Hãy chọn tuần khác.', 'Pick another week.')}</Empty>}
      </motion.div>
    </AnimatePresence>
  </Card>;
}

export default function PlanPage() {
  const { plan, loading, error, refresh } = usePlan();
  const { L, t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();
  const tab = ['path', 'next'].includes(params.get('tab')) ? params.get('tab') : 'daily';
  if (loading) return <PageLoader />;
  if (error || !plan) return <ErrorState message={error} onRetry={() => refresh().catch(() => {})} />;
  return <Page>
    <PageHead icon={Route} eyebrow={L('Lộ trình', 'Roadmap')} title={plan.stage === 2 ? L('Giai đoạn nâng cao', 'Advanced stage') : L('Lộ trình đến kỳ thực tập', 'Your road to an internship')}
      lead={L(`${plan.tasks.length} ngày cho vị trí ${t(plan.profile.targetRole || plan.profile.major)}${plan.schedule?.applyDate ? `, đến trước ngày nộp hồ sơ ${plan.schedule.applyDate.split('-').reverse().join('/')}` : ''}. Bấm một nhiệm vụ để vào thẳng bài học.`, `${plan.tasks.length} days for ${plan.profile.targetRole || plan.profile.major}${plan.schedule?.applyDate ? `, up to your application date ${plan.schedule.applyDate}` : ''}. Tap a task to open its lesson.`)}
      actions={<Segmented value={tab} onChange={(v) => setParams(v === 'daily' ? {} : { tab: v })} options={[{ value: 'daily', label: L('Hằng ngày', 'Daily'), icon: CalendarDays }, { value: 'path', label: L('Lộ trình học', 'Learning path'), icon: Layers3 }, { value: 'next', label: L('Sau lộ trình', 'After the roadmap'), icon: Rocket }]} />} />
    <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
      {tab === 'daily' && <DailyPractice plan={plan} onOpen={(task) => (task.lessonId ? navigate(lessonLink(task)) : setSelected(task))} />}
      {tab === 'path' && <LearningPath plan={plan} />}
      {tab === 'next' && <NextSteps plan={plan} />}
    </motion.div>
    <TimerModal task={selected} onClose={() => setSelected(null)} />
  </Page>;
}
