/** 解析命令 rawInput 中的 JSON 参数。 */
export function parseGenerateArgs(rawInput) {
  const text = (rawInput ?? '').trim();
  if (!text) return { error: '缺少参数：需要 JSON {projectName, requirements}' };
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    return { error: '参数不是合法 JSON，请通过工作台面板触发' };
  }
  const projectName = typeof payload.projectName === 'string' ? payload.projectName.trim() : '';
  const requirements = typeof payload.requirements === 'string' ? payload.requirements.trim() : '';
  if (!projectName) return { error: '项目名不能为空' };
  if (!requirements) return { error: '产品需求不能为空' };
  return { projectName, requirements };
}

/** 组装交给 Agent 的结构化指令。 */
export function buildInstruction(projectName, requirements, cfg) {
  return [
    '你是项目工作台助手。请根据以下输入一次性完成 Confluence 文档与 Jira 任务创建。',
    '',
    `【项目名称】${projectName}`,
    `【产品需求】${requirements}`,
    `【Confluence 空间】${cfg.space}`,
    `【Jira 项目】${cfg.project}`,
    '',
    '任务：',
    '1. 在该 Confluence 空间下建一个以项目名命名的父页面，下面挂三份子文档：',
    '   - 产品需求文档 PRD：背景 / 目标 / 用户故事 / 功能清单 / 验收标准',
    '   - 设计文档：架构 / 模块划分 / 数据模型 / 接口设计',
    '   - QA 文档：测试范围 / 用例 / 验收标准 / 风险点',
    '2. 在该 Jira 项目下建：1 个 Epic → 多个 Story（按功能点）→ 每个 Story 下若干子任务。',
    '   - Epic/Story 描述里回链对应 Confluence 文档。',
    '3. 一次跑完；任一步失败要如实汇报成功/失败清单，不要静默继续或重复创建。',
  ].join('\n');
}
