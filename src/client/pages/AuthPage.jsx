import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, Eye, EyeOff, Gauge, HeartHandshake, LockKeyhole, Mail, Route } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../auth';
import { Notice } from '../components/ui';
import { Brand } from '../components/Layout';
import GoogleButton from '../components/GoogleButton';
import { LanguageSwitch, useLanguage } from '../i18n';
import { EASE } from '../lib/motion';

// A small animated preview of the product on the brand side of the sign-in page.
function Preview() {
  const { L } = useLanguage();
  const bars = [[L('Chuyên môn', 'Technical'), 72], [L('Kỹ năng mềm', 'Soft skills'), 64], [L('Ngoại ngữ', 'English'), 55], [L('Hồ sơ & phỏng vấn', 'CV & interview'), 48]];
  return <motion.div className="auth-preview" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2, ease: EASE }}>
    <div className="row between"><span className="tiny strong">{L('Mức sẵn sàng thực tập', 'Internship readiness')}</span><span className="badge badge-ok">{L('Gần sẵn sàng', 'Almost ready')}</span></div>
    <div className="auth-preview-score"><b className="num">68</b><span>/100</span></div>
    {bars.map(([label, v], i) => <div key={label} className="auth-preview-bar"><span>{label}</span><div className="bar"><motion.span initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 1, delay: 0.5 + i * 0.12, ease: EASE }} /></div></div>)}
  </motion.div>;
}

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
  const enter = (data) => { acceptSession(data); navigate(data.user.profile ? '/dashboard' : '/onboarding'); };
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const data = await api(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: { email, password } });
      enter(data);
    } catch (err) { setError(t(err.message)); } finally { setBusy(false); }
  };
  const features = [
    [Gauge, L('Biết mình đang ở đâu', 'Know where you stand'), L('Điểm sẵn sàng 6 tiêu chí, có cả kỹ năng mềm được người khác xác nhận.', 'A 6-part readiness score, including soft skills confirmed by others.')],
    [Route, L('Lộ trình mỗi ngày', 'A daily roadmap'), L('Nhiệm vụ vừa sức theo thời gian bạn có, và biết học gì tiếp sau đó.', 'Bite-sized tasks for your schedule — and what to learn next.')],
    [Bot, L('AI Coach đồng hành', 'An AI coach'), L('Giải thích kiến thức, sửa CV, phỏng vấn thử có chấm điểm.', 'Explains concepts, fixes your CV, runs scored mock interviews.')]
  ];
  return <div className="auth">
    <aside className="auth-side">
      <Brand to="/login" />
      <div className="auth-side-body">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }}>{L('Từ giảng đường đến kỳ thực tập đầu tiên.', 'From lecture hall to your first internship.')}</motion.h1>
        <p>{L('CareerBridge giúp sinh viên biết mình thiếu gì, học gì mỗi ngày và sẵn sàng tới đâu — có AI đồng hành.', 'CareerBridge helps students see what is missing, what to learn each day and how ready they are — with an AI coach.')}</p>
        <ul className="auth-features">{features.map(([Icon, title, text], i) => <motion.li key={title} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.1, duration: 0.45, ease: EASE }}><span><Icon size={16} /></span><div><b>{title}</b><small>{text}</small></div></motion.li>)}</ul>
        <Preview />
      </div>
      <small className="auth-side-foot"><HeartHandshake size={13} /> {L('Dự án của sinh viên, dành cho sinh viên', 'Built by students, for students')}</small>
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
