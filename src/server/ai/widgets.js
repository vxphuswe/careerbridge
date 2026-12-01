// Live charts the AI can place inside a reply. The model (or the demo mentor) writes a line such
// as [[widget:radar]]; the chat replaces it with the student's real, up-to-date chart.
// Keep this list in sync with src/client/components/ChatWidgets.jsx.
export const WIDGET_NAMES = ['readiness', 'radar', 'tech-radar', 'progress', 'summary', 'action-plan', 'soft', 'coach', 'next', 'streak', 'skills', 'today', 'schedule'];
export const widget = (name) => `[[widget:${name}]]`;

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
const nameOf = (s, lang) => (lang === 'vi' ? s.vi || s.skill : s.skill);
const label = (d, L) => L(d.label.vi, d.label.en);

const ACTIONS = {
  technical: ['làm bài test kỹ năng ở trang Kỹ năng, rồi hoàn thành nhiệm vụ mỗi ngày để cộng điểm minh chứng', 'take the skill test on the Skills page, then complete daily tasks for evidence points'],
  soft: ['làm bài test kỹ năng mềm (tình huống) và nhờ 2 người xác nhận', 'take the soft-skill scenario test and ask 2 people to confirm'],
  english: ['học chủ đề "Tiếng Anh cho công việc" và đọc 1 trang tài liệu tiếng Anh mỗi ngày', 'do the "English for work" topic and read one English docs page daily'],
  practice: ['làm nhiệm vụ đều đặn, học xong một chủ đề rồi làm bài ôn tập 20 câu', 'do tasks consistently, finish a topic and its 20-question review'],
  career: ['viết lại CV theo công thức và luyện "phỏng vấn thử" với mình', 'rewrite your CV with the formula and run a mock interview with me'],
  direction: ['bổ sung vị trí, mục tiêu và một JD thật trong Hồ sơ', 'add a role, a goal and a real JD in Profile']
};

// Each entry: phrases that trigger it (accent-free) and the short text that goes with the chart.
export const WIDGETS = [
  { id: 'readiness', phrases: ['danh gia tong quat', 'muc san sang', 'san sang chua', 'diem tong', 'diem cua toi', 'diem cua minh', 'toi dang o dau', 'minh dang o dau', '6 tieu chi', 'sau tieu chi', 'readiness', 'am i ready', 'how am i doing', 'overall score', 'tong quan ve toi'],
    text: (ctx, L) => {
      const o = ctx.overview;
      if (!o) return null;
      const weak = o.dims.find((d) => d.id === o.weakest);
      return L(`**Mức sẵn sàng thực tập: ${o.readiness}/100 (${o.level.label.vi}).** ${weak ? `Tiêu chí thấp nhất là **${label(weak, L)}** (${weak.score}) — nên kéo lên trước: ${ACTIONS[weak.id][0]}.` : ''}`,
        `**Internship readiness: ${o.readiness}/100 (${o.level.label.en}).** ${weak ? `Lowest: **${label(weak, L)}** (${weak.score}) — lift it first: ${ACTIONS[weak.id][1]}.` : ''}`);
    } },
  { id: 'radar', phrases: ['radar nang luc', 'radar cua toi', 'radar cua minh', 'ky nang radar', 'radar ky nang', 'can bang', 'bieu do radar', 'radar', 'capability radar', 'balance'],
    text: (ctx, L) => {
      const dims = (ctx.overview?.dims || []).filter((d) => d.score !== null);
      if (dims.length < 3) return null;
      const sorted = [...dims].sort((a, b) => b.score - a.score);
      const spread = sorted[0].score - sorted.at(-1).score;
      return L(`**Radar năng lực** của bạn trên 6 tiêu chí. Mạnh nhất: **${label(sorted[0], L)}** (${sorted[0].score}); yếu nhất: **${label(sorted.at(-1), L)}** (${sorted.at(-1).score}). ${spread >= 40 ? 'Hình radar đang **lệch nhiều** — nhà tuyển dụng thực tập thích hồ sơ cân bằng, nên ưu tiên kéo tiêu chí thấp nhất.' : 'Các tiêu chí **khá cân bằng**, giờ hãy nâng đều cả hình lên vạch mục tiêu 80.'}`,
        `Your **capability radar** across 6 dimensions. Strongest: **${label(sorted[0], L)}** (${sorted[0].score}); weakest: **${label(sorted.at(-1), L)}** (${sorted.at(-1).score}). ${spread >= 40 ? 'The shape is **lopsided** — lift the lowest dimension first.' : 'The shape is **fairly balanced** — now push it all towards the 80 line.'}`);
    } },
  { id: 'tech-radar', phrases: ['radar chuyen mon', 'so voi lan dau', 'lan danh gia dau', 'chuyen mon cua toi', 'ky nang chuyen mon', 'technical radar', 'compared with first', 'first assessment'],
    text: (ctx, L, lang) => {
      const base = ctx.history?.[0];
      const skills = ctx.skills || [];
      const moved = base ? skills.map((s) => ({ s, d: s.current - (base.scores?.[s.skill] ?? s.current) })).filter((x) => x.d !== 0).sort((a, b) => b.d - a.d) : [];
      return L(`**Radar chuyên môn** (${skills.length} kỹ năng, mục tiêu 80).${base ? ` So với lần đánh giá đầu: ${moved.length ? moved.slice(0, 3).map((x) => `${nameOf(x.s, lang)} ${x.d > 0 ? '+' : ''}${x.d}`).join(', ') : 'chưa có thay đổi — hoàn thành nhiệm vụ hoặc làm lại bài test để thấy tiến bộ'}.` : ' Chưa có mốc ban đầu: hãy làm bài test kỹ năng.'}`,
        `**Technical radar** (${skills.length} skills, target 80).${base ? ` Since your first assessment: ${moved.length ? moved.slice(0, 3).map((x) => `${x.s.skill} ${x.d > 0 ? '+' : ''}${x.d}`).join(', ') : 'no change yet'}.` : ' No baseline yet: take the skill test.'}`);
    } },
  { id: 'progress', phrases: ['tien bo', 'tien trien', 'muc ky nang trung binh', 'theo thoi gian', 'progress', 'improvement', 'tang bao nhieu'],
    text: (ctx, L) => {
      const h = ctx.history || [];
      const first = h[0]?.average;
      const now = ctx.averageLevel;
      if (first === undefined) return L(`Mức kỹ năng trung bình hiện tại **${now}/100**. Làm bài test kỹ năng để có mốc ban đầu và theo dõi tiến bộ.`, `Average skill level **${now}/100**. Take the skill test to set a baseline.`);
      const diff = now - first;
      return L(`**Tiến bộ:** từ **${first}** lên **${now}** (${diff >= 0 ? '+' : ''}${diff} điểm) sau ${h.length} lần đánh giá. ${diff <= 0 ? 'Mỗi nhiệm vụ hoàn thành cộng 4 điểm minh chứng cho kỹ năng đó (tối đa 20) — làm đều mỗi ngày là đường đi lên nhanh nhất.' : 'Rất tốt, giữ nhịp này nhé!'}`,
        `**Progress:** from **${first}** to **${now}** (${diff >= 0 ? '+' : ''}${diff}) over ${h.length} assessments. ${diff <= 0 ? 'Each completed task adds 4 evidence points to its skill (max 20).' : 'Great — keep the pace!'}`);
    } },
  { id: 'summary', phrases: ['diem manh', 'diem yeu', 'diem can cai thien', 'tom tat', 'manh yeu', 'strengths', 'weaknesses', 'summary', 'strong and weak'],
    text: (ctx, L, lang) => {
      const strong = (ctx.skills || []).filter((s) => s.current >= 60).sort((a, b) => b.current - a.current).slice(0, 3);
      const weak = (ctx.skills || []).filter((s) => s.gap > 0).sort((a, b) => b.gap - a.gap).slice(0, 3);
      return L(`**Tóm tắt:** điểm mạnh ${strong.length ? strong.map((s) => `**${nameOf(s, lang)}** (${s.current})`).join(', ') : 'chưa rõ — làm bài test để biết chính xác'}; cần cải thiện ${weak.length ? weak.map((s) => `**${nameOf(s, lang)}** (${s.current})`).join(', ') : 'không có kỹ năng nào dưới mục tiêu'}.`,
        `**Summary:** strengths ${strong.length ? strong.map((s) => `**${s.skill}** (${s.current})`).join(', ') : 'not clear yet — take the test'}; to improve ${weak.length ? weak.map((s) => `**${s.skill}** (${s.current})`).join(', ') : 'nothing below target'}.`);
    } },
  { id: 'action-plan', phrases: ['ke hoach hanh dong', 'tang diem', 'tang diem tong', 'lam sao de tang', 'nang diem', 'cai thien diem', 'action plan', 'raise my score', 'improve my score'],
    text: (ctx, L) => {
      const dims = (ctx.overview?.dims || []).filter((d) => d.score !== null).sort((a, b) => a.score - b.score).slice(0, 3);
      if (!dims.length) return null;
      return L(`**Kế hoạch hành động để tăng điểm tổng** — làm theo thứ tự (tiêu chí thấp nhất trước):\n${dims.map((d, i) => `${i + 1}. **${label(d, L)}** (${d.score}, trọng số ${d.weight}%): ${ACTIONS[d.id][0]}.`).join('\n')}`,
        `**Action plan to raise your score** — lowest first:\n${dims.map((d, i) => `${i + 1}. **${label(d, L)}** (${d.score}, weight ${d.weight}%): ${ACTIONS[d.id][1]}.`).join('\n')}`);
    } },
  { id: 'soft', phrases: ['ky nang mem', 'do tin cay', 'soft skill', 'soft skills', 'ky nang phu', 'xac nhan ky nang'],
    text: (ctx, L, lang) => {
      const s = ctx.soft;
      if (!s) return null;
      const rated = s.items.filter((x) => x.score !== null).sort((a, b) => a.score - b.score);
      return L(`**Kỹ năng mềm:** đã đánh giá ${s.assessedCount}/${s.total}, ${s.verifiedCount} có người khác xác nhận.${rated.length ? ` Thấp nhất: **${nameOf(rated[0], lang)}** (${rated[0].score}).` : ''} Độ tin cậy tăng dần: *tự chấm → bài test tình huống → có minh chứng → người khác xác nhận*. Kỹ năng mềm thể hiện qua hành vi với người khác, nên điểm có người xác nhận được tính 60%.`,
        `**Soft skills:** ${s.assessedCount}/${s.total} assessed, ${s.verifiedCount} confirmed by others.${rated.length ? ` Lowest: **${rated[0].skill}** (${rated[0].score}).` : ''} Reliability grows from *self rating → scenario test → evidence → confirmed by others*.`);
    } },
  { id: 'coach', phrases: ['goi y tuan nay', 'tuan nay', 'tuan toi', 'ke hoach tuan', 'lich hoc tuan', 'this week', 'plan my week', 'weekly plan', 'week plan'],
    text: (ctx, L) => L(`**Gợi ý cho tuần này** dựa trên khoảng cách kỹ năng của bạn (${ctx.dailyMinutes} phút/ngày):`, `**Advice for this week** from your skill gaps (${ctx.dailyMinutes} min/day):`) },
  { id: 'next', phrases: ['hoc gi tiep', 'sau lo trinh', 'sau khi xong', 'sau khi hoan thanh', 'giai doan 2', 'giai doan nang cao', 'nang cao', 'tiep theo hoc gi', 'phat trien hon', 'what next', 'after the roadmap', 'next level', 'next stage', 'len junior', 'fresher', 'junior'],
    text: null }, // handled by nextReply in demo.js, which adds this widget
  { id: 'streak', phrases: ['chuoi lua', 'chuoi ngay', 'streak', 'chuoi hoc', 'giu chuoi', 'bao nhieu ngay lien'],
    text: (ctx, L) => {
      const s = ctx.streak;
      if (!s) return null;
      return L(`🔥 **Chuỗi lửa: ${s.current} ngày** (kỷ lục ${s.best}). ${s.doneToday ? 'Hôm nay bạn đã giữ lửa rồi!' : s.current ? 'Hôm nay chưa học — làm 1 nhiệm vụ, 1 bài học, bài ôn tập hoặc hỏi mình một câu để giữ chuỗi.' : 'Bắt đầu chuỗi mới hôm nay: chỉ cần hoàn thành 1 nhiệm vụ.'}${s.next ? ` Mốc tiếp theo: **${s.next} ngày**.` : ''}`,
        `🔥 **Streak: ${s.current} days** (best ${s.best}). ${s.doneToday ? 'Today is done!' : 'Study once today to keep it.'}${s.next ? ` Next milestone: **${s.next} days**.` : ''}`);
    } },
  { id: 'skills', phrases: ['tong hop ky nang', 'ky nang can thiet', 'ky nang cua toi', 'ky nang cua minh', 'danh sach ky nang', 'all my skills', 'my skills', 'skill list'],
    text: (ctx, L) => {
      const tested = (ctx.skills || []).filter((s) => s.source === 'test').length;
      return L(`**Tổng hợp ${ctx.skills.length} kỹ năng cần thiết** cho vị trí ${ctx.targetRole} (đã làm bài test ${tested}/${ctx.skills.length}). Mục tiêu mỗi kỹ năng là 80.`,
        `**All ${ctx.skills.length} skills** for ${ctx.targetRole} (${tested} tested). Target 80 each.`);
    } },
  { id: 'schedule', phrases: ['lich trinh', 'ngay nop ho so', 'con bao nhieu ngay', 'den han nop', 'deadline cua toi', 'application date', 'how many days left'],
    text: (ctx, L) => {
      const s = ctx.schedule;
      if (!s?.applyDate) return null;
      return L(`**Lộ trình ${s.days} ngày** từ ${s.start} đến trước ngày nộp hồ sơ **${s.applyDate}**. Giai đoạn cuối dành cho CV và phỏng vấn.`, `**A ${s.days}-day roadmap** from ${s.start} to your application date **${s.applyDate}**.`);
    } }
];
