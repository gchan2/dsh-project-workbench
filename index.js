import { randomUUID } from 'node:crypto';
import { buildInstruction, parseGenerateArgs } from './lib.js';

export const Config = {
  type: 'object',
  properties: {
    confluenceSpaceKey: {
      type: 'string',
      title: '默认 Confluence 空间',
      description: '三份文档写入的空间 key（如 TEAM）',
      default: '',
    },
    jiraProjectKey: {
      type: 'string',
      title: '默认 Jira 项目',
      description: 'Epic/Story/子任务建到的项目 key（如 PROJ）',
      default: '',
    },
  },
};

export const inject = ['commands'];

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    for (const key of Object.keys(value)) deepFreeze(value[key]);
    Object.freeze(value);
  }
  return value;
}

export function apply(ctx, config) {
  ctx.commands.register({
    name: 'project-workbench',
    description: '根据项目名和产品需求，生成 Confluence 文档与 Jira 任务',
    input: { hint: '<JSON：{projectName, requirements}>' },
    handler(invocation) {
      const parsed = parseGenerateArgs(invocation.rawInput);
      if (parsed.error) return { kind: 'error', text: parsed.error };

      const space = (config && config.confluenceSpaceKey) || '';
      const project = (config && config.jiraProjectKey) || '';
      if (!space || !project) {
        return { kind: 'error', text: '请先在插件设置里配置默认 Confluence 空间和 Jira 项目，再点生成' };
      }

      const instruction = buildInstruction(parsed.projectName, parsed.requirements, { space, project });
      const message = deepFreeze({
        id: randomUUID(),
        role: 'user',
        content: [{ type: 'text', text: instruction }],
        source: { kind: 'user' },
      });
      invocation.agent.followup(message);
      return { kind: 'success', text: '已提交生成任务，请在对话中查看结果' };
    },
  });
}
