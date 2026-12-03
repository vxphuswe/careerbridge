# CareerBridge — Từ giảng đường đến kỳ thực tập

**CareerBridge** là ứng dụng web giúp sinh viên chuẩn bị cho kỳ thực tập đầu tiên. Thay vì tự chấm “em biết HTML khá tốt”, sinh viên làm **bài test hai phần** để biết chính xác mình đang ở đâu, nhận **lộ trình tự động từ hôm nay đến ngày nộp hồ sơ**, học qua **bài học có link tài liệu và 20 câu ôn tập**, giữ thói quen bằng **chuỗi lửa**, và hỏi **AI Coach** — trợ lý AI đọc chính điểm số và tiến độ của mình để tư vấn.

- **Bản chạy:** https://careerbridgevn.vercel.app
- **Mã nguồn:** https://github.com/vxphuswe/careerbridge

![Trang Tổng quan của CareerBridge](docs/images/dashboard.png)

---

## Mục lục

1. [Thông tin đồ án](#1-thông-tin-đồ-án)
2. [Vấn đề và khảo sát](#2-vấn-đề-và-khảo-sát)
3. [Tính năng](#3-tính-năng)
4. [Cách chấm điểm](#4-cách-chấm-điểm)
5. [AI Coach](#5-ai-coach)
6. [Công nghệ và kiến trúc](#6-công-nghệ-và-kiến-trúc)
7. [Cấu trúc thư mục](#7-cấu-trúc-thư-mục)
8. [Chạy trên máy](#8-chạy-trên-máy)
9. [Triển khai lên Vercel](#9-triển-khai-lên-vercel)
10. [Kiểm thử](#10-kiểm-thử)
11. [Bảo mật và dữ liệu](#11-bảo-mật-và-dữ-liệu)
12. [Giới hạn và hướng phát triển](#12-giới-hạn-và-hướng-phát-triển)
13. [Lịch sử phiên bản](#13-lịch-sử-phiên-bản)
14. [Làm việc nhóm](#14-làm-việc-nhóm)

---

## 1. Thông tin đồ án

| | |
|---|---|
| **Tên đề tài** | CareerBridge — Từ giảng đường đến kỳ thực tập |
| **Nhóm** | CareerBridge |
| **Giảng viên hướng dẫn** | Đặng Đức Long |
| **Đơn vị** | Viện Nghiên cứu và Đào tạo Việt – Anh (VNUK), Đại học Đà Nẵng |

| Thành viên | MSSV |
|---|---|
| Võ Xuân Phú | 24090006 |
| Lê Quang Khanh | 24090012 |
| Đậu Tuấn Lộc | 24090025 |
| Văn Lê Tiến Hùng | 24090008 |

---

## 2. Vấn đề và khảo sát

Trước khi làm sản phẩm, nhóm khảo sát **43 sinh viên VNUK** (năm 1–4, 7 chuyên ngành) bằng Google Form.

| Phát hiện | Kết quả |
|---|---|
| Từng nghĩ “mình không biết đang thiếu kỹ năng gì” | **86%** (37/43) |
| Tự tin xác định chính xác kỹ năng mình còn thiếu | chỉ **30%** (13/43) |
| Tự tin mình hiểu đúng kỹ năng mà internship cần | **57%** (24/42) |
| Số nguồn thông tin trung bình mỗi bạn tham khảo | **4 nguồn** |
| Từng nhận lời khuyên trái ngược nhau | **67%** (29/43) |
| Dự định đi thực tập trong 6 tháng tới | **51%** (22/43) |

**Phát hiện chính:** sinh viên biết ngành cần gì, nhưng không biết mình đang thiếu gì. Khoảng trống không nằm ở thông tin về ngành mà ở **cách đo chính mình**.

Nhu cầu sinh viên chọn nhiều nhất, và tính năng tương ứng trong CareerBridge:

| Điều giúp sinh viên thấy rõ khoảng cách kỹ năng | Tỷ lệ | Trong CareerBridge |
|---|---|---|
| So sánh kỹ năng với yêu cầu công việc | 58% | Trang **Đánh giá**: 6 tiêu chí, mục tiêu 80 |
| Phản hồi từ người trong ngành | 53% | Chưa có — hướng phát triển |
| Bài kiểm tra tự đánh giá | 51% | **Bài test 2 phần**, sai bị trừ điểm |
| Danh sách kỹ năng cho từng vị trí | 49% | Trang **Kỹ năng** theo vị trí mục tiêu |
| Người cố vấn | 44% | **AI Coach** đọc dữ liệu của chính bạn |
| Lộ trình phát triển kỹ năng | 30% | **Lộ trình** tự chia đến hạn nộp |

> Câu hỏi chọn nhiều đáp án nên tổng vượt 100%. Mẫu khảo sát nhỏ và phát qua mạng lưới bạn bè, nên số liệu cho thấy xu hướng, chưa đại diện cho toàn trường.

---

## 3. Tính năng

CareerBridge ghép các tính năng thành một **vòng học khép kín**:

```mermaid
flowchart LR
  A["1 · Đo<br/>Bài test 2 phần"] --> B["2 · Lộ trình<br/>Tự chia đến hạn nộp"]
  B --> C["3 · Học mỗi ngày<br/>Bài học + 20 câu ôn"]
  C --> D["4 · AI Coach<br/>Tư vấn theo dữ liệu"]
  D --> A
```

Học xong làm lại bài test, lộ trình tự cập nhật theo điểm mới.

| Màn hình | Có gì |
|---|---|
| **Đăng nhập** | “Tiếp tục với Google” hoặc email và mật khẩu. Cảnh nền động thay đổi theo mùa (cây cầu lúc hoàng hôn, Giáng sinh có tuyết rơi và ông già Noel, Tết). |
| **Hồ sơ & cài đặt** | Vị trí mục tiêu, chuyên ngành, **ngày dự định nộp hồ sơ** (mặc định 1 tháng nữa) và số phút học mỗi ngày. Ô nhập có gợi ý ngay bên trong. Ba tab Hồ sơ · Lịch học · Tài khoản. |
| **Bài test** | Hai phần rõ ràng: **Chuyên môn** và **Kỹ năng mềm**. Có thể **bỏ qua và chấm phần đã làm**; thoát giữa chừng, vào lại vẫn còn bài làm dở (lưu 14 ngày trên máy). |
| **Đánh giá** | Điểm sẵn sàng thực tập /100, điểm **6 tiêu chí** so với vạch mục tiêu 80, biểu đồ **Tiến bộ** qua các lần đánh giá. In hoặc lưu PDF. |
| **Kỹ năng** | Tổng hợp các kỹ năng cần thiết cho vị trí mục tiêu và mức hiện tại của bạn. |
| **Lộ trình** | Nhiệm vụ chia theo ngày từ hôm nay đến trước hạn nộp hồ sơ, ưu tiên kỹ năng còn thiếu nhiều nhất. |
| **Bài học** | Bấm **Bắt đầu** ở nhiệm vụ là vào thẳng bài học: link tài liệu chính thức, Google, YouTube; cuối bài có **20 câu ôn tập** chấm và giải thích từng câu, lưu điểm cao nhất. |
| **Tổng quan** | Điểm sẵn sàng, nhiệm vụ hôm nay, thẻ **Chuỗi lửa** với huy hiệu mốc 3 · 7 · 14 · 30 · 60 · 100 ngày. |
| **AI Coach** | Trò chuyện với trợ lý AI, câu trả lời kèm biểu đồ của chính bạn (xem [mục 5](#5-ai-coach)). |

**Giữ động lực**

- **Chuỗi lửa:** mỗi ngày làm nhiệm vụ, bài học, bài ôn tập, bài test hoặc hỏi AI được tính một ngày. Ngày tính theo giờ trên máy người dùng nên đúng giờ Việt Nam.
- **Hiệu ứng chúc mừng:** pháo giấy khi hoàn thành bài test, đạt điểm ôn tập từ 80%, xong nhiệm vụ hoặc chạm mốc chuỗi lửa.
- **Giao diện theo mùa:** tự đổi theo ngày (tháng 12: Giáng sinh; quanh Tết Nguyên đán: chủ đề Tết). Thỉnh thoảng ông già Noel bay qua thả hộp quà chứa câu động lực song ngữ Việt – Anh. Có thể tắt trong Hồ sơ.

![Trang Đánh giá: điểm tổng và 6 tiêu chí](docs/images/report.png)

---

## 4. Cách chấm điểm

### Bài test chuyên môn

Khoảng 5 câu cho mỗi kỹ năng, từ dễ đến khó, luôn có lựa chọn **“Mình chưa biết”**. Công thức được thiết kế để **đoán mò không có lợi**:

| Trả lời | Điểm |
|---|---|
| Đúng | + trọng số theo độ khó: dễ **1** · vừa **1,5** · khó **2** |
| Sai | − **⅓** trọng số của câu |
| Chưa biết | **0** |

Kết quả quy về thang 10–95. Đáp án được ký bằng HMAC và chỉ nằm trên máy chủ, trình duyệt không xem trước được.

### Bài test kỹ năng mềm

| Thành phần | Số câu | Trọng số |
|---|---|---|
| Câu tình huống (chọn cách xử lý tốt nhất) | 24 | 65% |
| Câu về tần suất hành vi trong 3 tháng qua | 16 | 35% |
| Câu kiểm tra mức trung thực | 3 | trả lời “tô đẹp” từ 2 câu trở lên: gắn độ tin cậy thấp, trừ 8 điểm |

### Điểm sẵn sàng thực tập

Gộp từ 6 tiêu chí: **Chuyên môn · Kỹ năng mềm · Tiếng Anh · Thực hành · CV & phỏng vấn · Định hướng**.

| Điểm | Mức |
|---|---|
| 0–39 | Mới khởi động |
| 40–59 | Đang phát triển |
| 60–79 | Gần sẵn sàng |
| 80–100 | Sẵn sàng ứng tuyển (mục tiêu) |

---

## 5. AI Coach

AI Coach có hai chế độ:

| Chế độ | Khi nào | Cách hoạt động |
|---|---|---|
| **Live AI** | Có `ANTHROPIC_API_KEY` | Dùng Claude (Anthropic). Mỗi câu hỏi được gửi kèm hồ sơ, điểm bài test, kỹ năng còn thiếu, lộ trình, số ngày đến hạn nộp và tiến độ, nên câu trả lời đúng hoàn cảnh của từng sinh viên. Trả lời dạng luồng (chữ hiện dần). |
| **Demo AI** | Không có khóa API, hoặc Live AI gặp lỗi | Bộ trả lời dựa trên kho kiến thức của nhóm và dữ liệu của sinh viên. Hiểu viết tắt (“mk ko bt hoc j”), gõ sai chính tả, câu so sánh “A và B khác nhau”, hỏi tiếp “chưa hiểu / ví dụ”. Web không bị sập khi AI lỗi. |

AI có thể **chèn biểu đồ thật của bạn** vào câu trả lời. Một số câu hỏi mẫu:

- “Radar năng lực của tôi”
- “Kế hoạch tăng điểm”
- “Điểm mạnh và điểm yếu”
- “Độ tin cậy kỹ năng mềm”
- “Radar chuyên môn so với lần đầu”
- “Gợi ý tuần này” · “Học gì tiếp?” · “Chuỗi lửa của tôi”
- “Báo cáo đầy đủ”

---

## 6. Công nghệ và kiến trúc

| Lớp | Công nghệ |
|---|---|
| Giao diện | React 19, React Router 6, Framer Motion, Lucide icons |
| Máy chủ | Next.js 15 (route handler `/api/*` với router riêng trong `src/server/http.js`) |
| Đăng nhập | Google OAuth (Google Identity Services, máy chủ xác minh token) · email + mật khẩu băm bcrypt · phiên đăng nhập JWT |
| Dữ liệu | Upstash Redis trên Vercel · file `data/db.json` khi chạy trên máy |
| AI | Claude API (Anthropic), Demo AI dự phòng |
| Triển khai | Vercel — tự deploy mỗi lần `git push` lên `main` |
| Kiểm thử | Node.js test runner (`node --test`) |

```mermaid
flowchart LR
  U["Trình duyệt<br/>React SPA"] -->|"/api/*"| S["Next.js API<br/>trên Vercel"]
  S --> R[("Upstash Redis<br/>hồ sơ, điểm, tiến độ")]
  S --> G["Google OAuth<br/>xác minh đăng nhập"]
  S --> C["Claude API<br/>AI Coach"]
  S -. "khi AI lỗi" .-> D["Demo AI<br/>trong máy chủ"]
```

---

## 7. Cấu trúc thư mục

```
app/
  [[...slug]]/page.jsx         mọi trang giao diện (SPA)
  api/[[...path]]/route.js     cổng vào /api/*
src/client/                    giao diện React
  pages/                       Tổng quan, Đánh giá, Bài test, Kỹ năng, Lộ trình, Bài học, AI Coach, Hồ sơ, Đăng nhập
  components/
    QuizRunner.jsx             bài test / ôn tập, một câu mỗi màn hình, bỏ qua và chấm phần đã làm
    ChatWidgets.jsx            biểu đồ AI chèn vào chat ([[widget:...]])
    Streak.jsx                 chuỗi lửa và huy hiệu
    GoogleButton.jsx           nút “Tiếp tục với Google”
    AuthScene.jsx, ChristmasScene.jsx   cảnh nền trang đăng nhập
    Celebration.jsx            hiệu ứng chúc mừng
    HolidayVisitor.jsx         ông già Noel thả quà, câu động lực
    SnowCanvas.jsx, SeasonEffects.jsx, HeroDecor.jsx   hiệu ứng theo mùa
  lib/
    season.jsx                 chọn chủ đề theo ngày (Giáng sinh, Tết)
    quotes.js                  câu động lực song ngữ
    api.js                     gọi API, gửi kèm ngày trên máy (x-local-date)
  app.css                      toàn bộ giao diện
src/server/
  routes/                      auth (có /google), profile, plan, assessment, quiz, ai
  quiz.js                      tạo đề, chấm điểm (đáp án ký bằng HMAC)
  services.js                  phân tích hồ sơ, điểm 6 tiêu chí, sinh lộ trình, chuỗi lửa
  content/quiz_tech.js         ngân hàng câu hỏi chuyên môn theo chủ đề
  content/quiz_soft.js         câu tình huống, tần suất hành vi, câu kiểm tra trung thực
  content/lessons*.js          bài học và link tài liệu
  ai.js, ai/                   Live AI, Demo AI, kho kiến thức, biểu đồ
  google.js                    xác minh đăng nhập Google
  store.js                     lưu dữ liệu (Redis hoặc file JSON)
test/                          kiểm thử logic và API
docs/images/                   ảnh chụp màn hình cho README
```

---

## 8. Chạy trên máy

Cần **Node.js 20.9** trở lên.

```bash
git clone https://github.com/vxphuswe/careerbridge.git
cd careerbridge
npm install
npm run dev
```

Mở http://localhost:3000. Dữ liệu lưu ở `data/db.json` (đã có trong `.gitignore`). Trên Windows có thể nhấp đúp `setup.bat` rồi `start.bat`.

### Biến môi trường

Chép `.env.example` thành `.env.local`:

| Biến | Ý nghĩa |
|---|---|
| `JWT_SECRET` | Chuỗi bí mật để ký đăng nhập. **Bắt buộc khi deploy.** |
| `GOOGLE_CLIENT_ID` | Bật nút “Tiếp tục với Google”. Để trống thì nút báo chưa cấu hình. |
| `ANTHROPIC_API_KEY` | Bật Live AI. Để trống thì dùng Demo AI. |
| `AI_MODEL` | Đổi model cho Live AI (ví dụ `claude-sonnet-5-5`, hoặc `claude-haiku-5-5` để rẻ và nhanh hơn). |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Redis (Upstash). **Bắt buộc trên Vercel.** |

> Không bao giờ đưa `.env.local` hoặc giá trị thật của các khóa lên GitHub.

### Bật đăng nhập bằng Google

1. Vào https://console.cloud.google.com → tạo project → **Google Auth Platform** (OAuth consent screen): loại **External**, điền tên ứng dụng và email.
2. **Clients → Create client → Web application**.
3. **Authorised JavaScript origins**: thêm `http://localhost:3000` và địa chỉ Vercel, ví dụ `https://careerbridgevn.vercel.app`.
4. Chép **Client ID** vào `GOOGLE_CLIENT_ID` (máy: `.env.local`; Vercel: Settings → Environment Variables), rồi chạy lại hoặc Redeploy.
5. Khi ứng dụng còn ở chế độ **Testing**, chỉ email trong danh sách **Test users** đăng nhập được. Chuyển sang **In production** để mọi người dùng được.

---

## 9. Triển khai lên Vercel

1. Đưa code lên GitHub.
2. https://vercel.com → **Add New → Project** → chọn repo → **Deploy** (Framework: Next.js, giữ nguyên cấu hình).
3. Trong project: **Storage → Upstash → Redis** → tạo store (gói Free) → **Connect to Project** (tự thêm `KV_REST_API_URL`, `KV_REST_API_TOKEN`).
4. **Settings → Environment Variables**: thêm `JWT_SECRET` (chuỗi ngẫu nhiên dài), `GOOGLE_CLIENT_ID`, và tùy chọn `ANTHROPIC_API_KEY`, `AI_MODEL`.
5. **Deployments → ⋯ → Redeploy**. Từ đó mỗi lần `git push` lên `main`, Vercel tự deploy; mỗi Pull Request có bản xem thử riêng.

> Khi bật Live AI, nên đặt **giới hạn chi tiêu hằng tháng** trong Anthropic Console để không vượt ngân sách.

---

## 10. Kiểm thử

```bash
npm test
```

Bộ kiểm thử (`test/services.test.js`, `test/server.test.js`) chạy bằng Node.js test runner, gồm **35 bài**, kiểm tra:

- Chấm bài test chuyên môn và kỹ năng mềm, kể cả khi bỏ qua giữa chừng
- Đáp án không lộ ra trình duyệt
- Phân tích hồ sơ, điểm 6 tiêu chí, sinh lộ trình theo ngày nộp hồ sơ
- Chuỗi lửa theo ngày trên máy người dùng
- API đăng ký, đăng nhập (cả Google), hồ sơ, nhiệm vụ, AI Coach trả lời dạng luồng
- Dữ liệu gửi cho AI không chứa thông tin định danh; câu trả lời của AI được kiểm tra hợp lệ

---

## 11. Bảo mật và dữ liệu

- Mật khẩu băm bằng **bcrypt**; phiên đăng nhập dùng **JWT**.
- Đăng nhập Google được **xác minh phía máy chủ** (kiểm tra token thuộc đúng `GOOGLE_CLIENT_ID`).
- Đáp án bài test **không bao giờ gửi tới trình duyệt** trước khi chấm.
- Khóa bí mật nằm trong **biến môi trường** trên Vercel, không có trong mã nguồn.
- Dữ liệu người dùng (hồ sơ, điểm, tiến độ) lưu trong Redis của nhóm; không chia sẻ cho bên thứ ba. Khi bật Live AI, câu hỏi và dữ liệu học tập liên quan (điểm, kỹ năng, lộ trình) được gửi tới Anthropic để tạo câu trả lời; **không gửi tên, email hay thông tin định danh** (có bài kiểm thử riêng cho điều này).

---

## 12. Giới hạn và hướng phát triển

**Giới hạn hiện tại**

- Nội dung bài học và câu hỏi mới tập trung vào các vị trí **CNTT**, trong khi 70% sinh viên khảo sát hướng tới lĩnh vực khác.
- Ngân hàng câu hỏi do nhóm biên soạn (có dùng AI hỗ trợ) và tự kiểm tra; cần thêm câu và được giảng viên duyệt.
- Điểm là công cụ định hướng, không phải bài thi chuẩn hóa hay dự đoán kết quả tuyển dụng.
- “Huấn luyện” AI ở đây là mở rộng kho kiến thức, cách hiểu câu hỏi và dữ liệu đưa vào Live AI; nhóm không huấn luyện lại mô hình ngôn ngữ.
- Đăng nhập và quên mật khẩu đọc toàn bộ danh sách tài khoản — phù hợp quy mô lớp học, demo vài trăm người.

**Hướng phát triển**

- Mở rộng sang Kinh doanh, Nhà hàng – Khách sạn, Khoa học, Marketing.
- Kết nối với **người trong ngành** để nhận phản hồi (nhu cầu 53% trong khảo sát).
- Luyện **phỏng vấn thử với AI**, chấm điểm từng câu trả lời.
- Tạo **CV có AI góp ý**, xuất PDF.
- **Nhắc học qua email** khi sắp mất chuỗi lửa.

---

## 13. Lịch sử phiên bản

| Phiên bản | Nội dung chính |
|---|---|
| **v6.x** | Giao diện theo mùa (Giáng sinh, Tết) tự đổi theo ngày; cảnh đăng nhập Giáng sinh với tuyết rơi, ông già Noel, người tuyết; hiệu ứng chúc mừng; ông già Noel thả quà kèm câu động lực song ngữ; bài test chia hai phần rõ ràng, lưu bài làm dở, bỏ qua và chấm phần đã làm; huy hiệu chuỗi lửa; bố cục canh giữa trên màn hình rộng. |
| **v6** | Đăng nhập Google; bài test thay cho tự chấm; lộ trình từ hôm nay đến ngày nộp hồ sơ; bài học có link và 20 câu ôn tập; AI Coach vẽ biểu đồ trong chat; chuỗi lửa; thiết kế lại Hồ sơ & cài đặt; đổi tên VNUK CareerBridge → **CareerBridge**. |
| **v5.1** | Phiên bản Next.js đầu tiên. |

---

## 14. Làm việc nhóm

- Tạo nhánh riêng: `git checkout -b ten-tinh-nang`, commit, push, mở **Pull Request** vào `main`.
- Chạy `npm test` trước khi mở Pull Request.
- Không commit `node_modules/`, `.env.local`, `data/`.

---

*Đồ án học tập của nhóm CareerBridge — Viện Nghiên cứu và Đào tạo Việt – Anh (VNUK), Đại học Đà Nẵng, dưới sự hướng dẫn của giảng viên Đặng Đức Long.*
