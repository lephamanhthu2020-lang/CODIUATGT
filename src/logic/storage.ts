import { SafeGoProgress, ShuffledChoice, SkillTopic } from '../types';
import { HIGHLAND_SCENARIOS, TOPIC_LABELS } from '../data/scenarios';
import { QUIZ_QUESTIONS } from '../data/quiz';

export const STORAGE_KEY = 'safego_bacha_anonymous_progress_v1';

export function createEmptyProgress(): SafeGoProgress {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    scenarios: {},
    quiz: {},
    checklistCompletedCount: 0,
    goOrWaitRunCount: 0,
    legalCheckCount: 0,
  };
}

export function loadProgress(): SafeGoProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<SafeGoProgress>;
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      scenarios: parsed.scenarios && typeof parsed.scenarios === 'object' ? parsed.scenarios : {},
      quiz: parsed.quiz && typeof parsed.quiz === 'object' ? parsed.quiz : {},
      checklistCompletedCount:
        typeof parsed.checklistCompletedCount === 'number' ? parsed.checklistCompletedCount : 0,
      goOrWaitRunCount: typeof parsed.goOrWaitRunCount === 'number' ? parsed.goOrWaitRunCount : 0,
      legalCheckCount: typeof parsed.legalCheckCount === 'number' ? parsed.legalCheckCount : 0,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: SafeGoProgress): void {
  try {
    const next: SafeGoProgress = {
      ...progress,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully on restricted devices
  }
}

export function clearProgress(): SafeGoProgress {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return createEmptyProgress();
}

/**
 * Deterministic-seed + session-salt Fisher-Yates shuffle that strictly preserves isCorrect.
 */
export function buildShuffledChoices(
  id: string,
  correctOption: string,
  wrongOption1: string,
  wrongOption2: string,
  salt: number
): ShuffledChoice[] {
  const items: ShuffledChoice[] = [
    { key: `${id}-correct`, text: correctOption, isCorrect: true },
    { key: `${id}-wrong1`, text: wrongOption1, isCorrect: false },
    { key: `${id}-wrong2`, text: wrongOption2, isCorrect: false },
  ];

  // Hash string id + salt to get a reproducible yet varied permutation
  let hash = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let i = items.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
    const j = Math.abs(hash) % (i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }

  return items;
}

export interface PassportStats {
  uniqueScenariosDone: number;
  totalScenarios: number;
  scenariosFirstCorrect: number;
  uniqueQuizDone: number;
  totalQuiz: number;
  quizFirstCorrect: number;
  quizFirstScore: number;
  quizMaxScore: number;
  combinedDone: number;
  combinedFirstCorrect: number;
  firstAttemptAccuracyPercent: number;
  topicStats: {
    topic: SkillTopic;
    label: string;
    done: number;
    total: number;
    firstCorrect: number;
    accuracyPercent: number;
  }[];
  badges: {
    id: string;
    title: string;
    criterion: string;
    earned: boolean;
  }[];
}

export function computePassportStats(progress: SafeGoProgress): PassportStats {
  const scenarioRecords = Object.values(progress.scenarios);
  const quizRecords = Object.values(progress.quiz);

  const uniqueScenariosDone = scenarioRecords.length;
  const scenariosFirstCorrect = scenarioRecords.filter((r) => r.firstAttemptCorrect).length;

  const uniqueQuizDone = quizRecords.length;
  const quizFirstCorrect = quizRecords.filter((r) => r.firstAttemptCorrect).length;
  const quizFirstScore = quizFirstCorrect * 10;

  const combinedDone = uniqueScenariosDone + uniqueQuizDone;
  const combinedFirstCorrect = scenariosFirstCorrect + quizFirstCorrect;
  const firstAttemptAccuracyPercent =
    combinedDone > 0 ? Math.round((combinedFirstCorrect / combinedDone) * 100) : 0;

  const topics: SkillTopic[] = ['legal', 'vehicle', 'weather', 'terrain', 'behavior'];
  const topicStats = topics.map((topic) => {
    const totalS = HIGHLAND_SCENARIOS.filter((s) => s.topic === topic).length;
    const totalQ = QUIZ_QUESTIONS.filter((q) => q.topic === topic).length;
    const doneS = scenarioRecords.filter((r) => r.topic === topic);
    const doneQ = quizRecords.filter((r) => r.topic === topic);
    const done = doneS.length + doneQ.length;
    const firstCorrect =
      doneS.filter((r) => r.firstAttemptCorrect).length +
      doneQ.filter((r) => r.firstAttemptCorrect).length;

    return {
      topic,
      label: TOPIC_LABELS[topic],
      done,
      total: totalS + totalQ,
      firstCorrect,
      accuracyPercent: done > 0 ? Math.round((firstCorrect / done) * 100) : 0,
    };
  });

  const level1Done = QUIZ_QUESTIONS.filter((q) => q.level === 1 && progress.quiz[q.id]).length === 10;
  const level2Done = QUIZ_QUESTIONS.filter((q) => q.level === 2 && progress.quiz[q.id]).length === 10;
  const level3Done = QUIZ_QUESTIONS.filter((q) => q.level === 3 && progress.quiz[q.id]).length === 10;

  const badges = [
    {
      id: 'pre_ride_habit',
      title: 'Thói quen 30 giây cẩn trọng',
      criterion: 'Hoàn thành ít nhất 1 lượt kiểm tra 30 giây trước khi lăn bánh',
      earned: progress.checklistCompletedCount >= 1,
    },
    {
      id: 'decision_thinker',
      title: 'Người cân nhắc Đi hay đợi?',
      criterion: 'Thực hành phân tích ít nhất 1 tình huống Đi hay đợi?',
      earned: progress.goOrWaitRunCount >= 1,
    },
    {
      id: 'highland_explorer_10',
      title: 'Giải mã 10 tình huống vùng cao',
      criterion: 'Hoàn thành từ 10 tình huống khác nhau trở lên trong Giải mã đường vùng cao',
      earned: uniqueScenariosDone >= 10,
    },
    {
      id: 'highland_master_20',
      title: 'Hoàn thành trọn bộ 20 tình huống',
      criterion: 'Hoàn thành đủ 20/20 tình huống đường vùng cao (không đếm trùng)',
      earned: uniqueScenariosDone >= 20,
    },
    {
      id: 'quiz_all_levels',
      title: 'Chinh phục 3 cấp độ ATGT',
      criterion: 'Hoàn thành đủ 30 câu hỏi qua cả 3 cấp độ Thử thách ATGT',
      earned: level1Done && level2Done && level3Done,
    },
    {
      id: 'accuracy_80',
      title: 'Vững vàng nhận diện nguy cơ',
      criterion: 'Đạt tỷ lệ đúng lần đầu từ 80% trở lên sau ít nhất 15 câu/tình huống',
      earned: combinedDone >= 15 && firstAttemptAccuracyPercent >= 80,
    },
  ];

  return {
    uniqueScenariosDone,
    totalScenarios: HIGHLAND_SCENARIOS.length,
    scenariosFirstCorrect,
    uniqueQuizDone,
    totalQuiz: QUIZ_QUESTIONS.length,
    quizFirstCorrect,
    quizFirstScore,
    quizMaxScore: QUIZ_QUESTIONS.length * 10,
    combinedDone,
    combinedFirstCorrect,
    firstAttemptAccuracyPercent,
    topicStats,
    badges,
  };
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportProgressAsJson(progress: SafeGoProgress): void {
  const stats = computePassportStats(progress);
  const payload = {
    application: 'SafeGo Bắc Hà',
    note: 'Dữ liệu học tập ẩn danh (không chứa thông tin cá nhân). Hộ chiếu học tập không phải GPLX hay chứng nhận đủ điều kiện lái xe.',
    exportedAt: new Date().toISOString(),
    summary: {
      uniqueScenariosDone: stats.uniqueScenariosDone,
      totalScenarios: stats.totalScenarios,
      scenariosFirstCorrect: stats.scenariosFirstCorrect,
      uniqueQuizDone: stats.uniqueQuizDone,
      totalQuiz: stats.totalQuiz,
      quizFirstCorrect: stats.quizFirstCorrect,
      quizFirstScore: stats.quizFirstScore,
      firstAttemptAccuracyPercent: stats.firstAttemptAccuracyPercent,
      checklistCompletedCount: progress.checklistCompletedCount,
      goOrWaitRunCount: progress.goOrWaitRunCount,
      legalCheckCount: progress.legalCheckCount,
    },
    topicBreakdown: stats.topicStats,
    earnedBadges: stats.badges.filter((b) => b.earned).map((b) => b.title),
    rawProgress: progress,
  };

  triggerDownload(
    'safego-bacha-tien-trinh-an-danh.json',
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8'
  );
}

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportProgressAsCsv(progress: SafeGoProgress): void {
  const stats = computePassportStats(progress);
  const rows: (string | number | boolean)[][] = [
    ['SafeGo Bac Ha - Bao cao tien trinh hoc tap an danh (khong thu thap thong tin ca nhan)'],
    ['Thoi diem xuat', new Date().toISOString()],
    ['Luu y', 'Ho chieu hoc tap mo phong, KHONG phai giay phep lai xe'],
    [],
    ['CHI SO TONG HOP', 'GIA TRI'],
    ['So tinh huong da lam (khong dem trung)', `${stats.uniqueScenariosDone}/${stats.totalScenarios}`],
    ['So tinh huong dung lan dau', stats.scenariosFirstCorrect],
    ['So cau Thu thach ATGT da lam', `${stats.uniqueQuizDone}/${stats.totalQuiz}`],
    ['Diem lan dau Thu thach ATGT', `${stats.quizFirstScore}/${stats.quizMaxScore}`],
    ['Ty le dung lan dau (%)', `${stats.firstAttemptAccuracyPercent}%`],
    ['So luot kiem tra 30 giay', progress.checklistCompletedCount],
    ['So luot phan tich Di hay doi', progress.goOrWaitRunCount],
    [],
    ['CHU DE KY NANG', 'DA LAM', 'TONG SO', 'DUNG LAN DAU', 'TY LE DUNG LAN DAU (%)'],
    ...stats.topicStats.map((t) => [t.label, t.done, t.total, t.firstCorrect, `${t.accuracyPercent}%`]),
    [],
    ['MA MUC', 'PHAN HE', 'CHU DE', 'DUNG LAN DAU', 'DUNG LAN GAN NHAT', 'SO LAN THU'],
    ...Object.values(progress.scenarios).map((r) => [
      r.id,
      'Giai ma duong vung cao',
      TOPIC_LABELS[r.topic],
      r.firstAttemptCorrect ? 'Co' : 'Khong',
      r.latestCorrect ? 'Co' : 'Khong',
      r.attempts,
    ]),
    ...Object.values(progress.quiz).map((r) => [
      r.id,
      'Thu thach ATGT',
      TOPIC_LABELS[r.topic],
      r.firstAttemptCorrect ? 'Co' : 'Khong',
      r.latestCorrect ? 'Co' : 'Khong',
      r.attempts,
    ]),
  ];

  // UTF-8 BOM for clean Vietnamese rendering in Microsoft Excel
  const csvContent = '\uFEFF' + rows.map((row) => row.map(escapeCsvCell).join(',')).join('\n');
  triggerDownload('safego-bacha-tien-trinh-an-danh.csv', csvContent, 'text/csv;charset=utf-8');
}
