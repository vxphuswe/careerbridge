import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bot, Crosshair, Flame, Gauge, HeartHandshake, Route, Sparkles } from 'lucide-react';
import { usePlan } from '../hooks';
import { Card, ErrorState, Page, PageHead, PageLoader } from '../components/ui';
import ChatPanel, { usePromptGroups } from '../components/Chat';
import { useLanguage } from '../i18n';

export default function ChatPage() {
  const { plan, loading, error, refresh } = usePlan();
  const { L, t, pick } = useLanguage();
  const groups = usePromptGroups();
  const [params, setParams] = useSearchParams();
  const [ask, setAsk] = useState(null);
  // Other pages open the coach with a question: /coach?ask=… (or ?ask=mock for a mock interview).
  useEffect(() => {
    const q = params.get('ask');
    if (!q || !plan) return;
    setAsk({ text: q === 'mock' ? L('Phỏng vấn thử', 'Mock interview') : q, n: Date.now() });
    setParams({}, { replace: true });
  }, [params, plan]); // eslint-disable-line react-hooks/exhaustive-deps
  if (loading) return <PageLoader />;
  if (error || !plan) return <ErrorState message={error} onRetry={() => refresh().catch(() => {})} />;
  const top = [...plan.analysis.skills].filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
  const knows = [
    [Gauge, L('Mức sẵn sàng', 'Readiness'), `${plan.overview.readiness}/100 · ${pick(plan.overview.level.label)}`],
    [Crosshair, L('Kỹ năng ưu tiên', 'Priority skills'), top.map((s) => t(s.skill)).join(', ') || L('Đã đạt mục tiêu', 'All on target')],
    [HeartHandshake, L('Kỹ năng mềm', 'Soft skills'), L(`${plan.soft.assessedCount}/${plan.soft.total} đã đánh giá, ${plan.soft.verifiedCount} có xác nhận`, `${plan.soft.assessedCount}/${plan.soft.total} assessed, ${plan.soft.verifiedCount} confirmed`)],
    [Route, L('Tiến độ', 'Progress'), `${plan.progress.completed}/${plan.progress.total} ${L('nhiệm vụ', 'tasks')} · ${L('giai đoạn', 'stage')} ${plan.stage}`],
    [Flame, L('Chuỗi lửa', 'Streak'), L(`${plan.streak?.current || 0} ngày (kỷ lục ${plan.streak?.best || 0})`, `${plan.streak?.current || 0} days (best ${plan.streak?.best || 0})`)]
  ];
  return <Page className="chat-page">
    <PageHead icon={Bot} eyebrow="AI Coach" title={L('Hỏi gì cũng được', 'Ask anything')} lead={L('Mentor AI biết kỹ năng, tiến độ và mục tiêu của bạn: giải thích kiến thức, sửa lỗi code, lên kế hoạch, sửa CV, phỏng vấn thử — và vẽ biểu đồ kết quả của bạn ngay trong chat.', 'An AI mentor that knows your skills, progress and goal: explains concepts, debugs code, plans your week, fixes your CV, runs mock interviews — and draws your results right in the chat.')} />
    <div className="chat-layout">
      <Card className="chat-card"><ChatPanel variant="full" ask={ask} /></Card>
      <aside className="stack chat-side">
        <Card>
          <h3 className="row"><Sparkles size={15} className="accent" /> {L('AI đang biết về bạn', 'What the AI knows')}</h3>
          <div className="knows">{knows.map(([Icon, label, value]) => <div key={label}><Icon size={14} /><span><small className="muted">{label}</small><b className="small">{value}</b></span></div>)}</div>
          <p className="tiny muted">{L('Chỉ gửi dữ liệu học tập tổng hợp, không gửi tên hay email.', 'Only aggregated study data is sent — never your name or email.')}</p>
        </Card>
        <Card>
          <h3>{L('Ví dụ câu hỏi', 'Example questions')}</h3>
          <p className="tiny muted">{L('Bấm để hỏi ngay. Câu có biểu tượng biểu đồ sẽ hiện biểu đồ của bạn.', 'Tap to ask. Chart questions show your own charts.')}</p>
          <div className="side-prompts">{groups[0].items.slice(0, 6).map(([Icon, text]) => <button key={text} type="button" className="side-prompt" onClick={() => setAsk({ text, n: Date.now() })}><Icon size={14} /> {text}</button>)}</div>
        </Card>
      </aside>
    </div>
  </Page>;
}
