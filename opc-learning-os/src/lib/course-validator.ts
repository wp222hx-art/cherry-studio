/**
 * Course Validator — schema & quality checks for OPC course content.
 *
 * Validates the 8-block lesson schema, quiz items, and homework structure.
 * Used by:
 *  - Admin "course audit" endpoint to scan all courses
 *  - Lesson editor save flow
 *  - AI-generated course pipeline (post-generation gate)
 */

export interface ContentBlock {
  type: string;
  title?: string;
  body?: string;
  items?: string[];
  steps?: any[];
  rows?: any[];
  [k: string]: any;
}

export interface QuizItem {
  q: string;
  options: string[];
  answer: number; // index
  explain?: string;
}

export interface HomeworkSeed {
  desc: string;
  steps?: string[];
  checklist?: string[];
}

export interface CourseSchema {
  id?: string;
  title?: string;
  subtitle?: string;
  duration?: number | string;
  summary?: string;
  blocks?: ContentBlock[];
  quiz?: QuizItem[];
  homework?: HomeworkSeed | null;
}

export interface ValidationIssue {
  level: 'error' | 'warning' | 'info';
  field: string;
  message: string;
}

export interface ValidationReport {
  ok: boolean;
  score: number; // 0-100
  issues: ValidationIssue[];
  stats: {
    block_count: number;
    block_types: Record<string, number>;
    quiz_count: number;
    homework: boolean;
    word_count: number;
    estimated_minutes: number;
  };
}

const VALID_BLOCK_TYPES = new Set([
  'intro',
  'concept',
  'architecture',
  'workflow',
  'practice',
  'comparison',
  'tip',
  'summary',
  'list',
  'table',
  'quote',
  'code'
]);

const REQUIRED_BLOCK_TYPES = ['intro', 'concept', 'practice', 'summary'];
const RECOMMENDED_BLOCK_TYPES = ['workflow', 'tip'];

export function validateCourse(course: CourseSchema): ValidationReport {
  const issues: ValidationIssue[] = [];
  const blocks = Array.isArray(course.blocks) ? course.blocks : [];
  const quiz = Array.isArray(course.quiz) ? course.quiz : [];
  const homework = course.homework || null;

  // ---- Top-level fields ----
  if (!course.title || course.title.length < 3) {
    issues.push({ level: 'error', field: 'title', message: '标题不能为空且至少 3 个字符' });
  }
  if (course.title && course.title.length > 60) {
    issues.push({ level: 'warning', field: 'title', message: '标题过长（>60字），建议精炼' });
  }
  if (!course.summary || course.summary.length < 10) {
    issues.push({ level: 'warning', field: 'summary', message: '课程摘要缺失或过短（建议 30 字以上）' });
  }
  if (course.duration !== undefined) {
    const dur = Number(course.duration);
    if (!Number.isFinite(dur) || dur <= 0) {
      issues.push({ level: 'warning', field: 'duration', message: '时长字段不是正数' });
    } else if (dur > 120) {
      issues.push({ level: 'info', field: 'duration', message: '时长 >120 分钟，建议拆分为多课时' });
    }
  }

  // ---- Blocks ----
  if (blocks.length === 0) {
    issues.push({ level: 'error', field: 'blocks', message: '课程内容块为空' });
  }
  if (blocks.length < 4) {
    issues.push({ level: 'warning', field: 'blocks', message: `内容块过少（${blocks.length} 块，建议 ≥ 6 块）` });
  }

  const typeCount: Record<string, number> = {};
  let totalWords = 0;
  blocks.forEach((b, i) => {
    if (!b || typeof b !== 'object') {
      issues.push({ level: 'error', field: `blocks[${i}]`, message: '不是合法对象' });
      return;
    }
    if (!b.type) {
      issues.push({ level: 'error', field: `blocks[${i}].type`, message: '缺少 type 字段' });
      return;
    }
    if (!VALID_BLOCK_TYPES.has(b.type)) {
      issues.push({ level: 'warning', field: `blocks[${i}].type`, message: `未知 block 类型："${b.type}"` });
    }
    typeCount[b.type] = (typeCount[b.type] || 0) + 1;
    // Body / items / steps validation
    const bodyLen = (b.body || '').length;
    const itemsLen = Array.isArray(b.items) ? b.items.join(' ').length : 0;
    const stepsLen = Array.isArray(b.steps)
      ? b.steps.reduce((a, s) => a + (typeof s === 'string' ? s.length : JSON.stringify(s).length), 0)
      : 0;
    const blockWordCount = bodyLen + itemsLen + stepsLen;
    totalWords += blockWordCount;
    if (blockWordCount === 0) {
      issues.push({ level: 'warning', field: `blocks[${i}]`, message: `block "${b.type}" 没有任何正文/列表/步骤内容` });
    }
    if (b.type === 'workflow' && !Array.isArray(b.steps)) {
      issues.push({ level: 'warning', field: `blocks[${i}].steps`, message: 'workflow 类型应包含 steps 数组' });
    }
    if (b.type === 'list' && !Array.isArray(b.items)) {
      issues.push({ level: 'warning', field: `blocks[${i}].items`, message: 'list 类型应包含 items 数组' });
    }
  });

  REQUIRED_BLOCK_TYPES.forEach(t => {
    if (!typeCount[t]) issues.push({ level: 'warning', field: 'blocks', message: `建议补充 "${t}" 类型 block` });
  });
  RECOMMENDED_BLOCK_TYPES.forEach(t => {
    if (!typeCount[t]) issues.push({ level: 'info', field: 'blocks', message: `推荐补充 "${t}" 类型 block 提升体感` });
  });

  // ---- Quiz ----
  if (quiz.length === 0) {
    issues.push({ level: 'info', field: 'quiz', message: '没有配置课后测验（建议 ≥ 2 道）' });
  } else if (quiz.length < 2) {
    issues.push({ level: 'info', field: 'quiz', message: `测验题目偏少（仅 ${quiz.length} 题，建议 2-5 题）` });
  }
  quiz.forEach((q, i) => {
    if (!q.q) issues.push({ level: 'error', field: `quiz[${i}].q`, message: '题干缺失' });
    if (!Array.isArray(q.options) || q.options.length < 2) {
      issues.push({ level: 'error', field: `quiz[${i}].options`, message: '选项数量必须 ≥ 2' });
    }
    if (typeof q.answer !== 'number' || q.answer < 0 || (q.options && q.answer >= q.options.length)) {
      issues.push({ level: 'error', field: `quiz[${i}].answer`, message: 'answer 索引越界或非数字' });
    }
    if (!q.explain) issues.push({ level: 'info', field: `quiz[${i}].explain`, message: '建议补充答案解析' });
  });

  // ---- Homework ----
  if (!homework) {
    issues.push({ level: 'info', field: 'homework', message: '没有配置实操作业（建议每课配置 1 个落地任务）' });
  } else {
    if (!homework.desc) issues.push({ level: 'error', field: 'homework.desc', message: '作业描述不能为空' });
    if (!Array.isArray(homework.checklist) || homework.checklist.length < 2) {
      issues.push({ level: 'info', field: 'homework.checklist', message: '建议提供 ≥ 2 项验收清单' });
    }
  }

  // ---- Score ----
  let score = 100;
  for (const it of issues) {
    if (it.level === 'error') score -= 12;
    else if (it.level === 'warning') score -= 5;
    else score -= 1;
  }
  score = Math.max(0, Math.min(100, score));

  const errCount = issues.filter(i => i.level === 'error').length;
  const estimatedMinutes = Math.max(5, Math.round(totalWords / 200)); // ~200 chars/min for Chinese reading

  return {
    ok: errCount === 0,
    score,
    issues,
    stats: {
      block_count: blocks.length,
      block_types: typeCount,
      quiz_count: quiz.length,
      homework: !!homework,
      word_count: totalWords,
      estimated_minutes: estimatedMinutes
    }
  };
}

export function validateCourseRow(row: any): ValidationReport {
  const safe = (s: any, dflt: any) => {
    if (s === undefined || s === null) return dflt;
    if (typeof s !== 'string') return s;
    try {
      return JSON.parse(s);
    } catch {
      return dflt;
    }
  };
  return validateCourse({
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    duration: row.duration_min || row.duration,
    summary: row.summary,
    blocks: safe(row.blocks_json, []),
    quiz: safe(row.quiz_json, []),
    homework: safe(row.homework_json, null)
  });
}
