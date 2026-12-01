# CareerBridge v6

Ứng dụng giúp sinh viên chuẩn bị đi thực tập: **bài test kỹ năng** thay cho tự chấm, **lộ trình từ hôm nay đến ngày nộp hồ sơ**, bài học có link tài liệu và **20 câu ôn tập**, **chuỗi lửa** giữ thói quen học mỗi ngày, và **AI Coach** vẽ biểu đồ kết quả ngay trong khung chat.

Một ứng dụng Next.js duy nhất: chạy bằng `npm run dev`, triển khai lên Vercel.

## Có gì mới trong v6

| Phần | Thay đổi |
|---|---|
| Đăng nhập | Thêm **"Tiếp tục với Google"** (Google Identity Services, server xác minh token). Email đã có tài khoản mật khẩu được tự liên kết, giữ nguyên dữ liệu. Tài khoản Google có thể thêm mật khẩu trong Hồ sơ › Tài khoản. |
| Hồ sơ | Bỏ hàng gợi ý dưới mỗi ô; gợi ý nằm **ngay trong ô** (bấm vào ô hoặc mũi tên để mở danh sách). |
| Lịch học | Bỏ "Thời gian chuẩn bị". **Ngày dự định nộp hồ sơ** lên đầu (mặc định 1 tháng nữa); lộ trình chạy từ hôm nay đến trước ngày đó (7 ngày – 12 tháng), bên dưới là thời gian học mỗi ngày. |
| Hồ sơ & cài đặt | Thiết kế lại: thẻ đầu trang (ảnh Google, ngày đến hạn nộp, chuỗi lửa, % lộ trình) và 3 tab Hồ sơ · Lịch học · Tài khoản; thanh lưu chỉ sáng khi có thay đổi. |
| Đánh giá kỹ năng | **Bài test chuyên môn**: ~5 câu/kỹ năng từ dễ đến khó, có lựa chọn "Mình chưa biết"; chấm theo công thức chống đoán mò (đúng +1, câu khó nặng hơn; sai −⅓; chưa biết 0), quy về 10–95. **Bài test kỹ năng mềm**: 24 câu tình huống (SJT) + 16 câu tần suất hành vi trong 3 tháng qua + 3 câu kiểm tra độ trung thực. Đáp án không bao giờ gửi tới trình duyệt trước khi chấm. Người khác xác nhận vẫn tính 60% cho kỹ năng mềm. |
| Bài học | Nhiệm vụ bấm **Bắt đầu** → mở thẳng bài học tương ứng (kèm thanh nhiệm vụ, đồng hồ, nút hoàn thành). Mỗi bài có **link tài liệu, Google và YouTube**. Mỗi chủ đề có **20 câu ôn tập** (trộn ngẫu nhiên từ ngân hàng 20–26 câu), chấm và giải thích từng câu, lưu điểm cao nhất. |
| AI Coach | Biểu đồ trong chat: hỏi "radar năng lực của tôi", "kế hoạch tăng điểm", "điểm mạnh và điểm yếu", "độ tin cậy kỹ năng mềm", "radar chuyên môn so với lần đầu", "gợi ý tuần này", "học gì tiếp", "chuỗi lửa", "báo cáo đầy đủ"… → AI trả lời kèm biểu đồ thật của bạn. Trang chat có bảng **câu hỏi ví dụ**. Demo AI hiểu viết tắt ("mk ko bt hoc j"), gõ sai chính tả, câu so sánh "A và B khác nhau", hỏi tiếp "chưa hiểu / ví dụ", và có thêm ~15 chủ đề (deploy, biến môi trường, bảo mật web, đệ quy, Next.js, Power BI, Scrum, cách học…). Live AI được hướng dẫn chèn các biểu đồ này. |
| Tổng quan & Đánh giá | Thẻ "Đánh giá tổng quát", "Gợi ý cho tuần này", "Học gì tiếp theo?" và các phần radar/tóm tắt/kế hoạch/độ tin cậy chuyển vào AI Coach. Trang Đánh giá giữ điểm tổng, **"Điểm từng tiêu chí và mục tiêu"**, và biểu đồ **Tiến bộ** lớn (lần đầu, hiện tại, thay đổi, cao nhất, còn tới mục tiêu). Tên tiêu chí rút gọn: Chuyên môn, Kỹ năng mềm, Tiếng Anh, Thực hành, CV & phỏng vấn, Định hướng. |
| Chuỗi lửa 🔥 | Mỗi ngày làm nhiệm vụ, bài học, bài ôn tập, bài test hoặc hỏi AI → thêm 1 ngày. Hiện trên thanh trên cùng, trang Tổng quan (7 ngày gần nhất, mốc 3/7/14/30/60/100) và trong AI. Ngày tính theo giờ trên máy người dùng (gửi kèm header `x-local-date`), nên đúng giờ Việt Nam dù Vercel chạy UTC. |
| Tên | VNUK CareerBridge → **CareerBridge**. |

## Chạy trên máy

Cần Node.js 20.9+.

```bash
npm install
npm run dev
```
Mở http://localhost:3000. Dữ liệu lưu ở `data/db.json` (đã nằm trong `.gitignore`). Windows có thể nhấp đúp `setup.bat` rồi `start.bat`.

Chạy test: `npm test`.

### Biến môi trường
Chép `.env.example` thành `.env.local`:

| Biến | Ý nghĩa |
|---|---|
| `JWT_SECRET` | Chuỗi bí mật để ký đăng nhập. **Bắt buộc khi deploy.** |
| `GOOGLE_CLIENT_ID` | Bật nút "Tiếp tục với Google" (xem bên dưới). Để trống thì nút hiện thông báo chưa cấu hình. |
| `ANTHROPIC_API_KEY` | Bật Live AI. Để trống thì dùng Demo AI (không cần mạng). |
| `AI_MODEL` | Đổi model cho Live AI. |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Redis (Upstash). **Bắt buộc trên Vercel**. |

### Bật đăng nhập bằng Google
1. Vào https://console.cloud.google.com → tạo project → **APIs & Services → OAuth consent screen** (External, điền tên app và email).
2. **Credentials → Create credentials → OAuth client ID → Web application**.
3. **Authorised JavaScript origins**: thêm `http://localhost:3000` và địa chỉ Vercel, ví dụ `https://careerbridge.vercel.app`.
4. Chép **Client ID** vào `GOOGLE_CLIENT_ID` (local: `.env.local`; Vercel: Settings → Environment Variables) rồi chạy lại / Redeploy.

## Triển khai lên Vercel
1. Đưa code lên GitHub.
2. https://vercel.com → **Add New → Project** → chọn repo → **Deploy** (Framework: Next.js, để nguyên cấu hình).
3. Trong project: **Storage / Marketplace → Upstash → Redis** → tạo store (vùng Singapore) → **Connect to Project** (tự thêm `KV_REST_API_URL`, `KV_REST_API_TOKEN`).
4. **Settings → Environment Variables**: thêm `JWT_SECRET` (chuỗi ngẫu nhiên dài), `GOOGLE_CLIENT_ID`, và tùy chọn `ANTHROPIC_API_KEY`.
5. **Deployments → ⋯ → Redeploy**. Từ đó mỗi lần `git push` lên `main`, Vercel tự deploy; mỗi Pull Request có bản xem thử riêng.

## Làm việc nhóm
- Tạo nhánh riêng: `git checkout -b ten-tinh-nang`, commit, push, mở Pull Request.
- Không commit `node_modules`, `.env.local`, `data/`.

## Cấu trúc
```
app/                          trang Next.js + cổng /api/*
src/client/                   giao diện React (pages/, components/, app.css, i18n)
  components/QuizRunner.jsx   bài test / ôn tập một câu mỗi màn hình
  components/ChatWidgets.jsx  biểu đồ AI chèn vào chat ([[widget:...]])
  components/SuggestInput.jsx ô nhập có gợi ý bên trong
  components/Streak.jsx       chuỗi lửa
src/server/
  routes/                     auth (có /google), profile, plan, assessment, quiz, ai
  quiz.js                     tạo đề, chấm điểm (đáp án ký bằng HMAC, không lộ ra trình duyệt)
  content/quiz_tech.js        ngân hàng câu hỏi theo chủ đề, gắn với kỹ năng
  content/quiz_soft.js        câu tình huống, tần suất hành vi, câu kiểm tra trung thực
  ai/demo.js, ai/kb*.js, ai/widgets.js   Demo AI
  google.js                   xác minh Google ID token
test/                         test logic và API
```

## Giới hạn cần biết
- Điểm là công cụ định hướng, không phải bài thi chuẩn hóa hay dự đoán tuyển dụng.
- "Huấn luyện" AI ở đây là mở rộng kho kiến thức, cách hiểu câu hỏi và dữ liệu đưa vào Live AI; không huấn luyện lại một mô hình ngôn ngữ.
- Câu hỏi và bài học viết bằng tiếng Việt (câu tiếng Anh chuyên ngành viết bằng tiếng Anh).
- Đăng nhập/quên mật khẩu đọc toàn bộ danh sách tài khoản — phù hợp lớp học/demo vài trăm người.
