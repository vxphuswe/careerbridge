// Bilingual content catalogue. English names are stable IDs (stored in the database and
// used by the AI); every entry carries Vietnamese text so the client never has to guess.
// kind drives the overall readiness chart: technical | english | career.
const S = (vi, en, viDesc, tasks, kind = 'technical', aliases = []) => ({ vi, desc: { en, vi: viDesc }, tasks, kind, aliases });
const bi = (en, vi) => ({ en, vi });

export const SKILLS = {
  // ── Stage 1: foundation skills for an internship ──
  "HTML & CSS": S("HTML & CSS", "Build semantic pages, use Flexbox/Grid, and make layouts responsive.", "Tạo trang HTML ngữ nghĩa, sử dụng Flexbox/Grid và xây dựng bố cục tương thích nhiều màn hình.", [
    ["Review semantic HTML and build a page skeleton", "Ôn HTML ngữ nghĩa và dựng khung trang"],
    ["Practise Flexbox with a card layout", "Luyện Flexbox qua bố cục thẻ"],
    ["Recreate a small responsive section", "Dựng lại một khu vực responsive nhỏ"],
    ["Polish spacing, colour, and typography", "Tinh chỉnh khoảng cách, màu sắc và kiểu chữ"],
    ["Check accessibility and mobile behaviour", "Kiểm tra khả năng truy cập và hiển thị trên điện thoại"]], "technical", ["html", "css"]),
  "JavaScript": S("JavaScript", "Practice variables, functions, arrays, objects, and DOM interactions.", "Luyện tập biến, hàm, mảng, object và tương tác với DOM.", [
    ["Practise variables, functions, and conditions", "Luyện biến, hàm và câu điều kiện"],
    ["Solve three array or string exercises", "Giải ba bài tập về mảng hoặc chuỗi"],
    ["Build a small DOM interaction", "Tạo một tương tác DOM nhỏ"],
    ["Refactor repeated code into functions", "Tách phần mã lặp lại thành các hàm"],
    ["Explain one JavaScript concept in your own words", "Giải thích một khái niệm JavaScript bằng lời của bạn"]], "technical", ["javascript", "js"]),
  "Git & GitHub": S("Git & GitHub", "Create a repository, commit small changes, and write a useful README.", "Tạo repository, commit từng thay đổi nhỏ và viết README rõ ràng.", [
    ["Create a clean repository and first commit", "Tạo repository gọn gàng và commit đầu tiên"],
    ["Practise branching and merging", "Luyện tạo nhánh và hợp nhất nhánh"],
    ["Write a project README", "Viết README cho dự án"],
    ["Review commit messages and repository structure", "Rà soát thông điệp commit và cấu trúc repository"]], "technical", ["git", "github"]),
  "Responsive UI": S("Giao diện responsive", "Rebuild a reference screen and test it on mobile, tablet, and desktop.", "Dựng lại một giao diện tham khảo và kiểm thử trên điện thoại, tablet, laptop.", [
    ["Test a layout at mobile width", "Kiểm tra bố cục ở chiều rộng điện thoại"],
    ["Build a responsive navigation pattern", "Xây dựng kiểu điều hướng responsive"],
    ["Fix overflow and spacing issues", "Sửa lỗi tràn nội dung và khoảng cách"],
    ["Compare the page on tablet and desktop", "So sánh giao diện trên tablet và máy tính"]], "technical", ["responsive", "responsive design"]),
  "Portfolio project": S("Dự án portfolio", "Ship one small, polished project that demonstrates your fundamentals.", "Hoàn thiện một dự án nhỏ, chỉn chu để thể hiện kiến thức nền tảng.", [
    ["Define a small project’s scope", "Xác định phạm vi của một dự án nhỏ"],
    ["Build one core feature", "Xây dựng một tính năng cốt lõi"],
    ["Improve one detail and test it", "Cải thiện một chi tiết và kiểm thử"],
    ["Write a short project case study", "Viết case study ngắn cho dự án"]], "career", ["portfolio"]),
  "Technical English": S("Tiếng Anh chuyên ngành", "Read documentation and explain one technical concept in English.", "Đọc tài liệu và giải thích một khái niệm kỹ thuật bằng tiếng Anh.", [
    ["Read a short technical article", "Đọc một bài viết kỹ thuật ngắn"],
    ["Learn and use five role-related terms", "Học và sử dụng năm thuật ngữ liên quan đến vị trí"],
    ["Explain a concept aloud in English", "Giải thích một khái niệm bằng tiếng Anh thành lời"],
    ["Write a short summary of what you learned", "Viết tóm tắt ngắn về điều bạn đã học"]], "english", ["english", "ielts", "toeic", "tiếng anh", "tieng anh"]),
  "Interview practice": S("Luyện phỏng vấn", "Practise explaining your decisions and solving a beginner coding task.", "Luyện giải thích quyết định kỹ thuật và giải một bài lập trình cơ bản.", [
    ["Answer “Tell me about yourself”", "Trả lời câu hỏi “Hãy giới thiệu về bản thân”"],
    ["Practise one role-related question", "Luyện trả lời một câu hỏi chuyên môn"],
    ["Explain a project and its trade-offs", "Giải thích một dự án và các đánh đổi khi thực hiện"],
    ["Review a common behavioural question", "Ôn tập một câu hỏi hành vi thường gặp"]], "career", []),
  "Programming fundamentals": S("Nền tảng lập trình", "Practise problem solving, functions, arrays, objects, and error handling.", "Luyện giải quyết vấn đề, hàm, mảng, object và xử lý lỗi.", [
    ["Solve two small logic exercises", "Giải hai bài tập logic nhỏ"],
    ["Practise functions and edge cases", "Luyện hàm và các trường hợp biên"],
    ["Refactor a previous solution", "Tái cấu trúc một lời giải trước đó"],
    ["Explain your solution step by step", "Giải thích lời giải theo từng bước"]], "technical", ["programming", "java", "python", "c++", "lập trình"]),
  "REST APIs": S("REST API", "Design and test endpoints with clear request and response formats.", "Thiết kế và kiểm thử endpoint với định dạng request/response rõ ràng.", [
    ["Sketch an endpoint and its response", "Phác thảo endpoint và dữ liệu phản hồi"],
    ["Test success and error responses", "Kiểm thử phản hồi thành công và lỗi"],
    ["Add input validation to a route", "Thêm kiểm tra dữ liệu đầu vào cho route"],
    ["Document an API example", "Viết tài liệu cho một ví dụ API"]], "technical", ["api", "rest"]),
  "Databases & SQL": S("Cơ sở dữ liệu & SQL", "Model a small database and practise SELECT, JOIN, INSERT, and UPDATE.", "Thiết kế cơ sở dữ liệu nhỏ và luyện SELECT, JOIN, INSERT, UPDATE.", [
    ["Practise SELECT, WHERE, and ORDER BY", "Luyện SELECT, WHERE và ORDER BY"],
    ["Write a GROUP BY query", "Viết truy vấn GROUP BY"],
    ["Practise a JOIN with two tables", "Luyện JOIN giữa hai bảng"],
    ["Design a simple relational schema", "Thiết kế lược đồ quan hệ đơn giản"]], "technical", ["sql", "database", "mysql", "postgres"]),
  "Testing & debugging": S("Kiểm thử & gỡ lỗi", "Write test cases and trace errors systematically.", "Viết test case và lần theo lỗi có hệ thống.", [
    ["Reproduce a bug and note the steps", "Tái hiện lỗi và ghi lại các bước"],
    ["Write test cases for a function", "Viết test case cho một hàm"],
    ["Trace an error using logs", "Lần theo lỗi bằng log"],
    ["Fix an edge case and verify it", "Sửa trường hợp biên và xác minh kết quả"]], "technical", []),
  "Excel / spreadsheets": S("Excel / bảng tính", "Clean a dataset and use formulas, sorting, and pivot tables.", "Làm sạch dữ liệu và sử dụng công thức, sắp xếp, pivot table.", [
    ["Clean a small sample dataset", "Làm sạch một bộ dữ liệu mẫu nhỏ"],
    ["Practise lookup and conditional formulas", "Luyện hàm tra cứu và công thức điều kiện"],
    ["Create a pivot table", "Tạo pivot table"],
    ["Summarise three useful data points", "Tóm tắt ba điểm dữ liệu hữu ích"]], "technical", ["excel", "spreadsheet"]),
  "SQL": S("SQL", "Practise filtering, grouping, joins, and basic aggregations.", "Luyện lọc dữ liệu, nhóm, join và các phép tổng hợp cơ bản.", [
    ["Practise filtering and sorting data", "Luyện lọc và sắp xếp dữ liệu"],
    ["Write an aggregate query", "Viết truy vấn tổng hợp"],
    ["Join two related tables", "Join hai bảng có liên quan"],
    ["Explain a query result in plain language", "Giải thích kết quả truy vấn bằng ngôn ngữ dễ hiểu"]], "technical", ["sql"]),
  "Python for data": S("Python cho dữ liệu", "Load and explore a dataset with pandas.", "Đọc và khám phá bộ dữ liệu bằng pandas.", [
    ["Load a CSV into pandas", "Đọc tệp CSV bằng pandas"],
    ["Inspect missing values and types", "Kiểm tra giá trị thiếu và kiểu dữ liệu"],
    ["Group data and calculate a metric", "Nhóm dữ liệu và tính một chỉ số"],
    ["Write a short notebook summary", "Viết phần tổng kết ngắn trong notebook"]], "technical", ["python", "pandas"]),
  "Data visualisation": S("Trực quan hóa dữ liệu", "Build a concise chart or dashboard and explain the insight.", "Tạo biểu đồ hoặc dashboard ngắn gọn và giải thích insight.", [
    ["Choose the right chart for one question", "Chọn biểu đồ phù hợp cho một câu hỏi"],
    ["Create a chart with clear labels", "Tạo biểu đồ có nhãn rõ ràng"],
    ["Write a one-sentence insight", "Viết insight trong một câu"],
    ["Simplify a cluttered visual", "Đơn giản hóa hình ảnh trực quan rối mắt"]], "technical", ["visualization", "visualisation", "tableau", "power bi", "trực quan"]),
  "Portfolio case study": S("Case study portfolio", "Write a short case study that connects data to a decision.", "Viết case study ngắn kết nối dữ liệu với một quyết định.", [
    ["Define the case-study problem", "Xác định vấn đề của case study"],
    ["Show the approach and key decisions", "Trình bày cách tiếp cận và các quyết định chính"],
    ["Add a result or lesson learned", "Bổ sung kết quả hoặc bài học rút ra"],
    ["Edit the story for clarity", "Chỉnh sửa câu chuyện để dễ hiểu hơn"]], "career", []),
  "Design fundamentals": S("Nền tảng thiết kế", "Practise hierarchy, spacing, alignment, and typography.", "Luyện về phân cấp thị giác, khoảng cách, căn chỉnh và kiểu chữ.", [
    ["Review spacing and visual hierarchy", "Xem lại khoảng cách và phân cấp thị giác"],
    ["Create a simple type scale", "Tạo hệ thống cỡ chữ đơn giản"],
    ["Compare two layout alternatives", "So sánh hai phương án bố cục"],
    ["Audit a screen for consistency", "Kiểm tra tính nhất quán của một màn hình"]], "technical", ["typography", "layout", "bố cục"]),
  "Figma workflow": S("Quy trình Figma", "Create a small component set and reusable styles.", "Tạo bộ component nhỏ và style có thể tái sử dụng.", [
    ["Create reusable colour and text styles", "Tạo style màu sắc và văn bản có thể tái sử dụng"],
    ["Build three reusable components", "Tạo ba component có thể tái sử dụng"],
    ["Practise auto layout", "Luyện Auto Layout"],
    ["Organise a small design file", "Sắp xếp một tệp thiết kế nhỏ"]], "technical", ["figma"]),
  "User research": S("Nghiên cứu người dùng", "Write interview questions and summarise user needs.", "Soạn câu hỏi phỏng vấn và tóm tắt nhu cầu người dùng.", [
    ["Write five open-ended questions", "Viết năm câu hỏi mở"],
    ["Map a user journey", "Lập bản đồ hành trình người dùng"],
    ["Summarise pain points into themes", "Nhóm các vấn đề người dùng thành chủ đề"],
    ["Turn one insight into a design opportunity", "Chuyển một insight thành cơ hội thiết kế"]], "technical", ["user research", "user interview", "nghiên cứu người dùng"]),
  "Prototyping": S("Tạo prototype", "Build a clickable flow and test it with another person.", "Tạo luồng prototype có thể bấm và kiểm thử với người khác.", [
    ["Create a simple clickable flow", "Tạo luồng tương tác có thể bấm"],
    ["Add a meaningful interaction state", "Thêm trạng thái tương tác có ý nghĩa"],
    ["Test the flow with a peer", "Kiểm thử luồng với một người bạn"],
    ["Note one improvement from feedback", "Ghi lại một cải tiến từ phản hồi"]], "technical", ["prototype", "prototyping"]),
  "Presentation skills": S("Kỹ năng thuyết trình", "Walk through one design decision clearly.", "Trình bày rõ ràng một quyết định thiết kế.", [
    ["Explain one decision in under two minutes", "Giải thích một quyết định trong chưa đầy hai phút"],
    ["Practise a concise project walkthrough", "Luyện giới thiệu dự án ngắn gọn"],
    ["Record and review a short explanation", "Ghi âm và xem lại phần giải thích ngắn"],
    ["Prepare an answer to a follow-up question", "Chuẩn bị câu trả lời cho câu hỏi tiếp nối"]], "career", []),
  "Role fundamentals": S("Kiến thức nền tảng của vị trí", "Review the core concepts most often used in your target role.", "Ôn tập các khái niệm cốt lõi thường dùng ở vị trí mục tiêu.", [
    ["Read a beginner-friendly role overview", "Đọc bài tổng quan dễ hiểu về vị trí"],
    ["List the key concepts in a job post", "Liệt kê khái niệm chính trong tin tuyển dụng"],
    ["Practise one foundational exercise", "Luyện một bài tập nền tảng"],
    ["Summarise what you learned", "Tóm tắt những gì bạn đã học"]], "technical", []),
  "Practical project": S("Dự án thực hành", "Create a small piece of work that proves one relevant skill.", "Tạo một sản phẩm nhỏ thể hiện một kỹ năng liên quan.", [
    ["Choose a small real-world problem", "Chọn một vấn đề nhỏ trong thực tế"],
    ["Make a first working version", "Tạo phiên bản đầu tiên có thể hoạt động"],
    ["Get feedback and improve one detail", "Xin phản hồi và cải thiện một chi tiết"],
    ["Document the outcome", "Ghi lại kết quả thực hiện"]], "technical", []),
  "Professional communication": S("Giao tiếp trong công việc", "Explain your process and ask clear questions when you get stuck.", "Giải thích quy trình làm việc và đặt câu hỏi rõ ràng khi gặp khó khăn.", [
    ["Write a clear progress update", "Viết cập nhật tiến độ rõ ràng"],
    ["Practise asking a specific technical question", "Luyện đặt một câu hỏi kỹ thuật cụ thể"],
    ["Explain a task in three simple steps", "Giải thích một nhiệm vụ bằng ba bước đơn giản"],
    ["Reflect on one communication improvement", "Tự đánh giá một điểm cần cải thiện khi giao tiếp"]], "career", ["giao tiếp", "communication"]),
  "CV & portfolio": S("CV & portfolio", "Turn one experience or project into a clear, evidence-based bullet.", "Chuyển một trải nghiệm hoặc dự án thành gạch đầu dòng rõ ràng, có minh chứng.", [
    ["Review one CV bullet for clear evidence", "Rà soát một gạch đầu dòng CV để có minh chứng rõ ràng"],
    ["Collect project links and outcomes", "Tập hợp liên kết dự án và kết quả đạt được"],
    ["Tailor a short profile summary", "Điều chỉnh phần tóm tắt hồ sơ cho phù hợp"],
    ["Improve the structure of a portfolio page", "Cải thiện cấu trúc trang portfolio"]], "career", []),
  // ── Stage 2: advanced skills (Fresher → Junior) ──
  TypeScript: S('TypeScript', 'Add types to JavaScript projects so bugs are caught before running the code.', 'Thêm kiểu dữ liệu cho dự án JavaScript để bắt lỗi trước khi chạy.', [
    ['Type the props and state of one component', 'Khai báo kiểu cho props và state của một component'],
    ['Model API responses with interfaces', 'Mô tả dữ liệu API bằng interface'],
    ['Fix every error after turning on strict mode', 'Bật strict mode và sửa hết lỗi'],
    ['Write a generic utility function', 'Viết một hàm tiện ích dùng generic']], 'technical', ['typescript', 'ts']),
  'React in depth': S('React chuyên sâu', 'Structure a real React app: hooks, state management, routing and data fetching.', 'Tổ chức ứng dụng React thực tế: hooks, quản lý state, routing và gọi dữ liệu.', [
    ['Extract a custom hook from repeated logic', 'Tách logic lặp lại thành custom hook'],
    ['Handle loading, error and empty states', 'Xử lý trạng thái đang tải, lỗi và rỗng'],
    ['Add routing with protected pages', 'Thêm routing có trang yêu cầu đăng nhập'],
    ['Profile and remove an unnecessary re-render', 'Đo và loại bỏ một lần render thừa']], 'technical', ['react', 'hooks']),
  'Frontend testing': S('Kiểm thử frontend', 'Write unit and component tests so changes do not break the interface.', 'Viết unit test và test component để thay đổi không làm hỏng giao diện.', [
    ['Write unit tests for a pure function', 'Viết unit test cho một hàm thuần'],
    ['Test a component with user events', 'Test một component bằng thao tác người dùng'],
    ['Mock an API call in a test', 'Giả lập lời gọi API trong test'],
    ['Add tests to a bug you fixed', 'Thêm test cho một lỗi bạn đã sửa']], 'technical', ['jest', 'vitest', 'testing library']),
  'Web performance & accessibility': S('Hiệu năng & khả năng truy cập web', 'Measure Core Web Vitals and meet basic WCAG accessibility rules.', 'Đo Core Web Vitals và đáp ứng các quy tắc truy cập WCAG cơ bản.', [
    ['Run Lighthouse and fix the top issue', 'Chạy Lighthouse và sửa lỗi lớn nhất'],
    ['Lazy-load images and split a bundle', 'Tải ảnh lười và chia nhỏ bundle'],
    ['Check colour contrast and keyboard navigation', 'Kiểm tra độ tương phản màu và điều hướng bằng bàn phím'],
    ['Add labels and ARIA where needed', 'Thêm nhãn và ARIA ở chỗ cần thiết']], 'technical', ['lighthouse', 'accessibility', 'a11y', 'wcag']),
  'Deployment & CI': S('Triển khai & CI', 'Deploy a frontend automatically on every push with checks that must pass.', 'Tự động triển khai frontend mỗi lần push, kèm các bước kiểm tra bắt buộc.', [
    ['Deploy a project to Vercel or Netlify', 'Triển khai dự án lên Vercel hoặc Netlify'],
    ['Add a GitHub Actions workflow that runs tests', 'Thêm workflow GitHub Actions chạy test'],
    ['Use environment variables safely', 'Dùng biến môi trường an toàn'],
    ['Add a status badge and deployment notes to the README', 'Thêm badge trạng thái và hướng dẫn triển khai vào README']], 'technical', ['ci', 'cd', 'github actions', 'vercel', 'netlify']),
  'Team workflow': S('Quy trình làm việc nhóm', 'Work like a real team: pull requests, code review, issues and Agile ceremonies.', 'Làm việc như một đội thật: pull request, review code, issue và các buổi Agile.', [
    ['Open a pull request with a clear description', 'Mở pull request có mô tả rõ ràng'],
    ['Review a teammate’s code with 3 useful comments', 'Review code của bạn cùng nhóm với 3 góp ý hữu ích'],
    ['Break a feature into issues with estimates', 'Chia một tính năng thành các issue có ước lượng'],
    ['Write a short sprint retrospective', 'Viết tổng kết ngắn sau một sprint']], 'career', ['pull request', 'code review', 'agile', 'scrum']),
  'Professional English': S('Tiếng Anh chuyên nghiệp', 'Join meetings, write tickets and present your work in English.', 'Tham gia họp, viết ticket và trình bày công việc bằng tiếng Anh.', [
    ['Write a stand-up update in English', 'Viết cập nhật stand-up bằng tiếng Anh'],
    ['Describe a bug in an English issue', 'Mô tả một lỗi trong issue bằng tiếng Anh'],
    ['Present a feature demo in English for 3 minutes', 'Trình bày demo tính năng bằng tiếng Anh trong 3 phút'],
    ['Read an RFC or design doc and summarise it', 'Đọc một tài liệu thiết kế và tóm tắt lại']], 'english', ['english', 'ielts', 'toeic', 'tiếng anh']),
  'Docker & deployment': S('Docker & triển khai', 'Package an app in containers and run it the same way everywhere.', 'Đóng gói ứng dụng bằng container để chạy giống nhau ở mọi nơi.', [
    ['Write a Dockerfile for your API', 'Viết Dockerfile cho API của bạn'],
    ['Run the API and a database with docker compose', 'Chạy API và database bằng docker compose'],
    ['Deploy a container to a free cloud host', 'Triển khai container lên một dịch vụ cloud miễn phí'],
    ['Add health checks and logs', 'Thêm health check và log']], 'technical', ['docker', 'container', 'kubernetes']),
  'Authentication & security': S('Xác thực & bảo mật', 'Protect users with hashed passwords, tokens, roles and OWASP basics.', 'Bảo vệ người dùng bằng băm mật khẩu, token, phân quyền và kiến thức OWASP cơ bản.', [
    ['Hash passwords and add login with JWT', 'Băm mật khẩu và thêm đăng nhập bằng JWT'],
    ['Add role-based access to one route', 'Thêm phân quyền theo vai trò cho một route'],
    ['Validate input and prevent SQL injection', 'Kiểm tra đầu vào và chống SQL injection'],
    ['Review your API against the OWASP Top 10', 'Rà soát API theo OWASP Top 10']], 'technical', ['jwt', 'oauth', 'security', 'bảo mật']),
  'Database design & performance': S('Thiết kế & tối ưu cơ sở dữ liệu', 'Design normalised schemas, use indexes and transactions, read query plans.', 'Thiết kế lược đồ chuẩn hóa, dùng index và transaction, đọc kế hoạch truy vấn.', [
    ['Draw an ER diagram for a real feature', 'Vẽ sơ đồ ER cho một tính năng thật'],
    ['Add an index and compare EXPLAIN output', 'Thêm index và so sánh kết quả EXPLAIN'],
    ['Wrap a multi-step update in a transaction', 'Gói một cập nhật nhiều bước trong transaction'],
    ['Add pagination to a large query', 'Thêm phân trang cho truy vấn lớn']], 'technical', ['index', 'transaction', 'postgres', 'mysql']),
  'Automated testing & CI': S('Kiểm thử tự động & CI', 'Cover your API with unit and integration tests that run on every push.', 'Phủ API bằng unit test và integration test chạy mỗi lần push.', [
    ['Write integration tests for two endpoints', 'Viết integration test cho hai endpoint'],
    ['Use a test database or mocks', 'Dùng database riêng cho test hoặc giả lập'],
    ['Run tests in GitHub Actions', 'Chạy test trên GitHub Actions'],
    ['Measure coverage and test one gap', 'Đo độ phủ và viết test cho một chỗ còn thiếu']], 'technical', ['integration test', 'github actions', 'coverage']),
  'System design basics': S('Thiết kế hệ thống cơ bản', 'Explain how a web system scales: layers, caching, queues and trade-offs.', 'Giải thích cách một hệ thống web mở rộng: các tầng, cache, hàng đợi và đánh đổi.', [
    ['Draw the architecture of an app you use', 'Vẽ kiến trúc của một ứng dụng bạn hay dùng'],
    ['Add caching to a slow endpoint', 'Thêm cache cho một endpoint chậm'],
    ['Explain when to use a message queue', 'Giải thích khi nào dùng hàng đợi tin nhắn'],
    ['Design a URL shortener on one page', 'Thiết kế hệ thống rút gọn link trên một trang']], 'technical', ['system design', 'cache', 'redis', 'microservice']),
  'Statistics for analysis': S('Thống kê cho phân tích', 'Use descriptive statistics, distributions and A/B tests correctly.', 'Dùng đúng thống kê mô tả, phân phối và kiểm định A/B.', [
    ['Describe a dataset with mean, median and spread', 'Mô tả dữ liệu bằng trung bình, trung vị và độ phân tán'],
    ['Spot outliers and decide what to do', 'Phát hiện giá trị ngoại lai và quyết định cách xử lý'],
    ['Run a simple A/B test calculation', 'Tính toán một bài kiểm định A/B đơn giản'],
    ['Explain correlation vs causation with an example', 'Giải thích tương quan khác nhân quả bằng ví dụ']], 'technical', ['statistics', 'thống kê', 'a/b test']),
  'Advanced SQL': S('SQL nâng cao', 'Write window functions, CTEs and efficient queries for real reports.', 'Viết window function, CTE và truy vấn hiệu quả cho báo cáo thật.', [
    ['Rewrite a nested query as a CTE', 'Viết lại truy vấn lồng bằng CTE'],
    ['Rank rows with a window function', 'Xếp hạng dữ liệu bằng window function'],
    ['Build a monthly retention query', 'Viết truy vấn tỷ lệ giữ chân theo tháng'],
    ['Optimise a slow query with an index', 'Tối ưu truy vấn chậm bằng index']], 'technical', ['window function', 'cte']),
  'BI dashboards': S('Dashboard BI', 'Build interactive dashboards in Power BI or Looker Studio that answer business questions.', 'Xây dashboard tương tác bằng Power BI hoặc Looker Studio để trả lời câu hỏi kinh doanh.', [
    ['Define 3 KPIs with a stakeholder question', 'Xác định 3 KPI từ một câu hỏi của người dùng'],
    ['Build a one-page dashboard', 'Dựng một dashboard một trang'],
    ['Add filters and drill-down', 'Thêm bộ lọc và xem chi tiết'],
    ['Write a short guide for dashboard users', 'Viết hướng dẫn ngắn cho người dùng dashboard']], 'technical', ['power bi', 'tableau', 'looker', 'dashboard']),
  'Data cleaning pipelines': S('Quy trình làm sạch dữ liệu', 'Automate data cleaning so the same steps run reliably every time.', 'Tự động hóa việc làm sạch dữ liệu để các bước chạy ổn định mỗi lần.', [
    ['Turn notebook steps into reusable functions', 'Chuyển các bước trong notebook thành hàm dùng lại'],
    ['Handle missing values and duplicates consistently', 'Xử lý nhất quán giá trị thiếu và trùng lặp'],
    ['Validate data types and ranges', 'Kiểm tra kiểu và khoảng giá trị dữ liệu'],
    ['Schedule a script to refresh data', 'Lập lịch cho script làm mới dữ liệu']], 'technical', ['etl', 'pipeline', 'pandas']),
  'Machine learning basics': S('Machine learning cơ bản', 'Train, evaluate and explain a simple model with scikit-learn.', 'Huấn luyện, đánh giá và giải thích một mô hình đơn giản bằng scikit-learn.', [
    ['Split data into train and test sets', 'Chia dữ liệu thành tập huấn luyện và kiểm tra'],
    ['Train a regression or classification model', 'Huấn luyện mô hình hồi quy hoặc phân loại'],
    ['Evaluate with the right metric', 'Đánh giá bằng chỉ số phù hợp'],
    ['Explain which features matter most', 'Giải thích đặc trưng nào quan trọng nhất']], 'technical', ['machine learning', 'scikit', 'sklearn', 'ml', 'ai']),
  'Data storytelling': S('Kể chuyện bằng dữ liệu', 'Turn analysis into a clear recommendation people can act on.', 'Biến phân tích thành khuyến nghị rõ ràng để người khác hành động.', [
    ['Write the one-sentence answer first', 'Viết câu trả lời một câu trước tiên'],
    ['Build a 5-slide story from one analysis', 'Dựng câu chuyện 5 slide từ một phân tích'],
    ['Remove chart clutter and highlight one point', 'Bỏ chi tiết thừa trên biểu đồ và nhấn mạnh một điểm'],
    ['Present to a non-technical friend', 'Trình bày cho một người không chuyên']], 'career', ['storytelling', 'presentation']),
  'Design systems': S('Design system', 'Build tokens, components and documentation that a team can reuse.', 'Xây token, component và tài liệu để cả nhóm dùng lại.', [
    ['Define colour, type and spacing tokens', 'Định nghĩa token màu, chữ và khoảng cách'],
    ['Build components with variants', 'Tạo component có nhiều biến thể'],
    ['Document usage rules for one component', 'Viết quy tắc sử dụng cho một component'],
    ['Audit a product for inconsistencies', 'Rà soát sản phẩm để tìm chỗ không nhất quán']], 'technical', ['design system', 'tokens', 'component']),
  'Usability testing': S('Kiểm thử khả dụng', 'Plan and run usability tests, then turn findings into fixes.', 'Lên kế hoạch và chạy kiểm thử khả dụng, rồi biến phát hiện thành cải tiến.', [
    ['Write a test plan with 3 tasks', 'Viết kế hoạch test với 3 nhiệm vụ'],
    ['Run a test with 3 people', 'Chạy kiểm thử với 3 người'],
    ['Rate issues by severity', 'Xếp hạng vấn đề theo mức độ nghiêm trọng'],
    ['Redesign the top issue', 'Thiết kế lại vấn đề quan trọng nhất']], 'technical', ['usability', 'user testing']),
  'Interaction & motion': S('Tương tác & chuyển động', 'Design micro-interactions and motion that explain, not decorate.', 'Thiết kế vi tương tác và chuyển động để giải thích, không chỉ trang trí.', [
    ['Design hover, pressed and loading states', 'Thiết kế trạng thái hover, nhấn và đang tải'],
    ['Prototype a transition with smart animate', 'Làm prototype chuyển cảnh bằng smart animate'],
    ['Define motion duration and easing rules', 'Đặt quy tắc thời lượng và easing cho chuyển động'],
    ['Respect reduced-motion preferences', 'Tôn trọng tùy chọn giảm chuyển động']], 'technical', ['animation', 'motion', 'interaction']),
  'Accessibility in design': S('Thiết kế cho mọi người dùng', 'Design screens that work for people with different abilities.', 'Thiết kế màn hình phù hợp với người dùng có khả năng khác nhau.', [
    ['Check contrast for every text style', 'Kiểm tra độ tương phản cho mọi kiểu chữ'],
    ['Design visible focus states', 'Thiết kế trạng thái focus dễ thấy'],
    ['Annotate reading order and labels', 'Ghi chú thứ tự đọc và nhãn'],
    ['Test a flow with a screen reader', 'Thử một luồng bằng trình đọc màn hình']], 'technical', ['accessibility', 'wcag']),
  'Developer handoff': S('Bàn giao cho lập trình viên', 'Hand designs to developers with specs, states and edge cases.', 'Bàn giao thiết kế cho lập trình viên kèm thông số, trạng thái và trường hợp biên.', [
    ['Prepare a spec with spacing and tokens', 'Chuẩn bị thông số khoảng cách và token'],
    ['Design empty, error and long-text states', 'Thiết kế trạng thái rỗng, lỗi và chữ dài'],
    ['Review a built screen against the design', 'Đối chiếu màn hình đã làm với thiết kế'],
    ['Write acceptance criteria for a feature', 'Viết tiêu chí nghiệm thu cho một tính năng']], 'career', ['handoff', 'dev mode']),
  'Product thinking': S('Tư duy sản phẩm', 'Connect design decisions to user problems, metrics and business goals.', 'Gắn quyết định thiết kế với vấn đề người dùng, chỉ số và mục tiêu kinh doanh.', [
    ['Write a problem statement and success metric', 'Viết phát biểu vấn đề và chỉ số thành công'],
    ['Prioritise features with impact vs effort', 'Ưu tiên tính năng theo tác động và công sức'],
    ['Analyse a competitor’s onboarding', 'Phân tích luồng onboarding của đối thủ'],
    ['Propose an experiment to test an idea', 'Đề xuất một thử nghiệm để kiểm chứng ý tưởng']], 'career', ['product', 'metrics']),
  'Role specialisation': S('Chuyên sâu theo vị trí', 'Go one level deeper into the tools and methods of your chosen role.', 'Đi sâu thêm một bậc vào công cụ và phương pháp của vị trí đã chọn.', [
    ['Pick one advanced topic from real job posts', 'Chọn một chủ đề nâng cao từ tin tuyển dụng thật'],
    ['Complete a structured online module', 'Hoàn thành một học phần trực tuyến có cấu trúc'],
    ['Apply the topic in your project', 'Áp dụng chủ đề vào dự án của bạn'],
    ['Teach the topic to a classmate', 'Giảng lại chủ đề cho một bạn cùng lớp']], 'technical'),
  'Team project': S('Dự án nhóm', 'Deliver a project with others using real team practices.', 'Hoàn thành một dự án cùng người khác theo cách làm việc nhóm thật.', [
    ['Agree on roles and a weekly plan', 'Thống nhất vai trò và kế hoạch theo tuần'],
    ['Track work on a shared board', 'Theo dõi công việc trên bảng chung'],
    ['Run a short demo for feedback', 'Tổ chức demo ngắn để nhận góp ý'],
    ['Write what you learned as a team', 'Viết lại những gì cả nhóm học được']], 'career'),
  'Job applications': S('Ứng tuyển việc làm', 'Apply in a focused way: tailored CV, cover email, follow-up and tracking.', 'Ứng tuyển có trọng tâm: CV theo từng vị trí, email, theo dõi và nhắc lại.', [
    ['Tailor your CV to one job post', 'Chỉnh CV theo một tin tuyển dụng'],
    ['Write a short application email', 'Viết email ứng tuyển ngắn'],
    ['Track 10 applications in a sheet', 'Theo dõi 10 hồ sơ ứng tuyển trong bảng tính'],
    ['Ask for an informational chat on LinkedIn', 'Xin một buổi trò chuyện tìm hiểu trên LinkedIn']], 'career', ['cv', 'linkedin', 'apply'])
};

// ── Roles: stage 1 core skills, stage 2 advanced skills, projects and certificates ──
export const ROLES = [
  { id: 'web', match: /front.?end|\bweb\b|website|ui developer|\breact\b|html|css|giao diện web|lập trình web/i, title: bi('Frontend Developer', 'Lập trình viên Frontend'),
    core: ['HTML & CSS', 'JavaScript', 'Git & GitHub', 'Responsive UI', 'Portfolio project', 'Technical English', 'Interview practice'],
    advanced: ['TypeScript', 'React in depth', 'Frontend testing', 'Web performance & accessibility', 'Deployment & CI', 'Team workflow', 'Professional English'],
    projects: [bi('A dashboard app with login, charts and real API data, deployed with CI.', 'Ứng dụng dashboard có đăng nhập, biểu đồ và dữ liệu API thật, triển khai tự động.'), bi('Rebuild a well-known site’s landing page with a Lighthouse score above 90.', 'Dựng lại trang chủ của một website nổi tiếng với điểm Lighthouse trên 90.'), bi('Contribute one pull request to an open-source project.', 'Đóng góp một pull request cho dự án mã nguồn mở.')],
    certificates: [bi('freeCodeCamp: Front End Development Libraries', 'freeCodeCamp: Front End Development Libraries'), bi('Meta Front-End Developer (Coursera)', 'Meta Front-End Developer (Coursera)')] },
  { id: 'backend', match: /back.?end|software|developer|programmer|full.?stack|\bjava\b|\bnode\b|lập trình|phần mềm/i, title: bi('Backend Developer', 'Lập trình viên Backend'),
    core: ['Programming fundamentals', 'REST APIs', 'Databases & SQL', 'Git & GitHub', 'Testing & debugging', 'Portfolio project', 'Technical English', 'Interview practice'],
    advanced: ['Docker & deployment', 'Authentication & security', 'Database design & performance', 'Automated testing & CI', 'System design basics', 'Team workflow', 'Professional English'],
    projects: [bi('A booking API with login, roles, pagination and tests, deployed with Docker.', 'API đặt lịch có đăng nhập, phân quyền, phân trang và test, triển khai bằng Docker.'), bi('A URL shortener with caching and usage statistics.', 'Dịch vụ rút gọn link có cache và thống kê lượt dùng.'), bi('A small e-commerce backend with orders and transactions.', 'Backend thương mại điện tử nhỏ có đơn hàng và transaction.')],
    certificates: [bi('AWS Certified Cloud Practitioner', 'AWS Certified Cloud Practitioner'), bi('Oracle Java SE Foundations / Associate', 'Oracle Java SE Foundations / Associate')] },
  { id: 'data', match: /data|analy|phân tích|dữ liệu/i, title: bi('Data Analyst', 'Chuyên viên phân tích dữ liệu'),
    core: ['Excel / spreadsheets', 'SQL', 'Python for data', 'Data visualisation', 'Portfolio case study', 'Technical English', 'Interview practice'],
    advanced: ['Statistics for analysis', 'Advanced SQL', 'BI dashboards', 'Data cleaning pipelines', 'Machine learning basics', 'Data storytelling', 'Professional English'],
    projects: [bi('An end-to-end analysis of a public Vietnamese dataset with a Power BI dashboard.', 'Phân tích trọn vẹn một bộ dữ liệu công khai của Việt Nam kèm dashboard Power BI.'), bi('A customer retention or churn analysis with a clear recommendation.', 'Phân tích tỷ lệ giữ chân hoặc rời bỏ khách hàng với khuyến nghị rõ ràng.'), bi('A Kaggle notebook with a simple model and explanation.', 'Một notebook Kaggle có mô hình đơn giản và phần giải thích.')],
    certificates: [bi('Google Data Analytics (Coursera)', 'Google Data Analytics (Coursera)'), bi('Microsoft PL-300: Power BI Data Analyst', 'Microsoft PL-300: Power BI Data Analyst')] },
  { id: 'design', match: /design|ui.?ux|thiết kế/i, title: bi('UI/UX Designer', 'Thiết kế UI/UX'),
    core: ['Design fundamentals', 'Figma workflow', 'User research', 'Prototyping', 'Portfolio case study', 'Presentation skills', 'Technical English', 'Interview practice'],
    advanced: ['Design systems', 'Usability testing', 'Interaction & motion', 'Accessibility in design', 'Developer handoff', 'Product thinking', 'Professional English'],
    projects: [bi('Redesign a local app’s key flow with research and usability tests.', 'Thiết kế lại luồng chính của một ứng dụng Việt Nam, có nghiên cứu và kiểm thử.'), bi('A mini design system with documentation in Figma.', 'Một design system nhỏ kèm tài liệu trong Figma.'), bi('A case study that shows measurable impact of a design change.', 'Case study thể hiện tác động đo được của một thay đổi thiết kế.')],
    certificates: [bi('Google UX Design (Coursera)', 'Google UX Design (Coursera)'), bi('Interaction Design Foundation courses', 'Các khóa học của Interaction Design Foundation')] },
  { id: 'general', match: /.^/, title: bi('Entry-level role', 'Vị trí khởi đầu'),
    core: ['Role fundamentals', 'Practical project', 'Professional communication', 'Technical English', 'CV & portfolio', 'Interview practice'],
    advanced: ['Role specialisation', 'Team project', 'Professional English', 'Job applications', 'Team workflow'],
    projects: [bi('A real project for a club, family business or volunteer group.', 'Một dự án thật cho câu lạc bộ, cửa hàng gia đình hoặc nhóm tình nguyện.'), bi('A written case study of a problem you solved.', 'Một case study viết về vấn đề bạn đã giải quyết.')],
    certificates: [bi('A recognised certificate from a job post in your field', 'Một chứng chỉ được nhắc tới trong tin tuyển dụng của ngành bạn'), bi('IELTS / TOEIC to show English level', 'IELTS / TOEIC để chứng minh trình độ tiếng Anh')] }
];

export function roleFor(profile = {}) {
  // The target role is the strongest signal; the field of study is only a fallback.
  for (const text of [profile.targetRole || '', profile.major || '']) {
    const found = text.trim() && ROLES.find((role) => role.match.test(text));
    if (found) return found;
  }
  return ROLES.at(-1);
}

// ── Soft skills: AI cannot judge these from text, so they combine self rating, a rating from
// someone who has worked with the student, a behaviour checklist and written evidence. ──
const SOFT = (vi, en, viDesc, indicators, tasks) => ({ vi, desc: { en, vi: viDesc }, indicators: indicators.map(([e, v]) => bi(e, v)), tasks });
export const SOFT_SKILLS = {
  Teamwork: SOFT('Làm việc nhóm', 'Share work, support others and deliver together.', 'Chia việc, hỗ trợ người khác và cùng hoàn thành mục tiêu.', [
    ['I finish my part on time without being reminded', 'Mình hoàn thành phần việc đúng hạn mà không cần nhắc'],
    ['I help a teammate who is stuck', 'Mình hỗ trợ khi bạn cùng nhóm bị kẹt'],
    ['I accept decisions I disagreed with and still commit', 'Mình chấp nhận quyết định chung dù từng không đồng ý'],
    ['I give credit to others in front of the group', 'Mình ghi nhận đóng góp của người khác trước nhóm']], [
    ['Ask a teammate for honest feedback on your teamwork', 'Nhờ một bạn cùng nhóm góp ý thẳng thắn về cách bạn làm việc nhóm'],
    ['Write a short update on your part of a group project', 'Viết cập nhật ngắn về phần việc của bạn trong dự án nhóm'],
    ['Help one classmate solve a problem', 'Giúp một bạn cùng lớp giải quyết một vấn đề']]),
  Communication: SOFT('Giao tiếp', 'Explain ideas clearly, listen, and adapt to your audience.', 'Trình bày ý rõ ràng, lắng nghe và điều chỉnh theo người nghe.', [
    ['I explain a technical idea so non-experts understand', 'Mình giải thích ý kỹ thuật để người không chuyên hiểu được'],
    ['I summarise what others said before replying', 'Mình tóm tắt lại ý người khác trước khi trả lời'],
    ['I write clear messages and emails', 'Mình viết tin nhắn và email rõ ràng'],
    ['I present in front of a group without reading notes', 'Mình thuyết trình trước nhóm mà không đọc giấy']], [
    ['Explain your project to a friend in 2 minutes', 'Giải thích dự án của bạn cho một người bạn trong 2 phút'],
    ['Rewrite one long message to half its length', 'Viết lại một tin nhắn dài còn một nửa'],
    ['Record a 1-minute self-introduction and review it', 'Quay video tự giới thiệu 1 phút và xem lại']]),
  'Time management': SOFT('Quản lý thời gian', 'Plan, prioritise and meet deadlines without last-minute panic.', 'Lên kế hoạch, ưu tiên và kịp hạn mà không chạy nước rút.', [
    ['I plan my week in advance', 'Mình lên kế hoạch tuần trước'],
    ['I break big tasks into small steps with dates', 'Mình chia việc lớn thành bước nhỏ có hạn'],
    ['I rarely submit at the last minute', 'Mình hiếm khi nộp bài sát giờ'],
    ['I say no or renegotiate when I am overloaded', 'Mình biết từ chối hoặc xin điều chỉnh khi quá tải']], [
    ['Plan next week in 15-minute blocks', 'Lên kế hoạch tuần tới theo khối 15 phút'],
    ['Track how you spend one day', 'Ghi lại cách bạn dùng thời gian trong một ngày'],
    ['Finish one task two days before its deadline', 'Hoàn thành một việc trước hạn hai ngày']]),
  'Problem solving': SOFT('Giải quyết vấn đề', 'Break problems down, try options and learn from mistakes.', 'Chia nhỏ vấn đề, thử nhiều hướng và rút kinh nghiệm từ lỗi.', [
    ['I describe the problem before jumping to a fix', 'Mình mô tả rõ vấn đề trước khi sửa'],
    ['I try at least two approaches', 'Mình thử ít nhất hai cách'],
    ['I search and read docs before asking', 'Mình tự tìm và đọc tài liệu trước khi hỏi'],
    ['I write down what caused a mistake', 'Mình ghi lại nguyên nhân của lỗi']], [
    ['Solve one problem and write the steps you tried', 'Giải một vấn đề và ghi lại các bước đã thử'],
    ['Keep an error log for a week', 'Ghi sổ lỗi trong một tuần'],
    ['Explain a bug you fixed to a classmate', 'Giải thích cho bạn cùng lớp một lỗi bạn đã sửa']]),
  'Self-learning': SOFT('Tự học', 'Learn new tools on your own with a plan and real output.', 'Tự học công cụ mới có kế hoạch và sản phẩm cụ thể.', [
    ['I learn something new every week without being asked', 'Mỗi tuần mình tự học thêm điều mới'],
    ['I finish online courses I start', 'Mình học hết khóa học đã bắt đầu'],
    ['I turn what I learn into a small project', 'Mình biến điều đã học thành sản phẩm nhỏ'],
    ['I can explain what I learned to someone else', 'Mình giải thích lại được cho người khác']], [
    ['Learn one new tool and build a tiny demo', 'Học một công cụ mới và làm một demo nhỏ'],
    ['Write a one-page summary of a tutorial', 'Viết tóm tắt một trang cho một bài hướng dẫn'],
    ['Teach a 5-minute mini lesson to a friend', 'Dạy lại một bài ngắn 5 phút cho bạn']]),
  Adaptability: SOFT('Thích nghi', 'Stay effective when plans, tools or teams change.', 'Vẫn làm tốt khi kế hoạch, công cụ hay đội nhóm thay đổi.', [
    ['I stay calm when requirements change', 'Mình bình tĩnh khi yêu cầu thay đổi'],
    ['I pick up a new tool quickly when needed', 'Mình học nhanh công cụ mới khi cần'],
    ['I accept feedback and change my work', 'Mình tiếp nhận góp ý và sửa bài'],
    ['I work well with people unlike me', 'Mình làm việc tốt với người khác tính cách']], [
    ['Redo a piece of work using feedback', 'Làm lại một phần việc theo góp ý'],
    ['Try an unfamiliar tool for one task', 'Dùng một công cụ lạ cho một nhiệm vụ'],
    ['Write what you would do if a deadline moved forward', 'Viết cách bạn xử lý nếu hạn bị dời sớm']]),
  Responsibility: SOFT('Trách nhiệm', 'Own your work, admit mistakes and follow through.', 'Chịu trách nhiệm với công việc, nhận lỗi và làm đến cùng.', [
    ['I keep promises about deadlines', 'Mình giữ đúng cam kết về thời hạn'],
    ['I admit my mistakes and fix them', 'Mình thừa nhận và sửa lỗi của mình'],
    ['I tell people early when I will be late', 'Mình báo sớm khi sẽ trễ'],
    ['I check my work before handing it in', 'Mình tự kiểm tra trước khi nộp']], [
    ['Write a checklist and use it before submitting', 'Viết checklist và dùng nó trước khi nộp bài'],
    ['Follow up on a task you promised to do', 'Hoàn tất một việc bạn đã hứa làm'],
    ['Reflect on one mistake and what you changed', 'Nhìn lại một lỗi và điều bạn đã thay đổi']]),
  Initiative: SOFT('Chủ động', 'Spot what needs doing and act without waiting to be told.', 'Thấy việc cần làm và hành động mà không đợi giao.', [
    ['I suggest improvements, not only problems', 'Mình đề xuất cải tiến chứ không chỉ nêu vấn đề'],
    ['I ask questions early when unclear', 'Mình hỏi sớm khi chưa rõ'],
    ['I volunteer for tasks', 'Mình xung phong nhận việc'],
    ['I start side projects on my own', 'Mình tự bắt đầu dự án cá nhân']], [
    ['Propose one improvement to a club or class project', 'Đề xuất một cải tiến cho câu lạc bộ hoặc đồ án lớp'],
    ['Message one professional to ask for advice', 'Nhắn hỏi kinh nghiệm một người đi làm trong ngành'],
    ['Start a tiny side project this week', 'Bắt đầu một dự án cá nhân nhỏ trong tuần này']])
};
export const SOFT_NAMES = Object.keys(SOFT_SKILLS);
export const VERIFIER_ROLES = ['peer', 'lecturer', 'mentor', 'manager'];

// Where to keep growing after the roadmap: communities and a simple career ladder.
export const COMMUNITIES = [
  { name: 'roadmap.sh', url: 'https://roadmap.sh', note: bi('Step-by-step roadmaps for every role', 'Lộ trình từng bước cho mọi vị trí') },
  { name: 'Viblo', url: 'https://viblo.asia', note: bi('Vietnamese tech articles and Q&A', 'Bài viết và hỏi đáp kỹ thuật tiếng Việt') },
  { name: 'TopDev', url: 'https://topdev.vn', note: bi('IT jobs and salary reports in Vietnam', 'Việc làm IT và báo cáo lương tại Việt Nam') },
  { name: 'ITviec', url: 'https://itviec.com', note: bi('IT jobs and company reviews', 'Việc làm IT và đánh giá công ty') },
  { name: 'GitHub', url: 'https://github.com', note: bi('Open source to contribute to', 'Mã nguồn mở để đóng góp') },
  { name: 'LinkedIn', url: 'https://www.linkedin.com', note: bi('Network with people in your field', 'Kết nối với người trong ngành') }
];
export const CAREER_LADDER = [
  { id: 'intern', title: bi('Intern', 'Thực tập sinh'), months: bi('Now', 'Hiện tại'), focus: bi('Foundations, one project, learn to work in a team', 'Nền tảng, một dự án, học cách làm việc nhóm') },
  { id: 'fresher', title: bi('Fresher', 'Fresher'), months: bi('0–12 months', '0–12 tháng'), focus: bi('Deliver small features alone, read existing code', 'Tự làm tính năng nhỏ, đọc hiểu mã có sẵn') },
  { id: 'junior', title: bi('Junior', 'Junior'), months: bi('1–2 years', '1–2 năm'), focus: bi('Own features end to end, review others, pick a specialty', 'Làm trọn tính năng, review cho người khác, chọn hướng chuyên sâu') },
  { id: 'middle', title: bi('Middle', 'Middle'), months: bi('2–4 years', '2–4 năm'), focus: bi('Design solutions, mentor juniors', 'Thiết kế giải pháp, kèm cặp junior') }
];

// Flat English → Vietnamese map published at /api/meta so the client can translate
// skill names, descriptions and task titles produced by the server.
export function catalogTranslations() {
  const map = {};
  for (const [name, s] of Object.entries(SKILLS)) {
    map[name] = s.vi; map[s.desc.en] = s.desc.vi;
    for (const [en, vi] of s.tasks) map[en] = vi;
  }
  for (const [name, s] of Object.entries(SOFT_SKILLS)) {
    map[name] = s.vi; map[s.desc.en] = s.desc.vi;
    for (const [en, vi] of s.tasks) map[en] = vi;
  }
  for (const role of ROLES) map[role.title.en] = role.title.vi;
  map.Communication = 'Giao tiếp';
  return map;
}
