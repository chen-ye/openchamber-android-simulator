(()=>{var wn=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],Dn=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],dr=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,s]of wn)t.style.setProperty(o,e.tokens[s]);for(let[o,s,i]of Dn){let c=e.tokens[i]??"";t.style.setProperty(o,c),t.style.setProperty(s,c)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},no=(e,t)=>{if(dr(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var so=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [data-oc-scrolling] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [data-oc-scrolling] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [data-oc-scrolling]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [data-oc-scrolling] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function ao(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(s)=>{let i=s.target===e?t:s.target;if(!(i instanceof Element))return;if(!i.hasAttribute("data-oc-scrolling"))i.setAttribute("data-oc-scrolling","");let c=o.get(i);if(c!==void 0)clearTimeout(c);o.set(i,setTimeout(()=>{o.delete(i),i.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var Gn=`(${ao.toString()})(document);`;var Hn={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},Q=(e,t)=>`var(--${e}, var(--oc-${Hn[e]}, ${t}))`,Pe=Q("surface-background","transparent"),yt=Q("surface-elevated","transparent"),ot=Q("surface-elevated-foreground","inherit"),ve=Q("surface-foreground","inherit"),te=Q("surface-muted-foreground","gray"),Xn=Q("surface-muted","transparent"),Be=Q("interactive-border","currentColor"),ge=Q("interactive-hover","transparent"),Ke=Q("interactive-active","transparent"),io=Q("interactive-selection","transparent"),co=Q("interactive-selection-foreground","inherit"),Ne=Q("primary","currentColor"),lo=Q("primary-text","inherit"),uo=Q("error-text","inherit"),$n=Q("font-sans","inherit"),po=Q("font-mono","monospace"),_r=Q("radius","9px"),Eo=`calc(${_r} - 2px)`,ur=`calc(${_r} - 4px)`,oe=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,pr=`background-image: linear-gradient(${ge}, ${ge});`,_o=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,So="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",Er="box-shadow: var(--oc-sdk-lit);",fo=`inset 0 0.5px 0 0 ${oe(ve,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,Vn=`
:root {
  --oc-sdk-edge: ${oe(ve,16)};
  --oc-sdk-field-bg: ${yt};
  --oc-sdk-raised-bg: ${Pe};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${oe(ve,14)};
  --oc-sdk-field-bg: ${oe(Pe,50,yt)};
  --oc-sdk-raised-bg: ${yt};
  --oc-sdk-field-lift: ${fo};
  --oc-sdk-raised-lift: ${fo};
  --oc-sdk-lit: ${fo};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,vt=(e)=>{let t=Q(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${Q(`${e}-text`,"inherit")}; }`},d=(e)=>`calc(${e}rem / 14)`,Fn=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${d(8)}; height: ${d(32)}; padding: 0 ${d(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${d(6)}; height: ${d(28)}; padding: 0 ${d(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${d(4)}; height: ${d(24)}; padding: 0 ${d(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${d(14)}; height: ${d(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${d(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${d(32)}; padding: 0 ${d(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${d(8)} ${d(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${d(34)}; padding-right: ${d(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${d(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${d(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${d(24)}; height: ${d(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${d(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${d(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${d(28)}; padding: 0 ${d(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${d(2)}; min-width: ${d(160)}; max-width: calc(100vw - ${d(16)}); max-height: min(${d(320)}, calc(100vh - ${d(16)})); overflow: auto; padding: ${d(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${d(2)} ${d(2)} ${d(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${d(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${d(8)}; width: 100%; padding: ${d(6)} ${d(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${d(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${d(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${d(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${d(14)}; height: ${d(14)}; margin-top: ${d(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${d(36)}; height: ${d(20)}; --oc-sdk-thumb-travel: ${d(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${d(2)}; left: ${d(2)}; width: ${d(16)}; height: ${d(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${d(2)}; padding: ${d(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${d(6)}; height: ${d(28)}; padding: 0 ${d(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${d(1)} ${d(6)}; font-size: ${d(11)}; font-weight: 500; line-height: ${d(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${d(8)}; width: 100%; padding: ${d(6)} ${d(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${d(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${d(16)} ${d(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${d(4)}; padding: ${d(40)} ${d(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${d(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${d(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${d(16)}; height: ${d(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${d(12)}; height: ${d(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${d(12)}; padding: ${d(8)} ${d(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${d(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${d(8)}; width: 100%; margin: ${d(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${d(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${d(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${d(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${d(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${d(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${d(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${d(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${d(36)}; height: ${d(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${d(44)}; }
  .oc-sdk-check { min-height: ${d(36)}; padding: ${d(8)} 0; }
}
`,It=`${Vn}
.oc-sdk { color: ${ve}; font-family: ${$n}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${pr} }
.oc-sdk-mono { font-family: ${po}; }
.oc-sdk-muted { color: ${te}; }
${vt("success")}${vt("warning")}${vt("error")}${vt("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${Ne}; --oc-sdk-tone-text: ${lo}; }

.oc-sdk-btn { border-radius: ${Eo}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${ur}; }
.oc-sdk-btn[data-variant="default"] { color: ${lo}; background: ${oe(Ne,10,Pe)}; border-color: ${oe(Ne,12)}; ${Er} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${oe(Ne,16,Pe)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${oe(Ne,22,Pe)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Xn}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${ge}, ${ge}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${Ke}, ${Ke}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${ot}; ${So} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${ge}, ${ge}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${Ke}, ${Ke}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${ge}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${Ke}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${Q("status-error","red")}; color: ${uo}; background: ${oe("var(--oc-sdk-tone)",7,Pe)}; border-color: ${oe("var(--oc-sdk-tone)",12)}; ${Er} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${oe("var(--oc-sdk-tone)",9,Pe)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${oe("var(--oc-sdk-tone)",11,Pe)}; box-shadow: none; }

.oc-sdk-field-note { color: ${te}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${uo}; }
.oc-sdk-input { border-radius: ${Eo}; background: var(--oc-sdk-field-bg); color: ${ot}; ${_o("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${te}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${ge}, ${ge}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${_o(oe(ve,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${_o(Q("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${po}; }

.oc-sdk-search-icon { color: ${te}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${Ne}; }
.oc-sdk-search-clear { border-radius: ${ur}; color: ${te}; }
.oc-sdk-search-clear:hover { background: ${ge}; color: ${ve}; }

.oc-sdk-trigger { border-radius: ${Eo}; background: var(--oc-sdk-raised-bg); color: ${ot}; ${So} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${ge}, ${ge}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${Ke}, ${Ke}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${te}; }
.oc-sdk-trigger-chevron { color: ${te}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${ot}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${yt}; background-clip: padding-box; color: ${ot}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${ge}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${io}; color: ${co}; }
.oc-sdk-option-check { color: ${ve}; }
.oc-sdk-option[data-destructive="true"] { color: ${uo}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${oe(Q("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${te}; }
.oc-sdk-popup-empty { color: ${te}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${Be}; border-radius: 4px; color: ${ve}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${oe(ve,60,Be)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${Be}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${Pe}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${Ne}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${pr} }
.oc-sdk-check-desc { color: ${te}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${oe(ve,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${te}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${ve}; }
.oc-sdk-tab[aria-selected="true"] { color: ${co}; background: ${io}; border-color: ${Be}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${ot}; background: var(--oc-sdk-raised-bg); ${So} }
.oc-sdk-tab-count { color: ${te}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${oe(ve,6)}; color: ${te}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${oe("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${ge}; }
.oc-sdk-row[aria-selected="true"] { background: ${io}; color: ${co}; }
.oc-sdk-row-lead { font-family: ${po}; color: ${te}; }
.oc-sdk-row-sub { color: ${te}; }
.oc-sdk-row-meta { color: ${te}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${te}; }

.oc-sdk-empty-body { color: ${te}; }

.oc-sdk-spinner { color: ${te}; }
.oc-sdk-spinner-ring { border-color: ${Be}; border-top-color: ${Ne}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${oe("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${te}; }

.oc-sdk-separator { color: ${te}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${oe(Be,40)}; }

.oc-sdk-progress-label { color: ${te}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${oe(ve,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${Ne}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${Q("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${Q("success-text","inherit")}; }

.oc-sdk-text a { color: ${lo}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${oe(Be,60)}; }
`,ne=`
${so}
${Fn}
${It}`;var Sr="oc-sdk-ui-style",rt=(e)=>{while(e.firstChild)e.removeChild(e.firstChild)},se=(e)=>{let t=document.getElementById(Sr);if(t instanceof HTMLStyleElement){if(t.textContent!==e)t.textContent=e;return}ao(document);let o=document.createElement("style");o.id=Sr,o.textContent=e,document.head.appendChild(o)},C=(e,t)=>{let o=document.createElement(e);if(t)o.className=t;return o},Ue=(e)=>{let t=C("button",e);return t.type="button",t},_e=(e,t)=>{let o=t??"";if(e.textContent!==o)e.textContent=o},Le=(e,t,o)=>{if(o===void 0||o===null||o==="")e.removeAttribute(t);else if(e.getAttribute(t)!==o)e.setAttribute(t,o)},fr=(e,t)=>{let o=(s)=>{if(s.target instanceof Node&&e.contains(s.target))return;t()};return document.addEventListener("pointerdown",o,!0),()=>{document.removeEventListener("pointerdown",o,!0)}};var Bn=()=>{let e=document.createElement("span");return e.className="oc-sdk-spinner-ring",e.setAttribute("aria-hidden","true"),e},pe=(e,t)=>{se(ne);let o=t,s=Ue("oc-sdk oc-sdk-btn"),i=Bn(),c=document.createElement("span");s.append(c),e.append(s);let l=()=>{if(s.dataset.variant=o.variant??"default",s.dataset.size=o.size??"default",s.disabled=Boolean(o.disabled)||Boolean(o.loading),s.dataset.loading=o.loading?"true":"false",s.setAttribute("aria-busy",o.loading?"true":"false"),o.loading&&i.parentNode!==s)s.prepend(i);else if(!o.loading&&i.parentNode===s)i.remove();_e(c,o.label)},E=()=>{if(o.disabled||o.loading)return;o.onClick()};return s.addEventListener("click",E),l(),{update:(f)=>{o={...o,...f},l()},dispose:()=>{s.removeEventListener("click",E),s.remove()}}};var gt=(e,t)=>{se(ne);let o=t,s=C("label","oc-sdk oc-sdk-field"),i=C("span","oc-sdk-field-label"),c=o.multiline?C("textarea","oc-sdk-input"):C("input","oc-sdk-input"),l=C("span","oc-sdk-field-note");s.append(i,c,l),e.append(s);let E=()=>{if(_e(i,o.label),i.hidden=!o.label,c instanceof HTMLInputElement)c.type=o.password?"password":"text";else c.rows=o.rows??3;if(c.value!==o.value)c.value=o.value;c.disabled=Boolean(o.disabled),Le(c,"placeholder",o.placeholder),c.dataset.mono=o.mono?"true":"false";let x=Boolean(o.error);s.dataset.invalid=x?"true":"false",c.setAttribute("aria-invalid",x?"true":"false");let G=o.error??o.helper??"";_e(l,G),l.hidden=G===""},f=()=>{o.onChange(c.value)};return c.addEventListener("input",f),E(),{update:(x)=>{o={...o,...x},E()},dispose:()=>{c.removeEventListener("input",f),s.remove()}}};var Tr="http://www.w3.org/2000/svg",Kn={search:"M18.031 16.617l4.283 4.282-1.415 1.415-4.282-4.283A8.96 8.96 0 0 1 11 20c-4.968 0-9-4.032-9-9s4.032-9 9-9 9 4.032 9 9a8.96 8.96 0 0 1-1.969 5.617zm-2.006-.742A6.977 6.977 0 0 0 18 11c0-3.868-3.133-7-7-7-3.868 0-7 3.132-7 7 0 3.867 3.132 7 7 7a6.977 6.977 0 0 0 4.875-1.975l.15-.15z",chevron:"M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",check:"M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",close:"M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z"},We=(e,t,o)=>{let s=document.createElementNS(Tr,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=d(t),s.style.height=d(t),s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let i=document.createElementNS(Tr,"path");return i.setAttribute("d",Kn[e]),s.append(i),s};var ze=(e,t="vertical")=>{let[o,s]=t==="vertical"?["ArrowDown","ArrowUp"]:["ArrowRight","ArrowLeft"];if(e.key===o||e.ctrlKey&&e.key.toLowerCase()==="n")return"next";if(e.key===s||e.ctrlKey&&e.key.toLowerCase()==="p")return"previous";if(e.key==="Home")return"first";if(e.key==="End")return"last";return null},nt=(e,t,o)=>{let s=e.filter((f)=>!f.disabled);if(s.length===0)return null;let i=s[0],c=s[s.length-1];if(o==="first"||!i||!c)return i?.id??null;if(o==="last")return c.id;let l=s.findIndex((f)=>f.id===t);if(l===-1)return o==="next"?i.id:c.id;return s[Math.min(s.length-1,Math.max(0,l+(o==="next"?1:-1)))]?.id??null};var mr=(e,t)=>`${e}-${t??""}`,To=(e,t,o,s)=>{let i=Ue("oc-sdk-option");if(i.id=mr(e,o.id),i.setAttribute("role",t),i.tabIndex=-1,i.disabled=Boolean(o.disabled),t==="option")i.setAttribute("aria-selected",o.selected?"true":"false");i.dataset.destructive=o.destructive?"true":"false";let c=C("span","oc-sdk-option-label");if(c.textContent=o.label,i.append(c),o.hint){let l=C("span","oc-sdk-option-hint");l.textContent=o.hint,i.append(l)}if(t==="option"){i.dataset.mark="check";let l=C("span","oc-sdk-option-check");l.append(We("check",14)),i.append(l)}return i.addEventListener("pointerenter",s.hover),i.addEventListener("click",s.pick),i},mo=(e,t,o,s)=>{let i=mr(o,s);for(let c of Array.from(e.children))if(c instanceof HTMLElement&&c.classList.contains("oc-sdk-option"))c.dataset.active=c.id===i?"true":"false";Le(t,"aria-activedescendant",s?i:null),e.querySelector('[data-active="true"]')?.scrollIntoView({block:"nearest"})};var Wn=(e,t)=>{let o=t.getBoundingClientRect();e.style.minWidth=`${Math.round(o.width)}px`,e.style.left=`${Math.round(o.left)}px`,e.style.top=`${Math.round(o.bottom+4)}px`;let s=e.offsetHeight,i=window.innerHeight-o.bottom-8;if(s>i&&o.top-8>i)e.style.top=`${Math.max(8,Math.round(o.top-4-s))}px`;let c=o.left+e.offsetWidth-window.innerWidth+8;if(c>0)e.style.left=`${Math.max(8,Math.round(o.left-c))}px`},go=(e,t,o,s)=>{e.append(o),Wn(o,t);let i=fr(e,s),c=()=>{s()},l=(E)=>{if(E.target instanceof Node&&o.contains(E.target))return;s()};return window.addEventListener("resize",c),window.addEventListener("scroll",l,!0),()=>{i(),window.removeEventListener("resize",c),window.removeEventListener("scroll",l,!0),o.remove()}};var gr=(e,t)=>{let o=t.trim().toLowerCase();if(!o)return[...e];return e.filter((s)=>s.label.toLowerCase().includes(o)||s.id.toLowerCase().includes(o))},zn=0,Ao=(e,t)=>{se(ne);let o=t,s=`oc-sdk-select-${zn+=1}`,i=C("div","oc-sdk oc-sdk-select"),c=C("span","oc-sdk-field-label");c.id=`${s}-label`;let l=Ue("oc-sdk-trigger");l.setAttribute("aria-haspopup","listbox"),l.setAttribute("aria-labelledby",c.id);let E=C("span","oc-sdk-trigger-value");l.append(E,We("chevron",14,"oc-sdk-trigger-chevron")),i.append(c,l),e.append(i);let f="",x=null,G=null,W=C("div","oc-sdk oc-sdk-popup"),M=C("div","oc-sdk-popup-search"),N=C("input","oc-sdk-input");N.type="text",N.autocomplete="off",M.append(N);let g=C("div");g.setAttribute("role","listbox"),g.tabIndex=-1,W.append(g);let v=()=>gr(o.options,o.searchable?f:""),F=()=>o.searchable?N:g,H=(p)=>{x=p,mo(g,F(),s,p)},z=()=>{rt(g);let p=v();if(p.length===0){let _=C("div","oc-sdk-popup-empty");_.textContent="No matches",g.append(_)}for(let _ of p)g.append(To(s,"option",{..._,selected:_.id===o.value},{hover:()=>H(_.id),pick:()=>Ee(_.id)}));H(p.some((_)=>_.id===x)?x:p[0]?.id??null)},j=()=>{let p=G;G=null,p?.(),f="",N.value="",l.setAttribute("aria-expanded","false")},B=()=>{if(G||o.disabled)return;if(x=o.value,N.placeholder=o.searchPlaceholder??"Search",o.searchable)W.prepend(M);else M.remove();z(),G=go(i,l,W,j),l.setAttribute("aria-expanded","true"),F().focus()},Ee=(p)=>{if(j(),l.focus(),p!==o.value)o.onChange(p)},re=()=>{if(G)j();else B()},Ae=(p)=>{if(!G&&ze(p))p.preventDefault(),B()},Se=(p)=>{let _=ze(p);if(_)p.preventDefault(),H(nt(v(),x,_));else if(p.key==="Enter"){if(p.preventDefault(),x)Ee(x)}else if(p.key==="Escape")p.preventDefault(),j(),l.focus();else if(o.searchable&&p.target!==N&&p.key.length===1&&!p.ctrlKey&&!p.metaKey)N.focus()},le=()=>{f=N.value,z()},he=(p)=>{if(G&&!(p.relatedTarget instanceof Node&&i.contains(p.relatedTarget)))j()},ae=()=>{_e(c,o.label),c.hidden=!o.label;let p=o.options.find((_)=>_.id===o.value);if(_e(E,p?.label??o.placeholder??"Select"),E.dataset.empty=p?"false":"true",l.disabled=Boolean(o.disabled),G)z()};return l.addEventListener("click",re),l.addEventListener("keydown",Ae),W.addEventListener("keydown",Se),N.addEventListener("input",le),i.addEventListener("focusout",he),ae(),{update:(p)=>{o={...o,...p},ae()},dispose:()=>{j(),l.removeEventListener("click",re),l.removeEventListener("keydown",Ae),W.removeEventListener("keydown",Se),N.removeEventListener("input",le),i.removeEventListener("focusout",he),i.remove()}}};var ho=(e,t)=>{Le(e,"data-tone",t&&t!=="neutral"?t:null)},Oo=(e,t)=>{se(ne);let o=t,s=C("span","oc-sdk oc-sdk-badge");e.append(s);let i=()=>{_e(s,o.label),ho(s,o.tone)};return i(),{update:(c)=>{o={...o,...c},i()},dispose:()=>{s.remove()}}};var R="openchamber.sdk",b=1;var Ro=128,bo=65536;var Ct=128;var kt=65536;var xo=8000,vo=192000,yo=120000;var Ar=(e)=>{let t=[],o=0,s=0;return{push:(i)=>{t.push(i),s+=i.length;while(s-o>e&&t.length>1){let c=t.shift();s-=c?.length??0,o=0}},pull:(i)=>{let c=0;while(c<i.length&&t.length>0){let l=t[0],E=Math.min(i.length-c,l.length-o);if(i.set(l.subarray(o,o+E),c),c+=E,o+=E,o>=l.length)t.shift(),s-=l.length,o=0}i.fill(0,c)},clear:()=>{t.length=0,o=0,s=0},get size(){return s-o}}};var br=/^[a-z][a-z0-9-]{0,39}$/;var hr=(e)=>Object(e)===e&&!Array.isArray(e),Io=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),Or=(e)=>String(e)===e&&e.length>=1&&e.length<=60,Rr=(e)=>String(e)===e&&e.length>=1&&e.length<=80,xr=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!hr(o)||!br.test(o.id)||!Or(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!Io(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!Io(o,["kind","id","label","value","options","disabled"]))return!1;if(!Rr(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let s=new Set;for(let i of o.options){if(!hr(i)||!Io(i,["value","label"])||!Rr(i.value)||!Or(i.label)||s.has(i.value))return!1;s.add(i.value)}if(!s.has(o.value))return!1}return!0};var vr=["{id}","{segment}","{segments+}"];var Ui=new Set(vr);var yr=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var wi=new Set(yr);var Ut=20000000,Mt=256;var Co=(e)=>("bytes"in e)?e.bytes.byteLength:e.content.length,Ir=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var Cr=/^[A-Za-z0-9_-]{1,80}$/;var kr=["left","right","top","bottom"];var Ur=(e,t=0,o={remaining:16000})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let i of s)if(!Ur(i,t+1,o))return!1;return!0},ko=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(ko);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(ko)}return String(e)===e||Number.isFinite(e)},Uo=(e)=>{try{if(String(e.id)!==e.id||!Cr.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!kr.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Ur(e.data)||!ko(e.data))return!1;return JSON.stringify(e.data).length<=16000}catch{return!1}};var Mr=/^[0-9a-f]{7,64}$/i,Nr=(e)=>Mr.test(e),Mo=255,Pr=(e,t,o)=>({openSurface:(s,i)=>e({channel:R,v:b,type:"open-surface",id:t(),payload:i===void 0?{surfaceId:s}:{surfaceId:s,options:i}}),openCommit:(s)=>Nr(s)?e({channel:R,v:b,type:"open-commit",id:t(),payload:{sha:s}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:s})=>{let i=s.trim();if(!i||i.length>Mo)return o(`Base must contain 1 to ${Mo} characters.`);return e({channel:R,v:b,type:"open-walkthrough",id:t(),payload:{base:i}})}});var Po=2000;var wr=["file","directory","other","missing"],Lo=(e)=>Boolean(e&&"sessionId"in e),wo=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var Nt=500,Pt=32000,Dr=16000,Gr=128,Hr=200,Lt=2000,Xr=16000,$r=80,Vr=200,Fr=16000;var Br=2000;var Do=20000,wt=1024,Dt=2000000;var Gt=64000,Ht=8000,Go=4000;var Ho=960000;var Kr=999,Wr=1e4,At=500,zr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],jr=["stopped","starting","ready","failed"],rs=new Set(zr),Qr=(e)=>rs.has(e),Jr=(e)=>e&&Qr(e)?e:"HOST_REJECTED",st=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(st);if(Object(e)===e)return Object.values(e).every(st);return!1},Yr=(e)=>st(e)&&JSON.stringify(e).length<=Fr,Lr=(e)=>e?.trim().slice(0,Vr)??"",je=(e)=>{let t=e.id.trim().slice(0,Gr),o=e.title.trim().slice(0,Hr),s=e.url.trim().slice(0,Lt),i=e.text?.trim().slice(0,Xr),c=e.author?.trim().slice(0,$r),l=e.kind==="pull"?"pull":"issue",E={providerId:e.providerId.trim(),id:t,title:o||t,url:s,kind:l};if(i)E.text=i;if(c)E.author=c;if(l==="pull"){let f=Lr(e.branches?.head),x=Lr(e.branches?.base);if(f&&x)E.branches={head:f,base:x}}if(Yr(e.data))E.data=e.data;return E},Xo=(e)=>{let t=je(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},$o=(e)=>{let t={text:e.text.trim().slice(0,Dr)};if(e.send)t.send=!0;return t},Vo=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(Kr,Math.max(0,Math.round(e)))},Fo=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(Wr,Math.max(0,Math.ceil(e)))};var at=(e)=>e.length>0&&e.length<=wt&&!e.includes("\x00")&&!e.includes("\\");var Xt=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>Br)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},ns=new Set(jr),Bo=(e)=>Boolean(e&&"status"in e&&ns.has(String(e.status))&&!("body"in e)),$t=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),Ko=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),Wo=(e)=>Boolean(e&&"written"in e&&e.written===!0),zo=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),ss=new Set(wr),jo=(e)=>Boolean(e&&"kind"in e&&"size"in e&&ss.has(String(e.kind))&&Number.isFinite(e.size)),Qo=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),as=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),is=(e)=>Object(e)===e?e:null,No=(e)=>String(e)===e&&e.length>0,cs=(e)=>{if(!No(e.id))return null;if(e.ok===!0){let t={channel:R,v:b,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&No(e.error))return{channel:R,v:b,type:"result",id:e.id,ok:!1,error:e.error,code:Jr(No(e.code)?e.code:void 0)};return null},Jo=(e)=>{let t=is(e);if(!t||t.channel!==R||t.v!==b)return null;if(t.type==="result")return cs(t);if(!as.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var qr=(e,t,o,s)=>{let i={channel:R,v:b},c=(E)=>E!==void 0&&(!E.trim()||E.length>1024),l=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(E)=>{if(c(E.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(E.sessionId!==void 0&&!s())return l();return e({...i,type:"session-link",id:t(),payload:{...je(E),sessionId:E.sessionId}})},sessionUnlink:({url:E,sessionId:f})=>{if(c(f))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!s())return l();let x=E.trim().slice(0,Lt);if(!x)return o("BAD_PATH","A link URL is required.");return e({...i,type:"session-unlink",id:t(),payload:{url:x,sessionId:f}})}}};var Zr=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),s=String(t.dataUrl),i=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&s===t.dataUrl&&s.startsWith("data:")&&(i===null||i===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),s=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(s===null||s===t.color)}return!1};var en=(e,t,o,s)=>{let i={channel:R,v:b},c=async(l)=>{if(l.kind!=="projects")o(l.projectId);let E=await e({...i,type:"workspace-read",id:t(),payload:l});if(!E||!("kind"in E)||!("state"in E)||E.kind!==l.kind)return s("Host did not return workspace data.");return E};return{listProjects:async()=>{let l=await c({kind:"projects"});if(l.kind!=="projects")return s("Expected projects.");return l},getProjectIcon:async(l)=>{o(l);let E=await e({...i,type:"project-icon",id:t(),payload:{projectId:l}});if(!Zr(E))return s("Host did not return a project icon.");return E},listWorktrees:async(l)=>{let E=await c({kind:"worktrees",projectId:l});if(E.kind!=="worktrees")return s("Expected worktrees.");return E},listSessions:async(l)=>{let E=await c({kind:"sessions",projectId:l});if(E.kind!=="sessions")return s("Expected sessions.");return E}}};var tn=(e)=>("key"in e)&&("metaKey"in e)&&("ctrlKey"in e),ls=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s";class m extends Error{code;constructor(e,t){super(t);this.name="HostRequestError",this.code=e}}var on=()=>Promise.reject(new m("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Vt=()=>Promise.reject(new m("BAD_PATH",`File path must be 1 to ${wt} characters without NUL or backslash.`)),Ft=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new m("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},h=(e)=>(e.value+=1,`oc-${e.value}`),Yo=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new m("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((r)=>r===t.parent),s=e.requestTimeoutMs??Do,i=new Set,c=new Set,l=new Set,E=new Set,f=new Set,x=new Set,G=new Set,W=new Set,M=new Set,N=new Set,g=new Set,v=new Set,F=[],H=null,z=null,j=new Set,B=new Set,Ee=null,re=null,Ae=!1,Se=new Map,le=new Map,he=new Map,ae=!1,p={value:0},_=null,Oe=null,Me=!1,q=!1,Re=null,X=null,ie=(r)=>{if(!r)return null;return{sessionId:r.id,phase:r.busy?"started":"completed"}},ce=(r)=>{t.parent.postMessage(r,"*")},Ye=()=>{if(ae||t.parent===t||v.size===0||_?.features?.lateGenerateResults!==!0)return;ce({channel:R,v:b,type:"generate-late-listen"})},y=(r,n)=>{for(let T of r)try{T(n)}catch(S){console.error(S)}},qe=(r)=>{if(!(r instanceof MessageEvent))return;if(!o(r.source))return;let n=Jo(r.data);if(!n)return;if(n.type==="workspace"){let S=le.get(n.payload.subscriptionId);if(S)y([S],n.payload.snapshot);return}if(n.type==="shells"){let S=he.get(n.payload.subscriptionId);if(S)y([S],n.payload.snapshot);return}if(n.type==="microphone-audio"){X?.queue.push(n.payload.samples);return}if(n.type==="microphone-ended"){let S=X;if(!S)return;X=null,S.release(),y(S.endedListeners,n.payload.reason);return}if(n.type==="ready"){if(_=n.payload,Oe=ie(n.payload.session),y(i,n.payload),y(c,n.payload.directory),y(l,n.payload.session),Oe)y(E,Oe);if(y(f,n.payload.connection),y(x,n.payload.settings),y(G,n.payload.item),n.payload.block)y(W,n.payload.block);Ye();return}if(n.type==="service-event"){y(M,n.payload);return}if(n.type==="generate-late"){if(v.size===0)F.push(n.payload);else y(v,n.payload);return}if(n.type==="directory"){if(_)_={..._,directory:n.payload.directory};y(c,n.payload.directory);return}if(n.type==="session"){if(_)_={..._,session:n.payload.session};if(!n.payload.session)Oe=null;else if(Oe?.sessionId!==n.payload.session.id)Oe=ie(n.payload.session);y(l,n.payload.session);return}if(n.type==="session-lifecycle"){Oe=n.payload,y(E,n.payload);return}if(n.type==="connection"){if(_)_={..._,connection:n.payload.connection};y(f,n.payload.connection);return}if(n.type==="settings"){if(_)_={..._,settings:n.payload.settings};y(x,n.payload.settings);return}if(n.type==="item"){if(_)_={..._,item:n.payload.item};y(G,n.payload.item);let S=r.ports[0];S?.postMessage(null),S?.close();return}if(n.type==="status-control-event"){y(N,n.payload);return}if(n.type==="popover-closed"){y(g,n.payload);return}if(n.type==="action"){let S=(U)=>{if(!ae)ce({channel:R,v:b,type:"action-result",id:n.id,payload:U})},k=z;if(!k){S({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>k(n.payload)).then(()=>S({ok:!0}),(U)=>{let K=(U instanceof Error?U.message:String(U)).trim();S({ok:!1,error:(K||"Action failed.").slice(0,At)})});return}if(n.type==="file-open"){let S=n.payload;if(re&&Ir(re,S))return;re=S,y(j,n.payload);return}if(n.type==="file-saved"){y(B,n.payload.version);return}if(n.type==="file-snapshot"){let S=(K)=>{if(!ae)ce({channel:R,v:b,type:"file-snapshot-result",id:n.id,payload:K})},k=(K)=>S({error:(K.trim()||"Could not read the edited file.").slice(0,At)}),U=Ee;if(!U){k("This extension does not edit files.");return}Promise.resolve().then(()=>U(n.payload.purpose)).then((K)=>{if(Co(K)>Ut){k(`The file is over ${Ut} ${"bytes"in K?"bytes":"characters"}.`);return}if(K.version.length>Mt){k(`The snapshot version is over ${Mt} characters.`);return}S({snapshot:"bytes"in K?{bytes:K.bytes,version:K.version}:{content:K.content,version:K.version}})},(K)=>k(K instanceof Error?K.message:String(K)));return}if(n.type==="resolve"){let S=(U)=>{ce({channel:R,v:b,type:"resolve-result",id:n.id,payload:U})},k=H;if(!k){S({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>k(n.payload)).then((U)=>S({item:U?je(U):null}),(U)=>{let K=(U instanceof Error?U.message:String(U)).trim();S({error:(K||"Command failed.").slice(0,At)})});return}let T=Se.get(n.id);if(!T)return;if(clearTimeout(T.timer),Se.delete(n.id),n.ok){T.resolve(n.payload);return}T.reject(new m(n.code,n.error))};t.addEventListener("message",qe),ce({channel:R,v:b,type:"hello"});let Z=(r,n=s)=>{if(ae||t.parent===t)return Promise.reject(new m("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((T,S)=>{let k=setTimeout(()=>{Se.delete(r.id),S(new m("HOST_TIMEOUT","Host did not answer in time."))},n);Se.set(r.id,{resolve:T,reject:S,timer:k}),ce(r)})},J=(r)=>Z(r).then(()=>{return}),V={channel:R,v:b},be=(r)=>{if(!ae&&t.parent!==t)ce(r)},dt=()=>be({...V,type:"file-save"}),we=()=>{if(!ae&&t.parent!==t)ce({...V,type:"microphone-close",id:h(p)})},Rt=async()=>{if(X)throw new m("HOST_REJECTED","The microphone is already open in this frame.");if(_?.features?.microphone!==!0)throw new m("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let r=globalThis.AudioContext;if(typeof r!=="function")throw new m("UNSUPPORTED","This frame has no Web Audio.");let n=new r;if(n.sampleRate<xo||n.sampleRate>vo)throw n.close().catch(()=>{return}),new m("UNSUPPORTED",`Audio at ${n.sampleRate} Hz is not supported.`);let T=n.state==="suspended"?n.resume().catch(()=>{return}):void 0,S=Ar(Math.round(n.sampleRate/4)),k=n.createScriptProcessor(1024,1,1);k.onaudioprocess=(me)=>S.pull(me.outputBuffer.getChannelData(0));let U=n.createMediaStreamDestination();k.connect(U);let K=new Set,De={queue:S,endedListeners:K,release:()=>{k.onaudioprocess=null,k.disconnect(),S.clear();for(let me of U.stream.getTracks())me.stop();n.close().catch(()=>{return})}};X=De;try{let me=await Z({...V,type:"microphone-open",id:h(p),payload:{sampleRate:n.sampleRate}},yo);if(!me||!("opened"in me)||me.opened!==!0)throw new m("HOST_REJECTED","Host did not open the microphone.");if(await T,X!==De)throw new m("DISCONNECTED","The microphone closed while it was opening.")}catch(me){if(X===De)X=null;throw De.release(),we(),me}return{stream:U.stream,close:()=>{if(X!==De)return;X=null,De.release(),we()},onEnded:(me)=>(K.add(me),()=>{K.delete(me)})}},ut=(r)=>{if(!tn(r)||!ls(r))return;r.preventDefault(),dt()},He=(r)=>{if(!tn(r)||r.key!=="Escape"||_?.surface!=="popover"||!_.popover)return;r.preventDefault(),Et(_.popover.id,"escape").catch(()=>{return})},xe=()=>{let r=_?.surface==="popover"?_.popover:void 0;if(!r)return;let n=Me||q;if(Re===n)return;Re=n,_t(r.id,n).catch(()=>{return})},Xe=()=>{if(_?.surface!=="popover"||Me)return;Me=!0,xe()},pt=(r)=>{if(_?.surface!=="popover"||r.relatedTarget!==null||!Me)return;Me=!1,xe()},de=()=>{if(_?.surface!=="popover"||q)return;q=!0,xe()},Ie=()=>{if(_?.surface!=="popover"||!q)return;q=!1,xe()},P=(r,n=1024)=>{if(!r.trim()||r.length>n)throw new m("HOST_REJECTED",`Identity must contain 1 to ${n} characters.`)},$e=async(r,n)=>{if(r.kind!=="projects")P(r.projectId);let T=h(p);le.set(T,n);try{await J({...V,type:"workspace-subscribe",id:h(p),payload:{subscriptionId:T,query:r}})}catch(S){if(le.delete(T),!ae)ce({...V,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:T}});throw S}return()=>{if(!le.delete(T)||ae)return;ce({...V,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:T}})}},bt=async(r,n)=>{if(r.kind==="session")P(r.sessionId);if(r.kind==="project")P(r.projectId);let T=h(p);he.set(T,n);try{await J({...V,type:"shells-subscribe",id:h(p),payload:{subscriptionId:T,scope:r}})}catch(S){if(he.delete(T),!ae)ce({...V,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:T}});throw S}return()=>{if(!he.delete(T)||ae)return;ce({...V,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:T}})}},Te=async(r)=>{if("key"in r&&(r.key.length===0||r.key.length>Ro))throw new m("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(r.op==="set"&&!st(r.value))throw new m("HOST_REJECTED","Storage values must be JSON.");if(r.op==="set"&&new TextEncoder().encode(JSON.stringify(r.value)).length>bo)throw new m("HOST_REJECTED","Storage value exceeds 64 KiB.");if(r.scope==="device"&&_?.features?.deviceStorage!==!0)throw new m("UNSUPPORTED","This host does not support device storage.");let n=await Z({...V,type:"storage",id:h(p),payload:r});if(!n||!("storage"in n)||n.op!==r.op)throw new m("HOST_REJECTED","Host did not return storage data.");return n},Et=(r,n)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===r)?Promise.reject(new m("UNSUPPORTED","This host does not support popovers.")):J({...V,type:"popover-close",id:h(p),payload:n?{id:r,reason:n}:{id:r}}),_t=(r,n)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===r)?Promise.reject(new m("UNSUPPORTED","This host does not support popovers.")):J({...V,type:"popover-anchor",id:h(p),payload:{id:r,active:n}});return t.addEventListener("keydown",He,!0),t.addEventListener("pointerover",Xe),t.addEventListener("pointermove",Xe),t.addEventListener("pointerout",pt),t.addEventListener("focus",de),t.addEventListener("blur",Ie),{onAction:(r)=>(z=r,()=>{if(z===r)z=null}),...en(Z,()=>h(p),P,(r)=>Promise.reject(new m("HOST_REJECTED",r))),onProjects:(r)=>$e({kind:"projects"},(n)=>{if(n.kind==="projects")r(n)}),onWorktrees:(r,n)=>$e({kind:"worktrees",projectId:r},(T)=>{if(T.kind==="worktrees")n(T)}),onSessions:(r,n)=>$e({kind:"sessions",projectId:r},(T)=>{if(T.kind==="sessions")n(T)}),onRunningShells:(r,n)=>bt(r,n),readShellOutput:async(r,n)=>{P(r,Ct);let T=n?.cursor;if(T!==void 0&&(!Number.isInteger(T)||T<0))throw new m("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let S=n?.tailBytes;if(S!==void 0&&(!Number.isInteger(S)||S<1||S>kt))throw new m("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${kt}.`);let U=await Z({...V,type:"shell-output",id:h(p),payload:{shellId:r,cursor:T,tailBytes:S}});if(!U||typeof U.output!=="string"||!Number.isFinite(U.cursor))throw new m("HOST_REJECTED","Host did not return shell output.");return U},stopShell:async(r)=>{if(P(r,Ct),(await Z({...V,type:"shell-stop",id:h(p),payload:{shellId:r}}))?.stopped!==!0)throw new m("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(r,n)=>{P(r),await J({...V,type:"open-session",id:h(p),payload:{sessionId:r,messageId:n?.messageId}})},storage:{get:async(r,n)=>{let T=Ft(n),S={op:"get",key:r};if(T)S.scope=T;let k=await Te(S);return k.op==="get"&&k.found?k.value:void 0},set:async(r,n,T)=>{let S=Ft(T),k={op:"set",key:r,value:n};if(S)k.scope=S;await Te(k)},delete:async(r,n)=>{let T=Ft(n),S={op:"delete",key:r};if(T)S.scope=T;await Te(S)},keys:async(r)=>{let n=Ft(r),T={op:"keys"};if(n)T.scope=n;let S=await Te(T);if(S.op!=="keys")throw new m("HOST_REJECTED","Expected storage keys.");return S.keys}},onReady:(r)=>{if(i.add(r),_)r(_);return()=>{i.delete(r)}},onDirectory:(r)=>{if(c.add(r),_)r(_.directory);return()=>{c.delete(r)}},onSession:(r)=>{if(l.add(r),_)r(_.session);return()=>{l.delete(r)}},onSessionLifecycle:(r)=>{if(E.add(r),Oe)r(Oe);return()=>{E.delete(r)}},onConnection:(r)=>{if(f.add(r),_)r(_.connection);return()=>{f.delete(r)}},onSettings:(r)=>{if(x.add(r),_)r(_.settings);return()=>{x.delete(r)}},onItem:(r)=>{if(G.add(r),_)r(_.item);return()=>{G.delete(r)}},onBlock:(r)=>{if(W.add(r),_?.block)r(_.block);return()=>{W.delete(r)}},onServiceEvent:(r)=>(M.add(r),()=>{M.delete(r)}),onStatusControl:(r)=>(N.add(r),()=>{N.delete(r)}),onPopoverClosed:(r)=>(g.add(r),()=>{g.delete(r)}),setStatusControls:(r)=>{if(_?.features?.statusControls!==!0)return Promise.reject(new m("UNSUPPORTED","This host does not support status controls."));if(!xr(r))return Promise.reject(new m("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return J({...V,type:"status-controls",id:h(p),payload:{controls:r}})},openPopover:(r)=>{if(_?.features?.popovers!==!0)return Promise.reject(new m("UNSUPPORTED","This host does not support popovers."));if(!Uo(r))return Promise.reject(new m("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return J({...V,type:"popover-open",id:h(p),payload:r})},closePopover:Et,setPopoverAnchorActive:_t,onResolve:(r)=>(H=r,()=>{if(H===r)H=null}),toast:(r)=>{let n=r.message.trim();if(!n||n.length>Nt)return Promise.reject(new m("HOST_REJECTED",`Toast message must contain 1 to ${Nt} characters.`));if(r.copy&&r.copy!==!0&&(!r.copy.text.length||r.copy.text.length>Pt))return Promise.reject(new m("HOST_REJECTED",`Toast copy text must contain 1 to ${Pt} characters.`));return J({channel:R,v:b,type:"toast",id:h(p),payload:{...r,message:n}})},openUrl:(r)=>J({channel:R,v:b,type:"open-url",id:h(p),payload:{url:r}}),...Pr(J,()=>h(p),(r)=>Promise.reject(new m("HOST_REJECTED",r))),answerBlock:(r)=>J({channel:R,v:b,type:"block-answer",id:h(p),payload:{text:r.trim().slice(0,Po)}}),writeClipboard:(r)=>J({channel:R,v:b,type:"clipboard-write",id:h(p),payload:{text:r}}),compose:(r)=>J({channel:R,v:b,type:"compose",id:h(p),payload:r}),attach:(r)=>J({channel:R,v:b,type:"attach",id:h(p),payload:je(r)}),startSession:async(r)=>{if(r.projectId!==void 0)P(r.projectId);let n=r.worktree;if(n&&n!==!0)if(n.kind==="existing")P(n.directory);else{if(n.name!==void 0)P(n.name,200);if(n.baseBranch!==void 0)P(n.baseBranch,200)}let T=await Z({channel:R,v:b,type:"start-session",id:h(p),payload:Xo(r)},e.requestTimeoutMs??180000);if(!Lo(T))throw new m("HOST_REJECTED","Host did not return a session.");return T},prompt:(r)=>Z({channel:R,v:b,type:"prompt",id:h(p),payload:$o(r)}).then((n)=>{if(!wo(n))throw new m("HOST_REJECTED","Host did not return a prompt result.");return n}),...qr(J,()=>h(p),(r,n)=>Promise.reject(new m(r,n)),()=>_?.features?.sessionLinks===!0),close:()=>J({channel:R,v:b,type:"close",id:h(p)}),oauthStart:()=>J({channel:R,v:b,type:"oauth-start",id:h(p)}),oauthDisconnect:()=>J({channel:R,v:b,type:"oauth-disconnect",id:h(p)}),request:(r)=>(Xt(r.path)?Z({channel:R,v:b,type:"request",id:h(p),payload:r}):on()).then((n)=>{if(!$t(n))throw new m("HOST_REJECTED","Host request result was empty.");return n}),serviceRequest:(r)=>(Xt(r.path)?Z({channel:R,v:b,type:"service-request",id:h(p),payload:r}):on()).then((n)=>{if(!$t(n))throw new m("HOST_REJECTED","Host service request result was empty.");return n}),serviceStatus:()=>Z({channel:R,v:b,type:"service-status",id:h(p)}).then((r)=>{if(!Bo(r))throw new m("HOST_REJECTED","Host did not return service status.");return r}),readFile:(r)=>(at(r)?Z({channel:R,v:b,type:"file-read",id:h(p),payload:{path:r}}):Vt()).then((n)=>{if(!Ko(n))throw new m("HOST_REJECTED","Host did not return file content.");return n}),writeFile:(r,n)=>{if(!at(r))return Vt();if(n.length>Dt)return Promise.reject(new m("FILE_TOO_LARGE",`Content is over ${Dt} characters.`));return Z({channel:R,v:b,type:"file-write",id:h(p),payload:{path:r,content:n}}).then((T)=>{if(!Wo(T))throw new m("HOST_REJECTED","Host did not confirm the write.");return T})},listDir:(r)=>(at(r)?Z({channel:R,v:b,type:"file-list",id:h(p),payload:{path:r}}):Vt()).then((n)=>{if(!zo(n))throw new m("HOST_REJECTED","Host did not return directory entries.");return n}),stat:(r)=>(at(r)?Z({channel:R,v:b,type:"file-stat",id:h(p),payload:{path:r}}):Vt()).then((n)=>{if(!jo(n))throw new m("HOST_REJECTED","Host did not return file status.");return n}),generate:(r)=>{let n=r.prompt.trim(),T=r.system?.trim();if(n.length===0||n.length>Gt)return Promise.reject(new m("HOST_REJECTED",`Prompt must be 1 to ${Gt} characters.`));if(T!==void 0&&(T.length===0||T.length>Ht))return Promise.reject(new m("HOST_REJECTED",`System prompt must be 1 to ${Ht} characters.`));let S=r.maxOutputTokens===void 0?void 0:Math.min(Go,Math.max(1,Math.floor(r.maxOutputTokens)));if(S!==void 0&&!Number.isFinite(S))return Promise.reject(new m("HOST_REJECTED","maxOutputTokens must be a number."));let k={prompt:n};if(T!==void 0)k.system=T;if(S!==void 0)k.maxOutputTokens=S;return Z({channel:R,v:b,type:"generate",id:h(p),payload:k},e.requestTimeoutMs??Ho).then((U)=>{if(!Qo(U))throw new m("HOST_REJECTED","Host did not return generated text.");return U})},onLateGenerateResult:(r)=>{v.add(r);for(let n of F.splice(0))y([r],n);return Ye(),()=>{v.delete(r)}},openMicrophone:Rt,setBadge:(r)=>J({channel:R,v:b,type:"badge",id:h(p),payload:{count:Vo(r)}}),setHeight:(r)=>J({channel:R,v:b,type:"resize",id:h(p),payload:{height:Fo(r)}}),onFileOpen:(r)=>{if(j.add(r),!Ae)Ae=!0,t.addEventListener("keydown",ut,!0);if(re)r(re);return()=>{j.delete(r)}},onFileSnapshot:(r)=>(Ee=r,()=>{if(Ee===r)Ee=null}),onFileSaved:(r)=>(B.add(r),()=>{B.delete(r)}),reportFileChange:(r)=>be({...V,type:"file-change",payload:{dirty:r.dirty,edited:r.edited}}),requestFileSave:dt,reportFileUnsupported:()=>be({...V,type:"file-unsupported"}),dispose:()=>{for(let r of le.keys())ce({...V,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:r}});le.clear();for(let r of he.keys())ce({...V,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:r}});if(he.clear(),X)we(),X.release(),X=null;if(ae=!0,H=null,z=null,Ee=null,j.clear(),B.clear(),Ae)t.removeEventListener("keydown",ut,!0);t.removeEventListener("message",qe),t.removeEventListener("keydown",He,!0),t.removeEventListener("pointerover",Xe),t.removeEventListener("pointermove",Xe),t.removeEventListener("pointerout",pt),t.removeEventListener("focus",de),t.removeEventListener("blur",Ie);for(let r of Se.values())clearTimeout(r.timer),r.reject(new m("HOST_UNAVAILABLE","Host client was disposed."));Se.clear(),i.clear(),c.clear(),l.clear(),E.clear(),f.clear(),x.clear(),G.clear(),W.clear(),M.clear(),N.clear(),g.clear(),v.clear(),F.length=0}}};var rn=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var uc=new Set(rn);var nn=["none","agent","user"];var Ec=new Set(nn);function ye(e){let t=e.trim();if(!t)return"";if(t.startsWith("["))return t.includes("]:")?t:`${t}:5555`;if((t.match(/:/g)??[]).length===0)return`${t}:5555`;return t}function it(e){if(!Array.isArray(e))return[];let t=new Set,o=[];for(let s of e){if(typeof s!=="string")continue;let i=ye(s);if(!i||t.has(i))continue;t.add(i),o.push(i)}return o}function sn(e,t){let o=ye(t);if(!o)return[...e];let s=it(e);if(!s.includes(o))s.push(o);return s}function qo(e,t){let o=t.trim(),s=ye(t);return it(e).filter((i)=>i!==o&&i!==s)}function ct(e,t){let o=t.trim();if(!o)return null;let s=e.find((c)=>c.id===o||c.serial===o);if(s)return s;if(o.startsWith("avd:")){let c=o.slice(4),l=e.find((E)=>E.avdName===c);if(l)return l}let i=ye(o);if(i&&i!==o){let c=e.find((l)=>l.id===i||l.serial===i);if(c)return c}return null}function an(e,t,o=new Set){let s=new Set;for(let l of t){if(l.id){if(s.add(l.id),l.transport==="tcp")s.add(ye(l.id))}if(l.serial){if(s.add(l.serial),l.transport==="tcp")s.add(ye(l.serial))}}let i=new Set;for(let l of o){let E=ye(l);if(E)i.add(E)}let c=[];for(let l of it(e)){if(i.has(l)||s.has(l))continue;c.push(l)}return c}function Zo(e){if(!e?.serial)return!1;if(e.transport==="tcp")return e.state==="booted"||e.state==="booting"||e.state==="offline"||e.state==="unauthorized";return e.kind==="emulator"&&(e.state==="booted"||e.state==="offline")}function cn(e){let t=Yo(),o=null,s=null,i=!1,c=null,l=!1,E=0;function f(g){let v=e.targetId?.();if(!v)return g;let F=ct(g.devices,v),H=F?.id??null;if(g.active?.id===F?.id&&g.selectedId===H)return g;return{...g,selectedId:H,active:F}}function x(g){let v=e.targetId?.();if(v&&!g.includes("?")&&(g==="/stream-config"||g==="/quality"||g==="/frame"))return`${g}?id=${encodeURIComponent(v)}`;return g}async function G(g,v,F){try{let H=await t.serviceRequest({method:"POST",path:x(g),body:JSON.stringify(v??{})});if(H.status>=400){let B=`Action failed (${H.status})`;try{let Ee=JSON.parse(H.body);if(Ee.error)B=Ee.error;else if(Ee.message)B=Ee.message}catch{}if(!F?.silent)await t.toast({kind:"error",message:B});return{ok:!1,error:B}}let z=JSON.parse(H.body),j=f(z);if(o=j,e.onState(j,W),z.detail&&!F?.silent)await t.toast({kind:"success",message:z.detail});return{ok:!0,state:z}}catch(H){let z=H instanceof Error?H.message:String(H);if(!F?.silent)await t.toast({kind:"error",message:z});return{ok:!1,error:z}}}let W={host:t,getState:()=>o,getReady:()=>s,post:G,act:async(g,v)=>{if(i)return o;i=!0;try{let F=await G(g,v);return F.ok?F.state:o}finally{i=!1}},refresh:async(g=!0)=>{await M(g)}};async function M(g=!1){if(l)return;try{let v=e.targetId?.(),F=new URLSearchParams;if(g)F.set("refresh","1");if(v)F.set("id",v);let H=F.toString(),z=await t.serviceRequest({method:"GET",path:H?`/state?${H}`:"/state"});if(z.status===200){if(g)E=Date.now();let j=JSON.parse(z.body);o=f(j),e.onState(o,W)}}catch{}}function N(){if(c!==null)window.clearTimeout(c);if(l||document.visibilityState==="hidden")return;let g=Boolean(o?.devices.some((v)=>v.state==="booting"))||o?.active?.state==="booted"&&o?.stream.running===!1;c=window.setTimeout(async()=>{let v=E===0||Date.now()-E>=1e4;await M(v),N()},g?1500:3000)}return document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")M(!0).then(()=>N());else if(c!==null)window.clearTimeout(c),c=null}),window.addEventListener("pagehide",()=>{if(l=!0,c!==null)window.clearTimeout(c)}),t.onReady((g)=>{if(s=g,no(g,document.documentElement),e.onReady?.(g,W),!o)M(!0).then(()=>N())}),W}var ln=[{value:0,label:"Native"},{value:1440,label:"1440p"},{value:1080,label:"1080p"},{value:720,label:"720p"},{value:540,label:"540p"}],dn=[{value:60,label:"60 fps"},{value:30,label:"30 fps"},{value:15,label:"15 fps"}],Bt=[{value:12000000,label:"12 Mbps"},{value:8000000,label:"8 Mbps"},{value:4000000,label:"4 Mbps"},{value:2000000,label:"2 Mbps"},{value:1500000,label:"1.5 Mbps"},{value:1e6,label:"1 Mbps"}],Kt=[{value:"h264",label:"H.264"},{value:"h265",label:"H.265"}],Wt=[{value:2,label:"Best (2)"},{value:4,label:"High (4)"},{value:6,label:"Medium (6)"},{value:9,label:"Fast (9)"},{value:12,label:"Low (12)"}];function ds(e){switch(e){case"full":return{maxSize:0,maxFps:30,bitRate:8000000,jpegQ:4};case"balanced":return{maxSize:1080,maxFps:30,bitRate:4000000,jpegQ:6};case"fast":return{maxSize:720,maxFps:15,bitRate:1500000,jpegQ:9}}}function Ge(e){return{...ds(e),codec:"h264"}}var ht=Ge("balanced");function Qe(e,t){return e.maxSize===t.maxSize&&e.maxFps===t.maxFps&&e.bitRate===t.bitRate&&e.codec===t.codec&&e.jpegQ===t.jpegQ}function un(e){for(let t of["full","balanced","fast"])if(Qe(e,Ge(t)))return t;return"custom"}function pn(e,t){return e.maxSize!==t.maxSize||e.maxFps!==t.maxFps||e.bitRate!==t.bitRate||e.codec!==t.codec}var us=new Set(["maxSize","maxFps","bitRate","codec","jpegQ"]);function En(e){if(!e||typeof e!=="object"||Array.isArray(e))return null;let t=Object.entries(e);if(t.length===0)return null;let o,s,i,c,l;for(let[E,f]of t){if(!us.has(E))return null;switch(E){case"maxSize":{if(typeof f!=="number"||!Number.isInteger(f)||f!==0&&(f<128||f>4096))return null;o=f;break}case"maxFps":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>120)return null;s=f;break}case"bitRate":{if(typeof f!=="number"||!Number.isInteger(f)||f<1e5||f>50000000)return null;i=f;break}case"codec":{if(f!=="h264"&&f!=="h265")return null;c=f;break}case"jpegQ":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>31)return null;l=f;break}}}return{...o!==void 0?{maxSize:o}:{},...s!==void 0?{maxFps:s}:{},...i!==void 0?{bitRate:i}:{},...c!==void 0?{codec:c}:{},...l!==void 0?{jpegQ:l}:{}}}var _n=[{id:"full",label:"Native",summary:"Native · 30 fps · 8 Mbps · H.264 · JPEG High (4)",config:Ge("full")},{id:"balanced",label:"1080p",summary:"1080p · 30 fps · 4 Mbps · H.264 · JPEG Medium (6)",config:Ge("balanced")},{id:"fast",label:"720p",summary:"720p · 15 fps · 1.5 Mbps · H.264 · JPEG Fast (9)",config:Ge("fast")}];function er(e){let o=[e.maxSize===0?"Native":`${e.maxSize}p`,String(e.maxFps)];if(e.codec==="h265")o.push("H.265");return o.join(" · ")}function ps(e){let t=Bt.find((s)=>s.value===e);if(t)return t.label;let o=e/1e6;return`${Number.isInteger(o)?o:o.toFixed(1)} Mbps`}function Es(e){return Kt.find((t)=>t.value===e)?.label??e.toUpperCase()}function _s(e){return Wt.find((t)=>t.value===e)?.label??`q${e}`}function Sn(e,t){let s=`${e.maxSize===0?"Native":`${e.maxSize}p`} · ${e.maxFps} fps · ${ps(e.bitRate)} · ${Es(e.codec)} · Panel JPEG ${_s(e.jpegQ)}`;return t?`Applying stream settings — ${s}`:`Stream settings — ${s}`}function fn(e,t){let o=En(e);if(o)return{config:{...ht,...o},migratedFromLegacy:!1};if(t==="full"||t==="balanced"||t==="fast")return{config:Ge(t),migratedFromLegacy:!0};return{config:null,migratedFromLegacy:!1}}function Tn(e){let t=e.debounceMs??180,o=null,s=null,i=!1,c=!1,l=!1,E=!1,f=null;function x(){if(f!==null)clearTimeout(f),f=null}async function G(){if(E||i||!s)return;let M=s,N=e.getServerConfig();if(Qe(N,M)){o=null,s=null,c=!1,e.onChange();return}i=!0,c=pn(N,M),e.onChange();let g=!1;try{g=await e.sendConfig(M)}catch{g=!1}if(E)return;i=!1,c=!1;let v=s;if(v&&!Qe(v,M)){if(o=v,e.onChange(),f===null)G();return}if(x(),o=null,s=null,!g)e.persistConfig(e.getServerConfig());e.onChange()}function W(M,N){if(E)return;let g=o??e.getServerConfig();if(Qe(g,M)&&!s)return;if(l=!0,o=M,s=M,e.persistConfig(M),e.onChange(),x(),N){if(!i)G();return}f=setTimeout(()=>{f=null,G()},t)}return{getEffectiveConfig:()=>o??e.getServerConfig(),isApplying:()=>i,isRestarting:()=>i&&c,hasUserEdited:()=>l,applyPreset:(M)=>{W(Ge(M),!0)},applyPatch:(M)=>{let N=o??e.getServerConfig();W({...N,...M},!1)},dispose:()=>{E=!0,x()}}}function mn(e=document){if(e.getElementById("oc-android-stream-style"))return;let t=e.createElement("style");t.id="oc-android-stream-style",t.textContent=`
.oc-slot-stream {
  flex: 0 0 auto;
}
.oc-stream-trigger {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: calc(24rem / 14);
  padding: 0 8px;
  border-radius: calc(var(--radius, var(--oc-radius, 9px)) - 4px);
  border: 1px solid var(--oc-sdk-edge, var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.24))));
  background: var(--oc-sdk-raised-bg, var(--surface-background, transparent));
  box-shadow: var(--oc-sdk-raised-lift, none);
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, var(--surface-foreground, var(--oc-fg, inherit))));
  font-family: var(--font-sans, var(--oc-font, inherit));
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background 150ms ease-out, border-color 150ms ease-out, color 150ms ease-out;
}
.oc-stream-trigger:hover {
  background-image: linear-gradient(
    var(--interactive-hover, var(--oc-hover, rgba(128, 128, 128, 0.12))),
    var(--interactive-hover, var(--oc-hover, rgba(128, 128, 128, 0.12)))
  );
}
.oc-stream-trigger:active {
  background-image: linear-gradient(
    var(--interactive-active, var(--oc-active, rgba(128, 128, 128, 0.18))),
    var(--interactive-active, var(--oc-active, rgba(128, 128, 128, 0.18)))
  );
  box-shadow: none;
}
.oc-sdk.oc-stream-trigger:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--interactive-focus-ring, var(--primary, var(--oc-primary, currentColor))) 65%, transparent);
  outline-offset: 1px;
}
.oc-stream-trigger[aria-expanded="true"] {
  background: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 13%, var(--surface-background, var(--oc-bg, transparent)));
  background-image: none;
  border-color: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 44%, transparent);
  color: var(--primary-text, var(--oc-primary-text, var(--primary, var(--oc-primary, inherit))));
  box-shadow: var(--oc-sdk-lit, none);
}
.oc-stream-trigger[aria-expanded="true"]:hover {
  background: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 19%, var(--surface-background, var(--oc-bg, transparent)));
  background-image: none;
}
.oc-stream-trigger-label {
  font-variant-numeric: tabular-nums;
}
.oc-stream-trigger-icon {
  flex: 0 0 auto;
  opacity: 0.84;
}
.oc-stream-trigger-chevron {
  flex: 0 0 auto;
  color: var(--surface-muted-foreground, var(--oc-muted, currentColor));
  transition: transform 160ms ease-out;
}
.oc-stream-trigger[aria-expanded="true"] .oc-stream-trigger-chevron {
  color: currentColor;
  transform: rotate(180deg);
}
.oc-stream-trigger[data-applying="true"] .oc-stream-trigger-icon {
  display: none;
}
.oc-stream-spinner {
  display: none;
  flex: 0 0 auto;
  width: 12px;
  height: 12px;
  border-radius: 9999px;
  border: 1.75px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: var(--primary, var(--oc-primary, currentColor));
  animation: oc-stream-spin 0.75s linear infinite;
}
.oc-stream-trigger[data-applying="true"] .oc-stream-spinner,
.oc-stream-status[data-applying="true"] .oc-stream-spinner {
  display: inline-block;
}
@keyframes oc-stream-spin {
  to {
    transform: rotate(360deg);
  }
}

.oc-stream-drawer {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--radius, var(--oc-radius, 9px));
  border: 1px solid var(--oc-sdk-edge, var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.25))));
  background: var(--surface-elevated, var(--oc-elevated, transparent));
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, var(--surface-foreground, var(--oc-fg, inherit))));
  min-width: 0;
  max-width: 100%;
}
.oc-stream-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  flex-wrap: wrap;
  padding-bottom: 10px;
  border-bottom: 1px solid color-mix(in srgb, var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.24))) 75%, transparent);
}
.oc-stream-presets {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  min-width: 0;
}
.oc-stream-presets-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  margin-right: 2px;
}
.oc-stream-preset-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
}
.oc-stream-custom-tag {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  padding-left: 2px;
}
.oc-stream-header-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  min-width: 0;
}
.oc-stream-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  font-variant-numeric: tabular-nums;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  white-space: nowrap;
}
.oc-stream-status[data-applying="true"] {
  color: var(--primary-text, var(--oc-primary-text, var(--primary, var(--oc-primary, inherit))));
}
.oc-stream-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: calc(var(--radius, var(--oc-radius, 9px)) - 4px);
  border: 1px solid transparent;
  background: transparent;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  cursor: pointer;
  flex: 0 0 auto;
  transition: background 140ms ease-out, color 140ms ease-out;
}
.oc-stream-close:hover {
  background: var(--interactive-hover, var(--oc-hover, rgba(128, 128, 128, 0.14)));
  color: var(--surface-foreground, var(--oc-fg, inherit));
}
.oc-stream-close:active {
  background: var(--interactive-active, var(--oc-active, rgba(128, 128, 128, 0.2)));
}
.oc-stream-drawer .oc-stream-close:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--interactive-focus-ring, var(--primary, var(--oc-primary, currentColor))) 65%, transparent);
  outline-offset: 1px;
}

.oc-stream-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 16px;
  min-width: 0;
}
.oc-stream-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
.oc-stream-group[data-span="full"] {
  grid-column: 1 / -1;
  padding-top: 8px;
  border-top: 1px solid color-mix(in srgb, var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.24))) 55%, transparent);
}
.oc-stream-group-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  min-width: 0;
}
.oc-stream-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--surface-foreground, var(--oc-fg, inherit));
  line-height: 1.3;
}
.oc-stream-hint {
  font-size: 0.8125rem;
  color: var(--surface-muted-foreground, var(--oc-muted, inherit));
  line-height: 1.3;
}
.oc-stream-hint[data-tone="info"] {
  color: var(--info-text, var(--oc-info-text, var(--status-info, var(--oc-info, inherit))));
}
.oc-stream-chips {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  min-width: 0;
}
.oc-stream-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 28px;
  padding: 0 10px;
  border-radius: calc(var(--radius, var(--oc-radius, 9px)) - 3px);
  border: 1px solid var(--oc-sdk-edge, var(--interactive-border, var(--oc-border, rgba(128, 128, 128, 0.24))));
  background: var(--oc-sdk-raised-bg, var(--surface-background, transparent));
  box-shadow: var(--oc-sdk-raised-lift, none);
  color: var(--surface-elevated-foreground, var(--oc-elevated-fg, var(--surface-foreground, var(--oc-fg, inherit))));
  font-family: var(--font-sans, var(--oc-font, inherit));
  font-size: 0.8125rem;
  font-weight: 500;
  font-variant-numeric: tabular-nums;
  line-height: 1.1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background 140ms ease-out, border-color 140ms ease-out, color 140ms ease-out;
}
.oc-stream-chip:hover:not(:disabled) {
  background-image: linear-gradient(
    var(--interactive-hover, var(--oc-hover, rgba(128, 128, 128, 0.12))),
    var(--interactive-hover, var(--oc-hover, rgba(128, 128, 128, 0.12)))
  );
}
.oc-stream-chip:active:not(:disabled) {
  background-image: linear-gradient(
    var(--interactive-active, var(--oc-active, rgba(128, 128, 128, 0.18))),
    var(--interactive-active, var(--oc-active, rgba(128, 128, 128, 0.18)))
  );
  box-shadow: none;
}
.oc-stream-drawer .oc-stream-chip:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--interactive-focus-ring, var(--primary, var(--oc-primary, currentColor))) 65%, transparent);
  outline-offset: 1px;
}
.oc-stream-chip:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.oc-stream-chip[aria-checked="true"],
.oc-stream-chip[aria-pressed="true"] {
  background: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 14%, var(--surface-background, var(--oc-bg, transparent)));
  background-image: none;
  border-color: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 46%, transparent);
  color: var(--primary-text, var(--oc-primary-text, var(--primary, var(--oc-primary, inherit))));
  box-shadow: var(--oc-sdk-lit, none);
  font-weight: 600;
}
.oc-stream-chip[aria-checked="true"]:hover:not(:disabled),
.oc-stream-chip[aria-pressed="true"]:hover:not(:disabled) {
  background: color-mix(in srgb, var(--primary, var(--oc-primary, currentColor)) 20%, var(--surface-background, var(--oc-bg, transparent)));
  background-image: none;
}

@media (max-width: 640px) {
  .oc-stream-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .oc-stream-header-meta {
    margin-left: 0;
    width: 100%;
    justify-content: space-between;
  }
}

@media (pointer: coarse) {
  .oc-stream-trigger {
    height: calc(36rem / 14);
    padding: 0 11px;
  }
  .oc-stream-chip {
    min-height: 36px;
    padding: 0 12px;
  }
  .oc-stream-close {
    width: 36px;
    height: 36px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .oc-stream-trigger,
  .oc-stream-trigger-chevron,
  .oc-stream-chip,
  .oc-stream-close {
    transition: none;
  }
  .oc-stream-spinner {
    animation: none;
    border-color: var(--primary, var(--oc-primary, currentColor));
    opacity: 0.7;
  }
}
`,e.head.append(t)}var gn="http://www.w3.org/2000/svg",An="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",Ss="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",fs="M3 5h5V3.5h3V5h10v2H11v1.5H8V7H3V5zm0 6h11V9.5h3V11h4v2h-4v1.5h-3V13H3v-2zm0 6h3v-1.5h3V17h12v2H9v1.5H6V19H3v-2z",Ts="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z";function hn(e){return{maxSize:e.maxSize,maxFps:e.maxFps,bitRate:e.bitRate,codec:e.codec,jpegQ:e.jpegQ}}var On=0;function Ot(e,t,o){let s=document.createElementNS(gn,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=`calc(${t}rem / 14)`,s.style.height=`calc(${t}rem / 14)`,s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let i=document.createElementNS(gn,"path");return i.setAttribute("d",e),s.append(i),s}function zt(e){return e.avdName||e.model||e.label}function Rn(e){if(e.transport==="tcp")return e.apiLevel?`${e.state} · API ${e.apiLevel} · TCP`:`${e.state} · TCP`;return e.apiLevel?`${e.state} · API ${e.apiLevel}`:e.state}function bn(e,t,o={}){mn(document);let s=document.createElement("div");s.className="oc-bar-wrap";let i=document.createElement("div");i.className="oc-bar-row";let c=document.createElement("div");c.className="oc-slot-device";let l=document.createElement("div");l.className="oc-slot-btn";let E=document.createElement("div");E.className="oc-slot-group";let f=document.createElement("div"),x=document.createElement("div"),G=document.createElement("div");E.append(f,x,G);let W=document.createElement("div");W.className="oc-slot-group";let M=document.createElement("div"),N=document.createElement("div"),g=document.createElement("div"),v=document.createElement("div"),F=document.createElement("div");F.className="oc-slot-stream";let H=document.createElement("div");if(W.append(M,N,g),o.showFrameToggle)W.append(v);W.append(F,H);let z=document.createElement("div");z.className="oc-slot-badge",i.append(c,l,E,W,z);let j=document.createElement("div");j.className="oc-sdk oc-device-drawer",j.style.display="none";let B=document.createElement("div");B.className="oc-device-list",B.setAttribute("role","listbox"),B.setAttribute("aria-label","Android devices");let Ee=`oc-stream-drawer-${++On}`,re=document.createElement("section");re.id=Ee,re.className="oc-sdk oc-stream-drawer",re.setAttribute("aria-label","Stream settings"),re.style.display="none";let Ae=document.createElement("div"),Se=document.createElement("div"),le=document.createElement("div");le.className="oc-extras-row",le.style.display="none";let he=document.createElement("div");he.className="oc-extra-pair";let ae=document.createElement("div");ae.className="oc-extra-field";let p=document.createElement("div");p.className="oc-extra-btn",he.append(ae,p);let _=document.createElement("div");_.className="oc-extra-pair";let Oe=document.createElement("div");Oe.className="oc-extra-field";let Me=document.createElement("div");if(Me.className="oc-extra-btn",_.append(Oe,Me),le.append(he,_),o.inlineDevicePicker){let a=document.createElement("div");a.className="oc-tcp-row",Ae.className="oc-tcp-field",Se.className="oc-tcp-btn",a.append(Ae,Se),j.append(B,a),s.append(i,j,re,le)}else{let a=document.createElement("div");a.className="oc-extra-pair",Ae.className="oc-extra-field",Se.className="oc-extra-btn",a.append(Ae,Se),le.append(a),s.append(i,re,le)}e.append(s);let q=null,Re=!1,X=!1,ie=!1,ce="",Ye="",y="",qe=!1,Z=!1,J=!1,V=!1,be=null,dt="",we=Promise.resolve();async function Rt(a){if(o.onPickDevice)return;let u=await t.host.storage.get("selectedDevice").catch(()=>{return});if(typeof u!=="string")return;let A=ye(a);if(u===a||A&&ye(u)===A)await t.host.storage.delete("selectedDevice").catch(()=>{return})}function ut(a){let u=we.then(async()=>{await a().catch(()=>{return})});return we=u.then(()=>{return},()=>{return}),u}function He(a){let u=we.then(async()=>{let A=await t.host.storage.get("savedTcpTargets").catch(()=>{return}),O=it(A),L=a(O);if(JSON.stringify(L)!==JSON.stringify(O))await t.host.storage.set("savedTcpTargets",L).catch(()=>{return});return L});return we=u.then(()=>{return},()=>{return}),u}t.host.onServiceEvent((a)=>{if(a.topic==="tcp-disconnected"&&a.data&&typeof a.data==="object"){let u=a.data,A=typeof u.normalized==="string"?u.normalized:typeof u.serial==="string"?u.serial:"";if(A)He((O)=>qo(O,A)),Rt(A);t.refresh()}});let xe=(a={})=>{let u=q?.active?.id;return u?{id:u,...a}:a},Xe=(a)=>{if(V=!0,be=null,o.onPickDevice)o.onPickDevice(a);else t.host.storage.set("selectedDevice",a).catch(()=>{return}),t.post("/select",{id:a})},pt=null,de=null,Ie=null,P=null;function $e(a){if(Re===a)return;if(Re=a,le.style.display=Re?"flex":"none",yn.update({variant:Re?"secondary":"ghost"}),Re){if(X)Te(!1);if(ie)r(!1)}o.onExtrasToggle?.(Re)}let bt=(a)=>{if(!X)return;let u=a.target;if(u instanceof Node&&(c.contains(u)||j.contains(u)))return;Te(!1)};function Te(a){if(!o.inlineDevicePicker||X===a)return;if(X=a,j.style.display=X?"flex":"none",de?.setAttribute("aria-expanded",X?"true":"false"),X){if(Re)$e(!1);if(ie)r(!1);document.addEventListener("pointerdown",bt,!0)}else document.removeEventListener("pointerdown",bt,!0);o.onDrawerToggle?.(X)}let Et=(a)=>{if(!ie)return;let u=a.target;if(u instanceof Node&&(F.contains(u)||re.contains(u)))return;r(!1)},_t=(a)=>{if(a.key!=="Escape"||!ie)return;a.preventDefault();let u=document.activeElement,A=u instanceof Node&&re.contains(u);if(r(!1),A)P?.focus()};function r(a){if(ie===a)return;if(ie=a,re.style.display=ie?"flex":"none",P?.setAttribute("aria-expanded",ie?"true":"false"),ie){if(X)Te(!1);if(Re)$e(!1);document.addEventListener("pointerdown",Et,!0),document.addEventListener("keydown",_t,!0)}else document.removeEventListener("pointerdown",Et,!0),document.removeEventListener("keydown",_t,!0);o.onStreamDrawerToggle?.(ie)}if(o.inlineDevicePicker){let a=document.createElement("div");a.className="oc-sdk oc-sdk-select",de=document.createElement("button"),de.type="button",de.className="oc-sdk-trigger",de.setAttribute("aria-haspopup","listbox"),de.setAttribute("aria-expanded","false"),de.setAttribute("aria-label","Select Android device"),Ie=document.createElement("span"),Ie.className="oc-sdk-trigger-value",Ie.dataset.empty="true",Ie.textContent="No devices",de.append(Ie,Ot(An,14,"oc-sdk-trigger-chevron")),a.append(de),c.append(a),de.addEventListener("click",()=>{Te(!X)}),de.addEventListener("keydown",(u)=>{if(u.key==="Escape"&&X)u.preventDefault(),Te(!1);else if(u.key==="ArrowDown"&&!X)u.preventDefault(),Te(!0),(B.querySelector('.oc-sdk-option[aria-selected="true"]')??B.querySelector(".oc-sdk-option"))?.focus()}),B.addEventListener("keydown",(u)=>{let A=[...B.querySelectorAll(".oc-sdk-option")];if(A.length===0)return;let O=A.indexOf(document.activeElement);if(u.key==="ArrowDown")u.preventDefault(),A[(O+1)%A.length]?.focus();else if(u.key==="ArrowUp")u.preventDefault(),A[O<=0?A.length-1:O-1]?.focus();else if(u.key==="Home")u.preventDefault(),A[0]?.focus();else if(u.key==="End")u.preventDefault(),A[A.length-1]?.focus()}),j.addEventListener("keydown",(u)=>{if(u.key==="Escape"&&X)u.preventDefault(),Te(!1),de?.focus()})}else pt=Ao(c,{value:null,options:[],placeholder:"No devices",onChange:Xe});let n=pe(l,{label:"Boot",variant:"outline",size:"xs",onClick:()=>{let a=q?.active;if(!a)return;if(a.state==="off"&&a.avdName){if(!o.onPickDevice)t.host.storage.set("selectedDevice",a.id).catch(()=>{return});t.act("/boot",{id:a.id,avdName:a.avdName})}else if(Zo(a)&&a.serial){if(Z)return;let u=a.serial;if(Z=!0,q)oo(q);(async()=>{try{if((await t.post("/shutdown",{id:a.id})).ok&&a.transport==="tcp")await He((O)=>qo(O,u)),await Rt(u)}finally{if(Z=!1,q)oo(q)}})()}}}),T=pe(f,{label:"Back",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",xe({name:"back"}))}),S=pe(x,{label:"Home",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",xe({name:"home"}))}),k=pe(G,{label:"Recents",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",xe({name:"recents"}))}),U=pe(M,{label:"Rotate",variant:"ghost",size:"xs",onClick:()=>void t.act("/rotate",xe())}),K=pe(N,{label:"Theme",variant:"ghost",size:"xs",onClick:()=>void t.act("/appearance",xe())}),De=pe(g,{label:"Power",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",xe({name:"power"}))}),me=o.showFrameToggle?pe(v,{label:"Frame",variant:"outline",size:"xs",onClick:()=>{let a=!(q?.framed??!0);t.host.storage.set("framed",a).catch(()=>{return}),t.act("/frame",{on:a})}}):null,Ce=Tn({getServerConfig:()=>q?.streamConfig??ht,sendConfig:async(a)=>(await t.post("/stream-config",a)).ok,persistConfig:(a)=>{ut(()=>t.host.storage.set("streamConfig",hn(a)))},onChange:()=>to()});P=document.createElement("button"),P.type="button",P.className="oc-sdk oc-stream-trigger",P.setAttribute("aria-expanded","false"),P.setAttribute("aria-controls",Ee),P.dataset.applying="false";let jt=document.createElement("span");jt.className="oc-stream-spinner",jt.setAttribute("aria-hidden","true");let xt=document.createElement("span");xt.className="oc-stream-trigger-label",xt.textContent=er(ht),P.append(Ot(fs,13,"oc-stream-trigger-icon"),jt,xt,Ot(An,12,"oc-stream-trigger-chevron")),F.append(P);let Qt=document.createElement("div");Qt.className="oc-stream-header";let Jt=document.createElement("div");Jt.className="oc-stream-presets";let Yt=document.createElement("span");Yt.className="oc-stream-presets-label",Yt.textContent="Presets";let St=document.createElement("div");St.className="oc-stream-preset-group",St.setAttribute("role","group"),St.setAttribute("aria-label","Stream presets");let rr=_n.map((a)=>{let u=document.createElement("button");return u.type="button",u.className="oc-stream-chip",u.textContent=a.label,u.title=a.summary,u.setAttribute("aria-pressed","false"),u.addEventListener("click",()=>{Ce.applyPreset(a.id)}),St.append(u),{id:a.id,btn:u}}),ft=document.createElement("span");ft.className="oc-stream-custom-tag",ft.textContent="Custom",ft.style.display="none",Jt.append(Yt,St,ft);let qt=document.createElement("div");qt.className="oc-stream-header-meta";let Ze=document.createElement("span");Ze.className="oc-stream-status",Ze.setAttribute("aria-live","polite"),Ze.dataset.applying="false";let Zt=document.createElement("span");Zt.className="oc-stream-spinner",Zt.setAttribute("aria-hidden","true");let Tt=document.createElement("span");Ze.append(Zt,Tt);let Ve=document.createElement("button");Ve.type="button",Ve.className="oc-stream-close",Ve.setAttribute("aria-label","Close stream settings"),Ve.title="Close (Esc)",Ve.append(Ot(Ts,14)),Ve.addEventListener("click",()=>{r(!1),P?.focus()}),qt.append(Ze,Ve),Qt.append(Jt,qt);let eo=document.createElement("div");eo.className="oc-stream-grid";function mt(a){let u=document.createElement("div");if(u.className="oc-stream-group",a.fullSpan)u.dataset.span="full";let A=document.createElement("div");A.className="oc-stream-group-head";let O=`oc-stream-lbl-${++On}`,L=document.createElement("span");L.id=O,L.className="oc-stream-label",L.textContent=a.label,A.append(L);let I=null;if(a.hint!==void 0)I=document.createElement("span"),I.className="oc-stream-hint",I.textContent=a.hint,A.append(I);let fe=document.createElement("div");fe.className="oc-stream-chips",fe.setAttribute("role","radiogroup"),fe.setAttribute("aria-labelledby",O);let ee=a.options.map((Y,ue)=>{let D=document.createElement("button");D.type="button",D.className="oc-stream-chip",D.setAttribute("role","radio"),D.setAttribute("aria-checked","false"),D.tabIndex=ue===0?0:-1,D.textContent=Y.label;let w=a.optionTitle?.(Y);if(w)D.title=w;return D.addEventListener("click",()=>{a.onSelect(Y.value)}),fe.append(D),{value:Y.value,btn:D}});return fe.addEventListener("keydown",(Y)=>{if(ee.length===0)return;let ue=ee.findIndex((w)=>w.btn===document.activeElement);if(ue===-1)return;let D=-1;if(Y.key==="ArrowRight"||Y.key==="ArrowDown")D=(ue+1)%ee.length;else if(Y.key==="ArrowLeft"||Y.key==="ArrowUp")D=ue<=0?ee.length-1:ue-1;else if(Y.key==="Home")D=0;else if(Y.key==="End")D=ee.length-1;if(D!==-1)Y.preventDefault(),ee[D]?.btn.focus()}),u.append(A,fe),{element:u,hintEl:I,update:(Y)=>{let ue=!1;for(let D of ee){let w=D.value===Y;if(w)ue=!0;D.btn.setAttribute("aria-checked",w?"true":"false"),D.btn.tabIndex=w?0:-1}if(!ue&&ee[0])ee[0].btn.tabIndex=0}}}let nr=mt({label:"Resolution",options:ln,onSelect:(a)=>Ce.applyPatch({maxSize:a})}),sr=mt({label:"Bitrate",options:Bt,onSelect:(a)=>Ce.applyPatch({bitRate:a})}),ar=mt({label:"Frame rate",options:dn,onSelect:(a)=>Ce.applyPatch({maxFps:a})}),Fe=mt({label:"Codec",options:Kt,hint:"WebCodecs on Page · H.265 uses server decode",optionTitle:(a)=>a.value==="h265"?"Compact · server decode on Page":"Hardware WebCodecs decode on Page",onSelect:(a)=>Ce.applyPatch({codec:a})}),ir=mt({label:"Panel JPEG",options:Wt,hint:"Instant · no stream restart",fullSpan:!0,onSelect:(a)=>Ce.applyPatch({jpegQ:a})});eo.append(nr.element,sr.element,ar.element,Fe.element,ir.element),re.append(Qt,eo),P.addEventListener("click",()=>{r(!ie)}),P.addEventListener("keydown",(a)=>{if(a.key==="Escape"&&ie)a.preventDefault(),r(!1);else if(a.key==="ArrowDown"&&!ie)a.preventDefault(),r(!0),rr[0]?.btn.focus()}),re.addEventListener("keydown",(a)=>{if(a.key==="Escape"&&ie)a.preventDefault(),r(!1),P?.focus()});function to(){let a=Ce.getEffectiveConfig(),u=Ce.isApplying(),A=Ce.isRestarting();if(xt.textContent=er(a),P){P.dataset.applying=u?"true":"false";let L=Sn(a,u);P.title=L,P.setAttribute("aria-label",L)}let O=un(a);for(let L of rr)L.btn.setAttribute("aria-pressed",O===L.id?"true":"false");if(ft.style.display=O==="custom"?"":"none",nr.update(a.maxSize),sr.update(a.bitRate),ar.update(a.maxFps),Fe.update(a.codec),ir.update(a.jpegQ),Fe.hintEl)if(a.codec==="h265")Fe.hintEl.textContent="Compact · server decode on Page",Fe.hintEl.dataset.tone="info";else Fe.hintEl.textContent="WebCodecs on Page · H.265 uses server decode",delete Fe.hintEl.dataset.tone;if(Ze.dataset.applying=u?"true":"false",u)Tt.textContent=A?"Restarting stream…":"Updating JPEG…";else if(q?.stream.running&&q.stream.width>0&&q.stream.height>0)Tt.textContent=`${q.stream.width}×${q.stream.height} · ${q.stream.fps} fps`;else if(q?.active?.state==="booted")Tt.textContent="Stream idle";else Tt.textContent="Applies on next stream"}to();let yn=pe(H,{label:o.inlineDevicePicker?"APK / URL":"APK / URL / TCP",variant:"ghost",size:"xs",onClick:()=>$e(!Re)}),et=Oo(z,{label:"idle",tone:"neutral"}),In=gt(ae,{value:"",placeholder:"~/path/to/app-debug.apk",onChange:(a)=>{ce=a}}),Cn=pe(p,{label:"Install APK",variant:"outline",size:"sm",onClick:()=>{if(!ce.trim())return;t.act("/install-apk",xe({apkPath:ce.trim()}))}}),kn=gt(Oe,{value:"",placeholder:"https://... or myapp://deeplink",onChange:(a)=>{Ye=a}}),Un=pe(Me,{label:"Open URL",variant:"outline",size:"sm",onClick:()=>{if(!Ye.trim())return;t.act("/open-url",xe({url:Ye.trim()}))}}),tt=gt(Ae,{value:"",mono:!0,placeholder:"TCP host:port (10.0.0.5:5555)",onChange:(a)=>{y=a,tt.update({value:y,error:void 0})}}),cr=async()=>{if(qe)return;let a=y.trim();if(!a){tt.update({value:y,error:"Enter host:port (e.g. 192.168.1.50:5555)"});return}qe=!0,tt.update({value:y,error:void 0,disabled:!0}),lr.update({loading:!0});try{let u=await t.post("/connect",{address:a,select:!o.onPickDevice});if(!u.ok){tt.update({value:y,error:u.error,disabled:!1});return}let A=u.state.connectedAddress??ye(a);await He((L)=>sn(L,A)),y="",tt.update({value:"",error:void 0,disabled:!1});let O=u.state.connectedId??u.state.connectedAddress;if(o.onPickDevice&&O)o.onPickDevice(O);else if(!o.onPickDevice&&O)V=!0,be=null,t.host.storage.set("selectedDevice",O).catch(()=>{return});if(o.inlineDevicePicker)Te(!1)}finally{qe=!1,tt.update({value:y,disabled:!1}),lr.update({loading:!1})}},lr=pe(Se,{label:"Connect",variant:"outline",size:"sm",onClick:()=>void cr()});Ae.addEventListener("keydown",(a)=>{if(a.key==="Enter"&&!a.isComposing)a.preventDefault(),cr()});let Mn=(a,u)=>{if(!Ie||!de)return;let A=a.devices.find((I)=>I.id===u||I.serial===u)??null,O=A?zt(A):"No devices";if(Ie.textContent!==O)Ie.textContent=O;Ie.dataset.empty=A?"false":"true",de.title=A?`${A.label} (${A.state})`:"No devices";let L=`${u??""}|${a.devices.map((I)=>`${I.id}:${I.state}:${I.apiLevel??""}:${I.transport}:${zt(I)}`).join(",")}`;if(L===dt)return;dt=L;while(B.firstChild)B.removeChild(B.firstChild);if(a.devices.length===0){let I=document.createElement("div");I.className="oc-sdk-popup-empty",I.textContent="No devices detected. Connect a TCP target below.",B.append(I);return}for(let I of a.devices){let fe=I.id===u||I.serial!==null&&I.serial===u,ee=document.createElement("button");ee.type="button",ee.className="oc-sdk-option",ee.setAttribute("role","option"),ee.setAttribute("aria-selected",fe?"true":"false"),ee.dataset.mark="check",ee.title=I.label;let Y=document.createElement("span");Y.className="oc-dev-dot",Y.dataset.state=I.state;let ue=document.createElement("span");ue.className="oc-sdk-option-label",ue.textContent=zt(I);let D=document.createElement("span");D.className="oc-sdk-option-hint",D.textContent=Rn(I);let w=document.createElement("span");w.className="oc-sdk-option-check",w.append(Ot(Ss,14)),ee.append(Y,ue,D,w),ee.addEventListener("click",()=>{if(Te(!1),!fe)Xe(I.id)}),B.append(ee)}},Nn=async(a)=>{if(J)return;J=!0;try{let[u,A,O,L,I]=await Promise.all([t.host.storage.get("streamConfig"),t.host.storage.get("quality"),o.showFrameToggle?t.host.storage.get("framed"):Promise.resolve(void 0),!o.onPickDevice?t.host.storage.get("selectedDevice"):Promise.resolve(void 0),t.host.storage.get("savedTcpTargets")]),fe=fn(u,A);if(fe.config&&!Ce.hasUserEdited()){if(fe.migratedFromLegacy){let ke=fe.config;await ut(async()=>{await t.host.storage.set("streamConfig",hn(ke)),await t.host.storage.delete("quality")})}let w=t.getState()?.streamConfig??a.streamConfig;if(!Ce.hasUserEdited()&&!Qe(fe.config,w))await t.post("/stream-config",fe.config,{silent:!0})}if(o.showFrameToggle&&typeof O==="boolean"&&O!==a.framed)await t.post("/frame",{on:O},{silent:!0});let ee=!1;if(!o.onPickDevice&&typeof L==="string"&&L.length>0&&!V){let w=ct(a.devices,L);if(w){if(ee=!0,w.id!==(a.active?.id??a.selectedId))await t.post("/select",{id:w.id},{silent:!0})}else be=L}let Y=new Set((a.disconnectedTcpTargets??[]).map((w)=>ye(w)).filter(Boolean)),ue=it(I);if(Y.size>0&&ue.some((w)=>Y.has(w)))ue=await He((w)=>w.filter((ke)=>!Y.has(ye(ke))));let D=an(ue,a.devices,Y);if(D.length>0)await Promise.allSettled(D.map(async(w)=>{let ke=await t.post("/connect",{address:w,select:!1},{silent:!0});if(ke.ok&&be&&!V&&!ee){let Pn=t.getState()?.devices??ke.state.devices,ro=ct(Pn,be);if(ro){be=null;let Ln=t.getState()?.active?.id??ke.state.active?.id;if(ro.id!==Ln)await t.post("/select",{id:ro.id},{silent:!0})}}}));if(be&&!V){let w=t.getState()??a,ke=ct(w.devices,be);if(ke&&ke.id!==(w.active?.id??w.selectedId))await t.post("/select",{id:ke.id},{silent:!0})}be=null}catch{}};function oo(a){let u=a.active,A=u?.state==="booting",O=u?.state==="off"&&Boolean(u.avdName),L=Zo(u);n.update({label:L?u?.kind==="emulator"?"Off":"Unplug":A?"Booting…":"Boot",variant:O?"default":"outline",disabled:Z||!O&&!L,loading:Z||A&&!L})}return{isExtrasOpen:()=>Re,isStreamDrawerOpen:()=>ie,update:(a)=>{q=a,Nn(a);let u=a.active?.id??a.selectedId;if(o.inlineDevicePicker)Mn(a,u);else pt?.update({value:u,placeholder:a.devices.length>0?"Select device":"No devices",options:a.devices.map((I)=>({id:I.id,label:zt(I),hint:Rn(I)}))});let A=a.active,O=A?.state==="booted",L=A?.state==="booting";if(oo(a),T.update({disabled:!O}),S.update({disabled:!O}),k.update({disabled:!O}),U.update({disabled:!O}),K.update({disabled:!O,label:a.appearance==="dark"?"Light":"Dark"}),De.update({disabled:!O}),me?.update({variant:a.framed?"secondary":"outline"}),to(),Cn.update({disabled:!O}),Un.update({disabled:!O}),a.agentActive)et.update({label:"Agent",tone:"info"});else if(!a.toolsAvailable.adb)et.update({label:"No adb",tone:"error"});else if(O&&a.stream.running)et.update({label:`${a.stream.fps} fps`,tone:"success"});else if(L)et.update({label:"Booting",tone:"info"});else if(A)et.update({label:A.state,tone:"neutral"});else et.update({label:"None",tone:"neutral"})}}}var vn=document.createElement("style");vn.textContent=It;document.head.append(vn);var or=document.querySelector("#root"),tr=null,xn=0;function lt(e){window.requestAnimationFrame(()=>{let t=Math.max(44,Math.ceil(or.getBoundingClientRect().height));if(t!==xn)xn=t,e.host.setHeight(t)})}var Je=cn({onReady:()=>{if(!tr)tr=bn(or,Je,{showFrameToggle:!1,inlineDevicePicker:!0,onExtrasToggle:()=>lt(Je),onDrawerToggle:()=>lt(Je),onStreamDrawerToggle:()=>lt(Je)}),new ResizeObserver(()=>lt(Je)).observe(or);lt(Je)},onState:(e)=>{tr?.update(e),lt(Je)}});})();
