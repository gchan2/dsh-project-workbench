window.__ModuleLoader__.load({
  id: '@local/project-workbench',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    function WorkbenchIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 24;
      return h('svg', {
        viewBox: '0 0 24 24', width: size, height: size,
        'aria-hidden': true,
        fill: 'none', stroke: 'currentColor', strokeWidth: 2,
        strokeLinecap: 'round', strokeLinejoin: 'round',
        style: { display: 'block' },
      },
        h('rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }),
        h('rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }),
        h('rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 }),
        h('rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 })
      );
    }

    return {
      inject: ['slots', 'remote', 'remote.commands'],
      apply(ctx) {
        function ProjectWorkbenchPanel(props) {
          const useSessions = props && props.useSessions;
          const sessionId = useSessions
            ? useSessions((state) => {
                const cur = Object.values(state.byId).find((s) => (s.retainedBy && s.retainedBy.mainView || 0) > 0);
                return cur ? cur.id : undefined;
              })
            : undefined;

          const [projectName, setProjectName] = React.useState('');
          const [requirements, setRequirements] = React.useState('');
          const [status, setStatus] = React.useState('idle'); // idle | running | done | error
          const [error, setError] = React.useState('');

          const canSubmit = projectName.trim() !== '' && requirements.trim() !== '' && status !== 'running';

          async function onGenerate() {
            if (!canSubmit) return;
            if (!sessionId) { setStatus('error'); setError('当前没有打开的会话，请先在对话区打开一个会话'); return; }
            setStatus('running'); setError('');
            try {
              const line = '/project-workbench ' + JSON.stringify({
                projectName: projectName.trim(),
                requirements: requirements.trim(),
              });
              const res = await ctx.remote.commands.execute(sessionId, line, []);
              if (!res || res.ok === false) {
                setStatus('error'); setError(res && res.error ? res.error.message : '执行失败'); return;
              }
              if (res.value === undefined) { setStatus('error'); setError('命令未找到：project-workbench'); return; }
              if (res.value.result && res.value.result.kind === 'error') {
                setStatus('error'); setError(res.value.result.text); return;
              }
              setStatus('done'); setProjectName(''); setRequirements('');
            } catch (e) {
              setStatus('error'); setError(e && e.message ? e.message : String(e));
            }
          }

          const fieldStyle = {
            padding: '8px 10px', borderRadius: 8,
            border: '1px solid var(--dsw-alias-border-l3, #ddd)',
            background: 'var(--dsw-alias-bg-base, #fff)',
            color: 'var(--dsw-alias-text-primary, #111)',
            fontSize: 14, fontFamily: 'inherit',
          };

          return h('div', {
            style: { padding: '28px', maxWidth: 680, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16 },
          },
            h('h2', { style: { margin: 0, fontSize: 18 } }, '项目工作台'),
            h('div', { style: { fontSize: 13, color: 'var(--dsw-alias-text-secondary, #666)' } },
              '填写后点「生成」，Agent 会在对话里起草文档并写入 Confluence 与 Jira。'),
            h('label', { style: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 } },
              '项目名称',
              h('input', {
                value: projectName,
                onChange: (e) => setProjectName(e.target.value),
                placeholder: '例如：统一支付平台',
                style: fieldStyle,
              })
            ),
            h('label', { style: { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 } },
              '产品需求',
              h('textarea', {
                value: requirements,
                onChange: (e) => setRequirements(e.target.value),
                placeholder: '描述你要做的产品，尽量详细：背景、目标、核心功能、约束……',
                rows: 9,
                style: { ...fieldStyle, resize: 'vertical', lineHeight: 1.5 },
              })
            ),
            h('button', {
              onClick: onGenerate,
              disabled: !canSubmit,
              style: {
                padding: '10px 16px', borderRadius: 8, border: 'none', alignSelf: 'flex-start',
                fontSize: 14, fontWeight: 600,
                cursor: canSubmit ? 'pointer' : 'not-allowed',
                background: canSubmit ? 'var(--dsw-alias-accent, #247bbf)' : 'var(--dsw-alias-border-l3, #ccc)',
                color: canSubmit ? '#fff' : '#999',
              },
            }, status === 'running' ? '生成中…' : '生成'),
            status === 'error'
              ? h('div', { style: { color: 'var(--dsw-alias-danger, #c0392b)', fontSize: 13 } }, error)
              : null,
            status === 'done'
              ? h('div', { style: { color: 'var(--dsw-alias-success, #27ae60)', fontSize: 13 } },
                  '已提交，正在对话中生成，请切到对话区查看结果')
              : null
          );
        }

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: 'project-workbench', order: 50, label: '项目工作台',
        }, WorkbenchIcon));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: 'project-workbench',
        }, ProjectWorkbenchPanel));
      },
    };
  },
});
