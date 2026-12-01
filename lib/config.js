// ===========================================================================
// lib/config.js — 统一配置加载
// ===========================================================================
// 配置优先级（高 → 低）：
//   1. 环境变量（DSH_COLLAB_WORKSPACE / DSH_NODE_BIN / DSH_BIN / DSH_DISPATCH_TOKEN）
//   2. 仓库根目录 config.json（见 config.example.json，建议加入 .gitignore）
//   3. 内置默认值（跨平台可推导，不依赖任何人的本机路径）
//
// 所有硬编码路径都应集中在本文件，业务代码通过 config.* 读取。
// ===========================================================================
import { env } from 'node:process';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

/** 读取配置文件（DSH_COLLAB_CONFIG 指定路径，或仓库根 config.json）。 */
function loadConfigFile() {
  const candidates = [env.DSH_COLLAB_CONFIG, join(REPO_ROOT, 'config.json')].filter(Boolean);
  for (const path of candidates) {
    try {
      if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'));
    } catch (_) {
      /* 配置损坏时退回默认值，不让插件加载失败 */
    }
  }
  return {};
}

const file = loadConfigFile();

/** 取值：环境变量 > 配置文件 > 默认值（空字符串视为未设置）。 */
function pick(envKey, fileKey, fallback) {
  if (env[envKey] !== undefined && env[envKey] !== '') return env[envKey];
  const value = file[fileKey];
  if (value !== undefined && value !== null && value !== '') return value;
  return fallback;
}

const HOME = homedir();

/**
 * 默认 agent 列表。每个 agent 是一个独立 DSH 实例：
 *   port — dsh web 监听端口（用于 HTTP RPC 与探活）
 *   home — 该实例的 DSH_HOME（决定它读写哪份会话/凭据/配置）
 * 端口/角色/家目录都可以在 config.json 里覆盖。
 */
const DEFAULT_AGENTS = [
  { id: 'a', label: '主力', role: 'agent-A', port: 3081, home: join(HOME, 'dsh-home-a') },
  { id: 'b', label: '质检', role: 'agent-B', port: 3082, home: join(HOME, 'dsh-home-b') },
  { id: 'c', label: '独立评审', role: 'agent-C', port: 3083, home: join(HOME, 'dsh-home-c') },
];

function resolveAgents() {
  const configured = Array.isArray(file.agents) && file.agents.length > 0 ? file.agents : DEFAULT_AGENTS;
  return configured.map((a) => ({
    id: a.id,
    label: a.label || a.id,
    role: a.role || `agent-${String(a.id).toUpperCase()}`,
    port: Number(a.port),
    home: a.home,
  }));
}

export const config = {
  /** 协作工作区根目录（派工单、交付物、裁决、共享文件都落在这里）。 */
  workspaceRoot: pick('DSH_COLLAB_WORKSPACE', 'workspaceRoot', join(HOME, 'dsh-collab-workspace')),
  /** Node 可执行文件；默认取 PATH 中的 node。 */
  nodeBin: pick('DSH_NODE_BIN', 'nodeBin', 'node'),
  /** dsh CLI 入口（lib/bin.js）；留空则由调用方自动解析。 */
  dshBin: pick('DSH_BIN', 'dshBin', ''),
  /** dispatch 接口共享令牌（同机脚本触达调度器时的校验）。 */
  dispatchToken: pick('DSH_DISPATCH_TOKEN', 'dispatchToken', 'dsh-collab-workbench-local'),
  /** agent 列表（端口 / 家目录 / 展示名）。 */
  agents: resolveAgents(),
};

/** 按端口查 agent。 */
export function agentByPort(port) {
  return config.agents.find((a) => a.port === Number(port)) || null;
}

/** 按端口查该 agent 的 DSH_HOME。 */
export function homeByPort(port) {
  const agent = agentByPort(port);
  return agent ? agent.home : null;
}
