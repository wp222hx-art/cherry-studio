/**
 * Seeds initial data into the SQLite database.
 * Run: npm run seed
 */
import { getDb } from '../src/lib/db';
import { hashPassword } from '../src/lib/auth';
import { TRACKS, ACHIEVEMENTS, PROMPTS, allCourses } from '../src/data/seed-data';
import { MODELS } from '../src/data/models-catalog';

function seed() {
  const db = getDb();

  console.log('▶ Seeding tracks...');
  const insTrack = db.prepare(
    `INSERT OR REPLACE INTO tracks (id, code, name, emoji, description, industries, revenue_formula, sort_order, is_core)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const t of TRACKS) {
    insTrack.run(t.id, t.code, t.name, t.emoji, t.description, t.industries, t.revenue_formula, t.sort_order, t.is_core);
  }

  console.log('▶ Seeding courses...');
  const insCourse = db.prepare(
    `INSERT OR REPLACE INTO courses
     (id, track_id, stage, title, subtitle, duration_min, summary, cover_emoji, sort_order, blocks_json, quiz_json, homework_json, auto_generated, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`
  );
  const courses = allCourses();
  for (const c of courses) {
    const auto = c.id.includes('-') ? 1 : 0; // track auto-generated lessons have hyphens
    const isPremium = ['T8-1-1', 'T8-1-2', 'T8-2-1', 'T8-2-2'].includes(c.id);
    insCourse.run(
      c.id,
      c.track_id,
      c.stage,
      c.title,
      c.subtitle,
      c.duration_min,
      c.summary,
      c.cover_emoji,
      c.sort_order,
      JSON.stringify(c.blocks),
      c.quiz ? JSON.stringify(c.quiz) : null,
      c.homework ? JSON.stringify(c.homework) : null,
      isPremium ? 0 : auto
    );
  }
  console.log(`  ✓ ${courses.length} courses seeded`);

  console.log('▶ Seeding prompts...');
  db.prepare('DELETE FROM prompts').run();
  const insPrompt = db.prepare(
    `INSERT INTO prompts (track_id, category, title, body, tags) VALUES (?, ?, ?, ?, ?)`
  );
  for (const p of PROMPTS) insPrompt.run(p.track_id, p.category, p.title, p.body, p.tags);
  console.log(`  ✓ ${PROMPTS.length} prompts seeded`);

  console.log('▶ Seeding achievements...');
  const insAch = db.prepare(
    `INSERT OR REPLACE INTO achievements (id, name, icon, description, condition_json) VALUES (?, ?, ?, ?, ?)`
  );
  for (const a of ACHIEVEMENTS) insAch.run(a.id, a.name, a.icon, a.description, JSON.stringify(a.condition));

  console.log('▶ Seeding default users...');
  const adminExists = db.prepare('SELECT id FROM users WHERE username = ?').get('admin') as any;
  if (!adminExists) {
    db.prepare(
      `INSERT INTO users (username, email, password_hash, full_name, role, member_level, department, position, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`
    ).run('admin', 'admin@opc.com', hashPassword('admin123'), '系统管理员', 'admin', 'incubation', '运营中心', '总管理员');
    console.log('  ✓ admin / admin123');
  }
  const staffExists = db.prepare('SELECT id FROM users WHERE username = ?').get('staff01') as any;
  if (!staffExists) {
    db.prepare(
      `INSERT INTO users (username, email, password_hash, full_name, role, member_level, department, position, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`
    ).run('staff01', 'staff@opc.com', hashPassword('staff123'), '张老师', 'staff', 'incubation', '教学部', '导师');
    console.log('  ✓ staff01 / staff123');
  }
  const learnerExists = db.prepare('SELECT id FROM users WHERE username = ?').get('learner') as any;
  if (!learnerExists) {
    db.prepare(
      `INSERT INTO users (username, email, password_hash, full_name, role, member_level, department, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'active')`
    ).run('learner', 'l@opc.com', hashPassword('learn123'), '李同学', 'member', 'standard', '创作者');
    console.log('  ✓ learner / learn123');
  }

  console.log('▶ Seeding default AI config (placeholder)...');
  const cfg = db.prepare('SELECT id FROM ai_configs WHERE name = ?').get('Default') as any;
  if (!cfg) {
    db.prepare(
      `INSERT INTO ai_configs (name, provider, base_url, default_model, is_active) VALUES (?, ?, ?, ?, 1)`
    ).run('Default', 'openai', process.env.OPENAI_BASE_URL || 'https://www.genspark.ai/api/llm_proxy/v1', 'gpt-5-mini');
  }

  console.log('▶ Seeding sample knowledge docs...');
  db.prepare('DELETE FROM knowledge_docs').run();
  const ks = db.prepare(`INSERT INTO knowledge_docs (track_id, title, type, tags, content, source) VALUES (?,?,?,?,?,?)`);
  ks.run('core', 'OPC社区运营手册（节选）', 'doc', 'OPC,运营,SOP', '本手册是OPC社区的标准运营文件，规范空间、会员、活动、服务、突发事件五大模块。原则：项目优先 / 会员分层 / 数据驱动 / 合规第一。', '《OPC社区运营手册》V2.0');
  ks.run('core', 'OPC课程体系总览', 'spec', 'OPC,课程,体系', '认知→技能→实战→商业 四阶递进；A/B/C/D/E/F + L1-L4 完整课程地图。', '《OPC培训课程体系》V2.0');
  ks.run('t1', '电商客服SOP', 'sop', '电商,客服', '应答原则：30秒首响 / 90秒解决 / 100%记录工单 / 5%抽检；禁词清单与转人工触发条件。', '内部');
  ks.run('t8', '内文AIGC平台说明书', 'spec', '短剧,平台,AIGC', '六大模块、Face-ID统一面孔、服化道规则、版权交易中心介绍。', '《内文AIGC平台》');
  ks.run('t2', '美业合规话术词库', 'doc', '美业,合规', '禁用词：根治/速效/绝对；推荐替代：温和改善/逐步呵护/科学护理。', '法务部');
  ks.run('t5', '招生顾问话术V2', 'sop', '教育,招生', '4分钟首次接待：破冰→学情诊断→产品锚定→试听邀约。', '招生中心');

  console.log('▶ Seeding LLM model catalogue...');
  db.prepare('DELETE FROM llm_models').run();
  const insModel = db.prepare(
    `INSERT INTO llm_models
     (id, name, vendor, category, flagship, free_tier, context_k, modalities, strengths, use_cases, pricing, release_date, api_endpoint, api_model_id, description, docs_url, icon, sort_order, status)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'active')`
  );
  for (const m of MODELS) {
    insModel.run(
      m.id,
      m.name,
      m.vendor,
      m.category,
      m.flagship ? 1 : 0,
      m.free_tier === false ? 0 : 1,
      m.context_k || 0,
      JSON.stringify(m.modalities),
      JSON.stringify(m.strengths),
      JSON.stringify(m.use_cases),
      m.pricing,
      m.release_date,
      m.api_endpoint || '',
      m.api_model_id,
      m.description,
      m.docs_url || '',
      m.icon,
      m.sort_order || 100
    );
  }
  console.log(`  ✓ ${MODELS.length} LLM models seeded`);

  console.log('✅ Seed complete.');
}

seed();
