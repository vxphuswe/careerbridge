import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, KeyRound, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { Notice } from '../components/ui';
import { Brand } from '../components/Layout';
import { LanguageSwitch, useLanguage } from '../i18n';
import { EASE } from '../lib/motion';

export default function ForgotPage() {
  const { L, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [demoToken, setDemoToken] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const request = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { const d = await api('/auth/forgot-password', { method: 'POST', body: { email } }); setMessage(t(d.message)); if (d.demoToken) { setDemoToken(d.demoToken); setToken(d.demoToken); } }
    catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  const reset = async (e) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { const d = await api('/auth/reset-password', { method: 'POST', body: { token, password } }); setMessage(t(d.message)); setDone(true); }
    catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  return <div className="center-screen soft-bg">
    <div className="auth-tools fixed"><LanguageSwitch /></div>
    <motion.div className="card narrow stack" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
      <Brand to="/login" />
      <span className="empty-icon">{done ? <CheckCircle2 size={22} /> : <KeyRound size={22} />}</span>
      <div><h2>{done ? L('Xong rồi!', 'You’re all set.') : demoToken ? L('Tạo mật khẩu mới', 'Create a new password') : L('Lấy lại quyền truy cập', 'Let’s get you back in')}</h2>
        <p className="small muted">{done ? L('Mật khẩu đã được cập nhật.', 'Your password was updated.') : demoToken ? L('Bản demo tạo mã đặt lại ngay tại đây thay vì gửi email.', 'In this demo the reset token is shown here instead of being emailed.') : L('Nhập email của tài khoản. Bản demo sẽ hiện mã đặt lại nếu tài khoản tồn tại.', 'Enter your account email. The demo shows a reset token if the account exists.')}</p></div>
      <Notice>{error}</Notice>
      <Notice type="success">{message}</Notice>
      {!demoToken && !done && <form className="stack" onSubmit={request}>
        <label className="field"><span>Email</span><div className="input-icon"><Mail size={16} /><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? L('Đang gửi…', 'Requesting…') : L('Tạo mã đặt lại', 'Generate reset token')} <ArrowRight size={15} /></button>
      </form>}
      {demoToken && !done && <form className="stack" onSubmit={reset}>
        <label className="field"><span>{L('Mã đặt lại', 'Reset token')}</span><input value={token} onChange={(e) => setToken(e.target.value)} required /></label>
        <label className="field"><span>{L('Mật khẩu mới', 'New password')}</span><input type="password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder={L('Ít nhất 8 ký tự', 'At least 8 characters')} autoComplete="new-password" /></label>
        <button className="btn btn-primary" disabled={busy}>{busy ? L('Đang lưu…', 'Saving…') : L('Cập nhật mật khẩu', 'Update password')}</button>
      </form>}
      <Link to="/login" className="small row" style={{ gap: 6 }}><ArrowLeft size={14} /> {L('Quay lại đăng nhập', 'Back to sign in')}</Link>
    </motion.div>
  </div>;
}
