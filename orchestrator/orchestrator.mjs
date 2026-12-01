// ===========================================================================
// Harness 多智能体协作系统 — Orchestrator（独立控制面）
// ===========================================================================
// 按 harness-multiagent-spec.md 实现。独立 Node 进程，监听 :3099。
// 职责：任务模型（Project/Task/Subtask）、状态机、派发（调 A/B DSH API）、
//       审批中心、持久化（multiagent-data/ 原子写）、REST API。
// 不依赖任何宿主、不调用模型执行任务（执行由 Agent Runner 完成）。
//
// 启动方式（由工作台入口 spawn，detached）：
//   node orchestrator.mjs
// ===========================================================================
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, renameSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.MA_PORT || '3099', 10);
// 数据根目录：可用 MA_DATA 覆盖，默认放在用户家目录下，不依赖任何本机绝对路径。
const DATA_ROOT = process.env.MA_DATA || join(homedir(), 'dsh-collab-workbench-data');

// 子目录
const DIRS = ['projects', 'tasks', 'subtasks', 'handoffs', 'decisions', 'change-requests', 'events', 'logs'];
for (const d of DIRS) { try { mkdirSync(join(DATA_ROOT, d), { recursive: true }); } catch (_) {} }

// ---------------------------------------------------------------------------
// Agent 配置（同级节点，可用 MA_DATA/config.json 覆盖）
// ---------------------------------------------------------------------------
const HOME = homedir();
const DEFAULT_AGENTS = [
  { id: 'a', displayName: '主力', port: 3081, home: join(HOME, 'dsh-home-a'), provider: 'deepseek-official', model: 'deepseek-v4-flash', enabled: true, capabilities: ['code', 'test', 'shell'] },
  { id: 'b', displayName: '质检', port: 3082, home: join(HOME, 'dsh-home-b'), provider: 'deepseek-official', model: 'deepseek-v4-flash', enabled: true, capabilities: ['code', 'test', 'shell'] },
];

let agents = loadAgents();

function loadAgents() {
  try {
    const raw = readFileSync(join(DATA_ROOT, 'config.json'), 'utf8');
    const cfg = JSON.parse(raw);
    if (Array.isArray(cfg.agents)) return cfg.agents;
    if (Array.isArray(cfg)) return cfg;
  } catch (_) {}
  // 首次：写默认配置
  try { writeFileSync(join(DATA_ROOT, 'config.json'), JSON.stringify({ agents: DEFAULT_AGENTS }, null, 2), 'utf8'); } catch (_) {}
  return DEFAULT_AGENTS;
}

// ---------------------------------------------------------------------------
// 原子写（§9.2）：临时文件 + rename
// ---------------------------------------------------------------------------
function atomicWrite(file, data) {
  const tmp = file + '.tmp';
  writeFileSync(tmp, data, 'utf8');
  renameSync(tmp, file);
}
function writeJsonAtomic(file, obj) {
  atomicWrite(file, JSON.stringify(obj, null, 2));
}

// ---------------------------------------------------------------------------
// 数据存取
// ---------------------------------------------------------------------------
function listDir(dir) {
  const out = [];
  try {
    for (const f of readdirSync(join(DATA_ROOT, dir))) {
      if (!f.endsWith('.json')) continue;
      try { out.push(JSON.parse(readFileSync(join(DATA_ROOT, dir, f), 'utf8'))); } catch (_) {}
    }
  } catch (_) {}
  return out;
}
function readJson(dir, id) {
  try { return JSON.parse(readFileSync(join(DATA_ROOT, dir, id + '.json'), 'utf8')); } catch (_) { return null; }
}
function saveJson(dir, id, obj) {
  writeJsonAtomic(join(DATA_ROOT, dir, id + '.json'), obj);
}
function nowIso() { return new Date().toISOString(); }
function genId(prefix) { return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e4)}`; }
function trunc(s, n) { return s && s.length > n ? s.slice(0, n) + '…' : (s || ''); }

// ---------------------------------------------------------------------------
// Agent RPC（§11.2，复用 DSH 已有接口）
// ---------------------------------------------------------------------------
let rpcCounter = 0;
function rpcId() { return `ma-${Date.now()}-${++rpcCounter}`; }

async function agentRpc(port, method, payload, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ type: 'client-request', rpcId: rpcId(), method, payload }),
      signal: ctrl.signal,
    });
    if (!res.ok) return { ok: false, error: `http-${res.status}` };
    return { ok: true, data: await res.json() };
  } catch (e) {
    return { ok: false, error: e.name === 'AbortError' ? 'timeout' : 'unreachable' };
  } finally { clearTimeout(t); }
}

function rpcOk(resp) {
  return resp.ok && resp.data && resp.data.result && resp.data.result.ok === true;
}

async function createSession(agent, cwd) {
  const r = await agentRpc(agent.port, 'session.create', { cwd }, 15000);
  if (!rpcOk(r)) return null;
  return r.data.result.value.sessionId;
}

async function promptSession(agent, sessionId, text) {
  const r = await agentRpc(agent.port, 'session.prompt', {
    sessionId, mode: 'queue', content: [{ type: 'text', text }],
  }, 15000);
  return rpcOk(r);
}

// 派发任务给某 agent：走 headless 一次性执行（不创建常驻会话，不污染单 agent 界面）
// 注意：Windows 沙盒下 spawn 捕获 stdout 会 EPERM（named pipe 限制），
// 改用输出重定向到临时文件再读回。
import { openSync, closeSync } from 'node:fs';

/** 解析 dsh CLI 入口：MA_DSH_BIN > 从 @deepseek-ai/dsh 包自动定位。 */
function resolveDshBin() {
  if (process.env.MA_DSH_BIN) return process.env.MA_DSH_BIN;
  try {
    const require = createRequire(import.meta.url);
    return require.resolve('@deepseek-ai/dsh/lib/bin.js');
  } catch (_) {
    return '';
  }
}
const DSH_BIN = resolveDshBin();
const NODE_BIN = process.env.MA_NODE_BIN || 'node';

async function runAgentTask(agent, sessionIdOrNull, text, onEvent) {
  if (!DSH_BIN) return { ok: false, error: 'dsh-bin-not-found（请设置 MA_DSH_BIN 指向 @deepseek-ai/dsh/lib/bin.js）' };
  const outFile = join(DATA_ROOT, 'logs', `run-${Date.now()}.log`);
  const errFile = join(DATA_ROOT, 'logs', `run-${Date.now()}-err.log`);
  return new Promise((resolve) => {
    let fdOut, fdErr;
    try { fdOut = openSync(outFile, 'w'); fdErr = openSync(errFile, 'w'); }
    catch (e) { resolve({ ok: false, error: 'open-log-failed: ' + e.message }); return; }
    let child;
    try {
      child = spawn(NODE_BIN, [DSH_BIN, '--profile', 'headless', text], {
        env: { ...process.env, DSH_HOME: agent.home },
        windowsHide: true,
        stdio: ['ignore', fdOut, fdErr],
      });
    } catch (e) {
      closeSync(fdOut); closeSync(fdErr);
      resolve({ ok: false, error: 'spawn-failed: ' + e.message });
      return;
    }
    const timeout = setTimeout(() => {
      try { child.kill(); } catch (_) {}
      closeSync(fdOut); closeSync(fdErr);
      const out = safeRead(outFile);
      resolve({ ok: false, error: 'timeout', partial: out });
    }, 300000);
    child.on('error', (err) => {
      clearTimeout(timeout);
      closeSync(fdOut); closeSync(fdErr);
      resolve({ ok: false, error: 'spawn-error: ' + err.message });
    });
    child.on('close', (code) => {
      clearTimeout(timeout);
      closeSync(fdOut); closeSync(fdErr);
      const output = safeRead(outFile).trim();
      if (output) {
        resolve({ ok: true, reply: output, sessionId: null });
      } else {
        resolve({ ok: false, error: 'empty-output' + (safeRead(errFile).trim() ? ': ' + safeRead(errFile).trim().slice(-200) : '') });
      }
    });
  });
}

function safeRead(file) {
  try { return readFileSync(file, 'utf8'); } catch (_) { return ''; }
}

// ---------------------------------------------------------------------------
// 任务执行（方案生成→审批→执行）
// ---------------------------------------------------------------------------
const RUNNING = new Map(); // taskId -> { task, stop }

function agentById(id) { return agents.find(a => a.id === id) || null; }

async function driveTask(taskId) {
  const entry = RUNNING.get(taskId);
  if (!entry) return;
  const task = entry.task;

  function event(who, text) {
    if (!task.events) task.events = [];
    task.events.push({ at: nowIso(), who, text });
  }
  function persist() { task.updatedAt = nowIso(); saveJson('tasks', task.id, task); }

  try {
    // 默认直接执行（direct 模式，简单）；plan 模式才走方案审批
    if (task.mode === 'plan' && task.status === 'planning') {
      const planner = agentById(task.planner || 'a') || agents[0];
      event('orchestrator', `正在由 ${planner.displayName} 生成执行方案…`);
      persist();
      const r = await runAgentTask(planner, null, buildPlanPrompt(task), null);
      if (!r.ok) { task.status = 'failed'; task.error = r.error; event('orchestrator', '方案生成失败：' + r.error); persist(); stopTask(taskId); return; }
      task.plan = r.reply;
      task.status = 'pending-approval';
      event('orchestrator', '方案已生成，等待用户批准。');
      persist();
      return;
    }
    // 直接执行（direct 或 plan 批准后）
    if (task.status === 'running' || task.status === 'planning') {
      const executor = agentById(task.executor || task.planner || 'a') || agents[0];
      task.status = 'running';
      event('orchestrator', `正在由 ${executor.displayName} 执行…`);
      persist();
      const r = await runAgentTask(executor, null, buildExecutePrompt(task), (ev) => {
        if (ev.type === 'tool') { event(executor.id, `🔧 ${ev.name} ${ev.args}`); persist(); }
        if (ev.type === 'delta') { task._stream = (task._stream || '') + ev.text; }
      });
      if (!r.ok) { task.status = 'failed'; task.error = r.error; event('orchestrator', '执行失败：' + r.error); persist(); stopTask(taskId); return; }
      task.result = r.reply;
      task.status = 'done';
      event('orchestrator', '执行完成。');
      persist();
      stopTask(taskId);
    }
  } catch (err) {
    task.status = 'failed';
    task.error = String(err && err.message || err).slice(0, 200);
    event('orchestrator', '异常：' + task.error);
    persist();
    stopTask(taskId);
  }
}

function stopTask(taskId) { RUNNING.delete(taskId); }

function buildPlanPrompt(task) {
  return `你是多智能体协作系统的规划者。请为以下任务生成一份执行方案（含：任务拆解为子步骤、每步分配给 A/B 谁做、验收标准、风险点）。输出方案正文即可，不要执行。\n\n任务标题：${task.title}\n任务描述：${task.desc}`;
}
function buildExecutePrompt(task) {
  return `请执行以下任务（真实动手：写文件/改代码/跑命令等），完成后总结做了什么。\n\n任务标题：${task.title}\n任务描述：${task.desc}\n\n已批准的方案：\n${trunc(task.plan || '', 4000)}`;
}

// ---------------------------------------------------------------------------
// REST API（§11.1 子集）
// ---------------------------------------------------------------------------
function send(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type',
    'cache-control': 'no-store',
    'content-length': Buffer.byteLength(body),
  });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch (_) { return null; }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const path = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') { send(res, 200, { ok: true }); return; }

  try {
    // ---- agents ----
    if (method === 'GET' && path === '/api/agents') {
      send(res, 200, { ok: true, agents });
      return;
    }
    // ---- projects ----
    if (method === 'GET' && path === '/api/projects') {
      send(res, 200, { ok: true, projects: listDir('projects') });
      return;
    }
    if (method === 'POST' && path === '/api/projects') {
      const b = await readBody(req);
      if (!b || !b.title) { send(res, 400, { ok: false, error: 'title-required' }); return; }
      const p = { id: genId('proj'), title: b.title, desc: b.desc || '', createdAt: nowIso(), updatedAt: nowIso() };
      saveJson('projects', p.id, p);
      send(res, 200, { ok: true, project: p });
      return;
    }
    // ---- tasks ----
    if (method === 'GET' && path === '/api/tasks') {
      send(res, 200, { ok: true, tasks: listDir('tasks') });
      return;
    }
    if (method === 'POST' && path === '/api/tasks') {
      const b = await readBody(req);
      if (!b || !b.title) { send(res, 400, { ok: false, error: 'title-required' }); return; }
      const mode = b.mode === 'plan' ? 'plan' : 'direct';
      const task = {
        id: genId('task'), projectId: b.projectId || null,
        title: b.title, desc: b.desc || '',
        mode,
        planner: b.planner || 'a', executor: b.executor || null,
        status: mode === 'plan' ? 'planning' : 'running',
        plan: null, result: null, error: null,
        events: [{ at: nowIso(), who: 'user', text: '创建任务' }],
        createdAt: nowIso(), updatedAt: nowIso(),
      };
      saveJson('tasks', task.id, task);
      const entry = { task, stop: null };
      RUNNING.set(task.id, entry);
      entry.stop = setTimeout(() => driveTask(task.id), 200);
      send(res, 200, { ok: true, task });
      return;
    }
    if (method === 'GET' && path.startsWith('/api/tasks/')) {
      const id = path.split('/')[3];
      const t = readJson('tasks', id);
      if (!t) { send(res, 404, { ok: false, error: 'task-not-found' }); return; }
      send(res, 200, { ok: true, task: t });
      return;
    }
    if (method === 'POST' && path.match(/^\/api\/tasks\/[^/]+\/approve-plan$/)) {
      const id = path.split('/')[3];
      const t = readJson('tasks', id);
      if (!t) { send(res, 404, { ok: false, error: 'task-not-found' }); return; }
      if (t.status !== 'pending-approval') { send(res, 400, { ok: false, error: 'not-pending-approval' }); return; }
      const b = await readBody(req);
      if (b && b.reject) { t.status = 'failed'; t.error = 'plan-rejected'; t.events.push({ at: nowIso(), who: 'user', text: '用户拒绝方案' }); saveJson('tasks', id, t); send(res, 200, { ok: true, task: t }); return; }
      t.status = 'running';
      if (b && b.executor) t.executor = b.executor;
      t.events.push({ at: nowIso(), who: 'user', text: '用户批准方案，开始执行' });
      saveJson('tasks', id, t);
      const entry = { task: t, stop: null };
      RUNNING.set(id, entry);
      entry.stop = setTimeout(() => driveTask(id), 200);
      send(res, 200, { ok: true, task: t });
      return;
    }
    if (method === 'POST' && path.match(/^\/api\/tasks\/[^/]+\/decide$/)) {
      const id = path.split('/')[3];
      const t = readJson('tasks', id);
      if (!t) { send(res, 404, { ok: false, error: 'task-not-found' }); return; }
      const b = await readBody(req);
      if (t.status === 'waiting-user') {
        t.status = b && b.accept ? 'done' : 'failed';
        if (t.status === 'done') t.events.push({ at: nowIso(), who: 'user', text: '用户验收通过' });
        else { t.error = 'user-rejected'; t.events.push({ at: nowIso(), who: 'user', text: '用户验收不通过' }); }
        saveJson('tasks', id, t);
        send(res, 200, { ok: true, task: t });
        return;
      }
      send(res, 400, { ok: false, error: 'not-waiting-user' });
      return;
    }
    if (method === 'POST' && path.match(/^\/api\/tasks\/[^/]+\/retry$/)) {
      const id = path.split('/')[3];
      const t = readJson('tasks', id);
      if (!t) { send(res, 404, { ok: false, error: 'task-not-found' }); return; }
      t.status = 'planning'; t.error = null; t.plan = null; t.result = null;
      t.events.push({ at: nowIso(), who: 'user', text: '重试任务' });
      saveJson('tasks', id, t);
      const entry = { task: t, stop: null };
      RUNNING.set(id, entry);
      entry.stop = setTimeout(() => driveTask(id), 200);
      send(res, 200, { ok: true, task: t });
      return;
    }
    if (method === 'POST' && path.match(/^\/api\/tasks\/[^/]+\/cancel$/)) {
      const id = path.split('/')[3];
      const t = readJson('tasks', id);
      if (!t) { send(res, 404, { ok: false, error: 'task-not-found' }); return; }
      stopTask(id);
      t.status = 'canceled';
      t.events.push({ at: nowIso(), who: 'user', text: '取消任务' });
      saveJson('tasks', id, t);
      send(res, 200, { ok: true, task: t });
      return;
    }
    send(res, 404, { ok: false, error: 'not-found', path });
  } catch (err) {
    send(res, 500, { ok: false, error: String(err && err.message || err).slice(0, 200) });
  }
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`[orchestrator] listening on http://127.0.0.1:${PORT}`);
  console.log(`[orchestrator] data root: ${DATA_ROOT}`);
  console.log(`[orchestrator] agents: ${agents.map(a => a.id + ':' + a.port).join(', ')}`);
});
