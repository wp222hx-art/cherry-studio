import type { CourseSeed } from './seed-data';

export const coreCourses: CourseSeed[] = [
  {
    id: 'C01',
    track_id: 'core',
    stage: 0,
    title: 'AI智能体认知革命',
    subtitle: 'LLM + RAG + Tools 三大核心引擎',
    duration_min: 25,
    summary: '从零理解什么是AI智能体，与传统工具的本质差异，10分钟完成你的第一个智能体。',
    cover_emoji: '🧠',
    sort_order: 1,
    blocks: [
      {
        type: 'intro',
        title: '本课你将学到',
        body: '理解AI智能体的本质，掌握"LLM+RAG+Tools"三大核心引擎，并亲手在OPC平台搭建第一个智能体，建立"一人公司"的认知起点。'
      },
      {
        type: 'concept',
        title: '什么是AI智能体（Agent）',
        body: 'AI智能体不是简单的对话机器人，而是具备"理解—决策—调用工具—记忆—产出"完整链路的数字员工。它能像真实员工一样接受任务、查阅资料、调用工具、生成结果。',
        items: [
          'LLM（大语言模型）：智能体的"大脑"，负责语义理解和推理',
          'RAG（检索增强生成）：智能体的"长期记忆"，让回答基于专属知识库',
          'Tools（工具调用）：智能体的"双手"，可调API、查数据库、写文档',
          '工作流编排：把上述能力串成可重复的业务流程'
        ]
      },
      {
        type: 'architecture',
        title: '三大核心引擎架构',
        rows: [
          { 引擎: 'LLM 大脑', 作用: '语义理解 / 推理 / 生成', 代表: 'GPT-5 / Claude / 通义' },
          { 引擎: 'RAG 记忆', 作用: '基于私有知识库回答', 代表: 'Embedding + 向量库' },
          { 引擎: 'Tools 双手', 作用: '调用外部API / 系统', 代表: 'MCP / Function Call' }
        ],
        columns: ['引擎', '作用', '代表']
      },
      {
        type: 'comparison',
        title: '智能体 vs 传统工具',
        columns: ['维度', '传统工具', 'AI智能体'],
        rows: [
          { 维度: '响应方式', 传统工具: '按规则执行', 'AI智能体': '理解意图自适应' },
          { 维度: '上下文', 传统工具: '无记忆', 'AI智能体': '多轮+长期记忆' },
          { 维度: '内容产出', 传统工具: '模板化', 'AI智能体': '个性化生成' },
          { 维度: '复用性', 传统工具: '高耦合', 'AI智能体': '低代码可复制' }
        ]
      },
      {
        type: 'workflow',
        title: '10分钟创建第一个智能体',
        items: [
          'Step 1：登录OPC平台，进入「AI工坊」',
          'Step 2：选择行业模板（电商/美业/餐饮…）',
          'Step 3：粘贴系统提示词（System Prompt）',
          'Step 4：上传3-5份知识文档构建RAG',
          'Step 5：调节Temperature并部署',
          'Step 6：右侧面板对话测试，确认效果即可上线'
        ]
      },
      {
        type: 'tip',
        title: 'OPC核心理念',
        body: '一个人 + AI工具 = 一个完整的内容/服务工作室。掌握智能体搭建能力，意味着你拥有了"一人成军"的杠杆。'
      },
      {
        type: 'summary',
        title: '本课小结',
        items: [
          '智能体 = LLM大脑 + RAG记忆 + Tools双手',
          '相比传统工具，智能体具备意图理解、长期记忆、个性化产出三大优势',
          '在OPC平台上，10分钟即可搭建第一个可对外服务的智能体',
          '下一课：进入C02，掌握OPC全功能实操'
        ]
      }
    ],
    quiz: [
      { q: '以下哪三项构成AI智能体的核心引擎？', options: ['LLM+RAG+Tools', 'CPU+GPU+TPU', 'HTML+CSS+JS', 'API+SDK+UI'], answer: 0, explain: 'LLM负责思考、RAG提供记忆、Tools提供执行能力。' },
      { q: '智能体相比传统工具最显著的优势是什么？', options: ['运行速度更快', '具备意图理解+长期记忆', '不需要电力', '完全免费'], answer: 1 },
      { q: 'RAG的核心作用是？', options: ['加密通信', '让AI基于私有知识库回答', '生成图片', '加速训练'], answer: 1 }
    ]
  },
  {
    id: 'C02',
    track_id: 'core',
    stage: 0,
    title: 'OPC平台全功能实操',
    subtitle: '知识库/对话流/工作流/API一站式',
    duration_min: 35,
    summary: '系统讲解OPC平台四大模块：知识库建设、对话流设计、工作流引擎、API对接，让你从认知走向实操。',
    cover_emoji: '🛠️',
    sort_order: 2,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: '在OPC平台上完成知识库建设、对话流设计、工作流编排和API对接的全链路实操。' },
      { type: 'concept', title: '知识库建设三种方式', items: ['文档上传：PDF/Word/Markdown 自动切片', '网页爬取：URL输入即可建库', 'FAQ结构化：问答对快速冷启动'] },
      { type: 'workflow', title: '对话流设计五步法', items: ['Step 1：定义意图分类（咨询/投诉/购买/售后）', 'Step 2：为每个意图编写槽位（slot）', 'Step 3：设计多轮提问回收信息', 'Step 4：配置兜底话术与转人工节点', 'Step 5：上线A/B测试'] },
      { type: 'architecture', title: '工作流引擎核心节点', columns: ['节点', '作用'], rows: [
        { 节点: '触发器', 作用: '消息/定时/Webhook' },
        { 节点: 'LLM节点', 作用: '语义判断/生成' },
        { 节点: 'API节点', 作用: '调外部系统' },
        { 节点: '条件分支', 作用: 'if/else路由' },
        { 节点: '人工审核', 作用: '关键节点卡控' }
      ]},
      { type: 'practice', title: '实操：搭建一个客服工作流', items: ['新建工作流，命名「售后退换货」', '触发器：选择"消息触发"', '添加LLM节点判断退/换/咨询', '调用OMS订单查询API', '生成退换说明并写入CRM'] },
      { type: 'tip', title: '关键洞察', body: '工作流的价值不在节点多，而在"端到端打穿"——一个完整业务闭环胜过十个零散动作。' },
      { type: 'summary', title: '本课小结', items: ['掌握知识库建设三种方式', '会设计完整的对话流', '能在OPC平台搭建端到端工作流', '下一课：C03 商业变现路径'] }
    ],
    quiz: [
      { q: 'OPC平台知识库建设支持哪些方式？', options: ['仅文档上传', '文档/网页/FAQ三种', '只支持API', '只支持图片'], answer: 1 },
      { q: '工作流中"条件分支"节点的作用是？', options: ['存储数据', '加密', 'if/else路由', '生成图片'], answer: 2 }
    ]
  },
  {
    id: 'C03',
    track_id: 'core',
    stage: 0,
    title: 'AI赋能商业变现',
    subtitle: '降本/增效/创收三大路径 + ROI量化',
    duration_min: 30,
    summary: '掌握AI变现的三大底层路径，理解行业变现公式，学会用ROI模型向老板/客户汇报。',
    cover_emoji: '💰',
    sort_order: 3,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: 'AI变现不是炫技，而是"降本/增效/创收"。本课用财务模型让你看清每一分AI投入到底带来多少回报。' },
      { type: 'concept', title: '变现三大路径', items: ['降本：客服替代/审核替代/翻译替代，节省人力工资', '增效：内容批量产出/线索自动跟进/数据自动报告', '创收：新品类（虚拟形象/AIGC内容）+ 新模式（订阅/分成）'] },
      { type: 'comparison', title: '行业变现公式速览', columns: ['行业', '核心公式', '月增收范围'], rows: [
        { 行业: '电商', 核心公式: '客服节省+转化提升×GMV', 月增收范围: '2-10万' },
        { 行业: '美业', 核心公式: '私域复购+新客转化', 月增收范围: '3-15万' },
        { 行业: '房产金融', 核心公式: '线索转化×单笔佣金', 月增收范围: '5-20万' },
        { 行业: '短剧', 核心公式: '内容产出×分发×付费', 月增收范围: '3-50万' }
      ]},
      { type: 'workflow', title: 'ROI测算五步法', items: ['Step 1：确定基线（无AI时的成本/收入）', 'Step 2：拆解AI干预节点', 'Step 3：估算每节点改进幅度', 'Step 4：扣除AI运行成本（API/算力/培训）', 'Step 5：得出年化ROI与回本周期'] },
      { type: 'tip', title: '汇报技巧', body: '永远用一句话开头：「这套方案 X 个月回本，年化ROI Y%」——管理层只关心这两个数字。' },
      { type: 'summary', title: '本课小结', items: ['AI变现三大路径：降本/增效/创收', '不同行业有专属变现公式', 'ROI五步法是落地汇报的标准模型', '下一课：C04 OPC社区战略'] }
    ],
    quiz: [
      { q: 'AI变现的三大底层路径是？', options: ['降本/增效/创收', '快/省/好', '云/端/边', '硬件/软件/服务'], answer: 0 },
      { q: '汇报ROI时最关键的两个数字是？', options: ['代码行数+测试覆盖率', '回本周期+年化ROI', '员工数+办公面积', '客户数+订单数'], answer: 1 }
    ]
  },
  {
    id: 'C04',
    track_id: 'core',
    stage: 0,
    title: 'OPC社区战略全景',
    subtitle: '国际在线 × 上戏 × 迭代影视 三方战略',
    duration_min: 35,
    summary: '深度解读OPC社区"一人公司"理念、万亿市场、四层技术架构、三屏协作系统与三阶段实施路径。',
    cover_emoji: '🌐',
    sort_order: 4,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: 'OPC = One Person Company。本课全面拆解OPC社区战略：万亿市场、三方合作、技术架构、协作系统、实施路径。' },
      { type: 'concept', title: 'OPC = One Person Company 理念拆解', items: ['一人 + AI = 完整工作室', '通用基础+垂直赛道双轮驱动', '从创作者到一人公司的能力跃迁', '低成本、高单产、可复制'] },
      { type: 'architecture', title: '四层技术架构', columns: ['层', '内容'], rows: [
        { 层: '算力层', 内容: '8.5 PFlops 国产算力支撑' },
        { 层: '模型层', 内容: '多模型聚合 / 国产+海外混合' },
        { 层: '工具层', 内容: '剧本/角色/分镜/混剪/合规' },
        { 层: '应用层', 内容: '8大行业赛道 + 创作者门户' }
      ]},
      { type: 'comparison', title: '万亿级市场数据', columns: ['赛道', '规模', '用户'], rows: [
        { 赛道: '短剧', 规模: '1277亿', 用户: '6.62亿' },
        { 赛道: '漫剧', 规模: '220亿', 用户: '快速增长' },
        { 赛道: 'AI内容', 规模: '万亿+', 用户: '全行业' }
      ]},
      { type: 'workflow', title: '三屏协作系统', items: ['剧本屏：AI剧本生成+分镜编辑', '生成屏：角色/场景/视频生成', '资产屏：素材/版权/项目沉淀'] },
      { type: 'workflow', title: '三阶段实施路径', items: ['P1 试点：核心场景跑通', 'P2 规模：闭环复制', 'P3 出海：制定标准 + 国际推广'] },
      { type: 'tip', title: '战略价值', body: '产教融合五维闭环（课程→平台→项目→导师→成果）让OPC社区成为一个"人才—作品—商业"飞轮。' },
      { type: 'summary', title: '本课小结', items: ['OPC = 一个人 + AI = 一家公司', '四层技术架构构成完整能力栈', '三屏协作 + 三阶段路径推动落地', '下一课：C05 商业模式与产教融合'] }
    ],
    quiz: [
      { q: 'OPC的全称是？', options: ['One Person Company', 'Open Public Cloud', 'Online Pro Coach', 'Office Pro Cell'], answer: 0 },
      { q: '三屏协作系统包含哪三屏？', options: ['手机/平板/电脑', '剧本屏/生成屏/资产屏', '前台/后台/中台', 'iOS/Android/Web'], answer: 1 },
      { q: '短剧市场规模约为？', options: ['10亿', '100亿', '1277亿', '10万亿'], answer: 2 },
      { q: '三阶段路径正确顺序是？', options: ['出海→规模→试点', '试点→规模→出海', '规模→试点→出海', '试点→出海→规模'], answer: 1 },
      { q: '四层技术架构的最底层是？', options: ['应用层', '工具层', '模型层', '算力层'], answer: 3 }
    ]
  },
  {
    id: 'C05',
    track_id: 'core',
    stage: 0,
    title: 'OPC社区商业模式与产教融合',
    subtitle: '七大收入 / KPI体系 / 五大业态 / 认证体系',
    duration_min: 30,
    summary: '解读OPC社区七大收入来源、核心KPI、五大业态变现路径、产教融合五维闭环与三级认证体系。',
    cover_emoji: '🏛️',
    sort_order: 5,
    blocks: [
      { type: 'intro', title: '本课你将学到', body: 'OPC社区如何靠七大收入来源构建持续盈利的商业飞轮。' },
      { type: 'concept', title: '七大收入来源（占比）', items: ['空间运营 25%', '算力服务 20%', '内容分成 18%', '教培业务 15%', '撮合佣金 12%', 'IP授权 8%', '政策补贴 2%'] },
      { type: 'comparison', title: '核心KPI体系', columns: ['指标', '目标'], rows: [
        { 指标: '毛利率', 目标: '≥55%' },
        { 指标: 'LTV/CAC', 目标: '>3' },
        { 指标: '算力利用率', 目标: '>70%' },
        { 指标: '续费率', 目标: '>60%' }
      ]},
      { type: 'workflow', title: '产教融合五维闭环', items: ['课程共建 → 与高校共同开发课程标准', '平台共用 → 学校师生共用OPC平台', '项目共育 → 真实商业项目嵌入教学', '导师共带 → 行业+校内双导师', '成果共评 → 作品同步进入商业评价'] },
      { type: 'concept', title: 'OPC认证体系', items: ['基础级：完成核心+1个赛道阶段1', '专业级：完成1个完整赛道+1个变现案例', '大师级：3个赛道+真实商业作品+导师推荐'] },
      { type: 'tip', title: '飞轮逻辑', body: '入驻 → 创作 → 分发 → 变现 → 扩张 —— 创作者越多，平台越强，吸引更多创作者。' },
      { type: 'summary', title: '本课小结', items: ['七大收入构成多元商业模式', 'KPI体系确保健康增长', '产教融合五维闭环是OPC独有壁垒', '认证体系为创作者提供职业上升路径'] }
    ],
    quiz: [
      { q: 'OPC社区七大收入中占比最高的是？', options: ['空间运营25%', '算力服务20%', '内容分成18%', '教培业务15%'], answer: 0 },
      { q: '产教融合五维闭环的"成果共评"指的是？', options: ['课程评分', '作品同步进入商业评价', '考勤评比', '场地评分'], answer: 1 },
      { q: 'LTV/CAC 健康值应大于？', options: ['1', '2', '3', '10'], answer: 2 },
      { q: '认证体系的最高级别是？', options: ['初级', '中级', '专业级', '大师级'], answer: 3 }
    ]
  }
];
