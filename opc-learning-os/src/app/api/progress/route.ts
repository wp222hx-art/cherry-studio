import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { ok, fail } from '@/lib/utils';
import { requireUser } from '@/lib/auth';
import { todayStr, diffDays } from '@/lib/utils';

export async function GET() {
  let u;
  try { u = requireUser(); } catch { return fail('未登录', 401); }
  const db = getDb();
  const rows = db.prepare('SELECT * FROM user_progress WHERE user_id=?').all(u.uid) as any[];
  const total = (db.prepare("SELECT COUNT(*) as n FROM courses WHERE status='published'").get() as any).n as number;
  const completed = rows.filter(r => r.completed).length;
  const tl = db
    .prepare('SELECT * FROM timeline WHERE user_id=? ORDER BY id DESC LIMIT 30')
    .all(u.uid);
  // per-track progress
  const perTrack = db
    .prepare(
      `SELECT c.track_id as track_id,
        COUNT(c.id) as total,
        COALESCE(SUM(CASE WHEN up.completed=1 THEN 1 ELSE 0 END),0) as completed
       FROM courses c
       LEFT JOIN user_progress up ON up.course_id=c.id AND up.user_id=?
       GROUP BY c.track_id`
    )
    .all(u.uid) as any[];
  const user = db.prepare('SELECT streak_days, last_active_date FROM users WHERE id=?').get(u.uid) as any;
  return ok({
    total,
    completed,
    progress_pct: total ? Math.round((completed / total) * 100) : 0,
    streak: user?.streak_days || 0,
    rows,
    per_track: perTrack,
    timeline: tl
  });
}

export async function POST(req: NextRequest) {
  let u;
  try { u = requireUser(); } catch { return fail('未登录', 401); }
  const { course_id, completed, progress_pct, last_block } = await req.json();
  if (!course_id) return fail('course_id 必填');
  const db = getDb();
  const existing = db.prepare('SELECT * FROM user_progress WHERE user_id=? AND course_id=?').get(u.uid, course_id) as any;
  const wasCompleted = existing?.completed ? 1 : 0;
  const willComplete = completed ? 1 : 0;
  if (existing) {
    db.prepare(
      `UPDATE user_progress SET completed=?, progress_pct=?, last_block=?, completed_at=COALESCE(completed_at, CASE WHEN ?=1 THEN datetime('now') ELSE NULL END), updated_at=datetime('now') WHERE id=?`
    ).run(
      willComplete,
      progress_pct ?? existing.progress_pct,
      last_block ?? existing.last_block,
      willComplete,
      existing.id
    );
  } else {
    db.prepare(
      `INSERT INTO user_progress (user_id, course_id, completed, progress_pct, last_block, completed_at) VALUES (?, ?, ?, ?, ?, ${willComplete ? "datetime('now')" : 'NULL'})`
    ).run(u.uid, course_id, willComplete, progress_pct ?? 0, last_block ?? 0);
  }

  if (willComplete && !wasCompleted) {
    const c = db.prepare('SELECT track_id, title FROM courses WHERE id=?').get(course_id) as any;
    db.prepare('INSERT INTO timeline (user_id, type, course_id, track_id, detail) VALUES (?, ?, ?, ?, ?)').run(
      u.uid,
      'complete',
      course_id,
      c?.track_id,
      c?.title
    );
    // update streak
    const today = todayStr();
    const user = db.prepare('SELECT streak_days, last_active_date FROM users WHERE id=?').get(u.uid) as any;
    let streak = user.streak_days || 0;
    if (user.last_active_date === today) {
      // same day, no change
    } else if (user.last_active_date && diffDays(user.last_active_date, today) === 1) {
      streak += 1;
    } else {
      streak = 1;
    }
    db.prepare('UPDATE users SET streak_days=?, last_active_date=? WHERE id=?').run(streak, today, u.uid);
    // achievement check
    await checkAchievements(u.uid);
  }
  return ok();
}

async function checkAchievements(uid: number) {
  const db = getDb();
  const completedCount = (db.prepare('SELECT COUNT(*) as n FROM user_progress WHERE user_id=? AND completed=1').get(uid) as any).n;
  const grantIfMissing = (id: string) => {
    const has = db.prepare('SELECT 1 FROM user_achievements WHERE user_id=? AND achievement_id=?').get(uid, id);
    if (!has) db.prepare('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)').run(uid, id);
  };
  if (completedCount >= 1) grantIfMissing('a01');
  // core complete: 5 core lessons done
  const coreDone = (db
    .prepare(`SELECT COUNT(*) as n FROM user_progress up JOIN courses c ON c.id=up.course_id WHERE up.user_id=? AND up.completed=1 AND c.track_id='core'`)
    .get(uid) as any).n;
  if (coreDone >= 5) grantIfMissing('a02');
  // stage 1 complete for tracks
  const stage1Map = db
    .prepare(`SELECT c.track_id, COUNT(c.id) as total, SUM(CASE WHEN up.completed=1 THEN 1 ELSE 0 END) as done
              FROM courses c LEFT JOIN user_progress up ON up.course_id=c.id AND up.user_id=?
              WHERE c.stage=1 GROUP BY c.track_id`)
    .all(uid) as any[];
  for (const r of stage1Map) {
    if (r.total > 0 && r.done >= r.total) {
      if (r.track_id === 't1') grantIfMissing('a03');
      if (r.track_id === 't8') grantIfMissing('a04');
    }
  }
  // streak 7
  const u = db.prepare('SELECT streak_days FROM users WHERE id=?').get(uid) as any;
  if (u && u.streak_days >= 7) grantIfMissing('a06');
  // half/champion/all
  const trackPct = db
    .prepare(`SELECT c.track_id, COUNT(c.id) as total, SUM(CASE WHEN up.completed=1 THEN 1 ELSE 0 END) as done
              FROM courses c LEFT JOIN user_progress up ON up.course_id=c.id AND up.user_id=?
              GROUP BY c.track_id`)
    .all(uid) as any[];
  let fullTracks = 0;
  for (const r of trackPct) {
    if (r.track_id === 'core') continue;
    if (r.total > 0 && r.done / r.total >= 0.5) grantIfMissing('a07');
    if (r.total > 0 && r.done >= r.total) {
      grantIfMissing('a08');
      fullTracks++;
    }
  }
  if (fullTracks >= 3) grantIfMissing('a09');
  // stage 4 complete for any track
  const s4 = db
    .prepare(`SELECT c.track_id, COUNT(c.id) as total, SUM(CASE WHEN up.completed=1 THEN 1 ELSE 0 END) as done
              FROM courses c LEFT JOIN user_progress up ON up.course_id=c.id AND up.user_id=?
              WHERE c.stage=4 GROUP BY c.track_id`)
    .all(uid) as any[];
  for (const r of s4) if (r.total > 0 && r.done >= r.total) grantIfMissing('a11');
  // all done
  const totalAll = (db.prepare('SELECT COUNT(*) as n FROM courses').get() as any).n;
  if (completedCount >= totalAll) grantIfMissing('a13');
}
