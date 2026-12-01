import { NavLink, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BookOpen, Bot, Crosshair, Flame, Gauge, GraduationCap, LayoutDashboard, LogOut, Route, UserRound } from 'lucide-react';
import { useAuth } from '../auth';
import { LanguageSwitch, useLanguage } from '../i18n';
import { usePlan, useScrolled } from '../hooks';
import { getInitials } from '../lib/format';
import { EASE, spring } from '../lib/motion';
import { ErrorBoundary } from './ui';
import HolidayVisitor from './HolidayVisitor';
import { celebrate } from './Celebration';
import { useEffect } from 'react';
import { storage } from '../lib/api';

export function Brand({ to = '/dashboard' }) {
  return <NavLink to={to} className="brand" aria-label="CareerBridge">
    <span className="brand-mark"><GraduationCap size={18} /></span>
    <span className="brand-name"><span>Career<b>Bridge</b></span></span>
  </NavLink>;
}

export function useNav() {
  const { L } = useLanguage();
  return [
    { group: L('Học tập', 'Learn'), items: [
      { to: '/dashboard', label: L('Tổng quan', 'Overview'), short: L('Tổng quan', 'Home'), icon: LayoutDashboard },
      { to: '/report', label: L('Đánh giá', 'Report'), short: L('Đánh giá', 'Report'), icon: Gauge },
      { to: '/skills', label: L('Kỹ năng', 'Skills'), short: L('Kỹ năng', 'Skills'), icon: Crosshair },
      { to: '/plan', label: L('Lộ trình', 'Roadmap'), short: L('Lộ trình', 'Roadmap'), icon: Route, mobile: false },
      { to: '/learn', label: L('Bài học', 'Lessons'), short: L('Bài học', 'Lessons'), icon: BookOpen }
    ] },
    { group: L('Hỗ trợ', 'Support'), items: [{ to: '/coach', label: 'AI Coach', short: 'AI Coach', icon: Bot }] },
    { group: L('Tài khoản', 'Account'), items: [{ to: '/profile', label: L('Hồ sơ & cài đặt', 'Profile & settings'), short: L('Hồ sơ', 'Profile'), icon: UserRound, mobile: false }] }
  ];
}

export function AiModePill() {
  const { meta, L } = useLanguage();
  if (!meta.aiMode) return null;
  const live = meta.aiMode === 'live';
  const offline = meta.aiMode === 'offline';
  return <span className={`pill ${live ? 'pill-live' : ''}`} title={live ? `Live AI · ${meta.model}` : offline ? L('Không kết nối được server', 'Cannot reach the server') : L('AI chạy theo kho kiến thức có sẵn. Thêm ANTHROPIC_API_KEY ở server để bật Live AI.', 'Built-in knowledge base. Add ANTHROPIC_API_KEY on the server for Live AI.')}>
    <i className={`dot ${live ? '' : offline ? 'off' : 'demo'}`} /> {live ? 'Live AI' : offline ? 'Offline' : 'Demo AI'}
  </span>;
}

// Daily streak, always visible: a lit flame once today counts, a dim one while it is still at risk.
export function StreakPill() {
  const { plan } = usePlan();
  const { L } = useLanguage();
  const s = plan?.streak;
  if (!s) return null;
  const state = s.doneToday ? 'lit' : s.current ? 'risk' : 'off';
  return <NavLink to="/dashboard" className={`streak-pill ${state}`} title={s.doneToday ? L('Hôm nay đã giữ lửa', 'Today counts') : s.current ? L('Học một chút hôm nay để giữ chuỗi', 'Study a little today to keep it') : L('Bắt đầu chuỗi hôm nay', 'Start a streak today')}>
    <Flame size={15} /><b className="num">{s.current}</b><span>{L('ngày', 'days')}</span>
  </NavLink>;
}

// Streak milestones (3, 7, 14, 30, 60, 100 days) get a celebration once.
function useStreakCelebration() {
  const { plan } = usePlan();
  const { user } = useAuth();
  const { L } = useLanguage();
  const s = plan?.streak;
  useEffect(() => {
    if (!s?.doneToday || !user) return;
    if (![3, 7, 14, 30, 60, 100].includes(s.current)) return;
    const key = `careerbridge_streak_${user.id}_${s.current}`;
    if (storage.get(key)) return;
    storage.set(key, plan.today);
    celebrate({ icon: '🔥', big: true, title: L(`Chuỗi lửa ${s.current} ngày!`, `${s.current}-day streak!`), text: L('Bạn học đều đặn thật tuyệt. Giữ lửa tiếp nhé!', 'Amazing consistency. Keep the fire going!') });
  }, [s?.current, s?.doneToday, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function AppLayout() {
  useStreakCelebration();
  const { user, logout } = useAuth();
  const { L } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const outlet = useOutlet();
  const scrolled = useScrolled();
  const reduce = useReducedMotion();
  const groups = useNav();
  const all = groups.flatMap((g) => g.items);
  const active = all.find((i) => location.pathname.startsWith(i.to)) || all[0];
  const exit = () => { logout(); navigate('/login'); };
  const name = user?.profile?.fullName || user?.email || '';
  const mobileItems = all.filter((i) => i.mobile !== false);

  return <div className="shell">
    <aside className="sidebar" aria-label={L('Điều hướng', 'Navigation')}>
      <Brand />
      <div className="sidebar-scroll">
        {groups.map((group) => <div key={group.group} className="nav-group">
          <div className="nav-label">{group.group}</div>
          <nav className="nav">
            {group.items.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              {({ isActive }) => <>
                {isActive && <motion.span layoutId="nav-active" className="nav-active" transition={spring} />}
                <Icon size={17} /><span>{label}</span>
              </>}
            </NavLink>)}
          </nav>
        </div>)}
      </div>
      <div className="sidebar-foot">
        <NavLink to="/profile" className="me">
          {user?.picture ? <img className="avatar" src={user.picture} alt="" referrerPolicy="no-referrer" /> : <span className="avatar">{getInitials(name || 'You')}</span>}
          <span className="me-text"><b>{user?.profile?.fullName || L('Sinh viên', 'Student')}</b><small>{user?.email}</small></span>
        </NavLink>
        <button type="button" className="btn btn-ghost btn-icon" onClick={exit} aria-label={L('Đăng xuất', 'Sign out')} title={L('Đăng xuất', 'Sign out')}><LogOut size={16} /></button>
      </div>
    </aside>

    <div className="main">
      <header className={`topbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="topbar-left">
          <span className="topbar-brand"><Brand /></span>
          <span className="crumb"><active.icon size={15} /> {active.label}</span>
        </div>
        <div className="topbar-right">
          <StreakPill />
          <AiModePill />
          <LanguageSwitch />
          <NavLink to="/profile" className="avatar topbar-avatar" aria-label={L('Hồ sơ', 'Profile')}>{getInitials(name || 'You')}</NavLink>
        </div>
      </header>
      <main className="content" id="main">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={location.pathname} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.22, ease: EASE }}>
            <ErrorBoundary resetKey={location.pathname}>{outlet}</ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>

    <HolidayVisitor />
    <nav className="tabbar no-print" aria-label={L('Điều hướng nhanh', 'Quick navigation')}>
      {mobileItems.map(({ to, short, icon: Icon }) => <NavLink key={to} to={to} className={({ isActive }) => `tab ${isActive ? 'active' : ''}`}>
        {({ isActive }) => <>
          {isActive && <motion.span layoutId="tab-active" className="tab-active" transition={spring} />}
          <Icon size={19} /><span>{short}</span>
        </>}
      </NavLink>)}
    </nav>
  </div>;
}
