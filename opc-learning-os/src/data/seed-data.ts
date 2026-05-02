/**
 * Seed data extracted/condensed from the user's uploaded MD documents:
 * - OPC_Learning_OS_功能介绍.md
 * - OPC培训课程体系完整版V2.0.md
 * - OPC培训课程体系-补充模块V1.1.md
 * - OPC培训课程体系-实战应用模块V1.2.md
 * - OPC社区运营手册-执行版V2.0-细化版.md
 */

export interface ContentBlock {
  type:
    | 'intro'
    | 'concept'
    | 'architecture'
    | 'workflow'
    | 'practice'
    | 'comparison'
    | 'tip'
    | 'summary';
  title?: string;
  body?: string;
  items?: string[];
  rows?: Array<Record<string, string>>;
  columns?: string[];
}

export interface QuizItem {
  q: string;
  options: string[];
  answer: number;
  explain?: string;
}

export interface CourseSeed {
  id: string;
  track_id: string;
  stage: number;
  title: string;
  subtitle: string;
  duration_min: number;
  summary: string;
  cover_emoji: string;
  sort_order: number;
  blocks: ContentBlock[];
  quiz?: QuizItem[];
  homework?: { description: string; steps: string[]; checklist: string[] };
}

export const TRACKS = [
  { id: 'core', code: 'CORE', name: '通用基础课程', emoji: '🎯', description: '从AI认知到商业变现的完整知识链', industries: '所有学员必修', revenue_formula: '认知升级 → 技能掌握 → 商业落地', sort_order: 0, is_core: 1 },
  { id: 't1', code: 'T1', name: '电商零售', emoji: '🛍️', description: '跨境电商、服装零售、珠宝首饰、家居装饰', industries: '跨境电商/服装/珠宝/家居', revenue_formula: '客服节省 + 转化提升 × GMV = 月增2-10万', sort_order: 1, is_core: 0 },
  { id: 't2', code: 'T2', name: '健康美业', emoji: '💄', description: '美容美妆、保健品、健身减肥、母婴用品', industries: '美容/保健/健身/母婴', revenue_formula: '私域复购 + 新客转化 - 合规风险 = 月增3-15万', sort_order: 2, is_core: 0 },
  { id: 't3', code: 'T3', name: '餐饮生活', emoji: '🍽️', description: '餐饮连锁、旅游出行、宠物用品', industries: '餐饮/旅游/宠物', revenue_formula: '人力节省 + 翻台率×客单提升 = 月增利2-8万', sort_order: 3, is_core: 0 },
  { id: 't4', code: 'T4', name: '房产金融', emoji: '🏙️', description: '房产中介、保险代理、财富管理', industries: '房产/保险/财富', revenue_formula: '线索转化率 × 单笔佣金 = 月增5-20万', sort_order: 4, is_core: 0 },
  { id: 't5', code: 'T5', name: '教育招聘', emoji: '🎓', description: '在线教育、职业培训、猎头招聘', industries: '在线教育/职业培训/猎头', revenue_formula: '获客成本↓ + 续课率↑ = 月增3-12万', sort_order: 5, is_core: 0 },
  { id: 't6', code: 'T6', name: '工业B2B', emoji: '🏭', description: '制造业、外贸出口、企业服务', industries: '制造业/外贸/企业服务', revenue_formula: '询盘转化 × 客单价 = 月增5-30万', sort_order: 6, is_core: 0 },
  { id: 't7', code: 'T7', name: '社交营销', emoji: '🎮', description: '直销/网络营销、游戏娱乐', industries: '直销/网络营销/游戏', revenue_formula: '裂变系数K值 × 团队规模 = 收益指数级增长', sort_order: 7, is_core: 0 },
  { id: 't8', code: 'T8', name: '短剧动漫创作', emoji: '🎬', description: 'AI漫剧、AI短剧、AI商业广告', industries: 'AI短剧/AI漫剧/AI广告', revenue_formula: '内容产出×平台分发×付费转化 = 月收入3-50万', sort_order: 8, is_core: 0 }
];

export const ACHIEVEMENTS = [
  { id: 'a01', name: '初入AI世界', icon: '🎯', description: '完成第一堂课', condition: { type: 'first_complete' } },
  { id: 'a02', name: '基础奠基者', icon: '📚', description: '完成全部5门通用基础课', condition: { type: 'core_complete' } },
  { id: 'a03', name: '电商先锋', icon: '🛍️', description: '完成电商赛道第一阶段', condition: { type: 'stage_complete', track: 't1', stage: 1 } },
  { id: 'a04', name: '短剧新星', icon: '🎬', description: '完成短剧动漫赛道第一阶段', condition: { type: 'stage_complete', track: 't8', stage: 1 } },
  { id: 'a05', name: 'AI工程师', icon: '🤖', description: '在AI工坊部署第一个智能体', condition: { type: 'agent_deploy' } },
  { id: 'a06', name: '连续学习7天', icon: '🔥', description: '保持7天连续学习', condition: { type: 'streak', days: 7 } },
  { id: 'a07', name: '半程英雄', icon: '💪', description: '完成任一赛道50%课时', condition: { type: 'track_pct', pct: 50 } },
  { id: 'a08', name: '赛道冠军', icon: '🏆', description: '完成任一完整赛道', condition: { type: 'track_complete' } },
  { id: 'a09', name: '全能大师', icon: '✨', description: '完成3个以上赛道', condition: { type: 'tracks_complete', count: 3 } },
  { id: 'a10', name: '提示词达人', icon: '💡', description: '使用10个以上提示词', condition: { type: 'prompt_use', count: 10 } },
  { id: 'a11', name: '变现实战家', icon: '🚀', description: '完成任一赛道第四阶段', condition: { type: 'stage_complete_any', stage: 4 } },
  { id: 'a12', name: '知识传播者', icon: '🌟', description: '分享课程给3位好友', condition: { type: 'share', count: 3 } },
  { id: 'a13', name: 'OPC全域大师', icon: '👑', description: '完成全部课程', condition: { type: 'all_complete' } }
];

// 28 Prompts across 9 industries × 5 categories
export const PROMPTS = [
  { track_id: 't1', category: 'service', title: '智能客服欢迎话术', body: '你是专业的电商客服。客户进入店铺后，请根据时段（早/中/晚）以及客户身份（新客/老客/VIP）输出差异化欢迎语，引导对方说明咨询意图（产品/订单/退换货/优惠），不输出无关内容。', tags: '电商,客服,欢迎' },
  { track_id: 't1', category: 'sales', title: '商品详情页转化文案', body: '请基于产品名称、卖点列表、目标人群，输出包含「痛点钩子→核心卖点→使用场景→社交证明→限时促销→行动指令」六段结构的高转化详情页文案，控制在300字内。', tags: '电商,文案,转化' },
  { track_id: 't1', category: 'analysis', title: '电商数据周报', body: '基于本周GMV、UV、转化率、客单价、退货率、TOP10商品、流量来源构成，输出一份500字的数据洞察周报：①核心异常 ②同比/环比 ③根因假设 ④下周三个行动项。', tags: '电商,数据,周报' },
  { track_id: 't2', category: 'content', title: '美业合规种草文案', body: '你是美业小红书达人。请围绕以下产品输出一篇合规种草文：必须包含使用前/使用后体验描述、不可使用「绝对/根治/速效」等违禁词，结尾加一句温和引导。', tags: '美业,内容,合规' },
  { track_id: 't2', category: 'service', title: '肤质咨询机器人', body: '你是专业肤质顾问。请通过5个提问（年龄/肤质/敏感史/目标/预算）逐步收集信息，最后给出适配方案，并提示用户「以专业医美机构面诊为准」。', tags: '美业,客服,咨询' },
  { track_id: 't3', category: 'service', title: '餐厅智能预订助手', body: '你是连锁餐厅前台AI。处理预订时请确认：①门店 ②人数 ③日期/时段 ④儿童/老人需求 ⑤生日/纪念日 ⑥过敏/忌口，并主动推荐当季套餐。', tags: '餐饮,预订,推荐' },
  { track_id: 't3', category: 'marketing', title: '门店活动短视频脚本', body: '请输出一条15秒抖音短视频脚本，结构：①前3秒钩子（冲突/反差） ②核心卖点（菜品/价格/场景） ③社交证明 ④限时CTA。包含运镜与字幕建议。', tags: '餐饮,短视频,营销' },
  { track_id: 't4', category: 'sales', title: '房产线索分级SOP', body: '基于客户的预算、看房次数、贷款资质、决策周期、孩子学区诉求，把线索分为A/B/C/D四级，并对每一级输出推荐跟进话术与下一步动作。', tags: '房产,销售,线索' },
  { track_id: 't4', category: 'analysis', title: '保险产品对比分析', body: '请输出一张「重疾/医疗/年金」三类保险产品对比表，包含：保障范围、保费、缴费年限、赔付条件、退保现金价值、适合人群，并基于客户画像（年龄/职业/家庭）给出推荐。', tags: '金融,保险,对比' },
  { track_id: 't5', category: 'service', title: '招生顾问首次接待', body: '你是教育机构招生顾问。第一次接触家长时，请用4分钟话术完成：①破冰寒暄 ②孩子学情诊断（5个问题） ③产品锚定 ④试听邀约。要求亲切、专业、不催单。', tags: '教育,招生,话术' },
  { track_id: 't5', category: 'content', title: '课程介绍页文案', body: '请输出一段课程介绍：①目标人群 ②学完能力 ③课程大纲（4模块） ④师资 ⑤就业/升学结果 ⑥试听入口。要求口语化、可信、长度<400字。', tags: '教育,文案,介绍' },
  { track_id: 't6', category: 'sales', title: 'B2B询盘报价邮件', body: '你是外贸业务员。基于买家询盘，输出一封英文报价邮件：感谢→产品要点→FOB/CIF报价→MOQ→交期→付款方式→样品政策→签名。语气专业克制。', tags: 'B2B,外贸,询盘' },
  { track_id: 't6', category: 'analysis', title: '客户ROI测算', body: '基于客户行业、采购量、当前成本、我方报价，输出三年ROI测算表：节省成本/效率提升/合规风险下降，并写一段5句话的口头汇报版本。', tags: 'B2B,ROI,分析' },
  { track_id: 't7', category: 'marketing', title: '社群裂变文案', body: '请输出一份社群裂变活动文案：①规则简洁（1段） ②3档奖励 ③参与方法（3步） ④截止时间 ⑤防作弊提示。要求让用户读完立刻有冲动转发。', tags: '社交,裂变,营销' },
  { track_id: 't7', category: 'sales', title: '私域成交话术', body: '你是私域顾问，客户在群内询问产品。请按「需求确认→痛点放大→方案匹配→限时锚定→下单引导」五步话术回复，每段不超过2句话。', tags: '社交,私域,成交' },
  { track_id: 't8', category: 'content', title: 'AI短剧剧本生成', body: '你是爆款短剧编剧。请围绕「霸道总裁/重生/逆袭/穿越」任选其一，输出一集2分钟短剧剧本：前3秒钩子+30秒反转+悬念结尾，包含场景、人物、台词、运镜。', tags: '短剧,剧本,创作' },
  { track_id: 't8', category: 'content', title: 'AI漫剧角色设定', body: '请输出一个漫剧主角的完整设定：①外貌（发型/眼睛/肤色） ②服装（季节×3套） ③性格（核心+反差） ④背景故事（3段） ⑤Face-ID关键词锚点。', tags: '漫剧,角色,设定' },
  { track_id: 't8', category: 'analysis', title: '短剧投流ROI分析', body: '基于已发布的短剧的播放量、完播率、付费转化率、CPM，输出投流复盘报告：①核心异常 ②素材标签效果 ③下一波投放建议。', tags: '短剧,投流,ROI' },
  { track_id: 'core', category: 'sales', title: 'OPC商业计划书', body: '请围绕「一人公司+AI赋能」概念，为一位创作者输出7模块商业计划书：愿景/市场/产品/获客/收入/团队/三年路线图，每模块200字以内。', tags: 'OPC,商业,计划书' },
  { track_id: 'core', category: 'content', title: '创作者90天计划', body: '请为「AI短剧创作者」生成一份90天成长计划：分3个月，每月输出主题/AI工具/任务/预期产出/复盘要点，附加上手清单。', tags: 'OPC,成长,计划' },
  { track_id: 'core', category: 'analysis', title: 'OPC项目ROI分析', body: '基于7大收入来源（空间/算力/内容/教培/撮合/IP/政策），输出一份OPC社区年度ROI模型：收入预测、成本拆解、盈亏平衡点、敏感性分析。', tags: 'OPC,ROI,模型' },
  { track_id: 't1', category: 'marketing', title: '电商投放素材脚本', body: '请输出一组（5条）信息流投放短视频脚本，每条15秒，分别针对：新客/价格敏感/成分党/送礼场景/复购客，统一CTA为下载/下单。', tags: '电商,投放,脚本' },
  { track_id: 't2', category: 'analysis', title: '美业用户LTV分析', body: '基于用户分层（新客/复购客/VIP），输出每层的LTV测算：月度复购率、客单价、留存周期、转介绍系数，并给出每层的运营动作。', tags: '美业,LTV,分析' },
  { track_id: 't3', category: 'content', title: '宠物店日常Vlog脚本', body: '请输出一条60秒「宠物店日常」Vlog脚本：3-4个小场景，每场景10-15秒，重点呈现「专业+治愈感」，包含字幕、BGM、运镜建议。', tags: '宠物,Vlog,内容' },
  { track_id: 't4', category: 'content', title: '楼盘卖点速览图文', body: '请输出一篇朋友圈9宫格图文文案：3张主图卖点(总价/学区/地铁) + 6张辅图(户型/园林/精装/物业/配套/案例)，每图配20字内文案。', tags: '房产,内容,图文' },
  { track_id: 't5', category: 'marketing', title: '招生海报文案', body: '请输出一张招生海报核心文案：主标题(冲击力<10字) + 副标题(承诺<20字) + 3个亮点 + 1句紧迫感CTA + 报名通道。', tags: '教育,海报,招生' },
  { track_id: 't6', category: 'service', title: 'B2B官网在线客服', body: '你是工业B2B在线客服AI。请引导访客留下：①公司名称 ②联系人 ③国家 ④品类 ⑤需求量 ⑥交期。语气专业，不输出报价。', tags: 'B2B,客服,留资' },
  { track_id: 't7', category: 'content', title: '游戏直播开播话术', body: '请输出一段游戏直播主播开播3分钟话术：自我介绍→今日玩什么→上车福利→礼物答谢→关注引导。要求节奏感强，互动性高。', tags: '游戏,直播,话术' },
  { track_id: 't8', category: 'marketing', title: '短剧封面标题A/B方案', body: '请基于剧情核心冲突，输出5组「封面标题A/B方案」：A走情绪冲击路线，B走悬念反差路线，每组附预测点击率假设。', tags: '短剧,封面,A/B' }
];

// ----- Course content blocks (full text) -----

import { coreCourses } from './courses-core';
import { trackCourses } from './courses-tracks';

export { coreCourses, trackCourses };

export function allCourses(): CourseSeed[] {
  return [...coreCourses, ...trackCourses];
}
