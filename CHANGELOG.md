# Changelog

本项目的所有重要变更都记录在此文件。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### 计划中
- 工作台界面支持自定义 agent 名称与图标
- 派工单的优先级与依赖（DAG）能力
- 更多平台（Linux / macOS）实测与适配

---

## [0.1.0] - 2026-12-01

首个公开版本。

### 新增

**协作工作台（host 端）**
- `lib/index.js`：探活 / 启停多个独立 DSH 实例，提供 `/collab-shell/*` 数据接口
- 派工单调度器：轮询 `co-op/dispatch/`，按 4s 间隔投递到目标 agent，跟踪交付与裁决，超过 `MAX_ROUNDS` (3) 升级给人裁决
- 会话 RPC 代理：转发 `session.create` / `session.prompt` / `session.history` 到各 agent 实例
- 交付物 / 裁决读取：`co-op/deliveries/`、`co-op/verdicts/`
- `/collab-shell/config` 接口：向客户端暴露实际生效的 agent 端口配置

**协作工作台（客户端）**
- `lib/client.js`：Shadow DOM 全屏工作台，通过 iframe 内嵌各 agent 的官方 DSH 界面
- 对话区、派单区、交付物与裁决面板
- 动态端口同步：启动时从 `/collab-shell/config` 拉取真实端口，支持自定义端口部署

**独立控制面**
- `orchestrator/orchestrator.mjs`：独立 Node 进程（默认 `:3099`），任务状态机 + REST API
- headless 模式派发：一次性进程执行，不创建常驻会话，不污染宿主单 agent 界面的会话列表
- 原子写持久化（临时文件 + rename），避免写一半崩溃导致数据损坏

**配置**
- `lib/config.js`：统一配置入口，优先级 环境变量 > `config.json` > 跨平台默认值
- 覆盖 `workspaceRoot` / `nodeBin` / `dshBin` / `dispatchToken` / `agents[]`
- 所有路径不再硬编码于业务代码，便于迁移与多机部署

**工程**
- CI：JS/Python/YAML/JSON 语法校验 + 防泄漏扫描（硬编码路径、API Key）+ 配置模块冒烟测试
- Issue 模板（Bug / Feature）、PR 模板
- `SECURITY.md`：安全边界与部署注意事项
- `CONTRIBUTING.md`：开发与贡献流程

### 已知限制

- 仅在 Windows 实测；路径处理做了跨平台兼容，Linux/macOS 未验证
- `src/` 为早期原型生成器，与当前 `lib/client.js` 不同步，仅供理解演进
- agent 之间不直接对话，协作依赖共享目录文件（刻意的设计取舍：可审计、可恢复）
- `dispatchToken` 默认值为公开字符串，部署时必须修改
- `orchestrator` 的 CORS 为 `*`，不可直接暴露到公网

[Unreleased]: https://github.com/qwert18819915157/dsh-collab-workbench/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/qwert18819915157/dsh-collab-workbench/releases/tag/v0.1.0
