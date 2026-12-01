# DSH Collab Workbench

[![CI](https://github.com/qwert18819915157/dsh-collab-workbench/actions/workflows/ci.yml/badge.svg)](https://github.com/qwert18819915157/dsh-collab-workbench/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen)](https://nodejs.org)

多 Agent 协作工作台 —— 一个 **DeepSeek Harness (DSH)** 插件，让多个独立运行的 agent 实例在同一界面里并行工作、互相派单、交叉复核。

> 在 DSH 里点侧边栏「多 Agent 协作」进入全屏工作台：左侧是各 agent 的**官方对话区**（iframe 内嵌真实 DSH 界面），中间是派单/调度，右侧是交付物与裁决。
>
> 📷 界面截图见 [docs/screenshot-workbench.png](./docs/screenshot-workbench.png)（待补充）

---

## 为什么做这个

单 agent 有个天花板：**它自己写、自己审，盲区永远是盲区**。

想让它"审自己"，往往只是换个语气重说一遍。真正有效的是**换一个独立的实例**去审——不同的上下文、不同的会话历史、可能不同的模型，才有机会看出另一方看不到的问题。

但 DSH 是单实例的。于是这个插件做的事很简单：**把 N 个独立 DSH 实例摆在一个工作台里，让它们像同事一样交接工作。** 每个 agent 都是完整的、真实运行的 DSH，有自己的人格、记忆和工具权限——不是同一个模型在自我对话。

设计上刻意选了"落盘协作"而非"消息直连"：派工单、交付物、裁决都是文件。代价是实时性差一点，换来的是**全程可审计、断电可恢复、人能随时介入**。

---

## 快速开始

前提：已安装 DSH 并至少启动过一次；已准备好至少 2 个独立 `DSH_HOME`（各自带自己的 `.credentials.yaml`）。

```powershell
# 1. 克隆
git clone https://github.com/qwert18819915157/dsh-collab-workbench.git
cd dsh-collab-workbench

# 2. 一键安装（换成你宿主 DSH 的 home 目录）
.\install.ps1 -DshHome "D:\DSH\home"

# 3. 编辑 config.json，填你自己的 workspaceRoot 和 agent home/port
notepad config.json

# 4. 重启 DSH 桌面壳 → 侧边栏出现「多 Agent 协作」
```

出问题先跑 `.\doctor.ps1 -DshHome "D:\DSH\home"`，它会告诉你缺什么。

详细的配置项、手动安装方式与使用流程见下文。

---

## 这是什么

DSH 本身是单 agent 的。这个插件把**多个独立 DSH 实例**（各自独立的 `DSH_HOME`、独立凭据、独立端口）组织成一个协作团队：

- **同级节点**：没有固定的「主力/质检」角色，每个 agent 都是独立实例，角色由配置决定
- **真实对话**：对话区通过 iframe 直接内嵌对应实例的官方 DSH 界面，就是那个 agent 本身
- **文件协作**：agent 之间不直接对话，通过共享目录读写「派工单 / 交付物 / 裁决」完成协作
- **调度器**：host 端轮询派工单，敲门投递到目标 agent，跟踪交付与裁决，闭环或返工
- **独立控制面**：`orchestrator` 是一个完全独立的 Node 进程，负责任务状态机与执行派发，不随宿主生死

---

## 架构

```
┌─────────────────────────────────────────────────────────────┐
│  DSH 宿主（单 agent 界面，端口 3080）                        │
│  └─ collab-shell 插件                                        │
│       ├─ lib/client.js   → 全屏工作台 UI（Shadow DOM）       │
│       └─ lib/index.js    → host 端：/collab-shell/* 接口      │
│            ├─ 探活 / 启停各 agent 实例                       │
│            ├─ 派工单调度器（读 co-op/dispatch → 投递）        │
│            ├─ 交付物 / 裁决读取                              │
│            └─ 会话 RPC 代理（session.create / prompt / history）│
└─────────────────────────────────────────────────────────────┘
        │ HTTP RPC                    │ HTTP RPC
        ▼                             ▼
┌──────────────────┐         ┌──────────────────┐
│ agent A 实例      │         │ agent B 实例      │
│ :3081 home-A     │         │ :3082 home-B     │
└──────────────────┘         └──────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  orchestrator（独立 Node 进程，:3099）                        │
│  └─ 任务状态机 + REST API + headless 派发（不污染单 agent 界面）│
└─────────────────────────────────────────────────────────────┘
```

**为什么用共享目录而不是消息总线**：agent 之间互相调用容易死锁、难以审计。改成「派工单落盘 → 调度器投递 → 交付物落盘 → 裁决落盘」，每一步都有文件可查、断电可恢复、人可以中途介入。

---

## 前置要求

| 项目 | 要求 |
|---|---|
| **DSH** | 已安装并可运行（`dsh web` 能正常启动） |
| Node.js | ≥ 20（DSH 自带即可，本插件复用 DSH 使用的 Node） |
| 操作系统 | Windows 优先（脚本按 Windows 编写；路径已跨平台处理，但未在 Linux/macOS 实测） |
| 多实例 | 每个协作 agent 需要**独立的 `DSH_HOME`**（各自一份配置与凭据） |

> ⚠️ 本插件是 **DSH 专用**，不是通用多 agent 框架。没有 DSH 无法运行。

---

## 安装

### 方式一：一键脚本（推荐）

```powershell
git clone https://github.com/qwert18819915157/dsh-collab-workbench.git
cd dsh-collab-workbench

# 把 -DshHome 换成你宿主 DSH 的 home 目录
.\install.ps1 -DshHome "D:\DSH\home"
```

脚本会自动完成：创建插件目录 → 复制文件 → 生成 `config.json` → **把插件注册进 profile 的 `dsh.profile.bundles`**（关键步骤，漏了插件不会加载）→ 健康检查。

> 如果提示执行策略限制，用：
> `powershell -ExecutionPolicy Bypass -File .\install.ps1 -DshHome "D:\DSH\home"`

装完出问题，跑诊断：

```powershell
.\doctor.ps1 -DshHome "D:\DSH\home"
```

它会逐项检查文件、注册、配置、workspaceRoot、agent 实例与凭据，并给出修复建议。

---

### 方式二：手动安装

#### 1. 准备多个 DSH 实例

每个 agent 一份独立 home（各自独立的配置与会话），例如：

```
D:\DSH\home-A      # agent A
D:\DSH\home-B      # agent B
D:\DSH\home-C      # agent C
```

每个 home 内放自己的 `.credentials.yaml`（**YAML 映射格式，冒号不是等号**）：

```yaml
DEEPSEEK_API_KEY: sk-your-key-here
```

> 每个 agent 可以用不同的 API Key（各自计费、互不影响）。

#### 2. 复制插件到 profile

```powershell
$DshHome = "D:\DSH\home"
$pluginDir = "$DshHome\profiles\web\node_modules\collab-shell"

# 必须先创建目录（这一步最容易漏，不建会直接报错）
New-Item -ItemType Directory -Path "$pluginDir\lib" -Force | Out-Null

Copy-Item .\lib\*                        $pluginDir\lib\ -Force
Copy-Item .\package.json, .\cordis.patch.yml  $pluginDir\ -Force
```

#### 3. 注册插件（关键）

DSH 只会加载 `dsh.profile.bundles` 列表里的插件。编辑 `<DSH_HOME>\profiles\web\package.json`：

```json
{
  "dependencies": {
    "collab-shell": "file:D:/path/to/dsh-collab-workbench"
  },
  "dsh": {
    "profile": {
      "bundles": [
        "@deepseek-ai/dsh-base",
        "@deepseek-ai/dsh-web-app",
        "collab-shell"
      ]
    }
  }
}
```

两个位置都要加：`dependencies` 里声明来源，`dsh.profile.bundles` 里声明加载。

#### 4. 配置

```powershell
Copy-Item .\config.example.json .\config.json
# 编辑 config.json：填你的 workspaceRoot 和每个 agent 的 home / port
```

或直接用环境变量（优先级更高）：

```powershell
$env:DSH_COLLAB_WORKSPACE = "C:\dsh-collab-workspace"
$env:DSH_BIN = "C:\path\to\node_modules\@deepseek-ai\dsh\lib\bin.js"
$env:DSH_DISPATCH_TOKEN = "your-random-token"
```

#### 5. 重启 DSH 壳

host 端改动需重启 Harness 桌面壳才生效（客户端 `client.js` 刷新页面即可）。

---

## 配置项

`lib/config.js` 是唯一的配置入口，优先级：**环境变量 > config.json > 内置默认值**。

| 键 | 环境变量 | 默认值 | 说明 |
|---|---|---|---|
| `workspaceRoot` | `DSH_COLLAB_WORKSPACE` | `~/dsh-collab-workspace` | 协作工作区根目录（派工单/交付物/裁决都在这里） |
| `nodeBin` | `DSH_NODE_BIN` | `node` | Node 可执行文件 |
| `dshBin` | `DSH_BIN` | 自动从包内解析 | `@deepseek-ai/dsh/lib/bin.js` 路径 |
| `dispatchToken` | `DSH_DISPATCH_TOKEN` | `dsh-collab-workbench-local` | 调度接口共享令牌，**部署时务必改掉** |
| `agents[]` | — | 3 个默认实例 | 每个 agent 的 `id/label/role/port/home` |

`config.json` 结构见 [`config.example.json`](./config.example.json)。

---

## 使用

1. 启动 DSH 壳，进入单 agent 界面
2. 点侧边栏「多 Agent 协作」→ 进入全屏工作台
3. 在调度区创建派工单，指定目标 agent 与指令
4. 调度器轮询到派工单后投递给目标 agent
5. 各 agent 在左侧对话区（真实 DSH 界面）干活，交付物写入指定 `deliverPath`
6. 复核类任务还要写裁决文件 `co-op/verdicts/<id>.json`（`pass|conditional|fail`）
7. `pass` 才闭环；否则按 `mustFix` 返工，超过 `MAX_ROUNDS` 升级给人裁决

---

## 独立控制面（orchestrator）

```powershell
node orchestrator/orchestrator.mjs
# → http://127.0.0.1:3099/api/{agents,tasks,projects}
```

它走 **headless 模式**执行任务：一次性进程、用完即退，**不创建常驻会话**，因此不会污染宿主单 agent 界面的会话列表。

环境变量：`MA_PORT`（默认 3099）、`MA_DATA`（数据目录）、`MA_DSH_BIN`、`MA_NODE_BIN`。

---

## 目录结构

```
dsh-collab-workbench/
├── install.ps1            # 一键安装（创建目录/复制/注册/自检）
├── doctor.ps1             # 诊断脚本（排查装了但用不了）
├── lib/
│   ├── config.js          # 配置加载（唯一入口）
│   ├── index.js           # host 端：路由 + 调度器 + 会话 RPC 代理
│   └── client.js          # 客户端：全屏工作台 UI（Shadow DOM）
├── orchestrator/
│   └── orchestrator.mjs   # 独立控制面（任务状态机 + headless 派发）
├── src/                   # 早期原型生成器（LEGACY，见文件内说明）
├── docs/                  # 规格与设计记录
├── config.example.json
└── cordis.patch.yml       # 插件自身的 bundle patch（声明 insert）
```

---

## 已知限制

- **仅在 Windows 上实测**；路径处理做了跨平台兼容，但 Linux/macOS 未验证
- **`src/` 是早期原型生成器**，与当前 `lib/client.js` 不同步，仅供理解演进，不作构建入口
- 对话区通过 iframe 内嵌各实例的 DSH 界面，因此**各实例端口需对浏览器可达**（本机 `127.0.0.1` 即可）
- agent 之间**不能直接对话**，协作完全依赖共享目录文件 —— 这是刻意的设计取舍（可审计、可恢复）
- 调度器轮询间隔 4s，实时性非毫秒级
- 未做权限分级：`dispatchToken` 是唯一的一道闸，公网暴露前请自行加鉴权与网络隔离

## 安全提示

- `config.json` / `.credentials.yaml` 已在 `.gitignore` 中，**不要提交**
- `dispatchToken` 默认值是公开的，部署时必须改成随机串
- 工作区文件读写是信任模型内的，不要指向含敏感数据的目录

---

## License

MIT
