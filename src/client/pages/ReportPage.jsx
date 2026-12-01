import { Link } from 'react-router-dom';
import { ArrowRight, BarChart3, Bot, Gauge as GaugeIcon, HeartHandshake, Info, Printer, Radar, Target, TrendingUp } from 'lucide-react';
import { usePlan } from '../hooks';
import { useAuth } from '../auth';
import { Card, CardHead, ErrorState, Page, PageHead, PageLoader } from '../components/ui';
import { DimBars, Gauge, ProgressChart, levelColor } from '../components/charts';
import { useLanguage } from '../i18n';

// "Đánh giá": the score, the six criteria against the target, and progress over time.
// Everything else (radars, summary, action plan, soft-skill reliability) is one question away in AI Coach.
export default function ReportPage() {
  const { plan, loading, error, refresh } = usePlan();
  const { user } = useAuth();
  const { L, pick, lang } = useLanguage();
  if (loading) return <PageLoader />;
  if (error || !plan) return <ErrorState message={error} onRetry={() => refresh().catch(() => {})} />;
  const { overview, analysis, assessment, profile } = plan;
  const history = assessment.history || [];
  const levels = [[0, 39, L('Mới khởi động', 'Getting started'), 'starting'], [40, 59, L('Đang phát triển', 'Developing'), 'developing'], [60, 79, L('Gần sẵn sàng', 'Almost ready'), 'almost'], [80, 100, L('Sẵn sàng ứng tuyển', 'Ready to apply'), 'ready']];
  const date = new Date().toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB');
  const first = history[0]?.average;
  const diff = first === undefined ? null : analysis.averageCurrent - first;
  const onTarget = overview.dims.filter((d) => d.score >= 80).length;
  const asks = [
    [Radar, L('Radar năng lực của tôi', 'My capability radar')], [Target, L('Kế hoạch tăng điểm tổng', 'Plan to raise my score')],
    [BarChart3, L('Điểm mạnh và điểm yếu của tôi', 'My strengths and weaknesses')], [HeartHandshake, L('Độ tin cậy kỹ năng mềm', 'How reliable are my soft-skill scores')],
    [TrendingUp, L('Radar chuyên môn so với lần đầu', 'Technical radar vs my first test')]
  ];
  return <Page>
    <div className="print-only print-head"><b>CareerBridge — {L('Báo cáo đánh giá', 'Readiness report')}</b><span>{profile.fullName} · {user?.email} · {profile.targetRole || profile.major} · {date}</span></div>
    <PageHead icon={GaugeIcon} eyebrow={L('Đánh giá', 'Report')} title={L('Bạn đã sẵn sàng tới đâu?', 'How ready are you?')}
      lead={L('Một điểm tổng từ 6 tiêu chí mà nhà tuyển dụng thực tập quan tâm, so với mục tiêu 80, và đường tiến bộ của bạn.', 'One score from the six things internship recruiters look at, against the 80 target, plus your progress line.')}
      actions={<button type="button" className="btn btn-secondary" onClick={() => window.print()}><Printer size={15} /> {L('In / lưu PDF', 'Print / save PDF')}</button>} />

    <div className="grid g-side">
      <Card>
        <CardHead icon={GaugeIcon} eyebrow={L('Điểm tổng', 'Overall')} title={L('Mức sẵn sàng thực tập', 'Internship readiness')} />
        <Gauge value={overview.readiness} />
        <div className="center-row"><span className={`level-chip level-${overview.level.id}`}>{pick(overview.level.label)}</span></div>
        <div className="levels">{levels.map(([min, max, label, id]) => <div key={id} className={`level-row ${overview.level.id === id ? 'on' : ''}`}><span className="row"><i className="dot" style={{ background: levelColor(min + 1) }} />{label}</span><span className="num muted">{min}–{max}</span></div>)}</div>
      </Card>
      <Card>
        <CardHead icon={Target} tone="navy" eyebrow={L('6 tiêu chí', '6 criteria')} title={L('Điểm từng tiêu chí và mục tiêu', 'Each criterion vs the target')} sub={L(`Vạch dọc là mục tiêu 80 · ${onTarget}/${overview.dims.length} tiêu chí đã đạt.`, `The tick marks the 80 target · ${onTarget}/${overview.dims.length} on target.`)} />
        <DimBars dims={overview.dims} highlight={overview.weakest} />
        {overview.missing.length > 0 && <div className="callout warn" style={{ marginTop: 14 }}><Info size={15} /><span className="small">{L('Chưa có dữ liệu', 'No data yet')}: {overview.dims.filter((d) => overview.missing.includes(d.id)).map((d) => pick(d.label)).join(', ')}. {L('Bổ sung để điểm tổng chính xác hơn.', 'Add it for a more accurate total.')}</span></div>}
      </Card>
    </div>

    <Card className="progress-card">
      <CardHead icon={TrendingUp} tone="wine" eyebrow={L('Tiến bộ', 'Progress')} title={L('Mức kỹ năng trung bình theo thời gian', 'Average skill level over time')}
        sub={first !== undefined ? L(`Từ ${first} lên ${analysis.averageCurrent} (${diff >= 0 ? '+' : ''}${diff} điểm) qua ${history.length} lần đánh giá.`, `From ${first} to ${analysis.averageCurrent} (${diff >= 0 ? '+' : ''}${diff} points) over ${history.length} assessments.`) : L('Làm bài test kỹ năng để có mốc ban đầu.', 'Take the skill test to set your baseline.')}
        actions={<Link to="/assessment?kind=tech" className="btn btn-ghost btn-sm">{L('Làm lại bài test', 'Retake the test')} <ArrowRight size={14} /></Link>} />
      <ProgressChart history={history} current={analysis.averageCurrent} />
    </Card>

    <Card className="ask-card no-print">
      <CardHead icon={Bot} tone="wine" eyebrow="AI Coach" title={L('Xem thêm cùng AI', 'Dig deeper with the AI')} sub={L('Radar, điểm mạnh – yếu, kế hoạch hành động và độ tin cậy kỹ năng mềm giờ nằm trong AI Coach — hỏi là biểu đồ hiện ra.', 'Radars, strengths and weaknesses, the action plan and soft-skill reliability now live in AI Coach — ask and the chart appears.')} />
      <div className="prompt-grid">{asks.map(([Icon, text]) => <Link key={text} to={`/coach?ask=${encodeURIComponent(text)}`} className="prompt-card"><Icon size={15} /><span>{text}</span><ArrowRight size={13} className="prompt-go" /></Link>)}</div>
    </Card>
    <p className="tiny muted center">{L('Điểm kết hợp bài test, xác nhận của người khác và minh chứng thực hành — là công cụ định hướng, không phải dự đoán tuyển dụng.', 'Scores combine tests, confirmation by others and practice evidence. They are a guide, not a hiring prediction.')}</p>
  </Page>;
}
