import { BriefcaseBusiness, CalendarClock, CalendarDays, Clock3, Target } from 'lucide-react';
import { useLanguage } from '../i18n';
import { todayKey } from '../lib/api';
import { formatDate, formatMinutes } from '../lib/format';
import { getTemplates, roleGroup } from '../lib/templates';
import SuggestInput from './SuggestInput';
import { Card, CardHead } from './ui';

const addDays = (key, n) => { const [y, m, d] = key.split('-').map(Number); return todayKey(new Date(y, m - 1, d + n)); };
const daysUntil = (key) => { if (!key) return 0; const [y, m, d] = key.split('-').map(Number); const [a, b, c] = todayKey().split('-').map(Number); return Math.round((new Date(y, m - 1, d) - new Date(a, b - 1, c)) / 86400000); };
export const MIN_DAYS = 7;
export const MAX_DAYS = 365;

export const emptyProfile = () => ({ fullName: '', age: '', major: '', targetRole: '', interests: '', currentSkills: '', careerGoal: '', jobDescription: '', dailyMinutes: '60', targetHireDate: addDays(todayKey(), 30) });
// Older profiles have "months" instead of a date: turn them into the matching date.
export const toForm = (profile, fallbackName = '') => {
  const base = emptyProfile();
  const months = Number(profile?.timelineMonths) || 1;
  const date = profile?.targetHireDate && daysUntil(profile.targetHireDate) >= MIN_DAYS ? profile.targetHireDate : addDays(todayKey(), Math.max(30, months * 30));
  return { ...base, ...(profile || {}), fullName: profile?.fullName || fallbackName || '', age: profile?.age ?? '', dailyMinutes: String(profile?.dailyMinutes || 60), targetHireDate: date };
};

/** "About you" and "Career goal" sections. */
export function AboutFields({ form, setForm }) {
  const { L, lang } = useLanguage();
  const tpl = getTemplates(lang);
  const group = roleGroup(form.targetRole || form.major);
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const on = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));
  return <>
    <Card>
      <CardHead icon={BriefcaseBusiness} eyebrow="01" title={L('Về bạn', 'About you')} sub={L('Thông tin cơ bản để cá nhân hóa lộ trình.', 'The basics that personalise your plan.')} />
      <div className="form-grid">
        <label className="field"><span>{L('Họ và tên *', 'Full name *')}</span><input value={form.fullName} onChange={on('fullName')} required maxLength={80} placeholder={L('VD: Nguyễn Văn An', 'e.g. Alex Nguyen')} autoComplete="name" /></label>
        <label className="field"><span>{L('Tuổi', 'Age')}</span><input type="number" min="14" max="100" value={form.age} onChange={on('age')} placeholder={L('Không bắt buộc', 'Optional')} /></label>
        <div className="field span-2"><span>{L('Ngành học *', 'Field of study *')}</span>
          <SuggestInput label={L('Ngành học', 'Field of study')} value={form.major} onChange={set('major')} options={tpl.majors} required maxLength={120} placeholder={L('Chọn hoặc gõ ngành của bạn', 'Pick or type your field')} /></div>
      </div>
    </Card>
    <Card>
      <CardHead icon={Target} eyebrow="02" title={L('Mục tiêu nghề nghiệp', 'Career goal')} sub={L('Vị trí mục tiêu quyết định bộ kỹ năng và bài test.', 'Your target role decides the skills and the test.')} />
      <div className="form-grid">
        <div className="field span-2"><span>{L('Vị trí muốn thực tập', 'Target internship role')}</span>
          <SuggestInput label={L('Vị trí', 'Role')} value={form.targetRole} onChange={set('targetRole')} options={tpl.roles} maxLength={120} placeholder={L('Chọn hoặc gõ vị trí, VD: Lập trình viên Frontend', 'Pick or type a role, e.g. Frontend Developer')} /></div>
        <div className="field span-2"><span>{L('Kỹ năng hiện có', 'Current skills')}</span>
          <SuggestInput label={L('Kỹ năng hiện có', 'Current skills')} mode="list" value={form.currentSkills} onChange={set('currentSkills')} options={[...new Set([...tpl.skills[group], ...tpl.skillsCommon])]} maxLength={800} placeholder={L('Chọn từ danh sách hoặc gõ, cách nhau bằng dấu phẩy', 'Pick or type, separated by commas')} /></div>
        <div className="field span-2"><span>{L('Sở thích', 'Interests')}</span>
          <SuggestInput label={L('Sở thích', 'Interests')} mode="list" value={form.interests} onChange={set('interests')} options={tpl.interests} maxLength={500} placeholder={L('Không bắt buộc', 'Optional')} /></div>
        <div className="field span-2"><span>{L('Mục tiêu nghề nghiệp', 'Career goal')}</span>
          <SuggestInput label={L('Mục tiêu', 'Goal')} mode="sentence" multiline value={form.careerGoal} onChange={set('careerGoal')} options={tpl.goals(form.targetRole || L('mong muốn', 'your choice'))} maxLength={600} placeholder={L('Bấm mũi tên để chọn câu gợi ý', 'Use the arrow for suggested sentences')} /></div>
        <div className="field span-2"><span>{L('Mô tả công việc (JD) — không bắt buộc', 'Job description (JD) — optional')}</span>
          <SuggestInput label="JD" mode="template" multiline rows={3} value={form.jobDescription} onChange={set('jobDescription')} options={tpl.jd} maxLength={4000} placeholder={L('Dán một tin tuyển dụng để phân tích sát hơn, hoặc bấm "Mẫu"', 'Paste a job post, or open "Samples"')} /></div>
      </div>
    </Card>
  </>;
}

/** Application date first; the roadmap is planned from today up to the day before it. */
export function TimeFields({ form, setForm, eyebrow = '03' }) {
  const { L, lang } = useLanguage();
  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));
  const minutes = [[15, L('15 phút', '15 min')], [30, L('30 phút', '30 min')], [45, L('45 phút', '45 min')], [60, L('1 giờ', '1 h')], [90, L('1,5 giờ', '1.5 h')], [120, L('2 giờ', '2 h')]];
  const days = daysUntil(form.targetHireDate);
  const valid = days >= MIN_DAYS && days <= MAX_DAYS;
  const focus = Math.max(10, Math.min(90, Math.round(Number(form.dailyMinutes || 45) * 0.65)));
  const weeks = Math.max(1, Math.round(days / 7));
  return <Card>
    <CardHead icon={CalendarDays} eyebrow={eyebrow} title={L('Thời gian của bạn', 'Your time')} sub={L('Lộ trình chạy từ hôm nay đến trước ngày nộp hồ sơ.', 'The roadmap runs from today until the day before you apply.')} />
    <div className="time-grid">
      <label className="field date-field"><span><CalendarClock size={14} /> {L('Ngày dự định nộp hồ sơ', 'Target application date')}</span>
        <input type="date" required min={addDays(todayKey(), MIN_DAYS)} max={addDays(todayKey(), MAX_DAYS)} value={form.targetHireDate} onChange={(e) => set('targetHireDate')(e.target.value)} />
      </label>
      <div className={`schedule-preview ${valid ? '' : 'bad'}`}>
        {valid ? <>
          <b className="num">{days}</b><span>{L('ngày chuẩn bị', 'days to prepare')}</span>
          <small>{L(`Từ hôm nay đến ${formatDate(form.targetHireDate, lang, { day: '2-digit', month: '2-digit', year: 'numeric' })} · khoảng ${weeks} tuần`, `Today to ${formatDate(form.targetHireDate, lang, { day: '2-digit', month: '2-digit', year: 'numeric' })} · about ${weeks} weeks`)}</small>
        </> : <small>{days < MIN_DAYS ? L('Chọn ngày cách hôm nay ít nhất 7 ngày.', 'Pick a date at least 7 days away.') : L('Chọn ngày trong vòng 12 tháng tới.', 'Pick a date within 12 months.')}</small>}
      </div>
      <div className="field span-all"><span><Clock3 size={14} /> {L('Mỗi ngày có thể học', 'Daily study time')}</span>
        <div className="choice-row">{minutes.map(([v, text]) => <button key={v} type="button" className={`chip ${String(form.dailyMinutes) === String(v) ? 'on' : ''}`} aria-pressed={String(form.dailyMinutes) === String(v)} onClick={() => set('dailyMinutes')(String(v))}>{text}</button>)}</div>
        {valid && <small className="muted">{L(`Mỗi ngày một nhiệm vụ ${formatMinutes(focus, lang)} tập trung, phần còn lại để ôn và đọc tài liệu · tổng khoảng ${Math.round((days * Number(form.dailyMinutes || 45)) / 60)} giờ học.`, `One ${formatMinutes(focus, lang)} focus task a day, the rest for review and reading · about ${Math.round((days * Number(form.dailyMinutes || 45)) / 60)} hours in total.`)}</small>}
      </div>
    </div>
  </Card>;
}

export const scheduleValid = (form) => { const d = daysUntil(form.targetHireDate); return d >= MIN_DAYS && d <= MAX_DAYS; };

// The full profile form used by onboarding.
export default function ProfileForm({ form, setForm }) {
  return <div className="stack">
    <AboutFields form={form} setForm={setForm} />
    <TimeFields form={form} setForm={setForm} />
  </div>;
}
