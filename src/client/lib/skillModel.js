// Mirrors the server scoring so slider previews match what will be saved.
export const RATING_SCORE = { 1: 15, 2: 35, 3: 55, 4: 75, 5: 92 };
export const TARGET_LEVEL = 80;
export const previewScore = (rating, evidence = 0) => Math.min(100, (RATING_SCORE[rating] || 0) + evidence);

// Local calendar date key (YYYY-MM-DD) that matches the server's dueDate format.
export function localKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export const RATING_LABELS = [['Chưa biết', 'Not yet'], ['Mới bắt đầu', 'Beginner'], ['Cơ bản', 'Basic'], ['Khá', 'Good'], ['Vững', 'Strong']];

// Where a roadmap task's "Start" goes: straight to the lesson that teaches it.
export const lessonLink = (task) => (task?.lessonId ? `/learn?topic=${task.topicId}&lesson=${task.lessonId}&task=${task.id}` : '/plan');
