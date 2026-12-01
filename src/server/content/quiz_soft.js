// Soft-skill test. Self-rating "1–5" is easy to inflate, so the test combines three methods
// that are used in real hiring assessments:
//   1. Situational judgement (SJT): a realistic work/study scenario with four reactions.
//      Each reaction has a quality score 0–3 (3 = most effective). No reaction is "obviously" wrong.
//   2. Behaviour frequency: how often you actually DID something in the last 3 months
//      (past behaviour predicts future behaviour better than opinions about yourself).
//   3. Validity items: statements almost nobody can honestly agree with. Agreeing with several
//      suggests the answers were polished, so the result is flagged as less reliable.
// Score per skill = 65% SJT + 35% behaviour frequency (0–100). Peer confirmation still weighs more.

const S = (id, skill, q, options) => ({ id, skill, kind: 'sjt', q, options: options.map(([text, score]) => ({ text, score })) });
const F = (id, skill, q) => ({ id, skill, kind: 'freq', q });

export const FREQ_OPTIONS = ['Chưa lần nào', '1–2 lần', '3–5 lần', 'Thường xuyên (hơn 5 lần)'];

export const SOFT_ITEMS = [
  // Teamwork
  S('tw-1', 'Teamwork', 'Nhóm 4 người làm đồ án, còn 3 ngày đến hạn. Phần của một bạn chưa xong và bạn ấy đang ốm.', [
    ['Hỏi bạn ấy phần nào còn dở, chia lại việc trong nhóm và báo giảng viên nếu cần', 3],
    ['Tự làm thay toàn bộ phần đó tối nay mà không bàn với ai', 1],
    ['Chờ bạn ấy khỏe rồi tính, vì đó là phần của bạn ấy', 0],
    ['Nhắn nhóm để mọi người biết tình hình rồi tiếp tục làm phần của mình', 2]]),
  S('tw-2', 'Teamwork', 'Nhóm chọn một hướng làm mà bạn cho là kém hơn ý tưởng của bạn.', [
    ['Nêu lý do bằng ví dụ cụ thể một lần, nếu nhóm vẫn chọn hướng kia thì làm hết sức theo hướng đó', 3],
    ['Đồng ý ngoài miệng nhưng vẫn làm theo cách của mình', 0],
    ['Im lặng làm theo dù thấy có rủi ro', 1],
    ['Đề xuất thử nhanh cả hai hướng trong 1 buổi rồi so sánh', 2]]),
  S('tw-3', 'Teamwork', 'Một bạn trong nhóm bị kẹt ở lỗi code 2 ngày, còn phần của bạn đã xong.', [
    ['Ngồi cùng bạn ấy 30 phút để tìm lỗi, hướng dẫn cách tự gỡ lần sau', 3],
    ['Sửa hộ thật nhanh rồi gửi lại', 2],
    ['Gửi bạn ấy vài link tài liệu', 1],
    ['Không can thiệp vì không phải phần của mình', 0]]),
  F('tw-f1', 'Teamwork', 'Trong 3 tháng qua, bạn đã chủ động giúp một bạn cùng nhóm/lớp giải quyết vấn đề của họ bao nhiêu lần?'),
  F('tw-f2', 'Teamwork', 'Trong 3 tháng qua, bạn đã ghi nhận công khai đóng góp của người khác (trong nhóm chat, buổi họp…) bao nhiêu lần?'),

  // Communication
  S('cm-1', 'Communication', 'Bạn cần báo cho người hướng dẫn rằng tính năng sẽ trễ 2 ngày.', [
    ['Nhắn sớm: tình trạng hiện tại, lý do, ngày mới dự kiến và phần có thể giao trước', 3],
    ['Nhắn "Em xin lỗi, chắc trễ ạ" vào ngày đến hạn', 1],
    ['Cố làm xong rồi giải thích sau', 0],
    ['Gặp trực tiếp xin thêm thời gian, nói lý do', 2]]),
  S('cm-2', 'Communication', 'Bạn phải giải thích cho khách hàng (không biết lập trình) vì sao trang web tải chậm.', [
    ['Dùng ví dụ đời thường, nói tác động tới họ và đề xuất cách khắc phục kèm thời gian', 3],
    ['Giải thích chi tiết về bundle size, cache và CDN', 1],
    ['Nói "do kỹ thuật, anh chị không cần biết"', 0],
    ['Gửi một tài liệu kỹ thuật dài để họ tự đọc', 0]]),
  S('cm-3', 'Communication', 'Trong cuộc họp, một bạn trình bày ý tưởng mà bạn chưa hiểu rõ.', [
    ['Tóm tắt lại điều mình hiểu và hỏi bạn ấy xác nhận', 3],
    ['Hỏi "ý bạn là sao?"', 2],
    ['Im lặng, họp xong hỏi người khác', 1],
    ['Gật đầu cho qua', 0]]),
  F('cm-f1', 'Communication', 'Trong 3 tháng qua, bạn đã thuyết trình hoặc trình bày ý tưởng trước nhóm/lớp bao nhiêu lần?'),
  F('cm-f2', 'Communication', 'Trong 3 tháng qua, bạn đã viết tóm tắt/biên bản sau buổi họp nhóm bao nhiêu lần?'),

  // Time management
  S('tm-1', 'Time management', 'Tuần này bạn có 3 bài tập lớn cùng hạn thứ Sáu và một ca làm thêm.', [
    ['Liệt kê việc, ước lượng thời gian, chia lịch theo ngày và làm bài khó nhất trước', 3],
    ['Làm lần lượt theo thứ tự giảng viên giao', 1],
    ['Làm bài dễ trước cho có cảm giác tiến độ', 1],
    ['Đợi đến thứ Năm rồi thức đêm làm một lượt', 0]]),
  S('tm-2', 'Time management', 'Một bạn nhờ bạn giúp việc mất 3 tiếng, trong khi bạn sắp trễ hạn việc của mình.', [
    ['Nói rõ bạn đang kín lịch, hẹn thời điểm cụ thể có thể giúp hoặc gợi ý người khác', 3],
    ['Nhận lời rồi thức khuya bù', 1],
    ['Từ chối mà không giải thích', 1],
    ['Nhận lời nhưng không làm', 0]]),
  S('tm-3', 'Time management', 'Bạn ước lượng một việc mất 2 giờ, nhưng đã 4 giờ vẫn chưa xong.', [
    ['Dừng lại xem vướng ở đâu, hỏi trợ giúp hoặc thu nhỏ phạm vi, ghi lại để lần sau ước lượng tốt hơn', 3],
    ['Tiếp tục làm đến khi xong bất kể bao lâu', 1],
    ['Bỏ đó làm việc khác, không báo ai', 0],
    ['Báo người liên quan rằng sẽ cần thêm thời gian', 2]]),
  F('tm-f1', 'Time management', 'Trong 3 tháng qua, bạn đã lên kế hoạch tuần (trên giấy, lịch, app) bao nhiêu lần?'),
  F('tm-f2', 'Time management', 'Trong 3 tháng qua, bạn đã nộp bài/hoàn thành việc TRƯỚC hạn ít nhất 1 ngày bao nhiêu lần?'),

  // Problem solving
  S('ps-1', 'Problem solving', 'Ứng dụng báo lỗi bạn chưa gặp bao giờ.', [
    ['Đọc kỹ thông báo lỗi, tái hiện lỗi, tìm kiếm, thử từng giả thuyết và ghi lại', 3],
    ['Hỏi ngay trong nhóm chat kèm ảnh chụp màn hình', 1],
    ['Xóa đoạn code vừa viết và làm lại từ đầu', 1],
    ['Dán lỗi vào công cụ AI và chép nguyên đáp án', 0]]),
  S('ps-2', 'Problem solving', 'Doanh số một cửa hàng giảm 20% và bạn được nhờ tìm nguyên nhân.', [
    ['Chia nhỏ theo sản phẩm, thời gian, kênh bán để khoanh vùng rồi kiểm chứng giả thuyết bằng dữ liệu', 3],
    ['Đưa ra kết luận ngay theo kinh nghiệm', 0],
    ['Hỏi ý kiến nhân viên bán hàng rồi tổng hợp', 2],
    ['Đề xuất chạy quảng cáo để tăng doanh số', 1]]),
  S('ps-3', 'Problem solving', 'Cách giải đầu tiên của bạn không hiệu quả sau nhiều lần thử.', [
    ['Lùi lại, mô tả lại vấn đề, thử một hướng khác hoàn toàn và so sánh', 3],
    ['Tiếp tục chỉnh cách cũ thêm vài lần', 1],
    ['Bỏ cuộc và chuyển sang việc khác', 0],
    ['Nhờ một người khác xem với góc nhìn mới', 2]]),
  F('ps-f1', 'Problem solving', 'Trong 3 tháng qua, bạn đã ghi lại nguyên nhân và cách sửa một lỗi/vấn đề (sổ lỗi, ghi chú) bao nhiêu lần?'),
  F('ps-f2', 'Problem solving', 'Trong 3 tháng qua, bạn đã tự tìm đọc tài liệu chính thức để giải quyết một vấn đề trước khi hỏi người khác bao nhiêu lần?'),

  // Self-learning
  S('sl-1', 'Self-learning', 'Đi thực tập, bạn được giao dùng một framework chưa học bao giờ, hạn 1 tuần.', [
    ['Học phần cốt lõi đủ dùng trong 1–2 ngày, làm demo nhỏ, rồi học tiếp khi gặp vấn đề thật', 3],
    ['Đăng ký một khóa 40 giờ và học hết trước khi làm', 1],
    ['Chờ người hướng dẫn dạy', 0],
    ['Tìm một dự án mẫu và sửa dần theo yêu cầu', 2]]),
  S('sl-2', 'Self-learning', 'Bạn xem xong một video hướng dẫn dài 2 tiếng.', [
    ['Đóng video, tự làm lại từ đầu và viết lại 5 ý chính bằng lời của mình', 3],
    ['Xem lại thêm lần nữa cho chắc', 1],
    ['Lưu link để sau này xem', 0],
    ['Làm theo video từng bước một lần', 2]]),
  S('sl-3', 'Self-learning', 'Bạn nhận ra mình yếu tiếng Anh chuyên ngành.', [
    ['Đặt mục tiêu đo được (mỗi ngày đọc 1 trang tài liệu, ghi 5 từ mới) và theo dõi trong 4 tuần', 3],
    ['Đăng ký một khóa học tiếng Anh tổng quát', 2],
    ['Dùng công cụ dịch cho mọi tài liệu', 1],
    ['Tự nhủ sẽ học khi có thời gian', 0]]),
  F('sl-f1', 'Self-learning', 'Trong 3 tháng qua, bạn đã tự học xong một công cụ/khóa học không bắt buộc bao nhiêu lần?'),
  F('sl-f2', 'Self-learning', 'Trong 3 tháng qua, bạn đã biến điều tự học thành một sản phẩm nhỏ (demo, bài viết, bài thuyết trình) bao nhiêu lần?'),

  // Adaptability
  S('ad-1', 'Adaptability', 'Giữa dự án, khách hàng đổi yêu cầu khiến một phần bạn làm phải bỏ.', [
    ['Hỏi rõ lý do và ưu tiên mới, xem phần nào tái sử dụng được, cập nhật kế hoạch', 3],
    ['Làm theo yêu cầu mới nhưng phàn nàn với nhóm', 1],
    ['Thuyết phục khách hàng giữ yêu cầu cũ', 1],
    ['Tiếp tục làm theo yêu cầu cũ vì đã gần xong', 0]]),
  S('ad-2', 'Adaptability', 'Nhóm chuyển sang dùng một công cụ quản lý công việc mới mà bạn chưa quen.', [
    ['Dành 30 phút tìm hiểu, thử ngay với việc của mình và chia sẻ mẹo cho nhóm', 3],
    ['Dùng tối thiểu, khi cần thì hỏi người khác', 2],
    ['Tiếp tục ghi việc theo cách cũ của mình', 0],
    ['Đề nghị quay lại công cụ cũ', 1]]),
  S('ad-3', 'Adaptability', 'Bài làm của bạn bị góp ý phải sửa nhiều chỗ.', [
    ['Hỏi rõ các điểm chưa hiểu, sắp xếp theo mức quan trọng rồi sửa', 3],
    ['Sửa hết theo góp ý mà không hỏi lại', 2],
    ['Giải thích vì sao cách của mình đúng', 1],
    ['Chỉ sửa những chỗ mình đồng ý', 0]]),
  F('ad-f1', 'Adaptability', 'Trong 3 tháng qua, bạn đã làm lại một phần việc dựa trên góp ý của người khác bao nhiêu lần?'),
  F('ad-f2', 'Adaptability', 'Trong 3 tháng qua, bạn đã thử dùng một công cụ hoặc cách làm hoàn toàn mới cho một nhiệm vụ bao nhiêu lần?'),

  // Responsibility
  S('rs-1', 'Responsibility', 'Bạn phát hiện bài đã nộp có lỗi do mình, chưa ai nhận ra.', [
    ['Báo ngay cho người liên quan, nêu ảnh hưởng và gửi bản sửa', 3],
    ['Sửa lặng lẽ ở lần nộp sau', 1],
    ['Không nói gì vì chưa ai phát hiện', 0],
    ['Báo cho nhóm và nhờ mọi người cùng sửa', 2]]),
  S('rs-2', 'Responsibility', 'Bạn đã hứa gửi tài liệu cho nhóm tối nay nhưng có việc đột xuất.', [
    ['Nhắn ngay cho nhóm, hẹn giờ cụ thể mới và giữ đúng hẹn đó', 3],
    ['Gửi tạm bản chưa xong mà không ghi chú', 1],
    ['Im lặng, sáng mai gửi', 0],
    ['Nhờ một bạn khác gửi thay sau khi đã giải thích', 2]]),
  S('rs-3', 'Responsibility', 'Dự án nhóm bị điểm thấp vì phần tổng hợp, phần mà mọi người cùng làm.', [
    ['Đề xuất họp rút kinh nghiệm, nhận phần trách nhiệm của mình và đề xuất cách làm lần sau', 3],
    ['Chỉ ra ai làm sai phần nào', 0],
    ['Chấp nhận và cho qua', 1],
    ['Tự rút kinh nghiệm cho bản thân', 2]]),
  F('rs-f1', 'Responsibility', 'Trong 3 tháng qua, bạn đã tự kiểm tra lại bài theo checklist trước khi nộp bao nhiêu lần?'),
  F('rs-f2', 'Responsibility', 'Trong 3 tháng qua, bạn đã báo trước cho người khác khi biết mình sẽ trễ hẹn/trễ hạn bao nhiêu lần?'),

  // Initiative
  S('in-1', 'Initiative', 'Thực tập được 2 tuần, bạn làm xong việc được giao sớm hơn dự kiến.', [
    ['Báo đã xong, hỏi việc tiếp theo và đề xuất một cải tiến nhỏ đã nghĩ sẵn', 3],
    ['Ngồi chờ người hướng dẫn giao thêm', 0],
    ['Tự học thêm công nghệ mà team đang dùng', 2],
    ['Tự ý sửa một phần khác của hệ thống', 1]]),
  S('in-2', 'Initiative', 'Bạn thấy quy trình nộp báo cáo của câu lạc bộ rất mất thời gian.', [
    ['Đề xuất một cách làm mới kèm bản thử nghiệm nhỏ cho ban chủ nhiệm', 3],
    ['Than phiền với các thành viên khác', 0],
    ['Nêu vấn đề trong buổi họp', 2],
    ['Tự làm theo cách của mình', 1]]),
  S('in-3', 'Initiative', 'Bạn chưa hiểu rõ yêu cầu của một nhiệm vụ mới.', [
    ['Hỏi lại ngay với câu hỏi cụ thể và xác nhận cách hiểu trước khi làm', 3],
    ['Làm theo cách mình đoán', 1],
    ['Chờ người khác hỏi', 0],
    ['Xem lại tài liệu, nếu vẫn chưa rõ thì hỏi', 2]]),
  F('in-f1', 'Initiative', 'Trong 3 tháng qua, bạn đã xung phong nhận một việc không ai giao bao nhiêu lần?'),
  F('in-f2', 'Initiative', 'Trong 3 tháng qua, bạn đã chủ động nhắn hỏi kinh nghiệm một người đi làm/anh chị khóa trên bao nhiêu lần?')
];

// Validity scale: answering "Đúng" to most of these is very unlikely when answering honestly.
export const VALIDITY_ITEMS = [
  { id: 'v-1', q: 'Tôi chưa bao giờ trễ hạn bất kỳ việc gì, dù chỉ một lần.' },
  { id: 'v-2', q: 'Tôi luôn vui vẻ với mọi góp ý, kể cả khi bị phê bình gay gắt.' },
  { id: 'v-3', q: 'Tôi chưa từng cảm thấy khó chịu với bất kỳ ai trong nhóm.' }
];

export const SOFT_ITEM_BY_ID = new Map(SOFT_ITEMS.map((x) => [x.id, x]));
