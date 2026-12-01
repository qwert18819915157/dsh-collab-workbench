// agent-collab-workbench — host 端（自给自足，提供 /collab-shell/* 数据接口）
// 从 collab-shell 迁移核心只读数据逻辑：探活 / workspace / 任务 / 交接。
import { readdirSync, readFileSync, statSync, existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { config, homeByPort } from './config.js';

export const name = 'collab-shell';
export const inject = ['webServer'];

// 所有路径/端口/家目录都来自 config（可被环境变量或 config.json 覆盖，见 lib/config.js）。
const AGENTS = config.agents;
const PROBE_TARGETS = AGENTS.map(({ port, id, label, role }) => ({ port, id, label, role }));
const WORKSPACE_ROOT = config.workspaceRoot;
const TASKS_DIR = join(WORKSPACE_ROOT, 'co-op', 'tasks');
const COOP_STATE = join(WORKSPACE_ROOT, 'co-op', 'state', 'latest.json');
const NODE_BIN = config.nodeBin;

/** 解析 dsh CLI 入口：优先配置值，否则从 DSH 包内自动定位 lib/bin.js。 */
function resolveDshBin() {
  if (config.dshBin) return config.dshBin;
  try {
    const require = createRequire(import.meta.url);
    return require.resolve('@deepseek-ai/dsh/lib/bin.js');
  } catch (_) {
    return '';
  }
}
const DSH_BIN = resolveDshBin();
// 宿主插件统一版本标记：每次改动递增，用于诊断宿主实际加载的是哪一版代码。
const HOST_VERSION = 'HOST-v20260831-17xx-v1-dispatcher';

// ---- 派工单 / 调度器（集群面板：A 拆任务 → 调度器敲门投递给 B/C）----
const DISPATCH_DIR = join(WORKSPACE_ROOT, 'co-op', 'dispatch');       // 待发/已发派工单
const DELIVERY_DIR = join(WORKSPACE_ROOT, 'co-op', 'deliveries');     // B/C 交付物
const VERDICT_DIR = join(WORKSPACE_ROOT, 'co-op', 'verdicts');        // B/C 的复核裁决（闭环判定依据）
const DISPATCHER_STATE = join(WORKSPACE_ROOT, 'co-op', 'state', 'dispatcher.json'); // 全局叫停/审批记录
const DISPATCH_INTERVAL_MS = 4000;                                    // 调度器轮询间隔
const MAX_ROUNDS = 3;                                                 // 返工轮次上限，超过则升级给团长裁决
// dispatch/create 共享令牌：同机任意脚本都能 POST 触达调度器，加一层校验（可从环境变量覆盖）。
const DISPATCH_TOKEN = config.dispatchToken;

// 各 agent 的角色/模型/职责，用于注入团队上下文。用户可自行编辑这里的 model 字段。
const TEAM_ROLES = {
  a: { label: 'Agent A', role: '团队成员', duty: '接大任务后可拆解、派单并汇总' },
  b: { label: 'Agent B', role: '团队成员', duty: '接单后按派工单执行' },
  c: { label: 'Agent C', role: '团队成员', duty: '接单后按派工单执行' },
};

function readDispatcherState() {
  try {
    if (existsSync(DISPATCHER_STATE)) {
      const raw = JSON.parse(readFileSync(DISPATCHER_STATE, 'utf8'));
      return raw && typeof raw === 'object' ? raw : {};
    }
  } catch (_) {}
  return { paused: false };
}
function writeDispatcherState(map) {
  try { mkdirSync(join(WORKSPACE_ROOT, 'co-op', 'state'), { recursive: true }); } catch (_) {}
  writeFileSync(DISPATCHER_STATE, JSON.stringify(map, null, 2), 'utf8');
}
// 列出 inbox 全部派工单（新→旧）
function listDispatches() {
  const out = [];
  try {
    if (!existsSync(DISPATCH_DIR)) return out;
    for (const f of readdirSync(DISPATCH_DIR)) {
      if (!f.endsWith('.json')) continue;
      try { const d = JSON.parse(readFileSync(join(DISPATCH_DIR, f), 'utf8')); if (d && d.id) out.push(d); } catch (_) {}
    }
  } catch (_) {}
  return out.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
}
function writeDispatchFile(d) {
  try { mkdirSync(DISPATCH_DIR, { recursive: true }); } catch (_) {}
  writeFileSync(join(DISPATCH_DIR, d.id + '.json'), JSON.stringify(d, null, 2), 'utf8');
}
function readDispatchFile(id) {
  const p = join(DISPATCH_DIR, id + '.json');
  try { if (existsSync(p)) return JSON.parse(readFileSync(p, 'utf8')); } catch (_) {}
  return null;
}
function isDelivered(d) {
  if (!d || !d.deliverPath) return false;
  // deliverPath 可能是绝对路径或相对工作区根路径
  const p = /^[a-zA-Z]:[/\\]/.test(d.deliverPath) ? d.deliverPath : join(WORKSPACE_ROOT, d.deliverPath);
  try { return existsSync(p) && statSync(p).size > 0; } catch (_) { return false; }
}
// ---- 返工闭环：裁决读取与子单查重 ----
// 读 B/C 对某张派工单的复核裁决。没有裁决文件 = 尚未判定（调度器不会误判为通过）。
// 裁决文件：co-op/verdicts/<dispatchId>.json
//   { "verdict": "pass"|"conditional"|"fail", "mustFix": ["..."], "suggestions": ["..."], "by": "b", "at": "<ISO>" }
function readVerdict(dispatchId) {
  try {
    const p = join(VERDICT_DIR, dispatchId + '.json');
    if (!existsSync(p)) return null;
    const v = JSON.parse(readFileSync(p, 'utf8'));
    if (!v || typeof v.verdict !== 'string') return null;
    return v;
  } catch (_) { return null; }
}
// 已存在某类「未结束」的子单？（避免重复生成，但允许闭环多轮返工）
// 只用 closed/failed 之外的状态判定，否则第一轮返工结束后，第二轮永远生成不出来。
function hasOpenChildDispatch(parentId, kind) {
  return listDispatches().some((d) =>
    d.parentId === parentId && d.kind === kind && d.status !== 'closed' && d.status !== 'failed');
}
// 读取某个 agent 实际生效的模型（从它自己的 settings.yaml 的 agent-default-model.model）。
// 用户改了模型后这里立即反映真实值；读不到则回退 TEAM_ROLES 里的默认（避免展示错误信息）。
// agent id → 端口（由配置派生）
const AGENT_PORT = Object.fromEntries(AGENTS.map((a) => [a.id, a.port]));
function getRealModel(agentId) {
  const fallback = (TEAM_ROLES[agentId] || {}).model || '?';
  const port = AGENT_PORT[agentId];
  const home = port ? homeByPort(port) : null;
  if (!home) return fallback;
  try {
    const s = readFileSync(join(home, 'settings.yaml'), 'utf8');
    const m = /agent-default-model:[\s\S]*?model:\s*(\S+)/.exec(s);
    return m ? m[1] : fallback;
  } catch (_) { return fallback; }
}
// 团队上下文模板：注入到每次派单 prompt 的开头，让每个 agent 知道团队真实组成与协作约定。
function teamContextFor(agentId, dispatch) {
  const me = TEAM_ROLES[agentId] || { label: '同事', role: '协作者', model: '?', duty: '协作' };
  const myModel = getRealModel(agentId);
  const others = Object.keys(TEAM_ROLES).filter((k) => k !== agentId)
    .map((k) => `${TEAM_ROLES[k].label}（当前模型：${getRealModel(k)}）`).join('\n');
  return [
    '# 团队上下文（自动注入，仅供参考，不要复述）',
    `你是 ${me.label}，当前运行模型：${myModel}。你所在团队共 3 个 agent：Agent A / Agent B / Agent C。`,
    `你的队友及其当前模型：`,
    others,
    '分工说明：每次任务的具体分工由团长与你的主力(A)商议后确定，会写进派工单，不固定角色。',
    '协作纪律：你们之间不能直接对话，一切协作通过共享目录 `' + join(WORKSPACE_ROOT, 'co-op') + '` 读写文件完成。',
    '接单后请先按派工单要求执行；任务完成后把交付物写入指定 deliverPath，并在其中写明结论、改动、遗留风险。',
    '如果你发现任务复杂度远超当前模型能力，请明确提醒团长「建议切换更强模型」再继续。',
    '',
  ].join('\n');
}
function buildDispatchPrompt(d) {
  const kind = d.kind || 'task';
  const base = teamContextFor(d.to, d)
    + `# 派工单 ${d.id}${d.round > 1 ? `（第 ${d.round} 轮）` : ''}\n\n`
    + `任务：${d.title || d.taskRef || '无标题'}\n`
    + `来自：${(TEAM_ROLES[d.from] || {}).label || d.from}（模型：${getRealModel(d.from)}）\n\n`
    + `指令：\n${d.instruction || ''}\n\n`
    + (d.deliverPath ? `交付物请写入：\`${d.deliverPath}\`\n` : '');
  // 复核类（result-review / recheck）：必须额外写裁决文件，闭环才能推进
  if (kind === 'result-review' || kind === 'recheck') {
    return base
      + `\n**复核裁决（必做，不写则闭环无法推进）**\n`
      + `复核完成后，除交付物外还必须写一个裁决文件：\n`
      + `  ${join(WORKSPACE_ROOT, 'co-op', 'verdicts')}\\${d.id}.json\n`
      + `内容格式：{"verdict":"pass|conditional|fail","mustFix":["必须修复项"],"suggestions":["建议项"],"by":"${d.to}","at":"ISO时间"}\n`
      + `判定口径：\n`
      + `- pass：完全通过（mustFix 必须是空数组）；\n`
      + `- conditional：有条件通过，必须列出 mustFix；\n`
      + `- fail：不通过，必须列出 mustFix。\n`
      + `**只有 pass 才能闭环关闭**；必须修复的项要写进 mustFix，不要放进 suggestions。\n`;
  }
  // 返工单：要求逐条处理复核方的必须修复项
  if (kind === 'rework') {
    return base
      + `\n**这是一张返工单**：上方指令里附带了复核方提出的「必须修复项」。请：\n`
      + `1. 逐条处理，**每条都要说明你是怎么改的**；\n`
      + `2. 若你认为某条不该改，**必须写明反驳理由**（会升级给团长裁决），不得静默忽略；\n`
      + `3. 修改后的成果写入上面的 deliverPath，交由原复核方复查。\n`;
  }
  return base + `完成任务后，请简短回复一句「已完成 <标题>」，交付内容以文件为准。`;
}
// 调度器：轮询 pending 派工单，符合条件（auto，或 review 且已批准）就朝目标 agent 投递。
function makeDispatcher() {
  let running = false;
  async function tick() {
    if (running) return; // 防重入
    running = true;
    try {
      const st = readDispatcherState();
      if (st.paused) { running = false; return; }
      for (const d of listDispatches()) {
        if (d.status !== 'pending') continue;
        if (d.approval === 'review' && d.approved !== true) continue; // 等待用户确认
        if (!CHANNEL_PORTS[d.to]) { d.status = 'failed'; d.error = 'unknown-target:' + d.to; writeDispatchFile(d); continue; }
        const port = CHANNEL_PORTS[d.to];
        const r = await dispatchChat(port, d.sessionId || null, buildDispatchPrompt(d));
        const fresh = readDispatchFile(d.id) || d;
        if (r.ok) {
          fresh.status = 'dispatched';
          fresh.sessionId = r.sessionId;
          fresh.dispatchedAt = new Date().toISOString();
        } else {
          fresh.status = 'failed';
          fresh.error = r.error || 'dispatch-failed';
        }
        writeDispatchFile(fresh);
      }
      // 检测已发派工单的交付物是否落盘
      for (const d of listDispatches()) {
        if (d.status === 'dispatched' && isDelivered(d)) {
          const fresh = readDispatchFile(d.id) || d;
          fresh.status = 'delivered';
          fresh.deliveredAt = new Date().toISOString();
          writeDispatchFile(fresh);
        }
      }

      // ---- 返工闭环：裁决 → 关闭 / 返工 / 升级 ----

      // ① 复核单交付后，读裁决文件 → judged（没写裁决就继续等，不误判为通过）
      for (const d of listDispatches()) {
        const kind = d.kind || 'task';
        if (d.status !== 'delivered') continue;
        if (kind !== 'result-review' && kind !== 'recheck') continue;
        const v = readVerdict(d.id);
        if (!v) continue;
        const fresh = readDispatchFile(d.id) || d;
        fresh.status = 'judged';
        fresh.verdict = String(v.verdict || '').toLowerCase();
        fresh.mustFix = Array.isArray(v.mustFix) ? v.mustFix : [];
        fresh.suggestions = Array.isArray(v.suggestions) ? v.suggestions : [];
        fresh.judgedAt = new Date().toISOString();
        writeDispatchFile(fresh);
      }

      // ② judged 后：pass → 闭环关闭（连带原单）；非 pass → 生成返工单 / 或升级
      for (const d of listDispatches()) {
        if (d.status !== 'judged') continue;
        const parentId = d.parentId || d.id;
        if (d.verdict === 'pass') {
          const fresh = readDispatchFile(d.id) || d;
          fresh.status = 'closed';
          fresh.closedAt = new Date().toISOString();
          writeDispatchFile(fresh);
          if (d.parentId) {
            const orig = readDispatchFile(d.parentId);
            if (orig) { orig.status = 'closed'; orig.closedAt = fresh.closedAt; writeDispatchFile(orig); }
          }
          continue;
        }
        // 非 pass：需要返工。超过轮次上限则升级给团长裁决，不再自动循环。
        const round = Number(d.round || 1);
        if (round >= MAX_ROUNDS) {
          const fresh = readDispatchFile(d.id) || d;
          fresh.status = 'escalated';
          fresh.escalatedAt = new Date().toISOString();
          writeDispatchFile(fresh);
          continue;
        }
        if (hasOpenChildDispatch(parentId, 'rework')) continue; // 已有未结束的返工单，避免重复
        const rid = 'D-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
        const mustFixText = (d.mustFix || []).map((x, i) => `  ${i + 1}. ${x}`).join('\n')
          || '  （复核方未列出具体项，请回读其复核报告）';
        writeDispatchFile({
          id: rid,
          from: d.to,                       // 原复核者
          to: d.from,                       // 原执行者（A）
          taskRef: d.taskRef || parentId,
          title: `返工：${d.title || d.taskRef || parentId}`,
          instruction: `复核方（${(TEAM_ROLES[d.to] || {}).label || d.to}）判定本轮交付未通过。\n`
            + `复核报告：${d.deliverPath || '(未记录)'}\n`
            + `（原任务编号：${d.taskRef || parentId}；被判定的交付物见复核报告中注明的复核对象）\n\n`
            + `必须修复项：\n${mustFixText}\n`,
          approval: 'auto',
          approved: true,
          status: 'pending',
          createdAt: new Date().toISOString(),
          sessionId: null,
          deliverPath: `co-op/deliveries/${parentId}-r${round + 1}-${d.from}.md`,
          kind: 'rework',
          round: round + 1,
          parentId,
          verdict: null,
          mustFix: d.mustFix || [],
        });
        // 原复核单挂起为 rework（等复查通过后才 closed）
        const orig2 = readDispatchFile(d.id) || d;
        orig2.status = 'rework';
        writeDispatchFile(orig2);
      }

      // ③ 返工单交付后 → 自动生成复查单给原复核者（形成闭环）
      for (const d of listDispatches()) {
        if ((d.kind || '') !== 'rework' || d.status !== 'delivered') continue;
        const parentId = d.parentId || d.id;
        if (hasOpenChildDispatch(parentId, 'recheck')) continue;
        const cid = 'D-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
        const fixText = (d.mustFix || []).map((x, i) => `  ${i + 1}. ${x}`).join('\n')
          || '  （无记录，请回读原复核报告）';
        writeDispatchFile({
          id: cid,
          from: d.to,                       // A（原执行者）
          to: d.from,                       // 原复核者 B/C
          taskRef: d.taskRef || parentId,
          title: `复查：${d.title || parentId} 的返工是否修好`,
          instruction: `上一轮复核判定未通过，原执行者已返工。请复查是否**逐条修好**了全部「必须修复项」。\n\n`
            + `返工后的交付物：${d.deliverPath || '(未记录)'}\n`
            + `原必须修复项：\n${fixText}\n\n`
            + `请逐条确认是否已修复，并写裁决文件（pass / conditional / fail）。`,
          approval: 'auto',
          approved: true,
          status: 'pending',
          createdAt: new Date().toISOString(),
          sessionId: null,
          deliverPath: `co-op/deliveries/${parentId}-recheck-${d.to}.md`,
          kind: 'recheck',
          round: Number(d.round || 2),
          parentId,
          verdict: null,
          mustFix: [],
        });
        // 返工单自身完成
        const rwFresh = readDispatchFile(d.id) || d;
        rwFresh.status = 'closed';
        rwFresh.closedAt = new Date().toISOString();
        writeDispatchFile(rwFresh);
      }
    } catch (e) {
      // 调度器单次失败不崩宿主
    } finally {
      running = false;
    }
  }
  return { tick, start: () => setInterval(() => { tick().catch(() => {}); }, DISPATCH_INTERVAL_MS), dispose: (t) => { if (t) clearInterval(t); } };
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(body), 'cache-control': 'no-store' });
  res.end(body);
}

// 会话标题兜底：官方 session.list 不返回 durable title（title 在会话事件流里），
// 列表阶段一律显示成工作区名。这里从会话首条用户消息提取标题前缀，缓存避免重复拉取。
const sessionTitleCache = new Map(); // `${port}:${sessionId}` -> title
async function firstUserTextOf(port, sessionId) {
  const key = port + ':' + sessionId;
  if (sessionTitleCache.has(key)) return sessionTitleCache.get(key);
  const r = await bRpc(port, 'session.history', { sessionId, maxMessages: 500 }, 12000);
  let title = null;
  if (r.ok && r.data && r.data.result && r.data.result.ok === true && (r.data.result.value.events || []).length > 0) {
    const events = r.data.result.value.events;
    const u = events.find((en) => en && en.event && en.event.type === 'user/message');
    if (u) {
      const d = u.event.data; const content = d && d.content;
      let txt = '';
      if (Array.isArray(content)) txt = content.filter((b) => b && b.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('');
      else if (typeof content === 'string') txt = content;
      txt = String(txt || '').replace(/\s+/g, ' ').trim();
      if (txt) {
        // 排除已被损坏成 '?' 的会话标题（常见于早期自动化/协作测试注入的消息，
        // 中文字符在写入时被降级为 '?'，显示出来全是问号，毫无意义）。
        const nonSpace = txt.replace(/\s+/g, '');
        const qmarks = (nonSpace.match(/\?/g) || []).length;
        if (nonSpace.length === 0 || qmarks / nonSpace.length > 0.4) {
          title = null;
        } else {
          title = (txt.length > 28 ? txt.slice(0, 28) + '…' : txt);
        }
      }
    }
  }
  sessionTitleCache.set(key, title);
  return title;
}

// 归档清单：workbench 自己管理「哪些会话被归档」（不动官方归档集）。
// 归档 = 软隐藏（会话数据保留，可取消归档还原）。删除 = 物理删存储文件（不可逆）。
const ARCHIVE_FILE = join(WORKSPACE_ROOT, 'co-op', 'state', 'workbench-archive.json');
function readArchived() {
  try {
    if (existsSync(ARCHIVE_FILE)) {
      const raw = JSON.parse(readFileSync(ARCHIVE_FILE, 'utf8'));
      return raw && typeof raw === 'object' ? raw : {};
    }
  } catch (_) { /* ignore */ }
  return {};
}
function writeArchived(map) {
  try { mkdirSync(join(WORKSPACE_ROOT, 'co-op', 'state'), { recursive: true }); } catch (_) {}
  writeFileSync(ARCHIVE_FILE, JSON.stringify(map, null, 2), 'utf8');
}
function isArchived(channel, sessionId) {
  const map = readArchived();
  const list = map[channel] || [];
  return list.indexOf(sessionId) >= 0;
}
function toggleArchived(channel, sessionId, archived) {
  const map = readArchived();
  let list = map[channel] || [];
  const has = list.indexOf(sessionId) >= 0;
  if (archived && !has) list.push(sessionId);
  if (!archived && has) list = list.filter((id) => id !== sessionId);
  map[channel] = list;
  writeArchived(map);
}
// cwd 归一化：把 `D:\Path` / `D:\\Path` 统一为单一反斜杠形式，
// 消除路径转义/分隔符差异，避免同一工作区被分成两组。
function normalizeCwd(cwd) {
  if (!cwd) return '';
  let p = String(cwd).replace(/\\\\/g, '\\').replace(/\//g, '\\');
  p = p.replace(/:\\+/, ':\\');            // 盘符后只留一个反斜杠
  p = p.replace(/\\+$/, '');               // 去尾部反斜杠
  // 统一大小写：盘符大写，其余小写（Windows 路径不区分大小写）
  p = p.replace(/^([a-zA-Z]):/, (m, d) => d.toUpperCase() + ':');
  return p;
}
async function probeInstance(port) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 3000);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/dsh-market/status`, { signal: ctrl.signal, headers: { accept: 'application/json' } });
    if (!res.ok) return { alive: false, http: res.status };
    const j = await res.json();
    return { alive: true, http: res.status, boot: typeof j.boot === 'string' ? j.boot : null, restart: j.restart === true };
  } catch (e) { return { alive: false, error: e.name === 'AbortError' ? 'timeout' : 'unreachable' }; }
  finally { clearTimeout(t); }
}
function buildWorkspaceTree(sub) {
  const out = [];
  const dir = sub ? join(WORKSPACE_ROOT, sub) : WORKSPACE_ROOT;
  try {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name.startsWith('.')) continue;
      let size = null; try { if (e.isFile()) size = statSync(join(dir, e.name)).size; } catch (_) {}
      out.push({ name: e.name, type: e.isDirectory() ? 'dir' : 'file', size, path: sub ? (sub + '/' + e.name) : e.name });
    }
  } catch (e) { return { error: e.message, entries: [] }; }
  return { root: dir, entries: out, sub: sub || '' };
}
function readHandoff() {
  if (!existsSync(COOP_STATE)) return { present: false };
  try { return { present: true, data: JSON.parse(readFileSync(COOP_STATE, 'utf8')) }; }
  catch (e) { return { present: true, data: null, parseError: e.message }; }
}
function listTasks() {
  const out = [];
  if (!existsSync(TASKS_DIR)) return out;
  try { for (const f of readdirSync(TASKS_DIR)) { if (/\.(md|json)$/i.test(f)) out.push({ name: f }); } } catch (_) {}
  return out;
}
function loadTasks() {
  const tasks = [];
  try { for (const f of readdirSync(TASKS_DIR)) { if (!f.endsWith('.json')) continue; try { const t = JSON.parse(readFileSync(join(TASKS_DIR, f), 'utf8')); if (t && t.id) tasks.push(t); } catch (_) {} } } catch (_) {}
  return tasks.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
const TREE_IGNORE = new Set(['node_modules', '.git']);
function isAbsPath(p){ return /^[a-zA-Z]:[/\\]/.test(p) || p === '/' || p === '\\'; }
// 安全路径解析：把 dir+name 拼到工作区根下，并确保结果仍落在 WORKSPACE_ROOT 内。
// 拒绝任何含 .. 的段、绝对路径 dir、以及解析后越界的路径，堵住路径穿越。
const ROOT_NORM = normPath(WORKSPACE_ROOT).toLowerCase();
function safeJoin(dir, name) {
  if (!name || /(^|[\\/])\.\.([\\/]|$)/.test(name) || isAbsPath(name)) return null;
  if (dir && isAbsPath(dir)) return null; // 明确拒绝绝对路径 dir，不静默降级
  const base = dir ? normPath(dir).replace(/^\.\/+/, '') : '';
  const full = resolve(WORKSPACE_ROOT, base, name);
  const fn = normPath(full).toLowerCase();
  if (fn !== ROOT_NORM && !fn.startsWith(ROOT_NORM + '/')) return null;
  return full;
}
function normPath(p){ return String(p || '').replace(/\\/g, '/').replace(/\/+$/, ''); }
// 把传入的 sub 归一化为"相对 WORKSPACE_ROOT 的路径"（支持绝对路径/相对路径/空），
// 保证返回的 path 始终是相对路径，避免 file 接口 join 时双拼绝对路径。
function toRel(sub) {
  if (!sub) return '';
  const s = normPath(sub);
  if (isAbsPath(s)) {
    const root = normPath(WORKSPACE_ROOT).toLowerCase();
    const lower = s.toLowerCase();
    if (lower === root) return '';
    if (lower.startsWith(root + '/')) return s.slice(root.length + 1);
    return ''; // 工作区外的绝对路径，reset 到根
  }
  return s.replace(/^\.\/+/, '');
}
function buildTree(sub, depth) {
  const out = [];
  if (depth > 5) return out;
  const rel = toRel(sub);
  const abs = rel ? join(WORKSPACE_ROOT, rel) : WORKSPACE_ROOT;
  try {
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      if (TREE_IGNORE.has(e.name)) continue;
      if (e.name.startsWith('.')) continue; // 跳过隐藏目录/文件（如 .chrometmp）
      const childRel = rel ? (rel + '/' + e.name) : e.name;
      if (e.isDirectory()) out.push({ name: e.name, type: 'dir', path: childRel, children: buildTree(childRel, depth + 1) });
      else out.push({ name: e.name, type: 'file', path: childRel });
    }
  } catch (_) {}
  return out;
}

// ---- 对话区真会话：与 agent 实例交互（复用 collab-shell 已验证的 session API）----
// 频道 → agent 端口映射（a:A, b:B, c:C）。协作频道由 client 串行驱动两个。
const CHANNEL_PORTS = AGENT_PORT;
let chatRpcCounter = 0;
function chatRpcId() { return `wschat-${Date.now()}-${++chatRpcCounter}`; }
async function bRpc(port, method, payload, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs || 15000);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', rpcId: chatRpcId(), method, payload }),
      signal: ctrl.signal,
    });
    if (!res.ok) return { ok: false, error: `http-${res.status}` };
    return { ok: true, data: await res.json() };
  } catch (e) { return { ok: false, error: e.name === 'AbortError' ? 'timeout' : 'unreachable' }; }
  finally { clearTimeout(t); }
}
async function createSession(port) {
  const cwd = WORKSPACE_ROOT;
  try { mkdirSync(cwd, { recursive: true }); } catch (_) {}
  const c = await bRpc(port, 'session.create', { cwd }, 15000);
  if (!c.ok || !c.data || !c.data.result || c.data.result.ok !== true) return null;
  return c.data.result.value.sessionId;
}
// 投递消息，立即返回 sessionId（client 轮询 chat-poll）
async function dispatchChat(port, existingSessionId, text) {
  let sessionId = existingSessionId;
  if (!sessionId) {
    sessionId = await createSession(port);
    if (!sessionId) return { ok: false, error: 'session-create-failed' };
  }
  let prompted = await bRpc(port, 'session.prompt', { sessionId, mode: 'queue', content: [{ type: 'text', text }] }, 15000);
  // 会话丢失（实例重启）→ 重建再投递一次
  if (prompted.ok && prompted.data && prompted.data.result && prompted.data.result.ok === false
      && prompted.data.result.error && prompted.data.result.error.code === 'session-not-found') {
    sessionId = await createSession(port);
    if (!sessionId) return { ok: false, error: 'session-create-failed' };
    prompted = await bRpc(port, 'session.prompt', { sessionId, mode: 'queue', content: [{ type: 'text', text }] }, 15000);
  }
  const okMsg = prompted.ok && prompted.data && prompted.data.result && prompted.data.result.ok === true;
  if (!okMsg) return { ok: false, sessionId, error: 'prompt-failed', detail: prompted.data && prompted.data.result && prompted.data.result.error ? prompted.data.result.error.code : 'unknown' };
  return { ok: true, sessionId, port };
}
// 轮询新事件（轨迹/提问/回复），afterSeq 只返回新事件
async function pollChat(port, sessionId, afterSeq) {
  const hist = await bRpc(port, 'session.history', { sessionId, maxMessages: 500 }, 15000);
  if (!hist.ok || !hist.data || !hist.data.result || hist.data.result.ok !== true) {
    return { ok: false, sessionId, error: 'history-failed' };
  }
  const entries = hist.data.result.value.events || [];
  const answered = new Set();
  entries.forEach((en) => { const e = en && en.event; if (e && e.type === 'tool/result' && e.data && e.data.callId) answered.add(e.data.callId); });
  const events = [];
  let lastSeq = afterSeq || 0;
  for (const en of entries) {
    const e = en && en.event; if (!e) continue;
    if (e.seq <= lastSeq) continue;
    if (e.seq > lastSeq) lastSeq = e.seq;
    if (e.type === 'tool/call') {
      const name = e.data && e.data.name ? e.data.name : '?';
      const rawArgs = e.data && e.data.arguments ? e.data.arguments : '';
      let argsText = ''; try { argsText = typeof rawArgs === 'string' ? rawArgs : JSON.stringify(rawArgs); } catch (_) {}
      let summary = name; try { const p = JSON.parse(argsText); if (p.pattern) summary = name + ' ' + p.pattern; else if (p.path) summary = name + ' ' + p.path; else if (p.text) summary = name + ': ' + String(p.text).slice(0, 60); } catch (_) {}
      if (name === 'ask_user_question') {
        const callId = e.data && e.data.callId ? e.data.callId : '';
        if (!callId || answered.has(callId)) continue;
        let questions = []; try { questions = JSON.parse(argsText).questions || []; } catch (_) {}
        events.push({ seq: e.seq, type: 'question', callId, questions });
      } else { events.push({ seq: e.seq, type: 'tool', name, summary: summary.slice(0, 120) }); }
    } else if (e.type === 'assistant/chunk' && e.data && e.data.chunk) {
      const ch = e.data.chunk;
      if (ch.type === 'text-delta' && ch.text) events.push({ seq: e.seq, type: 'delta', text: ch.text });
      else if (ch.type === 'reasoning-delta' && ch.text) events.push({ seq: e.seq, type: 'reasoning', text: ch.text });
    } else if (e.type === 'user/message' && e.data) {
      const c = e.data.content;
      let txt = '';
      if (Array.isArray(c)) txt = c.filter((b) => b && b.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('');
      else if (typeof c === 'string') txt = c;
      // 过滤系统注入的 reminder/context 噪音（不渲染给用户看）；continue 只跳过本条，不中断整个循环
      if (/^\s*<system-reminder>/.test(txt) || /^\s*Current runtime context/.test(txt)) continue;
      if (txt.trim()) events.push({ seq: e.seq, type: 'user', text: txt });
    } else if (e.type === 'assistant/message' && e.data && e.data.message) {
      const parts = (e.data.message.content || []).filter((b) => b && b.type === 'text' && typeof b.text === 'string').map((b) => b.text);
      if (parts.length > 0) events.push({ seq: e.seq, type: 'reply', text: parts.join('\n') });
    }
  }
  let done = false;
  for (const en of entries) { const e = en && en.event; if (e && e.type === 'turn/end' && e.data && e.data.reason && e.data.reason.kind === 'completed') done = true; }
  return { ok: true, sessionId, port, afterSeq: lastSeq, events, done };
}

export function apply(ctx) {
  ctx.inject(['webServer'], (host) => {
    // 派工调度器：常驻轮询，把 A 写的派工单自动敲门投递给 B/C（折中：可全局叫停 / 待审批）。
    const dispatcher = makeDispatcher();
    const dispatcherTimer = dispatcher.start();
    const disposers = [
      host.webServer.register({ kind: 'exact', path: '/collab-shell/__version', handler: (req, res) => {
        sendJson(res, 200, { ok: true, version: HOST_VERSION, ts: Date.now() });
      } }),
      // 对外暴露实际生效的 agent 配置，客户端据此渲染对话区/端口，避免两端硬编码不一致。
      host.webServer.register({ kind: 'exact', path: '/collab-shell/config', handler: (req, res) => {
        sendJson(res, 200, {
          ok: true,
          workspaceRoot: WORKSPACE_ROOT,
          agents: AGENTS.map(({ id, label, role, port }) => ({ id, label, role, port })),
          channelPorts: CHANNEL_PORTS,
        });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/dispatch/list', handler: (req, res) => {
        sendJson(res, 200, { ok: true, paused: readDispatcherState().paused === true, dispatches: listDispatches() });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/dispatch/status', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const id = url.searchParams.get('id') || '';
        if (!id) { sendJson(res, 400, { ok: false, error: 'no id' }); return; }
        const d = readDispatchFile(id);
        if (!d) { sendJson(res, 404, { ok: false, error: 'no dispatch' }); return; }
        sendJson(res, 200, { ok: true, dispatch: d, delivered: isDelivered(d) });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/dispatch/approve', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const id = url.searchParams.get('id') || '';
        const yes = url.searchParams.get('yes') !== '0';
        if (!id) { sendJson(res, 400, { ok: false, error: 'no id' }); return; }
        const d = readDispatchFile(id);
        if (!d) { sendJson(res, 404, { ok: false, error: 'no dispatch' }); return; }
        d.approved = yes;
        d.approvedAt = new Date().toISOString();
        writeDispatchFile(d);
        sendJson(res, 200, { ok: true, id, approved: yes, status: d.status });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/dispatch/pause', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const paused = url.searchParams.get('paused') !== '0';
        const st = readDispatcherState();
        st.paused = paused;
        st.updatedAt = new Date().toISOString();
        writeDispatcherState(st);
        sendJson(res, 200, { ok: true, paused });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/dispatch/create', handler: async (req, res) => {
        // 供 A 端（或测试脚本）写一张派工单：POST { to, from, title, instruction, approval, deliverPath, taskRef }
        let bodyText = ''; for await (const chunk of req) bodyText += chunk;
        let payload; try { payload = JSON.parse(bodyText); } catch (_) { sendJson(res, 400, { ok: false, error: 'bad-json' }); return; }
        const to = String(payload.to || '').toLowerCase();
        if (!to || !CHANNEL_PORTS[to]) { sendJson(res, 400, { ok: false, error: 'bad-to' }); return; }
        // 鉴权：同机任意脚本都 POST 会触发调度器自动派单，这里要求携带与宿主一致的共享令牌。
        // 未带 token 或 token 不符一律拒绝，堵住"远程指令执行面"。
        const token = String(payload.token || '');
        if (token !== DISPATCH_TOKEN) { sendJson(res, 403, { ok: false, error: 'forbidden' }); return; }
        // 默认必须是 review（需团长确认后才派发）；仅当显式传 auto 且同时带 allowAuto=1 才允许自动。
        const wantAuto = payload.allowAuto === '1';
        const approval = (payload.approval === 'auto' && wantAuto) ? 'auto' : 'review';
        const id = 'D-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
        const d = {
          id,
          from: String(payload.from || 'a').toLowerCase(),
          to,
          taskRef: payload.taskRef || null,
          title: String(payload.title || '任务'),
          instruction: String(payload.instruction || ''),
          approval,
          approved: false,
          status: 'pending',
          createdAt: new Date().toISOString(),
          sessionId: null,
          deliverPath: payload.deliverPath || 'co-op/deliveries/' + id + '-' + to + '.md',
        };
        writeDispatchFile(d);
        sendJson(res, 200, { ok: true, dispatch: d });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/cluster-status', handler: async (req, res) => {
        if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); res.end(); return; }
        const r = await Promise.all(PROBE_TARGETS.map((t) => probeInstance(t.port)));
        sendJson(res, 200, { ok: true, instances: PROBE_TARGETS.map((t, i) => ({ ...t, ...r[i] })) });
      } }),
      // 实时团队模型清单：宿主读各 agent 自己的 settings.yaml，返回当前实际生效的模型。
      // 这是 A 判断"谁适合做什么活"的唯一权威来源，避免它被静态文档里过时/矛盾的模型名误导。
      host.webServer.register({ kind: 'exact', path: '/collab-shell/team-status', handler: (req, res) => {
        sendJson(res, 200, {
          ok: true,
          agents: ['a','b','c'].map((k) => ({ id: k, label: TEAM_ROLES[k].label, model: getRealModel(k), port: AGENT_PORT[k] })),
        });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/workspace', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        sendJson(res, 200, buildWorkspaceTree(url.searchParams.get('path') || ''));
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/taskboard', handler: (req, res) => {
        sendJson(res, 200, { ok: true, tasks: loadTasks() });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/tasks', handler: (req, res) => {
        sendJson(res, 200, { tasks: listTasks() });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/handoff', handler: (req, res) => {
        sendJson(res, 200, readHandoff());
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/file', handler: (req, res) => {
        if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); res.end(); return; }
        const url = new URL(req.url, 'http://127.0.0.1');
        const p = url.searchParams.get('path') || '';
        let content = '(无法读取)';
        try {
          // 用 resolve 归一化 absolute；用 toRel 把绝对路径转回相对工作区根
          const rel = toRel(p);
          const full = resolve(WORKSPACE_ROOT, rel || p);
          const rootNorm = normPath(WORKSPACE_ROOT).toLowerCase();
          const fullNorm = normPath(full).toLowerCase();
          if ((fullNorm === rootNorm || fullNorm.startsWith(rootNorm + '/')) && existsSync(full)) content = readFileSync(full, 'utf8');
        } catch (_) { content = '(读取失败)'; }
        sendJson(res, 200, { path: p, content });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/tree', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const sub = url.searchParams.get('path') || '';
        sendJson(res, 200, { tree: buildTree(sub, 0), sub });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/task-resolve', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const id = url.searchParams.get('id') || '';
        const option = url.searchParams.get('option') || '';
        if (!id) { sendJson(res, 400, { ok: false, error: 'no id' }); return; }
        const tpath = join(TASKS_DIR, id + '.json');
        if (!existsSync(tpath)) { sendJson(res, 404, { ok: false, error: 'no task' }); return; }
        try { const task = JSON.parse(readFileSync(tpath, 'utf8')); if (task.decision) task.decision.resolved = option; task.status = 'resolved'; task.updatedAt = new Date().toISOString(); writeFileSync(tpath, JSON.stringify(task, null, 2), 'utf8'); sendJson(res, 200, { ok: true, status: 'resolved', id }); }
        catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); }
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/agent-start', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const port = Number(url.searchParams.get('port') || 0); const home = homeByPort(port);
        if (!home) { sendJson(res, 400, { ok: false, error: 'no home for port' }); return; }
        // 端口已在监听则直接视为已启动，避免重复拉起/自毁矩阵。
        probeInstance(port).then((cur) => {
          if (cur && cur.alive) { sendJson(res, 200, { ok: true, port, already: true }); return; }
          try {
            const child = spawn(NODE_BIN, [DSH_BIN, 'web', '--port', String(port), '--no-open'], { env: { ...process.env, DSH_HOME: home, DSH_CHAMELEON_PROFILE: 'web', DSH_NO_BROWSER: '1' }, detached: true, stdio: 'ignore', windowsHide: true });
            child.unref();
            sendJson(res, 200, { ok: true, port });
          } catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); }
        }).catch(() => {
          try {
            const child = spawn(NODE_BIN, [DSH_BIN, 'web', '--port', String(port), '--no-open'], { env: { ...process.env, DSH_HOME: home, DSH_CHAMELEON_PROFILE: 'web', DSH_NO_BROWSER: '1' }, detached: true, stdio: 'ignore', windowsHide: true });
            child.unref();
            sendJson(res, 200, { ok: true, port });
          } catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); }
        });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/session-archive', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const sessionId = url.searchParams.get('sessionId') || '';
        if (!sessionId) { sendJson(res, 400, { ok: false, error: 'no sessionId' }); return; }
        toggleArchived(channel, sessionId, true);
        sendJson(res, 200, { ok: true, channel, sessionId, archived: true });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/session-unarchive', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const sessionId = url.searchParams.get('sessionId') || '';
        if (!sessionId) { sendJson(res, 400, { ok: false, error: 'no sessionId' }); return; }
        toggleArchived(channel, sessionId, false);
        sendJson(res, 200, { ok: true, channel, sessionId, archived: false });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/session-delete', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const sessionId = url.searchParams.get('sessionId') || '';
        const port = CHANNEL_PORTS[channel];
        const home = homeByPort(port);
        if (!sessionId) { sendJson(res, 400, { ok: false, error: 'no sessionId' }); return; }
        if (!home) { sendJson(res, 400, { ok: false, error: 'no home' }); return; }
        try {
          const sessionsRoot = join(home, 'sessions');
          if (existsSync(sessionsRoot)) {
            // 递归找所有名为 session-<id> 的目录（会话存储按工作区子目录分层）
            const stack = [sessionsRoot];
            let removed = 0;
            while (stack.length) {
              const dir = stack.pop();
              let entries = [];
              try { entries = readdirSync(dir, { withFileTypes: true }); } catch (_) { continue; }
              // session.list 返回的 sessionId 可能带或不带 "session-" 前缀；
              // 存储目录名统一为 "session-<uuid>"，这里兼容两种形式，避免匹配失败。
              const bareId = String(sessionId).replace(/^session-/, '');
              for (const e of entries) {
                const full = join(dir, e.name);
                if (e.isDirectory()) {
                  if (e.name === 'session-' + bareId || e.name === bareId) { rmSync(full, { recursive: true, force: true }); removed++; }
                  else stack.push(full);
                }
              }
            }
            toggleArchived(channel, sessionId, false);
            sendJson(res, 200, { ok: true, channel, sessionId, removed });
          } else {
            sendJson(res, 404, { ok: false, error: 'sessions-root-missing' });
          }
        } catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); }
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/agent-stop', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const port = Number(url.searchParams.get('port') || 0);
        if (!port) { sendJson(res, 400, { ok: false, error: 'no port' }); return; }
        // 只允许停 A/B/C 子实例端口；拒绝宿主自身(3080)与未知端口，避免误杀宿主或任意进程。
        const allowedPorts = Object.values(CHANNEL_PORTS);
        if (allowedPorts.indexOf(port) < 0) { sendJson(res, 403, { ok: false, error: 'port-denied', port }); return; }
        try { const cmd = `Get-NetTCPConnection -LocalPort ${port} -State Listen | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`; spawn('powershell', ['-NoProfile', '-Command', cmd], { stdio: 'ignore', windowsHide: true }); sendJson(res, 200, { ok: true, port }); }
        catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); }
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/mkdir', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const dir = url.searchParams.get('path') || '';
        const name = url.searchParams.get('name') || '';
        if (!name) { sendJson(res, 400, { ok: false, error: 'no name' }); return; }
        const full = safeJoin(dir, name);
        if (!full) { sendJson(res, 400, { ok: false, error: 'path-denied' }); return; }
        if (!existsSync(full)) { try { mkdirSync(full, { recursive: true }); sendJson(res, 200, { ok: true, path: (dir ? (dir.replace(/\\/g, '/').replace(/\/+$/, '') + '/') : '') + name }); } catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); } }
        else sendJson(res, 500, { ok: false, error: 'exists-or-denied' });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/mkfile', handler: (req, res) => {
        const url = new URL(req.url, 'http://127.0.0.1');
        const dir = url.searchParams.get('path') || '';
        const name = url.searchParams.get('name') || '';
        if (!name) { sendJson(res, 400, { ok: false, error: 'no name' }); return; }
        const full = safeJoin(dir, name);
        if (!full) { sendJson(res, 400, { ok: false, error: 'path-denied' }); return; }
        if (!existsSync(full)) { try { writeFileSync(full, ''); sendJson(res, 200, { ok: true, path: (dir ? (dir.replace(/\\/g, '/').replace(/\/+$/, '') + '/') : '') + name }); } catch (e) { sendJson(res, 500, { ok: false, error: String(e) }); } }
        else sendJson(res, 500, { ok: false, error: 'exists-or-denied' });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/drives', handler: (req, res) => {
        const drives = [];
        for (let c = 65; c <= 90; c++) { const d = String.fromCharCode(c) + ':/'; try { if (existsSync(d)) drives.push({ name: d, type: 'dir', path: d }); } catch (_) {} }
        sendJson(res, 200, { tree: drives });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/session-create', handler: async (req, res) => {
        if (req.method !== 'POST') { res.writeHead(405, { allow: 'POST' }); res.end(); return; }
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const port = CHANNEL_PORTS[channel];
        if (!port) { sendJson(res, 400, { ok: false, error: 'unknown-channel:' + channel }); return; }
        const sessionId = await createSession(port);
        if (!sessionId) { sendJson(res, 500, { ok: false, error: 'session-create-failed' }); return; }
        sendJson(res, 200, { ok: true, channel, sessionId });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/session-list', handler: async (req, res) => {
        if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); res.end(); return; }
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const port = CHANNEL_PORTS[channel];
        if (!port) { sendJson(res, 400, { ok: false, error: 'unknown-channel:' + channel }); return; }
        // 列出该 agent 实例的持久化会话，最近在前，附标题/轮数/步数
        const r = await bRpc(port, 'session.list', {}, 15000);
        if (!r.ok || !r.data || !r.data.result || r.data.result.ok !== true) { sendJson(res, 200, { ok: true, channel, sessions: [] }); return; }
    const items = r.data.result.value.items || [];
    // 官方列表不带 durable title；这里用首条用户消息做兜底，避免列表显示成工作区名。
    const sessionRows = await Promise.all(items.map(async (it) => {
      const pj = (it && it.projections) || {};
      const stats = pj.sessionStats || {};
      let title = it.sessionId ? await firstUserTextOf(port, it.sessionId) : null;
      if (!title && it.blank) title = '新对话';
      return {
        sessionId: it.sessionId,
        updatedAt: it.updatedAt,
        running: !!it.running,
        blank: !!it.blank,
        turns: (pj.sessionStats && pj.sessionStats.turns) || 0,
        steps: stats.steps || 0,
        cwd: normalizeCwd(it.cwd) || null,
        archived: isArchived(channel, it.sessionId),
        title,
      };
    }));
    sendJson(res, 200, { ok: true, channel, sessions: sessionRows });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/chat', handler: async (req, res) => {
        if (req.method !== 'POST') { res.writeHead(405, { allow: 'POST' }); res.end(); return; }
        let bodyText = ''; for await (const chunk of req) bodyText += chunk;
        let payload; try { payload = JSON.parse(bodyText); } catch (_) { sendJson(res, 400, { ok: false, error: 'bad-json' }); return; }
        const channel = String(payload.channel || 'a');
        const port = CHANNEL_PORTS[channel];
        const text = String(payload.text || '').trim();
        const sessionId = payload.sessionId || null;
        if (!port) { sendJson(res, 400, { ok: false, error: 'unknown-channel:' + channel }); return; }
        if (!text) { sendJson(res, 400, { ok: false, error: 'empty-text' }); return; }
        const r = await dispatchChat(port, sessionId, text);
        sendJson(res, 200, { ok: true, channel, ...r });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/chat-poll', handler: async (req, res) => {
        if (req.method !== 'GET') { res.writeHead(405, { allow: 'GET' }); res.end(); return; }
        const url = new URL(req.url, 'http://127.0.0.1');
        const channel = String(url.searchParams.get('channel') || 'a');
        const port = CHANNEL_PORTS[channel];
        const sessionId = url.searchParams.get('sessionId') || '';
        const afterSeq = parseInt(url.searchParams.get('afterSeq') || '0', 10);
        if (!port || !sessionId) { sendJson(res, 400, { ok: false, error: 'bad-params' }); return; }
        const r = await pollChat(port, sessionId, afterSeq);
        sendJson(res, 200, { ok: true, channel, ...r });
      } }),
      host.webServer.register({ kind: 'exact', path: '/collab-shell/chat-answer', handler: async (req, res) => {
        if (req.method !== 'POST') { res.writeHead(405, { allow: 'POST' }); res.end(); return; }
        let bodyText = ''; for await (const chunk of req) bodyText += chunk;
        let payload; try { payload = JSON.parse(bodyText); } catch (_) { sendJson(res, 400, { ok: false, error: 'bad-json' }); return; }
        const channel = String(payload.channel || 'a');
        const port = CHANNEL_PORTS[channel];
        const sessionId = payload.sessionId || '';
        const callId = payload.callId || '';
        const answers = Array.isArray(payload.answers) ? payload.answers : [];
        if (!port || !sessionId || !callId) { sendJson(res, 400, { ok: false, error: 'bad-params' }); return; }
        // agent 提问的 client-response 协议：POST /api/respond，rpcId = 提问 callId
        const message = { type: 'client-response', rpcId: callId, result: { ok: true, value: { sessionId, answer: { answers } } } };
        try {
          const res2 = await fetch(`http://127.0.0.1:${port}/api/respond`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(message) });
          const txt = await res2.text();
          sendJson(res, 200, { ok: res2.ok, channel, status: res2.status, raw: txt.slice(0, 200) });
        } catch (e) { sendJson(res, 500, { ok: false, channel, error: e.message }); }
      } }),
    ];
    return () => { disposers.forEach((d) => d()); dispatcher.dispose(dispatcherTimer); };
  });
}
