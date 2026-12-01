import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarClock, CalendarDays, Flame, KeyRound, Languages, Palette, LockKeyhole, LogOut, Mail, Save, ShieldCheck, Trash2, UserRound, Undo2 } from 'lucide-react';
import { useAuth } from '../auth';
import { api } from '../lib/api';
import { usePlan } from '../hooks';
import { Card, CardHead, Modal, Notice, Page, Segmented } from '../components/ui';
import { AboutFields, TimeFields, scheduleValid, toForm } from '../components/ProfileForm';
import { formatDate, getInitials } from '../lib/format';
import { EASE } from '../lib/motion';
import { LanguageSwitch, useLanguage } from '../i18n';
import { SEASONS, seasonFor, useSeason } from '../lib/season';

// Seasonal look: automatic by date (Christmas in December, Tết around the Lunar New Year), or fixed.
function SeasonCard() {
  const { L } = useLanguage();
  const { choice, setChoice } = useSeason();
  const today = seasonFor(new Date());
  return <Card>
    <CardHead icon={Palette} tone="wine" title={L('Giao diện theo mùa', 'Seasonal theme')} sub={L(`Tự động đổi theo sự kiện: Giáng sinh (tháng 12), Tết (3 tuần trước đến 1 tuần sau Tết).${today ? ` Hiện tại: ${today.emoji} ${today.name[0]}.` : ''}`, `Changes by itself for events: Christmas (December), Tết (3 weeks before to 1 week after).${today ? ` Now: ${today.emoji} ${today.name[1]}.` : ''}`)} />
    <Segmented value={choice} onChange={setChoice} options={[{ value: 'auto', label: L('Tự động', 'Auto') }, ...SEASONS.map((s) => ({ value: s.id, label: `${s.emoji} ${L(...s.name)}` })), { value: 'off', label: L('Tắt', 'Off') }]} />
  </Card>;
}

function AccountTab({ user, onSignOut, onDelete }) {
  const { L, t } = useLanguage();
  const [pw, setPw] = useState({ current: '', next: '' });
  const [notice, setNotice] = useState(null);
  const hasPassword = user.auth?.password !== false;
  const change = async (e) => {
    e.preventDefault(); setNotice(null);
    try { const data = await api('/auth/change-password', { method: 'POST', body: { currentPassword: pw.current, newPassword: pw.next } }); setNotice({ type: 'success', text: t(data.message) }); setPw({ current: '', next: '' }); }
    catch (err) { setNotice({ type: 'error', text: t(err.message) }); }
  };
  return <div className="grid g-2" style={{ alignItems: 'start' }}>
    <Card>
      <CardHead icon={LockKeyhole} tone="navy" title={hasPassword ? L('Đổi mật khẩu', 'Change password') : L('Tạo mật khẩu', 'Add a password')} sub={hasPassword ? null : L('Bạn đang đăng nhập bằng Google. Thêm mật khẩu để đăng nhập bằng email khi cần.', 'You sign in with Google. Add a password to also sign in with email.')} />
      <form className="stack-sm" onSubmit={change}>
        {hasPassword && <label className="field"><span>{L('Mật khẩu hiện tại', 'Current password')}</span><input type="password" required value={pw.current} onChange={(e) => setPw((p) => ({ ...p, current: e.target.value }))} autoComplete="current-password" /></label>}
        <label className="field"><span>{L('Mật khẩu mới', 'New password')}</span><input type="password" required minLength={8} value={pw.next} onChange={(e) => setPw((p) => ({ ...p, next: e.target.value }))} autoComplete="new-password" placeholder={L('Ít nhất 8 ký tự', 'At least 8 characters')} /></label>
        <Notice type={notice?.type}>{notice?.text}</Notice>
        <button className="btn btn-secondary"><KeyRound size={15} /> {hasPassword ? L('Cập nhật mật khẩu', 'Update password') : L('Lưu mật khẩu', 'Save password')}</button>
      </form>
    </Card>
    <div className="stack">
      <Card>
        <CardHead icon={Languages} tone="navy" title={L('Ngôn ngữ giao diện', 'Interface language')} actions={<LanguageSwitch />} />
        <p className="small muted">{L('AI Coach trả lời theo ngôn ngữ của câu hỏi.', 'AI Coach replies in the language you write in.')}</p>
      </Card>
      <SeasonCard />
      <Card>
        <CardHead icon={ShieldCheck} tone="ok" title={L('Quyền riêng tư & dữ liệu', 'Privacy & data')} />
        <ul className="list-check small">
          <li>{L('Dữ liệu học tập lưu theo tài khoản, dùng được trên mọi thiết bị.', 'Your study data is saved to your account on every device.')}</li>
          <li>{L('AI chỉ nhận dữ liệu học tập tổng hợp, không nhận tên hay email.', 'The AI only receives aggregated study data, never your name or email.')}</li>
          <li>{L('Bạn có thể xóa toàn bộ dữ liệu bất cứ lúc nào.', 'You can delete all your data at any time.')}</li>
        </ul>
        <div className="row wrap" style={{ marginTop: 14 }}>
          <button type="button" className="btn btn-ghost" onClick={onSignOut}><LogOut size={15} /> {L('Đăng xuất', 'Sign out')}</button>
          <button type="button" className="btn btn-danger-ghost" onClick={onDelete}><Trash2 size={15} /> {L('Xóa tài khoản', 'Delete account')}</button>
        </div>
      </Card>
    </div>
  </div>;
}

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { plan, setPlan } = usePlan();
  const { L, t, lang } = useLanguage();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = ['profile', 'schedule', 'account'].includes(params.get('tab')) ? params.get('tab') : 'profile';
  const initial = () => toForm(user.profile, user.name);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);
  const [confirmSave, setConfirmSave] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const progressed = (plan?.progress?.completed || 0) > 0;
  const dirty = JSON.stringify(form) !== JSON.stringify(initial());
  const name = user.profile?.fullName || user.name || user.email;

  const doSave = async () => {
    setConfirmSave(false); setSaving(true); setNotice(null);
    try {
      const data = await api('/profile', { method: 'POST', body: { ...form, age: form.age ? Number(form.age) : '' } });
      setUser((prev) => ({ ...prev, ...data.user }));
      setPlan(data.state);
      setForm(toForm(data.profile, user.name));
      setNotice({ type: 'success', text: L('Đã lưu hồ sơ và cập nhật lộ trình.', 'Profile saved and roadmap updated.') });
    } catch (err) { setNotice({ type: 'error', text: t(err.message) }); } finally { setSaving(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
  const save = (e) => {
    e.preventDefault();
    if (!scheduleValid(form)) { setParams({ tab: 'schedule' }); setNotice({ type: 'error', text: L('Hãy chọn ngày nộp hồ sơ cách hôm nay từ 7 ngày đến 12 tháng.', 'Pick an application date between 7 days and 12 months from today.') }); return; }
    if (progressed) setConfirmSave(true); else doSave();
  };
  const remove = async () => {
    try { await api('/auth/account', { method: 'DELETE' }); logout(); navigate('/login'); }
    catch (err) { setNotice({ type: 'error', text: t(err.message) }); setConfirmDelete(false); }
  };
  const apply = plan?.schedule?.applyDate;
  const daysLeft = apply ? Math.max(0, Math.round((new Date(`${apply}T00:00:00`) - new Date(`${plan.today}T00:00:00`)) / 86400000)) : null;

  return <Page>
    <motion.section className="profile-hero" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      {user.picture ? <img className="profile-avatar" src={user.picture} alt="" referrerPolicy="no-referrer" /> : <span className="profile-avatar">{getInitials(name)}</span>}
      <div className="profile-id">
        <h1>{name}</h1>
        <span className="small muted row wrap" style={{ gap: 8 }}><Mail size={13} /> {user.email}
          {user.auth?.google && <span className="badge badge-info">Google</span>}
          {user.auth?.password && <span className="badge">{L('Mật khẩu', 'Password')}</span>}
        </span>
        <span className="small">{t(user.profile?.targetRole || user.profile?.major || '')}</span>
      </div>
      <div className="profile-stats">
        <div><CalendarClock size={15} /><b className="num">{daysLeft ?? '—'}</b><small>{L('ngày đến hạn nộp', 'days to apply')}</small></div>
        <div><Flame size={15} /><b className="num">{plan?.streak?.current ?? 0}</b><small>{L('ngày chuỗi lửa', 'day streak')}</small></div>
        <div><CalendarDays size={15} /><b className="num">{plan?.progress?.percent ?? 0}%</b><small>{L('lộ trình', 'roadmap')}</small></div>
      </div>
    </motion.section>

    <div className="row between wrap">
      <Segmented value={tab} onChange={(v) => setParams(v === 'profile' ? {} : { tab: v })} options={[
        { value: 'profile', label: L('Hồ sơ', 'Profile'), icon: UserRound },
        { value: 'schedule', label: L('Lịch học', 'Schedule'), icon: CalendarDays },
        { value: 'account', label: L('Tài khoản', 'Account'), icon: LockKeyhole }]} />
      {apply && tab !== 'account' && <span className="small muted">{L('Ngày nộp hồ sơ', 'Application date')}: <b>{formatDate(apply, lang, { day: '2-digit', month: '2-digit', year: 'numeric' })}</b></span>}
    </div>
    <Notice type={notice?.type}>{notice?.text}</Notice>

    <motion.div key={tab} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE }}>
      {tab === 'account' ? <AccountTab user={user} onSignOut={() => { logout(); navigate('/login'); }} onDelete={() => setConfirmDelete(true)} />
        : <form onSubmit={save} className="stack profile-form">
          {tab === 'profile' ? <AboutFields form={form} setForm={setForm} /> : <TimeFields form={form} setForm={setForm} eyebrow={L('Lịch học', 'Schedule')} />}
          <div className={`sticky-actions ${dirty ? 'dirty' : ''}`}>
            <span className="small muted">{dirty ? L('Có thay đổi chưa lưu. Lưu sẽ tạo lại lộ trình theo thông tin mới.', 'Unsaved changes. Saving rebuilds your roadmap.') : L('Mọi thông tin đã được lưu.', 'Everything is saved.')}</span>
            <div className="row">
              {dirty && <button type="button" className="btn btn-ghost" onClick={() => setForm(initial())}><Undo2 size={15} /> {L('Hoàn tác', 'Undo')}</button>}
              <button className="btn btn-primary" disabled={saving || !dirty}><Save size={15} /> {saving ? L('Đang lưu…', 'Saving…') : L('Lưu thay đổi', 'Save changes')}</button>
            </div>
          </div>
        </form>}
    </motion.div>

    <Modal open={confirmSave} onClose={() => setConfirmSave(false)} title={L('Tạo lại lộ trình?', 'Rebuild the roadmap?')} footer={<><button type="button" className="btn btn-ghost" onClick={() => setConfirmSave(false)}>{L('Hủy', 'Cancel')}</button><button type="button" className="btn btn-primary" onClick={doSave}>{L('Lưu và tạo lại', 'Save and rebuild')}</button></>}>
      <p className="small">{L(`Bạn đã hoàn thành ${plan?.progress?.completed} nhiệm vụ. Lưu hồ sơ sẽ tạo lộ trình mới và đặt lại tiến độ nhiệm vụ. Kết quả bài test, kỹ năng mềm và chuỗi lửa vẫn được giữ.`, `You have completed ${plan?.progress?.completed} tasks. Saving creates a new roadmap and resets task progress. Test results, soft skills and your streak are kept.`)}</p>
    </Modal>
    <Modal open={confirmDelete} onClose={() => setConfirmDelete(false)} title={L('Xóa tài khoản?', 'Delete your account?')} footer={<><button type="button" className="btn btn-ghost" onClick={() => setConfirmDelete(false)}>{L('Hủy', 'Cancel')}</button><button type="button" className="btn btn-danger" onClick={remove}><Trash2 size={15} /> {L('Xóa vĩnh viễn', 'Delete forever')}</button></>}>
      <p className="small">{L('Toàn bộ hồ sơ, lộ trình, kết quả test và tiến độ sẽ bị xóa và không thể khôi phục.', 'Your profile, roadmap, test results and progress will be deleted permanently.')}</p>
    </Modal>
  </Page>;
}
