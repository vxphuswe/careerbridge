// Ready-made choices for the profile form. Values are chosen so the skill-gap analysis
// recognises them (role names match the role rules, skill names match the known aliases).

export function roleGroup(text = '') {
  const s = String(text).toLowerCase();
  if (/front.?end|\bweb\b|website|ui developer|\breact\b|html|css|giao diện|lập trình web/.test(s)) return 'web';
  if (/back.?end|software|developer|programmer|full.?stack|\bjava\b|\bnode\b|lập trình|phần mềm/.test(s)) return 'backend';
  if (/data|analy|phân tích|dữ liệu/.test(s)) return 'data';
  if (/design|ui.?ux|thiết kế/.test(s)) return 'design';
  return 'general';
}

const T = {
  vi: {
    majors: ['Công nghệ thông tin', 'Khoa học máy tính', 'Kỹ thuật phần mềm', 'Hệ thống thông tin', 'An toàn thông tin', 'Thiết kế đồ họa', 'Quản trị kinh doanh', 'Marketing'],
    roles: ['Lập trình viên Frontend', 'Lập trình viên Backend', 'Lập trình viên Full-stack', 'Chuyên viên phân tích dữ liệu', 'Thiết kế UI/UX'],
    interests: ['Lập trình', 'Thiết kế giao diện', 'Phân tích dữ liệu', 'AI / Machine Learning', 'Game', 'Khởi nghiệp', 'Âm nhạc', 'Thể thao', 'Đọc sách', 'Hoạt động tình nguyện'],
    skills: {
      web: ['HTML cơ bản', 'CSS cơ bản', 'JavaScript cơ bản', 'Git/GitHub', 'Responsive design'],
      backend: ['Java', 'Python', 'SQL', 'API cơ bản', 'Git/GitHub'],
      data: ['Excel', 'SQL', 'Python', 'Trực quan hóa dữ liệu', 'Power BI'],
      design: ['Figma', 'Typography', 'Bố cục', 'Prototype', 'Nghiên cứu người dùng'],
      general: ['Excel', 'Python', 'Tiếng Anh A2', 'Giao tiếp', 'Làm việc nhóm']
    },
    skillsCommon: ['Tiếng Anh A2', 'Giao tiếp', 'Làm việc nhóm', 'Chưa có kỹ năng nào'],
    goals: (role) => [
      `Nắm vững kiến thức nền tảng của vị trí ${role} để nộp hồ sơ thực tập.`,
      'Hoàn thành một dự án nhỏ để đưa vào CV và portfolio.',
      'Cải thiện tiếng Anh kỹ thuật để đọc tài liệu và giao tiếp khi thực tập.',
      'Tự tin trả lời phỏng vấn thực tập.'
    ],
    jd: [
      ['Frontend Intern', 'Thực tập sinh Frontend\nYêu cầu: nắm vững HTML, CSS, JavaScript; biết Git; ưu điểm: React, responsive design.\nKỹ năng mềm: giao tiếp tốt, tiếng Anh đọc hiểu tài liệu kỹ thuật.\nQuyền lợi: được hướng dẫn bởi senior, làm dự án thật.'],
      ['Backend Intern', 'Thực tập sinh Backend\nYêu cầu: hiểu cơ bản Java hoặc Node, REST API, SQL và database; biết Git; có tư duy testing.\nKỹ năng mềm: giao tiếp, làm việc nhóm, tiếng Anh kỹ thuật.'],
      ['Data Analyst Intern', 'Thực tập sinh Phân tích dữ liệu\nYêu cầu: Excel, SQL, Python (pandas); biết trực quan hóa dữ liệu; có khả năng trình bày insight.\nKỹ năng mềm: communication, tiếng Anh.'],
      ['UI/UX Intern', 'Thực tập sinh Thiết kế UI/UX\nYêu cầu: sử dụng Figma, hiểu nguyên tắc design, biết nghiên cứu người dùng và prototype; có portfolio.\nKỹ năng mềm: communication, trình bày ý tưởng.']
    ]
  },
  en: {
    majors: ['Information Technology', 'Computer Science', 'Software Engineering', 'Information Systems', 'Cybersecurity', 'Graphic Design', 'Business Administration', 'Marketing'],
    roles: ['Frontend Developer', 'Backend Developer', 'Full-stack Developer', 'Data Analyst', 'UI/UX Designer'],
    interests: ['Programming', 'Interface design', 'Data analysis', 'AI / Machine Learning', 'Games', 'Startups', 'Music', 'Sports', 'Reading', 'Volunteering'],
    skills: {
      web: ['HTML basics', 'CSS basics', 'JavaScript basics', 'Git/GitHub', 'Responsive design'],
      backend: ['Java', 'Python', 'SQL', 'API basics', 'Git/GitHub'],
      data: ['Excel', 'SQL', 'Python', 'Data visualization', 'Power BI'],
      design: ['Figma', 'Typography', 'Layout', 'Prototype', 'User research'],
      general: ['Excel', 'Python', 'English A2', 'Communication', 'Teamwork']
    },
    skillsCommon: ['English A2', 'Communication', 'Teamwork', 'No skills yet'],
    goals: (role) => [
      `Master the fundamentals of a ${role} role to apply for internships.`,
      'Finish one small project for my CV and portfolio.',
      'Improve technical English to read documentation and communicate during the internship.',
      'Feel confident answering internship interview questions.'
    ],
    jd: [
      ['Frontend Intern', 'Frontend Intern\nRequirements: solid HTML, CSS and JavaScript; familiar with Git; React and responsive design are a plus.\nSoft skills: good communication, able to read technical English documentation.\nBenefits: mentoring from seniors, work on real projects.'],
      ['Backend Intern', 'Backend Intern\nRequirements: basic Java or Node, REST API, SQL and database knowledge; Git; testing mindset.\nSoft skills: communication, teamwork, technical English.'],
      ['Data Analyst Intern', 'Data Analyst Intern\nRequirements: Excel, SQL, Python (pandas); data visualization; able to present insights.\nSoft skills: communication, English.'],
      ['UI/UX Intern', 'UI/UX Design Intern\nRequirements: Figma, design principles, user research and prototyping; a portfolio.\nSoft skills: communication, presenting ideas.']
    ]
  }
};

export const getTemplates = (lang) => T[lang === 'en' ? 'en' : 'vi'];
