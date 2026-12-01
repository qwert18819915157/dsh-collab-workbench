# -*- coding: utf-8 -*-
"""生成 collab-shell 插件 v2：Shadow DOM 方案（修复 iframe 内脚本不执行导致的卡死）

LEGACY / 早期原型生成器 —— 说明：
  本脚本是项目早期的原型生成器，路径已改为相对定位以便在仓库内自洽运行。
  它生成的 client.js 与当前 lib/client.js **不再同步**（后者经过多轮迭代，
  已包含三实例 iframe 对话区等大量新增内容）。保留此脚本仅供理解演进过程，
  不作为构建入口；如需重新生成，请先自行同步 index-v10.html 与模板段。

用法：python src/gen-collab-plugin.py
"""
import io, base64, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(HERE)

SRC_HTML = os.path.join(HERE, 'index-v10.html')
ICON_PNG = os.path.join(HERE, 'whale-icon.png')       # 可选：缺失时跳过图标内嵌
OUT_JS = os.path.join(REPO, 'lib', 'client.js')

html = io.open(SRC_HTML, encoding='utf-8').read()

# ── 1. 提取 CSS / BODY ──
css = re.search(r'<style>([\s\S]*?)</style>', html).group(1)
body_html = re.search(r'<body>([\s\S]*?)</body>', html).group(1)

# 去掉 body 内 script（交互已由 client.js bindUI 重写，shadow 内 script 不执行且无效）
body_html = re.sub(r'<script>[\s\S]*?</script>', '', body_html)

# body 规则 → .ws-root（shadow 内无 body 标签）
css = css.replace('body{', '.ws-root{', 1)
css = css.replace('body.resizing', '.ws-root.resizing')
# :root 变量定义 → .ws-root（shadow 内 :root 不匹配任何元素，变量会失效导致全黑）
css = re.sub(r'^:root\s*\{', '.ws-root {', css, count=1, flags=re.M)
css += '\n.ws-root{position:fixed;inset:0;background:#fff;height:100vh;display:flex;flex-direction:column;overflow:hidden;font-size:13px}'

# ── 2. whale 图标 → data URI（文件缺失时保留原引用，不中断生成） ──
if os.path.exists(ICON_PNG):
    b64 = base64.b64encode(open(ICON_PNG, 'rb').read()).decode()
    body_html = body_html.replace('src="whale-icon.png"', 'src="data:image/png;base64,' + b64 + '"')
else:
    print('[warn] whale-icon.png 缺失，跳过图标内嵌')

# ── 3. 注入「退出协作」胶囊按钮（right 第一项） ──
exit_btn = (
    '<button id="collabExit" class="collabExit" title="退出协作模式，回到普通对话">'
    '<svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M9.5 3 5 8l4.5 5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    '<span class="txt">退出协作</span></button>\n    '
)
body_html = body_html.replace('  <div class="right">', '  <div class="right">\n    ' + exit_btn, 1)

# ── 4. JS 字符串转义（模板字面量安全） ──
esc_css = css.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')
esc_body = body_html.replace('\\', '\\\\').replace('`', '\\`').replace('${', '\\${')

client_template = '''// collab-shell v2 — 多 Agent 协作工作台（Shadow DOM 方案）
// 修复 v1 卡死：iframe srcdoc 内 <script> 在本环境不执行 → 改 Shadow DOM：
// 结构与样式注入 shadow root，交互 JS 在页面主上下文直接绑定，可靠执行。
window.__ModuleLoader__.load({
	id: "collab-shell",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;

		var WS_CSS = `__WS_CSS__`;
		var WS_BODY = `__WS_BODY__`;
		var ENTRY_SELECTOR = "[data-dsh-collab-entry]";
		var OVERLAY_SELECTOR = "[data-dsh-collab-overlay]";

		/* ---- 侧边栏入口（task-board 范式） ---- */
		function sidebarRoot() {
			var column = document.querySelector('[data-pane="sidebar"], [class*="sidebarCol"]');
			if (column === null) return undefined;
			var logoOwner = column.querySelector('[class*="logoRow"]');
			if (logoOwner !== null && logoOwner.parentElement !== null) return logoOwner.parentElement;
			return column.firstElementChild;
		}
		function newSessionButton(root) {
			var nested = root.querySelector('button[class*="newSession"]');
			if (nested !== null) return nested;
			for (var i = 0; i < root.children.length; i++) {
				if (root.children[i].tagName === "BUTTON") return root.children[i];
			}
			return undefined;
		}
		function createEntry() {
			var entry = document.createElement("button");
			entry.type = "button";
			entry.dataset.dshCollabEntry = "";
			entry.setAttribute("aria-label", "多 Agent 协作模式");
			entry.style.cssText = [
				"display:flex;align-items:center;gap:8px;width:100%;height:40px;padding:0 10px;",
				"border:1px solid var(--dsw-alias-border-l2, #e5e7eb);border-radius:10px;",
				"background:var(--dsw-alias-bg-layer-3, #fff);color:var(--dsw-alias-label-primary, #1f2328);",
				"font:inherit;font-size:13px;font-weight:500;cursor:pointer;margin:0 0 8px;transition:border-color .16s"
			].join("");
			entry.onmouseenter = function () { entry.style.borderColor = "var(--dsw-alias-brand-primary, #4d6bfe)"; };
			entry.onmouseleave = function () { entry.style.borderColor = "var(--dsw-alias-border-l2, #e5e7eb)"; };
			entry.innerHTML = '' +
				'<svg width="15" height="15" viewBox="0 0 16 16" fill="none" style="flex:none;color:var(--dsw-alias-brand-primary,#4d6bfe)">' +
				'<rect x="1.5" y="1.5" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4"/>' +
				'<rect x="9.5" y="9.5" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4"/>' +
				'<path d="M6.5 4h2a2.5 2.5 0 0 1 2.5 2.5V9.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>' +
				'<span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">多 Agent 协作</span>' +
				'<span style="font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a1)">进入</span>';
			return entry;
		}
		function placeEntry(root, entry) {
			var button = newSessionButton(root);
			if (button === undefined) return false;
			if (entry.parentElement !== root) {
				var row = button.closest('[class*="logoRow"]');
				var base = (row !== null && row.parentElement === root) ? row : button;
				var family = Array.prototype.filter.call(root.children, function (el) {
					return el.matches('[data-dsh-collab-entry], [data-dsh-taskboard-entry], [data-dsh-ssh-entry]');
				});
				var anchor = family.length > 0 ? family[0] : base.nextElementSibling;
				root.insertBefore(entry, anchor);
			}
			return true;
		}

		/* ---- 工作台交互（绑定到 shadow root） ---- */
		function bindUI(shadow) {
			var panelNames = { explorer:"资源管理器", search:"搜索", command:"任务看板", instanceA:"主力 C", instanceB:"质检 B", group:"群聊" };
			var icons = shadow.querySelectorAll('.aIcon');
			var panels = shadow.querySelectorAll('.sidePanel');
			var head = shadow.getElementById('sideHead');
			function showPanel(name) {
				icons.forEach(function (i) { i.classList.toggle('on', i.dataset.panel === name); });
				panels.forEach(function (p) { p.classList.toggle('on', p.dataset.panel === name); });
				if (head.firstChild) head.firstChild.textContent = panelNames[name] + ' ';
				// 折叠状态下点导航栏 → 自动展开侧边栏（VSCode 行为）
				var sbEl = shadow.getElementById('sidebar');
				if (sbEl && sbEl.classList.contains('collapsed')) {
					sbEl.classList.remove('collapsed');
					var st2 = shadow.getElementById('sidebarToggle');
					if (st2) st2.innerHTML = '›';
				}
				// 窄屏（≤920）下点导航 → 临时展开侧边栏，让面板可见
				if (sbEl && window.matchMedia('(max-width: 920px)').matches) {
					sbEl.classList.remove('collapsed');
					sbEl.classList.add('force-open');
				}
			}
			icons.forEach(function (i) {
				i.addEventListener('click', function () {
					if (i.dataset.panel === 'settings') { toggleSettings(); return; }
					// 点其他导航 → 先退出设置视图，再切面板
					hideSettings();
					showPanel(i.dataset.panel);
				});
			});
			showPanel('command');

			// 设置视图（主区两栏：左分类导航 + 右详情；CSS 类切换，无 inline style）
			var mainArea = shadow.querySelector('.mainArea');
			var settingsView = shadow.getElementById('settingsView');
			var gearIcon = null;
			var lastIcon = null;
			icons.forEach(function (i) { if (i.dataset.panel === 'settings') gearIcon = i; });
			function showSettings() {
				if (mainArea) mainArea.classList.add('settings-on');
				if (gearIcon) {
					icons.forEach(function (x) { if (x.classList.contains('on')) lastIcon = x; });
					icons.forEach(function (x) { x.classList.remove('on'); });
					gearIcon.classList.add('on');
				}
			}
			function hideSettings() {
				if (mainArea) mainArea.classList.remove('settings-on');
				if (gearIcon) {
					gearIcon.classList.remove('on');
					if (lastIcon && lastIcon !== gearIcon) lastIcon.classList.add('on');
				}
			}
			function toggleSettings() {
				if (mainArea && mainArea.classList.contains('settings-on')) { hideSettings(); return; }
				showSettings();
			}
			var setBack = shadow.getElementById('setBack');
			if (setBack) setBack.addEventListener('click', hideSettings);
			shadow.querySelectorAll('.setNavItem').forEach(function (item) {
				item.addEventListener('click', function () {
					shadow.querySelectorAll('.setNavItem').forEach(function (x) { x.classList.remove('on'); });
					item.classList.add('on');
					shadow.querySelectorAll('.setDetailPanel').forEach(function (p) {
						p.classList.toggle('on', p.dataset.set === item.dataset.set);
					});
				});
			});

			var sidebar = shadow.getElementById('sidebar');
			var st = shadow.getElementById('sidebarToggle');
			if (sidebar && st) st.addEventListener('click', function (e) {
				e.stopPropagation();
				if (sidebar.classList.contains('force-open')) {
					sidebar.classList.remove('force-open');
					sidebar.classList.add('collapsed');
					st.innerHTML = '‹';
					return;
				}
				sidebar.classList.toggle('collapsed');
				st.innerHTML = sidebar.classList.contains('collapsed') ? '‹' : '›';
			});

			// 视图标签：点击打开对应栏，✕ 关闭
			var vtabs = shadow.querySelectorAll('.vtab');
			vtabs.forEach(function (t) { t.addEventListener('click', function (e) {
				// 点 ✕ → 关闭该栏（stopPropagation 避免触发 vtab 选中）
				if (e.target.classList.contains('x')) {
					e.stopPropagation();
					var pane = shadow.getElementById(t.dataset.v);
					if (pane) {
						pane.classList.add('hidden');
						t.classList.add('off');
						t.classList.remove('on');
					}
					return;
				}
				vtabs.forEach(function (x) { x.classList.remove('on'); });
				t.classList.add('on');
				// 打开对应栏（若之前被 ✕ 关闭）
				var pane = shadow.getElementById(t.dataset.v);
				if (pane && pane.classList.contains('hidden') && t.dataset.v !== 'paneFile') {
					pane.classList.remove('hidden');
					t.classList.remove('off');
				}
			}); });
			// 点对话标签 → 返回对话（隐藏设置视图）
			vtabs.forEach(function (t) { t.addEventListener('click', hideSettings); });
			var vt = shadow.getElementById('viewToggle');
			if (vt) vt.addEventListener('click', function () {
				var pf = shadow.getElementById('paneFile');
				var pv = shadow.querySelector('.vtab[data-v="paneFile"]');
				pf.classList.toggle('hidden');
				vt.textContent = pf.classList.contains('hidden') ? '＋ 第三栏' : '－ 第三栏';
				if (pf.classList.contains('hidden')) { pv.classList.remove('on'); pv.classList.add('off'); }
				else { pv.classList.add('on'); pv.classList.remove('off'); }
			});

			shadow.querySelectorAll('.switch').forEach(function (s) {
				s.addEventListener('click', function () { s.classList.toggle('on'); });
			});

			var actPanel = shadow.querySelector('.panel');
			var at = shadow.getElementById('activityToggle');
			if (at) at.addEventListener('click', function () {
				actPanel.classList.toggle('open');
				at.classList.toggle('on', actPanel.classList.contains('open'));
			});
			// 活动流面板内 tab 切换（活动流/任务/交接单）
			shadow.querySelectorAll('.panelHead .t').forEach(function (t) {
				t.addEventListener('click', function () {
					shadow.querySelectorAll('.panelHead .t').forEach(function (x) { x.classList.remove('on'); });
					t.classList.add('on');
					shadow.querySelectorAll('.panelSub').forEach(function (p) {
						p.classList.toggle('on', p.dataset.sub === t.dataset.sub);
					});
				});
			});

			// 三态演示：搜索空态
			var searchInput = shadow.querySelector('.sidePanel[data-panel="search"] .ginput input');
			var searchRecent = shadow.querySelector('.sidePanel[data-panel="search"] .kb');
			if (searchInput && searchRecent) {
				searchInput.addEventListener('input', function () {
					var empty = shadow.querySelector('.sidePanel[data-panel="search"] .searchEmpty');
					var q = searchInput.value.trim();
					if (q) {
						searchRecent.style.display = 'none';
						if (!empty) {
							var d = document.createElement('div');
							d.className = 'searchEmpty';
							d.textContent = '未找到匹配结果（演示空态）';
							searchRecent.parentElement.appendChild(d);
						} else { empty.style.display = ''; }
					} else {
						searchRecent.style.display = '';
						if (empty) empty.style.display = 'none';
					}
				});
			}

			// ===== 任务看板：直连 Orchestrator（:3099，独立控制面） =====
			var MA_API = 'http://127.0.0.1:3099';
			function maFetch(path, opts) {
				opts = opts || {};
				opts.cache = 'no-store';
				return fetch(MA_API + path, opts).then(function (r) { return r.json(); });
			}
			function refreshTaskBoard() {
				var board = shadow.querySelector('.taskBoard');
				if (!board) return;
				maFetch('/api/tasks')
					.then(function (j) {
						if (!j || !j.ok) { board.dataset.offline = '1'; return; }
						board.dataset.offline = '';
						renderTaskBoard(board, j.tasks || []);
					})
					.catch(function () { board.dataset.offline = '1'; });
			}
			function renderTaskBoard(board, tasks) {
				var cols = { active: [], done: [] };
				tasks.forEach(function (t) {
					if (t.status === 'done') cols.done.push(t);
					else cols.active.push(t);
				});
				board.querySelectorAll('.tblCol').forEach(function (col) {
					var key = col.dataset.col;
					var body = col.querySelector('.tblBody');
					if (!body) return;
					body.innerHTML = '';
					(cols[key] || []).forEach(function (t) { body.appendChild(buildTaskCard(t)); });
					if ((cols[key] || []).length === 0) {
						var e = document.createElement('div');
						e.className = 'tcard';
						e.style.color = 'var(--label-caption)';
						e.textContent = '—';
						body.appendChild(e);
					}
				});
			}
			var statusLabel = {
				'planning': '生成方案中', 'pending-approval': '待批准', 'running': '执行中',
				'done': '已完成', 'failed': '失败', 'canceled': '已取消'
			};
			function buildTaskCard(t) {
				var card = document.createElement('div');
				card.className = 'tcard' + (t.status === 'failed' ? ' failed' : '');
				var who = t.executor === 'b' ? '质检 B' : '主力 C';
				var html = '<div class="tTitle">' + esc(t.title) + '</div>';
				html += '<div class="tMeta">' + (statusLabel[t.status] || t.status) + ' · ' + who + '</div>';
				(t.events || []).slice(-2).forEach(function (ev) {
					html += '<div class="tEvent">' + esc(trunc(ev.text, 80)) + '</div>';
				});
				if (t.status === 'failed') {
					html += '<div class="tEvent">❌ ' + esc(t.error || '失败') + '</div>';
					html += '<div class="tAction"><button class="tRetry">重试</button></div>';
				}
				if (t.status === 'done' && t.result) {
					html += '<div class="tPlan">' + esc(trunc(t.result, 200)) + '</div>';
				}
				card.innerHTML = html;
				var retry = card.querySelector('.tRetry');
				if (retry) retry.addEventListener('click', function () {
					retry.disabled = true;
					maFetch('/api/tasks/' + t.id + '/retry', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' }).then(function () { refreshTaskBoard(); });
				});
				return card;
			}
			function esc(s) {
				return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
			}
			function trunc(s, n) { return s && s.length > n ? s.slice(0, n) + '…' : (s || ''); }
			// 新建任务（直连 orchestrator）
			var tfSubmit = shadow.querySelector('.taskForm .tfSubmit');
			if (tfSubmit) tfSubmit.addEventListener('click', function () {
				var title = shadow.querySelector('.taskForm .tfTitle');
				var desc = shadow.querySelector('.taskForm .tfDesc');
				var assign = shadow.querySelector('.taskForm .tfAssign');
				if (!title || !title.value.trim()) { title && title.focus(); return; }
				tfSubmit.disabled = true;
				maFetch('/api/tasks', {
					method: 'POST',
					headers: { 'content-type': 'application/json' },
					body: JSON.stringify({
						title: title.value.trim(),
						desc: desc ? desc.value.trim() : '',
						executor: assign ? assign.value : 'a',
						mode: 'direct',
					}),
				})
					.then(function (j) {
						tfSubmit.disabled = false;
						if (j && j.ok) {
							title.value = '';
							if (desc) desc.value = '';
							refreshTaskBoard();
						}
					})
					.catch(function () { tfSubmit.disabled = false; });
			});
			// Agent 状态灯（直连 orchestrator）
			function refreshAgents() {
				maFetch('/api/agents').then(function (j) {
					if (!j || !j.ok) return;
					(j.agents || []).forEach(function (a) {
						var el = shadow.querySelector('.agentDot[data-agent="' + a.id + '"]');
						if (el) el.className = 'agentDot ' + (a.enabled ? 'on' : 'off');
					});
				}).catch(function () {});
			}
			refreshAgents();
			setInterval(refreshAgents, 5000);
			// 看板轮询刷新（3s）
			refreshTaskBoard();
			setInterval(refreshTaskBoard, 3000);

			// 群聊真实投递在 dispatchAgent 定义之后绑定（见下方 groupSend 段）
			// ===== 真实对话：A/B 双栏都走邮递员 dispatch（带记忆，无演示） =====
			function appendMsg(scroll, cls, avatarText, whoText, bubbleText) {
				var m = document.createElement('div');
				m.className = 'msg ' + cls;
				m.innerHTML = '<div class="avatar">' + avatarText + '</div><div class="body"><div class="who">' + whoText + '</div><div class="bubble"></div></div>';
				m.querySelector('.bubble').textContent = bubbleText;
				scroll.appendChild(m);
				scroll.scrollTop = scroll.scrollHeight;
				return m;
			}
			function appendThinking(scroll, avatarText, whoText) {
				var m = document.createElement('div');
				m.className = 'msg msgX';
				m.innerHTML = '<div class="avatar">' + avatarText + '</div><div class="body"><div class="who">' + whoText + '</div><div class="bubble"><span class="think"><span class="tdot"></span><span class="tdot"></span><span class="tdot"></span> 思考中…</span></div></div>';
				scroll.appendChild(m);
				scroll.scrollTop = scroll.scrollHeight;
				return m;
			}
			// ===== 闭环对话：dispatch 投递 → 轮询 poll（轨迹/提问/回复） =====
			function agentMeta(port) {
				if (port === 3081) {
					return { avatar: '检', who: '质检 <span class="role">· B</span>', cls: 'msgB' };
				}
				return { avatar: '主', who: '主力 <span class="role">· C</span>', cls: 'msgA' };
			}
			// 渲染一条轨迹/工具调用（小字灰色）
			function appendTrace(scroll, text) {
				var t = document.createElement('div');
				t.className = 'trace';
				t.textContent = text;
				scroll.appendChild(t);
				scroll.scrollTop = scroll.scrollHeight;
				return t;
			}
			// 渲染提问卡片（像单 agent 界面：气泡+选项+自定义输入+提交）
			function appendQuestionCard(scroll, meta, q, callId, onAnswer) {
				var card = document.createElement('div');
				card.className = 'qcard';
				var opts = (q.options || []).map(function (o, i) {
					return '<label class="qopt"><input type="radio" name="q' + callId + '" value="' + i + '"><span><b>' + o.label + '</b>' + (o.description ? '<small>' + o.description + '</small>' : '') + '</span></label>';
				}).join('');
				var header = q.header ? '<div class="qhead">' + q.header + '</div>' : '';
				card.innerHTML =
					'<div class="avatar">' + meta.avatar + '</div><div class="body"><div class="who">' + meta.who + '</div>' +
					'<div class="bubble"><div class="qcardBody">' + header + '<div class="qtext">' + q.question + '</div>' +
					'<div class="qopts">' + opts + '</div>' +
					'<div class="qcustom"><input type="text" placeholder="或输入自定义答案…"></div>' +
					'<button class="qsubmit">提交</button></div></div></div>';
				var submitBtn = card.querySelector('.qsubmit');
				submitBtn.addEventListener('click', function () {
					var sel = card.querySelector('input[type="radio"]:checked');
					var custom = card.querySelector('.qcustom input').value.trim();
					var answer;
					if (custom) { answer = { id: q.id, selected: [], custom: custom }; }
					else if (sel) {
						var idx = parseInt(sel.value, 10);
						var opt = (q.options || [])[idx];
						answer = { id: q.id, selected: opt && opt.label ? [opt.label] : [], custom: '' };
					} else { answer = { id: q.id, selected: [], custom: '' }; }
					submitBtn.disabled = true;
					submitBtn.textContent = '已提交…';
					onAnswer(answer);
				});
				scroll.appendChild(card);
				scroll.scrollTop = scroll.scrollHeight;
				return card;
			}
			// 轮询 poll：增量渲染轨迹/提问/回复，遇到提问停下等回答
			function startPolling(port, sessionId, scroll, meta, onFinish, onFail) {
				var afterSeq = 0;
				var stop = false;
				var pendingCallId = null;
				var pendingCard = null;
				function tick() {
					if (stop) return;
					fetch('/collab-shell/poll?sessionId=' + encodeURIComponent(sessionId) + '&afterSeq=' + afterSeq + '&port=' + port, { cache: 'no-store' })
						.then(function (r) { return r.json(); })
						.then(function (j) {
							if (!j || !j.ok) { stop = true; onFail(j && j.error ? j.error : 'poll-failed'); return; }
							afterSeq = j.afterSeq || afterSeq;
							var events = j.events || [];
							events.forEach(function (ev) {
								if (stop) return;
								if (ev.type === 'delta') {
									// 流式文本：追加到当前 agent 气泡
									var lastMsg = scroll.querySelector('.msg:last-child .bubble');
									if (lastMsg && lastMsg.dataset.streaming === '1') {
										lastMsg.textContent += ev.text;
									} else {
										var m = document.createElement('div');
										m.className = 'msg ' + meta.cls;
										m.innerHTML = '<div class="avatar">' + meta.avatar + '</div><div class="body"><div class="who">' + meta.who + '</div><div class="bubble" data-streaming="1"></div></div>';
										m.querySelector('.bubble').textContent = ev.text;
										scroll.appendChild(m);
									}
									scroll.scrollTop = scroll.scrollHeight;
								} else if (ev.type === 'reasoning') {
									appendTrace(scroll, '… ' + ev.text);
								} else if (ev.type === 'tool') {
									appendTrace(scroll, '🔧 ' + ev.summary);
								} else if (ev.type === 'question') {
									// 渲染提问卡片；一个提问只渲染一次
									if (pendingCallId === null) {
										pendingCallId = ev.callId;
										pendingCard = appendQuestionCard(scroll, meta, ev.questions && ev.questions[0] ? ev.questions[0] : { id: 'q', question: '请确认', options: [] }, ev.callId, function (answer) {
											fetch('/collab-shell/respond', {
												method: 'POST',
												headers: { 'content-type': 'application/json' },
												body: JSON.stringify({ port: port, sessionId: sessionId, callId: pendingCallId, answers: [answer] }),
											})
												.then(function (r) { return r.json(); })
												.then(function (rj) {
													if (pendingCard) {
														var ok = rj && rj.ok;
														pendingCard.querySelector('.qsubmit').textContent = ok ? '已提交 ✓' : '提交失败';
														if (!ok) pendingCard.querySelector('.qsubmit').disabled = false;
													}
													pendingCallId = null;
													pendingCard = null;
													setTimeout(tick, 1500); // 回答后继续轮询
												})
												.catch(function () {
													if (pendingCard) { pendingCard.querySelector('.qsubmit').textContent = '提交失败，重试'; pendingCard.querySelector('.qsubmit').disabled = false; }
													pendingCallId = null; pendingCard = null;
													setTimeout(tick, 1500);
												});
										});
									}
								} else if (ev.type === 'reply') {
									var m = document.createElement('div');
									m.className = 'msg ' + meta.cls;
									m.innerHTML = '<div class="avatar">' + meta.avatar + '</div><div class="body"><div class="who">' + meta.who + '</div><div class="bubble"></div></div>';
									m.querySelector('.bubble').textContent = ev.text;
									scroll.appendChild(m);
									scroll.scrollTop = scroll.scrollHeight;
								}
							});
							if (j.done) { stop = true; onFinish(); return; }
							if (pendingCallId !== null) return; // 等提问回答，不继续轮询
							setTimeout(tick, 1500);
						})
						.catch(function () {
							if (stop) return;
							setTimeout(tick, 2000); // 网络抖动重试
						});
				}
				tick();
				return function () { stop = true; };
			}
			shadow.querySelectorAll('.composer').forEach(function (comp) {
				var send = comp.querySelector('.cSend');
				var ta = comp.querySelector('textarea');
				if (!send || !ta) return;
				var pane = comp.closest('.edPane');
				var port = pane && pane.id === 'paneB' ? 3081 : 3082;
				var key = port === 3081 ? 'collabShell.bSessionId' : 'collabShell.aSessionId';
				var meta = agentMeta(port);
				var stopPoll = null;
				function sendMsg() {
					var txt = ta.value.trim();
					if (!txt) return;
					var scroll = pane ? pane.querySelector('.edBodyScroll') : null;
					if (!scroll) return;
					if (stopPoll) { stopPoll(); stopPoll = null; }
					appendMsg(scroll, port === 3081 ? 'msgB' : 'msgA', 'A', '你', txt);
					ta.value = '';
					if (send) { send.disabled = true; send.style.opacity = '0.5'; }
					// 投递（返回 sessionId）
					var sid = null;
					try { sid = window.localStorage.getItem(key); } catch (_) {}
					fetch('/collab-shell/dispatch', {
						method: 'POST',
						headers: { 'content-type': 'application/json' },
						body: JSON.stringify({ text: txt, port: port, sessionId: sid }),
					})
						.then(function (r) { return r.json(); })
						.then(function (j) {
							if (send) { send.disabled = false; send.style.opacity = ''; }
							if (j && j.ok && j.sessionId) {
								try { window.localStorage.setItem(key, j.sessionId); } catch (_) {}
								stopPoll = startPolling(port, j.sessionId, scroll, meta,
									function () { if (send) { send.disabled = false; send.style.opacity = ''; } },
									function (err) {
										if (send) { send.disabled = false; send.style.opacity = ''; }
										appendMsg(scroll, meta.cls, meta.avatar, meta.who, '轮询失败：' + err);
									});
							} else {
								var reason = j && j.error ? j.error : '目标实例未启动？';
								appendMsg(scroll, meta.cls, meta.avatar, meta.who, '投递失败：' + reason);
							}
						})
						.catch(function () {
							if (send) { send.disabled = false; send.style.opacity = ''; }
							appendMsg(scroll, meta.cls, meta.avatar, meta.who, '投递失败：网络错误');
						});
				}
				send.addEventListener('click', sendMsg);
				ta.addEventListener('keydown', function (e) {
					if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(); }
				});
			});

			// 群聊：真实广播到 A/B（并发投递，双方真实回复都显示）
			shadow.querySelectorAll('.sidePanel[data-panel="group"] .ginput button').forEach(function (btn) {
				btn.addEventListener('click', function () {
					var inp = btn.previousElementSibling;
					var txt = inp.value.trim();
					if (!txt) return;
					var list = btn.closest('.sidePanel');
					function gmsg(avatarCls, avatarText, whoText, text) {
						var g = document.createElement('div');
						g.className = 'gmsg';
						g.innerHTML = '<div class="gavatar ' + avatarCls + '">' + avatarText + '</div><div class="gbody"><div class="gwho">' + whoText + '</div><div class="gbubble"></div></div>';
						g.querySelector('.gbubble').textContent = text;
						list.insertBefore(g, btn.closest('.ginput'));
						list.scrollTop = list.scrollHeight;
						return g;
					}
					gmsg('gA', 'A', '你', txt);
					inp.value = '';
					var thinkA = gmsg('gA', '主', '主力', '思考中…');
					var thinkB = gmsg('gB', '检', '质检', '思考中…');
					// 群聊：并发投递 A/B，各自轮询取最终回复（简化：不渲染提问卡片，回答取最后文本）
					function groupDispatch(port, key, thinkEl, avatarCls, avatarText, whoText) {
						var sid = null;
						try { sid = window.localStorage.getItem(key); } catch (_) {}
						fetch('/collab-shell/dispatch', {
							method: 'POST',
							headers: { 'content-type': 'application/json' },
							body: JSON.stringify({ text: txt, port: port, sessionId: sid }),
						})
							.then(function (r) { return r.json(); })
							.then(function (j) {
								if (!j || !j.ok || !j.sessionId) {
									thinkEl.remove();
									gmsg(avatarCls, avatarText, whoText, '投递失败：' + (j && j.error ? j.error : '未启动'));
									return;
								}
								try { window.localStorage.setItem(key, j.sessionId); } catch (_) {}
								// 轮询直到 done（最多 120s）
								var afterSeq = 0;
								var tries = 0;
								function tick() {
									tries++;
									if (tries > 40) { thinkEl.remove(); gmsg(avatarCls, avatarText, whoText, '超时无回复'); return; }
									fetch('/collab-shell/poll?sessionId=' + encodeURIComponent(j.sessionId) + '&afterSeq=' + afterSeq + '&port=' + port, { cache: 'no-store' })
										.then(function (r) { return r.json(); })
										.then(function (pj) {
											if (!pj || !pj.ok) { thinkEl.remove(); gmsg(avatarCls, avatarText, whoText, '轮询失败'); return; }
											afterSeq = pj.afterSeq || afterSeq;
											var reply = null;
											(pj.events || []).forEach(function (ev) {
												if (ev.type === 'reply') reply = ev.text;
											});
											if (reply !== null) {
												thinkEl.remove();
												gmsg(avatarCls, avatarText, whoText, reply);
												return;
											}
											if (pj.done) { thinkEl.remove(); gmsg(avatarCls, avatarText, whoText, '（无文本回复）'); return; }
											setTimeout(tick, 2000);
										})
										.catch(function () { setTimeout(tick, 2500); });
								}
								tick();
							})
							.catch(function () { thinkEl.remove(); gmsg(avatarCls, avatarText, whoText, '投递失败：网络错误'); });
					}
					groupDispatch(3082, 'collabShell.aSessionId', thinkA, 'gA', '主', '主力');
					groupDispatch(3081, 'collabShell.bSessionId', thinkB, 'gB', '检', '质检');
				});
			});

			// 分栏拖拽（document 级 mousemove）
			var wsRootEl = shadow.querySelector('.ws-root');
			function makeResizable(handle, target, minW, maxW, isSidebar) {
				handle.addEventListener('mousedown', function (e) {
					e.preventDefault();
					if (wsRootEl) wsRootEl.classList.add('resizing');
					handle.classList.add('dragging');
					var startX = e.clientX;
					var startW = target.getBoundingClientRect().width;
					function move(ev) {
						var w = startW + (ev.clientX - startX);
						w = Math.max(minW, Math.min(maxW, w));
						target.style.width = w + 'px';
						if (!isSidebar) target.style.flex = '0 0 ' + w + 'px';
					}
					function up() {
						if (wsRootEl) wsRootEl.classList.remove('resizing');
						handle.classList.remove('dragging');
						document.removeEventListener('mousemove', move);
						document.removeEventListener('mouseup', up);
					}
					document.addEventListener('mousemove', move);
					document.addEventListener('mouseup', up);
				});
			}
			var sb = shadow.getElementById('sidebar');
			var sbH = shadow.getElementById('sbResize');
			if (sb && sbH) makeResizable(sbH, sb, 170, 420, true);
			shadow.querySelectorAll('.resize-x[data-resize]').forEach(function (h) {
				var t = shadow.getElementById(h.dataset.resize);
				if (t) makeResizable(h, t, 240, 720, false);
			});

			// ===== 真实数据：host 端只读代理（同源 fetch，失败保留演示数据） =====
			var REAL = {
				cluster: '/collab-shell/cluster-status',
				workspace: '/collab-shell/workspace',
				handoff: '/collab-shell/handoff',
				tasks: '/collab-shell/tasks'
			};
			function realFetch(url, timeoutMs) {
				return new Promise(function (resolve) {
					var ctrl = ('AbortController' in window) ? new AbortController() : null;
					var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, timeoutMs || 4000) : null;
					fetch(url, ctrl ? { signal: ctrl.signal, cache: 'no-store' } : { cache: 'no-store' })
						.then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
						.then(function (j) { if (timer) clearTimeout(timer); resolve(j); })
						.catch(function () { if (timer) clearTimeout(timer); resolve(null); });
				});
			}
			// 状态栏 + 侧边栏实例面板 + 活动流 ← /collab-shell/cluster-status
			function renderClusterStatus(data) {
				if (!data || !Array.isArray(data.instances)) return;
				data.instances.forEach(function (inst) {
					var cls = inst.alive ? 'ok' : 'err';
					var label = inst.alive ? (inst.id === 'a' ? '主力' : '质检') : '失联';
					// 状态栏 agentStatus（按端口匹配）
					shadow.querySelectorAll('.statusbar .agentStatus').forEach(function (el) {
						if (el.textContent.indexOf(':' + inst.port) !== -1) {
							var dot = el.querySelector('.sdot');
							if (dot) { dot.className = 'sdot ' + cls; }
							var txt = el.childNodes[el.childNodes.length - 1];
							if (txt && txt.nodeType === 3) txt.textContent = label + ' :' + inst.port;
						}
					});
					// 侧边栏实例面板（data-panel=instanceA/B）
					var panel = shadow.querySelector('.sidePanel[data-panel="instance' + inst.id.toUpperCase() + '"] .kb');
					if (panel) {
						var rows = panel.querySelectorAll('.kbRow');
						if (rows.length >= 3) {
							var st = rows[0].querySelector('.st');
							if (st) { st.className = 'st ' + (inst.alive ? 'done' : 'todo'); st.textContent = inst.alive ? '已挂载' : '失联'; }
							var sessRow = rows[2];
							if (sessRow) sessRow.textContent = 'boot: ' + (inst.boot ? String(inst.boot).slice(0, 12) : '—') + ' · 探活 ' + (inst.alive ? '正常' : '失败');
						}
					}
				});
				// 活动流追加一行探活结果
				var body = shadow.querySelector('.panelBody .panelSub[data-sub="activity"]');
				if (body) {
					var line = document.createElement('span');
					var now = new Date();
					var ts = now.toTimeString().slice(0, 8);
					var allAlive = data.instances.every(function (i) { return i.alive; });
					line.className = allAlive ? 'ok' : 'warn';
					line.innerHTML = '[' + ts + '] 探活 ' + data.instances.map(function (i) { return ':'.concat(i.port, ' ', i.alive ? 'ok' : 'FAIL'); }).join(' · ') + '<br>';
					body.appendChild(line);
					body.scrollTop = body.scrollHeight;
				}
			}
			// 文件树 ← /collab-shell/workspace
			function renderWorkspace(data) {
				var tree = shadow.querySelector('.sidePanel[data-panel="explorer"]');
				if (!tree || !data || !Array.isArray(data.entries)) return;
				var existing = tree.querySelectorAll('.treeItem');
				existing.forEach(function (el) { el.remove(); });
				var empty = data.entries.length === 0;
				if (empty) {
					var d = document.createElement('div');
					d.className = 'searchEmpty';
					d.textContent = '工作区为空';
					tree.appendChild(d);
					return;
				}
				data.entries.forEach(function (e) {
					var item = document.createElement('div');
					item.className = 'treeItem ' + (e.type === 'dir' ? 'dir' : 'file');
					var icon = e.type === 'dir'
						? '<span class="arrow">▾</span><span class="ic"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M1.5 3.5v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H7.2l-1.2-2H2.5a1 1 0 0 0-1 1z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></span>'
						: '<span class="ic"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M9 1.5H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V5z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 1.5V5h3.5" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg></span>';
					item.innerHTML = icon + '<span class="nm"></span>';
					item.querySelector('.nm').textContent = e.name;
					tree.appendChild(item);
				});
			}
			// 指挥台交接单 ← /collab-shell/handoff
			function renderHandoff(data) {
				var card = shadow.querySelector('.sidePanel[data-panel="command"] .kb:last-child');
				if (!card) return;
				if (data && data.present && data.data) {
					var d = data.data;
					var rows = card.querySelectorAll('.kbRow');
					var map = { task: '任务', progress: '进度', next: '下一步' };
					var order = ['task', 'progress', 'next'];
					order.forEach(function (k, idx) {
						var row = rows[idx];
						if (row && d[k] !== undefined) row.innerHTML = '<span><b>' + map[k] + '</b> ' + d[k] + '</span>';
					});
				}
			}
			// 首次刷新 + 每 5s 轮询（探活参数 probeInterval）
			function refreshReal() {
				realFetch(REAL.cluster).then(renderClusterStatus);
				realFetch(REAL.workspace).then(renderWorkspace);
				realFetch(REAL.handoff).then(renderHandoff);
			}
			refreshReal();
			setInterval(refreshReal, 5000);

			// 退出 → 通知父页面
			var exitBtn = shadow.getElementById('collabExit');
			if (exitBtn) exitBtn.addEventListener('click', function () {
				parent.postMessage({ type: 'collab-exit' }, '*');
			});
		}

		/* ---- 全屏工作台（Shadow DOM） ---- */
		function mountOverlay() {
			var overlay = document.createElement("div");
			overlay.dataset.dshCollabOverlay = "";
			overlay.style.cssText = "position:fixed;inset:0;z-index:2147483000";
			var shadow = overlay.attachShadow({ mode: "open" });
			shadow.innerHTML = "<style>" + WS_CSS + "</style><div class='ws-root'>" + WS_BODY + "</div>";
			document.body.appendChild(overlay);
			try { bindUI(shadow); } catch (err) { console.error("[collab-shell] bindUI failed:", err); }
			return overlay;
		}

		function apply(ctx) {
			if (typeof document === "undefined") return;
			if (document.querySelector(ENTRY_SELECTOR) !== null) return;

			var entry = createEntry();
			var root;
			var placed = false;
			var overlay = null;

			function tryPlace() {
				if (root !== undefined && !root.isConnected) { root = undefined; placed = false; }
				if (placed && document.body.contains(entry)) return;
				placed = false;
				root = root || sidebarRoot();
				if (root === undefined) return;
				placed = placeEntry(root, entry);
			}
			var waitObserver = new MutationObserver(function () { tryPlace(); });
			waitObserver.observe(document.body, { childList: true, subtree: true });

			entry.addEventListener("click", function () {
				if (overlay !== null) { overlay.remove(); overlay = null; return; }
				overlay = mountOverlay();
			});
			window.addEventListener("message", function (event) {
				if (event.data && event.data.type === "collab-exit" && overlay !== null) {
					overlay.remove();
					overlay = null;
				}
			});
			tryPlace();

			ctx.effect(function () {
				return function () {
					waitObserver.disconnect();
					entry.remove();
					if (overlay !== null) overlay.remove();
				};
			}, "collab-shell: dispose");
		}

		exports.apply = apply;
		return module.exports;
	}
});
'''

client_js = client_template.replace('__WS_CSS__', esc_css).replace('__WS_BODY__', esc_body)
os.makedirs(os.path.dirname(OUT_JS), exist_ok=True)
io.open(OUT_JS, 'w', encoding='utf-8', newline='').write(client_js)
print('client.js v2 written:', len(client_js), 'bytes')
