# 多 Agent 协作系统 施工图（v1.0，2026-08-20）

> 用户需求（原话）："我要能够在里面做复杂任务的工作，他是一个完全独立的系统，说白就是两个或两个以上的智能体在里面去协作。"
> 两种模式都要：① 编排式（A 起草→B 质检→分歧拍板→执行→汇总）② 自由式（随时手动给 A/B 派活）。

## 1. 定位
- **完全独立的协作系统**：有自己的入口、界面、任务引擎。不是 DSH 的附加面板。
- 入口：单 agent 界面侧边栏「多 Agent 协作」→ 进入独立全屏系统（现有 collab-shell overlay 承载）。
- A（主力 :3080）、B（质检 :3081）：各自跑在独立 DSH 实例上，有真实工具能力（写文件/跑脚本/读文件）。协作成员，不是聊天对象。

## 2. 界面布局（完整产品形态）
```
┌─ 顶栏：系统名「多 Agent 协作」+ 模式切换（自由/编排）+ 状态灯 A/B + 退出 ─┐
├─ 导航：指挥台 / 对话 / 群聊 / 设置
├─ 主区：
│   ├─ 指挥台：任务看板（多列：待拆解/执行中/待拍板/已完成/失败）
│   │         + 新建任务（复杂任务=编排 / 简单派活=自由）
│   └─ 对话：A 栏 + B 栏（真实历史 + 轨迹 + 提问卡片 + 回复）
├─ 底栏：状态栏（A/B 实时探活 + 当前任务进度）
```

## 3. 任务引擎（host 端，核心）
### 3.1 任务模型（co-op/tasks/<id>.json）
```json
{
  "id": "t-1724160000000",
  "title": "...", "desc": "...",
  "mode": "orchestrate" | "free",
  "status": "pending" | "running" | "waiting-user" | "done" | "failed",
  "step": "draft" | "review" | "decision" | "execute" | "summarize" | "none",
  "assignee": "a" | "b",
  "createdAt": "...", "updatedAt": "...",
  "events": [ {"at": "...", "who": "user|a|b|engine", "text": "..."} ],
  "decision": { "question": "...", "options": [...], "resolved": null|"..." },
  "result": "..." | null
}
```

### 3.2 编排状态机（orchestrate）
```
新建任务 → pending
  引擎 → 派 A 起草（dispatch）→ running/draft
  A 回方案 → 派 B 质检（dispatch）→ running/review
  B 回意见 → 若有分歧 → 生成拍板卡（decision）→ waiting-user
             → 你拍板 → 派执行者（A 或 B）→ running/execute
  执行回结果 → 汇总 → done
  任一步失败/超时 → failed（可重试）
```
### 3.3 自由模式（free）
```
新建任务（指定 assignee）→ 直接 dispatch 给 A 或 B → 干活回复 → done
```

## 4. 技术复用（已验证）
- dispatch/poll/respond 路由（真实对话+轨迹+提问，B 已实测）
- B 实例自动保活（host ensureB）
- 会话隔离（co-op/collab 独立目录）
- 提问卡片（对话流内渲染，ask_user_question 检测 + respond 提交）
- 群聊广播（并发投递 A/B）

## 5. 新增
- host：任务引擎（任务 CRUD + 编排状态机 + dispatch 驱动 + 拍板）
- host 路由：GET /collab-shell/taskboard（任务列表）· POST /collab-shell/task.create · POST /collab-shell/task.decide（拍板）· POST /collab-shell/task.retry
- client：指挥台看板 UI（多列任务卡）+ 模式切换 + 对话视图完善（真实历史加载）

## 6. 实现顺序
1. host 任务引擎（纯逻辑，B 上可测）
2. host 路由
3. client 指挥台看板 + 对话视图
4. 编排驱动（引擎自动派发 A→B→拍板→执行）
5. 实测 + 交付

## 7. 验收标准（用户视角）
- 自由模式：指挥台建"帮我写个 http server"派给 B → 看板流转 → 结果回传
- 编排模式：建"做一个项目的完整方案" → 自动 A 起草 → B 质检 → 分歧拍板卡 → 拍板 → 执行 → 汇总完成
- 全程在工作台内闭环，能看到过程，单 agent 界面不受影响
