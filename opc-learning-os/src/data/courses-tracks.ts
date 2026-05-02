import type { CourseSeed, ContentBlock } from './seed-data';

/**
 * Builder for the 8 industry tracks. Each track has 12 lessons across 4 stages
 * (认知破局 / 平台实操 / 行业深化 / 变现实战).
 * Track 8 (短剧动漫) has 4 hand-written premium lessons + 8 auto-generated.
 */

const STAGE_INFO = [
  { stage: 1, name: '认知破局', count: 2, focus: '行业AI全景图 + 竞品AI化诊断 + 痛点分析' },
  { stage: 2, name: '平台实操', count: 4, focus: '智能客服+核心业务智能体+内容生产+用户运营' },
  { stage: 3, name: '行业深化', count: 4, focus: '垂直细分场景+行业专项方案+数据驱动优化' },
  { stage: 4, name: '变现实战', count: 2, focus: '服务定价体系+获客策略+规模化复制+年度商业计划' }
];

interface TrackProfile {
  id: string;
  emoji: string;
  name: string;
  pains: string[];
  formula: string;
  scenarios: string[];
}

const PROFILES: TrackProfile[] = [
  { id: 't1', emoji: '🛍️', name: '电商零售', pains: ['客服人力高昂', '转化率低', '退换货纠纷多', '运营难规模化'], formula: '客服节省 + 转化提升 × GMV', scenarios: ['智能客服', '商品详情页生成', '私域复购SOP', '直播脚本'] },
  { id: 't2', emoji: '💄', name: '健康美业', pains: ['合规风险高', '成分党难答', '复购依赖私域', '门店服务标准化难'], formula: '私域复购 + 新客转化 - 合规风险', scenarios: ['肤质咨询', '合规种草', '会员复购', '门诊预约'] },
  { id: 't3', emoji: '🍽️', name: '餐饮生活', pains: ['人力贵、流失高', '点餐效率低', '差评处理难', '会员活跃低'], formula: '人力节省 + 翻台率 × 客单价', scenarios: ['智能预订', 'AI点餐推荐', '差评应答', 'Vlog脚本'] },
  { id: 't4', emoji: '🏙️', name: '房产金融', pains: ['线索粗放', '客户决策周期长', '合规要求高', '专业知识门槛高'], formula: '线索转化率 × 单笔佣金', scenarios: ['线索分级', '楼盘陪同', '保险对比', '合规答疑'] },
  { id: 't5', emoji: '🎓', name: '教育招聘', pains: ['获客成本高', '转化漏斗长', '续课率低', '招生顾问素质参差'], formula: '获客成本↓ + 续课率↑', scenarios: ['招生顾问', '学情诊断', '简历润色', '面试模拟'] },
  { id: 't6', emoji: '🏭', name: '工业B2B', pains: ['询盘慢/质量参差', '多语种回邮压力', '认证文件多', '客户决策周期长'], formula: '询盘转化 × 客单价', scenarios: ['英文报价邮件', '展会跟进', 'MOQ协商', '认证文件检索'] },
  { id: 't7', emoji: '🎮', name: '社交营销', pains: ['裂变难持续', '私域沉淀差', 'KOL/KOC难管理', '数据黑箱'], formula: '裂变K值 × 团队规模', scenarios: ['社群裂变', '私域成交', 'KOC孵化', '直播话术'] },
  { id: 't8', emoji: '🎬', name: '短剧动漫创作', pains: ['爆款不可控', '生产成本高', '人物面孔不稳定', '版权交易缺位'], formula: '内容产出 × 平台分发 × 付费转化', scenarios: ['AI剧本', '统一面孔', '一键成片', '版权交易'] }
];

function buildBlocks(profile: TrackProfile, stage: number, lessonInStage: number, stageName: string): ContentBlock[] {
  const intro: ContentBlock = {
    type: 'intro',
    title: '本课你将学到',
    body: `${profile.emoji} ${profile.name}赛道·第${stage}阶段「${stageName}」第${lessonInStage}课。本课聚焦「${profile.scenarios[(lessonInStage - 1) % profile.scenarios.length]}」的实操路径，帮你把方法论落地到真实业务。`
  };

  const stageBlocks: ContentBlock[] = [];

  if (stage === 1) {
    stageBlocks.push(
      { type: 'concept', title: `${profile.name}行业AI全景`, items: profile.pains.map((p, i) => `痛点${i + 1}：${p}`) },
      { type: 'architecture', title: 'AI干预切入点', columns: ['切入点', '价值'], rows: profile.scenarios.map((s, i) => ({ 切入点: s, 价值: ['降本', '增效', '创收', '提质'][i % 4] })) },
      { type: 'tip', title: '关键认知', body: `不要追求"全部用AI替代"，而是找到性价比最高的1-2个切入点先跑通。` }
    );
  } else if (stage === 2) {
    stageBlocks.push(
      { type: 'workflow', title: 'OPC平台搭建步骤', items: ['Step 1：创建知识库（导入产品手册、FAQ、SOP）', 'Step 2：撰写System Prompt（行业模板可一键填充）', 'Step 3：调试多轮对话（覆盖主流意图）', 'Step 4：部署并接入业务渠道（小程序/H5/CRM）', 'Step 5：观察日志，每周迭代Prompt'] },
      { type: 'practice', title: `实操：${profile.scenarios[(lessonInStage - 1) % profile.scenarios.length]} 智能体`, items: ['复制行业模板到OPC工坊', '替换为你公司的产品/服务名词', '上传3份内部资料构建RAG', '邀请3位同事盲测，记录Bad Case', '迭代Prompt直到准确率>90%'] },
      { type: 'tip', title: '提速建议', body: `先用OPC内置模板冷启动，再针对Bad Case微调Prompt，比从零开始快10倍。` }
    );
  } else if (stage === 3) {
    stageBlocks.push(
      { type: 'concept', title: '细分场景拆解', items: profile.scenarios.map(s => `${s}：可拆出 3-5 个子场景独立优化`) },
      { type: 'comparison', title: '行业专项方案对比', columns: ['方案', '优势', '风险'], rows: [
        { 方案: '全自动客服', 优势: '24小时低成本', 风险: '复杂工单转人工不顺' },
        { 方案: '人机协同', 优势: '准确率高', 风险: '人力成本未消失' },
        { 方案: '工作流嵌入', 优势: '系统级降本', 风险: '改造周期长' }
      ]},
      { type: 'workflow', title: '数据驱动优化闭环', items: ['采集对话日志 → 标注Bad Case → 抽样人工复核 → 迭代Prompt/RAG → AB测试上线 → 复盘'] }
    );
  } else if (stage === 4) {
    stageBlocks.push(
      { type: 'concept', title: '服务定价模型', items: ['按月度SaaS订阅（¥499-2999/月）', '按次数计费（¥0.5-5/次）', '按效果分成（GMV的1-3%）', '混合模式（订阅+分成）'] },
      { type: 'workflow', title: '获客与规模化', items: ['Step 1：选定2个标杆客户做案例', 'Step 2：把案例变成1份ROI模板', 'Step 3：投放垂直行业渠道（行业群/展会/小红书）', 'Step 4：把交付流程SOP化、可复制', 'Step 5：建立交付小队，按地区/行业分包'] },
      { type: 'tip', title: '变现公式', body: `${profile.name}：${profile.formula}` },
      { type: 'practice', title: '实战任务：年度商业计划', items: ['列出未来12个月的客户漏斗目标', '估算每月新增MRR', '拆解所需的人力/算力/营销预算', '写一份给老板/投资人的1页PPT'] }
    );
  }

  const summary: ContentBlock = {
    type: 'summary',
    title: '本课小结',
    items: [
      `掌握${profile.name}「${stageName}」阶段的核心方法`,
      `已具备${profile.scenarios[(lessonInStage - 1) % profile.scenarios.length]}场景的落地能力`,
      lessonInStage === STAGE_INFO[stage - 1].count ? `进入下一阶段` : `继续学习同阶段下一课`
    ]
  };

  return [intro, ...stageBlocks, summary];
}

function buildQuiz(profile: TrackProfile, stage: number): { q: string; options: string[]; answer: number }[] {
  return [
    { q: `${profile.name}赛道的核心变现公式是？`, options: [profile.formula, '加班 × 努力', 'KPI × 通胀', '面积 × 月份'], answer: 0 },
    { q: `第${stage}阶段的核心目标是？`, options: STAGE_INFO.map(s => `${s.name}：${s.focus.slice(0, 16)}…`), answer: stage - 1 }
  ];
}

function buildHomework(profile: TrackProfile, stage: number, lessonInStage: number) {
  return {
    description: `${profile.emoji} 完成 ${profile.name} 赛道·第${stage}阶段·第${lessonInStage}课的落地任务。`,
    steps: [
      '在OPC平台创建对应的智能体或工作流',
      '导入你公司或自选品牌的真实资料',
      '运行至少20条测试对话',
      '记录Bad Case并迭代一次Prompt',
      '在「学习笔记」Tab提交一份300字总结'
    ],
    checklist: [
      '智能体已部署',
      '至少20条测试对话',
      'Bad Case记录文档',
      '迭代后准确率提升',
      '300字总结已提交'
    ]
  };
}

// ----- Hand-written premium lessons for Track 8 -----

const t8Premium: CourseSeed[] = [
  {
    id: 'T8-1-1',
    track_id: 't8',
    stage: 1,
    title: 'AI短剧/漫剧行业全景 + 内文AIGC平台介绍',
    subtitle: '万亿赛道地图与平台能力总览',
    duration_min: 30,
    summary: '深度解读AI短剧/漫剧产业链与江苏以梦为马影业内文AIGC平台的整体能力。',
    cover_emoji: '🎬',
    sort_order: 1,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: '全景理解AI短剧/漫剧赛道，掌握内文AIGC平台从剧本到成片的完整能力。' },
      { type: 'concept', title: '行业三大趋势', items: ['短剧用户突破6.62亿，市场规模1277亿', 'AIGC让单集生产成本下降60-90%', '平台分账+付费短剧+广告组合变现成熟'] },
      { type: 'architecture', title: '内文AIGC六大模块', columns: ['模块', '作用'], rows: [
        { 模块: '可视化工作台', 作用: '拖拽式创作' },
        { 模块: '多模型AI引擎', 作用: '文本/图像/视频/音频' },
        { 模块: '无限画布', 作用: '分镜/场景/角色组合' },
        { 模块: '剧本版权交易', 作用: '上架/交易/授权' },
        { 模块: '资产库', 作用: '角色/场景/音效' },
        { 模块: '项目导入导出', 作用: '工业级管理' }
      ]},
      { type: 'tip', title: '差异化优势', body: '内文AIGC独创"统一人物面孔技术（Face-ID Lock + LoRA + 姿态控制）"，解决了AI短剧人物形象不稳定的核心痛点。' },
      { type: 'summary', title: '本课小结', items: ['AI短剧已是万亿赛道', '内文AIGC六大模块构成完整能力', '统一面孔技术是行业差异化护城河', '下一课：六大模块深度拆解'] }
    ],
    quiz: [
      { q: '短剧市场规模约为？', options: ['10亿', '100亿', '1277亿', '1万亿'], answer: 2 },
      { q: '内文AIGC的差异化护城河是？', options: ['更低价', '统一人物面孔技术', '免费使用', '更多模板'], answer: 1 },
      { q: '内文AIGC包含几大核心模块？', options: ['3', '4', '5', '6'], answer: 3 },
      { q: 'Face-ID Lock主要解决什么问题？', options: ['版权', '人物形象不稳定', '剧本生成慢', '渲染质量低'], answer: 1 }
    ]
  },
  {
    id: 'T8-1-2',
    track_id: 't8',
    stage: 1,
    title: '内文AIGC六大核心模块深度拆解',
    subtitle: '可视化工作台 / 引擎 / 画布 / 版权 / 资产 / 项目',
    duration_min: 35,
    summary: '逐一拆解六大模块的能力边界、配合关系与典型工作流。',
    cover_emoji: '🧩',
    sort_order: 2,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: '掌握每个模块的核心能力与组合用法，能在内文AIGC上独立完成一集短剧的从0到1。' },
      { type: 'workflow', title: '一集短剧全流程', items: ['1. 在工作台中新建项目', '2. 用引擎生成剧本+分镜', '3. 在画布上排布场景与角色', '4. 调用资产库填充服化道', '5. 一键成片', '6. 上架版权交易中心'] },
      { type: 'comparison', title: '六模块协同矩阵', columns: ['模块', '上游', '下游'], rows: [
        { 模块: '工作台', 上游: '用户输入', 下游: '所有模块' },
        { 模块: 'AI引擎', 上游: '工作台', 下游: '画布/资产' },
        { 模块: '画布', 上游: 'AI引擎', 下游: '资产/项目' },
        { 模块: '资产库', 上游: '画布/引擎', 下游: '项目' },
        { 模块: '版权交易', 上游: '项目', 下游: '商业变现' }
      ]},
      { type: 'practice', title: '实操：搭建第一集短剧', items: ['新建项目「重生归来」', '用AI引擎生成3分钟剧本', '画布中拖入主角A、配角B', '资产库选择"古风"服化道', '一键成片，导出MP4'] },
      { type: 'summary', title: '本课小结', items: ['六模块各司其职、上下游清晰', '一集短剧 = 工作台→引擎→画布→资产→项目→交易', '熟练后单人单天可产1-2集'] }
    ],
    quiz: [
      { q: '内文AIGC剧本生成属于哪个模块？', options: ['可视化工作台', '多模型AI引擎', '无限画布', '版权交易'], answer: 1 },
      { q: '一集短剧的最后一步是？', options: ['上架版权交易中心', '生成剧本', '导入资产', '调色'], answer: 0 },
      { q: '画布的核心作用是？', options: ['加密剧本', '排布场景与角色', '存储发票', '语音合成'], answer: 1 }
    ]
  },
  {
    id: 'T8-2-1',
    track_id: 't8',
    stage: 2,
    title: 'AI剧本智能生成与分镜脚本',
    subtitle: '从一句话到一集分镜脚本',
    duration_min: 30,
    summary: '掌握用AI从灵感到完整分镜的全流程：题材→大纲→分集→分镜→对白。',
    cover_emoji: '📝',
    sort_order: 3,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: '建立一套可复制的AI剧本生产SOP，解决"剧本灵感够用但分镜慢"的核心瓶颈。' },
      { type: 'workflow', title: '剧本生成五步法', items: ['Step 1：用1句话定题（题材+主角+核心冲突）', 'Step 2：让AI输出3条不同走向的大纲', 'Step 3：选择最优大纲，扩写为分集纲要', 'Step 4：每一集生成分镜脚本（镜头/景别/台词）', 'Step 5：人工把关情绪节奏、留下钩子'] },
      { type: 'concept', title: '爆款短剧三大要素', items: ['前3秒钩子（冲突或反差）', '30秒一次反转', '每集结尾留悬念'] },
      { type: 'tip', title: '提示词模板（可直接复制）', body: '"你是爆款短剧编剧。请围绕「题材+主角+核心冲突」输出一集2分钟剧本：前3秒钩子+30秒反转+悬念结尾，包含场景、人物、台词、运镜。"' },
      { type: 'summary', title: '本课小结', items: ['一句话→分镜：5步法可复制', '前3秒+30秒反转+结尾悬念是铁律', '把"灵感→脚本"变成可量产流水线'] }
    ],
    quiz: [
      { q: '爆款短剧"前3秒"的关键是？', options: ['介绍人物', '冲突或反差', '播放广告', '展示Logo'], answer: 1 },
      { q: '剧本生成五步法的第一步是？', options: ['生成分镜', '一句话定题', '上传素材', '渲染'], answer: 1 },
      { q: '反转应该多少秒一次？', options: ['10秒', '30秒', '60秒', '180秒'], answer: 1 }
    ]
  },
  {
    id: 'T8-2-2',
    track_id: 't8',
    stage: 2,
    title: 'AI角色建模与统一人物面孔技术',
    subtitle: 'Face-ID Lock + LoRA + 姿态控制',
    duration_min: 30,
    summary: '解决AI短剧中"人物前后不一致"的核心痛点，让一个角色跨集稳定出镜。',
    cover_emoji: '🎭',
    sort_order: 4,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: '理解Face-ID Lock + LoRA + 姿态控制的组合原理，掌握角色建模与跨场景调用的标准流程。' },
      { type: 'concept', title: '三件套原理', items: ['Face-ID Lock：锁定面孔特征向量', 'LoRA：训练角色专属风格权重', '姿态控制：通过骨骼/Pose引导生成'] },
      { type: 'workflow', title: '角色建模六步', items: ['上传3-5张主角参考图', '生成Face-ID向量并锁定', '训练LoRA权重（约15分钟）', '设定服化道规则', '导入Pose模板做动作测试', '保存到资产库供画布调用'] },
      { type: 'practice', title: '实操：建模并跨集调用', items: ['上传参考图，命名"林月"', '生成Face-ID + LoRA', '在画布拖入"林月"，切换3个场景', '检查面孔一致性≥95%', '保存到资产库'] },
      { type: 'tip', title: '常见坑点', body: '不要混用过多差异巨大的参考图，会让Face-ID向量"漂移"。建议同一光源、同一表情倾向的3-5张图。' },
      { type: 'summary', title: '本课小结', items: ['Face-ID + LoRA + 姿态 = 跨集一致性', '六步法可复制', '资产库让角色变成可复用资产', '下一阶段：进入行业深化'] }
    ],
    quiz: [
      { q: 'Face-ID Lock的作用是？', options: ['加密人脸', '锁定面孔特征向量', '美颜', '换脸'], answer: 1 },
      { q: '角色LoRA训练大约耗时？', options: ['1秒', '15分钟', '24小时', '一周'], answer: 1 },
      { q: '建模建议参考图数量？', options: ['1张', '3-5张', '50张', '500张'], answer: 1 }
    ]
  }
];

function buildAuto(profile: TrackProfile): CourseSeed[] {
  const list: CourseSeed[] = [];
  let order = 0;
  for (const stageInfo of STAGE_INFO) {
    for (let li = 1; li <= stageInfo.count; li++) {
      order += 1;
      const id = `${profile.id.toUpperCase()}-${stageInfo.stage}-${li}`;
      // For t8 stages 1-2 covered by premium, skip (but keep stage 3 & 4 auto)
      if (profile.id === 't8' && stageInfo.stage <= 2) continue;
      list.push({
        id,
        track_id: profile.id,
        stage: stageInfo.stage,
        title: `${profile.name}·${stageInfo.name}·课时${li}：${profile.scenarios[(li - 1) % profile.scenarios.length]}`,
        subtitle: stageInfo.focus,
        duration_min: stageInfo.stage === 2 ? 90 : 90,
        summary: `${profile.name}赛道第${stageInfo.stage}阶段「${stageInfo.name}」第${li}课。`,
        cover_emoji: profile.emoji,
        sort_order: order,
        blocks: buildBlocks(profile, stageInfo.stage, li, stageInfo.name),
        quiz: buildQuiz(profile, stageInfo.stage),
        homework: buildHomework(profile, stageInfo.stage, li)
      });
    }
  }
  return list;
}

const allTrackCourses: CourseSeed[] = [];
for (const p of PROFILES) {
  if (p.id === 't8') {
    allTrackCourses.push(...t8Premium);
    allTrackCourses.push(...buildAuto(p));
  } else {
    allTrackCourses.push(...buildAuto(p));
  }
}

export const trackCourses: CourseSeed[] = allTrackCourses;
