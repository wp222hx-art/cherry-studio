import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth';
import { validateCourseRow, validateCourse } from '@/lib/course-validator';

/**
 * GET /api/admin/courses-audit?track=xxx&min_score=0
 * Returns a quality report for every course (or a single course via ?id=).
 */
export async function GET(req: NextRequest) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }

  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const track = url.searchParams.get('track');
  const minScore = Number(url.searchParams.get('min_score') || 0);

  const db = getDb();
  let sql = 'SELECT id, track_id, stage, title, subtitle, summary, duration_min, blocks_json, quiz_json, homework_json, auto_generated, status FROM courses';
  const args: any[] = [];
  const where: string[] = [];
  if (id) { where.push('id = ?'); args.push(id); }
  if (track) { where.push('track_id = ?'); args.push(track); }
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY track_id, stage, sort_order';

  const rows = db.prepare(sql).all(...args) as any[];

  const reports = rows.map(r => {
    const rep = validateCourseRow(r);
    return {
      id: r.id,
      track_id: r.track_id,
      stage: r.stage,
      title: r.title,
      auto_generated: r.auto_generated,
      status: r.status,
      score: rep.score,
      ok: rep.ok,
      stats: rep.stats,
      error_count: rep.issues.filter(i => i.level === 'error').length,
      warning_count: rep.issues.filter(i => i.level === 'warning').length,
      info_count: rep.issues.filter(i => i.level === 'info').length,
      issues: rep.issues
    };
  }).filter(r => r.score >= minScore);

  // Summary
  const total = reports.length;
  const passing = reports.filter(r => r.ok).length;
  const avgScore = total ? Math.round(reports.reduce((a, b) => a + b.score, 0) / total) : 0;
  const errorCourses = reports.filter(r => r.error_count > 0).length;

  // bucket distribution
  const buckets = { excellent: 0, good: 0, fair: 0, poor: 0 };
  for (const r of reports) {
    if (r.score >= 90) buckets.excellent++;
    else if (r.score >= 75) buckets.good++;
    else if (r.score >= 60) buckets.fair++;
    else buckets.poor++;
  }

  return ok({
    summary: { total, passing, avg_score: avgScore, error_courses: errorCourses, buckets },
    reports
  });
}

/**
 * POST /api/admin/courses-audit
 * Body: { course } - validate an arbitrary course payload (e.g. from AI generation preview)
 */
export async function POST(req: NextRequest) {
  try {
    requireAdmin();
  } catch {
    return fail('需要管理员权限', 403);
  }
  const data = await req.json();
  if (!data?.course) return fail('course 必填');
  const report = validateCourse(data.course);
  return ok({ report });
}
