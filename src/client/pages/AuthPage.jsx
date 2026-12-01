import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth';
import { Notice } from '../components/ui';
import { Brand } from '../components/Layout';
import GoogleButton from '../components/GoogleButton';
import AuthScene from '../components/AuthScene';
import SeasonEffects from '../components/SeasonEffects';
import { useSeason } from '../lib/season';
import { LanguageSwitch, useLanguage } from '../i18n';
import { EASE } from '../lib/motion';

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { acceptSession } = useAuth();
  const { L, t } = useLanguage();
  const signup = location.pathname === '/register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { season } = useSeason();
  const title = {
    christmas: [L('Mùa Giáng sinh này,', 'This Christmas,'), L('bước qua cây cầu sự nghiệp.', 'cross the bridge to your career.')],
    tet: [L('Năm mới,', 'A new year,'), L('vững bước đến kỳ thực tập.', 'a steady step to your internship.')]
  }[season?.id] || [L('Từ giảng đường', 'From the lecture hall'), L('đến kỳ thực tập.', 'to your first internship.')];
  const enter = (data) => { acceptSession(data); navigate(data.user.profile ? '/dashboard' : '/onboarding'); };
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: { email, password } });
      enter(data);
    } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  return <div className="auth">
    <SeasonEffects />
    <aside className="auth-side">
      <AuthScene />
      <Brand to="/login" />
      <motion.h1 className="auth-title" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.3, ease: EASE }}>
        {season && <em className="auth-season">{season.emoji} {L(...season.greeting)}</em>}
        {title[0]}<br /><span>{title[1]}</span>
      </motion.h1>
    </aside>
    <main className="auth-main">
      <div className="auth-tools"><LanguageSwitch /></div>
      <motion.form className="auth-form" onSubmit={submit} key={signup ? 'up' : 'in'} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }}>
        <span className="auth-mobile-brand"><Brand to="/login" /></span>
        <div><h2>{signup ? L('Tạo tài khoản', 'Create your account') : L('Chào mừng trở lại', 'Welcome back')}</h2>
          <p className="muted small">{signup ? L('Chỉ mất 3 phút để có lộ trình riêng. Dữ liệu được lưu theo tài khoản, dùng trên mọi thiết bị.', 'Get your personal roadmap in 3 minutes. Your data is saved to your account on every device.') : L('Đăng nhập để tiếp tục lộ trình và giữ chuỗi lửa của bạn.', 'Sign in to continue your roadmap and keep your streak.')}</p></div>
        <Notice>{error}</Notice>
        <GoogleButton onSession={enter} onError={setError} />
        <div className="or-line"><span>{L('hoặc dùng email', 'or use email')}</span></div>
        <label className="field"><span>Email</span><div className="input-icon"><Mail size={16} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" placeholder="ban@gmail.com" /></div></label>
        <label className="field"><span>{L('Mật khẩu', 'Password')}</span><div className="input-icon"><LockKeyhole size={16} /><input type={show ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={signup ? 'new-password' : 'current-password'} placeholder={L('Ít nhất 8 ký tự', 'At least 8 characters')} />
          <button type="button" className="input-btn" onClick={() => setShow((v) => !v)} aria-label={show ? L('Ẩn mật khẩu', 'Hide password') : L('Hiện mật khẩu', 'Show password')}>{show ? <EyeOff size={16} /> : <Eye size={16} />}</button></div></label>
        {!signup && <Link to="/forgot-password" className="small right">{L('Quên mật khẩu?', 'Forgot password?')}</Link>}
        <button className="btn btn-primary btn-lg" disabled={busy}>{busy ? L('Đang xử lý…', 'Working…') : signup ? L('Tạo tài khoản', 'Create account') : L('Đăng nhập', 'Sign in')} <ArrowRight size={16} /></button>
        <p className="small muted center">{signup ? L('Đã có tài khoản?', 'Already have an account?') : L('Chưa có tài khoản?', 'New here?')} <Link to={signup ? '/login' : '/register'}>{signup ? L('Đăng nhập', 'Sign in') : L('Tạo tài khoản', 'Create one')}</Link></p>
      </motion.form>
    </main>
  </div>;
}
