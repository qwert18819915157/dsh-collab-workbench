# 安全策略

## 报告漏洞

**请不要通过公开 Issue 报告安全问题。**

请通过以下任一方式私下联系维护者：

- 在本仓库 **Security** 标签页使用 [Report a vulnerability](https://github.com/qwert18819915157/dsh-collab-workbench/security/advisories/new)（推荐）
- 或发邮件至 `2050431267@qq.com`，标题注明 `[SECURITY] dsh-collab-workbench`

我们会尽快确认并回复。请在修复发布前不要公开披露细节。

---

## 这个项目的安全边界（请务必读完再部署）

本插件的设计前提是**单机、可信网络、单人使用**。它不是多租户系统，也没有做权限分级。

### 1. 凭据

- 各 agent 实例的 API Key 存放在**各自的 `DSH_HOME/.credentials.yaml`**，本插件不读取、不转发、不打印
- 仓库内不包含任何凭据；`config.json` / `*.credentials.yaml` / `.env` 已在 `.gitignore` 中
- **提交 PR 前请自查**：不要把你本机的 `config.json`、日志、会话文件提交上来

### 2. `dispatchToken`（最容易踩的坑）

`/collab-shell/dispatch/*` 等调度接口用 `dispatchToken` 做唯一校验：

```js
const DISPATCH_TOKEN = config.dispatchToken;  // 默认值 'dsh-collab-workbench-local'
```

- **默认值是公开的**（写在源码里），任何本机进程都能猜到
- 部署时必须改成随机串：

```powershell
$env:DSH_DISPATCH_TOKEN = -join ((48..57) + (97..122) | Get-Random -Count 32 | ForEach-Object { [char]$_ })
```

- 或写进 `config.json` 的 `dispatchToken` 字段（该文件不进仓库）

### 3. 网络暴露面

| 端点 | 默认绑定 | 风险 |
|---|---|---|
| DSH 宿主（如 `:3080`） | `127.0.0.1` | 工作台 UI 与 `/collab-shell/*` 接口 |
| 各 agent 实例（`:3081+`） | `127.0.0.1` | 对话区 iframe 直接内嵌其界面 |
| orchestrator（`:3099`） | `127.0.0.1` | REST API，**CORS 为 `*`** |

**这些服务都只监听回环地址，默认不对外网开放。** 但请注意：

- `orchestrator` 的 CORS 是 `*`，**如果把它暴露到公网，等于把控制面交给任何人**
- 通过反向代理/内网穿透暴露时，必须自行加鉴权（如 Basic Auth、mTLS）与网络隔离
- 不要在有不可信用户的机器上运行本插件

### 4. 文件系统信任模型

- 工作区（`config.workspaceRoot`）内的文件读写是**完全信任**的：派工单、交付物、裁决都以文件形式落盘，agent 可读写其中内容
- **不要把 `workspaceRoot` 指向包含敏感数据的目录**（如 `~`、`C:\Windows`、凭据目录）
- 建议专门开一个空目录作为协作工作区

### 5. Agent 的执行能力

每个 agent 都是完整的 DSH 实例，**拥有你授予它的文件与命令执行能力**。这意味着：

- agent 可以在工作区内创建、修改、删除文件
- agent 可以执行 shell 命令（取决于该实例的权限配置）
- **没有任何沙箱隔离机制是本插件提供的**

请按你信任的程度决定给 agent 多大权限，并优先在专用目录内工作。

---

## 支持范围

| 版本 | 安全更新 |
|---|---|
| 0.1.x | ✅ 当前维护 |

## 已知不做的事

- 不做用户鉴权 / 多租户隔离
- 不做凭据加密存储（依赖 DSH 自身机制）
- 不做审计日志的防篡改（文件可被同机进程修改）
