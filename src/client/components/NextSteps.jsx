import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Award, Check, Flag, Lock, Rocket, TrendingUp, Undo2, Users } from 'lucide-react';
import { api } from '../lib/api';
import { usePlan } from '../hooks';
import { useLanguage } from '../i18n';
import { Bar, EASE } from '../lib/motion';
import { levelColor } from './charts';
import { Modal, Notice } from './ui';

// "What to learn after this roadmap": a roadmap.sh-style track from the internship foundation
// to the advanced (Fresher → Junior) stage, with projects, certificates, communities and a ladder.
export default function NextSteps({ plan }) {
  const { L, pick, lang, t } = useLanguage();
  const { setPlan } = usePlan();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(null);
  const { next, progress, analysis, stage } = plan;
  const scoreOf = (name) => analysis.skills.find((s) => s.skill === name)?.current;

  const move = async (target, force = false) => {
    setBusy(true); setError('');
    try {
      const state = await api('/plan/stage', { method: 'POST', body: { stage: target, force } });
      setPlan(state);
      setConfirm(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err.data?.needsConfirm) setConfirm({ target, early: true });
      else setError(t(err.message));
    } finally { setBusy(false); }
  };
  const tiles = (items, current) => <div className="skill-tiles">{items.map((s) => {
    const sc = current ? scoreOf(s.skill) : null;
    return <div key={s.skill} className={`skill-tile ${sc >= 80 ? 'ok' : ''}`}>
      <b>{lang === 'vi' ? s.vi : s.skill}</b>
      {current ? <span className="row" style={{ gap: 8 }}><Bar percent={sc} color={levelColor(sc)} /><small className="num">{sc ?? '—'}</small></span> : <small>{pick(s.desc)}</small>}
    </div>;
  })}</div>;

  const nodes = [
    { id: 1, icon: Flag, state: stage > 1 ? 'done' : 'current', title: L('Giai đoạn 1 · Nền tảng để đi thực tập', 'Stage 1 · Internship foundation'),
      body: <>
        {stage > 1 ? <p className="small muted">{L('Đã hoàn thành. Bạn có thể quay lại bất cứ lúc nào; tiến độ cũ được giữ nguyên.', 'Completed. You can return any time; your progress is kept.')}</p> : tiles(next.core, true)}
        {stage === 1 && <div className="row wrap" style={{ gap: 10 }}><span className="small muted">{L('Tiến độ lộ trình', 'Roadmap progress')}: <b className="num">{progress.percent}%</b> / {next.unlockPercent}%</span><div style={{ flex: '1 1 160px' }}><Bar percent={(progress.percent / next.unlockPercent) * 100} /></div></div>}
      </> },
    { id: 2, icon: Rocket, state: stage === 2 ? 'current' : next.unlocked ? 'open' : 'locked', title: L('Giai đoạn 2 · Nâng cao (Fresher → Junior)', 'Stage 2 · Advanced (Fresher → Junior)'),
      body: <>
        {tiles(next.advanced, stage === 2)}
        {stage === 1 && <div className="row wrap">
          <button type="button" className="btn btn-primary" disabled={busy} onClick={() => setConfirm({ target: 2, early: !next.unlocked })}><Rocket size={15} /> {L('Bắt đầu giai đoạn nâng cao', 'Start the advanced stage')}</button>
          <span className="small muted">{pick(next.unlockRule)}</span>
        </div>}
        {stage === 2 && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setConfirm({ target: 1 })}><Undo2 size={13} /> {L('Quay lại giai đoạn 1', 'Back to stage 1')}</button>}
      </> },
    { id: 3, icon: Award, state: 'open', title: L('Dự án để chứng minh năng lực', 'Projects that prove it'),
      body: <ul className="list-check">{next.projects.map((p, i) => <li key={i}><Check size={15} /> {pick(p)}</li>)}</ul> },
    { id: 4, icon: Users, state: 'open', title: L('Chứng chỉ, cộng đồng và nguồn học', 'Certificates, communities and resources'),
      body: <div className="stack-sm">
        <div className="row wrap" style={{ gap: 6 }}>{next.certificates.map((c, i) => <span key={i} className="badge badge-info"><Award size={11} /> {pick(c)}</span>)}</div>
        <div className="link-grid">{next.communities.map((c) => <a key={c.name} href={c.url} target="_blank" rel="noreferrer" className="link-card"><b>{c.name} <ArrowUpRight size={13} /></b><small>{pick(c.note)}</small></a>)}</div>
      </div> },
    { id: 5, icon: TrendingUp, state: 'open', title: L('Nấc thang nghề nghiệp', 'Career ladder'),
      body: <div className="ladder">{next.ladder.map((r, i) => <div key={r.id} className={`rung ${i === 0 ? 'now' : ''}`}><span className="rung-no">{i + 1}</span><b>{pick(r.title)}</b><small className="muted">{pick(r.months)}</small><small>{pick(r.focus)}</small></div>)}</div> }
  ];

  return <div className="track">
    <Notice>{error}</Notice>
    {nodes.map((n, i) => <motion.div key={n.id} className={`track-node ${n.state}`} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.06, ease: EASE }}>
      <span className="track-dot">{n.state === 'locked' ? <Lock size={14} /> : n.state === 'done' ? <Check size={15} strokeWidth={3} /> : <n.icon size={15} />}</span>
      <div className="track-card">
        <div className="row between wrap"><h3>{n.title}</h3>
          {n.state === 'current' && <span className="badge badge-wine">{L('Bạn đang ở đây', 'You are here')}</span>}
          {n.state === 'locked' && <span className="badge">{L('Chưa mở', 'Locked')}</span>}
          {n.state === 'done' && <span className="badge badge-ok">{L('Đã xong', 'Done')}</span>}
        </div>
        {n.body}
      </div>
    </motion.div>)}
    <Modal open={Boolean(confirm)} onClose={() => setConfirm(null)} title={confirm?.target === 2 ? L('Chuyển sang giai đoạn nâng cao?', 'Move to the advanced stage?') : L('Quay lại giai đoạn 1?', 'Return to stage 1?')}
      footer={<><button type="button" className="btn btn-ghost" onClick={() => setConfirm(null)}>{L('Hủy', 'Cancel')}</button><button type="button" className="btn btn-primary" disabled={busy} onClick={() => move(confirm.target, true)}>{L('Xác nhận', 'Confirm')}</button></>}>
      {confirm?.target === 2
        ? <p className="small">{confirm.early ? L(`Bạn mới hoàn thành ${progress.percent}% lộ trình (khuyến nghị ${next.unlockPercent}%). `, `You have finished ${progress.percent}% (we recommend ${next.unlockPercent}%). `) : ''}{L('Một lộ trình mới cho 7 kỹ năng nâng cao sẽ được tạo. Lộ trình hiện tại được lưu lại, bạn có thể quay về bất cứ lúc nào.', 'A new roadmap for the advanced skills will be created. Your current roadmap is saved and you can come back any time.')}</p>
        : <p className="small">{L('Lộ trình giai đoạn 1 và tiến độ cũ sẽ được khôi phục. Lộ trình giai đoạn 2 vẫn được lưu.', 'Your stage 1 roadmap and its progress are restored. Stage 2 stays saved.')}</p>}
    </Modal>
  </div>;
}
