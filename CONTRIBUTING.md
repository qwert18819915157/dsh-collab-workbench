# 贡献指南

感谢你愿意改进这个项目。下面是最小必要的信息，读完能让你的 PR 更快被合并。

---

## 先聊再做（重要）

**请先开 Issue 描述你要解决的问题，再动手写代码。**

原因：这个项目的核心是一个**协作模型**（派工单 → 投递 → 交付 → 裁决），很多改动会牵一发动全身。避免你花几小时写完却发现方向不对。

- 修 bug：直接开 Issue 附复现步骤即可
- 加功能：先开 Feature Issue，说清场景与痛点，达成一致后再提 PR

---

## 开发环境

```powershell
# 1. 准备至少 2 个独立 DSH 实例（各有独立 DSH_HOME 与凭据）
#    D:\DSH\home-A  → :3081
#    D:\DSH\home-B  → :3082

# 2. 克隆
git clone https://github.com/qwert18819915157/dsh-collab-workbench.git
cd dsh-collab-workbench

# 3. 配置
Copy-Item config.example.json config.json
# 编辑 config.json，填你自己的 workspaceRoot 与各 agent 的 home/port

# 4. 把 lib/ 同步到宿主实际加载的位置
Copy-Item .\lib\* "<你的 DSH_HOME>\profiles\web\node_modules\collab-shell\lib\" -Force

# 5. 重启 DSH 桌面壳（host 端改动必须重启；客户端改完刷新页面即可）
```

> `config.json` 已在 `.gitignore` 中，**永远不会被提交**。

---

## 代码约定

### 路径与配置

**禁止在业务代码里写死本机路径、端口、家目录。** 一律走 `lib/config.js`：

```js
// ✅ 正确
import { config, homeByPort } from './config.js';
const root = config.workspaceRoot;

// ❌ 会被 CI 拦下
const root = 'D:\\Agent_Workspace';
```

CI 里有防泄漏扫描，硬编码本机路径会直接失败。

### 文本文件编码

- **只用 UTF-8（无 BOM）**
- 本项目所有文件由编辑器 / `write` 工具生成；**不要用 PowerShell 的 `Set-Content -Encoding utf8`**（会写入 BOM，导致 `.ssh/config` 之类的文件解析失败）

### 注释语言

- 代码注释用中文
- 变量名、函数名、API 路径用英文

### 客户端 UI（`lib/client.js`）

这是一个 186KB 的构建产物级文件，改动时请注意：

- 它运行在 **Shadow DOM** 里，`document.querySelector` 选不到内部元素，必须用模块内的 `qa()` 辅助函数
- 颜色一律用 CSS 变量（`var(--dsw-*)` / `var(--dsw-alias-*)`），**不要硬编码 hex**
- 避免 `el.style.*` 内联样式，走 class

> `src/gen-collab-plugin.py` 是早期原型生成器，**与当前 `lib/client.js` 不同步**。
> 改 `client.js` 请直接改，不要试图用生成器重新生成（会丢功能）。

---

## 提交前自测

| 检查 | 命令 |
|---|---|
| JS 语法 | `node --check lib/index.js lib/client.js lib/config.js` |
| orchestrator 语法 | `node --check orchestrator/orchestrator.mjs` |
| Python 语法 | `python -m py_compile src/gen-collab-plugin.py` |
| 配置加载 | `node -e "import('./lib/config.js').then(m=>console.log(m.config))"` |
| 防泄漏 | 确认没有 `config.json`、`.credentials.yaml`、API Key 被 `git add` |

**功能改动请在真实的多实例环境里跑一遍再提 PR**，并在 PR 描述里写清你怎么验的。

---

## 提交信息

用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)：

```
<type>(<scope>): <描述>

type: feat | fix | docs | refactor | test | chore | ci
scope: 可选，如 client | host | orchestrator | config
```

示例：

```
feat(orchestrator): 支持任务依赖 DAG
fix(client): 对话区 iframe 在自定义端口下不刷新
docs(readme): 补充 Linux 部署说明
```

---

## PR 检查清单

提 PR 时模板会自动出现，请逐项勾选。重点：

- [ ] 没有提交本地配置 / 凭据
- [ ] 没有硬编码本机路径
- [ ] 实际验证过（不是"应该能跑"）
- [ ] 破坏性变更已说明迁移方式

---

## 分支与版本

- 主分支：`main`，始终可运行
- 版本：语义化版本（`MAJOR.MINOR.PATCH`），变更记录见 [CHANGELOG.md](./CHANGELOG.md)
- 发布时打 tag：`git tag v0.x.y && git push --tags`

---

## 遇到问题

- 使用相关：先查 [README](./README.md) 的「已知限制」与 [SECURITY](./SECURITY.md)
- 安全漏洞：**不要开公开 Issue**，见 [SECURITY.md](./SECURITY.md)
- 其他：开 Issue，用对应模板
