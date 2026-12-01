// Lesson library served by GET /api/lessons. `match` (a case-insensitive regular expression
// source) links a topic to the student's skill names so relevant topics are listed first.
// Lesson text is in Vietnamese for Vietnamese students; topic titles are bilingual.
import CORE_TOPICS from './lessons_core.js';

const CORE_EN = { rest: 'REST APIs', sql: 'Databases and SQL', git: 'Git and GitHub', test: 'Testing and debugging' };

const EXTRA_TOPICS = [
  { id: 'html', match: 'html|css|responsive|accessib|performance', title: 'HTML, CSS và responsive', titleEn: 'HTML, CSS and responsive layout', lessons: [
    { id: 'html-1', title: 'HTML ngữ nghĩa và form', minutes: 30,
      theory: ['HTML mô tả cấu trúc nội dung. Thẻ ngữ nghĩa như header, nav, main, section, article, footer giúp trình duyệt, công cụ tìm kiếm và trình đọc màn hình hiểu trang.', 'Mỗi trang chỉ nên có một h1; các tiêu đề h2, h3 đi theo thứ tự, không nhảy cấp.', 'Form cần label gắn với input (for/id) để bấm vào chữ cũng chọn được ô nhập.', 'Ảnh cần thuộc tính alt mô tả nội dung; ảnh trang trí để alt rỗng.'],
      code: '<main>\n  <h1>Hồ sơ của An</h1>\n  <form>\n    <label for="email">Email</label>\n    <input id="email" type="email" required>\n    <button>Gửi</button>\n  </form>\n</main>',
      steps: ['Tạo file index.html có header, main và footer.', 'Thêm một h1, hai section, mỗi section có h2 và một đoạn văn.', 'Thêm form liên hệ gồm họ tên, email, lời nhắn, tất cả đều có label.', 'Mở trang, bấm Tab để đi qua các ô; mọi ô phải được chọn đúng thứ tự.'],
      hint: 'Nếu bấm vào chữ của label mà ô không được chọn, kiểm tra thuộc tính for có trùng id của input không.',
      check: ['Dùng ít nhất 4 thẻ ngữ nghĩa', 'Mọi input đều có label', 'Đi qua form được bằng phím Tab'] },
    { id: 'html-2', title: 'Flexbox, Grid và responsive', minutes: 45,
      theory: ['Flexbox xếp phần tử theo một chiều: justify-content căn theo trục chính, align-items căn theo trục phụ, gap tạo khoảng cách.', 'Grid xếp theo hai chiều: grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) tạo lưới tự xuống dòng.', 'Responsive: viết cho điện thoại trước, sau đó dùng @media (min-width: 768px) để mở rộng cho màn hình lớn.', 'Luôn có thẻ meta viewport (width=device-width, initial-scale=1) trong head.'],
      code: '.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}\n@media (min-width: 768px) {\n  .hero { display: flex; align-items: center; gap: 32px; }\n}',
      steps: ['Tạo 6 thẻ (card) có ảnh, tiêu đề, mô tả.', 'Dùng Grid như ví dụ để các thẻ tự xuống dòng.', 'Làm thanh điều hướng bằng Flexbox: logo bên trái, menu bên phải.', 'Mở DevTools, chuyển sang chế độ điện thoại (375px) và sửa mọi chỗ bị tràn.'],
      hint: 'Nội dung tràn ngang thường do ảnh thiếu max-width: 100% hoặc phần tử có width cố định.',
      check: ['Không bị tràn ngang ở 375px', 'Dùng được cả Flexbox và Grid', 'Có ít nhất một media query'] }
  ] },
  { id: 'js', match: 'javascript|programming|typescript|react|role fundamentals', title: 'JavaScript cơ bản', titleEn: 'JavaScript basics', lessons: [
    { id: 'js-1', title: 'Biến, hàm, mảng và object', minutes: 40,
      theory: ['Dùng const cho giá trị không gán lại, let cho giá trị thay đổi; tránh var.', 'Hàm nhận tham số và trả về kết quả; arrow function: const add = (a, b) => a + b.', 'Mảng có map (biến đổi), filter (lọc), reduce (gộp), find (tìm một phần tử).', 'Object lưu dữ liệu dạng khóa: giá trị; truy cập bằng user.name hoặc user["name"].'],
      code: 'const students = [\n  { name: "An", score: 8 },\n  { name: "Bình", score: 5 }\n];\nconst passed = students.filter((s) => s.score >= 6).map((s) => s.name);\nconsole.log(passed); // ["An"]',
      steps: ['Tạo mảng 5 sinh viên có name, score, major.', 'Dùng filter lấy sinh viên có điểm từ 7 trở lên.', 'Dùng map tạo mảng chuỗi "Tên - điểm".', 'Dùng reduce tính điểm trung bình, làm tròn 1 chữ số.'],
      hint: 'reduce cần giá trị khởi đầu: arr.reduce((sum, s) => sum + s.score, 0).',
      check: ['Phân biệt let và const', 'Dùng được map, filter, reduce', 'Đọc và sửa được thuộc tính của object'] },
    { id: 'js-2', title: 'DOM, sự kiện và fetch', minutes: 50,
      theory: ['DOM là cây phần tử của trang; document.querySelector chọn phần tử.', 'addEventListener("click", handler) gắn xử lý khi người dùng bấm.', 'fetch gọi API và trả về Promise; dùng async/await để code dễ đọc.', 'Luôn xử lý lỗi bằng try/catch và kiểm tra response.ok.'],
      code: 'const btn = document.querySelector("#load");\nbtn.addEventListener("click", async () => {\n  try {\n    const res = await fetch("https://jsonplaceholder.typicode.com/users");\n    if (!res.ok) throw new Error(res.status);\n    const users = await res.json();\n    list.innerHTML = users.map((u) => `<li>${u.name}</li>`).join("");\n  } catch (err) { list.textContent = "Lỗi: " + err.message; }\n});',
      steps: ['Tạo trang có một nút "Tải danh sách" và một ul trống.', 'Gắn sự kiện click cho nút.', 'Gọi API jsonplaceholder và hiển thị tên người dùng.', 'Thêm chữ "Đang tải..." khi chờ và thông báo lỗi khi mất mạng.'],
      hint: 'Nếu querySelector trả về null, đặt thẻ script ở cuối body hoặc thêm thuộc tính defer.',
      check: ['Gắn được sự kiện click', 'Gọi API bằng async/await', 'Có trạng thái đang tải và báo lỗi'] }
  ] },
  { id: 'data', match: 'excel|sql|python|data|statistic|bi |dashboard|machine', title: 'Phân tích dữ liệu', titleEn: 'Data analysis', lessons: [
    { id: 'data-1', title: 'Excel: làm sạch dữ liệu và pivot table', minutes: 45,
      theory: ['Làm sạch trước khi phân tích: xóa dòng trùng, thống nhất định dạng ngày và chữ, xử lý ô trống.', 'TRIM bỏ khoảng trắng thừa, PROPER viết hoa chữ cái đầu, XLOOKUP/VLOOKUP tra cứu giữa hai bảng.', 'Pivot table tóm tắt dữ liệu theo nhóm: kéo cột vào Rows, giá trị vào Values (Sum/Average/Count).', 'Mỗi biểu đồ trả lời một câu hỏi; tiêu đề nên là kết luận, ví dụ "Doanh thu quý 3 tăng 12%".'],
      code: '=TRIM(PROPER(A2))\n=XLOOKUP(B2, Products!A:A, Products!C:C, "Không có")\n=AVERAGEIFS(D:D, C:C, "Hà Nội")',
      steps: ['Tải một bộ dữ liệu bán hàng mẫu (Kaggle hoặc tự tạo 50 dòng).', 'Xóa dòng trùng và chuẩn hóa tên thành phố bằng TRIM, PROPER.', 'Tạo pivot table doanh thu theo tháng và theo thành phố.', 'Vẽ một biểu đồ cột và đặt tiêu đề là một kết luận.'],
      hint: 'Pivot không cập nhật? Bấm chuột phải vào bảng và chọn Refresh sau khi sửa dữ liệu gốc.',
      check: ['Không còn dòng trùng', 'Có pivot theo hai chiều', 'Tiêu đề biểu đồ là một kết luận'] },
    { id: 'data-2', title: 'Pandas: khám phá và trực quan hóa', minutes: 60,
      theory: ['pandas đọc dữ liệu thành DataFrame: pd.read_csv("file.csv").', 'df.info() xem kiểu dữ liệu, df.describe() xem thống kê, df.isna().sum() đếm ô thiếu.', 'groupby gộp nhóm: df.groupby("city")["revenue"].sum().', 'matplotlib hoặc seaborn vẽ biểu đồ; luôn ghi nhãn trục và đơn vị.'],
      code: 'import pandas as pd\ndf = pd.read_csv("sales.csv", parse_dates=["date"])\ndf = df.drop_duplicates().dropna(subset=["revenue"])\nmonthly = df.groupby(df["date"].dt.to_period("M"))["revenue"].sum()\nmonthly.plot(kind="bar", title="Doanh thu theo tháng")',
      steps: ['Mở Google Colab, tải một file CSV.', 'Chạy info, describe và đếm giá trị thiếu.', 'Tính doanh thu theo tháng và theo nhóm sản phẩm.', 'Vẽ hai biểu đồ và viết 3 insight bằng câu đầy đủ.'],
      hint: 'Lỗi KeyError thường do sai tên cột; in df.columns để xem tên chính xác.',
      check: ['Đọc và làm sạch được dữ liệu', 'Dùng được groupby', 'Có 3 insight rõ ràng'] }
  ] },
  { id: 'design', match: 'design|figma|research|prototyp|usability|interaction|handoff|product', title: 'Thiết kế UI/UX', titleEn: 'UI/UX design', lessons: [
    { id: 'design-1', title: 'Nguyên tắc thiết kế và Figma', minutes: 45,
      theory: ['Phân cấp thị giác: điều quan trọng nhất phải to, đậm hoặc nổi bật nhất.', 'Khoảng cách theo hệ 8px (8, 16, 24, 32) giúp giao diện đều đặn.', 'Giới hạn 2 font và một bảng màu nhỏ: màu chính, màu nhấn, màu trung tính, màu trạng thái.', 'Trong Figma, Auto Layout giúp khung tự co giãn; Component giúp dùng lại nút, thẻ, ô nhập.'],
      code: 'Thang chữ ví dụ: 12 / 14 / 16 / 20 / 24 / 32\nKhoảng cách: 4 / 8 / 16 / 24 / 32 / 48\nĐộ tương phản chữ thường: tối thiểu 4.5:1',
      steps: ['Tạo file Figma, đặt style màu và chữ.', 'Tạo component nút có 3 trạng thái: mặc định, hover, vô hiệu.', 'Dựng màn hình đăng nhập bằng Auto Layout.', 'Kiểm tra độ tương phản bằng plugin Contrast.'],
      hint: 'Auto Layout không co giãn? Kiểm tra thuộc tính Fill container / Hug contents của phần tử con.',
      check: ['Có style màu và chữ', 'Nút là component có biến thể', 'Màn hình dùng Auto Layout'] },
    { id: 'design-2', title: 'Nghiên cứu người dùng và prototype', minutes: 50,
      theory: ['Bắt đầu từ vấn đề của người dùng, không phải từ giải pháp.', 'Câu hỏi phỏng vấn nên mở: "Lần gần nhất bạn... diễn ra thế nào?" thay vì "Bạn có thích...?".', 'Gom ghi chú thành nhóm (affinity map) để tìm vấn đề lặp lại.', 'Prototype có thể bấm giúp kiểm thử nhanh với 3–5 người trước khi code.'],
      code: 'Mẫu câu hỏi:\n1. Kể về lần gần nhất bạn tìm chỗ thực tập.\n2. Phần nào mất nhiều thời gian nhất?\n3. Bạn đã thử cách nào để giải quyết?',
      steps: ['Viết 5 câu hỏi mở về một vấn đề của sinh viên.', 'Phỏng vấn 3 người, ghi lại câu trích dẫn.', 'Nhóm ghi chú thành 3 chủ đề và chọn 1 vấn đề.', 'Làm prototype 3 màn hình giải quyết vấn đề đó và nhờ 2 người thử.'],
      hint: 'Người được hỏi chỉ nói "ổn"? Hỏi tiếp "Bạn có thể cho mình một ví dụ không?".',
      check: ['Câu hỏi là câu hỏi mở', 'Có ít nhất 3 chủ đề từ ghi chú', 'Prototype đã được người khác thử'] }
  ] },
  { id: 'career', match: 'cv|portfolio|interview|presentation|job|storytelling|case study', title: 'CV, portfolio và phỏng vấn', titleEn: 'CV, portfolio and interviews', lessons: [
    { id: 'career-1', title: 'Viết CV thực tập 1 trang', minutes: 40,
      theory: ['CV thực tập nên gọn trong 1 trang: thông tin liên hệ, mục tiêu ngắn, học vấn, dự án, kỹ năng, hoạt động.', 'Mỗi gạch đầu dòng theo công thức: Động từ + việc đã làm + công cụ + kết quả (có số nếu được).', 'Dự án quan trọng hơn danh sách kỹ năng: ghi link GitHub hoặc demo.', 'Điều chỉnh CV theo từng tin tuyển dụng: dùng đúng từ khóa họ yêu cầu.'],
      code: 'Chưa tốt: Tham gia làm web cho câu lạc bộ.\nTốt hơn: Xây dựng website câu lạc bộ bằng React và Firebase, giúp 120 thành viên đăng ký sự kiện online, giảm 50% thời gian xử lý.',
      steps: ['Chọn một mẫu CV đơn giản, một cột.', 'Viết lại 3 gạch đầu dòng theo công thức.', 'Thêm 2 dự án kèm link.', 'Đối chiếu với một tin tuyển dụng và thêm 3 từ khóa còn thiếu.'],
      hint: 'Không có số liệu? Dùng quy mô (số người dùng, số trang, số tuần) hoặc kết quả định tính rõ ràng.',
      check: ['CV gọn 1 trang', 'Mỗi dòng có động từ và kết quả', 'Có link dự án'] },
    { id: 'career-2', title: 'Phỏng vấn với phương pháp STAR', minutes: 40,
      theory: ['STAR: Situation (bối cảnh), Task (nhiệm vụ), Action (bạn đã làm gì), Result (kết quả).', 'Phần Action dài nhất và dùng "tôi", không phải "chúng tôi".', 'Chuẩn bị 4 câu chuyện: làm việc nhóm, giải quyết vấn đề, mắc lỗi, học nhanh điều mới.', 'Cuối buổi luôn có 1–2 câu hỏi cho nhà tuyển dụng.'],
      code: 'S: Đồ án nhóm 4 người, còn 1 tuần thì 1 bạn nghỉ.\nT: Tôi phụ trách phần backend và phải gánh thêm.\nA: Tôi chia lại việc, ưu tiên 3 API chính, họp 15 phút mỗi tối.\nR: Nộp đúng hạn, đạt 8.5 điểm; tôi học được cách ưu tiên.',
      steps: ['Viết câu giới thiệu bản thân 1 phút.', 'Viết 2 câu chuyện STAR.', 'Gõ "phỏng vấn thử" trong AI Coach để luyện 5 câu.', 'Ghi âm một câu trả lời và nghe lại.'],
      hint: 'Câu trả lời quá dài? Mỗi phần S, T, R chỉ 1–2 câu; dồn thời gian cho phần A.',
      check: ['Có bài giới thiệu 1 phút', 'Có 2 câu chuyện STAR', 'Đã luyện phỏng vấn thử'] }
  ] },
  { id: 'soft', match: 'communication|team|soft|workflow', title: 'Kỹ năng mềm', titleEn: 'Soft skills', lessons: [
    { id: 'soft-1', title: 'Làm việc nhóm và giao tiếp', minutes: 30,
      theory: ['Nhóm hiệu quả thống nhất mục tiêu, vai trò và hạn chót ngay buổi đầu.', 'Cập nhật tiến độ ngắn theo mẫu: Hôm qua làm gì, hôm nay làm gì, đang vướng gì.', 'Khi bất đồng, tranh luận về ý tưởng, không về con người; chốt bằng dữ liệu hoặc bỏ phiếu.', 'Hỏi khi bị kẹt: nói rõ đã thử gì, kết quả ra sao, cần giúp phần nào.'],
      code: 'Mẫu hỏi khi bị kẹt:\n"Mình đang làm API đăng nhập. Mình đã thử X và Y nhưng vẫn lỗi 401.\nBạn có thể xem giúp phần middleware 10 phút được không?"',
      steps: ['Viết cập nhật tiến độ cho dự án nhóm hiện tại theo mẫu.', 'Viết một câu hỏi xin giúp đỡ theo mẫu trên.', 'Nhờ một bạn cùng nhóm chấm kỹ năng làm việc nhóm trong trang Kỹ năng.', 'Ghi lại một ví dụ cụ thể vào phần minh chứng.'],
      hint: 'Ngại nhờ người khác chấm? Bấm "Sao chép lời nhờ" trong thẻ kỹ năng mềm để có sẵn tin nhắn.',
      check: ['Có mẫu cập nhật tiến độ', 'Đã nhờ một người xác nhận', 'Đã ghi minh chứng'] },
    { id: 'soft-2', title: 'Quản lý thời gian và tự học', minutes: 30,
      theory: ['Chia việc lớn thành bước 25–45 phút, mỗi bước có kết quả cụ thể.', 'Ma trận Eisenhower: làm ngay việc gấp và quan trọng, lên lịch việc quan trọng chưa gấp.', 'Pomodoro: 25 phút tập trung, 5 phút nghỉ; sau 4 lượt nghỉ dài.', 'Tự học hiệu quả: học → tự kiểm tra → làm sản phẩm nhỏ → giảng lại cho người khác.'],
      code: 'Kế hoạch tuần mẫu (45 phút/ngày):\nT2-T3: kỹ năng ưu tiên 1\nT4-T5: kỹ năng ưu tiên 2\nT6: dự án nhỏ\nT7: kỹ năng mềm + ôn tập\nCN: nghỉ, xem lại tiến độ',
      steps: ['Liệt kê mọi việc tuần này và xếp vào ma trận Eisenhower.', 'Lên lịch học theo khối 25–45 phút.', 'Thử 4 lượt Pomodoro cho một nhiệm vụ trong lộ trình.', 'Cuối tuần ghi lại: đã làm được gì, mất thời gian ở đâu.'],
      hint: 'Hay xao nhãng? Để điện thoại ở phòng khác và dùng chặn web trong lúc học.',
      check: ['Có kế hoạch tuần', 'Đã thử Pomodoro', 'Đã tự nhìn lại cuối tuần'] }
  ] },
  { id: 'english', match: 'english', title: 'Tiếng Anh cho công việc', titleEn: 'English for work', lessons: [
    { id: 'english-1', title: 'Đọc tài liệu kỹ thuật', minutes: 30,
      theory: ['Đọc lướt tiêu đề và ví dụ code trước, rồi mới đọc chi tiết.', 'Ghi từ mới kèm câu ví dụ, không ghi từ đơn lẻ; ôn lại sau 1, 3, 7 ngày.', 'Từ hay gặp: deprecated (sắp bỏ), fallback (phương án dự phòng), payload (dữ liệu gửi đi), scope (phạm vi), trade-off (đánh đổi).', 'Tóm tắt bằng 3 câu tiếng Anh đơn giản sau mỗi bài đọc.'],
      code: 'Summary template:\nThis page explains ___.\nThe key idea is ___.\nI can use it when ___.',
      steps: ['Chọn một trang trên MDN hoặc tài liệu chính thức của công cụ bạn học.', 'Đọc lướt 5 phút, gạch 5 từ mới.', 'Viết tóm tắt 3 câu theo mẫu.', 'Đọc to tóm tắt và ghi âm.'],
      hint: 'Câu quá dài? Tìm động từ chính trước, rồi đọc phần còn lại như phần bổ sung.',
      check: ['Có 5 từ mới kèm ví dụ', 'Có tóm tắt 3 câu', 'Đã đọc to và ghi âm'] },
    { id: 'english-2', title: 'Viết email và cập nhật công việc', minutes: 30,
      theory: ['Email công việc: tiêu đề rõ, câu mở ngắn, nội dung chính, đề nghị cụ thể, lời cảm ơn.', 'Stand-up update: Yesterday I..., Today I will..., I am blocked by...', 'Lịch sự nhưng ngắn: "Could you...?", "Would it be possible to...?".', 'Tránh dịch từng chữ từ tiếng Việt; dùng câu đơn giản và đúng.'],
      code: 'Subject: Internship application – Frontend Intern – Nguyen Van An\n\nDear Ms. Lan,\nI am a third-year IT student and I would like to apply for the Frontend Intern position.\nMy CV and portfolio are attached. I would be grateful for the chance to discuss how I can contribute.\n\nBest regards,\nAn',
      steps: ['Viết email ứng tuyển theo mẫu cho một tin tuyển dụng thật.', 'Viết stand-up update cho hôm nay.', 'Nhờ AI Coach kiểm tra ngữ pháp.', 'Lưu mẫu email để dùng lại.'],
      hint: 'Không biết xưng hô? Dùng "Dear Hiring Team," khi không rõ tên người nhận.',
      check: ['Email có tiêu đề rõ ràng', 'Có stand-up update', 'Đã được kiểm tra ngữ pháp'] }
  ] }
];

// Where to read more: one or two trusted pages per lesson, plus a Google and a YouTube search
// that always lead to fresh material in Vietnamese and English.
const DOCS = {
  'rest-1': [['MDN: Tổng quan HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview'], ['JSON.org', 'https://www.json.org/']],
  'rest-2': [['MDN: HTTP methods', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods'], ['RESTful API: đặt tên tài nguyên', 'https://restfulapi.net/resource-naming/']],
  'rest-3': [['Express: Hello world', 'https://expressjs.com/en/starter/hello-world.html'], ['Express: Routing', 'https://expressjs.com/en/guide/routing.html']],
  'rest-4': [['jwt.io: Giới thiệu JWT', 'https://jwt.io/introduction'], ['OWASP Top 10', 'https://owasp.org/www-project-top-ten/']],
  'sql-1': [['SQLBolt: SELECT', 'https://sqlbolt.com/lesson/select_queries_introduction'], ['W3Schools: WHERE', 'https://www.w3schools.com/sql/sql_where.asp']],
  'sql-2': [['SQLBolt: JOIN', 'https://sqlbolt.com/lesson/select_queries_with_joins'], ['W3Schools: JOIN', 'https://www.w3schools.com/sql/sql_join.asp']],
  'sql-3': [['SQLBolt: Aggregates', 'https://sqlbolt.com/lesson/select_queries_with_aggregates'], ['W3Schools: GROUP BY', 'https://www.w3schools.com/sql/sql_groupby.asp']],
  'git-1': [['Pro Git (tiếng Việt)', 'https://git-scm.com/book/vi/v2'], ['GitHub: Hello World', 'https://docs.github.com/en/get-started/start-your-journey/hello-world']],
  'git-2': [['Learn Git Branching', 'https://learngitbranching.js.org/'], ['Pro Git: Branching', 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging']],
  'git-3': [['GitHub: About pull requests', 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests'], ['GitHub Skills', 'https://skills.github.com/']],
  'test-1': [['Chrome DevTools: Debug JavaScript', 'https://developer.chrome.com/docs/devtools/javascript'], ['MDN: JavaScript errors', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors']],
  'test-2': [['Vitest: Getting started', 'https://vitest.dev/guide/'], ['Jest: Getting started', 'https://jestjs.io/docs/getting-started']],
  'html-1': [['web.dev: Learn HTML', 'https://web.dev/learn/html'], ['MDN: HTML elements', 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element']],
  'html-2': [['CSS-Tricks: Flexbox guide', 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/'], ['Flexbox Froggy (có tiếng Việt)', 'https://flexboxfroggy.com/#vi']],
  'js-1': [['javascript.info', 'https://javascript.info/'], ['MDN: JavaScript Guide', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide']],
  'js-2': [['javascript.info: Document', 'https://javascript.info/document'], ['MDN: Using Fetch', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch']],
  'data-1': [['Microsoft: Tạo PivotTable', 'https://support.microsoft.com/en-us/office/create-a-pivottable-to-analyze-worksheet-data-a9a84538-bfe9-40a9-a8e9-f99134456576'], ['Exceljet', 'https://exceljet.net/']],
  'data-2': [['pandas: 10 minutes to pandas', 'https://pandas.pydata.org/docs/user_guide/10min.html'], ['Kaggle Learn: Pandas', 'https://www.kaggle.com/learn/pandas']],
  'design-1': [['NN/g: 10 Usability Heuristics', 'https://www.nngroup.com/articles/ten-usability-heuristics/'], ['Figma Help Center', 'https://help.figma.com/hc/en-us']],
  'design-2': [['NN/g: User interviews', 'https://www.nngroup.com/articles/user-interviews/'], ['NN/g: Usability testing 101', 'https://www.nngroup.com/articles/usability-testing-101/']],
  'career-1': [['TopDev Blog', 'https://topdev.vn/blog'], ['Harvard: Resume guide', 'https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/']],
  'career-2': [['Indeed: STAR method', 'https://www.indeed.com/career-advice/interviewing/how-to-use-the-star-interview-response-technique']],
  'soft-1': [['MindTools: Active listening', 'https://www.mindtools.com/az4wxv7/active-listening']],
  'soft-2': [['Todoist: Pomodoro technique', 'https://todoist.com/productivity-methods/pomodoro-technique']],
  'english-1': [['BBC Learning English', 'https://www.bbc.co.uk/learningenglish'], ['MDN (đọc tài liệu gốc)', 'https://developer.mozilla.org/en-US/']],
  'english-2': [['BBC Learning English', 'https://www.bbc.co.uk/learningenglish']]
};
const search = (base, q) => `${base}${encodeURIComponent(q)}`;
function linksFor(lesson, topic) {
  const query = `${lesson.title} ${topic.title}`;
  return [
    ...(DOCS[lesson.id] || []).map(([title, url]) => ({ title, url, kind: 'doc' })),
    { title: `Google: ${lesson.title}`, url: search('https://www.google.com/search?q=', query), kind: 'google' },
    { title: `YouTube: ${lesson.title}`, url: search('https://www.youtube.com/results?search_query=', `${query} hướng dẫn`), kind: 'video' }
  ];
}

export const TOPICS = [...CORE_TOPICS.map((t) => ({ ...t, titleEn: CORE_EN[t.id] || t.title })), ...EXTRA_TOPICS]
  .map((topic) => ({ ...topic, lessons: topic.lessons.map((lesson) => ({ ...lesson, links: linksFor(lesson, topic) })) }));
export const LESSON_IDS = new Set(TOPICS.flatMap((t) => t.lessons.map((l) => l.id)));
export const LESSON_COUNT = LESSON_IDS.size;
