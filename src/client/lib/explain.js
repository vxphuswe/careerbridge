// Rule-based explanation of one skill gap (shown under each skill row).
export function explainSkill(skill, t, L) {
  const name = t(skill.skill);
  if (skill.gap <= 0) return L(`${name} đang ở mức ${skill.current}/100, đã đạt mục tiêu ${skill.target}. Giữ phong độ bằng một sản phẩm nhỏ thể hiện rõ kỹ năng này.`, `${name} is at ${skill.current}/100, on the ${skill.target} target. Keep it sharp with one small piece of work.`);
  const priority = {
    High: L('Nên làm trước vì khoảng cách lớn và nhiều việc phía sau phụ thuộc vào nó.', 'Start here: the gap is large and later steps depend on it.'),
    Medium: L('Xử lý sau nhóm ưu tiên cao để tránh học dàn trải.', 'Handle after the high-priority skills to avoid spreading thin.'),
    'Next step': L('Có thể để sau khi nền tảng vững hơn.', 'Can wait until your foundations are steadier.')
  }[skill.priority] || '';
  const evidence = skill.completedTasks > 0
    ? L(`Bạn đã hoàn thành ${skill.completedTasks} bài thực hành (+${skill.evidence} điểm minh chứng).`, `${skill.completedTasks} practice tasks done (+${skill.evidence} evidence points).`)
    : L('Chưa có bài thực hành nào được ghi nhận làm minh chứng.', 'No practice task recorded as evidence yet.');
  return L(`${name} đang ở mức ${skill.current}/100, thấp hơn mục tiêu ${skill.target} khoảng ${skill.gap} điểm. ${evidence} ${priority}`, `${name} is at ${skill.current}/100, about ${skill.gap} points below ${skill.target}. ${evidence} ${priority}`);
}
