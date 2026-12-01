// Short lines for the gifts that drop into the app: motivation, study tips and fun facts,
// each in Vietnamese and English. Proverbs and widely known sayings only.
export const QUOTES = [
  ['💪', 'Mỗi ngày tiến bộ 1% — sau một năm bạn giỏi hơn gần 37 lần.', 'Get 1% better each day — in a year that adds up to almost 37 times.'],
  ['🧠', 'Gấp sách lại và tự nhắc lại điều vừa học: đó là cách nhớ lâu nhất.', 'Close the book and recall what you just learned — the surest way to remember.'],
  ['🐢', 'Chậm mà chắc. Học đều 30 phút mỗi ngày hơn học dồn 5 tiếng cuối tuần.', 'Slow and steady wins. 30 minutes a day beats 5 hours on Sunday.'],
  ['🐞', 'Lỗi không phải là thất bại — mỗi bug bạn sửa là một kỹ năng mới.', 'A bug is not a failure — every one you fix is a new skill.'],
  ['📚', 'Có công mài sắt, có ngày nên kim.', 'Little by little, a little becomes a lot.'],
  ['🚀', 'Đừng đợi giỏi rồi mới bắt đầu. Hãy bắt đầu để trở nên giỏi.', 'You do not have to be great to start, but you have to start to be great.'],
  ['🎯', 'Hôm nay chỉ cần hoàn thành MỘT nhiệm vụ. Thế là đủ.', 'Today, finish just ONE task. That is enough.'],
  ['☕', 'Mẹo Pomodoro: 25 phút tập trung, 5 phút nghỉ. Thử ngay nhé!', 'Pomodoro tip: 25 minutes of focus, 5 minutes of rest. Try it now!'],
  ['🗣️', 'Giải thích lại cho người khác là cách tốt nhất để hiểu sâu.', 'Teaching someone else is the best way to understand deeply.'],
  ['🌱', 'Học thầy không tày học bạn — rủ một người bạn cùng học hôm nay.', 'Learn with friends — invite a classmate to study with you today.'],
  ['🔥', 'Giữ chuỗi lửa: chỉ cần 10 phút cũng tính là một ngày học!', 'Keep your streak: even 10 minutes counts as a study day!'],
  ['🧩', 'Vấn đề lớn? Chia nhỏ nó ra. Mỗi mảnh nhỏ đều giải được.', 'Big problem? Break it down. Every small piece can be solved.'],
  ['📝', 'Viết một dòng CV mỗi tuần: động từ mạnh + việc + công cụ + kết quả.', 'Write one CV line a week: strong verb + task + tool + result.'],
  ['🌍', 'Đọc 1 trang tài liệu tiếng Anh mỗi ngày — sau 3 tháng bạn sẽ bất ngờ.', 'Read one page of English docs a day — in 3 months you will be surprised.'],
  ['⭐', 'Nhà tuyển dụng thích minh chứng hơn lời hứa: hãy làm một dự án nhỏ.', 'Recruiters trust evidence over promises: build one small project.'],
  ['💡', 'Câu hỏi hay luôn có 3 phần: mình muốn làm gì, đã thử gì, đang lỗi ở đâu.', 'A good question has three parts: the goal, what you tried, where it breaks.'],
  ['🎄', 'Món quà tốt nhất cho tương lai là thời gian bạn dành để học hôm nay.', 'The best gift for your future is the time you spend learning today.'],
  ['🦌', 'Fun fact: lệnh "git" ra đời năm 2005, được viết chỉ trong khoảng 10 ngày.', 'Fun fact: Git was first written in 2005 in about ten days.'],
  ['🎁', 'Fun fact: lỗi "bug" đầu tiên được ghi lại là một con bướm đêm thật kẹt trong máy tính (1947).', 'Fun fact: the first recorded "bug" was a real moth stuck in a computer (1947).'],
  ['❄️', 'Không có bông tuyết nào giống nhau — và không có lộ trình nào giống nhau. Đi theo nhịp của bạn.', 'No two snowflakes are alike — nor are two learning paths. Go at your own pace.'],
  ['🏃', 'Ngủ đủ giấc giúp não lưu kiến thức. Học khuya chưa chắc đã hiệu quả!', 'Sleep helps your brain store what you learned. Late nights are not always better!'],
  ['🤝', 'Kỹ năng mềm cũng là kỹ năng: hôm nay hãy cảm ơn một người đã giúp bạn.', 'Soft skills are skills too: thank someone who helped you today.'],
  ['📈', 'So sánh với chính mình tuần trước, đừng so với người khác.', 'Compare yourself with last week\'s you, not with others.'],
  ['🎤', 'Luyện phỏng vấn: kể chuyện theo STAR — bối cảnh, nhiệm vụ, hành động, kết quả.', 'Interview practice: tell stories with STAR — situation, task, action, result.'],
  ['🧘', 'Mệt thì nghỉ, đừng bỏ. Ngày mai quay lại vẫn kịp.', 'Rest if you must, but do not quit. Tomorrow is still in time.'],
  ['🧧', 'Năm mới, kỹ năng mới: chọn một thứ bạn muốn giỏi trong năm nay.', 'New year, new skill: pick one thing you want to master this year.'],
  ['📦', 'Đừng chờ hoàn hảo mới nộp hồ sơ. "Xong" tốt hơn "hoàn hảo".', 'Do not wait for perfect to apply. Done is better than perfect.'],
  ['🔍', 'Đọc thông báo lỗi thật kỹ — 80% câu trả lời nằm ngay trong đó.', 'Read the error message carefully — most answers are right there.']
];

export const randomQuote = (seen = new Set()) => {
  const pool = QUOTES.map((q, i) => i).filter((i) => !seen.has(i));
  const index = (pool.length ? pool : QUOTES.map((_, i) => i))[Math.floor(Math.random() * (pool.length || QUOTES.length))];
  return { index, quote: QUOTES[index] };
};
