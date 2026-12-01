import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { api, storage } from './lib/api';
import { spring } from './lib/motion';

// Interface text is written inline as L('Tiếng Việt', 'English').
// Text produced by the server (skill names, task titles, error messages) is translated with t(),
// using the catalogue published at /api/meta plus the messages below.
const BASE_VI = {
  High: 'Cao', Medium: 'Trung bình', 'Next step': 'Bước tiếp theo',
  'An account with this email already exists.': 'Email này đã có tài khoản.',
  'Complete your profile first.': 'Hãy hoàn thành hồ sơ trước.',
  'Complete your profile to generate a learning plan.': 'Hãy hoàn thành hồ sơ để tạo lộ trình học.',
  'Current password is incorrect.': 'Mật khẩu hiện tại không đúng.',
  'Demo reset token generated. No email was sent.': 'Đã tạo mã đặt lại (bản demo, không gửi email).',
  'Email or password is incorrect.': 'Email hoặc mật khẩu không đúng.',
  'Finish at least 80% of this roadmap, or confirm to move on anyway.': 'Hãy hoàn thành ít nhất 80% lộ trình, hoặc xác nhận để chuyển tiếp.',
  'If the email is registered, a reset link would be sent. In demo mode, no email is sent.': 'Nếu email đã đăng ký, hệ thống sẽ gửi liên kết đặt lại. Bản demo không gửi email.',
  'New password must have at least 8 characters.': 'Mật khẩu mới cần ít nhất 8 ký tự.',
  'Password changed successfully.': 'Đã đổi mật khẩu.',
  'Password reset successfully. You can now sign in.': 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập.',
  'Please enter a valid age.': 'Vui lòng nhập tuổi hợp lệ.',
  'Please enter a valid email address.': 'Vui lòng nhập email hợp lệ.',
  'Please enter a valid target date.': 'Vui lòng nhập ngày hợp lệ.',
  'Please enter your name and field of study.': 'Vui lòng nhập họ tên và ngành học.',
  'Please rate at least one skill.': 'Hãy đánh giá ít nhất một kỹ năng.',
  'Please sign in to continue.': 'Vui lòng đăng nhập để tiếp tục.',
  'Something went wrong on the server.': 'Server gặp lỗi. Vui lòng thử lại.',
  'Something went wrong. Please try again.': 'Có lỗi xảy ra. Vui lòng thử lại.',
  'Task not found.': 'Không tìm thấy nhiệm vụ.',
  'This task has already been completed.': 'Nhiệm vụ này đã hoàn thành.',
  'This account no longer exists. Please sign in again.': 'Tài khoản không còn tồn tại. Vui lòng đăng nhập lại.',
  'This reset token is invalid or has expired. Request a new one.': 'Mã đặt lại không hợp lệ hoặc đã hết hạn. Hãy tạo mã mới.',
  'This stage does not exist.': 'Giai đoạn này không tồn tại.',
  'Unknown soft skill.': 'Kỹ năng mềm không hợp lệ.',
  'Unknown lesson.': 'Bài học không hợp lệ.',
  'Use a password with at least 8 characters.': 'Mật khẩu cần ít nhất 8 ký tự.',
  'You are sending requests too fast. Please wait a moment.': 'Bạn gửi quá nhanh. Vui lòng đợi một chút.',
  'Your demo account and its data have been deleted.': 'Đã xóa tài khoản và toàn bộ dữ liệu.',
  'Your session expired. Please sign in again.': 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  'Could not reach the API. Check your connection and try again.': 'Không kết nối được server. Kiểm tra mạng rồi thử lại.',
  'The last message must come from the student.': 'Tin nhắn cuối phải là của bạn.',
  'The AI connection was interrupted. Please try again.': 'Kết nối AI bị gián đoạn. Vui lòng thử lại.',
  'This account signs in with Google. Use the Google button.': 'Tài khoản này đăng nhập bằng Google. Hãy bấm nút "Tiếp tục với Google".',
  'Google sign-in is not configured on this server.': 'Máy chủ chưa bật đăng nhập Google (thiếu GOOGLE_CLIENT_ID).',
  'Google sign-in failed. Please try again.': 'Đăng nhập Google không thành công. Vui lòng thử lại.',
  'Google sign-in expired. Please try again.': 'Phiên đăng nhập Google đã hết hạn. Vui lòng thử lại.',
  'Could not reach Google. Please try again.': 'Không kết nối được Google. Vui lòng thử lại.',
  'Your Google email address is not verified.': 'Email Google của bạn chưa được xác minh.',
  'Pick an application date at least 7 days from today.': 'Hãy chọn ngày nộp hồ sơ cách hôm nay ít nhất 7 ngày.',
  'Pick an application date within the next 12 months.': 'Hãy chọn ngày nộp hồ sơ trong vòng 12 tháng tới.',
  'Please answer the test before submitting.': 'Hãy trả lời bài test trước khi nộp.'
};
// Patterns produced by older versions of the roadmap generator.
const LEGACY = [
  [/^Spend a focused session building confidence in (.+)\.$/, (m, t) => `Dành một phiên tập trung để củng cố ${t(m[1])}.`],
  [/^Practise one focused (.+) concept$/, (m, t) => `Luyện một khái niệm trọng tâm về ${t(m[1])}`],
  [/^Apply (.+) in a short exercise$/, (m, t) => `Vận dụng ${t(m[1])} trong một bài tập ngắn`],
  [/^Review and improve your (.+) work$/, (m, t) => `Ôn tập và cải thiện phần ${t(m[1])}`],
  [/^Build confidence in (.+)\.$/, (m, t) => `Củng cố ${t(m[1])}.`]
];

const LanguageContext = createContext(null);
const LANG_KEY = 'internpath_language';

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => (storage.get(LANG_KEY) === 'en' ? 'en' : 'vi'));
  const [meta, setMeta] = useState({ aiMode: null, model: null, googleClientId: null, translations: {} });
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  useEffect(() => {
    let active = true;
    api('/meta').then((d) => { if (active) setMeta({ aiMode: d.aiMode, model: d.model, googleClientId: d.googleClientId || null, translations: d.translations || {} }); })
      .catch(() => { if (active) setMeta((m) => ({ ...m, aiMode: 'offline' })); });
    return () => { active = false; };
  }, []);
  const setLanguage = useCallback((next) => { storage.set(LANG_KEY, next); setLang(next); }, []);
  const value = useMemo(() => {
    const dict = { ...BASE_VI, ...meta.translations };
    const t = (text) => {
      if (lang !== 'vi' || text === null || text === undefined) return text ?? '';
      const s = String(text);
      if (dict[s]) return dict[s];
      for (const [re, fn] of LEGACY) { const m = s.match(re); if (m) return fn(m, t); }
      return s;
    };
    const L = (vi, en) => (lang === 'vi' ? vi : en);
    const pick = (obj) => (obj && typeof obj === 'object' ? (obj[lang] ?? obj.en ?? obj.vi ?? '') : (obj ?? ''));
    return { lang, setLanguage, t, L, pick, meta };
  }, [lang, meta, setLanguage]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export function LanguageSwitch() {
  const { lang, setLanguage, L } = useLanguage();
  return <div className="lang-switch" role="group" aria-label={L('Ngôn ngữ', 'Language')}>
    {['vi', 'en'].map((code) => <button key={code} type="button" aria-pressed={lang === code} className={lang === code ? 'on' : ''} onClick={() => setLanguage(code)}>
      {lang === code && <motion.span layoutId="lang-pill" className="lang-pill" transition={spring} />}
      <span>{code.toUpperCase()}</span>
    </button>)}
  </div>;
}
