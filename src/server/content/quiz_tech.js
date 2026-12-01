// Question bank: 20 review questions per lesson topic. Each question is tagged with the catalogue
// skills it measures, so the same bank powers (1) the review quiz at the end of a topic and
// (2) the technical skill test that replaces self-rating.
// Format: [id, difficulty 1-3, 'Skill A|Skill B', question, [options…], index of the correct option, explanation]
// Options are shuffled per request and the answer key never leaves the server before grading.

const REST = 'REST APIs';
const SEC = 'Authentication & security';
const SYS = 'System design basics';
const DB = 'Databases & SQL|SQL';
const DBP = 'Database design & performance';
const ASQL = 'Advanced SQL';
const GIT = 'Git & GitHub';
const FLOW = 'Team workflow';
const TEST = 'Testing & debugging';
const FTEST = 'Frontend testing';
const CI = 'Automated testing & CI|Deployment & CI';
const HTML = 'HTML & CSS';
const RESP = 'Responsive UI';
const PERF = 'Web performance & accessibility';
const JS = 'JavaScript|Programming fundamentals';
const TS = 'TypeScript';
const REACT = 'React in depth';
const XL = 'Excel / spreadsheets';
const PY = 'Python for data|Data cleaning pipelines';
const VIZ = 'Data visualisation|BI dashboards|Data storytelling';
const STAT = 'Statistics for analysis';
const DF = 'Design fundamentals';
const FIG = 'Figma workflow|Design systems|Developer handoff';
const UR = 'User research|Usability testing|Product thinking';
const PROTO = 'Prototyping';
const A11Y = 'Accessibility in design|Web performance & accessibility';
const PORT = 'Portfolio project|Portfolio case study|Practical project';
const INT = 'Interview practice';
const CV = 'CV & portfolio|Job applications';
const PRES = 'Presentation skills|Professional communication';
const COMM = 'Professional communication|Role fundamentals|Team project';
const ROLE = 'Role fundamentals';
const EN = 'Technical English|Professional English';

const RAW = {
  rest: [
    ['rest-q1', 1, REST, 'Method HTTP nào dùng để LẤY dữ liệu mà không thay đổi gì trên server?', ['GET', 'POST', 'PUT', 'DELETE'], 0, 'GET chỉ đọc dữ liệu; POST tạo, PUT sửa, DELETE xóa.'],
    ['rest-q2', 1, REST, 'Status code 201 có nghĩa là gì?', ['Đã tạo mới tài nguyên thành công', 'Không tìm thấy', 'Lỗi server', 'Chưa đăng nhập'], 0, '201 Created thường trả về sau POST thành công.'],
    ['rest-q3', 1, REST, 'Status code 404 thường báo điều gì?', ['Không tìm thấy tài nguyên', 'Yêu cầu thành công', 'Không có quyền', 'Server quá tải'], 0, '404 Not Found: URL hoặc id không tồn tại.'],
    ['rest-q4', 1, REST, 'Cách đặt tên endpoint nào đúng chuẩn REST nhất để lấy danh sách sản phẩm?', ['GET /products', 'GET /getProducts', 'POST /products/list', 'GET /product_list_all'], 0, 'Dùng danh từ số nhiều; hành động nằm ở method.'],
    ['rest-q5', 2, REST, 'Muốn cập nhật TOÀN BỘ thông tin sản phẩm id 7, nên gọi?', ['PUT /products/7', 'GET /products/7/update', 'POST /updateProduct?id=7', 'DELETE /products/7'], 0, 'PUT thay thế toàn bộ tài nguyên; PATCH sửa một phần.'],
    ['rest-q6', 2, REST, 'Client gửi JSON lên server nhưng req.body ở Express luôn undefined. Nguyên nhân phổ biến nhất?', ['Quên app.use(express.json())', 'Sai cổng server', 'Thiếu CORS', 'Dùng GET thay POST là bắt buộc'], 0, 'express.json() là middleware đọc body JSON.'],
    ['rest-q7', 2, REST, 'Nên trả status nào khi client gửi thiếu trường bắt buộc (ví dụ thiếu email)?', ['400 Bad Request', '200 OK kèm thông báo lỗi', '500 Internal Server Error', '302 Found'], 0, '400 báo lỗi phía client; 500 dành cho lỗi của server.'],
    ['rest-q8', 2, REST, 'Cách nào hợp lý để lọc và phân trang danh sách công việc?', ['GET /todos?done=true&page=2', 'GET /todos/done/true/page/2/filter', 'POST /todos/filter-page', 'GET /todosDonePage2'], 0, 'Lọc, sắp xếp, phân trang dùng query string.'],
    ['rest-q9', 2, REST, 'Header Content-Type: application/json cho server biết điều gì?', ['Body của request là JSON', 'Client đã đăng nhập', 'Server phải trả về HTML', 'Request được nén gzip'], 0, 'Content-Type mô tả định dạng body đang gửi.'],
    ['rest-q10', 3, REST, '"Idempotent" nghĩa là gọi nhiều lần cho cùng kết quả. Method nào KHÔNG idempotent?', ['POST', 'GET', 'PUT', 'DELETE'], 0, 'Gọi POST nhiều lần có thể tạo nhiều bản ghi.'],
    ['rest-q11', 1, SEC, 'Vì sao không lưu mật khẩu người dùng ở dạng chữ thường trong database?', ['Lộ database là lộ luôn mật khẩu thật', 'Vì tốn dung lượng', 'Vì database không lưu được chữ', 'Vì đăng nhập sẽ chậm hơn'], 0, 'Luôn băm mật khẩu bằng bcrypt/argon2.'],
    ['rest-q12', 2, `${SEC}|${REST}`, 'Client thường gửi JWT lên server bằng cách nào?', ['Header Authorization: Bearer <token>', 'Trong tên miền', 'Trong status code', 'Trong method HTTP'], 0, 'Middleware đọc header Authorization để xác thực.'],
    ['rest-q13', 2, SEC, '401 và 403 khác nhau thế nào?', ['401: chưa xác thực; 403: đã xác thực nhưng không có quyền', '401: không có quyền; 403: chưa đăng nhập', 'Hai mã giống hệt nhau', '401 là lỗi server, 403 là lỗi client'], 0, 'Authentication (bạn là ai) khác Authorization (bạn được làm gì).'],
    ['rest-q14', 3, SEC, 'JWT_SECRET nên được lưu ở đâu?', ['Biến môi trường (.env), không commit lên GitHub', 'Hằng số trong code frontend', 'Trong README', 'Trong localStorage của trình duyệt'], 0, 'Secret lộ ra thì ai cũng ký được token giả.'],
    ['rest-q15', 2, REST, 'Lỗi "blocked by CORS policy" xảy ra khi nào?', ['Trình duyệt gọi API khác origin mà server không cho phép', 'Server bị tắt', 'JSON sai cú pháp', 'Mật khẩu sai'], 0, 'Server cần trả header Access-Control-Allow-Origin phù hợp.'],
    ['rest-q16', 3, `${SEC}|${REST}`, 'Ghép chuỗi trực tiếp "SELECT * FROM users WHERE email = \'" + email + "\'" có rủi ro gì?', ['SQL injection', 'Tràn bộ nhớ', 'Lỗi CORS', 'Không có rủi ro'], 0, 'Dùng truy vấn tham số hóa (prepared statements).'],
    ['rest-q17', 2, `${SYS}|${REST}`, 'Trong mô hình nhiều tầng, "controller" thường làm gì?', ['Nhận request, gọi service, trả response', 'Lưu file CSS', 'Vẽ giao diện', 'Quản lý Git'], 0, 'Controller mỏng; logic nghiệp vụ nằm ở service.'],
    ['rest-q18', 3, SYS, 'Một API đọc rất nhiều nhưng dữ liệu ít thay đổi. Cách đơn giản để giảm tải database?', ['Thêm cache (ví dụ Redis) cho kết quả đọc', 'Tăng số cột trong bảng', 'Đổi GET thành POST', 'Xóa index'], 0, 'Cache giảm số lần truy vấn lặp lại.'],
    ['rest-q19', 1, REST, 'JSON nào hợp lệ?', ['{"id": 1, "name": "An"}', "{id: 1, name: 'An'}", '{"id": 1, "name": "An",}', '[id: 1]'], 0, 'JSON cần khóa trong nháy kép, không có dấu phẩy thừa.'],
    ['rest-q20', 3, REST, 'Nên trả gì khi tạo thành công một đơn hàng qua POST /orders?', ['201 và JSON của đơn hàng vừa tạo (có id)', '200 và chuỗi "ok"', '204 không có body, client tự đoán id', '302 chuyển hướng tới trang chủ'], 0, 'Trả lại tài nguyên mới giúp client dùng ngay id.']
  ],
  sql: [
    ['sql-q1', 1, DB, 'Câu lệnh nào lấy tất cả cột của bảng students?', ['SELECT * FROM students;', 'GET ALL students;', 'SHOW students *;', 'SELECT students;'], 0, '* nghĩa là mọi cột.'],
    ['sql-q2', 1, DB, 'Mệnh đề nào dùng để LỌC dòng theo điều kiện?', ['WHERE', 'ORDER BY', 'GROUP BY', 'LIMIT'], 0, 'WHERE lọc dòng trước khi nhóm.'],
    ['sql-q3', 1, DB, 'Lấy 5 sinh viên điểm cao nhất, cần kết hợp?', ['ORDER BY gpa DESC LIMIT 5', 'ORDER BY gpa ASC LIMIT 5', 'GROUP BY gpa LIMIT 5', 'WHERE gpa = MAX LIMIT 5'], 0, 'DESC sắp xếp giảm dần.'],
    ['sql-q4', 1, DB, "WHERE name LIKE 'N%' lấy những dòng nào?", ['Tên bắt đầu bằng N', 'Tên kết thúc bằng N', 'Tên chứa đúng 1 ký tự N', 'Tên không có chữ N'], 0, '% đại diện cho chuỗi bất kỳ.'],
    ['sql-q5', 2, DB, 'INNER JOIN trả về gì?', ['Chỉ các dòng khớp ở cả hai bảng', 'Mọi dòng của bảng trái', 'Mọi dòng của cả hai bảng', 'Chỉ dòng không khớp'], 0, 'LEFT JOIN mới giữ mọi dòng bảng trái.'],
    ['sql-q6', 2, DB, 'Tìm sinh viên CHƯA đăng ký môn nào, cách nào đúng?', ['LEFT JOIN enrollments rồi WHERE e.student_id IS NULL', 'INNER JOIN enrollments', 'WHERE enrollments = 0', 'GROUP BY student_id HAVING 1'], 0, 'LEFT JOIN giữ sinh viên không có cặp, cột bên phải là NULL.'],
    ['sql-q7', 2, DB, 'Đếm số sinh viên theo từng ngành?', ['SELECT major, COUNT(*) FROM students GROUP BY major;', 'SELECT COUNT(major) FROM students;', 'SELECT major FROM students ORDER BY COUNT;', 'SELECT DISTINCT COUNT(*) FROM students;'], 0, 'GROUP BY gom nhóm, COUNT đếm trong từng nhóm.'],
    ['sql-q8', 2, DB, 'Lọc NHÓM có hơn 10 sinh viên dùng mệnh đề nào?', ['HAVING COUNT(*) > 10', 'WHERE COUNT(*) > 10', 'LIMIT 10', 'ORDER BY 10'], 0, 'HAVING lọc sau khi nhóm; WHERE không dùng được hàm tổng hợp.'],
    ['sql-q9', 1, DB, 'Khóa chính (primary key) có đặc điểm gì?', ['Duy nhất và không NULL', 'Được trùng lặp', 'Luôn là chuỗi', 'Chỉ có trong bảng đầu tiên'], 0, 'Mỗi dòng có một khóa chính riêng.'],
    ['sql-q10', 2, DB, 'Khóa ngoại (foreign key) dùng để?', ['Liên kết dòng của bảng này với khóa chính bảng khác', 'Mã hóa dữ liệu', 'Tăng tốc mọi truy vấn', 'Đặt mật khẩu cho bảng'], 0, 'Khóa ngoại đảm bảo toàn vẹn tham chiếu.'],
    ['sql-q11', 2, DB, 'Câu UPDATE nào nguy hiểm nhất?', ['UPDATE students SET gpa = 4;', "UPDATE students SET gpa = 4 WHERE id = 3;", "UPDATE students SET major = 'IT' WHERE id IN (1,2);", 'UPDATE students SET gpa = gpa WHERE 1 = 0;'], 0, 'Thiếu WHERE sẽ sửa mọi dòng.'],
    ['sql-q12', 1, DB, 'Thêm một dòng mới dùng câu lệnh?', ['INSERT INTO', 'ADD ROW', 'UPDATE NEW', 'CREATE ROW'], 0, 'INSERT INTO bảng (cột…) VALUES (…).'],
    ['sql-q13', 2, DB, 'COUNT(*) và COUNT(email) khác nhau thế nào?', ['COUNT(email) bỏ qua dòng email NULL', 'Giống hệt nhau', 'COUNT(*) bỏ qua NULL', 'COUNT(email) đếm số ký tự'], 0, 'Hàm tổng hợp trên cột bỏ qua giá trị NULL.'],
    ['sql-q14', 3, `${ASQL}|${DB}`, 'Thứ tự xử lý logic đúng của một truy vấn là?', ['FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY', 'SELECT → FROM → WHERE → ORDER BY', 'WHERE → FROM → SELECT → GROUP BY', 'ORDER BY → SELECT → FROM'], 0, 'Vì vậy alias trong SELECT thường chưa dùng được ở WHERE.'],
    ['sql-q15', 3, ASQL, 'Cần xếp hạng doanh thu của nhân viên trong TỪNG phòng ban mà vẫn giữ mọi dòng. Dùng?', ['Window function: RANK() OVER (PARTITION BY dept ORDER BY revenue DESC)', 'GROUP BY dept', 'DISTINCT dept', 'LIMIT 1'], 0, 'Window function tính trên nhóm mà không gộp dòng.'],
    ['sql-q16', 3, ASQL, 'CTE (WITH ... AS) giúp gì?', ['Đặt tên cho truy vấn con để dễ đọc và tái sử dụng', 'Tự tạo index', 'Mã hóa bảng', 'Xóa dữ liệu trùng tự động'], 0, 'CTE chia truy vấn phức tạp thành từng bước.'],
    ['sql-q17', 2, DBP, 'Index trên cột email giúp gì?', ['Tìm theo email nhanh hơn, đổi lại ghi chậm hơn một chút', 'Làm mọi truy vấn chậm đi', 'Không ảnh hưởng gì', 'Tự xóa email trùng'], 0, 'Index tăng tốc đọc, có chi phí khi ghi và lưu trữ.'],
    ['sql-q18', 3, DBP, 'Chuẩn hóa (normalization) chủ yếu nhằm?', ['Giảm lặp dữ liệu và tránh bất thường khi cập nhật', 'Làm bảng có nhiều cột hơn', 'Tăng dung lượng', 'Bỏ khóa chính'], 0, 'Mỗi thông tin nên lưu ở đúng một nơi.'],
    ['sql-q19', 3, DBP, 'Chuyển tiền giữa hai tài khoản cần đảm bảo trừ và cộng cùng thành công. Dùng?', ['Transaction (BEGIN … COMMIT / ROLLBACK)', 'Hai câu UPDATE riêng lẻ', 'Index', 'View'], 0, 'Transaction đảm bảo tính nguyên tử (atomic).'],
    ['sql-q20', 2, DB, 'Quan hệ "một sinh viên học nhiều môn, một môn có nhiều sinh viên" nên thiết kế thế nào?', ['Bảng trung gian enrollments(student_id, course_id)', 'Lưu danh sách môn dạng chuỗi trong students', 'Gộp hai bảng làm một', 'Thêm 10 cột course1…course10'], 0, 'Quan hệ nhiều-nhiều cần bảng nối.']
  ],
  git: [
    ['git-q1', 1, GIT, 'Lệnh nào tạo một repository Git mới trong thư mục hiện tại?', ['git init', 'git start', 'git new', 'git create'], 0, 'git init tạo thư mục .git.'],
    ['git-q2', 1, GIT, 'Thứ tự lưu thay đổi đúng là?', ['git add → git commit → git push', 'git commit → git add → git push', 'git push → git add → git commit', 'git add → git push → git commit'], 0, 'add đưa vào staging, commit lưu lịch sử, push đẩy lên remote.'],
    ['git-q3', 1, GIT, 'git status dùng để?', ['Xem file nào đã sửa, đã add hay chưa', 'Xóa thay đổi', 'Tạo nhánh', 'Đẩy code lên GitHub'], 0, 'Hãy chạy git status thường xuyên.'],
    ['git-q4', 1, GIT, 'Thông điệp commit nào tốt nhất?', ['Add email validation to signup form', 'update', 'fix bug', 'asdfgh'], 0, 'Ngắn, động từ mệnh lệnh, nói rõ thay đổi gì.'],
    ['git-q5', 2, GIT, 'File .gitignore dùng để?', ['Liệt kê file/thư mục Git không theo dõi (node_modules, .env)', 'Xóa lịch sử commit', 'Ẩn repo khỏi GitHub', 'Lưu mật khẩu GitHub'], 0, 'Không commit thư viện cài đặt và file bí mật.'],
    ['git-q6', 2, `${GIT}|${FLOW}`, 'Tạo và chuyển sang nhánh mới tên feature/login?', ['git checkout -b feature/login', 'git branch --go feature/login', 'git new feature/login', 'git merge feature/login'], 0, 'Hoặc git switch -c feature/login.'],
    ['git-q7', 2, GIT, 'Merge conflict xảy ra khi nào?', ['Hai nhánh sửa cùng một đoạn của cùng một file', 'Mạng bị mất', 'Repo quá lớn', 'Commit message quá dài'], 0, 'Git không tự quyết được giữ phần nào.'],
    ['git-q8', 2, GIT, 'Khi thấy <<<<<<< HEAD … ======= … >>>>>>> trong file, bạn cần?', ['Chọn/gộp nội dung đúng, xóa các dấu, rồi add và commit', 'Xóa cả file', 'Chạy git push --force ngay', 'Bỏ qua, Git tự sửa'], 0, 'Đó là các dấu đánh dấu xung đột.'],
    ['git-q9', 2, GIT, 'git pull làm gì?', ['Tải thay đổi từ remote và gộp vào nhánh hiện tại', 'Đẩy commit lên remote', 'Xóa nhánh', 'Tạo repo mới'], 0, 'pull = fetch + merge (hoặc rebase).'],
    ['git-q10', 1, GIT, 'git clone <url> dùng để?', ['Tải toàn bộ repo từ xa về máy', 'Sao chép một file', 'Tạo nhánh mới', 'Đổi tên repo'], 0, 'Clone lấy cả lịch sử commit.'],
    ['git-q11', 2, `${FLOW}|${GIT}`, 'Pull request (PR) dùng để?', ['Đề nghị gộp nhánh và để người khác review code', 'Kéo code về máy', 'Xóa repo', 'Đổi mật khẩu GitHub'], 0, 'PR là nơi thảo luận và review trước khi merge.'],
    ['git-q12', 3, FLOW, 'Một PR tốt nên?', ['Nhỏ, một mục đích, có mô tả và cách kiểm thử', 'Gộp mọi thay đổi của 2 tuần', 'Không cần mô tả', 'Sửa luôn file của người khác cho nhanh'], 0, 'PR nhỏ dễ review, ít lỗi.'],
    ['git-q13', 3, GIT, 'Vì sao nên tránh git push --force lên nhánh main dùng chung?', ['Có thể ghi đè và làm mất commit của người khác', 'Vì nó chậm', 'Vì GitHub tính phí', 'Không có vấn đề gì'], 0, 'Force push viết lại lịch sử trên remote.'],
    ['git-q14', 2, GIT, 'Lỡ commit file .env chứa khóa API lên GitHub công khai. Việc QUAN TRỌNG nhất?', ['Thu hồi/đổi khóa ngay, rồi xóa file khỏi repo', 'Chỉ cần xóa file ở commit sau', 'Đổi tên repo', 'Không cần làm gì'], 0, 'Lịch sử commit vẫn còn khóa cũ, nên phải đổi khóa.'],
    ['git-q15', 1, GIT, 'README.md của dự án nên có?', ['Mô tả, cách cài đặt, cách chạy, ảnh chụp', 'Mật khẩu database', 'Toàn bộ mã nguồn', 'Không cần gì'], 0, 'README là "trang bìa" cho nhà tuyển dụng.'],
    ['git-q16', 2, GIT, 'git log --oneline cho bạn xem?', ['Lịch sử commit, mỗi commit một dòng', 'Danh sách file', 'Nội dung .gitignore', 'Danh sách remote'], 0, 'Hữu ích để tìm lại một thay đổi.'],
    ['git-q17', 3, GIT, 'Muốn bỏ thay đổi CHƯA add của file app.js về như commit gần nhất?', ['git restore app.js', 'git delete app.js', 'git reset --hard origin', 'git push app.js'], 0, 'restore khôi phục file ở working tree.'],
    ['git-q18', 3, `${CI}|${FLOW}`, 'CI (Continuous Integration) thường làm gì khi có PR mới?', ['Tự chạy build và test để phát hiện lỗi sớm', 'Tự merge mọi PR', 'Tự viết code', 'Xóa nhánh cũ'], 0, 'Ví dụ GitHub Actions chạy npm test mỗi lần push.'],
    ['git-q19', 2, GIT, 'git remote add origin <url> dùng để?', ['Gắn repo trên máy với repo từ xa', 'Tạo nhánh origin', 'Xóa remote', 'Clone repo'], 0, 'Sau đó git push -u origin main.'],
    ['git-q20', 3, FLOW, 'Khi review code của bạn cùng nhóm, cách góp ý tốt?', ['Cụ thể, nói lý do, đề xuất cách sửa, tôn trọng', 'Chỉ viết "sai rồi"', 'Tự sửa và merge không báo', 'Không góp ý để tránh mất lòng'], 0, 'Review nhằm cải thiện code, không phê phán người.']
  ],
  test: [
    ['test-q1', 1, TEST, 'Khi gặp lỗi, bước ĐẦU TIÊN nên làm?', ['Đọc kỹ thông báo lỗi: loại lỗi, file, dòng', 'Xóa code viết lại', 'Hỏi ngay mà không đọc', 'Khởi động lại máy'], 0, 'Thông báo lỗi thường chỉ thẳng vị trí.'],
    ['test-q2', 1, TEST, '"Cannot read properties of undefined (reading \'name\')" nghĩa là?', ['Đang truy cập .name của một biến undefined', 'Thiếu thư viện name', 'Sai cú pháp CSS', 'Mạng lỗi'], 0, 'Kiểm tra biến trước dấu chấm có dữ liệu chưa.'],
    ['test-q3', 1, TEST, 'Tái hiện lỗi (reproduce) nghĩa là?', ['Tìm các bước chắc chắn làm lỗi xảy ra lại', 'Viết lại toàn bộ dự án', 'Xóa log', 'Bỏ qua lỗi hiếm'], 0, 'Có bước tái hiện mới kiểm chứng được bản sửa.'],
    ['test-q4', 1, TEST, 'Unit test kiểm tra?', ['Một đơn vị nhỏ (một hàm) hoạt động đúng', 'Toàn bộ hệ thống với người dùng thật', 'Tốc độ mạng', 'Giao diện trên mọi trình duyệt'], 0, 'Unit test nhanh và cô lập.'],
    ['test-q5', 2, TEST, 'Hàm chia a/b. Test case nào là "trường hợp biên"?', ['b = 0', 'a = 10, b = 2', 'a = 4, b = 2', 'a = 9, b = 3'], 0, 'Biên là giá trị đặc biệt dễ gây lỗi.'],
    ['test-q6', 2, TEST, 'Cấu trúc AAA của một test là?', ['Arrange – Act – Assert', 'Add – Apply – Accept', 'API – App – Auth', 'Async – Await – Abort'], 0, 'Chuẩn bị, thực thi, kiểm tra kết quả.'],
    ['test-q7', 2, TEST, 'Breakpoint trong DevTools dùng để?', ['Dừng chương trình tại một dòng để xem giá trị biến', 'Xóa dòng code', 'Tăng tốc trang', 'Chặn quảng cáo'], 0, 'Giúp quan sát trạng thái tại thời điểm lỗi.'],
    ['test-q8', 2, TEST, 'Tab Network trong DevTools giúp gỡ lỗi gì?', ['Request API: URL, status, body gửi/nhận', 'Lỗi chính tả', 'Màu sắc giao diện', 'Lịch sử Git'], 0, 'Xem API trả 4xx/5xx và dữ liệu thực tế.'],
    ['test-q9', 2, TEST, 'expect(sum(2, 3)).toBe(5) đang làm gì?', ['Khẳng định kết quả sum(2,3) bằng 5', 'Gán sum = 5', 'In ra 5', 'Chạy sum 5 lần'], 0, 'Đây là phần Assert.'],
    ['test-q10', 3, TEST, '"Rubber duck debugging" là?', ['Giải thích code từng dòng thành lời để tự phát hiện lỗi', 'Dùng công cụ tên Duck', 'Xóa code lỗi', 'Nhờ AI sửa hết'], 0, 'Nói ra thành lời giúp thấy chỗ sai logic.'],
    ['test-q11', 3, TEST, 'Một lỗi chỉ thỉnh thoảng xảy ra khi mạng chậm. Nghi ngờ hợp lý nhất?', ['Vấn đề bất đồng bộ (race condition, thiếu await)', 'Sai màu CSS', 'Sai tên biến hằng', 'Thiếu README'], 0, 'Lỗi phụ thuộc thời gian thường do async.'],
    ['test-q12', 2, TEST, 'Sau khi sửa lỗi, việc nên làm?', ['Viết test tái hiện lỗi để nó không quay lại', 'Xóa mọi test cũ', 'Không cần kiểm tra', 'Đổi tên file'], 0, 'Test hồi quy (regression) giữ lỗi không tái phát.'],
    ['test-q13', 1, TEST, 'console.log thường được dùng để?', ['In giá trị biến ra console khi gỡ lỗi', 'Lưu dữ liệu vào database', 'Gửi email', 'Vẽ biểu đồ'], 0, 'Nhớ xóa log thừa trước khi commit.'],
    ['test-q14', 3, `${FTEST}|${TEST}`, 'Testing Library khuyên viết test giao diện theo hướng nào?', ['Giống cách người dùng tương tác (tìm theo nhãn, vai trò)', 'Kiểm tra state nội bộ của component', 'Chụp ảnh từng pixel', 'Không test giao diện'], 0, 'Test hành vi giúp ít vỡ khi refactor.'],
    ['test-q15', 2, FTEST, 'Mock (giả lập) một API trong test để?', ['Test không phụ thuộc mạng và chạy ổn định', 'Làm API thật nhanh hơn', 'Xóa API', 'Bỏ qua lỗi'], 0, 'Mock cô lập phần đang kiểm tra.'],
    ['test-q16', 3, CI, 'Test E2E (end-to-end) khác unit test ở điểm nào?', ['Chạy cả luồng như người dùng thật, chậm hơn nhưng bao quát hơn', 'Chỉ test một hàm', 'Không cần trình duyệt', 'Không bao giờ thất bại'], 0, 'Ví dụ Playwright, Cypress.'],
    ['test-q17', 3, CI, 'Pipeline CI báo đỏ ở bước test. Bạn nên?', ['Đọc log, tái hiện ở máy, sửa rồi push lại', 'Tắt bước test cho xanh', 'Merge luôn vì code chạy được ở máy mình', 'Xóa pipeline'], 0, 'CI đỏ là tín hiệu, không phải vật cản.'],
    ['test-q18', 2, TEST, 'Lỗi 500 từ server, chỗ nên xem đầu tiên?', ['Log của server (terminal) để thấy stack trace', 'File CSS', 'Trang chủ GitHub', 'Cài lại trình duyệt'], 0, '500 là lỗi phía server; log ghi lý do.'],
    ['test-q19', 3, TEST, 'Chia đôi để tìm lỗi (bisect) nghĩa là?', ['Tắt/thu hẹp một nửa code hoặc lịch sử để khoanh vùng lỗi', 'Chia file làm hai', 'Nhờ 2 người cùng sửa', 'Chạy test 2 lần'], 0, 'git bisect làm điều này trên lịch sử commit.'],
    ['test-q20', 2, TEST, 'Một "error log" (sổ lỗi) cá nhân nên ghi?', ['Triệu chứng, nguyên nhân, cách sửa, bài học', 'Chỉ ngày giờ', 'Mật khẩu', 'Tên người gây lỗi'], 0, 'Lần sau gặp lại sẽ sửa nhanh hơn.']
  ],
  html: [
    ['html-q1', 1, HTML, 'Thẻ nào là thẻ ngữ nghĩa cho nội dung chính của trang?', ['<main>', '<div>', '<span>', '<b>'], 0, 'main, header, nav, footer giúp trình đọc màn hình hiểu trang.'],
    ['html-q2', 1, HTML, 'Một trang nên có bao nhiêu thẻ <h1>?', ['Một', 'Không giới hạn, càng nhiều càng tốt', 'Không có', 'Đúng ba'], 0, 'h1 là tiêu đề chính; các cấp sau theo thứ tự.'],
    ['html-q3', 1, `${HTML}|${A11Y}`, 'Vì sao ảnh cần thuộc tính alt?', ['Mô tả ảnh cho trình đọc màn hình và khi ảnh lỗi', 'Để ảnh to hơn', 'Để đổi màu ảnh', 'Bắt buộc với CSS'], 0, 'Ảnh trang trí để alt="".'],
    ['html-q4', 2, `${HTML}|${A11Y}`, 'Gắn label với input đúng cách?', ['<label for="email"> và <input id="email">', '<label name="email">', '<input label="email">', 'Đặt label sau </form>'], 0, 'Bấm vào nhãn sẽ chọn ô nhập.'],
    ['html-q5', 1, HTML, 'display: flex xếp phần tử con theo?', ['Một chiều (hàng hoặc cột)', 'Hai chiều cùng lúc', 'Chồng lên nhau', 'Ngẫu nhiên'], 0, 'Grid mới là bố cục hai chiều.'],
    ['html-q6', 2, HTML, 'Căn giữa một phần tử cả ngang lẫn dọc trong flex container?', ['justify-content: center; align-items: center;', 'text-align: center;', 'margin: center;', 'float: center;'], 0, 'justify-content theo trục chính, align-items theo trục phụ.'],
    ['html-q7', 2, `${HTML}|${RESP}`, 'grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)) làm gì?', ['Tạo lưới tự xuống dòng, mỗi cột tối thiểu 220px', 'Tạo đúng 220 cột', 'Ẩn cột thừa', 'Cố định 1 cột'], 0, 'Lưới co giãn theo bề rộng màn hình.'],
    ['html-q8', 1, RESP, 'Thẻ meta nào cần có để trang hiển thị đúng trên điện thoại?', ['<meta name="viewport" content="width=device-width, initial-scale=1">', '<meta charset="mobile">', '<meta name="phone">', '<meta http-equiv="refresh">'], 0, 'Thiếu viewport, trang sẽ bị thu nhỏ.'],
    ['html-q9', 2, RESP, '"Mobile-first" trong CSS nghĩa là?', ['Viết style cho màn nhỏ trước, rồi @media (min-width) cho màn lớn', 'Chỉ hỗ trợ điện thoại', 'Dùng @media (max-width) cho mọi thứ', 'Ẩn nội dung trên máy tính'], 0, 'Mở rộng dần cho màn hình lớn.'],
    ['html-q10', 2, RESP, 'Trang bị cuộn ngang trên điện thoại. Nguyên nhân hay gặp?', ['Phần tử có width cố định lớn hoặc ảnh thiếu max-width: 100%', 'Thiếu thẻ h1', 'Dùng quá nhiều màu', 'Font chữ quá đẹp'], 0, 'Dùng DevTools ở 375px để tìm phần tử tràn.'],
    ['html-q11', 2, HTML, 'Trong box model, padding là?', ['Khoảng đệm bên trong viền', 'Khoảng cách bên ngoài viền', 'Độ dày viền', 'Màu nền'], 0, 'margin là bên ngoài, padding là bên trong.'],
    ['html-q12', 2, HTML, 'box-sizing: border-box có tác dụng gì?', ['width đã bao gồm padding và border', 'Thêm viền cho mọi phần tử', 'Ẩn tràn nội dung', 'Bo góc phần tử'], 0, 'Giúp tính kích thước dễ hơn.'],
    ['html-q13', 3, HTML, 'Selector nào có độ ưu tiên (specificity) cao nhất?', ['#menu .item', '.menu .item', 'nav a', 'a'], 0, 'id > class > thẻ.'],
    ['html-q14', 1, RESP, 'Đơn vị nào tương đối với cỡ chữ gốc của trang?', ['rem', 'px', 'cm', 'pt'], 0, 'rem giúp phóng to chữ đồng đều.'],
    ['html-q15', 2, `${A11Y}|${HTML}`, 'Vì sao nên dùng <button> thay vì <div onclick> cho nút bấm?', ['Có sẵn focus bằng phím Tab, Enter/Space và vai trò cho trình đọc màn hình', 'Vì div không có màu', 'Vì button chạy nhanh hơn', 'Không khác gì'], 0, 'Phần tử gốc có sẵn khả năng truy cập.'],
    ['html-q16', 3, A11Y, 'Độ tương phản tối thiểu WCAG AA cho chữ thường là?', ['4.5:1', '1.5:1', '2:1', '10:1'], 0, 'Chữ lớn tối thiểu 3:1.'],
    ['html-q17', 3, PERF, 'Cách đơn giản để trang tải nhanh hơn với nhiều ảnh lớn?', ['Nén ảnh, dùng định dạng WebP/AVIF và loading="lazy"', 'Thêm nhiều font hơn', 'Tăng kích thước ảnh', 'Bỏ thẻ alt'], 0, 'Ảnh thường là phần nặng nhất của trang.'],
    ['html-q18', 3, PERF, 'Lighthouse là công cụ để?', ['Đo hiệu năng, khả năng truy cập, SEO của trang', 'Viết CSS tự động', 'Quản lý Git', 'Thiết kế logo'], 0, 'Có sẵn trong Chrome DevTools.'],
    ['html-q19', 2, HTML, 'position: absolute định vị theo?', ['Phần tử tổ tiên gần nhất có position khác static', 'Luôn theo cửa sổ trình duyệt', 'Phần tử anh em liền trước', 'Thẻ body bắt buộc'], 0, 'Đặt position: relative cho khung cha.'],
    ['html-q20', 3, RESP, 'Ảnh khác nhau cho màn hình khác nhau (art direction) dùng thẻ nào?', ['<picture> với <source media="…">', '<img responsive>', '<figure> bắt buộc', '<canvas>'], 0, 'srcset/sizes chọn độ phân giải, picture chọn nội dung.']
  ],
  js: [
    ['js-q1', 1, JS, 'Khai báo biến KHÔNG gán lại được dùng từ khóa?', ['const', 'let', 'var', 'static'], 0, 'Ưu tiên const, cần đổi mới dùng let.'],
    ['js-q2', 1, JS, '[1, 2, 3].map(x => x * 2) trả về?', ['[2, 4, 6]', '[1, 2, 3]', '12', '[1, 4, 9]'], 0, 'map tạo mảng mới đã biến đổi.'],
    ['js-q3', 1, JS, 'Lọc các số chẵn trong mảng nums dùng?', ['nums.filter(n => n % 2 === 0)', 'nums.map(n => n % 2)', 'nums.find(n => n % 2)', 'nums.reduce(2)'], 0, 'filter giữ phần tử thỏa điều kiện.'],
    ['js-q4', 2, JS, '1 + "2" trong JavaScript cho kết quả?', ['"12"', '3', 'NaN', 'Lỗi'], 0, 'Có chuỗi thì + là nối chuỗi.'],
    ['js-q5', 2, JS, 'Vì sao nên dùng === thay vì ==?', ['=== so sánh cả kiểu, không tự ép kiểu', '=== nhanh gấp 3 lần', '== bị cấm', 'Không khác nhau'], 0, '0 == "" là true nhưng 0 === "" là false.'],
    ['js-q6', 2, JS, '[1, 2, 3].reduce((s, x) => s + x, 0) bằng?', ['6', '[1, 2, 3]', '0', '123'], 0, 'reduce gộp mảng thành một giá trị.'],
    ['js-q7', 2, JS, 'Lấy thuộc tính name của const user = { name: "An" }?', ['user.name hoặc user["name"]', 'user->name', 'user(name)', 'name.user'], 0, 'Truy cập bằng dấu chấm hoặc ngoặc vuông.'],
    ['js-q8', 2, JS, 'Đoạn nào gọi API và đọc JSON đúng?', ['const res = await fetch(url); const data = await res.json();', 'const data = fetch(url).json;', 'const data = await fetch.json(url);', 'const data = JSON(fetch(url));'], 0, 'fetch và res.json() đều trả về Promise.'],
    ['js-q9', 2, JS, 'Quên await trước một hàm async thì biến nhận được?', ['Một Promise thay vì dữ liệu', 'undefined luôn luôn', 'Lỗi cú pháp', 'Dữ liệu đúng'], 0, 'Lỗi rất hay gặp khi mới học async.'],
    ['js-q10', 3, JS, 'Closure là gì?', ['Hàm nhớ được biến của phạm vi nơi nó được tạo', 'Cách đóng trình duyệt', 'Một vòng lặp', 'Hàm không có tham số'], 0, 'Ví dụ hàm đếm tạo bởi makeCounter().'],
    ['js-q11', 3, JS, 'Kết quả: console.log(1); setTimeout(() => console.log(2), 0); console.log(3);', ['1 3 2', '1 2 3', '2 1 3', '3 2 1'], 0, 'Callback của setTimeout vào hàng đợi, chạy sau code đồng bộ.'],
    ['js-q12', 1, JS, 'addEventListener("click", fn) dùng để?', ['Chạy fn khi phần tử được bấm', 'Xóa phần tử', 'Tạo phần tử mới', 'Đổi màu nền'], 0, 'Đăng ký xử lý sự kiện trên DOM.'],
    ['js-q13', 2, JS, 'Chọn phần tử có id="title" trong DOM?', ['document.querySelector("#title")', 'document.get("title")', 'window.title', 'document.select(".title")'], 0, '# là id, . là class.'],
    ['js-q14', 2, JS, 'try { … } catch (e) { … } dùng để?', ['Bắt lỗi khi chạy để chương trình không dừng đột ngột', 'Tăng tốc vòng lặp', 'Khai báo biến', 'Nhập dữ liệu'], 0, 'Kết hợp với async/await để bắt lỗi mạng.'],
    ['js-q15', 3, JS, 'Spread: const b = { ...a, age: 21 } làm gì?', ['Tạo object mới sao chép a và ghi đè age', 'Sửa trực tiếp object a', 'Xóa age khỏi a', 'Tạo mảng mới'], 0, 'Không làm thay đổi object gốc (immutable).'],
    ['js-q16', 2, TS, 'Lợi ích chính của TypeScript?', ['Bắt lỗi kiểu dữ liệu ngay khi viết code', 'Chạy nhanh hơn JavaScript', 'Không cần trình duyệt', 'Thay thế CSS'], 0, 'TS biên dịch ra JS và kiểm tra kiểu.'],
    ['js-q17', 3, TS, 'Khai báo kiểu cho object người dùng trong TypeScript?', ['interface User { id: number; name: string }', 'class User = { number, string }', 'type User => { id, name }', 'var User: object()'], 0, 'interface hoặc type alias mô tả hình dạng dữ liệu.'],
    ['js-q18', 2, REACT, 'Trong React, useState dùng để?', ['Lưu trạng thái của component và vẽ lại khi đổi', 'Gọi API tự động', 'Định nghĩa route', 'Viết CSS'], 0, 'setState kích hoạt render lại.'],
    ['js-q19', 3, REACT, 'useEffect(() => {...}, []) với mảng phụ thuộc rỗng sẽ chạy?', ['Một lần sau lần render đầu', 'Mỗi lần render', 'Không bao giờ', 'Mỗi giây'], 0, 'Thường dùng để gọi API khi trang mở.'],
    ['js-q20', 3, REACT, 'Vì sao danh sách trong React cần thuộc tính key ổn định?', ['Giúp React nhận biết phần tử nào thêm/xóa/đổi để cập nhật đúng', 'Để đổi màu phần tử', 'Bắt buộc cho CSS', 'Để sắp xếp tự động'], 0, 'Tránh dùng index khi danh sách thay đổi thứ tự.']
  ],
  data: [
    ['data-q1', 1, XL, 'Trong Excel, ô nào lấy dữ liệu từ bảng khác theo mã sản phẩm?', ['XLOOKUP (hoặc VLOOKUP)', 'SUM', 'CONCAT', 'TODAY'], 0, 'XLOOKUP linh hoạt hơn VLOOKUP.'],
    ['data-q2', 1, XL, '=SUMIFS(C:C, A:A, "Hà Nội") tính gì?', ['Tổng cột C với các dòng có cột A là "Hà Nội"', 'Đếm dòng Hà Nội', 'Trung bình cột A', 'Tổng toàn bộ cột C'], 0, 'SUMIFS cộng theo điều kiện.'],
    ['data-q3', 2, XL, 'Pivot table dùng để?', ['Tóm tắt, nhóm và tổng hợp dữ liệu nhanh', 'Vẽ logo', 'Kiểm tra chính tả', 'Bảo vệ file bằng mật khẩu'], 0, 'Kéo thả trường vào Rows/Values.'],
    ['data-q4', 2, `${XL}|${PY}`, 'Làm sạch dữ liệu thường KHÔNG gồm việc nào?', ['Tự bịa thêm số liệu cho đẹp', 'Xóa dòng trùng', 'Chuẩn hóa định dạng ngày', 'Xử lý ô trống'], 0, 'Không bao giờ bịa dữ liệu.'],
    ['data-q5', 2, XL, 'Cố định ô A1 khi kéo công thức dùng?', ['$A$1', 'A1!', '#A1', '(A1)'], 0, 'Tham chiếu tuyệt đối.'],
    ['data-q6', 1, PY, 'Đọc file CSV bằng pandas?', ['pd.read_csv("data.csv")', 'pd.open("data.csv")', 'csv.pandas("data.csv")', 'pd.load_excel("data.csv")'], 0, 'Trả về một DataFrame.'],
    ['data-q7', 2, PY, 'df.isna().sum() cho biết?', ['Số giá trị thiếu ở mỗi cột', 'Tổng các số', 'Số dòng trùng', 'Kiểu dữ liệu'], 0, 'Bước đầu khi khám phá dữ liệu.'],
    ['data-q8', 2, PY, 'Doanh thu trung bình theo từng khu vực trong pandas?', ['df.groupby("region")["revenue"].mean()', 'df.mean("region")', 'df["region"].sum()', 'df.sort("revenue")'], 0, 'groupby rồi tổng hợp.'],
    ['data-q9', 2, PY, 'df.drop_duplicates() làm gì?', ['Xóa các dòng trùng lặp', 'Xóa cột trống', 'Sắp xếp dữ liệu', 'Điền giá trị thiếu'], 0, 'Kiểm tra trước nguyên nhân trùng.'],
    ['data-q10', 3, PY, 'Cột tuổi có vài giá trị thiếu và có ngoại lai lớn. Điền giá trị thiếu bằng gì hợp lý hơn?', ['Trung vị (median)', 'Trung bình (mean)', 'Số 0', 'Giá trị lớn nhất'], 0, 'Trung vị ít bị ngoại lai kéo lệch.'],
    ['data-q11', 1, VIZ, 'So sánh doanh thu giữa 5 chi nhánh, biểu đồ phù hợp nhất?', ['Biểu đồ cột', 'Biểu đồ tròn 3D', 'Biểu đồ phân tán', 'Bản đồ nhiệt'], 0, 'Cột giúp so sánh độ dài dễ nhất.'],
    ['data-q12', 1, VIZ, 'Thể hiện xu hướng theo thời gian (12 tháng)?', ['Biểu đồ đường', 'Biểu đồ tròn', 'Bảng số dày đặc', 'Biểu đồ radar'], 0, 'Đường thể hiện liên tục theo thời gian.'],
    ['data-q13', 2, VIZ, 'Biểu đồ cột có trục Y bắt đầu từ 90 thay vì 0 gây vấn đề gì?', ['Phóng đại chênh lệch, gây hiểu sai', 'Đẹp hơn', 'Không ảnh hưởng', 'Làm biểu đồ tải chậm'], 0, 'Biểu đồ cột nên bắt đầu từ 0.'],
    ['data-q14', 2, VIZ, 'Một insight tốt khi trình bày dữ liệu nên?', ['Nêu phát hiện + bằng chứng số + đề xuất hành động', 'Liệt kê mọi con số', 'Chỉ có biểu đồ, không giải thích', 'Dùng thật nhiều màu'], 0, 'Kể chuyện bằng dữ liệu: so what?'],
    ['data-q15', 2, VIZ, 'Dashboard tốt nên?', ['Ưu tiên vài chỉ số chính, dễ đọc trong 5 giây', 'Nhồi 30 biểu đồ', 'Dùng hiệu ứng 3D', 'Không có tiêu đề'], 0, 'Đặt KPI quan trọng nhất ở góc trên trái.'],
    ['data-q16', 2, STAT, 'Dãy 3, 4, 4, 5, 100 — chỉ số nào mô tả "giá trị điển hình" tốt hơn?', ['Trung vị (4)', 'Trung bình (23,2)', 'Giá trị lớn nhất', 'Tổng'], 0, 'Ngoại lai 100 kéo trung bình lên.'],
    ['data-q17', 3, STAT, 'Hai biến có tương quan mạnh nghĩa là?', ['Chúng biến thiên cùng nhau, chưa chắc có quan hệ nhân quả', 'Biến này chắc chắn gây ra biến kia', 'Chúng bằng nhau', 'Dữ liệu bị lỗi'], 0, 'Tương quan không phải nhân quả.'],
    ['data-q18', 3, STAT, 'A/B test cho thấy B tốt hơn A 0,5% với 40 người dùng. Kết luận hợp lý?', ['Mẫu quá nhỏ, chưa đủ tin cậy để kết luận', 'B chắc chắn tốt hơn', 'A tốt hơn', 'Không cần kiểm định'], 0, 'Cần đủ mẫu và kiểm định ý nghĩa thống kê.'],
    ['data-q19', 1, `${XL}|${PY}`, 'Cột ngày tháng bị nhập lẫn "01/02/2025" và "2025-02-01". Việc cần làm?', ['Chuẩn hóa về một định dạng ngày', 'Xóa cả cột', 'Để nguyên', 'Đổi sang chữ'], 0, 'Định dạng không thống nhất làm sai nhóm theo tháng.'],
    ['data-q20', 3, PY, 'Pipeline làm sạch dữ liệu tốt nên?', ['Viết thành các bước có thể chạy lại và ghi chú lý do', 'Sửa tay trực tiếp trong file gốc', 'Không lưu lại bước nào', 'Xóa file gốc sau khi sửa'], 0, 'Giữ file gốc; quy trình tái lập được.']
  ],
  design: [
    ['design-q1', 1, DF, 'Phân cấp thị giác (visual hierarchy) giúp?', ['Người xem biết nên nhìn gì trước', 'Trang có nhiều màu hơn', 'Tải trang nhanh hơn', 'Giảm số trang'], 0, 'Dùng kích thước, độ đậm, màu, vị trí.'],
    ['design-q2', 1, DF, 'Khoảng trắng (white space) trong thiết kế?', ['Giúp nhóm nội dung và dễ đọc hơn', 'Là phần thừa nên bỏ', 'Chỉ dùng cho in ấn', 'Làm trang rối hơn'], 0, 'Khoảng cách là công cụ nhóm thông tin.'],
    ['design-q3', 2, DF, 'Quy tắc lưới 8pt nghĩa là?', ['Khoảng cách, kích thước dùng bội số của 8', 'Mỗi trang có 8 cột', 'Font chữ cỡ 8', 'Chỉ dùng 8 màu'], 0, 'Tạo nhịp điệu đều và dễ bàn giao.'],
    ['design-q4', 2, DF, 'Nên dùng bao nhiêu font chữ trong một giao diện?', ['Thường 1–2 họ font', 'Càng nhiều càng sáng tạo', 'Mỗi tiêu đề một font', 'Ít nhất 5'], 0, 'Dùng độ đậm và cỡ chữ để tạo phân cấp.'],
    ['design-q5', 2, DF, 'Nút hành động chính trên một màn hình nên?', ['Nổi bật nhất và chỉ có một', 'Giống hệt các nút khác', 'Có 4 nút chính ngang nhau', 'Ẩn trong menu'], 0, 'Một hành động chính rõ ràng.'],
    ['design-q6', 1, FIG, 'Component trong Figma dùng để?', ['Tái sử dụng phần tử; sửa bản gốc thì mọi bản sao cập nhật', 'Xuất file PDF', 'Vẽ hình tròn', 'Chia sẻ link'], 0, 'Instance kế thừa từ main component.'],
    ['design-q7', 2, FIG, 'Auto Layout trong Figma tương tự khái niệm nào ở CSS?', ['Flexbox', 'Float', 'Position absolute', 'Table'], 0, 'Tự xếp, giãn cách và co giãn theo nội dung.'],
    ['design-q8', 2, FIG, 'Variants giúp gì?', ['Gom các trạng thái của một component (default, hover, disabled)', 'Đổi ngôn ngữ', 'Tạo trang mới', 'Nén ảnh'], 0, 'Dễ quản lý và chuyển trạng thái.'],
    ['design-q9', 3, FIG, 'Design system gồm những gì?', ['Token (màu, chữ, khoảng cách), component và hướng dẫn sử dụng', 'Chỉ một bảng màu', 'Một file logo', 'Danh sách thành viên'], 0, 'Giúp cả đội thiết kế và lập trình nhất quán.'],
    ['design-q10', 3, FIG, 'Bàn giao (handoff) cho lập trình viên tốt nên có?', ['Spec khoảng cách, trạng thái, responsive và token thay vì mã màu rời', 'Chỉ ảnh chụp màn hình', 'Chỉ file logo', 'Không cần ghi chú'], 0, 'Giảm hỏi đi hỏi lại.'],
    ['design-q11', 1, UR, 'Nghiên cứu người dùng nên làm khi nào?', ['Trước khi thiết kế để hiểu vấn đề thật', 'Sau khi ra mắt mới làm', 'Không cần', 'Chỉ khi có thời gian thừa'], 0, 'Tránh giải quyết sai vấn đề.'],
    ['design-q12', 2, UR, 'Câu hỏi phỏng vấn người dùng nào tốt hơn?', ['"Lần gần nhất bạn làm việc đó, bạn đã làm thế nào?"', '"Bạn có thích tính năng này không?"', '"Ứng dụng của tôi đẹp phải không?"', '"Bạn sẽ trả bao nhiêu tiền?"'], 0, 'Hỏi về hành vi thật trong quá khứ, tránh câu hỏi dẫn dắt.'],
    ['design-q13', 2, UR, 'Persona là gì?', ['Chân dung đại diện nhóm người dùng dựa trên nghiên cứu', 'Ảnh đại diện của nhà thiết kế', 'Một loại font', 'Tên dự án'], 0, 'Giúp cả nhóm nhớ thiết kế cho ai.'],
    ['design-q14', 3, UR, 'Kiểm thử khả dụng (usability test) với 5 người dùng chủ yếu để?', ['Phát hiện phần lớn vấn đề lớn của luồng sử dụng', 'Chứng minh thống kê thiết kế tốt', 'Đo doanh thu', 'Chọn màu đẹp nhất'], 0, 'Theo Nielsen, 5 người tìm ra phần lớn vấn đề.'],
    ['design-q15', 2, UR, 'Trong buổi usability test, người điều phối nên?', ['Giao nhiệm vụ, quan sát, khuyến khích nói to suy nghĩ, không gợi ý', 'Hướng dẫn từng bước cho nhanh', 'Giải thích thiết kế đúng ra sao', 'Tranh luận với người dùng'], 0, 'Mục tiêu là thấy họ gặp khó ở đâu.'],
    ['design-q16', 1, PROTO, 'Wireframe low-fidelity dùng để?', ['Phác cấu trúc, bố cục nhanh trước khi lo màu sắc', 'Bàn giao bản cuối', 'In poster', 'Viết code'], 0, 'Rẻ, nhanh, dễ thay đổi.'],
    ['design-q17', 2, PROTO, 'Prototype tương tác giúp gì?', ['Cho người dùng thử luồng trước khi code', 'Thay thế hoàn toàn lập trình', 'Tăng tốc server', 'Lưu dữ liệu thật'], 0, 'Kiểm chứng ý tưởng sớm, sửa rẻ.'],
    ['design-q18', 3, PROTO, 'Khi nào nên làm prototype high-fidelity?', ['Khi luồng đã được kiểm chứng và cần test chi tiết tương tác/giao diện', 'Ngay ngày đầu tiên', 'Không bao giờ', 'Chỉ khi khách hàng yêu cầu'], 0, 'Đi từ thô đến tinh.'],
    ['design-q19', 2, `${A11Y}|${DF}`, 'Chỉ dùng màu đỏ/xanh để báo lỗi/thành công có vấn đề gì?', ['Người mù màu không phân biệt được; cần thêm icon hoặc chữ', 'Không có vấn đề', 'Màu đỏ bị cấm', 'Tốn mực in'], 0, 'Không truyền thông tin chỉ bằng màu.'],
    ['design-q20', 3, A11Y, 'Vùng chạm (touch target) tối thiểu khuyến nghị trên di động?', ['Khoảng 44–48px', '10px', '20px', '100px'], 0, 'Nút nhỏ quá khó bấm chính xác.']
  ],
  career: [
    ['career-q1', 1, CV, 'CV xin thực tập IT nên dài?', ['1 trang', '5 trang', 'Càng dài càng tốt', 'Nửa dòng'], 0, 'Nhà tuyển dụng đọc lướt vài giây.'],
    ['career-q2', 2, CV, 'Dòng CV nào mạnh nhất?', ['Xây API đặt lịch bằng Node.js, giảm thời gian phản hồi 30%', 'Có kiến thức về Node.js', 'Chăm chỉ, ham học hỏi', 'Từng làm một dự án'], 0, 'Động từ + làm gì + công cụ + kết quả đo được.'],
    ['career-q3', 1, CV, 'Thông tin nào KHÔNG cần trên CV thực tập?', ['Số CMND/CCCD và tình trạng hôn nhân', 'Email và link GitHub', 'Dự án đã làm', 'Kỹ năng'], 0, 'Tránh thông tin cá nhân nhạy cảm.'],
    ['career-q4', 2, CV, 'Gửi CV cho nhiều nơi, cách tốt hơn?', ['Chỉnh CV theo từ khóa trong từng JD', 'Gửi một bản cho tất cả', 'Thêm mọi kỹ năng từng nghe qua', 'Không cần đọc JD'], 0, 'Khớp JD giúp qua vòng lọc.'],
    ['career-q5', 2, CV, 'Email ứng tuyển nên có?', ['Tiêu đề rõ (vị trí – họ tên), 3–5 câu giới thiệu, đính kèm CV PDF', 'Không tiêu đề, chỉ file đính kèm', 'Một bài luận dài', 'Ảnh selfie'], 0, 'Ngắn gọn, lịch sự, dễ tìm lại.'],
    ['career-q6', 1, PORT, 'Một dự án portfolio tốt nên có?', ['Link chạy thử, README, ảnh chụp và phần bạn đã làm', 'Chỉ tên dự án', 'Code không có hướng dẫn', 'Mật khẩu admin'], 0, 'Người xem phải thử được trong 1 phút.'],
    ['career-q7', 2, PORT, 'Case study portfolio nên kể theo cấu trúc?', ['Bối cảnh → vấn đề → quá trình → kết quả → bài học', 'Chỉ ảnh đẹp', 'Danh sách công cụ', 'Lời cảm ơn'], 0, 'Cho thấy cách bạn tư duy.'],
    ['career-q8', 2, PORT, 'Nên chọn dự án portfolio như thế nào?', ['Nhỏ nhưng hoàn chỉnh, giải quyết vấn đề thật, liên quan vị trí ứng tuyển', 'Thật lớn dù chưa xong', 'Copy y nguyên tutorial', 'Càng nhiều dự án dở dang càng tốt'], 0, 'Một dự án hoàn thiện hơn năm dự án dở.'],
    ['career-q9', 3, PORT, 'Dự án nhóm trong portfolio, điều quan trọng nhất cần ghi?', ['Phần việc cụ thể bạn làm và kết quả', 'Tên tất cả thành viên', 'Điểm số môn học', 'Không cần ghi gì'], 0, 'Nhà tuyển dụng tuyển bạn, không tuyển cả nhóm.'],
    ['career-q10', 1, INT, 'STAR trong trả lời phỏng vấn là?', ['Situation – Task – Action – Result', 'Start – Talk – Answer – Repeat', 'Skill – Test – Apply – Review', 'Study – Try – Ask – Rest'], 0, 'Kể chuyện có bối cảnh và kết quả.'],
    ['career-q11', 2, INT, 'Trong STAR, phần nên dài và cụ thể nhất?', ['Action – bạn đã làm gì', 'Situation', 'Lời chào', 'Phần cảm ơn'], 0, 'Dùng "tôi" thay vì "chúng tôi".'],
    ['career-q12', 2, INT, 'Được hỏi "Điểm yếu của bạn là gì?", câu trả lời tốt?', ['Một điểm yếu thật, kèm việc bạn đang làm để cải thiện', '"Tôi không có điểm yếu"', '"Tôi quá cầu toàn"', 'Kể 5 điểm yếu nghiêm trọng'], 0, 'Thành thật và cho thấy tiến bộ.'],
    ['career-q13', 2, INT, 'Gặp câu hỏi kỹ thuật không biết đáp án, nên?', ['Nói thật, trình bày cách bạn sẽ suy luận/tìm hiểu', 'Bịa một câu trả lời', 'Im lặng', 'Đổi chủ đề'], 0, 'Thể hiện tư duy giải quyết vấn đề.'],
    ['career-q14', 1, INT, 'Cuối buổi phỏng vấn được hỏi "Bạn có câu hỏi gì không?", nên?', ['Hỏi về công việc, người hướng dẫn, cách đánh giá thực tập sinh', 'Nói "không" cho nhanh', 'Hỏi ngay về ngày nghỉ', 'Hỏi lương trước tiên'], 0, 'Cho thấy bạn quan tâm thật.'],
    ['career-q15', 3, INT, 'Trả lời "Hãy giới thiệu về bản thân" hiệu quả trong 1 phút?', ['Hiện tại (đang học gì) → đã làm gì nổi bật → vì sao hợp vị trí này', 'Kể từ lúc sinh ra', 'Đọc lại CV từng dòng', 'Nói về sở thích cá nhân'], 0, 'Công thức hiện tại – quá khứ – tương lai.'],
    ['career-q16', 2, PRES, 'Slide thuyết trình tốt nên?', ['Ít chữ, một ý chính mỗi slide, có hình minh họa', 'Chép nguyên văn bài nói', 'Cỡ chữ 10 cho đủ ý', 'Mỗi slide một hiệu ứng'], 0, 'Slide hỗ trợ lời nói, không thay thế.'],
    ['career-q17', 2, PRES, 'Mở đầu bài thuyết trình nên?', ['Nêu vấn đề/kết luận chính để người nghe biết vì sao cần nghe', 'Xin lỗi vì chuẩn bị chưa kỹ', 'Đọc mục lục 2 phút', 'Kể chuyện không liên quan'], 0, 'Nói điều quan trọng nhất trước.'],
    ['career-q18', 3, PRES, 'Bị hỏi câu khó khi thuyết trình, cách xử lý tốt?', ['Cảm ơn, nhắc lại câu hỏi, trả lời phần biết, hẹn bổ sung phần chưa chắc', 'Phản bác người hỏi', 'Bỏ qua', 'Trả lời bừa cho nhanh'], 0, 'Bình tĩnh và trung thực.'],
    ['career-q19', 2, CV, 'Nên theo dõi các hồ sơ đã nộp bằng cách?', ['Bảng tính: công ty, vị trí, ngày nộp, trạng thái, bước tiếp', 'Không cần theo dõi', 'Nhớ trong đầu', 'Nộp lại liên tục mỗi ngày'], 0, 'Biết khi nào cần gửi email nhắc.'],
    ['career-q20', 3, CV, 'Sau phỏng vấn 1 tuần chưa có phản hồi, nên?', ['Gửi email lịch sự hỏi thăm tiến độ', 'Gọi điện liên tục', 'Đăng bài phàn nàn', 'Coi như đã trượt, không làm gì'], 0, 'Một email ngắn thể hiện sự chuyên nghiệp.']
  ],
  soft: [
    ['soft-q1', 1, COMM, 'Lắng nghe chủ động (active listening) là?', ['Tập trung, đặt câu hỏi, tóm tắt lại ý người nói', 'Chờ đến lượt mình nói', 'Ngắt lời để tiết kiệm thời gian', 'Vừa nghe vừa xem điện thoại'], 0, 'Tóm tắt lại giúp tránh hiểu sai.'],
    ['soft-q2', 2, COMM, 'Tin nhắn báo cáo tiến độ tốt nên có?', ['Đã xong gì, đang làm gì, đang vướng gì cần ai hỗ trợ', 'Chỉ "ok"', 'Kể chi tiết từng phút', 'Không cần báo cáo'], 0, 'Ngắn, đủ, có đề xuất.'],
    ['soft-q3', 2, COMM, 'Muốn hỏi người hướng dẫn một vấn đề kỹ thuật, cách hỏi tốt?', ['Nêu mục tiêu, đã thử gì, lỗi cụ thể, câu hỏi rõ ràng', '"Anh ơi code lỗi"', 'Gửi cả thư mục dự án không ghi chú', 'Đợi đến khi họ tự hỏi'], 0, 'Tôn trọng thời gian người khác.'],
    ['soft-q4', 1, `${COMM}|${ROLE}`, 'Email công việc nên có tiêu đề như thế nào?', ['Ngắn, nêu rõ nội dung, ví dụ "[Báo cáo tuần 3] Nhóm A"', 'Để trống', '"Gấp!!!"', '"Xin chào"'], 0, 'Người nhận biết ngay email nói gì.'],
    ['soft-q5', 2, COMM, 'Nhóm bất đồng về cách làm, cách xử lý tốt?', ['Lắng nghe các phương án, so sánh bằng dữ liệu/tiêu chí, thống nhất rồi cùng làm', 'Bỏ phiếu ngay không thảo luận', 'Ai nói to hơn thì thắng', 'Mỗi người làm một kiểu'], 0, '"Disagree and commit".'],
    ['soft-q6', 2, 'Team project|Professional communication', 'Một thành viên thường xuyên trễ hạn. Bước đầu tiên nên làm?', ['Nói chuyện riêng, hỏi nguyên nhân và cùng tìm cách hỗ trợ', 'Phàn nàn với cả lớp', 'Làm thay mà không nói', 'Báo giảng viên ngay'], 0, 'Hiểu nguyên nhân trước khi leo thang.'],
    ['soft-q7', 1, ROLE, 'Ma trận Eisenhower phân loại việc theo?', ['Khẩn cấp và quan trọng', 'Dễ và khó', 'Vui và chán', 'Ngắn và dài'], 0, 'Ưu tiên việc quan trọng trước khi thành khẩn cấp.'],
    ['soft-q8', 1, ROLE, 'Kỹ thuật Pomodoro là?', ['Làm tập trung 25 phút, nghỉ 5 phút', 'Làm liên tục 4 tiếng', 'Chỉ làm buổi tối', 'Làm nhiều việc cùng lúc'], 0, 'Chia nhỏ thời gian để giữ tập trung.'],
    ['soft-q9', 2, ROLE, 'Một việc lớn, hạn 2 tuần. Cách lập kế hoạch tốt?', ['Chia thành bước nhỏ có hạn riêng, làm phần khó trước', 'Để đến 2 ngày cuối', 'Làm phần dễ nhất trước rồi tính', 'Không cần kế hoạch'], 0, 'Phát hiện rủi ro sớm.'],
    ['soft-q10', 2, ROLE, 'Biết chắc sẽ trễ hạn một việc đã nhận, nên?', ['Báo sớm, nêu lý do, đề xuất hạn mới hoặc phần có thể xong trước', 'Im lặng và cố gắng', 'Nộp đúng hạn bản chưa xong mà không nói', 'Đổ lỗi cho người khác'], 0, 'Báo sớm giúp mọi người điều chỉnh.'],
    ['soft-q11', 2, ROLE, 'Học hiệu quả theo khoa học nhận thức nên ưu tiên?', ['Tự kiểm tra (active recall) và ôn cách quãng (spaced repetition)', 'Đọc lại nhiều lần', 'Tô đậm sách', 'Học dồn một đêm'], 0, 'Truy xuất kiến thức giúp nhớ lâu.'],
    ['soft-q12', 2, ROLE, 'Phương pháp Feynman là?', ['Giải thích lại bằng lời đơn giản như dạy người khác', 'Chép bài thật đẹp', 'Học thuộc định nghĩa', 'Xem video tốc độ 2x'], 0, 'Chỗ không giải thích được là chỗ chưa hiểu.'],
    ['soft-q13', 3, ROLE, 'Học một công cụ mới cho dự án trong 1 tuần, cách tốt nhất?', ['Học phần cốt lõi đủ dùng, làm ngay một demo nhỏ, tra thêm khi cần', 'Học hết tài liệu rồi mới làm', 'Xem 20 video giới thiệu', 'Chờ ai đó dạy'], 0, 'Learning by doing.'],
    ['soft-q14', 1, COMM, 'Phản hồi (feedback) cho bạn cùng nhóm nên?', ['Cụ thể, nói về hành vi và tác động, đề xuất cải thiện', 'Chung chung "bạn làm chưa tốt"', 'Nói sau lưng', 'Chỉ khen'], 0, 'Mô hình SBI: Situation – Behaviour – Impact.'],
    ['soft-q15', 2, COMM, 'Nhận phản hồi tiêu cực, phản ứng chuyên nghiệp?', ['Lắng nghe, hỏi rõ ví dụ, cảm ơn và lập kế hoạch sửa', 'Tranh cãi ngay', 'Im lặng và bực bội', 'Bỏ qua'], 0, 'Phản hồi là dữ liệu để tiến bộ.'],
    ['soft-q16', 2, ROLE, 'Yêu cầu dự án thay đổi giữa chừng. Phản ứng thích nghi tốt?', ['Hỏi rõ lý do và ưu tiên mới, đánh giá ảnh hưởng, cập nhật kế hoạch', 'Phản đối vì đã làm xong', 'Tiếp tục làm như cũ', 'Bỏ dự án'], 0, 'Thay đổi là bình thường trong công việc thật.'],
    ['soft-q17', 2, ROLE, 'Thể hiện tính chủ động khi đi thực tập?', ['Làm xong việc thì hỏi thêm việc, đề xuất cải tiến nhỏ có cơ sở', 'Chờ được giao', 'Tự ý đổi cả hệ thống', 'Làm việc riêng'], 0, 'Chủ động nhưng vẫn trao đổi trước.'],
    ['soft-q18', 1, ROLE, 'Lỡ làm sai một việc ảnh hưởng nhóm, nên?', ['Nhận lỗi, khắc phục nhanh, rút kinh nghiệm', 'Giấu đi', 'Đổ cho công cụ', 'Chờ người khác phát hiện'], 0, 'Trách nhiệm tạo niềm tin.'],
    ['soft-q19', 3, COMM, 'Giải thích một vấn đề kỹ thuật cho người không chuyên, nên?', ['Dùng ví dụ đời thường, bỏ thuật ngữ, nói tác động tới họ', 'Dùng càng nhiều thuật ngữ càng chuyên nghiệp', 'Gửi tài liệu dài', 'Nói "khó lắm, không giải thích được"'], 0, 'Điều chỉnh theo người nghe.'],
    ['soft-q20', 3, 'Team project|Role fundamentals', 'Họp nhóm hiệu quả cần?', ['Mục tiêu rõ, chương trình, người ghi chú và chốt việc – người – hạn', 'Nói chuyện tự do 2 tiếng', 'Không cần ghi chú', 'Mời càng nhiều người càng tốt'], 0, 'Kết thúc họp phải có hành động cụ thể.']
  ],
  english: [
    ['english-q1', 1, EN, 'In documentation, "deprecated" means:', ['Still works but should no longer be used; it may be removed', 'Brand new', 'Very fast', 'Required'], 0, 'Tính năng sắp bị bỏ, nên dùng cách thay thế.'],
    ['english-q2', 1, EN, '"The function returns null if the user is not found." When is null returned?', ['When no matching user exists', 'Always', 'When the user is found', 'When the server crashes'], 0, 'Đọc kỹ điều kiện "if".'],
    ['english-q3', 1, EN, 'Choose the correct meaning of "bug":', ['An error in a program', 'A new feature', 'A type of database', 'A meeting'], 0, 'Bug = lỗi phần mềm.'],
    ['english-q4', 2, EN, '"Make sure to install the dependencies before running the app." What should you do first?', ['Install the required packages', 'Run the app', 'Delete the app', 'Write tests'], 0, 'Dependencies = thư viện phụ thuộc.'],
    ['english-q5', 2, EN, 'Which sentence is the most professional update?', ['I fixed the login bug and I am now testing the signup flow.', 'login bug ok', 'I do bug yesterday finish', 'Bug? Done maybe.'], 0, 'Câu đầy đủ, rõ việc đã xong và đang làm.'],
    ['english-q6', 2, EN, '"This endpoint is rate-limited to 60 requests per minute." This means:', ['You can call it at most 60 times per minute', 'It takes 60 minutes to respond', 'It costs 60 dollars', 'It returns 60 items'], 0, 'Vượt giới hạn thường nhận lỗi 429.'],
    ['english-q7', 1, EN, '"Optional" parameter means:', ['You can leave it out', 'You must provide it', 'It is broken', 'It is secret'], 0, 'Ngược lại là "required".'],
    ['english-q8', 2, EN, 'Best way to ask a question in English on a forum?', ['I am trying to X. I tried Y, but I get error Z. What am I missing?', 'Help me pls urgent', 'Code not work', 'Anyone?'], 0, 'Mục tiêu – đã thử – lỗi – câu hỏi.'],
    ['english-q9', 2, EN, '"Backward compatible" means the new version:', ['Still works with code written for older versions', 'Only works with old computers', 'Runs backwards', 'Is slower'], 0, 'Nâng cấp không phá vỡ code cũ.'],
    ['english-q10', 2, EN, 'Choose the correct sentence:', ['Could you review my pull request when you have time?', 'You review my pull request now.', 'Review pull request me.', 'My pull request review you can?'], 0, '"Could you … when you have time?" lịch sự.'],
    ['english-q11', 3, EN, '"The cache is invalidated whenever the underlying data changes." What happens after the data changes?', ['The cached copy is marked out of date', 'The data is deleted', 'The cache becomes faster', 'Nothing happens'], 0, 'Invalidate = làm mất hiệu lực.'],
    ['english-q12', 1, EN, '"Deadline" means:', ['The latest time to finish something', 'The start of a project', 'A type of error', 'A meeting room'], 0, 'Hạn chót.'],
    ['english-q13', 2, EN, 'In an email, "Please find attached my CV" means:', ['The CV file is included with the email', 'Please search for my CV online', 'I lost my CV', 'Send me your CV'], 0, 'Cụm cố định khi gửi file đính kèm.'],
    ['english-q14', 3, EN, '"Assuming the input is sorted, the algorithm runs in O(log n)." What is required?', ['The input must already be sorted', 'The input must be empty', 'The input must be random', 'Nothing'], 0, '"Assuming" nêu điều kiện tiên quyết.'],
    ['english-q15', 2, EN, 'Which word means "to make code cleaner without changing what it does"?', ['Refactor', 'Deploy', 'Debug', 'Release'], 0, 'Refactor = tái cấu trúc.'],
    ['english-q16', 1, EN, 'A polite way to start a work email to someone you do not know:', ['Dear Mr. Nam,', 'Hey bro,', 'Yo!', 'Listen,'], 0, 'Trang trọng với người lạ.'],
    ['english-q17', 3, EN, '"Feel free to reach out if anything is unclear." The writer:', ['Invites you to contact them with questions', 'Wants you to leave', 'Is angry', 'Says everything is wrong'], 0, 'Reach out = liên hệ.'],
    ['english-q18', 2, EN, 'Explain in English: "Mình sẽ làm xong trước thứ Sáu".', ['I will finish it by Friday.', 'I finish Friday before.', 'I am finish on Friday ago.', 'Friday I will finished.'], 0, '"By + thời điểm" = trước hoặc đúng lúc đó.'],
    ['english-q19', 3, EN, '"This approach trades memory for speed." It means:', ['It uses more memory to run faster', 'It uses less memory and is slower', 'It sells memory', 'It is both slow and heavy'], 0, 'Trade A for B = đánh đổi A lấy B.'],
    ['english-q20', 2, EN, 'In a stand-up meeting, "blocker" means:', ['Something that stops you from making progress', 'A finished task', 'A team leader', 'A new feature'], 0, 'Nêu blocker để được hỗ trợ.']
  ]
};

// Extra questions for advanced (stage 2) skills. Topic reviews draw 20 at random from the whole list.
const DOCKER = 'Docker & deployment|Deployment & CI';
const ML = 'Machine learning basics';
const MOTION = 'Interaction & motion';
const SPEC = 'Role specialisation';
const EXTRA = {
  git: [
    ['git-x1', 1, DOCKER, 'Docker image và container khác nhau thế nào?', ['Image là bản mẫu; container là một bản đang chạy từ image đó', 'Giống hệt nhau', 'Container là bản mẫu; image là bản đang chạy', 'Image chỉ dùng cho database'], 0, 'Một image có thể chạy nhiều container.'],
    ['git-x2', 2, DOCKER, 'Dockerfile dùng để?', ['Mô tả các bước tạo image (base, cài thư viện, copy code, lệnh chạy)', 'Lưu dữ liệu người dùng', 'Viết test', 'Cấu hình DNS'], 0, 'docker build đọc Dockerfile.'],
    ['git-x3', 2, DOCKER, 'Vì sao không đưa file .env chứa mật khẩu vào image Docker?', ['Ai có image là đọc được bí mật; nên truyền qua biến môi trường lúc chạy', 'Vì image sẽ quá nặng', 'Vì Docker không đọc được .env', 'Không có vấn đề gì'], 0, 'Tách cấu hình bí mật khỏi bản build.'],
    ['git-x4', 3, DOCKER, 'Ứng dụng chạy tốt ở máy bạn nhưng lỗi trên server. Docker giúp gì?', ['Đóng gói cùng môi trường để chạy giống nhau ở mọi nơi', 'Tự sửa lỗi code', 'Làm server mạnh hơn', 'Không liên quan'], 0, '"Works on my machine" là vấn đề Docker giải quyết.']
  ],
  rest: [
    ['rest-x1', 2, SYS, 'Load balancer dùng để?', ['Chia request cho nhiều server để chịu tải và dự phòng', 'Nén ảnh', 'Mã hóa mật khẩu', 'Tạo database'], 0, 'Một server hỏng thì các server khác vẫn phục vụ.'],
    ['rest-x2', 3, SYS, 'Gửi email xác nhận mất 5 giây làm API đăng ký chậm. Cách hợp lý?', ['Đưa việc gửi email vào hàng đợi (queue) xử lý nền', 'Bắt người dùng chờ', 'Bỏ email xác nhận', 'Tăng timeout của client'], 0, 'Tác vụ chậm không cần kết quả ngay nên chạy bất đồng bộ.']
  ],
  js: [
    ['js-x1', 2, TS, 'Trong TypeScript, function greet(name?: string) có nghĩa là?', ['Tham số name có thể bỏ trống (undefined)', 'name bắt buộc là số', 'Hàm trả về string', 'Lỗi cú pháp'], 0, 'Dấu ? đánh dấu tham số tùy chọn.'],
    ['js-x2', 3, TS, 'Kiểu "string | number" là?', ['Union: giá trị có thể là chuỗi hoặc số', 'Cả chuỗi và số cùng lúc', 'Một mảng', 'Kiểu any'], 0, 'Cần thu hẹp kiểu trước khi dùng phương thức riêng.']
  ],
  test: [
    ['test-x1', 2, FTEST, 'Test component React kiểm tra "bấm nút Thêm thì danh sách có thêm một dòng" là loại test?', ['Test hành vi (component/integration)', 'Test hiệu năng', 'Test bảo mật', 'Test cơ sở dữ liệu'], 0, 'Mô phỏng thao tác người dùng rồi kiểm tra kết quả hiển thị.'],
    ['test-x2', 3, FTEST, 'Snapshot test có nhược điểm gì?', ['Dễ bị cập nhật hàng loạt mà không ai đọc kỹ thay đổi', 'Không chạy được', 'Quá chậm', 'Chỉ chạy trên Safari'], 0, 'Nên kết hợp test hành vi rõ ràng.']
  ],
  data: [
    ['data-x1', 1, ML, 'Học có giám sát (supervised learning) cần gì?', ['Dữ liệu có nhãn (đáp án) để mô hình học', 'Không cần dữ liệu', 'Chỉ cần biểu đồ', 'Một database SQL'], 0, 'Ví dụ: email đã gắn nhãn spam/không spam.'],
    ['data-x2', 2, ML, 'Vì sao chia dữ liệu thành tập train và test?', ['Để đánh giá mô hình trên dữ liệu nó chưa từng thấy', 'Để dữ liệu nhỏ hơn', 'Để chạy nhanh hơn', 'Không cần thiết'], 0, 'Tránh tự đánh giá trên chính dữ liệu đã học.'],
    ['data-x3', 3, ML, 'Mô hình đúng 99% trên train nhưng 60% trên test. Hiện tượng gì?', ['Overfitting (học thuộc, kém tổng quát)', 'Underfitting', 'Dữ liệu hoàn hảo', 'Lỗi biểu đồ'], 0, 'Giảm độ phức tạp hoặc thêm dữ liệu.'],
    ['data-x4', 2, ML, 'Dự đoán giá nhà (một con số) là bài toán?', ['Hồi quy (regression)', 'Phân loại (classification)', 'Phân cụm', 'Không phải ML'], 0, 'Phân loại dự đoán nhãn; hồi quy dự đoán số.'],
    ['data-x5', 2, 'Data storytelling', 'Câu tiêu đề biểu đồ nào kể chuyện tốt hơn?', ['"Doanh thu online tăng 35% sau khi giảm phí giao hàng"', '"Biểu đồ doanh thu"', '"Hình 1"', '"Dữ liệu tháng"'], 0, 'Tiêu đề nên nói luôn điều cần thấy.'],
    ['data-x6', 3, 'Data storytelling', 'Trình bày kết quả phân tích cho ban giám đốc, thứ tự hợp lý?', ['Kết luận và đề xuất trước, rồi bằng chứng, chi tiết để phụ lục', 'Toàn bộ quy trình làm sạch dữ liệu trước', 'Code Python trước', 'Chỉ đưa bảng số'], 0, 'Người bận cần biết "vậy thì sao" trước.']
  ],
  design: [
    ['design-x1', 2, MOTION, 'Animation trong giao diện nên dùng để?', ['Giải thích thay đổi trạng thái, hướng dẫn sự chú ý', 'Trang trí càng nhiều càng tốt', 'Làm người dùng chờ lâu hơn', 'Thay thế nội dung'], 0, 'Chuyển động có mục đích.'],
    ['design-x2', 2, MOTION, 'Thời lượng phù hợp cho phần lớn chuyển động UI nhỏ?', ['Khoảng 150–300ms', '2–3 giây', '10ms', '1 phút'], 0, 'Quá chậm gây khó chịu, quá nhanh khó nhận ra.'],
    ['design-x3', 3, `${MOTION}|Accessibility in design`, 'Người dùng bật "giảm chuyển động" trong hệ điều hành, thiết kế nên?', ['Tắt hoặc giảm hiệu ứng lớn (prefers-reduced-motion)', 'Bỏ qua cài đặt đó', 'Thêm hiệu ứng mạnh hơn', 'Chặn truy cập'], 0, 'Chuyển động mạnh có thể gây chóng mặt.'],
    ['design-x4', 2, 'Developer handoff', 'Trước khi bàn giao, nhà thiết kế nên kiểm tra?', ['Đủ trạng thái (rỗng, lỗi, đang tải) và kích thước màn hình', 'Chỉ màn hình đẹp nhất', 'Số lớp trong file', 'Tên file'], 0, 'Lập trình viên cần mọi trạng thái.'],
    ['design-x5', 2, 'Product thinking', '"Product thinking" bắt đầu từ câu hỏi nào?', ['Vấn đề của ai, quan trọng thế nào, đo thành công ra sao?', 'Màu chủ đạo là gì?', 'Dùng framework nào?', 'Bao nhiêu màn hình?'], 0, 'Giải đúng vấn đề trước khi làm đẹp.'],
    ['design-x6', 3, 'Product thinking', 'Chỉ số nào đo hiệu quả của thay đổi giúp người dùng đặt lịch nhanh hơn?', ['Thời gian hoàn thành và tỷ lệ đặt lịch thành công', 'Số màu trong giao diện', 'Số lượt thích ảnh thiết kế', 'Dung lượng file Figma'], 0, 'Đo kết quả hành vi người dùng.']
  ],
  career: [
    ['career-x1', 1, SPEC, 'Chọn hướng chuyên sâu sau thực tập nên dựa vào?', ['Việc bạn làm tốt, thích làm và nhu cầu thị trường', 'Hướng bạn bè chọn', 'Lương cao nhất bất kể sở thích', 'Ngẫu nhiên'], 0, 'Giao của ba vòng: giỏi – thích – cần.'],
    ['career-x2', 2, SPEC, 'Cách kiểm chứng một hướng chuyên sâu trước khi đầu tư nhiều tháng?', ['Làm một dự án nhỏ 2–3 tuần và nói chuyện với người đang làm nghề', 'Đọc một bài báo', 'Đăng ký ngay khóa học đắt nhất', 'Đổi CV ngay'], 0, 'Thử nhỏ, rẻ, nhanh.'],
    ['career-x3', 2, SPEC, 'Hồ sơ "chữ T" (T-shaped) nghĩa là?', ['Hiểu rộng nhiều mảng và sâu ở một mảng', 'Chỉ biết một thứ', 'Biết sơ sơ mọi thứ', 'Chỉ làm việc nhóm'], 0, 'Rộng để phối hợp, sâu để tạo giá trị.']
  ]
};
for (const [topic, list] of Object.entries(EXTRA)) RAW[topic].push(...list);
export const REVIEW_SIZE = 20;

export const TOPIC_QUESTIONS = Object.fromEntries(Object.entries(RAW).map(([topic, list]) => [topic, list.map(([id, d, tags, q, options, answer, explain]) => ({
  id, topic, d, skills: tags.split('|'), q, options, answer, explain
}))]));

export const ALL_TECH_QUESTIONS = Object.values(TOPIC_QUESTIONS).flat();
export const TECH_BY_ID = new Map(ALL_TECH_QUESTIONS.map((x) => [x.id, x]));

/** Questions that measure a catalogue skill. */
export function questionsForSkill(skill) {
  return ALL_TECH_QUESTIONS.filter((x) => x.skills.includes(skill));
}
