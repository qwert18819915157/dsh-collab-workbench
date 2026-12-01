// agent-collab-workbench — DSH client 插件（标准 cordis 前端插件；由 __build_client.cjs 规范化生成，以 client.js 为唯一权威源）
window.__ModuleLoader__.load({id:"collab-shell", factory:(require)=>{
"use strict";
var module={exports:{}};
var exports=module.exports;
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const WS_CSS = `
/* 原型: 对应 DSH token 的近似值；组件全部用 var(--dsw-*) 引用，进宿主由运行时注入真实值。
   间距体系 4/6/8/10/12/16；圆角 6/8/10/12/16/22；无 inline style。 */
.ws-root{
  --dsw-alias-label-primary:#0f1115;
  --dsw-alias-label-secondary:#4a4e53;
  --dsw-alias-label-tertiary:#81858c;
  --dsw-alias-label-caption:#a2a6ab;
  --dsw-alias-label-quaternary:#c6c9cd;
  --dsw-alias-label-primary-inverted:#ffffff;
  --dsw-alias-bg-base:#f9fafb;
  --dsw-alias-bg-layer-1:#ffffff;
  --dsw-alias-bg-layer-2:#f4f5f7;
  --dsw-alias-bg-layer-3:#eef0f3;
  --dsw-alias-bg-module-platform:#e9ecf2;
  --dsw-alias-border-l1:#e7e9ed;
  --dsw-alias-border-l2:#dfe2e8;
  --dsw-alias-border-l3:#cfd3d6;
  --dsw-alias-brand-primary:#4176e6;
  --dsw-alias-state-business-primary:#2b9e57;
  --dsw-alias-state-warn-primary:#e0a719;
  --dsw-alias-state-error-primary:#d84a4a;
  --dsw-alias-interactive-bg-hover:rgba(15,17,21,.05);
  --dsw-alias-interactive-bg-hover-solid:#eef0f3;
  --dsw-specific-sidebar-fill:#f4f5f7;
  --dsw-specific-input-major:#ffffff;
  --dsw-specific-menu:#ffffff;
  --dsw-specific-selector:#f0f1f4;
  --dsw-specific-bubble:#f0f1f4;
  --dsw-alias-button-info-fill:#4176e6;
  --dsw-alias-border-l2-darkmode-thin:var(--dsw-alias-border-l2);
  --dsw-shadow-lv2:0 1px 2px rgba(15,17,21,.06),0 4px 12px rgba(15,17,21,.06);
  --dsw-shadow-lv3:0 4px 16px rgba(15,17,21,.12),0 12px 40px rgba(15,17,21,.10);
  --dsw-font-family:"Inter","PingFang SC","Microsoft YaHei",system-ui,-apple-system,sans-serif;
  --dsw-font-family-code:"SF Mono","JetBrains Mono","Fira Code",Consolas,"Microsoft YaHei",monospace;
  --col-left:300px;
  --col-right:290px;
  /* 官方对话区尺寸（对齐 dsh-client-ui-conversation token） */
  --dsh-chat-content-width:748px;
  --dsh-composer-card-max-width:calc(var(--dsh-chat-content-width) + 32px);
  --dsh-composer-side-clearance:16px;
  --dsh-composer-text-max-height:336px;
  --dsh-composer-stack-gap:6px;
  --dsh-topbar-height:52px;
  --dsh-statusbar-height:28px;
}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;font-family:var(--dsw-font-family);font-size:14px;line-height:1.5;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base);overflow-x:clip}
button{font-family:inherit}
.ma-workbench{height:100vh;display:flex;flex-direction:column;overflow:hidden}

/* 顶栏（恒定高、单行截断） */
.ma-topbar{flex:none;height:var(--dsh-topbar-height);display:flex;align-items:center;gap:12px;padding:0 12px;border-bottom:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.ma-topbar .brand{display:inline-flex;align-items:center;gap:8px;min-width:0;flex:none}
.ma-topbar .brandMark{width:24px;height:24px;flex:none;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-brand-primary)}
.ma-topbar .brandMark img{width:24px;height:24px;border-radius:6px;display:block;object-fit:contain}
.ma-topbar .brandName{font-size:15px;font-weight:600;letter-spacing:.02em;white-space:nowrap}
.ma-topbar .divider{width:1px;height:20px;background:var(--dsw-alias-border-l2);flex:none}
.ma-topbar .taskTitle{min-width:0;flex:1;display:flex;align-items:center;gap:8px}
.ma-topbar .taskTitle input{min-width:0;flex:1;font:inherit;color:var(--dsw-alias-label-primary);background:transparent;border:none;outline:none;padding:4px 8px;border-radius:6px}
.ma-topbar .taskTitle input:hover,.ma-topbar .taskTitle input:focus-visible{background:var(--dsw-alias-interactive-bg-hover)}
.ma-topbar .badge{flex:none;white-space:nowrap;font-size:12px;font-weight:500;line-height:22px;padding:0 10px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary)}
.ma-topbar .badge.active{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);color:var(--dsw-alias-state-business-primary)}
.ma-topbar .ma-previewEntry{flex:none;display:none;align-items:center;gap:5px;height:26px;padding:0 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:11px;cursor:pointer}
.ma-topbar .ma-previewEntry:hover{border-color:var(--dsw-alias-label-dimmed);color:var(--dsw-alias-label-primary)}
.ma-topbar .ma-previewEntry.show{display:inline-flex}
.ma-topbar .ma-agentslot{flex:none;display:flex;align-items:center;gap:14px}
.ma-topbar .ma-agic{display:inline-flex;align-items:center;gap:6px;min-width:0}
.ma-topbar .ma-agic .dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--dsw-alias-state-business-primary)}
.ma-topbar .ma-agic.standby .dot{background:var(--dsw-alias-state-warn-primary)}
.ma-topbar .ma-agic.down .dot{background:var(--dsw-alias-state-error-primary)}
.ma-topbar .ma-agic .name{font-weight:500;font-size:13px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ma-iconbtn{flex:none;width:30px;height:30px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:transparent;border:none;border-radius:8px;display:inline-flex;align-items:center;justify-content:center}
.ma-iconbtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-iconbtn .ma-panelFill{fill:none;stroke:none;transition:fill .12s}
.ma-iconbtn.panel-on .ma-panelFill{fill:var(--dsw-alias-label-secondary)}

/* 主体三栏（grid，左右可收起） */
.ma-body{flex:1 1 0;min-height:0;display:grid;grid-template-columns:var(--col-left) 6px minmax(0,1fr) 6px var(--col-right)}
.ma-body.left-collapsed .ma-left,.ma-body.right-collapsed .ma-right{overflow:hidden}
.ma-body.left-collapsed [data-divider="left"],.ma-body.right-collapsed [data-divider="right"]{opacity:0;pointer-events:none}
.ma-left,.ma-right{min-width:0;overflow:hidden;background:var(--dsw-specific-sidebar-fill);display:flex;flex-direction:column}
.ma-center{min-width:0;position:relative;display:flex;flex-direction:row;background:var(--dsw-alias-bg-base)}
.ma-chatCol{flex:1 1 0;min-width:0;display:flex;flex-direction:column;min-height:0}
.ma-divider{cursor:col-resize;background:var(--dsw-alias-bg-base);position:relative}
.ma-divider::after{content:"";position:absolute;top:0;bottom:0;left:2px;width:2px;background:transparent;transition:background-color .12s}
.ma-divider:hover::after,.ma-divider.dragging::after{background:var(--dsw-alias-border-l3)}

/* 侧栏头（tab / 收起） */
.ma-sideHead{flex:none;display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.ma-sideTitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);flex:none}
.ma-tabs{flex:1;min-width:0;display:flex;align-items:center;gap:2px}
.ma-tabbtn{flex:none;font-size:12px;color:var(--dsw-alias-label-tertiary);cursor:pointer;background:transparent;border:none;border-radius:6px;padding:4px 8px;white-space:nowrap}
.ma-tabbtn:hover{color:var(--dsw-alias-label-primary)}
.ma-tabbtn.active{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.ma-collapse{flex:none;width:24px;height:24px;color:var(--dsw-alias-label-tertiary);cursor:pointer;border:none;background:transparent;border-radius:6px;display:inline-flex;align-items:center;justify-content:center}
.ma-collapse:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.ma-space{flex:1}

/* 侧栏 pane 切换 */
.ma-pane{display:none;flex:1 1 0;min-height:0;overflow-y:auto;padding:12px;flex-direction:column;gap:12px}
.ma-pane.active{display:flex}
.ma-paneTitle{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}
.ma-treeToolbar{flex:none;display:flex;align-items:center;gap:6px;min-width:0;padding:0 2px}
.ma-ttTitle{flex:1;min-width:0;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-ttActions{flex:none;display:inline-flex;align-items:center;gap:2px}
.ma-ttbtn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;transition:background-color .12s,color .12s}
.ma-ttbtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}

/* 资源管理器（文件树） */
.ma-tree{display:flex;flex-direction:column;gap:1px}
.ma-treeRow{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 6px;border-radius:6px;cursor:pointer;color:var(--dsw-alias-label-secondary);font-size:13px;user-select:none}
.ma-treeRow:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-treeRow.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-brand-primary)}
.ma-treeCaret{flex:none;width:14px;height:14px;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);transition:transform .12s}
.ma-treeRow.open>.ma-treeCaret{transform:rotate(90deg)}
.ma-treeIcon{flex:none;width:15px;height:15px;display:inline-flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary)}
.ma-treeIcon.folder{color:var(--dsw-alias-state-warn-primary)}
.ma-treeName{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.ma-treeChildren{display:none;flex-direction:column}
.ma-treeRow.open+.ma-treeChildren{display:flex;flex-direction:column}
.ma-treeRow[data-depth="0"]{padding-left:6px}
.ma-treeRow[data-depth="1"]{padding-left:16px}
.ma-treeRow[data-depth="2"]{padding-left:26px}
.ma-treeRow[data-depth="3"]{padding-left:36px}
.ma-treeRow[data-depth="4"]{padding-left:46px}
.ma-treeRow[data-depth="5"]{padding-left:56px}

/* 频道列表（会话 tab） */
.ma-channellist{display:flex;flex-direction:column;gap:4px}
.ma-chan{display:flex;align-items:center;gap:8px;min-width:0;padding:9px 10px;border:1px solid transparent;border-radius:8px;background:transparent;cursor:pointer;color:var(--dsw-alias-label-secondary);text-align:left;font-size:13px;user-select:none}
.ma-chan:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-chan.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,transparent);color:var(--dsw-alias-label-primary)}
.ma-chanDot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-state-business-primary)}
.ma-chan.standby .ma-chanDot{background:var(--dsw-alias-state-warn-primary)}
.ma-chanName{flex:1;min-width:0;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-chanHint{flex:none;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.ma-chanTag{flex:none;font-size:10px;font-weight:500;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 14%,transparent);border-radius:999px;padding:1px 6px}
/* 频道组内联会话列表（历史会话 + 新对话，频道项可展开/收起，工作区组可展开/收起） */
.ma-chanGroup{display:flex;flex-direction:column;gap:2px}
.ma-chanRow{display:flex;align-items:stretch;gap:2px}
.ma-chanRow .ma-chan{flex:1 1 auto}
.ma-chanCaret{flex:none;width:30px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:8px;background:transparent;cursor:pointer;color:var(--dsw-alias-label-tertiary);transition:transform .15s}
.ma-chanCaret:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-chanGroup.open .ma-chanCaret svg{transform:rotate(180deg)}
.ma-chanSess{padding:2px 4px 6px 6px;display:flex;flex-direction:column;gap:2px}
.ma-chanSess[hidden]{display:none!important}
.ma-sessNew{display:flex;align-items:center;gap:6px;width:100%;padding:6px 8px;border:1px dashed transparent;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:12px;font-weight:500;border-radius:6px;cursor:pointer;text-align:left}
.ma-sessNew:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-brand-primary)}
.ma-sessNew .plus{flex:none;color:var(--dsw-alias-label-tertiary)}
.ma-wsGroup{display:flex;flex-direction:column;gap:1px;margin-top:2px}
.ma-wsHead{display:flex;align-items:center;gap:5px;width:100%;padding:5px 6px;border:none;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;text-align:left;cursor:pointer;border-radius:5px}
.ma-wsHead:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.ma-wsHead .caret{flex:none;color:var(--dsw-alias-label-tertiary);transition:transform .15s}
.ma-wsGroup.open .ma-wsHead .caret{transform:rotate(90deg)}
.ma-wsBody{display:none;flex-direction:column;gap:1px}
.ma-wsGroup.open .ma-wsBody{display:flex}
.ma-sessItem{display:flex;align-items:center;gap:6px;width:100%;padding:5px 8px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;border-radius:6px;cursor:pointer;text-align:left}
.ma-sessItem:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-sessItem.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-label-primary)}
.ma-sessItem .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-sessItem .time{flex:none;font-size:10px;color:var(--dsw-alias-label-tertiary)}
.ma-sessAct{flex:none;width:27px;height:27px;display:inline-flex;align-items:center;justify-content:center;border:none;background:transparent;color:var(--dsw-alias-label-secondary);border-radius:6px;cursor:pointer;opacity:0;transition:opacity .12s,background-color .12s}
.ma-sessItem:hover .ma-sessAct{opacity:1}
.ma-sessAct:hover{background:var(--dsw-alias-interactive-bg-hover-solid);color:var(--dsw-alias-label-primary)}
.ma-sessAct[data-sessact="unarchive"]{opacity:1}
.ma-sessAct[data-sessact="unarchive"]:hover{color:var(--dsw-alias-state-warn-primary)}
.ma-archGroup .ma-sessItem{opacity:.7}
.ma-sessNone{padding:6px;font-size:12px;color:var(--dsw-alias-label-tertiary);text-align:center}
/* 会话右键菜单 */
.ma-sessCtx{position:fixed;z-index:2147483500;min-width:140px;background:var(--dsw-specific-menu,#fff);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;box-shadow:var(--dsw-shadow-lv3);padding:4px;display:flex;flex-direction:column;gap:2px}
.ma-sessCtx button{display:flex;align-items:center;width:100%;padding:7px 10px;border:none;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;border-radius:6px;cursor:pointer;text-align:left}
.ma-sessCtx button:hover{background:var(--dsw-alias-interactive-bg-hover)}
.ma-sessCtx button.danger{color:var(--dsw-alias-state-error-primary)}
.ma-sessCtx button.danger:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}
/* 删除确认框 */
.ma-delOverlay{position:fixed;inset:0;z-index:2147483600;background:rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center}
.ma-delBox{width:300px;background:var(--dsw-specific-menu,#fff);border-radius:14px;padding:18px;box-shadow:var(--dsw-shadow-lv3)}
.ma-delTitle{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:8px}
.ma-delDesc{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);margin-bottom:16px}
.ma-delRow{display:flex;justify-content:flex-end;gap:8px}
.ma-delBtn{padding:7px 14px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;cursor:pointer}
.ma-delBtn.ghost{background:transparent}
.ma-delBtn.danger{background:var(--dsw-alias-state-error-primary);border-color:transparent;color:#fff}

/* 多对话流显隐 */
[hidden]{display:none!important}

/* 任务看板 */
.ma-subtask{display:flex;flex-direction:column;gap:8px}
.ma-st-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.ma-st-card.done{opacity:.72}
.ma-st-top{display:flex;align-items:center;gap:8px;min-width:0}
.ma-st-status{width:14px;height:14px;flex:none}
.ma-st-title{min-width:0;flex:1;font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-st-meta{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.ma-chip{flex:none;font-size:11px;font-weight:500;line-height:18px;padding:0 8px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary)}
.ma-chip.owner{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-brand-primary)}
.ma-chip.building{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);color:var(--dsw-alias-state-warn-primary)}
.ma-chip.reviewing{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);color:var(--dsw-alias-state-business-primary)}
.ma-st-deps{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.ma-depbtn{font:inherit;color:var(--dsw-alias-brand-primary);cursor:pointer;border:none;background:transparent;padding:0;font-size:11px}
.ma-depbtn:hover{text-decoration:underline}
.ma-st-card{cursor:pointer}
.ma-st-card:hover{border-color:var(--dsw-alias-label-dimmed)}

/* 任务详情面板（复用右侧分栏） */
.ma-taskview{display:flex;flex-direction:column;gap:14px;padding:14px 16px;overflow:auto}
.ma-taskview[hidden]{display:none}
.ma-tv-desc{font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.ma-tv-meta{display:flex;flex-direction:column;gap:6px;font-size:12px;color:var(--dsw-alias-label-tertiary)}
.ma-tv-meta .row{display:flex;justify-content:space-between;gap:12px}
.ma-tv-label{font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}
.ma-tv-artifacts{display:flex;flex-direction:column;gap:4px}
.ma-tv-art{display:flex;align-items:center;gap:6px;font-family:var(--dsw-font-family-code);font-size:12px;color:var(--dsw-alias-brand-primary);cursor:pointer;border:none;background:transparent;padding:4px 6px;border-radius:6px;text-align:left}
.ma-tv-art:hover{background:var(--dsw-alias-interactive-bg-hover)}
.ma-tv-discuss{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:10px;padding:10px 12px;font-size:12px;color:var(--dsw-alias-label-tertiary)}
.ma-st-chipbtn{display:inline-flex;align-items:center;font-size:11px;font-weight:500;line-height:18px;padding:0 8px;border-radius:999px;border:none;cursor:pointer;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary)}
.ma-st-chipbtn.building{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent);color:var(--dsw-alias-state-warn-primary)}
.ma-st-chipbtn.reviewing{background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);color:var(--dsw-alias-state-business-primary)}

/* 集群面板（团长指挥区）*/
.ma-etchbar{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.ma-etchTitle{font-size:12px;font-weight:600;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary)}
.ma-space{flex:1 1 auto}
.ma-etchbtn{display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:11px;font-weight:500;line-height:20px;padding:0 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;cursor:pointer;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}
.ma-etchbtn:hover{border-color:var(--dsw-alias-label-dimmed);color:var(--dsw-alias-label-primary)}
.ma-etchbtn.primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:#fff}
.ma-etchbtn.primary:hover{opacity:.92}
.ma-etchbtn.paused{background:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary);color:#fff}
.ma-etlist{flex:1 1 auto;min-height:0;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.ma-etchsec{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);margin-top:4px}
.ma-etcard{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:10px;padding:9px 11px;display:flex;flex-direction:column;gap:6px}
.ma-etcard.done{opacity:.78}
.ma-etcard.failed{border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
.ma-et-top{display:flex;align-items:center;gap:8px;min-width:0}
.ma-et-from{width:20px;height:20px;flex:none;border-radius:6px;display:grid;place-items:center;font-size:11px;font-weight:700;color:#fff}
.ma-et-from.a{background:#3b82f6}.ma-et-from.b{background:#8b5cf6}.ma-et-from.c{background:#14b8a6}
.ma-et-title{min-width:0;flex:1;font-size:12.5px;font-weight:500;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-et-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ma-et-road{font-size:10.5px;color:var(--dsw-alias-label-tertiary);font-family:var(--dsw-font-family-code,monospace)}
.ma-et-approve{display:inline-flex;align-items:center;gap:5px;font:inherit;font-size:11px;font-weight:500;line-height:18px;padding:0 8px;border-radius:999px;border:none;cursor:pointer;background:var(--dsw-alias-brand-primary);color:#fff}
.ma-et-empty{padding:18px 12px;text-align:center;font-size:12.5px;color:var(--dsw-alias-label-tertiary)}
.ma-et-agents{display:flex;align-items:center;gap:6px;margin-top:2px}
.ma-et-agent{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.ma-et-agent .dot{width:8px;height:8px;border-radius:50%}

/* 中央对话流 —— 对齐官方 Md3f7G_*（content-width + gap 16 + 侧边 clearances） */
.ma-chat{position:relative;flex:1 1 0;min-height:0;overflow:hidden;display:block}
.ma-chatInner{position:absolute;inset:0;overflow-y:auto;width:100%;max-width:var(--dsh-chat-content-width);margin:0 auto;padding:16px calc(var(--dsh-composer-side-clearance) + 16px) 24px;display:flex;flex-direction:column;gap:16px}
.ma-chatInner[hidden]{display:none!important}
/* 私聊频道：官方 DSH 对话区嵌入 iframe（?embed=1 只渲染中心对话列） */
.ma-chatFrame{position:absolute;inset:0;overflow:hidden}
.ma-chatFrame[hidden]{display:none!important}
.ma-chatFrame iframe{width:100%;height:100%;display:block;border:0;background:var(--dsw-alias-bg-base)}
/* iframe 加载占位/错误兜底：避免跨源 agent 前端加载慢或失败时整块空白 */
.ma-frameBoot{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-tertiary);font-size:13px;text-align:center;padding:24px}
.ma-frameBoot[hidden]{display:none!important}
.ma-frameBoot .spinner{width:22px;height:22px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);animation:maSpin .8s linear infinite}
.ma-frameBoot.error{color:var(--dsw-alias-state-error-primary)}
.ma-frameBoot.error .spinner{display:none}
@keyframes maSpin{to{transform:rotate(360deg)}}
/* A↔B 受控协作占位（桌面版先给出清晰引导，避免空对话） */
.ma-collabInfo{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;padding:24px}
.ma-collabInfoIcon{width:48px;height:48px;border-radius:14px;display:grid;place-items:center;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 12%,transparent);color:var(--dsw-alias-state-warn-primary)}
.ma-collabInfoTitle{font-size:17px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ma-collabInfoDesc{max-width:420px;font-size:13px;line-height:1.7;color:var(--dsw-alias-label-tertiary)}
/* 空态欢迎区 hero —— 对齐官方 pXSMma_* */
.ma-hero{position:absolute;inset:0;display:flex;justify-content:center;align-items:center;padding:0 24px;overflow-y:auto}
.ma-hero[hidden]{display:none!important}
.ma-heroStack{width:100%;max-width:var(--dsh-composer-card-max-width);display:flex;flex-direction:column;gap:12px}
.ma-heroHead{display:flex;justify-content:center;align-items:center;column-gap:10px;font-size:26px;font-weight:500;line-height:32px;color:var(--dsw-alias-label-primary)}
.ma-heroLogo{color:var(--dsw-alias-label-primary);display:inline-flex;align-items:center;justify-content:center}
.ma-heroBadge{border:1px solid var(--dsw-alias-interactive-bg-hover);background:var(--dsw-alias-state-business-tertiary);color:var(--dsw-alias-label-primary-bluish);font-family:var(--dsw-font-family-code);white-space:nowrap;border-radius:24px;align-self:start;margin-top:2px;margin-left:-3px;padding:1px 7px 0;font-size:12px;font-weight:500;line-height:18px}
.ma-heroSub{text-align:center;font-size:13px;color:var(--dsw-alias-label-tertiary)}
.ma-heroWorkspaceRow{display:flex;align-items:center;gap:8px;min-width:0;padding-left:8px;flex-wrap:wrap}
.ma-heroWorkspace{max-width:min(100%,360px);min-height:28px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:transparent;border:none;border-radius:16px;align-items:center;gap:4px;padding:0 10px;font-size:13px;font-weight:500;line-height:20px;display:inline-flex;white-space:nowrap}
.ma-heroWorkspace:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-heroWorkspace.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-label-primary)}
/* 消息流 turn 卡片 —— 对齐官方 Md3f7G_flowItem + AssistantMarkdown/UserMessageNodeView。
   一个 assistant 轮次 = 一个 .ma-turn；同轮内按顺序放 reasoning + 正文 + tool 卡。 */
.ma-turn{display:flex;flex-direction:column;gap:8px;min-width:0}
.ma-turnBody{font-size:16px;line-height:24px;color:var(--dsw-alias-label-primary)}
.ma-turnBody p{margin:0 0 6px}
.ma-turnBody p:last-child{margin:0}
.ma-turnBody code{font-family:var(--dsw-font-family-code);font-size:.9em;background:var(--dsw-alias-interactive-bg-hover-solid);border-radius:6px;padding:1px 5px}
.ma-turnBody a{color:var(--dsw-alias-brand-primary)}
.ma-turnHead{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}
.ma-turnAgent{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:500;color:var(--dsw-alias-label-secondary)}
.ma-turnAgent .dot{width:7px;height:7px;border-radius:50%;flex:none}
.ma-turnAgent .dot.a{background:var(--dsw-alias-brand-primary)}
.ma-turnAgent .dot.b{background:var(--dsw-alias-state-business-primary)}
.ma-turnAgent .dot.c{background:var(--dsw-alias-state-warn-primary)}
.ma-turnRole{font-size:11px;color:var(--dsw-alias-label-tertiary)}
/* 用户气泡 —— 对齐官方 gdEzaW_userRow/userStack/bubble */
.ma-userRow{flex-direction:column;align-items:flex-end;gap:6px;display:flex}
.ma-userStack{flex-direction:column;align-items:flex-end;gap:8px;min-width:0;max-width:min(525px,82%);display:flex}
.ma-userBubble{background:var(--dsw-specific-bubble);max-width:100%;color:var(--dsw-alias-label-primary);border-radius:22px;padding:10px 16px;font-size:16px;line-height:24px}
.ma-userBubble p{margin:0 0 6px}
.ma-userBubble p:last-child{margin:0}
/* reasoning（可折叠，details/summary）*/
.ma-reasoning{border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);border-radius:10px;overflow:hidden}
.ma-reasoningHead{width:100%;display:flex;align-items:center;gap:8px;padding:8px 12px;cursor:pointer;background:transparent;border:none;color:var(--dsw-alias-label-secondary);font-size:12px;text-align:left;list-style:none}
.ma-reasoningHead::-webkit-details-marker{display:none}
.ma-reasoningHead:hover{background:var(--dsw-alias-interactive-bg-hover)}
.ma-reasoningHead .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-reasoningBody{padding:4px 12px 10px 22px;font-size:14px;line-height:24px;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-tertiary)}
.ma-chevr{transition:transform .15s}
.ma-reasoning[open] .ma-chevr{transform:rotate(180deg)}
/* 工具生命周期卡 —— 对齐官方 GenericCommandCard row：圆点+名称+分隔+摘要 */
.ma-flow-tool{min-width:0}
.ma-toolCard{display:inline-flex;align-items:center;gap:8px;min-width:0;border-radius:6px;font-size:14px;line-height:24px;color:var(--dsw-alias-label-secondary)}
.ma-toolDot{flex:none;width:14px;height:14px;display:inline-grid;place-items:center;color:var(--dsw-alias-label-secondary)}
.ma-toolDot::before{content:"";width:8px;height:8px;border-radius:50%;background:currentColor}
.ma-toolCard[data-state=running] .ma-toolDot{color:var(--dsw-alias-state-warn-primary)}
.ma-toolCard[data-state=ok] .ma-toolDot{color:var(--dsw-alias-state-business-primary)}
.ma-toolCard[data-state=error] .ma-toolDot{color:var(--dsw-alias-state-error-primary)}
.ma-toolTitle{font-weight:400;color:var(--dsw-alias-label-primary)}
.ma-toolSep{background:var(--dsw-alias-label-caption);border-radius:1px;flex:none;width:2px;height:2px;margin:0 8px}
.ma-toolSummary{min-width:0;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap;flex:auto;font-size:14px;line-height:24px;overflow:hidden}
/* 提问 ApprovalPanel 卡 —— 对齐官方 bqrRRG_* */
.ma-flow-question{min-width:0}
.ma-approvalCard{width:100%;max-width:var(--dsh-chat-content-width);border:1px solid var(--dsw-alias-state-warn-secondary);background:var(--dsw-specific-input-major);box-shadow:var(--dsw-shadow-lv2);border-radius:20px;overflow:hidden}
.ma-approvalStrip{background:var(--dsw-alias-state-warn-tertiary);color:var(--dsw-alias-state-warn-primary);align-items:center;gap:8px;padding:10px 16px;font-size:13px;line-height:18px;display:flex}
.ma-approvalDot{background:var(--dsw-alias-state-warn-primary);border-radius:50%;width:8px;height:8px}
.ma-approvalBody{box-sizing:border-box;max-height:var(--dsh-composer-text-max-height);flex-direction:column;gap:6px;padding:12px 16px;display:flex;overflow-y:auto}
.ma-qtext{font-size:14px;font-weight:500;line-height:24px;color:var(--dsw-alias-label-primary);margin:0 0 6px}
.ma-qopts{display:flex;flex-wrap:wrap;gap:8px}
/* 加载占位 */
.ma-flow-load{align-items:flex-start}
.ma-loading{display:flex;align-items:center;gap:10px;color:var(--dsw-alias-label-tertiary);font-size:12px;padding:2px 0}
.ma-loading span{display:inline-flex;align-items:center;gap:6px}
.ma-dots{display:inline-flex;gap:3px}
.ma-dots i{width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-label-tertiary);animation:ma-blink 1s infinite}
.ma-dots i:nth-child(2){animation-delay:.2s}
.ma-dots i:nth-child(3){animation-delay:.4s}
@keyframes ma-blink{0%,100%{opacity:.3}50%{opacity:1}}

/* composer —— 复刻官方 dsh-client-ui-conversation (uV2eYG_*) */
.ma-composerWrap{padding:0 var(--dsh-composer-side-clearance) 8px;display:flex;flex-direction:column;align-items:center}
.ma-composer{box-sizing:border-box;width:100%;max-width:var(--dsh-composer-card-max-width);border:1px solid var(--dsw-alias-border-l2-darkmode-thin);background:var(--dsw-specific-input-major);box-shadow:var(--dsw-shadow-lv2);border-radius:22px;flex-direction:column;gap:12px;padding-top:10px;font-size:16px;line-height:24px;display:flex;position:relative}
.ma-composerScroll{max-height:var(--dsh-composer-text-max-height);overflow-y:auto}
.ma-composerGrow{position:relative}
.ma-composer textarea{resize:none;color:var(--dsw-alias-label-primary);width:100%;caret-color:var(--dsw-alias-state-business-primary);background:transparent;border:none;outline:none;font:inherit;font-size:16px;line-height:24px;min-height:44px;padding:4px 16px 0}
.ma-composer textarea::placeholder{color:var(--dsw-alias-label-caption)}
.ma-composerRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;min-width:0;padding:2px 8px 6px;display:flex;container-type:inline-size}
.ma-composerTools{gap:16px;display:flex;align-items:center;min-width:0}
.ma-composerAdd{background:var(--dsw-specific-selector);width:28px;height:28px;color:var(--dsw-alias-label-primary);cursor:pointer;border:none;border-radius:999px;flex:none;place-items:center;display:grid}
.ma-composerAdd:hover{background:var(--dsw-alias-interactive-bg-hover)}
.ma-composerAdd svg{width:16px;height:16px}
.ma-composerModes{gap:12px;display:flex;align-items:center;min-width:0;flex-wrap:wrap}
.ma-model{display:inline-flex;align-items:center;gap:6px;padding:4px 10px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);font-size:12px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.ma-composerTrailing{align-items:center;min-width:0;display:flex}
.ma-send{background:var(--dsw-alias-button-info-fill);color:#fff;cursor:pointer;border:none;border-radius:999px;flex:none;place-items:center;width:34px;height:34px;transition:background-color .1s;display:grid;transform:translateY(-2px);margin-left:8px}
.ma-send svg{width:16px;height:16px}
.ma-send:hover{filter:brightness(1.05)}
.ma-send[disabled]{opacity:.45;cursor:default}

/* Agent 面板 */
.ma-agents{display:flex;flex-direction:column;gap:10px}
.ma-agentCard{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px}
.ma-agentTop{display:flex;align-items:center;gap:8px;min-width:0}
.ma-agentTop .dot{width:10px;height:10px;border-radius:50%;flex:none;background:var(--dsw-alias-state-business-primary)}
.ma-agentTop.standby .dot{background:var(--dsw-alias-state-warn-primary)}
.ma-agentTop.down .dot{background:var(--dsw-alias-state-error-primary)}
.ma-agentName{flex:1;min-width:0;font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-agentStatus{font-size:12px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;flex:none}
.ma-agentTop .ma-actions{margin-left:auto;display:flex;align-items:center;gap:2px;flex:none;min-width:0}
.ma-agentTop .ma-actions .ma-open{margin-left:0}
/* 电源小图标 + 下拉菜单（启动 / 关闭） */
.ma-pw{position:relative;display:inline-flex;flex:none}
.ma-pwBtn{margin-left:0;flex:none;width:22px;height:22px;color:var(--dsw-alias-label-tertiary);cursor:pointer;border:none;background:transparent;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;transition:color .14s,background .14s}
.ma-pwBtn:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.ma-pwBtn.down{color:var(--dsw-alias-state-error-primary)}
.ma-pwBtn.up{color:var(--dsw-alias-state-business-primary)}
.ma-pwBtn.loading svg{display:none}
.ma-pwBtn.loading::after{content:"";width:12px;height:12px;border:1.5px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-brand-primary);border-radius:50%;animation:ma-spin .8s linear infinite}
@keyframes ma-spin{to{transform:rotate(360deg)}}
.ma-pwMenu{position:absolute;top:calc(100% + 4px);right:0;min-width:96px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l2);border-radius:8px;box-shadow:var(--dsw-shadow-lv1);padding:4px;display:none;flex-direction:column;gap:2px;z-index:30}
.ma-pw.open .ma-pwMenu{display:flex}
.ma-pmItem{font-size:12px;color:var(--dsw-alias-label-secondary);background:transparent;border:none;text-align:left;padding:6px 8px;border-radius:6px;cursor:pointer;white-space:nowrap}
.ma-pmItem:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-pmItem.primary{color:var(--dsw-alias-brand-primary)}
.ma-pmItem.danger{color:var(--dsw-alias-state-error-primary)}
.ma-pmItem.hide{display:none}
.ma-pwBtn[disabled],.ma-pmItem[disabled]{cursor:default;opacity:.5}
.ma-pwBtn[disabled]:hover{background:transparent;color:var(--dsw-alias-label-tertiary)}
.ma-agentState{font-size:12px;color:var(--dsw-alias-label-secondary)}
.ma-agentState .act{color:var(--dsw-alias-label-primary)}
.ma-agentMeta{display:flex;flex-direction:column;gap:4px;font-size:11px;font-family:var(--dsw-font-family-code);color:var(--dsw-alias-label-tertiary)}
.ma-agentMeta .row{display:flex;justify-content:space-between;gap:8px}
.ma-agentArtifacts{display:flex;flex-direction:column;gap:4px}
.ma-artifact{display:flex;align-items:center;gap:6px;font-family:var(--dsw-font-family-code);font-size:11px;color:var(--dsw-alias-label-secondary)}
.ma-agentCard{cursor:pointer}
.ma-open{margin-left:auto;flex:none;width:22px;height:22px;color:var(--dsw-alias-label-tertiary);cursor:pointer;border:none;background:transparent;border-radius:6px;display:inline-flex;align-items:center;justify-content:center}
.ma-open:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}
.ma-agentCard.open .ma-open{transform:rotate(180deg)}
.ma-agentDetail{display:none;flex-direction:column;gap:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.ma-agentCard.open .ma-agentDetail{display:flex}
.ma-agentDetailRow{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.ma-agentDetailRow span:first-child{flex:none;color:var(--dsw-alias-label-caption)}
.ma-agentActions{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
.ma-act-btn{font-size:12px;color:var(--dsw-alias-label-secondary);cursor:pointer;background:transparent;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;padding:5px 10px}
.ma-act-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-act-btn.warn{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,transparent)}
.ma-act-btn.primary{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,transparent)}

/* 文件预览覆盖层：盖在对话区上，多开 tab 切换，常驻（无关闭按钮） */
.ma-preview{position:absolute;inset:0;z-index:55;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column}
.ma-preview[hidden]{display:none!important}
.ma-previewHead{flex:none;display:flex;align-items:center;gap:6px;height:44px;padding:0 10px;border-bottom:1px solid var(--dsw-alias-border-l2)}
.ma-previewTabs{display:flex;align-items:center;gap:2px;min-width:0;overflow-x:auto;flex-wrap:nowrap}
.ma-previewTab{flex:0 1 auto;display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:200px;padding:5px 8px 5px 10px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font-family:var(--dsw-font-family-code);font-size:12px;cursor:pointer;white-space:nowrap}
.ma-previewTab .ma-previewTabLabel{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-previewTab:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-previewTab.active{background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.ma-previewTab .ico{flex:none;color:var(--dsw-alias-label-tertiary)}
.ma-previewTabClose{flex:none;width:20px;height:20px;display:none;align-items:center;justify-content:center;border:none;border-radius:5px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}
.ma-previewTab.active .ma-previewTabClose{display:inline-flex}
.ma-previewTabClose:hover{background:var(--dsw-alias-interactive-bg-hover-solid);color:var(--dsw-alias-label-primary)}
.ma-previewBack{flex:none;display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer}
.ma-previewBack:hover{border-color:var(--dsw-alias-label-dimmed);color:var(--dsw-alias-label-primary)}
.ma-previewBody{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.ma-previewPanes{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.ma-codePane{flex:1 1 0;min-height:0;display:flex;flex-direction:column}
.ma-codePane[hidden]{display:none!important}
.ma-codecontent{flex:1 1 0;min-height:0;overflow:auto;font-family:var(--dsw-font-family-code);font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary);padding:14px 16px;white-space:pre}
.ma-previewEmpty{flex:1;display:flex;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary);font-size:12px;gap:8px}
.ma-previewEmpty[hidden]{display:none}

/* 状态栏 */
.ma-statusbar{flex:none;height:var(--dsh-statusbar-height);display:flex;align-items:center;gap:12px;padding:0 12px;border-top:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);font-size:11px;color:var(--dsw-alias-label-tertiary)}
.ma-statusbar .msg{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ma-statusbar .right{flex:none;font-variant-numeric:tabular-nums}
.ma-statusbar .right.tabular{font-variant-numeric:tabular-nums}

@media (max-width:860px){
  .ma-topbar .brandName,.ma-topbar .taskTitle .badge,.ma-topbar .ma-agic .name{display:none}
}
/* 设置面板（参考 Codex：左分类导航 + 右设置项） */
.ma-settings{position:fixed;inset:0;z-index:60;display:none;flex-direction:column;background:var(--dsw-alias-bg-base)}
.ma-settings.show{display:flex}
.ma-settingsTop{flex:none;height:46px;display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.ma-settingsTop .back{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--dsw-alias-label-secondary);cursor:pointer;border:none;background:transparent;padding:6px 10px;border-radius:8px}
.ma-settingsTop .back:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-settingsTop .title{font-size:14px;font-weight:600;color:var(--dsw-alias-label-primary)}
.ma-settingsBody{flex:1 1 0;min-height:0;display:flex}
.ma-setSide{flex:none;width:240px;overflow-y:auto;background:var(--dsw-specific-sidebar-fill);padding:14px 12px;display:flex;flex-direction:column;gap:8px}
.ma-setSearch input{width:100%;height:32px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:8px;padding:0 10px;font-size:12px;color:var(--dsw-alias-label-primary)}
.ma-setSearch input::placeholder{color:var(--dsw-alias-label-caption)}
.ma-setCat{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);padding:10px 6px 2px}
.ma-setNavItem{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:none;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:13px;text-align:left}
.ma-setNavItem:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-setNavItem.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-label-primary)}
.ma-setNavItem svg{flex:none;color:var(--dsw-alias-label-tertiary)}
.ma-setMain{flex:1 1 0;min-width:0;overflow-y:auto;padding:30px 40px}
.ma-setPane[hidden]{display:none!important}
.ma-setMainTitle{font-size:22px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:22px}
.ma-setGroup{margin-bottom:30px}
.ma-setGroupTitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:4px}
.ma-setItem{display:flex;align-items:center;gap:16px;min-height:40px;padding:12px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.ma-setItem:last-child{border-bottom:none}
.ma-setItemText{flex:1;min-width:0}
.ma-setItemTitle{font-size:14px;color:var(--dsw-alias-label-primary)}
.ma-setItemDesc{font-size:12px;color:var(--dsw-alias-label-tertiary);margin-top:2px}
.ma-select{flex:none;height:34px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);border-radius:8px;padding:0 10px;font-size:13px;color:var(--dsw-alias-label-primary);cursor:pointer}
.ma-switch{position:relative;flex:none;width:40px;height:22px;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer;transition:background-color .15s;border:none}
.ma-switch.on{background:var(--dsw-alias-brand-primary)}
.ma-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:var(--dsw-alias-label-primary-inverted);transition:transform .15s}
.ma-switch.on::after{transform:translateX(18px)}
.ma-modal{position:fixed;inset:0;z-index:999;display:none;align-items:center;justify-content:center;background:color-mix(in srgb,#000 35%,transparent);padding:20px}
.ma-modal.show{display:flex}
.ma-modalBox{width:min(420px,92vw);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:20px;box-shadow:var(--dsw-shadow-lv2,0 10px 30px rgba(0,0,0,.2))}
.ma-modalTitle{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:14px}
.ma-modalInput{width:100%;height:36px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);border-radius:8px;padding:0 12px;font-size:14px;color:var(--dsw-alias-label-primary);box-sizing:border-box}
.ma-modalInput:focus{outline:none;border-color:var(--dsw-alias-brand-primary)}
.ma-modalActions{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
.ma-btn{height:34px;padding:0 16px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:13px;cursor:pointer}
.ma-btn.primary{background:var(--dsw-alias-brand-primary);border-color:transparent;color:var(--dsw-alias-label-primary-inverted)}
.ma-btn.ghost{background:transparent}
.ma-btn:hover{opacity:.92}
.ma-dirpickBox{width:min(460px,92vw)}
.ma-dirpath{font-size:12px;color:var(--dsw-alias-label-tertiary);min-height:20px;margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ma-dirlist{max-height:260px;min-height:120px;overflow-y:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);padding:4px}
.ma-dirrow{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;cursor:pointer;font-size:13px;color:var(--dsw-alias-label-secondary)}
.ma-dirrow:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.ma-dirrow svg{flex:none;color:var(--dsw-alias-state-warn-primary)}
.ma-dirEmpty{font-size:12px;color:var(--dsw-alias-label-tertiary);padding:12px;text-align:center}

@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;
const WS_BODY = `
<div class="ma-workbench">

  <!-- 顶栏 -->
  <header class="ma-topbar" role="banner">
    <div class="brand">
      <span class="brandMark">
        <img src="data:image/png;base64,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" width="24" height="24" alt="Harness">
      </span>
      <span class="brandName">Harness</span>
    </div>
    <div class="divider"></div>
    <button class="ma-iconbtn" data-panel="left" title="切换左栏" aria-label="切换左栏"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><rect class="ma-panelFill" x="3.5" y="4.5" width="5" height="15" rx="1.2"/></svg></button>
    <button class="ma-iconbtn" data-panel="right" title="切换右栏" aria-label="切换右栏"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/><rect class="ma-panelFill" x="15.5" y="4.5" width="5" height="15" rx="1.2"/></svg></button>
    <div class="taskTitle">
      <input aria-label="任务标题" placeholder="多 Agent 协作工作台" value="" spellcheck="false">
      <span class="badge active">协作中</span>
      <button class="ma-previewEntry" data-open-preview type="button" title="回到文件预览"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M3 13h18M3 17h9"/></svg><span>预览</span></button>
    </div>
    <div class="ma-agentslot">
      <span class="ma-agic"><span class="dot"></span><span class="name">A</span></span>
      <span class="ma-agic standby"><span class="dot"></span><span class="name">B</span></span>
      <span class="ma-agic down"><span class="dot"></span><span class="name">C</span></span>
      <button class="ma-iconbtn" data-settings aria-label="设置" title="设置" onclick="window.__maOpenSettings&&window.__maOpenSettings()"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h0a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h0a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v0a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg></button>
      <button class="ma-iconbtn" aria-label="退出" title="退出"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg></button>
    </div>
  </header>

  <!-- 主体 -->
  <div class="ma-body" id="ma-body">

    <!-- 左栏：资源管理器 / 任务看板 (tab + 可收起) -->
    <aside class="ma-left">
      <div class="ma-sideHead">
        <div class="ma-tabs">
          <button class="ma-tabbtn active" data-tab="explorer" type="button">资源管理器</button>
          <button class="ma-tabbtn" data-tab="tasks" type="button">集群面板</button>
          <button class="ma-tabbtn" data-tab="sessions" type="button">会话</button>
        </div>
        <button class="ma-collapse" data-collapse="left" title="收起左栏" aria-label="收起左栏"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17l-5-5 5-5"/><path d="M18 17l-5-5 5-5"/></svg></button>
      </div>

      <!-- 资源管理器 pane -->
      <div class="ma-pane active" data-pane="explorer">
        <div class="ma-treeToolbar" data-treebar>
          <span class="ma-ttTitle" data-tt-title>资源管理器</span>
          <div class="ma-ttActions">
            <button class="ma-ttbtn" data-tt="newfile" type="button" title="新建文件" aria-label="新建文件"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6"/><path d="M12 18v-6M9 15h6"/></svg></button>
            <button class="ma-ttbtn" data-tt="newfolder" type="button" title="新建文件夹" aria-label="新建文件夹"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><path d="M12 11v6M9 14h6"/></svg></button>
            <button class="ma-ttbtn" data-tt="refresh" type="button" title="刷新资源管理器" aria-label="刷新"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v5h-5"/></svg></button>
            <button class="ma-ttbtn" data-tt="collapse" type="button" title="折叠全部文件夹" aria-label="折叠全部"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7l6 6 6-6"/><path d="M13 7l6 6 6-6"/><path d="M3 7h18"/></svg></button>
            <button class="ma-ttbtn" data-tt="choosedir" type="button" title="选择工作文件夹" aria-label="选择工作文件夹"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"/></svg></button>
          </div>
        </div>
        <div class="ma-tree" data-tree>
          <div class="ma-treeRow open" data-folder>
            <span class="ma-treeCaret"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></span>
            <span class="ma-treeIcon folder"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z"/></svg></span>
            <span class="ma-treeName">src</span>
          </div>
          <div class="ma-treeChildren">
            <div class="ma-treeRow" data-file data-path="src/core.ts" data-name="core.ts"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">core.ts</span></div>
            <div class="ma-treeRow" data-file data-path="src/parser.ts" data-name="parser.ts"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">parser.ts</span></div>
            <div class="ma-treeRow" data-file data-path="src/api.ts" data-name="api.ts"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">api.ts</span></div>
          </div>
          <div class="ma-treeRow" data-folder>
            <span class="ma-treeCaret"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></span>
            <span class="ma-treeIcon folder"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z"/></svg></span>
            <span class="ma-treeName">dist</span>
          </div>
          <div class="ma-treeChildren">
            <div class="ma-treeRow" data-file data-path="dist/index.js" data-name="index.js"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">index.js</span></div>
          </div>
          <div class="ma-treeRow" data-file data-path="package.json" data-name="package.json"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z"/></svg></span><span class="ma-treeName">package.json</span></div>
          <div class="ma-treeRow" data-file data-path="README.md" data-name="README.md"><span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">README.md</span></div>
        </div>
      </div>

      <!-- 集群面板（团长指挥区）：派工单状态 / 交付回收 / 全局叫停 / 一键汇总 -->
      <div class="ma-pane" data-pane="tasks">
        <div class="ma-etchbar">
          <span class="ma-etchTitle">集群面板</span>
          <span class="ma-space"></span>
          <button class="ma-etchbtn" data-etch="pause" type="button" title="全局叫停 / 恢复自动派单">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></svg><span data-pause-label>叫停</span>
          </button>
          <button class="ma-etchbtn" data-etch="refresh" type="button" title="刷新集群面板">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v5h-5"/></svg>
          </button>
          <button class="ma-etchbtn primary" data-etch="collect" type="button" title="汇总所有交付物生成一份报告">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20V10M18 20V4M6 20v-4"/></svg><span>一键汇总</span>
          </button>
        </div>
        <div class="ma-etclist" data-etclist>
          <div class="ma-msg"><div class="ma-msgBody"><p>集群面板加载中…</p></div></div>
        </div>
      </div>
      <div class="ma-pane" data-pane="sessions">
        <div class="ma-channellist">
          <div class="ma-chanGroup" data-changroup="a">
            <div class="ma-chanRow">
              <button class="ma-chan active" data-channel="a" type="button"><span class="ma-chanDot"></span><span class="ma-chanName">Agent A</span></button>
              <button class="ma-chanCaret" data-chan-toggle="a" type="button" aria-label="展开或收起 A 的会话列表" title="展开/收起"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
            </div>
            <div class="ma-chanSess" data-chansess="a" hidden></div>
          </div>
          <div class="ma-chanGroup" data-changroup="b">
            <div class="ma-chanRow">
              <button class="ma-chan" data-channel="b" type="button"><span class="ma-chanDot"></span><span class="ma-chanName">Agent B</span></button>
              <button class="ma-chanCaret" data-chan-toggle="b" type="button" aria-label="展开或收起 B 的会话列表" title="展开/收起"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
            </div>
            <div class="ma-chanSess" data-chansess="b" hidden></div>
          </div>
          <div class="ma-chanGroup" data-changroup="c">
            <div class="ma-chanRow">
              <button class="ma-chan" data-channel="c" type="button"><span class="ma-chanDot"></span><span class="ma-chanName">Agent C</span></button>
              <button class="ma-chanCaret" data-chan-toggle="c" type="button" aria-label="展开或收起 C 的会话列表" title="展开/收起"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
            </div>
            <div class="ma-chanSess" data-chansess="c" hidden></div>
          </div>
        </div>
      </div>
    </aside>
    <div class="ma-divider" data-divider="left" role="separator" aria-orientation="vertical" aria-label="调整左栏宽度"></div>

    <!-- 中央：对话（主区最大化） -->
    <main class="ma-center">
      <div class="ma-chatCol">
      <div class="ma-chat">
        <div class="ma-hero" data-hero>
          <div class="ma-heroStack">
            <div class="ma-heroHead">
              <span class="ma-heroLogo"><svg width="34" height="34" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M8 24c0-6 4-10 8-10s8 4 8 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="16" cy="11" r="4.5" stroke="currentColor" stroke-width="2.4" fill="none"/><path d="M6 24h20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></span>
              <span class="ma-heroTitle">多 Agent 协作工作台</span>
              <span class="ma-heroBadge">预览版</span>
            </div>
            <div class="ma-heroSub">选择一个频道，向下方的 Agent 发消息，或在关键处做决策。</div>
            <div class="ma-heroWorkspaceRow">
              <button class="ma-heroWorkspace active" type="button" data-hero-channel="a">Agent A</button>
              <button class="ma-heroWorkspace" type="button" data-hero-channel="b">Agent B</button>
            </div>
          </div>
        </div>

<div class="ma-chatFrame" data-chat-frame="a" hidden>
<div class="ma-frameBoot" data-frame-boot="a"><span class="spinner"></span><span>正在连接 Agent A 官方对话区…</span></div>
<iframe title="Agent A 官方对话区" data-frame="a" src="http://127.0.0.1:3081/?embed=1" allow="clipboard-write"></iframe>
</div>

<div class="ma-chatFrame" data-chat-frame="b" hidden>
<div class="ma-frameBoot" data-frame-boot="b"><span class="spinner"></span><span>正在连接 Agent B 官方对话区…</span></div>
<iframe title="Agent B 官方对话区" data-frame="b" src="http://127.0.0.1:3082/?embed=1" allow="clipboard-write"></iframe>
</div>

<div class="ma-chatFrame" data-chat-frame="c" hidden>
<div class="ma-frameBoot" data-frame-boot="c"><span class="spinner"></span><span>正在连接 Agent C 官方对话区…</span></div>
<iframe title="Agent C 官方对话区" data-frame="c" src="http://127.0.0.1:3083/?embed=1" allow="clipboard-write"></iframe>
</div>

      </div>
      <div class="ma-composerWrap">
        <div class="ma-composer">
          <div class="ma-composerScroll">
            <div class="ma-composerGrow">
              <textarea rows="2" aria-label="给 agent 发消息" placeholder="给 Agent 们发消息，或在关键处做决策…"></textarea>
            </div>
          </div>
          <div class="ma-composerRow">
            <div class="ma-composerTools">
              <button class="ma-composerAdd" type="button" aria-label="添加附件" title="添加附件" onclick="window.__maAddAttach&&window.__maAddAttach()"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M2.5 8h11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
              <div class="ma-composerModes">
                <span class="ma-model">多 Agent</span>
                <span class="ma-model">标准模式</span>
              </div>
            </div>
            <div class="ma-composerTrailing">
              <span class="ma-model ma-modelright">DeepSeek-V4-Flash · High</span>
              <button class="ma-send" type="button" id="ma-sendBtn" aria-label="发送" onclick="window.__maSend&&window.__maSend()"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8.3125 0.980183C8.66767 1.0531 8.97902 1.20418 9.2627 1.43233C9.48724 1.61297 9.73029 1.85793 9.97949 2.10714L14.707 6.83468L13.293 8.24874L9 3.95577V15.0417H7V3.95577L2.70703 8.24874L1.29297 6.83468L6.02051 2.10714C6.26971 1.85793 6.51277 1.61297 6.7373 1.43233C6.97662 1.23986 7.28445 1.04402 7.6875 0.980183C7.8973 0.947006 8.1031 0.95516 8.3125 0.980183Z" fill="currentColor"></path></svg></button>
            </div>
          </div>
        </div>
      </div>
      </div>
      <!-- 文件预览覆盖层：盖在对话区上，多开 tab 可切换；点「返回对话区」收起（对话区本身不动） -->
      <div class="ma-preview" id="ma-preview" data-preview hidden>
        <div class="ma-previewHead">
          <div class="ma-previewTabs" data-previewtabs></div>
          <span class="ma-space"></span>
          <button class="ma-previewBack" data-previewback aria-label="返回对话区" title="返回对话区"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>返回对话区</button>
        </div>
        <div class="ma-previewBody">
          <div class="ma-previewEmpty" data-previewempty>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg>
            <span>从左侧资源管理器选择一个文件查看源码</span>
          </div>
          <div class="ma-previewPanes" data-previewpanes></div>
        </div>
      </div>
    </main>
    <div class="ma-divider" data-divider="right" role="separator" aria-orientation="vertical" aria-label="调整右栏宽度"></div>

    <!-- 右栏：Agent 面板（可收起） -->
    <aside class="ma-right">
      <div class="ma-sideHead">
        <span class="ma-sideTitle">Agent 面板</span>
        <span class="ma-space"></span>
        <button class="ma-collapse" data-collapse="right" title="收起右栏" aria-label="收起右栏"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M13 17l5-5-5-5"/><path d="M6 17l5-5-5-5"/></svg></button>
      </div>
      <div class="ma-pane active">
        <div class="ma-agents">
          <div class="ma-agentCard" data-agent="a">
            <div class="ma-agentTop"><span class="dot"></span><span class="ma-agentName">Agent A</span><span class="ma-agentStatus">空闲</span><span class="ma-actions"><span class="ma-pw"><button class="ma-pwBtn" data-agentpower="1" data-agentstart="3081" title="启动 / 关闭"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg></button><span class="ma-pwMenu"><button class="ma-pmItem" data-agentaction="start">启动</button><button class="ma-pmItem" data-agentaction="stop">关闭</button></span></span><button class="ma-open" data-agentopen="a" title="详情"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></span></div>
            <div class="ma-agentState">检测中…</div>
            <div class="ma-agentMeta"></div>
            <div class="ma-agentArtifacts"></div>
            <div class="ma-agentDetail">
              <div class="ma-agentActions"><button class="ma-act-btn primary" data-agentchannel="a">进入频道</button></div>
            </div>
          </div>
          <div class="ma-agentCard" data-agent="b">
            <div class="ma-agentTop"><span class="dot"></span><span class="ma-agentName">Agent B</span><span class="ma-agentStatus">—</span><span class="ma-actions"><span class="ma-pw"><button class="ma-pwBtn" data-agentpower="1" data-agentstart="3082" title="启动 / 关闭"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg></button><span class="ma-pwMenu"><button class="ma-pmItem" data-agentaction="start">启动</button><button class="ma-pmItem" data-agentaction="stop">关闭</button></span></span><button class="ma-open" data-agentopen="b" title="详情"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></span></div>
            <div class="ma-agentState">检测中…</div>
            <div class="ma-agentMeta"></div>
            <div class="ma-agentArtifacts"></div>
            <div class="ma-agentDetail">
              <div class="ma-agentActions"><button class="ma-act-btn primary" data-agentchannel="b">进入频道</button></div>
            </div>
          </div>
          <div class="ma-agentCard" data-agent="c">
            <div class="ma-agentTop"><span class="dot"></span><span class="ma-agentName">Agent C</span><span class="ma-agentStatus">—</span><span class="ma-actions"><span class="ma-pw"><button class="ma-pwBtn" data-agentpower="1" data-agentstart="3083" title="启动 / 关闭"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg></button><span class="ma-pwMenu"><button class="ma-pmItem" data-agentaction="start">启动</button><button class="ma-pmItem" data-agentaction="stop">关闭</button></span></span><button class="ma-open" data-agentopen="c" title="详情"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button></span></div>
            <div class="ma-agentState">检测中…</div>
            <div class="ma-agentMeta"></div>
            <div class="ma-agentArtifacts"></div>
            <div class="ma-agentDetail">
              <div class="ma-agentActions"><button class="ma-act-btn primary" data-agentchannel="c">进入频道</button></div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  </div>

  <!-- 状态栏 -->
  <footer class="ma-statusbar">
    <span class="msg">就绪 —— 等待任务与 Agent 状态更新</span>
  </footer>

</div>


  <!-- 设置面板（参考 Codex：左分类导航 + 右设置项） -->
  <div class="ma-settings" id="ma-settings" data-settings-panel>
    <div class="ma-settingsTop">
      <button class="back" data-settings-close type="button" onclick="window.__maCloseSettings&&window.__maCloseSettings()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>返回应用</button>
      <span class="title">设置</span>
    </div>
    <div class="ma-settingsBody">
      <aside class="ma-setSide">
        <div class="ma-setSearch"><input placeholder="搜索设置..." aria-label="搜索设置"></div>
        <div class="ma-setCat">通用</div>
        <button class="ma-setNavItem active" data-setcat="general" type="button" onclick="window.__maSetCat&&window.__maSetCat('general')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/></svg>常规</button>
        <button class="ma-setNavItem" data-setcat="appearance" type="button" onclick="window.__maSetCat&&window.__maSetCat('appearance')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/><path d="M5.5 7.5h13"/></svg>外观</button>
        <div class="ma-setCat">协作</div>
        <button class="ma-setNavItem" data-setcat="collab" type="button" onclick="window.__maSetCat&&window.__maSetCat('collab')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 1 1-3-6.2"/><path d="M21 3v6h-6"/></svg>协作</button>
        <div class="ma-setCat">权限与安全</div>
        <button class="ma-setNavItem" data-setcat="permissions" type="button" onclick="window.__maSetCat&&window.__maSetCat('permissions')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>权限</button>
        <div class="ma-setCat">记忆</div>
        <button class="ma-setNavItem" data-setcat="memory" type="button" onclick="window.__maSetCat&&window.__maSetCat('memory')"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>记忆</button>
      </aside>
      <main class="ma-setMain">
        <div class="ma-setPane" data-setpane="general">
          <div class="ma-setMainTitle">常规</div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">默认</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">默认模型</div><div class="ma-setItemDesc">新建会话使用的模型</div></div><select class="ma-select"><option>deepseek-v4-flash</option><option>deepseek-v4-pro</option></select></div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">默认频道</div><div class="ma-setItemDesc">进入工作台默认落在的频道</div></div><select class="ma-select"><option>Agent A</option><option>Agent B</option><option>Agent C</option></select></div>
          </div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">界面</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">语言</div><div class="ma-setItemDesc">界面语言</div></div><select class="ma-select"><option>简体中文</option><option>English</option></select></div>
          </div>
        </div>
        <div class="ma-setPane" data-setpane="appearance" hidden>
          <div class="ma-setMainTitle">外观</div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">主题</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">主题色</div><div class="ma-setItemDesc">选择工作台外观</div></div><select class="ma-select"><option>浅色</option><option>深色</option></select></div>
          </div>
        </div>
        <div class="ma-setPane" data-setpane="collab" hidden>
          <div class="ma-setMainTitle">协作</div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">并行</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">Agent 数量</div><div class="ma-setItemDesc">同时参与协作的智能体</div></div><select class="ma-select"><option>2</option><option>3</option></select></div>
          </div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">控制</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">控制模式</div><div class="ma-setItemDesc">自动执行 / 每步确认 / 全自动跑</div></div><select class="ma-select"><option>standard</option><option>step-confirm</option><option>auto</option></select></div>
          </div>
        </div>
        <div class="ma-setPane" data-setpane="permissions" hidden>
          <div class="ma-setMainTitle">权限与安全</div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">安全目录</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">Safe Root</div><div class="ma-setItemDesc">允许 agent 自动新建/修改文件的安全根目录</div></div><input class="ma-select" value="" placeholder="从 config.js 的 workspaceRoot 读取"></div>
          </div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">审批</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">高风险操作需确认</div><div class="ma-setItemDesc">重启宿主 / 改宿主配置等需你确认</div></div><button class="ma-switch on" data-switch type="button"></button></div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">修改既有文件需审批</div><div class="ma-setItemDesc">改架构文件前提交变更说明</div></div><button class="ma-switch on" data-switch type="button"></button></div>
          </div>
        </div>
        <div class="ma-setPane" data-setpane="memory" hidden>
          <div class="ma-setMainTitle">记忆</div>
          <div class="ma-setGroup">
            <div class="ma-setGroupTitle">会话</div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">每频道独立上下文</div><div class="ma-setItemDesc">不同频道（私聊/群聊/A↔B）各自独立记忆</div></div><button class="ma-switch on" data-switch type="button"></button></div>
            <div class="ma-setItem"><div class="ma-setItemText"><div class="ma-setItemTitle">会话历史保留</div><div class="ma-setItemDesc">长期保留会话记录以便回溯</div></div><button class="ma-switch on" data-switch type="button"></button></div>
          </div>
        </div>
      </main>
    </div>
  </div>

  <div class="ma-modal" id="ma-modal">
    <div class="ma-modalBox">
      <div class="ma-modalTitle" id="ma-modal-title">新建文件</div>
      <input class="ma-modalInput" id="ma-modal-input" type="text" autofocus spellcheck="false">
      <div class="ma-modalActions">
        <button class="ma-btn primary" id="ma-modal-ok" type="button">确定</button>
        <button class="ma-btn ghost" id="ma-modal-cancel" type="button">取消</button>
      </div>
    </div>
  </div>

  <div class="ma-modal" id="ma-dirpick">
    <div class="ma-modalBox ma-dirpickBox">
      <div class="ma-modalTitle">选择工作文件夹</div>
      <div class="ma-dirpath" id="ma-dirpath">工作区根</div>
      <div class="ma-dirlist" id="ma-dirlist"></div>
      <div class="ma-modalActions">
        <button class="ma-btn ghost" id="ma-dir-up" type="button">上一级</button>
        <button class="ma-btn ghost" id="ma-dir-root" type="button">工作区根</button>
        <button class="ma-btn ghost" id="ma-dir-cancel" type="button">取消</button>
        <button class="ma-btn primary" id="ma-dir-use" type="button">使用此文件夹</button>
      </div>
    </div>
  </div>

`;
function bindUI(shadow) {
  var doc = shadow;
  function esc(s){ return String(s||'').replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }
  function q(sel){ return shadow.querySelector(sel); }
  function qa(sel){ return shadow.querySelectorAll(sel); }

  // ---- 真数据填充 ----
  var IGNORE = /.(log|bak|old|cjs)$|^__|^_ws_|^collab-|^_shot|^spawn_|^electron|^.chrometmp|whale-icon.|dsh-harness-src|collab-client.|^trace_|^test-|^test_|^term_|^_wbshot|^harness-|^coop-sync|^tmp_|^electron_|^_test_/;
  // 资源管理器：VSCode 风格树（host 一次性给完整树，client 静态渲染，文件夹点击只切 .open，不动态插入）
  function makeRow(e, depth){
    var row=document.createElement('div'); row.className='ma-treeRow'; row.dataset.depth=String(depth||0);
    row.dataset.name=e.name; row.dataset.path=e.path||e.name;
    if(e.type==='dir'){ row.dataset.folder=''; row.innerHTML='<span class="ma-treeCaret"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18l6-6-6-6"/></svg></span><span class="ma-treeIcon" style="color:var(--dsw-alias-state-warn-primary)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg></span><span class="ma-treeName">'+esc(e.name)+'</span>'; }
    else { row.dataset.file=''; row.innerHTML='<span class="ma-treeCaret"></span><span class="ma-treeIcon"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg></span><span class="ma-treeName">'+esc(e.name)+'</span>'; }
    return row;
  }
  function renderNode(e, depth, container){
    var row = makeRow(e, depth);
    container.appendChild(row);
    if(e.type==='dir' && e.children){
      var ch = document.createElement('div'); ch.className='ma-treeChildren';
      e.children.forEach(function(c){ renderNode(c, depth+1, ch); });
      container.appendChild(ch);
      row.addEventListener('click', function(ev){ ev.stopPropagation(); var opened=row.classList.toggle('open'); if(opened){ openSet[row.dataset.path]=true; } else { delete openSet[row.dataset.path]; } qa('.ma-treeRow[data-folder].active').forEach(function(x){ x.classList.remove('active'); }); row.classList.add('active'); curSel=row.dataset.path; });
    } else if(e.type==='file'){
      row.addEventListener('click', function(ev){ ev.stopPropagation(); openPreview(row.dataset.path, row.dataset.name); });
    }
  }
  // 文件预览覆盖层：多开 tab（VSCode 式），点击 tab 切换，点「返回对话区」收起；对话区本身不动。
  var previewTabs = []; // { path, name, content }
  var previewActive = null;
  // 高亮左侧资源管理器中正在预览的文件行，并展开其父文件夹（VS Code 式，让你知道文件在哪）。
  function highlightTreeFile(path){
    var rows = qa('.ma-treeRow[data-file]');
    var match = null;
    for (var i=0;i<rows.length;i++){ if (rows[i].getAttribute('data-path')===path){ match=rows[i]; break; } }
    qa('.ma-treeRow.active').forEach(function(r){ r.classList.remove('active'); });
    if (match){
      match.classList.add('active');
      // 向上展开所有父文件夹
      var p = match.parentElement;
      while (p && p.classList){
        if (p.classList.contains('ma-treeChildren')){ if (p.previousElementSibling) p.previousElementSibling.classList.add('open'); }
        p = p.parentElement;
      }
    }
  }
  function openPreview(path, name){
    var pv=shadow.getElementById('ma-preview'); if(!pv) return;
    highlightTreeFile(path);
    var key = path || name;
    var existing = null;
    previewTabs.forEach(function(t){ if(t.path===path) existing=t; });
    if(existing){
      previewActive = existing.path;
      renderPreviewTabs();
      pv.hidden = false;
      return;
    }
    var tab = { path: path, name: name || (path||'').split('/').pop() || '文件', content: '' };
    previewTabs.push(tab);
    previewActive = tab.path;
    fetch('/collab-shell/file?path='+encodeURIComponent(path)).then(function(r){return r.json();}).then(function(d){
      tab.content = (d && d.content) || '(无法读取)';
      renderPreviewTabs();
    }).catch(function(){ tab.content = '(读取失败)'; renderPreviewTabs(); });
    renderPreviewTabs();
    pv.hidden = false;
  }
  function renderPreviewTabs(){
    var pv=shadow.getElementById('ma-preview'); if(!pv) return;
    var tabsBox=q('[data-previewtabs]'); var panes=q('[data-previewpanes]'); var empty=q('[data-previewempty]');
    if(!tabsBox || !panes) return;
    tabsBox.innerHTML='';
    panes.innerHTML='';
    if(!previewTabs.length){
      if(empty) empty.hidden=false;
      syncPreviewEntry();
      return;
    }
    if(empty) empty.hidden=true;
    previewTabs.forEach(function(t){
      var bt=document.createElement('button'); bt.type='button'; bt.className='ma-previewTab'+(t.path===previewActive?' active':'');
      bt.innerHTML='<svg class="ico" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M13 2v7h7"/></svg><span class="ma-previewTabLabel">'+escText(t.name)+'</span><span class="ma-previewTabClose" data-preview-close title="关闭这个文件"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></span>';
      bt.addEventListener('click', function(ev){
        if(ev.target.closest('[data-preview-close]')){ ev.stopPropagation(); closePreviewTab(t.path); return; }
        ev.stopPropagation(); previewActive=t.path; renderPreviewTabs();
      });
      tabsBox.appendChild(bt);
    });
    // 内容 pane：每个 tab 一个，激活的显示
    previewTabs.forEach(function(t){
      var pane=document.createElement('div'); pane.className='ma-codePane'; pane.hidden = (t.path!==previewActive);
      var code=document.createElement('div'); code.className='ma-codecontent'; code.textContent = t.content || '(加载中…)';
      pane.appendChild(code); panes.appendChild(pane);
    });
    syncPreviewEntry();
  }
  function closePreviewTab(path){
    previewTabs = previewTabs.filter(function(t){ return t.path!==path; });
    if(previewActive===path){ previewActive = previewTabs.length ? previewTabs[previewTabs.length-1].path : null; }
    if(!previewTabs.length){ closePreview(); }
    renderPreviewTabs();
  }
  // 标题栏「预览」按钮：仅在"有文件且预览被收起"时显示，点击回到预览区。
  function syncPreviewEntry(){
    var btn=shadow.querySelector('[data-open-preview]');
    if(!btn) return;
    var pv=shadow.getElementById('ma-preview');
    var shouldShow = previewTabs.length>0 && pv && pv.hidden;
    btn.classList.toggle('show', !!shouldShow);
  }
  function closePreview(){ var pv=shadow.getElementById('ma-preview'); if(pv) pv.hidden = true; syncPreviewEntry(); }
  window.__maClosePreview = closePreview;
  function cleanTree(list){ return (list||[]).filter(function(e){ return !IGNORE.test(e.name); }).map(function(e){ return e.type==='dir' ? { name:e.name, type:e.type, path:e.path, children:cleanTree(e.children) } : { name:e.name, type:e.type, path:e.path }; }); }
  // 资源管理器：currentRoot 控制根路径，refreshTree 重拉 /tree
  var currentRoot = 'D:/Agent_Workspace'; var curSel = ''; var openSet = {};
  function refreshTree(){
    fetch('/collab-shell/tree' + (currentRoot ? '?path=' + encodeURIComponent(currentRoot) : '')).then(function(r){return r.json();}).then(function(d){
      var ex=q('.ma-left [data-pane="explorer"] .ma-tree'); if(!ex||!d) return;
      ex.innerHTML='';
      (d.tree||[]).forEach(function(e){ renderNode(e,0,ex); });
      qa('[data-folder]').forEach(function(f){ if(openSet[f.dataset.path]) f.classList.add('open'); });
      var t=q('.ma-ttTitle'); if(t) t.textContent = currentRoot ? currentRoot : '工作区根';
    }).catch(function(){});
  }
  refreshTree();
  // 输入弹窗（替代 window.prompt，Electron 下 prompt 不可用）
  var modalCb = null;
  function openModal(title, placeholder, cb){
    var m=shadow.getElementById('ma-modal'); var t=shadow.getElementById('ma-modal-title'); var i=shadow.getElementById('ma-modal-input'); if(!m) return;
    if(t) t.textContent=title; if(i){ i.value=''; i.placeholder=placeholder||''; setTimeout(function(){i.focus();},50); }
    modalCb=cb; m.classList.add('show');
  }
  function closeModal(){ var m=shadow.getElementById('ma-modal'); if(m) m.classList.remove('show'); modalCb=null; }
  (function(){ var ok=shadow.getElementById('ma-modal-ok'); var c=shadow.getElementById('ma-modal-cancel'); var inp=shadow.getElementById('ma-modal-input');
    if(ok) ok.addEventListener('click', function(){ var i=shadow.getElementById('ma-modal-input'); var v=i?i.value:''; var cb=modalCb; closeModal(); if(cb&&v) cb(v); });
    if(c) c.addEventListener('click', closeModal);
    if(inp) inp.addEventListener('keydown', function(ev){ if(ev.key==='Enter'){ var cb=modalCb; var v=inp.value; closeModal(); if(cb&&v) cb(v); } else if(ev.key==='Escape'){ closeModal(); } });
  })();
  // 目录选择器（替代手动输入，近似 VSCode 打开文件夹）
  var dirPath='';
  function openDirPicker(path, dirs){
    var m=shadow.getElementById('ma-dirpick'); if(!m) return; dirPath=path;
    var p=shadow.getElementById('ma-dirpath'); var l=shadow.getElementById('ma-dirlist');
    if(p) p.textContent = path==='此电脑' ? '此电脑' : (path ? path : '工作区根');
    if(l){ l.innerHTML=''; (dirs||[]).forEach(function(dd){ var row=document.createElement('div'); row.className='ma-dirrow'; row.dataset.path=dd.path||dd.name; row.innerHTML='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg><span>'+esc(dd.name)+'</span>'; l.appendChild(row); }); if(!(dirs||[]).length) l.innerHTML='<div class="ma-dirEmpty">（无子文件夹）</div>'; }
    m.classList.add('show');
  }
  function dirFetch(path){ fetch('/collab-shell/tree'+(path?('?path='+encodeURIComponent(path)):'')).then(function(r){return r.json();}).then(function(d){ openDirPicker(path||'',(d.tree||[]).filter(function(e){ return e.type==='dir'; })); }).catch(function(){ openDirPicker(path||'',[]); }); }
  function chooseDir(){ fetch('/collab-shell/drives').then(function(r){return r.json();}).then(function(d){ openDirPicker('此电脑',(d.tree||[]).filter(function(e){ return e.type==='dir'; })); }).catch(function(){}); }
  (function(){ var list=shadow.getElementById('ma-dirlist'); var up=shadow.getElementById('ma-dir-up'); var root=shadow.getElementById('ma-dir-root'); var cancel=shadow.getElementById('ma-dir-cancel'); var use=shadow.getElementById('ma-dir-use'); var m=shadow.getElementById('ma-dirpick');
    if(list) list.addEventListener('click', function(ev){ var row=ev.target.closest('.ma-dirrow'); if(!row) return; var path=row.getAttribute('data-path')||''; dirFetch(path); });
    if(use) use.addEventListener('click', function(){ currentRoot = (dirPath==='此电脑'||dirPath==='工作区根') ? '' : (dirPath||''); refreshTree(); if(m) m.classList.remove('show'); });
    if(up) up.addEventListener('click', function(){ var s=dirPath; if(s==='此电脑'){ return; } if(/^[a-zA-Z]:/.test(s) && s.length<=3){ fetch('/collab-shell/drives').then(function(r){return r.json();}).then(function(d){ openDirPicker('此电脑',(d.tree||[]).filter(function(e){ return e.type==='dir'; })); }).catch(function(){}); return; } var idx=s.lastIndexOf('/'); var path=idx>=0?s.slice(0,idx):''; dirFetch(path); });
    if(root) root.addEventListener('click', function(){ currentRoot=''; refreshTree(); if(m) m.classList.remove('show'); });
    if(cancel) cancel.addEventListener('click', function(){ if(m) m.classList.remove('show'); });
  })();
  // 任务看板 + 对话区：真实 /taskboard，对话区清掉假示例
  var taskMap={};
  function openTaskDetail(id){
    var t=taskMap[id]; if(!t) return;
    var pv=shadow.getElementById('ma-preview'); var tv=shadow.querySelector('[data-taskview]');
    var desc=shadow.querySelector('[data-tvdesc]'); var meta=shadow.querySelector('[data-tvmeta]'); var art=shadow.querySelector('[data-tvartifacts]'); var dec=shadow.querySelector('[data-tvdecision]');
    if(pv) pv.classList.add('open'); if(tv) tv.hidden=false;
    var code=shadow.querySelector('[data-code]'); if(code) code.hidden=true;
    var empty=shadow.querySelector('.ma-previewEmpty'); if(empty) empty.style.display='none';
    if(desc) desc.textContent = t.desc || '(无描述)';
    if(meta) meta.innerHTML = '负责人 <b>'+esc(t.assignee||'-')+'</b> · 状态 <b>'+esc(t.status||'-')+'</b> · 步骤 <b>'+esc(t.step||'-')+'</b>';
    if(art){ art.innerHTML=''; ['draft','review','result'].forEach(function(k){ if(t[k]){ var s=document.createElement('span'); s.className='ma-chip'; s.textContent=k; art.appendChild(s); } }); if(!art.children.length) art.textContent='（暂无产物）'; }
    if(dec){ dec.innerHTML='';
      if(t.decision && t.decision.question){
        var q=document.createElement('div'); q.className='ma-dq'; q.textContent=t.decision.question; dec.appendChild(q);
        (t.decision.options||[]).forEach(function(o){ var b=document.createElement('button'); b.className='ma-btn'; b.type='button'; b.textContent=o.label; b.addEventListener('click', function(ev){ ev.stopPropagation(); resolveDecision(t.id, o.label); }); dec.appendChild(b); });
        if(t.decision.resolved){ var r=document.createElement('div'); r.className='ma-dq resolved'; r.textContent='已决策：'+t.decision.resolved; dec.appendChild(r); }
      } else { dec.textContent='（无待决事项）'; }
    }
  }
  function resolveDecision(id,opt){ fetch('/collab-shell/task-resolve?id='+encodeURIComponent(id)+'&option='+encodeURIComponent(opt)).then(function(){ fetch('/collab-shell/taskboard').then(function(r){return r.json();}).then(function(d){ (d.tasks||[]).forEach(function(t){ taskMap[t.id||t.name]=t; }); openTaskDetail(id); }); }).catch(function(){}); }
  // ---- 集群面板：拉取派工单 + agent 探活 + 任务，汇聚成一屏，团长在此监督/叫停/汇总 ----
  // 派工单状态（含返工闭环新增状态）
  var DISPATCH_LABEL = {
    pending: '待发', dispatched: '已派', delivered: '已交付',
    judged: '已裁决', rework: '返工中', closed: '已闭环', escalated: '待团长裁决',
    failed: '失败',
  };
  // 复核裁决徽标（B/C 写在 verdicts/*.json 里，调度器回填到派工单）
  var VERDICT_LABEL = { pass: '通过', conditional: '有条件通过', fail: '不通过' };
  var AGENT_NAME = { a:'A', b:'B', c:'C' };
  function etChip(text, cls){ return '<span class="ma-chip'+(cls?(' '+cls):'')+'">'+esc(text)+'</span>'; }
  var etAlive = { a:null, b:null, c:null }; // null=检测中, true=在线, false=离线
  function loadOrchestrator(){
    var listBox = q('.ma-left [data-pane="tasks"] [data-etclist]');
    if(!listBox) return;
    // 首次加载显示轻量占位；后续刷新不再重置为"加载中"，避免闪动。
    if(listBox.getAttribute('data-inited')!=='1'){
      listBox.innerHTML='<div class="ma-et-empty">集群面板加载中…</div>';
    }
    Promise.all([
      fetch('/collab-shell/dispatch/list').then(function(r){return r.json();}).catch(function(){return {ok:false,dispatches:[]};}),
      fetch('/collab-shell/cluster-status').then(function(r){return r.json();}).catch(function(){return null;}),
      fetch('/collab-shell/taskboard').then(function(r){return r.json();}).catch(function(){return {ok:false,tasks:[]};})
    ]).then(function(res){
      var dl = (res[0]&&res[0].dispatches)||[];
      var tasks = (res[2]&&res[2].tasks)||[];
      (tasks||[]).forEach(function(t){ taskMap[t.id||t.name]=t; });
      var paused = !!(res[0]&&res[0].paused);
      // 更新 agent 探活缓存（按 port 确定性匹配, 同右栏 refreshAgents）
      var insts = (res[1]&&res[1].instances)||[];
      insts.forEach(function(it){ if(it && it.id) etAlive[it.id]=it.alive===true; });
      // 整屏重建：先清空，再依次渲染 agent 行 / 待审批 / 派工单，避免叠加污染。
      listBox.innerHTML='';
      listBox.setAttribute('data-inited','1');
      listBox.appendChild(etAgentsRow());
      // 同步「叫停」按钮状态
      var pbtn=q('[data-etch="pause"]'); var plab=q('[data-pause-label]');
      if(pbtn) pbtn.classList.toggle('paused', paused); if(pbtn) pbtn.title=paused?'恢复自动派单':'全局叫停';
      if(plab) plab.textContent=paused?'已叫停':'叫停';
      // 待审批（review 未批准）
      var needApprove=dl.filter(function(d){ return d.approval==='review' && d.approved!==true && d.status==='pending'; });
      if(needApprove.length){
        var s1=document.createElement('div'); s1.className='ma-etchsec'; s1.textContent='待你确认'; listBox.appendChild(s1);
        needApprove.forEach(function(d){ listBox.appendChild(etCard(d, etAlive, true)); });
      }
      // 派工单/任务
      var s2=document.createElement('div'); s2.className='ma-etchsec'; s2.textContent='派工单 · '+dl.length; listBox.appendChild(s2);
      if(!dl.length){ var e=document.createElement('div'); e.className='ma-et-empty'; e.textContent='暂无派工单 —— 在 Agent A 给任务，A 拆解后会自动派给 B/C。'; listBox.appendChild(e); }
      dl.slice(0,60).forEach(function(d){ listBox.appendChild(etCard(d, etAlive, false)); });
    });
  }
  function etAgentsRow(){
    var agentsRow=document.createElement('div'); agentsRow.className='ma-et-agents';
    ['a','b','c'].forEach(function(id){
      var el=document.createElement('span'); el.className='ma-et-agent';
      var st=etAlive[id];
      if(st===true){ el.innerHTML='<span class="dot"></span>'+esc('Agent '+AGENT_NAME[id])+' 在线'; }
      else if(st===false){ el.innerHTML='<span class="dot" style="background:var(--dsw-alias-state-error-primary)"></span>'+esc('Agent '+AGENT_NAME[id])+' 离线'; }
      else { el.innerHTML='<span class="dot" style="background:var(--dsw-alias-label-tertiary)"></span>'+esc('Agent '+AGENT_NAME[id])+' 检测中…'; }
      agentsRow.appendChild(el);
    });
    return agentsRow;
  }
  function etCard(d, aliveMap, mustApprove){
    var card=document.createElement('div');
    var st = d.status;
    // 闭环状态映射到既有卡片样式：closed=淡化(完成)，failed/escalated=红边(需关注)
    card.className='ma-etcard'
      + (st==='closed' ? ' done' : '')
      + ((st==='failed' || st==='escalated') ? ' failed' : '');
    card.dataset.dispatch=d.id||'';
    var from=(AGENT_NAME[d.from]||d.from||'?');
    var road=[from,'→',(AGENT_NAME[d.to]||d.to||'?')].join(' ');
    var chips=etChip(DISPATCH_LABEL[st]||st||'?',
      (st==='failed'||st==='escalated') ? 'building' : (st==='dispatched'?'reviewing':''));
    // 返工轮次（第 2 轮起显示）
    if (Number(d.round) > 1) chips += etChip('第 ' + d.round + ' 轮');
    // 复核裁决徽标（B/C 写入后由调度器回填）
    if (d.verdict && VERDICT_LABEL[d.verdict]) {
      chips += etChip(VERDICT_LABEL[d.verdict],
        d.verdict==='pass' ? '' : (d.verdict==='fail' ? 'building' : 'reviewing'));
    }
    if(mustApprove) chips+=etChip('需你确认','building');
    var html='<div class="ma-et-top"><span class="ma-et-from '+esc(from.toLowerCase())+'">'+esc(from)+'</span><span class="ma-et-title">'+esc(d.title||'任务')+'</span></div>'+
      '<div class="ma-et-chips">'+chips+'</div>'+
      '<div class="ma-et-road">'+esc(road)+(d.sessionId?' · '+esc(d.sessionId.slice(0,8)):'')+'</div>';
    card.innerHTML=html;
    if(mustApprove){
      var btn=document.createElement('button'); btn.className='ma-et-approve'; btn.type='button'; btn.textContent='批准并派发';
      btn.addEventListener('click', function(ev){ ev.stopPropagation(); fetch('/collab-shell/dispatch/approve?id='+encodeURIComponent(d.id)+'&yes=1').then(function(){ loadOrchestrator(); }); });
      card.appendChild(btn);
    }
    if(d.deliverPath && (d.status==='delivered')){
      var pa=document.createElement('button'); pa.className='ma-st-chipbtn'; pa.type='button'; pa.textContent='查看交付';
      pa.addEventListener('click', function(ev){ ev.stopPropagation(); openPreview(d.deliverPath, '交付 '+(d.id||'').slice(0,18)); });
      card.appendChild(pa);
    }
    return card;
  }
  function bindEtchActions(){
    var pauseBtn=q('[data-etch="pause"]'); if(pauseBtn) pauseBtn.addEventListener('click', function(){
      var paused=pauseBtn.classList.contains('paused');
      fetch('/collab-shell/dispatch/pause?paused='+(paused?'0':'1')).then(function(){ loadOrchestrator(); });
    });
    var refreshBtn=q('[data-etch="refresh"]'); if(refreshBtn) refreshBtn.addEventListener('click', function(){ loadOrchestrator(); });
    var collectBtn=q('[data-etch="collect"]'); if(collectBtn) collectBtn.addEventListener('click', function(){
      // 一键汇总：把已交付派工单的交付物拼成一份编排报告写入 co-op/state/orchestrator-report.md
      var box=q('.ma-left [data-pane="tasks"] [data-etclist]'); if(box) box.innerHTML='<div class="ma-msg"><div class="ma-msgBody"><p>汇总中…</p></div></div>';
      fetch('/collab-shell/dispatch/list').then(function(r){return r.json();}).then(function(res){
        var delivered=(res&&res.dispatches||[]).filter(function(d){ return d.status==='delivered' && d.deliverPath; });
        var lines=['# 编排汇总报告','','生成时间：'+new Date().toLocaleString(),'','| 派工单 | 目标 | 交付物 |','|---|---|---|'];
        delivered.forEach(function(d){ lines.push('| '+((d.id||'').slice(0,14))+' | '+(d.to||'')+' | '+((d.deliverPath||'').split('/').pop())+' |'); });
        var total=(res&&res.dispatches||[]).length;
        lines.push('','共 '+total+' 张派工单，已交付 '+delivered.length+' 张。');
        try{
          var blob=new Blob([lines.join('\n')], {type:'text/markdown'});
          var url=URL.createObjectURL(blob); var a=document.createElement('a');
          a.href=url; a.download='orchestrator-report.md'; document.body.appendChild(a); a.click(); a.remove();
          URL.revokeObjectURL(url); loadOrchestrator();
        }catch(e){ loadOrchestrator(); }
      }).catch(function(){ loadOrchestrator(); });
    });
  }
  bindEtchActions();
  loadOrchestrator();
    // 集群面板实时刷新：每 5 秒拉一次（仅当「集群面板」pane 可见），让 agent 状态与派工单进度自动更新。
  // 页面/overlay 卸载后 stop，避免定时器泄漏。
  (function(){
    var etTimer=setInterval(function(){
      var listBox=q('.ma-left [data-pane="tasks"] [data-etclist]');
      if(!listBox || !listBox.isConnected){ clearInterval(etTimer); return; }
      var pane=q('.ma-left [data-pane="tasks"]');
      if(pane && pane.classList.contains('active')){ loadOrchestrator(); }
    }, 5000);
  })();
  function refreshAgents(){ fetch('/collab-shell/cluster-status').then(r=>r.json()).then(d=>{
    var insts=(d&&d.instances)||[]; if(!insts.length) return;
    function find(port){ for(var i=0;i<insts.length;i++){ if(insts[i].port===port) return insts[i]; } return null; }
    var agents = [
      { name:'A', alive:(find(3081)||{}).alive===true, port:3081 },
      { name:'B', alive:(find(3082)||{}).alive===true, port:3082 },
      { name:'C', alive:(find(3083)||{}).alive===true, port:3083 }
    ];
    qa('.ma-agentslot .ma-agic').forEach(function(ag,i){ var a=agents[i]; if(!a) return; var dot=ag.querySelector('.dot'); if(dot){ dot.style.background=a.alive?'var(--dsw-alias-state-business-primary)':'var(--dsw-alias-state-error-primary)'; } });
    qa('.ma-agentCard').forEach(function(card,i){ var a=agents[i]; if(!a) return;
      var st=card.querySelector('.ma-agentStatus'); if(st) st.textContent = a.alive?'空闲':'离线';
      var sa=card.querySelector('.ma-agentState'); if(sa) sa.textContent = a.alive?('在线 · :'+a.port):('离线 · :'+a.port);
      var top=card.querySelector('.ma-agentTop'); if(top){ top.classList.toggle('standby',false); top.classList.toggle('down',!a.alive); }
      var pw=card.querySelector('[data-agentpower]'); if(pw){ pw.dataset.agentstart=String(a.port); pw.classList.toggle('up',a.alive); pw.classList.toggle('down',!a.alive); pw.title=a.alive?'关闭':'启动'; }
      var stBtn=card.querySelector('[data-agentaction="start"]'); if(stBtn) stBtn.classList.toggle('hide', a.alive);
      var spBtn=card.querySelector('[data-agentaction="stop"]'); if(spBtn) spBtn.classList.toggle('hide', !a.alive);
    });
  }).catch(function(){}); }
  refreshAgents();

  // ---- 对话区真会话：发送消息 → 轮询 agent 回复/轨迹/提问 ----
  var chatState = {}; // channel -> { sessionId, afterSeq, timer, active }
  var CHANNEL_NAME = { a: 'Agent A', b: 'Agent B', c: 'Agent C' };
  var CHANNEL_PORTS = { a: 3081, b: 3082, c: 3083 };
  // 从 host 读取实际生效的端口配置，覆盖上面的默认值（支持自定义端口部署；失败则沿用默认）。
  (function syncPortsFromHost() {
    fetch('/collab-shell/config', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || !j.ok) return;
      // 设置面板的 Safe Root 显示实际 workspaceRoot（只读展示，避免各处硬编码）
      var safeRoot = shadow.querySelector('input[placeholder*="workspaceRoot"]');
      if (safeRoot && j.workspaceRoot) safeRoot.value = j.workspaceRoot;
      if (!j.channelPorts) return;
      Object.keys(j.channelPorts).forEach(function (k) { CHANNEL_PORTS[k] = Number(j.channelPorts[k]); });
      // 已渲染的对话区 iframe 重新指向正确端口
      Array.prototype.forEach.call(qa('iframe[data-frame]'), function (f) {
        var ch = f.getAttribute('data-frame');
        if (CHANNEL_PORTS[ch]) f.setAttribute('src', 'http://127.0.0.1:' + CHANNEL_PORTS[ch] + '/?embed=1');
      });
    }).catch(function () { /* host 不可达时静默沿用默认端口 */ });
  })();
  function curChannel() {
    var act = Array.prototype.filter.call(qa('.ma-chan'), function(b){ return b !== null && b.classList.contains('active'); })[0];
    return act ? (act.getAttribute('data-channel') || 'a') : 'a';
  }
  function chanAgent(channel) {
    if (channel === 'a') return 'a';
    if (channel === 'b') return 'b';
    if (channel === 'c') return 'c';
    return null; // ab 先驱动 a
  }
  function escText(s) { return String(s == null ? '' : s).replace(/[&<>]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]); }); }
  // 安全的行内 markdown 子集：`code`、**加粗**、换行 <br>、链接。其余转义。
  function mdInline(s) {
    var t = escText(s);
    t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
    t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\n/g, '<br>');
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return t;
  }
  // 用户消息：右对齐气泡（无 who/role 头部），对齐官方 gdEzaW_userRow/bubble；正文走 markdown 轻管线
  function userHtml(text) {
    return '<div class="ma-turn flow-user"><div class="ma-userRow"><div class="ma-userStack"><div class="ma-userBubble">' + mdInline(text) + '</div></div></div></div>';
  }
  // Agent turn 卡：头部(dot+who+role) + 可折叠 reasoning 区块 + 正文(turnBody)，对齐官方 turn-flow 结构。
  function agentHtml(who, role, bodyHtml, reasoning) {
    var dot = (role==='Agent B'?'b':(role==='Agent C'?'c':'a'));
    var roleTag = role ? '<span class="ma-turnRole">' + escText(role) + '</span>' : '';
    var reason = reasoning ? '<details class="ma-reasoning" open><summary class="ma-reasoningHead"><span class="t">思考过程</span><svg class="ma-chevr" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><div class="ma-reasoningBody">' + escText(reasoning) + '</div></details>' : '';
    var body = bodyHtml ? '<div class="ma-turnBody">' + bodyHtml + '</div>' : '';
    return '<div class="ma-turn flow-agent"><div class="ma-turnHead"><span class="ma-turnAgent"><span class="dot ' + dot + '"></span>' + escText(who) + '</span>' + roleTag + '</div>' + reason + body + '</div>';
  }
  // 工具生命周期卡：对齐官方 GenericCommandCard —— 运行中蓝色圆点(StateDot)+名称，可展开正文。
  // 这里 tool 事件没有稳定的 callId 生命周期，用"名称+摘要"呈现；进行中态由调用方加 .running。
  function toolCardHtml(who, name, summary) {
    var dot = '<span class="ma-toolDot" aria-hidden="true"></span>';
    var title = '<span class="ma-toolTitle">' + escText(name) + '</span>';
    var sep = '<span class="ma-toolSep" aria-hidden="true"></span>';
    var sum = '<span class="ma-toolSummary">' + escText(summary) + '</span>';
    return '<div class="ma-turn flow-tool"><div class="ma-toolCard" data-state="ok">' + dot + title + sep + sum + '</div></div>';
  }
  // 追加 reasoning 增量：定位最后一条 agent turn，无 reasoning 块则补一个（details 用 open 属性）
  function appendReasoning(channel, text) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (!box) return;
    var m = lastAgentMsg(box); if (!m) return;
    var rb = m.querySelector('.ma-reasoning');
    if (!rb) {
      rb = document.createElement('details');
      rb.className = 'ma-reasoning';
      rb.open = true;
      rb.innerHTML = '<summary class="ma-reasoningHead"><span class="t">思考过程</span><svg class="ma-chevr" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><div class="ma-reasoningBody"></div>';
      var head = m.querySelector('.ma-turnHead');
      (head || m).insertAdjacentElement('afterend', rb);
    }
    var body = rb.querySelector('.ma-reasoningBody'); if (body) body.textContent = (body.textContent||'') + text;
    box.scrollTop = box.scrollHeight;
  }
  // 定位频道内最后一条 agent turn 元素（用于流式 delta 覆盖）
  function lastAgentMsg(box) {
    var msgs = box.querySelectorAll('.ma-turn.flow-agent');
    for (var i = msgs.length - 1; i >= 0; i--) { return msgs[i]; }
    return null;
  }
  // reply 落定：每条 agent 回复 = 一条独立完整 turn（delta 已跳过，不存在流式 turn，不覆写旧消息）
  function renderReplyIntoLast(channel, who, text, reasoning) {
    appendChat(channel, agentHtml(who, '回复', '<p>' + mdInline(text) + '</p>', reasoning));
  }
  function setDeltaBody(channel, text) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (!box) return;
    var m = lastAgentMsg(box); if (!m) return;
    var body = m.querySelector('.ma-turnBody'); if (body) body.innerHTML = '<p>' + mdInline(text) + '</p>';
    box.scrollTop = box.scrollHeight;
  }
  function appendChat(channel, html) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]');
    if (!box) return;
    var empty = box.querySelector('.ma-turn:only-child .ma-turnBody p');
    if (empty && /暂无消息/.test(empty.textContent)) box.innerHTML = '';
    box.insertAdjacentHTML('beforeend', html);
    box.scrollTop = box.scrollHeight;
  }
  function clearChatLoading(channel) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]');
    if (!box) return;
    var l = box.querySelector('.ma-msgLoad');
    if (l) l.remove();
  }
  function chatPoll(channel, sessionId, afterSeq) {
    var port = 0;
    return fetch('/collab-shell/chat-poll?channel=' + encodeURIComponent(channel) + '&sessionId=' + encodeURIComponent(sessionId) + '&afterSeq=' + afterSeq).then(function(r){ return r.json(); })
      .then(function(d){
        if (!d || !d.ok) return null;
        var st = chatState[channel]; if (st) st.afterSeq = d.afterSeq;
        // 渲染：把同轮 agent 的 reasoning 增量聚合成一条消息，reply 落完整正文（避免重复）
        // agentBuf 存进 chatState 跨 poll 保留：A 分多批输出(先 reasoning 后 reply)时不丢思考链
        var agentBuf = (chatState[channel] && chatState[channel].agentBuf) || '';
        var who = CHANNEL_NAME[channel] || channel;
        // 渲染层去重：user/reply 若与上一条文本完全相同则跳过，避免网络抖动/重放导致重复
        var seenUser = chatState[channel] && chatState[channel].lastUser || '';
        var seenReply = chatState[channel] && chatState[channel].lastReply || '';
        (d.events || []).forEach(function(ev){
          if (ev.type === 'user') { clearChatLoading(channel); if (escText(ev.text) !== seenUser) { appendChat(channel, userHtml(ev.text)); } seenUser = escText(ev.text); if (chatState[channel]) chatState[channel].lastUser = seenUser; agentBuf=''; if (chatState[channel]) chatState[channel].agentBuf=''; }
          else if (ev.type === 'reasoning') { clearChatLoading(channel); agentBuf += ev.text; if (chatState[channel]) chatState[channel].agentBuf = agentBuf; }
          else if (ev.type === 'delta') { /* 流式草稿跳过：每条回复以 reply 完整正文为准，避免 delta 残片污染/错位 */ }
          else if (ev.type === 'tool') { appendChat(channel, toolCardHtml(who, ev.name, ev.summary)); }
          else if (ev.type === 'question') { renderQuestion(channel, ev.callId, ev.questions); clearChatLoading(channel); }
          else if (ev.type === 'reply') { clearChatLoading(channel); if (escText(ev.text) !== seenReply) { renderReplyIntoLast(channel, who, ev.text, agentBuf); } seenReply = escText(ev.text); if (chatState[channel]) chatState[channel].lastReply = seenReply; agentBuf=''; if (chatState[channel]) chatState[channel].agentBuf=''; }
        });
        return d;
      }).catch(function(){ return null; });
  }
  function chatPollLoop(channel) {
    var st = chatState[channel];
    if (!st || !st.sessionId || st.timer) return;
    ensureChatLoading(channel);
    // 超时兜底：90s 内没 done 就停，避免无限"处理中"
    var started = Date.now();
    var work = function(){
      chatPoll(channel, st.sessionId, st.afterSeq || 0).then(function(d){
        st = chatState[channel];
        if (d && d.done) { clearChatLoading(channel); st.timer = null; setSendDisabled(channel,false); return; }
        if (st && st.timer && !document.hidden && (Date.now() - started) < 90000) { st.timer = setTimeout(work, 1200); }
        else if (st) { st.timer = null; setSendDisabled(channel,false); setTimeout(function(){ var b=q('.ma-chatInner[data-chat="'+channel+'"]'); if (b && b.querySelector('.ma-msgLoad')){ var l=b.querySelector('.ma-msgLoad'); l.innerHTML='<div class="ma-turnBody"><p>长时间未响应，可能已在后台完成。发一条消息继续。</p></div>'; } }, 0); }
      });
    };
    st.timer = setTimeout(work, 300);
  }
  function ensureChatLoading(channel) { var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (box && !box.querySelector('.ma-msgLoad')) { box.insertAdjacentHTML('beforeend', '<div class="ma-turn flow-load ma-msgLoad"><div class="ma-turnBody ma-loading"><span class="ma-dots"><i></i><i></i><i></i></span> Agent 处理中…</div></div>'); box.scrollTop=box.scrollHeight; } }
  function renderQuestion(channel, callId, questions) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (!box) return;
    // 对齐官方 ApprovalPanel 卡：strip(警示点+标题) + body(问题/选项)
    var html = '<div class="ma-turn flow-question"><div class="ma-approvalCard">';
    html += '<div class="ma-approvalStrip"><span class="ma-approvalDot"></span><span>' + escText(CHANNEL_NAME[channel]||channel) + ' · 提问</span></div>';
    html += '<div class="ma-approvalBody">';
    (questions || []).forEach(function(q){
      html += '<p class="ma-qtext">' + escText((q && q.question) || '') + '</p><div class="ma-qopts">';
      ((q && q.options) || []).forEach(function(o, i){
        html += '<button class="ma-act-btn primary" data-qanswer="' + escText(o.label || o) + '" data-callid="' + escText(callId) + '" data-channel="' + channel + '">' + escText(o.label || o) + '</button>';
      });
      html += '</div>';
    });
    html += '</div></div></div>';
    box.insertAdjacentHTML('beforeend', html);
    box.scrollTop = box.scrollHeight;
  }
  function setSendDisabled(channel, disabled) {
    var ch = qa('.ma-chatInner[data-chat="' + channel + '"]'); // 占位，实际用全局发送按钮
    var btn = shadow.getElementById('ma-sendBtn'); if (btn) btn.disabled = !!disabled;
  }
  function sendChat() {
    var ta = q('textarea[aria-label="给 agent 发消息"]'); if (!ta) return;
    var text = ta.value.trim(); if (!text) return;
    var channel = curChannel();
    // 私聊频道由官方 iframe 接管对话（自带官方 composer），不再走 workbench 自绘 dispatch
    if (isPrivateChannel(channel)) { if (ta) ta.value = ''; return; }
    var agent = chanAgent(channel);
    if (!agent) { appendChat(channel, agentHtml('系统', '提示', '<p>该频道暂未启用会话，请从左侧选择一个频道。</p>')); return; }
    var btn = shadow.getElementById('ma-sendBtn'); if (btn) btn.disabled = true;
    ta.value = '';
    chatActive[channel] = true; showChatFor(channel);
    appendChat(channel, userHtml(text));
    var st = chatState[channel] || (chatState[channel] = { sessionId: null, afterSeq: 0, timer: null });
    fetch('/collab-shell/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ channel: channel, text: text, sessionId: st.sessionId || null }) })
      .then(function(r){ return r.json(); }).then(function(d){
        if (!d || !d.ok) { appendChat(channel, agentHtml('系统', '错误', '<p>' + escText((d && d.error) || '发送失败') + '</p>')); clearChatLoading(channel); setSendDisabled(channel,false); return; }
        st.sessionId = d.sessionId; st.afterSeq = d.afterSeq || 0;
        chatPollLoop(channel);
      }).catch(function(){ appendChat(channel, agentHtml('系统', '错误', '<p>网络错误</p>')); clearChatLoading(channel); setSendDisabled(channel,false); });
  }
  // 频道切换：只切换高亮 + hero/chat 显隐，不自动倒历史（用户要"一进去是欢迎区"，发消息才进对话）
  var chatActive = {}; // channel -> true 表示已发过消息/有内容，显示 chat；否则显示 hero
  // 私聊频道走官方 DSH 对话区 iframe（?embed=1），自带官方 composer；指挥台走 workbench 自绘编排 + composer。
  function isPrivateChannel(channel) { return channel === 'a' || channel === 'b' || channel === 'c'; }
  function showChatFor(channel) {
    var hero = q('.ma-hero'); if (hero) hero.hidden = true;
    var cw = q('.ma-composerWrap');
    if (isPrivateChannel(channel)) {
      // 私聊：显示官方 iframe，隐藏 workbench 假对话/hero/composer
      qa('[data-chat]').forEach(function(c){ c.hidden = true; });
      qa('[data-chat-frame]').forEach(function(f){ f.hidden = (f.getAttribute('data-chat-frame') !== channel); });
      // 显示该频道的加载占位，直到 iframe onload（跨源 agent 前端加载时避免空白）
      startFrameBoot(channel);
      if (cw) cw.hidden = true;
    } else {
      // 指挥台：显示编排内容 + composer，隐藏官方 iframe
      qa('[data-chat]').forEach(function(c){ c.hidden = (c.getAttribute('data-chat') !== channel); });
      qa('[data-chat-frame]').forEach(function(f){ f.hidden = true; });
      if (cw) cw.hidden = false;
    }
    // 历史不自动渲染：显示 chat 时清空该频道残留的旧消息 DOM，只保留当前轮（sendChat 会重新 append）
    var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (box && !box.getAttribute('data-keep')) { box.innerHTML=''; }
    // 切回对话区时收起文件预览覆盖层（对话区本身不动）
    var pv = shadow.getElementById('ma-preview'); if (pv) { pv.hidden = true; }
  }
  function showHero(channel) {
    var hero = q('.ma-hero'); if (hero) hero.hidden = false;
    qa('[data-chat]').forEach(function(c){ c.hidden = true; });
    qa('[data-chat-frame]').forEach(function(f){ f.hidden = true; });
    var cw = q('.ma-composerWrap'); if (cw) cw.hidden = false;
    qa('[data-hero-channel]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-hero-channel') === channel); });
  }
  // 激活频道按钮：清掉所有频道的高亮，只让当前频道亮（谁在对话区显示，谁高亮）。
  function activateChan(channel) {
    qa('[data-channel]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-channel') === channel); });
  }
  function switchChannel(channel) {
    activateChan(channel);
    try { localStorage.setItem('dsh.collab.lastChan', channel); } catch (_) {}
    if (isPrivateChannel(channel)) {
      // 私聊：仅切换显示官方 iframe，绝不重置其 src（官方前端自己按端口隔离记住工作区/模型/会话）。
      // 重置 src 会强制官方重载，导致未发送草稿与临时选择丢失，所以这里不碰 iframe。
      syncChanHighlight(channel);
      showChatFor(channel);
    } else {
      // 指挥台：先记住该频道上下文，再走 hero/chat 编排（不渲染旧历史堆叠）
      loadChannelHistory(channel);
      if (chatActive[channel]) { showChatFor(channel); } else { showHero(channel); }
    }
  }
  // ---- 频道组内联会话列表：历史会话（工作区可展开/收起）+ 新对话 ----
  // 各 agent 的"当前会话 id"按 channel 持久化到 localStorage（键带 dsh.collab.* 前缀，
  // 且 A/B/C 三个 iframe 端口不同源，故各自隔离），切走再切回可恢复该会话的草稿/工作区/模型。
  var sessCur = {}; // channel -> current sessionId (what the iframe is on)
  function loadSessCur() {
    try {
      var raw = localStorage.getItem('dsh.collab.sessCur');
      if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') sessCur = o; }
    } catch (_) {}
  }
  function saveSessCur() {
    try { localStorage.setItem('dsh.collab.sessCur', JSON.stringify(sessCur)); } catch (_) {}
  }
  loadSessCur();
  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts); var now = new Date();
    var sameDay = d.toDateString() === now.toDateString();
    return sameDay ? ('今天 ' + d.getHours() + ':' + String(d.getMinutes()).padStart(2,'0')) : (d.getMonth()+1 + '月' + d.getDate() + '日');
  }
  // 同步会话高亮：切频道时清掉所有频道里残留的 .active，只给"当前频道的当前会话"打高亮。
  // 这样 A/B/C 之间高亮不串；不重建列表、不发请求，不影响"切回保留草稿"（不碰 iframe）。
  function syncChanHighlight(channel) {
    qa('.ma-chanSess [data-sid]').forEach(function(it){ it.classList.remove('active'); });
    if (!channel) return;
    var box = q('.ma-chanSess[data-chansess="' + channel + '"]');
    if (!box) return;
    var cur = sessCur[channel];
    if (!cur) return;
    var sel = box.querySelectorAll('[data-sid]');
    for (var j=0;j<sel.length;j++){ if (sel[j].getAttribute('data-sid')===cur){ sel[j].classList.add('active'); break; } }
  }
  // 切到某频道时：若该频道会话区未加载过，则拉取数据（保持默认折叠）
  function ensureChanSessions(channel) {
    var box = q('.ma-chanSess[data-chansess="' + channel + '"]');
    if (!box) return;
    if (box.getAttribute('data-loaded')) return;
    refreshChanSessions(channel);
  }
  function refreshChanSessions(channel) {
    var box = q('.ma-chanSess[data-chansess="' + channel + '"]');
    if (!box) return;
    // 记住当前展开的工作区组，重建后恢复，避免归档/取消归档时整组收起（不跳回）
    var openGroups = [];
    var oldHeads = box.querySelectorAll('[data-wshead]');
    for (var oi = 0; oi < oldHeads.length; oi++) {
      var og = oldHeads[oi].closest('.ma-wsGroup');
      if (og && og.classList.contains('open')) openGroups.push(oldHeads[oi].getAttribute('data-wshead') || '');
    }
    box.innerHTML = '';
    fetch('/collab-shell/session-list?channel=' + encodeURIComponent(channel)).then(function(r){ return r.json(); }).then(function(d){
      var sessions = (d && d.sessions) || [];
      var newBtn = document.createElement('button');
      newBtn.className = 'ma-sessNew'; newBtn.type = 'button';
      newBtn.setAttribute('data-sessnew', '');
      newBtn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg> 新对话';
      box.appendChild(newBtn);
      var active = sessions.filter(function(s){ return !s.blank && !s.archived; });
      var archived = sessions.filter(function(s){ return !s.blank && s.archived; });
      if (active.length === 0 && archived.length === 0) {
        var none = document.createElement('div'); none.className = 'ma-sessNone'; none.textContent = '暂无历史会话';
        box.appendChild(none); return;
      }
      // 普通会话按工作区分组
      var groups = {};
      active.forEach(function(s){ var g = s.cwd || '其他工作区'; (groups[g] = groups[g] || []).push(s); });
      Object.keys(groups).forEach(function(g){
        var wg = document.createElement('div'); wg.className = 'ma-wsGroup';
        if (openGroups.indexOf(g) >= 0) wg.classList.add('open');
        var head = document.createElement('button'); head.className = 'ma-wsHead'; head.type = 'button'; head.setAttribute('data-wshead', g);
        head.innerHTML = '<svg class="caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>' + escText(g) + '</span>';
        var wb = document.createElement('div'); wb.className = 'ma-wsBody';
        groups[g].forEach(function(s){ wb.appendChild(makeSessItem(channel, s)); });
        wg.appendChild(head); wg.appendChild(wb); box.appendChild(wg);
      });
      // 已归档组（可取消归档还原）
      if (archived.length > 0) {
        var ag = document.createElement('div'); ag.className = 'ma-wsGroup ma-archGroup';
        if (openGroups.indexOf('__archived__') >= 0) ag.classList.add('open');
        var ah = document.createElement('button'); ah.className = 'ma-wsHead'; ah.type = 'button'; ah.setAttribute('data-wshead', '__archived__');
        ah.innerHTML = '<svg class="caret" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg><span>已归档 · ' + archived.length + '</span>';
        var ab = document.createElement('div'); ab.className = 'ma-wsBody';
        archived.forEach(function(s){ ab.appendChild(makeSessItem(channel, s)); });
        ag.appendChild(ah); ag.appendChild(ab); box.appendChild(ag);
      }
    }).catch(function(){ box.innerHTML = '<div class="ma-sessNone">加载会话失败</div>'; });
  }
  // 单个会话项：标题 + 时间 + hover 归档/取消归档按钮（并可右键删除）
  function makeSessItem(channel, s) {
    var item = document.createElement('div');
    // 只有"当前对话区正在显示"的频道话题才高亮；其他频道即使 sessCur 有值也不亮，
    // 避免"仅展开列表"就点亮该频道话题、与对话区实际显示不一致。
    var isCurChan = channel === curChannel();
    item.className = 'ma-sessItem' + (isCurChan && sessCur[channel] === s.sessionId ? ' active' : '');
    item.setAttribute('data-sid', s.sessionId);
    item.setAttribute('data-archived', s.archived ? '1' : '0');
    item.innerHTML = '<span class="t">' + escText(s.title || '未命名会话') + '</span><span class="time">' + fmtTime(s.updatedAt) + '</span>'
      + '<button class="ma-sessAct" type="button" data-sessact="' + (s.archived ? 'unarchive' : 'archive') + '" title="' + (s.archived ? '取消归档' : '归档') + '">'
      + (s.archived
        ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M5 7v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7"/><path d="M12 17v-7"/><path d="M9 13l3 3 3-3"/></svg>'
        : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16"/><path d="M5 7v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7"/><path d="M12 10v7"/><path d="M9 14l3 3 3-3"/></svg>')
      + '</button>';
    item.addEventListener('click', function(ev){ if (ev.target.closest('[data-sessact]')) return; selectSession(channel, s.sessionId); });
    item.addEventListener('contextmenu', function(ev){ ev.preventDefault(); openSessMenu(channel, s, ev.clientX, ev.clientY); });
    return item;
  }

  // 右键菜单：归档/取消归档 + 删除（删除带确认框）
  var ctxEl = null;
  function openSessMenu(channel, s, x, y) {
    closeSessMenu();
    ctxEl = document.createElement('div');
    ctxEl.className = 'ma-sessCtx'; ctxEl.type = 'div';
    ctxEl.style.left = x + 'px'; ctxEl.style.top = y + 'px';
    var arch = document.createElement('button'); arch.type = 'button';
    arch.textContent = s.archived ? '取消归档' : '归档';
    arch.addEventListener('click', function(){ toggleArchive(channel, s.sessionId, !s.archived); closeSessMenu(); });
    var del = document.createElement('button'); del.type = 'button'; del.className = 'danger';
    del.textContent = '删除对话';
    del.addEventListener('click', function(){ closeSessMenu(); confirmDelete(channel, s); });
    ctxEl.appendChild(arch); ctxEl.appendChild(del);
    shadow.appendChild(ctxEl);
    setTimeout(function(){ var h=document.addEventListener('click', closeSessMenu,{once:true}); },0);
  }
  function closeSessMenu(){ if (ctxEl && ctxEl.parentNode) ctxEl.parentNode.removeChild(ctxEl); ctxEl = null; }
  function toggleArchive(channel, sessionId, archived) {
    var url = '/collab-shell/session-' + (archived ? 'archive' : 'unarchive') + '?channel=' + encodeURIComponent(channel) + '&sessionId=' + encodeURIComponent(sessionId);
    fetch(url).then(function(r){ return r.json(); }).then(function(){
      // 归档后如果对话区正好显示被归档的会话，跳回「新对话」，别停在已归档界面
      if (archived && sessCur[channel] === sessionId) { openNewSession(channel); }
      refreshChanSessions(channel);
    });
  }
  function confirmDelete(channel, s) {
    var overlay = document.createElement('div'); overlay.className = 'ma-delOverlay';
    overlay.innerHTML = '<div class="ma-delBox">'
      + '<div class="ma-delTitle">删除这个对话？</div>'
      + '<div class="ma-delDesc">「' + escText(s.title || '未命名会话') + '」将被永久删除，且不可恢复。</div>'
      + '<div class="ma-delRow"><button class="ma-delBtn ghost" type="button" data-cancel>取消</button><button class="ma-delBtn danger" type="button" data-confirm>删除</button></div>'
      + '</div>';
    shadow.appendChild(overlay);
    overlay.querySelector('[data-cancel]').addEventListener('click', function(){ overlay.remove(); });
    overlay.querySelector('[data-confirm]').addEventListener('click', function(){
      fetch('/collab-shell/session-delete?channel=' + encodeURIComponent(channel) + '&sessionId=' + encodeURIComponent(s.sessionId))
        .then(function(r){ return r.json(); }).then(function(){
          overlay.remove();
          var box = q('.ma-chanSess[data-chansess="' + channel + '"]'); if (box) box.removeAttribute('data-loaded');
          refreshChanSessions(channel);
        });
    });
  }
  // 展开/收起某个频道的会话列表（频道组）
  function toggleChanGroup(channel) {
    var g = q('.ma-chanGroup[data-changroup="' + channel + '"]');
    if (!g) return;
    var open = g.classList.toggle('open');
    var box = q('.ma-chanSess[data-chansess="' + channel + '"]');
    if (box) box.hidden = !open;
    if (open) {
      // 展开某频道 = 只查看它的会话列表，不切换对话区，因此不改频道/话题高亮。
      // 高亮只由「真正打开对话」的动作驱动：点频道名(switchChannel) 或 点某条会话(selectSession)。
      ensureChanSessions(channel);
    }
  }
  function selectSession(channel, sessionId) {
    sessCur[channel] = sessionId;
    saveSessCur();
    // 用户明确点某条会话 → 让官方 iframe 跳转到该会话（原汁原味显示那个会话）。
    // 这与「点频道名切回（switchChannel，不重置 iframe，保留草稿）」分开：
    // 点会话 = 明确切换目标，跳转；点频道 = 只回到该 agent 当前对话，保留草稿。
    var ifr = q('.ma-chatFrame[data-chat-frame="' + channel + '"] iframe');
    if (ifr) {
      ifr.setAttribute('src', 'http://127.0.0.1:' + CHANNEL_PORTS[channel] + '/?embed=1&session=' + encodeURIComponent(sessionId));
      frameReady[channel] = false;
      var boot = q('.ma-frameBoot[data-frame-boot="' + channel + '"]'); if (boot) { boot.classList.remove('error'); boot.hidden = false; }
    }
    showChatFor(channel);
    // 点某个话题 = 明确进入该频道该会话：激活频道按钮高亮 + 清掉所有频道残留高亮 + 只点亮当前话题。
    activateChan(channel);
    syncChanHighlight(channel);
  }
  function openNewSession(channel) {
    fetch('/collab-shell/session-create?channel=' + encodeURIComponent(channel), { method: 'POST' })
      .then(function(r){ return r.json(); }).then(function(d){
        if (d && d.ok && d.sessionId) {
          sessCur[channel] = d.sessionId;
          saveSessCur();
          // 点「新对话」= 明确要一个干净的新会话，所以让官方 iframe 跳转到该新会话。
          // 这里重置 src 是合理的（新对话丢弃旧草稿）；与「切回频道不重置」（保留草稿）区分开。
          var ifr = q('.ma-chatFrame[data-chat-frame="' + channel + '"] iframe');
          if (ifr) {
            ifr.setAttribute('src', 'http://127.0.0.1:' + CHANNEL_PORTS[channel] + '/?embed=1&session=' + encodeURIComponent(d.sessionId));
            frameReady[channel] = false;
            var boot = q('.ma-frameBoot[data-frame-boot="' + channel + '"]'); if (boot) { boot.classList.remove('error'); boot.hidden = false; }
          }
          showChatFor(channel);
          var box = q('.ma-chanSess[data-chansess="' + channel + '"]'); if (box) { box.removeAttribute('data-loaded'); }
          refreshChanSessions(channel);
        }
      });
  }
  window.__maSend = sendChat;
  // 官方对话区 iframe 加载占位/超时兜底：跨源加载慢或 agent 离线时给出提示而非空白。
  // 为每个私聊频道维护一个「该频道是否 ready + 超时计时器」，切到该频道时才重新计时。
  var frameReady = {}; // channel -> true 表示 iframe 已 load
  var frameTimers = {}; // channel -> timeout id
  function hideFrameBoot(channel) {
    var boot = q('.ma-frameBoot[data-frame-boot="' + channel + '"]');
    if (boot) { boot.hidden = true; boot.classList.remove('error'); }
    if (frameTimers[channel]) { clearTimeout(frameTimers[channel]); frameTimers[channel] = null; }
  }
  function wireFrameBoot(channel) {
    var boot = q('.ma-frameBoot[data-frame-boot="' + channel + '"]');
    var ifr = q('.ma-chatFrame[data-chat-frame="' + channel + '"] iframe');
    if (!boot || !ifr) return;
    // 记录 ready；load/error 触发（React SPA 下 load 可能不稳，故也靠轮询兜底）
    ifr.addEventListener('load', function () { frameReady[channel] = true; hideFrameBoot(channel); });
    ifr.addEventListener('error', function () {
      if (!frameReady[channel]) { boot.classList.add('error'); boot.textContent = ''; boot.innerHTML = '<span class="spinner"></span><span>无法连接该 Agent 官方对话区，请确认其在线后重试。</span>'; }
    });
    // 轮询：若 iframe 已加载（跨源 contentWindow 无法读 DOM，但可读取其 URL 框架就绪），提前隐藏占位
    var t = setInterval(function () {
      try {
        if (frameReady[channel]) { clearInterval(t); return; }
        // 跨源 iframe 的 contentWindow.location 访问会抛错；能读到且 hint 一致说明已挂载
        var w = ifr.contentWindow;
        if (w && w.location && w.location.href && w.location.href.indexOf(channel === 'a' ? '3081' : channel === 'b' ? '3082' : 'x') >= 0) {
          frameReady[channel] = true; hideFrameBoot(channel); clearInterval(t);
        }
      } catch (e) { /* cross-origin: ignore */ }
    }, 500);
  }
  function startFrameBoot(channel) {
    var boot = q('.ma-frameBoot[data-frame-boot="' + channel + '"]');
    if (boot) { boot.classList.remove('error'); boot.textContent = ''; boot.innerHTML = '<span class="spinner"></span><span>正在连接官方对话区…</span>'; boot.hidden = false; }
    if (frameReady[channel]) { hideFrameBoot(channel); return; }
    if (frameTimers[channel]) clearTimeout(frameTimers[channel]);
    // 20s 兜底：官方前端 boot 需加载大量 /plugins，给足时间；超时仅提示不阻塞
    frameTimers[channel] = setTimeout(function () {
      if (!frameReady[channel]) {
        boot.classList.add('error'); boot.textContent = ''; boot.innerHTML = '<span class="spinner"></span><span>正在连接官方对话区… 若长时间无响应，请确认该 Agent 在线后切换频道重试。</span>';
      }
    }, 20000);
  }
  ['a', 'b', 'c'].forEach(wireFrameBoot);
  // 官方行为：Enter 发送，Shift+Enter 换行（对齐 DSH 官方对话框）
  (function(){
    var ta = q('textarea[aria-label="给 agent 发消息"]'); if (!ta) return;
    ta.addEventListener('keydown', function(ev){
      if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); sendChat(); }
    });
  })();
  // 静默恢复会话上下文：取该 agent 最近非空 sessionId 存进 chatState（启用上下文，但不渲染历史堆叠），
  // 这样刷新后再发消息时 A 能记住之前的对话（有上下文）。界面上仍保持 hero 欢迎区，不发消息不倒历史。
  function loadChannelHistory(channel) {
    var box = q('.ma-chatInner[data-chat="' + channel + '"]'); if (!box) return;
    var agent = chanAgent(channel); if (!agent) return;
    fetch('/collab-shell/session-list?channel=' + encodeURIComponent(channel)).then(function(r){ return r.json(); }).then(function(d){
      var sessions = (d && d.sessions) || [];
      // 选最近且非空的会话（即有内容的活跃会话）
      var pick = sessions.filter(function(s){ return !s.blank && s.sessionId; })[0] || sessions[0];
      if (!pick || !pick.sessionId) return;
      var st = chatState[channel]; if (!st) st = chatState[channel] = { sessionId: null, afterSeq: 0, timer: null };
      // 只记住上下文 id，不渲染历史 → 界面保持 hero，发消息时复用该 session
      st.sessionId = pick.sessionId;
      // 把 afterSeq 推进到该 session 末尾：调一次 chat-poll(0) 只取末尾 seq（不渲染历史），
      // 这样后续 sendChat → chatPoll 只拉“新”事件（当前轮），不会重放过去所有轮导致顺序乱/重复
      return fetch('/collab-shell/chat-poll?channel=' + encodeURIComponent(channel) + '&sessionId=' + encodeURIComponent(pick.sessionId) + '&afterSeq=0').then(function(r){ return r.json(); }).then(function(d){
        st.afterSeq = (d && d.afterSeq) || 0;
      });
    }).catch(function(){});
  }

  // 提问作答（事件委托里也处理点击）
  shadow.addEventListener('click', function(e){
    var qb = e.target.closest('[data-qanswer]'); if(!qb) return;
    var callId = qb.getAttribute('data-callid'); var channel = qb.getAttribute('data-channel'); var ans = qb.getAttribute('data-qanswer'); var st = chatState[channel];
    if (!st || !st.sessionId) return;
    fetch('/collab-shell/chat-answer', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ channel: channel, sessionId: st.sessionId, callId: callId, answers: [ans] }) }).then(function(){ chatPollLoop(channel); });
    qa('[data-callid="'+callId+'"]').forEach(function(b){ b.disabled = true; });
  });

  function agentRun(port, act, btn){
    if(!port) return;
    if(btn){ btn.classList.add('loading'); btn.disabled=true; }
    qa('.ma-pw.open').forEach(function(p){ p.classList.remove('open'); });
    fetch('/collab-shell/agent-'+act+'?port='+encodeURIComponent(port)).then(function(){
      var start=Date.now(); var timer=null;
      function poll(){
        fetch('/collab-shell/cluster-status').then(function(r){return r.json();}).then(function(d){
          var inst=(d&&d.instances||[]).filter(function(i){return String(i.port)===String(port);})[0];
          var alive=!!(inst&&inst.alive===true);
          var done=(act==='start')?alive:!alive;
          var timeout=(Date.now()-start)>25000;
          if(done||timeout){ finish(btn); } else { timer=setTimeout(poll, 700); }
        }).catch(function(){ finish(btn); });
      }
      poll();
    }).catch(function(){ finish(btn); });
  }
  function finish(btn){ if(btn){ btn.classList.remove('loading'); btn.disabled=false; } refreshAgents(); }

  // ---- 事件委托：主要交互 ----
  shadow.addEventListener('click', function(e){
    if(!e.target.closest('.ma-pw')){ qa('.ma-pw.open').forEach(function(p){ p.classList.remove('open'); }); }
    var tt = e.target.closest('[data-tt]');
    if(tt){ var act=tt.getAttribute('data-tt'); if(act==='refresh'){ refreshTree(); } else if(act==='collapse'){ qa('[data-folder].open').forEach(function(f){ f.classList.remove('open'); }); openSet={}; } else if(act==='newfile'){ openModal('新建文件','文件名',function(v){ var d=curSel||currentRoot; fetch('/collab-shell/mkfile?path='+encodeURIComponent(d)+'&name='+encodeURIComponent(v)).then(function(){refreshTree();}); }); } else if(act==='newfolder'){ openModal('新建文件夹','文件夹名',function(v){ var d=curSel||currentRoot; fetch('/collab-shell/mkdir?path='+encodeURIComponent(d)+'&name='+encodeURIComponent(v)).then(function(){refreshTree();}); }); } else if(act==='choosedir'){ chooseDir(); } return; }
    var el = e.target.closest('[data-tab],[data-channel],[data-chan-toggle],[data-hero-channel],[data-folder],[data-file],[data-panel="left"],[data-panel="right"],[data-collapse],[data-settings-close],[data-switch],[data-previewback],[data-open-preview],[aria-label="退出"],[data-agentpower],[data-agentaction],[data-agentopen],[data-agentchannel],[data-wshead],[data-sessnew],[data-sessact]');
    if(!el) return;
    if(el.hasAttribute('data-sessact')){ var actCh=el.closest('.ma-chanSess')?el.closest('.ma-chanSess').getAttribute('data-chansess'):null; var actSid=el.closest('[data-sid]')?el.closest('[data-sid]').getAttribute('data-sid'):null; if(actCh&&actSid){ toggleArchive(actCh, actSid, el.getAttribute('data-sessact')==='archive'); } return; }
    if(el.hasAttribute('data-wshead')){ var wsg=el.closest('.ma-wsGroup'); if(wsg) wsg.classList.toggle('open'); return; }
    if(el.hasAttribute('data-sessnew')){ var ch=curChannel(); if(isPrivateChannel(ch)) openNewSession(ch); return; }
    if(el.hasAttribute('data-agentaction')){ var pa=el.getAttribute('data-agentaction'); var pwEl=el.closest('.ma-pw'); var portEl=pwEl?pwEl.querySelector('[data-agentpower]'):null; var port=portEl?portEl.getAttribute('data-agentstart'):''; agentRun(port, pa, portEl); return; }
    if(el.hasAttribute('data-agentpower')){ var pwWrap=el.closest('.ma-pw'); if(pwWrap){ var isOpen=pwWrap.classList.toggle('open'); qa('.ma-pw').forEach(function(p){ if(p!==pwWrap) p.classList.remove('open'); }); } return; }
    if(el.hasAttribute('data-agentchannel')){ var ach=el.getAttribute('data-agentchannel'); if(CHANNEL_PORTS[ach]){ switchChannel(ach); showChatFor(ach); } return; }
    if(el.hasAttribute('data-agentopen')){ var aoc=el.getAttribute('data-agentopen'); var acard=q('.ma-agentCard[data-agent="'+aoc+'"]'); if(acard){ acard.classList.toggle('open'); } return; }
    if(el.getAttribute('aria-label')==='退出'){ window.postMessage({type:'collab-exit'},'*'); return; }
    if(el.hasAttribute('data-previewback')){ closePreview(); return; }
    if(el.hasAttribute('data-open-preview')){ var pvOpen=shadow.getElementById('ma-preview'); if(pvOpen && previewTabs.length){ pvOpen.hidden=false; syncPreviewEntry(); } return; }
    var dt = el.getAttribute('data-tab');
    if(dt){ qa('[data-tab]').forEach(function(b){b.classList.toggle('active',b===el);}); qa('[data-pane]').forEach(function(p){p.classList.toggle('active',p.getAttribute('data-pane')===dt);}); return; }
    var dc = el.getAttribute('data-channel');
    if(dc){ switchChannel(dc); return; }
    var ct = el.getAttribute('data-chan-toggle');
    if(ct){ toggleChanGroup(ct); return; }
    var hc = el.getAttribute('data-hero-channel');
    if(hc){ switchChannel(hc); return; }
    if(el.hasAttribute('data-file')){ openPreview(el.dataset.path, el.dataset.name); return; }
    var dp = el.getAttribute('data-panel');
    if(dp){ togglePanel(dp); return; }
    if(el.hasAttribute('data-collapse')){ togglePanel(el.getAttribute('data-collapse')); return; }
    if(el.hasAttribute('data-settings-close')){ var s=shadow.getElementById('ma-settings'); if(s) s.classList.remove('show'); return; }
    if(el.hasAttribute('data-switch')){ el.classList.toggle('on'); return; }
  });

  // ---- 左右栏宽度统一管理：拖拽/收起共用同一份 panelW 记录，避免 inline 与 class 抢 CSS 变量导致卡死 ----
  var panelW = { left: 300, right: 290 };
  var panelCollapsed = { left: false, right: false };
  function setPanel(side){
    var body=shadow.getElementById('ma-body') || q('.ma-body');
    if(!body) return;
    var varName = side==='left' ? '--col-left' : '--col-right';
    var collapsed = panelCollapsed[side];
    body.style.setProperty(varName, collapsed ? '0px' : panelW[side]+'px');
    body.classList.toggle(side==='left'?'left-collapsed':'right-collapsed', !!collapsed);
    syncPanelButtons();
  }
  // 顶栏「切换左/右栏」按钮：侧栏展开时给对应小格填充颜色，收起时空白，直观反映状态。
  function syncPanelButtons(){
    qa('[data-panel="left"]').forEach(function(b){ b.classList.toggle('panel-on', !panelCollapsed.left); });
    qa('[data-panel="right"]').forEach(function(b){ b.classList.toggle('panel-on', !panelCollapsed.right); });
  }
  function togglePanel(side){
    if(side!=='left' && side!=='right') return;
    panelCollapsed[side] = !panelCollapsed[side];
    setPanel(side);
  }
  // ---- 分栏拖拽：拖动 divider 更新 --col-left / --col-right（真正可调，不再"光标骗人"）----
  (function(){
    function bindDivider(side){
      var d = q('.ma-divider[data-divider="'+side+'"]');
      if(!d) return;
      d.addEventListener('pointerdown', function(ev){
        ev.preventDefault();
        var body=shadow.getElementById('ma-body') || q('.ma-body');
        if(!body) return;
        var varName = side==='left' ? '--col-left' : '--col-right';
        // 读取当前宽度：以 panelW 记录为准；若处于收起态则用记录宽度（拖拽即视为展开）。
        var start = panelW[side];
        panelCollapsed[side] = false;
        var startX = ev.clientX;
        d.classList.add('dragging');
        document.body.style.userSelect = 'none';
        try { d.setPointerCapture(ev.pointerId); } catch (_) {}
        function onMove(e){
          var dx=e.clientX-startX;
          var v = side==='left' ? (start+dx) : (start-dx);
          v=Math.max(160, Math.min(560, Math.round(v)));
          panelW[side] = v;
          setPanel(side);
        }
        function onUp(){
          d.classList.remove('dragging');
          document.body.style.userSelect = '';
          d.removeEventListener('pointermove', onMove);
          d.removeEventListener('pointerup', onUp);
          d.removeEventListener('pointercancel', onUp);
        }
        d.addEventListener('pointermove', onMove);
        d.addEventListener('pointerup', onUp);
        d.addEventListener('pointercancel', onUp);
      });
    }
    bindDivider('left');
    bindDivider('right');
  })();

  // 设置开关：window 级兜底（HTML 有 onclick="window.__maOpenSettings()"）
  window.__maOpenSettings = function(){ var s=shadow.getElementById('ma-settings'); if(s) s.classList.add('show'); };
  window.__maCloseSettings = function(){ var s=shadow.getElementById('ma-settings'); if(s) s.classList.remove('show'); };
  // 设置分类导航：切换右侧 data-setpane，并高亮左侧当前分类（原先 __maSetCat 未定义 = 死按钮）。
  window.__maSetCat = function(cat){
    qa('[data-setcat]').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-setcat')===cat); });
    qa('[data-setpane]').forEach(function(p){ p.hidden = (p.getAttribute('data-setpane')!==cat); });
  };
  // 恢复上次所在频道（刷新/重开不回落主页），无记录默认进 A 私聊。
  var lastChan = 'a';
  try { lastChan = localStorage.getItem('dsh.collab.lastChan') || 'a'; } catch (_) {}
  if (!CHANNEL_NAME[lastChan]) lastChan = 'a';
  switchChannel(lastChan);
  showChatFor(lastChan);
  toggleChanGroup(lastChan);
  syncPanelButtons();
}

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
  for (var i = 0; i < root.children.length; i++) { if (root.children[i].tagName === 'BUTTON') return root.children[i]; }
  return undefined;
}
function createEntry() {
  var entry = document.createElement('button');
  entry.type = 'button';
  entry.dataset.dshCollabEntry = '';
  entry.setAttribute('aria-label', '多 Agent 协作模式');
  entry.style.cssText = 'display:flex;align-items:center;gap:8px;width:100%;height:40px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2,#e5e7eb);border-radius:10px;background:var(--dsw-alias-bg-layer-3,#fff);color:var(--dsw-alias-label-primary,#1f2328);font:inherit;font-size:13px;font-weight:500;cursor:pointer;margin:0 0 8px;transition:border-color .16s';
  entry.onmouseenter = function () { entry.style.borderColor = 'var(--dsw-alias-brand-primary,#4d6bfe)'; };
  entry.onmouseleave = function () { entry.style.borderColor = 'var(--dsw-alias-border-l2,#e5e7eb)'; };
  entry.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" style="flex:none;color:var(--dsw-alias-brand-primary,#4d6bfe)"><rect x="1.5" y="1.5" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.2" stroke="currentColor" stroke-width="1.4"/><path d="M6.5 4h2a2.5 2.5 0 0 1 2.5 2.5V9.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">多 Agent 协作</span><span style="font-size:11px;color:var(--dsw-alias-label-tertiary,#8b93a1)">进入</span>';
  return entry;
}
function placeEntry(root, entry) {
  var button = newSessionButton(root);
  if (button === undefined) return false;
  if (entry.parentElement !== root) {
    var row = button.closest('[class*="logoRow"]');
    var base = (row !== null && row.parentElement === root) ? row : button;
    var family = Array.prototype.filter.call(root.children, function (el) { return el.matches('[data-dsh-collab-entry], [data-dsh-taskboard-entry], [data-dsh-ssh-entry]'); });
    var anchor = family.length > 0 ? family[0] : base.nextElementSibling;
    root.insertBefore(entry, anchor);
  }
  return true;
}
function mountOverlay() {
  var overlay = document.createElement('div');
  overlay.dataset.dshCollabOverlay = '';
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483000';
  var shadow = overlay.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<style>' + WS_CSS + '</style><div class="ws-root">' + WS_BODY + '</div>';
  document.body.appendChild(overlay);
  try { bindUI(shadow); } catch (err) { console.error('[collab] bindUI failed:', err); }
  return overlay;
}
function apply(ctx) {
  if (typeof document === 'undefined') return;
  var entry = createEntry();
  var root, placed = false, overlay = null;
  function place() {
    if (root !== undefined && !root.isConnected) { root = undefined; placed = false; }
    if (placed && document.body.contains(entry)) return;
    placed = false;
    root = root || sidebarRoot();
    if (root === undefined) return;
    placed = placeEntry(root, entry);
  }
  var obs = new MutationObserver(place);
  obs.observe(document.body, { childList: true, subtree: true });
  entry.addEventListener('click', function () {
    if (overlay !== null) { overlay.remove(); overlay = null; return; }
    overlay = mountOverlay();
  });
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'collab-exit' && overlay !== null) { overlay.remove(); overlay = null; }
  });
  place();
  try { if (localStorage.getItem('dsh.collab.open') === '1') { overlay = mountOverlay(); } } catch (_) {}
  ctx.effect(function () {
    return function () { obs.disconnect(); entry.remove(); if (overlay !== null) overlay.remove(); try { localStorage.removeItem('dsh.collab.open'); } catch (_) {} };
  }, 'agent-collab-workbench: dispose');
}

module.exports = { name: "collab-shell", apply };
return module.exports;
}});
