# 项目工作台（Project Workbench）

一个 DeepSeekRuntime（DSH）Web GUI 侧边栏插件：输入**项目名称**和**产品需求**，一键让 Agent 自动起草三份文档写入 Confluence，并拆分 Jira 任务。

## 功能

- 侧边栏「项目工作台」面板：项目名 + 产品需求 + 「生成」按钮
- 点「生成」后，由 Agent 在对话里起草并写入，面板显示状态
- **Confluence**：以项目名建父页面，下挂三份子文档
  - 产品需求文档（PRD）：背景 / 目标 / 用户故事 / 功能清单 / 验收标准
  - 设计文档：架构 / 模块划分 / 数据模型 / 接口设计
  - QA 文档：测试范围 / 用例 / 验收标准 / 风险点
- **Jira**：1 个 Epic → 多个 Story（按功能点）→ 每个 Story 下若干子任务，描述回链对应文档

## 前置条件

- DSH 已连接 Atlassian MCP（Jira + Confluence 均需读写权限）
- 生成过程依赖 Agent 调用 Atlassian MCP 工具完成，MCP 未连接时会明确报错

## 安装

1. 克隆本仓库。
2. 在 DSH 里用插件管理器安装 bundle，`target` 指向本目录（本地目录安装走 `link:`）。
3. 安装后刷新 Web GUI 页面，侧边栏出现「项目工作台」图标。

> 也可用 `plugin_manager` 的 `install_bundle`，`target` 传本目录的绝对路径。

## 配置

编辑 `cordis.patch.yml`，填入你的 Confluence 空间 key 和 Jira 项目 key：

```yaml
- insert:
    - id: project-workbench
      name: '@local/project-workbench'
      config:
        confluenceSpaceKey: 'TEAM'   # 改为你的 Confluence 空间 key
        jiraProjectKey: 'PROJ'       # 改为你的 Jira 项目 key
```

填好后重装（remove_bundle + install_bundle）生效。两个字段留空时，点「生成」会提示先配置。

## 使用

1. 打开侧边栏「项目工作台」面板。
2. 填项目名和产品需求。
3. 点「生成」。
4. 切到对话区，Agent 会起草文档并写入 Confluence、拆分任务写入 Jira，最后汇总链接。

## 目录结构

| 文件 | 说明 |
| --- | --- |
| `index.js` | 宿主半：注册 `project-workbench` 命令，`agent.followup` 唤醒 Agent |
| `client.js` | 客户端半：侧边栏图标 + 主面板表单 |
| `lib.js` | 纯函数：参数解析 + 指令模板 |
| `cordis.patch.yml` | bundle 补丁 + 默认配置 |
| `package.json` | bundle 清单（`dsh.bundle.patch` + `dsh.client`） |
| `test/lib.test.js` | 单测 |

## 测试

```bash
node --test
```

## 实现说明

- **零依赖**：本地目录 `link:` 安装不会把 bundle 的依赖装进 profile，因此本插件不 import 任何 `@deepseek-ai/*` 内部包——消息用 `node:crypto` 的 `randomUUID` 手工构造。
- **配置走 patch**：`resolveConfig` 在无 `Config` schema 时原样透传 patch 的 `config`，所以配置写在 `cordis.patch.yml`，而非设置页 schema。
