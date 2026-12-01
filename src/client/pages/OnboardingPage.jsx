import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../auth';
import { api } from '../lib/api';
import { invalidatePlanCache } from '../hooks';
import ProfileForm, { scheduleValid, toForm } from '../components/ProfileForm';
import { Notice } from '../components/ui';
import { Brand } from '../components/Layout';
import { LanguageSwitch, useLanguage } from '../i18n';

export function Stepper({ step }) {
  const { L } = useLanguage();
  const steps = [L('Hồ sơ', 'Profile'), L('Bài test kỹ năng', 'Skill test'), L('Bắt đầu học', 'Start learning')];
  return <ol className="stepper">{steps.map((label, i) => <li key={label} className={i + 1 < step ? 'done' : i + 1 === step ? 'on' : ''}><span>{i + 1 < step ? <Check size={13} strokeWidth={3} /> : i + 1}</span>{label}</li>)}</ol>;
}

export default function OnboardingPage() {
  const { user, setUser } = useAuth();
  const { L, t } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => toForm(user?.profile, user?.name));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (!scheduleValid(form)) { setError(L('Hãy chọn ngày nộp hồ sơ cách hôm nay từ 7 ngày đến 12 tháng.', 'Pick an application date between 7 days and 12 months from today.')); return; }
    setBusy(true); setError('');
    try {
      const data = await api('/profile', { method: 'POST', body: { ...form, age: form.age ? Number(form.age) : '' } });
      invalidatePlanCache(user.id);
      setUser((prev) => ({ ...prev, ...data.user }));
      navigate('/assessment?from=onboarding');
    } catch (err) { setError(t(err.message)); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setBusy(false); }
  };
  return <div className="flow">
    <header className="flow-top"><Brand to="/onboarding" /><LanguageSwitch /></header>
    <div className="flow-body">
      <Stepper step={1} />
      <div className="flow-head"><span className="eyebrow">{L('Bước 1/2', 'Step 1 of 2')}</span><h1>{L('Kể cho chúng mình về bạn', 'Tell us about yourself')}</h1><p className="lead">{L('Bấm vào ô để xem gợi ý. Bạn có thể đổi lại bất cứ lúc nào trong Hồ sơ.', 'Click a field to see suggestions. You can change everything later in Profile.')}</p></div>
      <Notice>{error}</Notice>
      <form onSubmit={submit} className="stack">
        <ProfileForm form={form} setForm={setForm} />
        <div className="sticky-actions"><span className="small muted">{L('Tiếp theo: bài test kỹ năng ngắn (khoảng 10 phút).', 'Next: a short skill test (about 10 minutes).')}</span><button className="btn btn-primary" disabled={busy}>{busy ? L('Đang lưu…', 'Saving…') : L('Tiếp tục', 'Continue')} <ArrowRight size={15} /></button></div>
      </form>
    </div>
  </div>;
}
