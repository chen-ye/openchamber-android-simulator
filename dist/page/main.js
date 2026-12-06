(()=>{var Wn=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],zn=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],mr=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,s]of Wn)t.style.setProperty(o,e.tokens[s]);for(let[o,s,a]of zn){let c=e.tokens[a]??"";t.style.setProperty(o,c),t.style.setProperty(s,c)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},so=(e,t)=>{if(mr(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var ao=`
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
`;function io(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(s)=>{let a=s.target===e?t:s.target;if(!(a instanceof Element))return;if(!a.hasAttribute("data-oc-scrolling"))a.setAttribute("data-oc-scrolling","");let c=o.get(a);if(c!==void 0)clearTimeout(c);o.set(a,setTimeout(()=>{o.delete(a),a.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var jn=`(${io.toString()})(document);`;var Jn={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},ce=(e,t)=>`var(--${e}, var(--oc-${Jn[e]}, ${t}))`,ze=ce("surface-background","transparent"),Ct=ce("surface-elevated","transparent"),lt=ce("surface-elevated-foreground","inherit"),Ge=ce("surface-foreground","inherit"),Ee=ce("surface-muted-foreground","gray"),Qn=ce("surface-muted","transparent"),et=ce("interactive-border","currentColor"),Pe=ce("interactive-hover","transparent"),tt=ce("interactive-active","transparent"),co=ce("interactive-selection","transparent"),lo=ce("interactive-selection-foreground","inherit"),We=ce("primary","currentColor"),uo=ce("primary-text","inherit"),po=ce("error-text","inherit"),Yn=ce("font-sans","inherit"),Eo=ce("font-mono","monospace"),hr=ce("radius","9px"),_o=`calc(${hr} - 2px)`,Sr=`calc(${hr} - 4px)`,_e=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,Tr=`background-image: linear-gradient(${Pe}, ${Pe});`,fo=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,mo="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",gr="box-shadow: var(--oc-sdk-lit);",So=`inset 0 0.5px 0 0 ${_e(Ge,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,qn=`
:root {
  --oc-sdk-edge: ${_e(Ge,16)};
  --oc-sdk-field-bg: ${Ct};
  --oc-sdk-raised-bg: ${ze};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${_e(Ge,14)};
  --oc-sdk-field-bg: ${_e(ze,50,Ct)};
  --oc-sdk-raised-bg: ${Ct};
  --oc-sdk-field-lift: ${So};
  --oc-sdk-raised-lift: ${So};
  --oc-sdk-lit: ${So};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,It=(e)=>{let t=ce(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${ce(`${e}-text`,"inherit")}; }`},p=(e)=>`calc(${e}rem / 14)`,Zn=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${p(8)}; height: ${p(32)}; padding: 0 ${p(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${p(6)}; height: ${p(28)}; padding: 0 ${p(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${p(4)}; height: ${p(24)}; padding: 0 ${p(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${p(14)}; height: ${p(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${p(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${p(32)}; padding: 0 ${p(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${p(8)} ${p(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${p(34)}; padding-right: ${p(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${p(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${p(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${p(24)}; height: ${p(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${p(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${p(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${p(28)}; padding: 0 ${p(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${p(2)}; min-width: ${p(160)}; max-width: calc(100vw - ${p(16)}); max-height: min(${p(320)}, calc(100vh - ${p(16)})); overflow: auto; padding: ${p(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${p(2)} ${p(2)} ${p(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${p(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${p(8)}; width: 100%; padding: ${p(6)} ${p(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${p(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${p(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${p(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${p(14)}; height: ${p(14)}; margin-top: ${p(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${p(36)}; height: ${p(20)}; --oc-sdk-thumb-travel: ${p(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${p(2)}; left: ${p(2)}; width: ${p(16)}; height: ${p(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${p(2)}; padding: ${p(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${p(6)}; height: ${p(28)}; padding: 0 ${p(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${p(1)} ${p(6)}; font-size: ${p(11)}; font-weight: 500; line-height: ${p(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${p(8)}; width: 100%; padding: ${p(6)} ${p(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${p(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${p(16)} ${p(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${p(4)}; padding: ${p(40)} ${p(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${p(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${p(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${p(16)}; height: ${p(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${p(12)}; height: ${p(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${p(12)}; padding: ${p(8)} ${p(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${p(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${p(8)}; width: 100%; margin: ${p(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${p(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${p(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${p(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${p(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${p(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${p(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${p(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${p(36)}; height: ${p(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${p(44)}; }
  .oc-sdk-check { min-height: ${p(36)}; padding: ${p(8)} 0; }
}
`,kt=`${qn}
.oc-sdk { color: ${Ge}; font-family: ${Yn}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${Tr} }
.oc-sdk-mono { font-family: ${Eo}; }
.oc-sdk-muted { color: ${Ee}; }
${It("success")}${It("warning")}${It("error")}${It("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${We}; --oc-sdk-tone-text: ${uo}; }

.oc-sdk-btn { border-radius: ${_o}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${Sr}; }
.oc-sdk-btn[data-variant="default"] { color: ${uo}; background: ${_e(We,10,ze)}; border-color: ${_e(We,12)}; ${gr} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${_e(We,16,ze)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${_e(We,22,ze)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Qn}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${Pe}, ${Pe}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${tt}, ${tt}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${lt}; ${mo} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${Pe}, ${Pe}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${tt}, ${tt}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${Pe}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${tt}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${ce("status-error","red")}; color: ${po}; background: ${_e("var(--oc-sdk-tone)",7,ze)}; border-color: ${_e("var(--oc-sdk-tone)",12)}; ${gr} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${_e("var(--oc-sdk-tone)",9,ze)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${_e("var(--oc-sdk-tone)",11,ze)}; box-shadow: none; }

.oc-sdk-field-note { color: ${Ee}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${po}; }
.oc-sdk-input { border-radius: ${_o}; background: var(--oc-sdk-field-bg); color: ${lt}; ${fo("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${Ee}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${Pe}, ${Pe}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${fo(_e(Ge,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${fo(ce("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${Eo}; }

.oc-sdk-search-icon { color: ${Ee}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${We}; }
.oc-sdk-search-clear { border-radius: ${Sr}; color: ${Ee}; }
.oc-sdk-search-clear:hover { background: ${Pe}; color: ${Ge}; }

.oc-sdk-trigger { border-radius: ${_o}; background: var(--oc-sdk-raised-bg); color: ${lt}; ${mo} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${Pe}, ${Pe}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${tt}, ${tt}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${Ee}; }
.oc-sdk-trigger-chevron { color: ${Ee}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${lt}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${Ct}; background-clip: padding-box; color: ${lt}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${Pe}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${co}; color: ${lo}; }
.oc-sdk-option-check { color: ${Ge}; }
.oc-sdk-option[data-destructive="true"] { color: ${po}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${_e(ce("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${Ee}; }
.oc-sdk-popup-empty { color: ${Ee}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${et}; border-radius: 4px; color: ${Ge}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${_e(Ge,60,et)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${et}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${ze}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${We}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Tr} }
.oc-sdk-check-desc { color: ${Ee}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${_e(Ge,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${Ee}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${Ge}; }
.oc-sdk-tab[aria-selected="true"] { color: ${lo}; background: ${co}; border-color: ${et}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${lt}; background: var(--oc-sdk-raised-bg); ${mo} }
.oc-sdk-tab-count { color: ${Ee}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${_e(Ge,6)}; color: ${Ee}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${_e("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${Pe}; }
.oc-sdk-row[aria-selected="true"] { background: ${co}; color: ${lo}; }
.oc-sdk-row-lead { font-family: ${Eo}; color: ${Ee}; }
.oc-sdk-row-sub { color: ${Ee}; }
.oc-sdk-row-meta { color: ${Ee}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${Ee}; }

.oc-sdk-empty-body { color: ${Ee}; }

.oc-sdk-spinner { color: ${Ee}; }
.oc-sdk-spinner-ring { border-color: ${et}; border-top-color: ${We}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${_e("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${Ee}; }

.oc-sdk-separator { color: ${Ee}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${_e(et,40)}; }

.oc-sdk-progress-label { color: ${Ee}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${_e(Ge,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${We}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${ce("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${ce("success-text","inherit")}; }

.oc-sdk-text a { color: ${uo}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${_e(et,60)}; }
`,he=`
${ao}
${Zn}
${kt}`;var Ar="oc-sdk-ui-style",dt=(e)=>{while(e.firstChild)e.removeChild(e.firstChild)},Ae=(e)=>{let t=document.getElementById(Ar);if(t instanceof HTMLStyleElement){if(t.textContent!==e)t.textContent=e;return}io(document);let o=document.createElement("style");o.id=Ar,o.textContent=e,document.head.appendChild(o)},P=(e,t)=>{let o=document.createElement(e);if(t)o.className=t;return o},Ke=(e)=>{let t=P("button",e);return t.type="button",t},be=(e,t)=>{let o=t??"";if(e.textContent!==o)e.textContent=o},je=(e,t,o)=>{if(o===void 0||o===null||o==="")e.removeAttribute(t);else if(e.getAttribute(t)!==o)e.setAttribute(t,o)},Or=(e,t)=>{let o=(s)=>{if(s.target instanceof Node&&e.contains(s.target))return;t()};return document.addEventListener("pointerdown",o,!0),()=>{document.removeEventListener("pointerdown",o,!0)}};var es=()=>{let e=document.createElement("span");return e.className="oc-sdk-spinner-ring",e.setAttribute("aria-hidden","true"),e},Re=(e,t)=>{Ae(he);let o=t,s=Ke("oc-sdk oc-sdk-btn"),a=es(),c=document.createElement("span");s.append(c),e.append(s);let d=()=>{if(s.dataset.variant=o.variant??"default",s.dataset.size=o.size??"default",s.disabled=Boolean(o.disabled)||Boolean(o.loading),s.dataset.loading=o.loading?"true":"false",s.setAttribute("aria-busy",o.loading?"true":"false"),o.loading&&a.parentNode!==s)s.prepend(a);else if(!o.loading&&a.parentNode===s)a.remove();be(c,o.label)},u=()=>{if(o.disabled||o.loading)return;o.onClick()};return s.addEventListener("click",u),d(),{update:(m)=>{o={...o,...m},d()},dispose:()=>{s.removeEventListener("click",u),s.remove()}}};var bt=(e,t)=>{Ae(he);let o=t,s=P("label","oc-sdk oc-sdk-field"),a=P("span","oc-sdk-field-label"),c=o.multiline?P("textarea","oc-sdk-input"):P("input","oc-sdk-input"),d=P("span","oc-sdk-field-note");s.append(a,c,d),e.append(s);let u=()=>{if(be(a,o.label),a.hidden=!o.label,c instanceof HTMLInputElement)c.type=o.password?"password":"text";else c.rows=o.rows??3;if(c.value!==o.value)c.value=o.value;c.disabled=Boolean(o.disabled),je(c,"placeholder",o.placeholder),c.dataset.mono=o.mono?"true":"false";let A=Boolean(o.error);s.dataset.invalid=A?"true":"false",c.setAttribute("aria-invalid",A?"true":"false");let j=o.error??o.helper??"";be(d,j),d.hidden=j===""},m=()=>{o.onChange(c.value)};return c.addEventListener("input",m),u(),{update:(A)=>{o={...o,...A},u()},dispose:()=>{c.removeEventListener("input",m),s.remove()}}};var br="http://www.w3.org/2000/svg",ts={search:"M18.031 16.617l4.283 4.282-1.415 1.415-4.282-4.283A8.96 8.96 0 0 1 11 20c-4.968 0-9-4.032-9-9s4.032-9 9-9 9 4.032 9 9a8.96 8.96 0 0 1-1.969 5.617zm-2.006-.742A6.977 6.977 0 0 0 18 11c0-3.868-3.133-7-7-7-3.868 0-7 3.132-7 7 0 3.867 3.132 7 7 7a6.977 6.977 0 0 0 4.875-1.975l.15-.15z",chevron:"M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",check:"M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",close:"M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z"},ot=(e,t,o)=>{let s=document.createElementNS(br,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=p(t),s.style.height=p(t),s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let a=document.createElementNS(br,"path");return a.setAttribute("d",ts[e]),s.append(a),s};var rt=(e,t="vertical")=>{let[o,s]=t==="vertical"?["ArrowDown","ArrowUp"]:["ArrowRight","ArrowLeft"];if(e.key===o||e.ctrlKey&&e.key.toLowerCase()==="n")return"next";if(e.key===s||e.ctrlKey&&e.key.toLowerCase()==="p")return"previous";if(e.key==="Home")return"first";if(e.key==="End")return"last";return null},ut=(e,t,o)=>{let s=e.filter((m)=>!m.disabled);if(s.length===0)return null;let a=s[0],c=s[s.length-1];if(o==="first"||!a||!c)return a?.id??null;if(o==="last")return c.id;let d=s.findIndex((m)=>m.id===t);if(d===-1)return o==="next"?a.id:c.id;return s[Math.min(s.length-1,Math.max(0,d+(o==="next"?1:-1)))]?.id??null};var Rr=(e,t)=>`${e}-${t??""}`,To=(e,t,o,s)=>{let a=Ke("oc-sdk-option");if(a.id=Rr(e,o.id),a.setAttribute("role",t),a.tabIndex=-1,a.disabled=Boolean(o.disabled),t==="option")a.setAttribute("aria-selected",o.selected?"true":"false");a.dataset.destructive=o.destructive?"true":"false";let c=P("span","oc-sdk-option-label");if(c.textContent=o.label,a.append(c),o.hint){let d=P("span","oc-sdk-option-hint");d.textContent=o.hint,a.append(d)}if(t==="option"){a.dataset.mark="check";let d=P("span","oc-sdk-option-check");d.append(ot("check",14)),a.append(d)}return a.addEventListener("pointerenter",s.hover),a.addEventListener("click",s.pick),a},go=(e,t,o,s)=>{let a=Rr(o,s);for(let c of Array.from(e.children))if(c instanceof HTMLElement&&c.classList.contains("oc-sdk-option"))c.dataset.active=c.id===a?"true":"false";je(t,"aria-activedescendant",s?a:null),e.querySelector('[data-active="true"]')?.scrollIntoView({block:"nearest"})};var os=(e,t)=>{let o=t.getBoundingClientRect();e.style.minWidth=`${Math.round(o.width)}px`,e.style.left=`${Math.round(o.left)}px`,e.style.top=`${Math.round(o.bottom+4)}px`;let s=e.offsetHeight,a=window.innerHeight-o.bottom-8;if(s>a&&o.top-8>a)e.style.top=`${Math.max(8,Math.round(o.top-4-s))}px`;let c=o.left+e.offsetWidth-window.innerWidth+8;if(c>0)e.style.left=`${Math.max(8,Math.round(o.left-c))}px`},ho=(e,t,o,s)=>{e.append(o),os(o,t);let a=Or(e,s),c=()=>{s()},d=(u)=>{if(u.target instanceof Node&&o.contains(u.target))return;s()};return window.addEventListener("resize",c),window.addEventListener("scroll",d,!0),()=>{a(),window.removeEventListener("resize",c),window.removeEventListener("scroll",d,!0),o.remove()}};var yr=(e,t)=>{let o=t.trim().toLowerCase();if(!o)return[...e];return e.filter((s)=>s.label.toLowerCase().includes(o)||s.id.toLowerCase().includes(o))},rs=0,Ao=(e,t)=>{Ae(he);let o=t,s=`oc-sdk-select-${rs+=1}`,a=P("div","oc-sdk oc-sdk-select"),c=P("span","oc-sdk-field-label");c.id=`${s}-label`;let d=Ke("oc-sdk-trigger");d.setAttribute("aria-haspopup","listbox"),d.setAttribute("aria-labelledby",c.id);let u=P("span","oc-sdk-trigger-value");d.append(u,ot("chevron",14,"oc-sdk-trigger-chevron")),a.append(c,d),e.append(a);let m="",A=null,j=null,oe=P("div","oc-sdk oc-sdk-popup"),F=P("div","oc-sdk-popup-search"),G=P("input","oc-sdk-input");G.type="text",G.autocomplete="off",F.append(G);let g=P("div");g.setAttribute("role","listbox"),g.tabIndex=-1,oe.append(g);let L=()=>yr(o.options,o.searchable?m:""),C=()=>o.searchable?G:g,H=(_)=>{A=_,go(g,C(),s,_)},J=()=>{dt(g);let _=L();if(_.length===0){let f=P("div","oc-sdk-popup-empty");f.textContent="No matches",g.append(f)}for(let f of _)g.append(To(s,"option",{...f,selected:f.id===o.value},{hover:()=>H(f.id),pick:()=>de(f.id)}));H(_.some((f)=>f.id===A)?A:_[0]?.id??null)},te=()=>{let _=j;j=null,_?.(),m="",G.value="",d.setAttribute("aria-expanded","false")},B=()=>{if(j||o.disabled)return;if(A=o.value,G.placeholder=o.searchPlaceholder??"Search",o.searchable)oe.prepend(F);else F.remove();J(),j=ho(a,d,oe,te),d.setAttribute("aria-expanded","true"),C().focus()},de=(_)=>{if(te(),d.focus(),_!==o.value)o.onChange(_)},X=()=>{if(j)te();else B()},fe=(_)=>{if(!j&&rt(_))_.preventDefault(),B()},ue=(_)=>{let f=rt(_);if(f)_.preventDefault(),H(ut(L(),A,f));else if(_.key==="Enter"){if(_.preventDefault(),A)de(A)}else if(_.key==="Escape")_.preventDefault(),te(),d.focus();else if(o.searchable&&_.target!==G&&_.key.length===1&&!_.ctrlKey&&!_.metaKey)G.focus()},Q=()=>{m=G.value,J()},Oe=(_)=>{if(j&&!(_.relatedTarget instanceof Node&&a.contains(_.relatedTarget)))te()},se=()=>{be(c,o.label),c.hidden=!o.label;let _=o.options.find((f)=>f.id===o.value);if(be(u,_?.label??o.placeholder??"Select"),u.dataset.empty=_?"false":"true",d.disabled=Boolean(o.disabled),j)J()};return d.addEventListener("click",X),d.addEventListener("keydown",fe),oe.addEventListener("keydown",ue),G.addEventListener("input",Q),a.addEventListener("focusout",Oe),se(),{update:(_)=>{o={...o,..._},se()},dispose:()=>{te(),d.removeEventListener("click",X),d.removeEventListener("keydown",fe),oe.removeEventListener("keydown",ue),G.removeEventListener("input",Q),a.removeEventListener("focusout",Oe),a.remove()}}};var Oo=(e,t)=>{je(e,"data-tone",t&&t!=="neutral"?t:null)},bo=(e,t)=>{Ae(he);let o=t,s=P("span","oc-sdk oc-sdk-badge");e.append(s);let a=()=>{be(s,o.label),Oo(s,o.tone)};return a(),{update:(c)=>{o={...o,...c},a()},dispose:()=>{s.remove()}}};var Ro=(e,t)=>{Ae(he);let o=t,s=P("div","oc-sdk oc-sdk-empty"),a=P("h2","oc-sdk-empty-title"),c=P("p","oc-sdk-empty-body"),d=P("div","oc-sdk-empty-action");s.append(a,c,d),e.append(s);let u=null,m=()=>{if(be(a,o.title),be(c,o.body),c.hidden=!o.body,d.hidden=!o.action,!o.action){u?.dispose(),u=null;return}let A={label:o.action.label,onClick:o.action.onClick};if(u)u.update(A);else u=Re(d,{...A,variant:"outline",size:"sm"})};return m(),{update:(A)=>{o={...o,...A},m()},dispose:()=>{u?.dispose(),u=null,s.remove()}}};var v="openchamber.sdk",I=1;var yo=128,xo=65536;var Mt=128;var Ut=65536;var vo=8000,Io=192000,Co=120000;var xr=(e)=>{let t=[],o=0,s=0;return{push:(a)=>{t.push(a),s+=a.length;while(s-o>e&&t.length>1){let c=t.shift();s-=c?.length??0,o=0}},pull:(a)=>{let c=0;while(c<a.length&&t.length>0){let d=t[0],u=Math.min(a.length-c,d.length-o);if(a.set(d.subarray(o,o+u),c),c+=u,o+=u,o>=d.length)t.shift(),s-=d.length,o=0}a.fill(0,c)},clear:()=>{t.length=0,o=0,s=0},get size(){return s-o}}};var kr=/^[a-z][a-z0-9-]{0,39}$/;var vr=(e)=>Object(e)===e&&!Array.isArray(e),ko=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),Ir=(e)=>String(e)===e&&e.length>=1&&e.length<=60,Cr=(e)=>String(e)===e&&e.length>=1&&e.length<=80,Mr=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!vr(o)||!kr.test(o.id)||!Ir(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!ko(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!ko(o,["kind","id","label","value","options","disabled"]))return!1;if(!Cr(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let s=new Set;for(let a of o.options){if(!vr(a)||!ko(a,["value","label"])||!Cr(a.value)||!Ir(a.label)||s.has(a.value))return!1;s.add(a.value)}if(!s.has(o.value))return!1}return!0};var Ur=["{id}","{segment}","{segments+}"];var Vi=new Set(Ur);var Nr=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var zi=new Set(Nr);var Nt=20000000,wt=256;var Mo=(e)=>("bytes"in e)?e.bytes.byteLength:e.content.length,wr=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var Pr=/^[A-Za-z0-9_-]{1,80}$/;var Lr=["left","right","top","bottom"];var Dr=(e,t=0,o={remaining:16000})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let a of s)if(!Dr(a,t+1,o))return!1;return!0},Uo=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(Uo);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(Uo)}return String(e)===e||Number.isFinite(e)},No=(e)=>{try{if(String(e.id)!==e.id||!Pr.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!Lr.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Dr(e.data)||!Uo(e.data))return!1;return JSON.stringify(e.data).length<=16000}catch{return!1}};var Gr=/^[0-9a-f]{7,64}$/i,Hr=(e)=>Gr.test(e),wo=255,Xr=(e,t,o)=>({openSurface:(s,a)=>e({channel:v,v:I,type:"open-surface",id:t(),payload:a===void 0?{surfaceId:s}:{surfaceId:s,options:a}}),openCommit:(s)=>Hr(s)?e({channel:v,v:I,type:"open-commit",id:t(),payload:{sha:s}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:s})=>{let a=s.trim();if(!a||a.length>wo)return o(`Base must contain 1 to ${wo} characters.`);return e({channel:v,v:I,type:"open-walkthrough",id:t(),payload:{base:a}})}});var Lo=2000;var Vr=["file","directory","other","missing"],Do=(e)=>Boolean(e&&"sessionId"in e),Go=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var Pt=500,Lt=32000,Fr=16000,Br=128,Kr=200,Dt=2000,Wr=16000,zr=80,jr=200,Jr=16000;var Qr=2000;var Ho=20000,Gt=1024,Ht=2000000;var Xt=64000,$t=8000,Xo=4000;var $o=960000;var Yr=999,qr=1e4,Rt=500,Zr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],en=["stopped","starting","ready","failed"],Es=new Set(Zr),tn=(e)=>Es.has(e),on=(e)=>e&&tn(e)?e:"HOST_REJECTED",pt=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(pt);if(Object(e)===e)return Object.values(e).every(pt);return!1},rn=(e)=>pt(e)&&JSON.stringify(e).length<=Jr,$r=(e)=>e?.trim().slice(0,jr)??"",nt=(e)=>{let t=e.id.trim().slice(0,Br),o=e.title.trim().slice(0,Kr),s=e.url.trim().slice(0,Dt),a=e.text?.trim().slice(0,Wr),c=e.author?.trim().slice(0,zr),d=e.kind==="pull"?"pull":"issue",u={providerId:e.providerId.trim(),id:t,title:o||t,url:s,kind:d};if(a)u.text=a;if(c)u.author=c;if(d==="pull"){let m=$r(e.branches?.head),A=$r(e.branches?.base);if(m&&A)u.branches={head:m,base:A}}if(rn(e.data))u.data=e.data;return u},Vo=(e)=>{let t=nt(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},Fo=(e)=>{let t={text:e.text.trim().slice(0,Fr)};if(e.send)t.send=!0;return t},Bo=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(Yr,Math.max(0,Math.round(e)))},Ko=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(qr,Math.max(0,Math.ceil(e)))};var Et=(e)=>e.length>0&&e.length<=Gt&&!e.includes("\x00")&&!e.includes("\\");var Vt=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>Qr)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},_s=new Set(en),Wo=(e)=>Boolean(e&&"status"in e&&_s.has(String(e.status))&&!("body"in e)),Ft=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),zo=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),jo=(e)=>Boolean(e&&"written"in e&&e.written===!0),Jo=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),fs=new Set(Vr),Qo=(e)=>Boolean(e&&"kind"in e&&"size"in e&&fs.has(String(e.kind))&&Number.isFinite(e.size)),Yo=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),ms=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),Ss=(e)=>Object(e)===e?e:null,Po=(e)=>String(e)===e&&e.length>0,Ts=(e)=>{if(!Po(e.id))return null;if(e.ok===!0){let t={channel:v,v:I,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&Po(e.error))return{channel:v,v:I,type:"result",id:e.id,ok:!1,error:e.error,code:on(Po(e.code)?e.code:void 0)};return null},qo=(e)=>{let t=Ss(e);if(!t||t.channel!==v||t.v!==I)return null;if(t.type==="result")return Ts(t);if(!ms.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var nn=(e,t,o,s)=>{let a={channel:v,v:I},c=(u)=>u!==void 0&&(!u.trim()||u.length>1024),d=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(u)=>{if(c(u.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(u.sessionId!==void 0&&!s())return d();return e({...a,type:"session-link",id:t(),payload:{...nt(u),sessionId:u.sessionId}})},sessionUnlink:({url:u,sessionId:m})=>{if(c(m))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!s())return d();let A=u.trim().slice(0,Dt);if(!A)return o("BAD_PATH","A link URL is required.");return e({...a,type:"session-unlink",id:t(),payload:{url:A,sessionId:m}})}}};var sn=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),s=String(t.dataUrl),a=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&s===t.dataUrl&&s.startsWith("data:")&&(a===null||a===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),s=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(s===null||s===t.color)}return!1};var an=(e,t,o,s)=>{let a={channel:v,v:I},c=async(d)=>{if(d.kind!=="projects")o(d.projectId);let u=await e({...a,type:"workspace-read",id:t(),payload:d});if(!u||!("kind"in u)||!("state"in u)||u.kind!==d.kind)return s("Host did not return workspace data.");return u};return{listProjects:async()=>{let d=await c({kind:"projects"});if(d.kind!=="projects")return s("Expected projects.");return d},getProjectIcon:async(d)=>{o(d);let u=await e({...a,type:"project-icon",id:t(),payload:{projectId:d}});if(!sn(u))return s("Host did not return a project icon.");return u},listWorktrees:async(d)=>{let u=await c({kind:"worktrees",projectId:d});if(u.kind!=="worktrees")return s("Expected worktrees.");return u},listSessions:async(d)=>{let u=await c({kind:"sessions",projectId:d});if(u.kind!=="sessions")return s("Expected sessions.");return u}}};var cn=(e)=>("key"in e)&&("metaKey"in e)&&("ctrlKey"in e),gs=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s";class O extends Error{code;constructor(e,t){super(t);this.name="HostRequestError",this.code=e}}var ln=()=>Promise.reject(new O("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Bt=()=>Promise.reject(new O("BAD_PATH",`File path must be 1 to ${Gt} characters without NUL or backslash.`)),Kt=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new O("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},R=(e)=>(e.value+=1,`oc-${e.value}`),Zo=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new O("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((r)=>r===t.parent),s=e.requestTimeoutMs??Ho,a=new Set,c=new Set,d=new Set,u=new Set,m=new Set,A=new Set,j=new Set,oe=new Set,F=new Set,G=new Set,g=new Set,L=new Set,C=[],H=null,J=null,te=new Set,B=new Set,de=null,X=null,fe=!1,ue=new Map,Q=new Map,Oe=new Map,se=!1,_={value:0},f=null,ye=null,Le=!1,Y=!1,me=null,K=null,ie=(r)=>{if(!r)return null;return{sessionId:r.id,phase:r.busy?"started":"completed"}},k=(r)=>{t.parent.postMessage(r,"*")},Be=()=>{if(se||t.parent===t||L.size===0||f?.features?.lateGenerateResults!==!0)return;k({channel:v,v:I,type:"generate-late-listen"})},U=(r,n)=>{for(let S of r)try{S(n)}catch(T){console.error(T)}},$e=(r)=>{if(!(r instanceof MessageEvent))return;if(!o(r.source))return;let n=qo(r.data);if(!n)return;if(n.type==="workspace"){let T=Q.get(n.payload.subscriptionId);if(T)U([T],n.payload.snapshot);return}if(n.type==="shells"){let T=Oe.get(n.payload.subscriptionId);if(T)U([T],n.payload.snapshot);return}if(n.type==="microphone-audio"){K?.queue.push(n.payload.samples);return}if(n.type==="microphone-ended"){let T=K;if(!T)return;K=null,T.release(),U(T.endedListeners,n.payload.reason);return}if(n.type==="ready"){if(f=n.payload,ye=ie(n.payload.session),U(a,n.payload),U(c,n.payload.directory),U(d,n.payload.session),ye)U(u,ye);if(U(m,n.payload.connection),U(A,n.payload.settings),U(j,n.payload.item),n.payload.block)U(oe,n.payload.block);Be();return}if(n.type==="service-event"){U(F,n.payload);return}if(n.type==="generate-late"){if(L.size===0)C.push(n.payload);else U(L,n.payload);return}if(n.type==="directory"){if(f)f={...f,directory:n.payload.directory};U(c,n.payload.directory);return}if(n.type==="session"){if(f)f={...f,session:n.payload.session};if(!n.payload.session)ye=null;else if(ye?.sessionId!==n.payload.session.id)ye=ie(n.payload.session);U(d,n.payload.session);return}if(n.type==="session-lifecycle"){ye=n.payload,U(u,n.payload);return}if(n.type==="connection"){if(f)f={...f,connection:n.payload.connection};U(m,n.payload.connection);return}if(n.type==="settings"){if(f)f={...f,settings:n.payload.settings};U(A,n.payload.settings);return}if(n.type==="item"){if(f)f={...f,item:n.payload.item};U(j,n.payload.item);let T=r.ports[0];T?.postMessage(null),T?.close();return}if(n.type==="status-control-event"){U(G,n.payload);return}if(n.type==="popover-closed"){U(g,n.payload);return}if(n.type==="action"){let T=(w)=>{if(!se)k({channel:v,v:I,type:"action-result",id:n.id,payload:w})},D=J;if(!D){T({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>D(n.payload)).then(()=>T({ok:!0}),(w)=>{let W=(w instanceof Error?w.message:String(w)).trim();T({ok:!1,error:(W||"Action failed.").slice(0,Rt)})});return}if(n.type==="file-open"){let T=n.payload;if(X&&wr(X,T))return;X=T,U(te,n.payload);return}if(n.type==="file-saved"){U(B,n.payload.version);return}if(n.type==="file-snapshot"){let T=(W)=>{if(!se)k({channel:v,v:I,type:"file-snapshot-result",id:n.id,payload:W})},D=(W)=>T({error:(W.trim()||"Could not read the edited file.").slice(0,Rt)}),w=de;if(!w){D("This extension does not edit files.");return}Promise.resolve().then(()=>w(n.payload.purpose)).then((W)=>{if(Mo(W)>Nt){D(`The file is over ${Nt} ${"bytes"in W?"bytes":"characters"}.`);return}if(W.version.length>wt){D(`The snapshot version is over ${wt} characters.`);return}T({snapshot:"bytes"in W?{bytes:W.bytes,version:W.version}:{content:W.content,version:W.version}})},(W)=>D(W instanceof Error?W.message:String(W)));return}if(n.type==="resolve"){let T=(w)=>{k({channel:v,v:I,type:"resolve-result",id:n.id,payload:w})},D=H;if(!D){T({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>D(n.payload)).then((w)=>T({item:w?nt(w):null}),(w)=>{let W=(w instanceof Error?w.message:String(w)).trim();T({error:(W||"Command failed.").slice(0,Rt)})});return}let S=ue.get(n.id);if(!S)return;if(clearTimeout(S.timer),ue.delete(n.id),n.ok){S.resolve(n.payload);return}S.reject(new O(n.code,n.error))};t.addEventListener("message",$e),k({channel:v,v:I,type:"hello"});let ae=(r,n=s)=>{if(se||t.parent===t)return Promise.reject(new O("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((S,T)=>{let D=setTimeout(()=>{ue.delete(r.id),T(new O("HOST_TIMEOUT","Host did not answer in time."))},n);ue.set(r.id,{resolve:S,reject:T,timer:D}),k(r)})},re=(r)=>ae(r).then(()=>{return}),q={channel:v,v:I},Ie=(r)=>{if(!se&&t.parent!==t)k(r)},we=()=>Ie({...q,type:"file-save"}),De=()=>{if(!se&&t.parent!==t)k({...q,type:"microphone-close",id:R(_)})},Ve=async()=>{if(K)throw new O("HOST_REJECTED","The microphone is already open in this frame.");if(f?.features?.microphone!==!0)throw new O("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let r=globalThis.AudioContext;if(typeof r!=="function")throw new O("UNSUPPORTED","This frame has no Web Audio.");let n=new r;if(n.sampleRate<vo||n.sampleRate>Io)throw n.close().catch(()=>{return}),new O("UNSUPPORTED",`Audio at ${n.sampleRate} Hz is not supported.`);let S=n.state==="suspended"?n.resume().catch(()=>{return}):void 0,T=xr(Math.round(n.sampleRate/4)),D=n.createScriptProcessor(1024,1,1);D.onaudioprocess=(xe)=>T.pull(xe.outputBuffer.getChannelData(0));let w=n.createMediaStreamDestination();D.connect(w);let W=new Set,Me={queue:T,endedListeners:W,release:()=>{D.onaudioprocess=null,D.disconnect(),T.clear();for(let xe of w.stream.getTracks())xe.stop();n.close().catch(()=>{return})}};K=Me;try{let xe=await ae({...q,type:"microphone-open",id:R(_),payload:{sampleRate:n.sampleRate}},Co);if(!xe||!("opened"in xe)||xe.opened!==!0)throw new O("HOST_REJECTED","Host did not open the microphone.");if(await S,K!==Me)throw new O("DISCONNECTED","The microphone closed while it was opening.")}catch(xe){if(K===Me)K=null;throw Me.release(),De(),xe}return{stream:w.stream,close:()=>{if(K!==Me)return;K=null,Me.release(),De()},onEnded:(xe)=>(W.add(xe),()=>{W.delete(xe)})}},Je=(r)=>{if(!cn(r)||!gs(r))return;r.preventDefault(),we()},Xe=(r)=>{if(!cn(r)||r.key!=="Escape"||f?.surface!=="popover"||!f.popover)return;r.preventDefault(),M(f.popover.id,"escape").catch(()=>{return})},Ce=()=>{let r=f?.surface==="popover"?f.popover:void 0;if(!r)return;let n=Le||Y;if(me===n)return;me=n,N(r.id,n).catch(()=>{return})},ge=()=>{if(f?.surface!=="popover"||Le)return;Le=!0,Ce()},Ye=(r)=>{if(f?.surface!=="popover"||r.relatedTarget!==null||!Le)return;Le=!1,Ce()},Se=()=>{if(f?.surface!=="popover"||Y)return;Y=!0,Ce()},ke=()=>{if(f?.surface!=="popover"||!Y)return;Y=!1,Ce()},V=(r,n=1024)=>{if(!r.trim()||r.length>n)throw new O("HOST_REJECTED",`Identity must contain 1 to ${n} characters.`)},l=async(r,n)=>{if(r.kind!=="projects")V(r.projectId);let S=R(_);Q.set(S,n);try{await re({...q,type:"workspace-subscribe",id:R(_),payload:{subscriptionId:S,query:r}})}catch(T){if(Q.delete(S),!se)k({...q,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:S}});throw T}return()=>{if(!Q.delete(S)||se)return;k({...q,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:S}})}},h=async(r,n)=>{if(r.kind==="session")V(r.sessionId);if(r.kind==="project")V(r.projectId);let S=R(_);Oe.set(S,n);try{await re({...q,type:"shells-subscribe",id:R(_),payload:{subscriptionId:S,scope:r}})}catch(T){if(Oe.delete(S),!se)k({...q,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:S}});throw T}return()=>{if(!Oe.delete(S)||se)return;k({...q,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:S}})}},y=async(r)=>{if("key"in r&&(r.key.length===0||r.key.length>yo))throw new O("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(r.op==="set"&&!pt(r.value))throw new O("HOST_REJECTED","Storage values must be JSON.");if(r.op==="set"&&new TextEncoder().encode(JSON.stringify(r.value)).length>xo)throw new O("HOST_REJECTED","Storage value exceeds 64 KiB.");if(r.scope==="device"&&f?.features?.deviceStorage!==!0)throw new O("UNSUPPORTED","This host does not support device storage.");let n=await ae({...q,type:"storage",id:R(_),payload:r});if(!n||!("storage"in n)||n.op!==r.op)throw new O("HOST_REJECTED","Host did not return storage data.");return n},M=(r,n)=>f?.features?.popovers!==!0&&!(f?.surface==="popover"&&f.popover?.id===r)?Promise.reject(new O("UNSUPPORTED","This host does not support popovers.")):re({...q,type:"popover-close",id:R(_),payload:n?{id:r,reason:n}:{id:r}}),N=(r,n)=>f?.features?.popovers!==!0&&!(f?.surface==="popover"&&f.popover?.id===r)?Promise.reject(new O("UNSUPPORTED","This host does not support popovers.")):re({...q,type:"popover-anchor",id:R(_),payload:{id:r,active:n}});return t.addEventListener("keydown",Xe,!0),t.addEventListener("pointerover",ge),t.addEventListener("pointermove",ge),t.addEventListener("pointerout",Ye),t.addEventListener("focus",Se),t.addEventListener("blur",ke),{onAction:(r)=>(J=r,()=>{if(J===r)J=null}),...an(ae,()=>R(_),V,(r)=>Promise.reject(new O("HOST_REJECTED",r))),onProjects:(r)=>l({kind:"projects"},(n)=>{if(n.kind==="projects")r(n)}),onWorktrees:(r,n)=>l({kind:"worktrees",projectId:r},(S)=>{if(S.kind==="worktrees")n(S)}),onSessions:(r,n)=>l({kind:"sessions",projectId:r},(S)=>{if(S.kind==="sessions")n(S)}),onRunningShells:(r,n)=>h(r,n),readShellOutput:async(r,n)=>{V(r,Mt);let S=n?.cursor;if(S!==void 0&&(!Number.isInteger(S)||S<0))throw new O("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let T=n?.tailBytes;if(T!==void 0&&(!Number.isInteger(T)||T<1||T>Ut))throw new O("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Ut}.`);let w=await ae({...q,type:"shell-output",id:R(_),payload:{shellId:r,cursor:S,tailBytes:T}});if(!w||typeof w.output!=="string"||!Number.isFinite(w.cursor))throw new O("HOST_REJECTED","Host did not return shell output.");return w},stopShell:async(r)=>{if(V(r,Mt),(await ae({...q,type:"shell-stop",id:R(_),payload:{shellId:r}}))?.stopped!==!0)throw new O("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(r,n)=>{V(r),await re({...q,type:"open-session",id:R(_),payload:{sessionId:r,messageId:n?.messageId}})},storage:{get:async(r,n)=>{let S=Kt(n),T={op:"get",key:r};if(S)T.scope=S;let D=await y(T);return D.op==="get"&&D.found?D.value:void 0},set:async(r,n,S)=>{let T=Kt(S),D={op:"set",key:r,value:n};if(T)D.scope=T;await y(D)},delete:async(r,n)=>{let S=Kt(n),T={op:"delete",key:r};if(S)T.scope=S;await y(T)},keys:async(r)=>{let n=Kt(r),S={op:"keys"};if(n)S.scope=n;let T=await y(S);if(T.op!=="keys")throw new O("HOST_REJECTED","Expected storage keys.");return T.keys}},onReady:(r)=>{if(a.add(r),f)r(f);return()=>{a.delete(r)}},onDirectory:(r)=>{if(c.add(r),f)r(f.directory);return()=>{c.delete(r)}},onSession:(r)=>{if(d.add(r),f)r(f.session);return()=>{d.delete(r)}},onSessionLifecycle:(r)=>{if(u.add(r),ye)r(ye);return()=>{u.delete(r)}},onConnection:(r)=>{if(m.add(r),f)r(f.connection);return()=>{m.delete(r)}},onSettings:(r)=>{if(A.add(r),f)r(f.settings);return()=>{A.delete(r)}},onItem:(r)=>{if(j.add(r),f)r(f.item);return()=>{j.delete(r)}},onBlock:(r)=>{if(oe.add(r),f?.block)r(f.block);return()=>{oe.delete(r)}},onServiceEvent:(r)=>(F.add(r),()=>{F.delete(r)}),onStatusControl:(r)=>(G.add(r),()=>{G.delete(r)}),onPopoverClosed:(r)=>(g.add(r),()=>{g.delete(r)}),setStatusControls:(r)=>{if(f?.features?.statusControls!==!0)return Promise.reject(new O("UNSUPPORTED","This host does not support status controls."));if(!Mr(r))return Promise.reject(new O("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return re({...q,type:"status-controls",id:R(_),payload:{controls:r}})},openPopover:(r)=>{if(f?.features?.popovers!==!0)return Promise.reject(new O("UNSUPPORTED","This host does not support popovers."));if(!No(r))return Promise.reject(new O("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return re({...q,type:"popover-open",id:R(_),payload:r})},closePopover:M,setPopoverAnchorActive:N,onResolve:(r)=>(H=r,()=>{if(H===r)H=null}),toast:(r)=>{let n=r.message.trim();if(!n||n.length>Pt)return Promise.reject(new O("HOST_REJECTED",`Toast message must contain 1 to ${Pt} characters.`));if(r.copy&&r.copy!==!0&&(!r.copy.text.length||r.copy.text.length>Lt))return Promise.reject(new O("HOST_REJECTED",`Toast copy text must contain 1 to ${Lt} characters.`));return re({channel:v,v:I,type:"toast",id:R(_),payload:{...r,message:n}})},openUrl:(r)=>re({channel:v,v:I,type:"open-url",id:R(_),payload:{url:r}}),...Xr(re,()=>R(_),(r)=>Promise.reject(new O("HOST_REJECTED",r))),answerBlock:(r)=>re({channel:v,v:I,type:"block-answer",id:R(_),payload:{text:r.trim().slice(0,Lo)}}),writeClipboard:(r)=>re({channel:v,v:I,type:"clipboard-write",id:R(_),payload:{text:r}}),compose:(r)=>re({channel:v,v:I,type:"compose",id:R(_),payload:r}),attach:(r)=>re({channel:v,v:I,type:"attach",id:R(_),payload:nt(r)}),startSession:async(r)=>{if(r.projectId!==void 0)V(r.projectId);let n=r.worktree;if(n&&n!==!0)if(n.kind==="existing")V(n.directory);else{if(n.name!==void 0)V(n.name,200);if(n.baseBranch!==void 0)V(n.baseBranch,200)}let S=await ae({channel:v,v:I,type:"start-session",id:R(_),payload:Vo(r)},e.requestTimeoutMs??180000);if(!Do(S))throw new O("HOST_REJECTED","Host did not return a session.");return S},prompt:(r)=>ae({channel:v,v:I,type:"prompt",id:R(_),payload:Fo(r)}).then((n)=>{if(!Go(n))throw new O("HOST_REJECTED","Host did not return a prompt result.");return n}),...nn(re,()=>R(_),(r,n)=>Promise.reject(new O(r,n)),()=>f?.features?.sessionLinks===!0),close:()=>re({channel:v,v:I,type:"close",id:R(_)}),oauthStart:()=>re({channel:v,v:I,type:"oauth-start",id:R(_)}),oauthDisconnect:()=>re({channel:v,v:I,type:"oauth-disconnect",id:R(_)}),request:(r)=>(Vt(r.path)?ae({channel:v,v:I,type:"request",id:R(_),payload:r}):ln()).then((n)=>{if(!Ft(n))throw new O("HOST_REJECTED","Host request result was empty.");return n}),serviceRequest:(r)=>(Vt(r.path)?ae({channel:v,v:I,type:"service-request",id:R(_),payload:r}):ln()).then((n)=>{if(!Ft(n))throw new O("HOST_REJECTED","Host service request result was empty.");return n}),serviceStatus:()=>ae({channel:v,v:I,type:"service-status",id:R(_)}).then((r)=>{if(!Wo(r))throw new O("HOST_REJECTED","Host did not return service status.");return r}),readFile:(r)=>(Et(r)?ae({channel:v,v:I,type:"file-read",id:R(_),payload:{path:r}}):Bt()).then((n)=>{if(!zo(n))throw new O("HOST_REJECTED","Host did not return file content.");return n}),writeFile:(r,n)=>{if(!Et(r))return Bt();if(n.length>Ht)return Promise.reject(new O("FILE_TOO_LARGE",`Content is over ${Ht} characters.`));return ae({channel:v,v:I,type:"file-write",id:R(_),payload:{path:r,content:n}}).then((S)=>{if(!jo(S))throw new O("HOST_REJECTED","Host did not confirm the write.");return S})},listDir:(r)=>(Et(r)?ae({channel:v,v:I,type:"file-list",id:R(_),payload:{path:r}}):Bt()).then((n)=>{if(!Jo(n))throw new O("HOST_REJECTED","Host did not return directory entries.");return n}),stat:(r)=>(Et(r)?ae({channel:v,v:I,type:"file-stat",id:R(_),payload:{path:r}}):Bt()).then((n)=>{if(!Qo(n))throw new O("HOST_REJECTED","Host did not return file status.");return n}),generate:(r)=>{let n=r.prompt.trim(),S=r.system?.trim();if(n.length===0||n.length>Xt)return Promise.reject(new O("HOST_REJECTED",`Prompt must be 1 to ${Xt} characters.`));if(S!==void 0&&(S.length===0||S.length>$t))return Promise.reject(new O("HOST_REJECTED",`System prompt must be 1 to ${$t} characters.`));let T=r.maxOutputTokens===void 0?void 0:Math.min(Xo,Math.max(1,Math.floor(r.maxOutputTokens)));if(T!==void 0&&!Number.isFinite(T))return Promise.reject(new O("HOST_REJECTED","maxOutputTokens must be a number."));let D={prompt:n};if(S!==void 0)D.system=S;if(T!==void 0)D.maxOutputTokens=T;return ae({channel:v,v:I,type:"generate",id:R(_),payload:D},e.requestTimeoutMs??$o).then((w)=>{if(!Yo(w))throw new O("HOST_REJECTED","Host did not return generated text.");return w})},onLateGenerateResult:(r)=>{L.add(r);for(let n of C.splice(0))U([r],n);return Be(),()=>{L.delete(r)}},openMicrophone:Ve,setBadge:(r)=>re({channel:v,v:I,type:"badge",id:R(_),payload:{count:Bo(r)}}),setHeight:(r)=>re({channel:v,v:I,type:"resize",id:R(_),payload:{height:Ko(r)}}),onFileOpen:(r)=>{if(te.add(r),!fe)fe=!0,t.addEventListener("keydown",Je,!0);if(X)r(X);return()=>{te.delete(r)}},onFileSnapshot:(r)=>(de=r,()=>{if(de===r)de=null}),onFileSaved:(r)=>(B.add(r),()=>{B.delete(r)}),reportFileChange:(r)=>Ie({...q,type:"file-change",payload:{dirty:r.dirty,edited:r.edited}}),requestFileSave:we,reportFileUnsupported:()=>Ie({...q,type:"file-unsupported"}),dispose:()=>{for(let r of Q.keys())k({...q,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:r}});Q.clear();for(let r of Oe.keys())k({...q,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:r}});if(Oe.clear(),K)De(),K.release(),K=null;if(se=!0,H=null,J=null,de=null,te.clear(),B.clear(),fe)t.removeEventListener("keydown",Je,!0);t.removeEventListener("message",$e),t.removeEventListener("keydown",Xe,!0),t.removeEventListener("pointerover",ge),t.removeEventListener("pointermove",ge),t.removeEventListener("pointerout",Ye),t.removeEventListener("focus",Se),t.removeEventListener("blur",ke);for(let r of ue.values())clearTimeout(r.timer),r.reject(new O("HOST_UNAVAILABLE","Host client was disposed."));ue.clear(),a.clear(),c.clear(),d.clear(),u.clear(),m.clear(),A.clear(),j.clear(),oe.clear(),F.clear(),G.clear(),g.clear(),L.clear(),C.length=0}}};var dn=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Oc=new Set(dn);var un=["none","agent","user"];var Rc=new Set(un);function He(e){let t=e.trim();if(!t)return"";if(t.startsWith("["))return t.includes("]:")?t:`${t}:5555`;if((t.match(/:/g)??[]).length===0)return`${t}:5555`;return t}function _t(e){if(!Array.isArray(e))return[];let t=new Set,o=[];for(let s of e){if(typeof s!=="string")continue;let a=He(s);if(!a||t.has(a))continue;t.add(a),o.push(a)}return o}function pn(e,t){let o=He(t);if(!o)return[...e];let s=_t(e);if(!s.includes(o))s.push(o);return s}function er(e,t){let o=t.trim(),s=He(t);return _t(e).filter((a)=>a!==o&&a!==s)}function ft(e,t){let o=t.trim();if(!o)return null;let s=e.find((c)=>c.id===o||c.serial===o);if(s)return s;if(o.startsWith("avd:")){let c=o.slice(4),d=e.find((u)=>u.avdName===c);if(d)return d}let a=He(o);if(a&&a!==o){let c=e.find((d)=>d.id===a||d.serial===a);if(c)return c}return null}function En(e,t,o=new Set){let s=new Set;for(let d of t){if(d.id){if(s.add(d.id),d.transport==="tcp")s.add(He(d.id))}if(d.serial){if(s.add(d.serial),d.transport==="tcp")s.add(He(d.serial))}}let a=new Set;for(let d of o){let u=He(d);if(u)a.add(u)}let c=[];for(let d of _t(e)){if(a.has(d)||s.has(d))continue;c.push(d)}return c}function tr(e){if(!e?.serial)return!1;if(e.transport==="tcp")return e.state==="booted"||e.state==="booting"||e.state==="offline"||e.state==="unauthorized";return e.kind==="emulator"&&(e.state==="booted"||e.state==="offline")}function _n(e){let t=Zo(),o=null,s=null,a=!1,c=null,d=!1,u=0;function m(g){let L=e.targetId?.();if(!L)return g;let C=ft(g.devices,L),H=C?.id??null;if(g.active?.id===C?.id&&g.selectedId===H)return g;return{...g,selectedId:H,active:C}}function A(g){let L=e.targetId?.();if(L&&!g.includes("?")&&(g==="/stream-config"||g==="/quality"||g==="/frame"))return`${g}?id=${encodeURIComponent(L)}`;return g}async function j(g,L,C){try{let H=await t.serviceRequest({method:"POST",path:A(g),body:JSON.stringify(L??{})});if(H.status>=400){let B=`Action failed (${H.status})`;try{let de=JSON.parse(H.body);if(de.error)B=de.error;else if(de.message)B=de.message}catch{}if(!C?.silent)await t.toast({kind:"error",message:B});return{ok:!1,error:B}}let J=JSON.parse(H.body),te=m(J);if(o=te,e.onState(te,oe),J.detail&&!C?.silent)await t.toast({kind:"success",message:J.detail});return{ok:!0,state:J}}catch(H){let J=H instanceof Error?H.message:String(H);if(!C?.silent)await t.toast({kind:"error",message:J});return{ok:!1,error:J}}}let oe={host:t,getState:()=>o,getReady:()=>s,post:j,act:async(g,L)=>{if(a)return o;a=!0;try{let C=await j(g,L);return C.ok?C.state:o}finally{a=!1}},refresh:async(g=!0)=>{await F(g)}};async function F(g=!1){if(d)return;try{let L=e.targetId?.(),C=new URLSearchParams;if(g)C.set("refresh","1");if(L)C.set("id",L);let H=C.toString(),J=await t.serviceRequest({method:"GET",path:H?`/state?${H}`:"/state"});if(J.status===200){if(g)u=Date.now();let te=JSON.parse(J.body);o=m(te),e.onState(o,oe)}}catch{}}function G(){if(c!==null)window.clearTimeout(c);if(d||document.visibilityState==="hidden")return;let g=Boolean(o?.devices.some((L)=>L.state==="booting"))||o?.active?.state==="booted"&&o?.stream.running===!1;c=window.setTimeout(async()=>{let L=u===0||Date.now()-u>=1e4;await F(L),G()},g?1500:3000)}return document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")F(!0).then(()=>G());else if(c!==null)window.clearTimeout(c),c=null}),window.addEventListener("pagehide",()=>{if(d=!0,c!==null)window.clearTimeout(c)}),t.onReady((g)=>{if(s=g,so(g,document.documentElement),e.onReady?.(g,oe),!o)F(!0).then(()=>G())}),oe}var fn=[{value:0,label:"Native"},{value:1440,label:"1440p"},{value:1080,label:"1080p"},{value:720,label:"720p"},{value:540,label:"540p"}],mn=[{value:60,label:"60 fps"},{value:30,label:"30 fps"},{value:15,label:"15 fps"}],Wt=[{value:12000000,label:"12 Mbps"},{value:8000000,label:"8 Mbps"},{value:4000000,label:"4 Mbps"},{value:2000000,label:"2 Mbps"},{value:1500000,label:"1.5 Mbps"},{value:1e6,label:"1 Mbps"}],zt=[{value:"h264",label:"H.264"},{value:"h265",label:"H.265"}],jt=[{value:2,label:"Best (2)"},{value:4,label:"High (4)"},{value:6,label:"Medium (6)"},{value:9,label:"Fast (9)"},{value:12,label:"Low (12)"}];function hs(e){switch(e){case"full":return{maxSize:0,maxFps:30,bitRate:8000000,jpegQ:4};case"balanced":return{maxSize:1080,maxFps:30,bitRate:4000000,jpegQ:6};case"fast":return{maxSize:720,maxFps:15,bitRate:1500000,jpegQ:9}}}function Qe(e){return{...hs(e),codec:"h264"}}var yt=Qe("balanced");function st(e,t){return e.maxSize===t.maxSize&&e.maxFps===t.maxFps&&e.bitRate===t.bitRate&&e.codec===t.codec&&e.jpegQ===t.jpegQ}function Sn(e){for(let t of["full","balanced","fast"])if(st(e,Qe(t)))return t;return"custom"}function Tn(e,t){return e.maxSize!==t.maxSize||e.maxFps!==t.maxFps||e.bitRate!==t.bitRate||e.codec!==t.codec}var As=new Set(["maxSize","maxFps","bitRate","codec","jpegQ"]);function gn(e){if(!e||typeof e!=="object"||Array.isArray(e))return null;let t=Object.entries(e);if(t.length===0)return null;let o,s,a,c,d;for(let[u,m]of t){if(!As.has(u))return null;switch(u){case"maxSize":{if(typeof m!=="number"||!Number.isInteger(m)||m!==0&&(m<128||m>4096))return null;o=m;break}case"maxFps":{if(typeof m!=="number"||!Number.isInteger(m)||m<1||m>120)return null;s=m;break}case"bitRate":{if(typeof m!=="number"||!Number.isInteger(m)||m<1e5||m>50000000)return null;a=m;break}case"codec":{if(m!=="h264"&&m!=="h265")return null;c=m;break}case"jpegQ":{if(typeof m!=="number"||!Number.isInteger(m)||m<1||m>31)return null;d=m;break}}}return{...o!==void 0?{maxSize:o}:{},...s!==void 0?{maxFps:s}:{},...a!==void 0?{bitRate:a}:{},...c!==void 0?{codec:c}:{},...d!==void 0?{jpegQ:d}:{}}}var hn=[{id:"full",label:"Native",summary:"Native · 30 fps · 8 Mbps · H.264 · JPEG High (4)",config:Qe("full")},{id:"balanced",label:"1080p",summary:"1080p · 30 fps · 4 Mbps · H.264 · JPEG Medium (6)",config:Qe("balanced")},{id:"fast",label:"720p",summary:"720p · 15 fps · 1.5 Mbps · H.264 · JPEG Fast (9)",config:Qe("fast")}];function or(e){let o=[e.maxSize===0?"Native":`${e.maxSize}p`,String(e.maxFps)];if(e.codec==="h265")o.push("H.265");return o.join(" · ")}function Os(e){let t=Wt.find((s)=>s.value===e);if(t)return t.label;let o=e/1e6;return`${Number.isInteger(o)?o:o.toFixed(1)} Mbps`}function bs(e){return zt.find((t)=>t.value===e)?.label??e.toUpperCase()}function Rs(e){return jt.find((t)=>t.value===e)?.label??`q${e}`}function An(e,t){let s=`${e.maxSize===0?"Native":`${e.maxSize}p`} · ${e.maxFps} fps · ${Os(e.bitRate)} · ${bs(e.codec)} · Panel JPEG ${Rs(e.jpegQ)}`;return t?`Applying stream settings — ${s}`:`Stream settings — ${s}`}function On(e,t){let o=gn(e);if(o)return{config:{...yt,...o},migratedFromLegacy:!1};if(t==="full"||t==="balanced"||t==="fast")return{config:Qe(t),migratedFromLegacy:!0};return{config:null,migratedFromLegacy:!1}}function bn(e){let t=e.debounceMs??180,o=null,s=null,a=!1,c=!1,d=!1,u=!1,m=null;function A(){if(m!==null)clearTimeout(m),m=null}async function j(){if(u||a||!s)return;let F=s,G=e.getServerConfig();if(st(G,F)){o=null,s=null,c=!1,e.onChange();return}a=!0,c=Tn(G,F),e.onChange();let g=!1;try{g=await e.sendConfig(F)}catch{g=!1}if(u)return;a=!1,c=!1;let L=s;if(L&&!st(L,F)){if(o=L,e.onChange(),m===null)j();return}if(A(),o=null,s=null,!g)e.persistConfig(e.getServerConfig());e.onChange()}function oe(F,G){if(u)return;let g=o??e.getServerConfig();if(st(g,F)&&!s)return;if(d=!0,o=F,s=F,e.persistConfig(F),e.onChange(),A(),G){if(!a)j();return}m=setTimeout(()=>{m=null,j()},t)}return{getEffectiveConfig:()=>o??e.getServerConfig(),isApplying:()=>a,isRestarting:()=>a&&c,hasUserEdited:()=>d,applyPreset:(F)=>{oe(Qe(F),!0)},applyPatch:(F)=>{let G=o??e.getServerConfig();oe({...G,...F},!1)},dispose:()=>{u=!0,A()}}}function Rn(e=document){if(e.getElementById("oc-android-stream-style"))return;let t=e.createElement("style");t.id="oc-android-stream-style",t.textContent=`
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
`,e.head.append(t)}var yn="http://www.w3.org/2000/svg",xn="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",ys="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",xs="M3 5h5V3.5h3V5h10v2H11v1.5H8V7H3V5zm0 6h11V9.5h3V11h4v2h-4v1.5h-3V13H3v-2zm0 6h3v-1.5h3V17h12v2H9v1.5H6V19H3v-2z",vs="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z";function vn(e){return{maxSize:e.maxSize,maxFps:e.maxFps,bitRate:e.bitRate,codec:e.codec,jpegQ:e.jpegQ}}var In=0;function xt(e,t,o){let s=document.createElementNS(yn,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=`calc(${t}rem / 14)`,s.style.height=`calc(${t}rem / 14)`,s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let a=document.createElementNS(yn,"path");return a.setAttribute("d",e),s.append(a),s}function Jt(e){return e.avdName||e.model||e.label}function Cn(e){if(e.transport==="tcp")return e.apiLevel?`${e.state} · API ${e.apiLevel} · TCP`:`${e.state} · TCP`;return e.apiLevel?`${e.state} · API ${e.apiLevel}`:e.state}function kn(e,t,o={}){Rn(document);let s=document.createElement("div");s.className="oc-bar-wrap";let a=document.createElement("div");a.className="oc-bar-row";let c=document.createElement("div");c.className="oc-slot-device";let d=document.createElement("div");d.className="oc-slot-btn";let u=document.createElement("div");u.className="oc-slot-group";let m=document.createElement("div"),A=document.createElement("div"),j=document.createElement("div");u.append(m,A,j);let oe=document.createElement("div");oe.className="oc-slot-group";let F=document.createElement("div"),G=document.createElement("div"),g=document.createElement("div"),L=document.createElement("div"),C=document.createElement("div");C.className="oc-slot-stream";let H=document.createElement("div");if(oe.append(F,G,g),o.showFrameToggle)oe.append(L);oe.append(C,H);let J=document.createElement("div");J.className="oc-slot-badge",a.append(c,d,u,oe,J);let te=document.createElement("div");te.className="oc-sdk oc-device-drawer",te.style.display="none";let B=document.createElement("div");B.className="oc-device-list",B.setAttribute("role","listbox"),B.setAttribute("aria-label","Android devices");let de=`oc-stream-drawer-${++In}`,X=document.createElement("section");X.id=de,X.className="oc-sdk oc-stream-drawer",X.setAttribute("aria-label","Stream settings"),X.style.display="none";let fe=document.createElement("div"),ue=document.createElement("div"),Q=document.createElement("div");Q.className="oc-extras-row",Q.style.display="none";let Oe=document.createElement("div");Oe.className="oc-extra-pair";let se=document.createElement("div");se.className="oc-extra-field";let _=document.createElement("div");_.className="oc-extra-btn",Oe.append(se,_);let f=document.createElement("div");f.className="oc-extra-pair";let ye=document.createElement("div");ye.className="oc-extra-field";let Le=document.createElement("div");if(Le.className="oc-extra-btn",f.append(ye,Le),Q.append(Oe,f),o.inlineDevicePicker){let i=document.createElement("div");i.className="oc-tcp-row",fe.className="oc-tcp-field",ue.className="oc-tcp-btn",i.append(fe,ue),te.append(B,i),s.append(a,te,X,Q)}else{let i=document.createElement("div");i.className="oc-extra-pair",fe.className="oc-extra-field",ue.className="oc-extra-btn",i.append(fe,ue),Q.append(i),s.append(a,X,Q)}e.append(s);let Y=null,me=!1,K=!1,ie=!1,k="",Be="",U="",$e=!1,ae=!1,re=!1,q=!1,Ie=null,we="",De=Promise.resolve();async function Ve(i){if(o.onPickDevice)return;let E=await t.host.storage.get("selectedDevice").catch(()=>{return});if(typeof E!=="string")return;let b=He(i);if(E===i||b&&He(E)===b)await t.host.storage.delete("selectedDevice").catch(()=>{return})}function Je(i){let E=De.then(async()=>{await i().catch(()=>{return})});return De=E.then(()=>{return},()=>{return}),E}function Xe(i){let E=De.then(async()=>{let b=await t.host.storage.get("savedTcpTargets").catch(()=>{return}),x=_t(b),Z=i(x);if(JSON.stringify(Z)!==JSON.stringify(x))await t.host.storage.set("savedTcpTargets",Z).catch(()=>{return});return Z});return De=E.then(()=>{return},()=>{return}),E}t.host.onServiceEvent((i)=>{if(i.topic==="tcp-disconnected"&&i.data&&typeof i.data==="object"){let E=i.data,b=typeof E.normalized==="string"?E.normalized:typeof E.serial==="string"?E.serial:"";if(b)Xe((x)=>er(x,b)),Ve(b);t.refresh()}});let Ce=(i={})=>{let E=Y?.active?.id;return E?{id:E,...i}:i},ge=(i)=>{if(q=!0,Ie=null,o.onPickDevice)o.onPickDevice(i);else t.host.storage.set("selectedDevice",i).catch(()=>{return}),t.post("/select",{id:i})},Ye=null,Se=null,ke=null,V=null;function l(i){if(me===i)return;if(me=i,Q.style.display=me?"flex":"none",Dn.update({variant:me?"secondary":"ghost"}),me){if(K)y(!1);if(ie)r(!1)}o.onExtrasToggle?.(me)}let h=(i)=>{if(!K)return;let E=i.target;if(E instanceof Node&&(c.contains(E)||te.contains(E)))return;y(!1)};function y(i){if(!o.inlineDevicePicker||K===i)return;if(K=i,te.style.display=K?"flex":"none",Se?.setAttribute("aria-expanded",K?"true":"false"),K){if(me)l(!1);if(ie)r(!1);document.addEventListener("pointerdown",h,!0)}else document.removeEventListener("pointerdown",h,!0);o.onDrawerToggle?.(K)}let M=(i)=>{if(!ie)return;let E=i.target;if(E instanceof Node&&(C.contains(E)||X.contains(E)))return;r(!1)},N=(i)=>{if(i.key!=="Escape"||!ie)return;i.preventDefault();let E=document.activeElement,b=E instanceof Node&&X.contains(E);if(r(!1),b)V?.focus()};function r(i){if(ie===i)return;if(ie=i,X.style.display=ie?"flex":"none",V?.setAttribute("aria-expanded",ie?"true":"false"),ie){if(K)y(!1);if(me)l(!1);document.addEventListener("pointerdown",M,!0),document.addEventListener("keydown",N,!0)}else document.removeEventListener("pointerdown",M,!0),document.removeEventListener("keydown",N,!0);o.onStreamDrawerToggle?.(ie)}if(o.inlineDevicePicker){let i=document.createElement("div");i.className="oc-sdk oc-sdk-select",Se=document.createElement("button"),Se.type="button",Se.className="oc-sdk-trigger",Se.setAttribute("aria-haspopup","listbox"),Se.setAttribute("aria-expanded","false"),Se.setAttribute("aria-label","Select Android device"),ke=document.createElement("span"),ke.className="oc-sdk-trigger-value",ke.dataset.empty="true",ke.textContent="No devices",Se.append(ke,xt(xn,14,"oc-sdk-trigger-chevron")),i.append(Se),c.append(i),Se.addEventListener("click",()=>{y(!K)}),Se.addEventListener("keydown",(E)=>{if(E.key==="Escape"&&K)E.preventDefault(),y(!1);else if(E.key==="ArrowDown"&&!K)E.preventDefault(),y(!0),(B.querySelector('.oc-sdk-option[aria-selected="true"]')??B.querySelector(".oc-sdk-option"))?.focus()}),B.addEventListener("keydown",(E)=>{let b=[...B.querySelectorAll(".oc-sdk-option")];if(b.length===0)return;let x=b.indexOf(document.activeElement);if(E.key==="ArrowDown")E.preventDefault(),b[(x+1)%b.length]?.focus();else if(E.key==="ArrowUp")E.preventDefault(),b[x<=0?b.length-1:x-1]?.focus();else if(E.key==="Home")E.preventDefault(),b[0]?.focus();else if(E.key==="End")E.preventDefault(),b[b.length-1]?.focus()}),te.addEventListener("keydown",(E)=>{if(E.key==="Escape"&&K)E.preventDefault(),y(!1),Se?.focus()})}else Ye=Ao(c,{value:null,options:[],placeholder:"No devices",onChange:ge});let n=Re(d,{label:"Boot",variant:"outline",size:"xs",onClick:()=>{let i=Y?.active;if(!i)return;if(i.state==="off"&&i.avdName){if(!o.onPickDevice)t.host.storage.set("selectedDevice",i.id).catch(()=>{return});t.act("/boot",{id:i.id,avdName:i.avdName})}else if(tr(i)&&i.serial){if(ae)return;let E=i.serial;if(ae=!0,Y)ro(Y);(async()=>{try{if((await t.post("/shutdown",{id:i.id})).ok&&i.transport==="tcp")await Xe((x)=>er(x,E)),await Ve(E)}finally{if(ae=!1,Y)ro(Y)}})()}}}),S=Re(m,{label:"Back",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",Ce({name:"back"}))}),T=Re(A,{label:"Home",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",Ce({name:"home"}))}),D=Re(j,{label:"Recents",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",Ce({name:"recents"}))}),w=Re(F,{label:"Rotate",variant:"ghost",size:"xs",onClick:()=>void t.act("/rotate",Ce())}),W=Re(G,{label:"Theme",variant:"ghost",size:"xs",onClick:()=>void t.act("/appearance",Ce())}),Me=Re(g,{label:"Power",variant:"ghost",size:"xs",onClick:()=>void t.act("/button",Ce({name:"power"}))}),xe=o.showFrameToggle?Re(L,{label:"Frame",variant:"outline",size:"xs",onClick:()=>{let i=!(Y?.framed??!0);t.host.storage.set("framed",i).catch(()=>{return}),t.act("/frame",{on:i})}}):null,Te=bn({getServerConfig:()=>Y?.streamConfig??yt,sendConfig:async(i)=>(await t.post("/stream-config",i)).ok,persistConfig:(i)=>{Je(()=>t.host.storage.set("streamConfig",vn(i)))},onChange:()=>oo()});V=document.createElement("button"),V.type="button",V.className="oc-sdk oc-stream-trigger",V.setAttribute("aria-expanded","false"),V.setAttribute("aria-controls",de),V.dataset.applying="false";let Tt=document.createElement("span");Tt.className="oc-stream-spinner",Tt.setAttribute("aria-hidden","true");let vt=document.createElement("span");vt.className="oc-stream-trigger-label",vt.textContent=or(yt),V.append(xt(xs,13,"oc-stream-trigger-icon"),Tt,vt,xt(xn,12,"oc-stream-trigger-chevron")),C.append(V);let Qt=document.createElement("div");Qt.className="oc-stream-header";let Yt=document.createElement("div");Yt.className="oc-stream-presets";let qt=document.createElement("span");qt.className="oc-stream-presets-label",qt.textContent="Presets";let gt=document.createElement("div");gt.className="oc-stream-preset-group",gt.setAttribute("role","group"),gt.setAttribute("aria-label","Stream presets");let lr=hn.map((i)=>{let E=document.createElement("button");return E.type="button",E.className="oc-stream-chip",E.textContent=i.label,E.title=i.summary,E.setAttribute("aria-pressed","false"),E.addEventListener("click",()=>{Te.applyPreset(i.id)}),gt.append(E),{id:i.id,btn:E}}),ht=document.createElement("span");ht.className="oc-stream-custom-tag",ht.textContent="Custom",ht.style.display="none",Yt.append(qt,gt,ht);let Zt=document.createElement("div");Zt.className="oc-stream-header-meta";let at=document.createElement("span");at.className="oc-stream-status",at.setAttribute("aria-live","polite"),at.dataset.applying="false";let eo=document.createElement("span");eo.className="oc-stream-spinner",eo.setAttribute("aria-hidden","true");let At=document.createElement("span");at.append(eo,At);let qe=document.createElement("button");qe.type="button",qe.className="oc-stream-close",qe.setAttribute("aria-label","Close stream settings"),qe.title="Close (Esc)",qe.append(xt(vs,14)),qe.addEventListener("click",()=>{r(!1),V?.focus()}),Zt.append(at,qe),Qt.append(Yt,Zt);let to=document.createElement("div");to.className="oc-stream-grid";function Ot(i){let E=document.createElement("div");if(E.className="oc-stream-group",i.fullSpan)E.dataset.span="full";let b=document.createElement("div");b.className="oc-stream-group-head";let x=`oc-stream-lbl-${++In}`,Z=document.createElement("span");Z.id=x,Z.className="oc-stream-label",Z.textContent=i.label,b.append(Z);let z=null;if(i.hint!==void 0)z=document.createElement("span"),z.className="oc-stream-hint",z.textContent=i.hint,b.append(z);let Ue=document.createElement("div");Ue.className="oc-stream-chips",Ue.setAttribute("role","radiogroup"),Ue.setAttribute("aria-labelledby",x);let pe=i.options.map((le,ve)=>{let ne=document.createElement("button");ne.type="button",ne.className="oc-stream-chip",ne.setAttribute("role","radio"),ne.setAttribute("aria-checked","false"),ne.tabIndex=ve===0?0:-1,ne.textContent=le.label;let ee=i.optionTitle?.(le);if(ee)ne.title=ee;return ne.addEventListener("click",()=>{i.onSelect(le.value)}),Ue.append(ne),{value:le.value,btn:ne}});return Ue.addEventListener("keydown",(le)=>{if(pe.length===0)return;let ve=pe.findIndex((ee)=>ee.btn===document.activeElement);if(ve===-1)return;let ne=-1;if(le.key==="ArrowRight"||le.key==="ArrowDown")ne=(ve+1)%pe.length;else if(le.key==="ArrowLeft"||le.key==="ArrowUp")ne=ve<=0?pe.length-1:ve-1;else if(le.key==="Home")ne=0;else if(le.key==="End")ne=pe.length-1;if(ne!==-1)le.preventDefault(),pe[ne]?.btn.focus()}),E.append(b,Ue),{element:E,hintEl:z,update:(le)=>{let ve=!1;for(let ne of pe){let ee=ne.value===le;if(ee)ve=!0;ne.btn.setAttribute("aria-checked",ee?"true":"false"),ne.btn.tabIndex=ee?0:-1}if(!ve&&pe[0])pe[0].btn.tabIndex=0}}}let dr=Ot({label:"Resolution",options:fn,onSelect:(i)=>Te.applyPatch({maxSize:i})}),ur=Ot({label:"Bitrate",options:Wt,onSelect:(i)=>Te.applyPatch({bitRate:i})}),pr=Ot({label:"Frame rate",options:mn,onSelect:(i)=>Te.applyPatch({maxFps:i})}),Ze=Ot({label:"Codec",options:zt,hint:"WebCodecs on Page · H.265 uses server decode",optionTitle:(i)=>i.value==="h265"?"Compact · server decode on Page":"Hardware WebCodecs decode on Page",onSelect:(i)=>Te.applyPatch({codec:i})}),Er=Ot({label:"Panel JPEG",options:jt,hint:"Instant · no stream restart",fullSpan:!0,onSelect:(i)=>Te.applyPatch({jpegQ:i})});to.append(dr.element,ur.element,pr.element,Ze.element,Er.element),X.append(Qt,to),V.addEventListener("click",()=>{r(!ie)}),V.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&ie)i.preventDefault(),r(!1);else if(i.key==="ArrowDown"&&!ie)i.preventDefault(),r(!0),lr[0]?.btn.focus()}),X.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&ie)i.preventDefault(),r(!1),V?.focus()});function oo(){let i=Te.getEffectiveConfig(),E=Te.isApplying(),b=Te.isRestarting();if(vt.textContent=or(i),V){V.dataset.applying=E?"true":"false";let Z=An(i,E);V.title=Z,V.setAttribute("aria-label",Z)}let x=Sn(i);for(let Z of lr)Z.btn.setAttribute("aria-pressed",x===Z.id?"true":"false");if(ht.style.display=x==="custom"?"":"none",dr.update(i.maxSize),ur.update(i.bitRate),pr.update(i.maxFps),Ze.update(i.codec),Er.update(i.jpegQ),Ze.hintEl)if(i.codec==="h265")Ze.hintEl.textContent="Compact · server decode on Page",Ze.hintEl.dataset.tone="info";else Ze.hintEl.textContent="WebCodecs on Page · H.265 uses server decode",delete Ze.hintEl.dataset.tone;if(at.dataset.applying=E?"true":"false",E)At.textContent=b?"Restarting stream…":"Updating JPEG…";else if(Y?.stream.running&&Y.stream.width>0&&Y.stream.height>0)At.textContent=`${Y.stream.width}×${Y.stream.height} · ${Y.stream.fps} fps`;else if(Y?.active?.state==="booted")At.textContent="Stream idle";else At.textContent="Applies on next stream"}oo();let Dn=Re(H,{label:o.inlineDevicePicker?"APK / URL":"APK / URL / TCP",variant:"ghost",size:"xs",onClick:()=>l(!me)}),it=bo(J,{label:"idle",tone:"neutral"}),Gn=bt(se,{value:"",placeholder:"~/path/to/app-debug.apk",onChange:(i)=>{k=i}}),Hn=Re(_,{label:"Install APK",variant:"outline",size:"sm",onClick:()=>{if(!k.trim())return;t.act("/install-apk",Ce({apkPath:k.trim()}))}}),Xn=bt(ye,{value:"",placeholder:"https://... or myapp://deeplink",onChange:(i)=>{Be=i}}),$n=Re(Le,{label:"Open URL",variant:"outline",size:"sm",onClick:()=>{if(!Be.trim())return;t.act("/open-url",Ce({url:Be.trim()}))}}),ct=bt(fe,{value:"",mono:!0,placeholder:"TCP host:port (10.0.0.5:5555)",onChange:(i)=>{U=i,ct.update({value:U,error:void 0})}}),_r=async()=>{if($e)return;let i=U.trim();if(!i){ct.update({value:U,error:"Enter host:port (e.g. 192.168.1.50:5555)"});return}$e=!0,ct.update({value:U,error:void 0,disabled:!0}),fr.update({loading:!0});try{let E=await t.post("/connect",{address:i,select:!o.onPickDevice});if(!E.ok){ct.update({value:U,error:E.error,disabled:!1});return}let b=E.state.connectedAddress??He(i);await Xe((Z)=>pn(Z,b)),U="",ct.update({value:"",error:void 0,disabled:!1});let x=E.state.connectedId??E.state.connectedAddress;if(o.onPickDevice&&x)o.onPickDevice(x);else if(!o.onPickDevice&&x)q=!0,Ie=null,t.host.storage.set("selectedDevice",x).catch(()=>{return});if(o.inlineDevicePicker)y(!1)}finally{$e=!1,ct.update({value:U,disabled:!1}),fr.update({loading:!1})}},fr=Re(ue,{label:"Connect",variant:"outline",size:"sm",onClick:()=>void _r()});fe.addEventListener("keydown",(i)=>{if(i.key==="Enter"&&!i.isComposing)i.preventDefault(),_r()});let Vn=(i,E)=>{if(!ke||!Se)return;let b=i.devices.find((z)=>z.id===E||z.serial===E)??null,x=b?Jt(b):"No devices";if(ke.textContent!==x)ke.textContent=x;ke.dataset.empty=b?"false":"true",Se.title=b?`${b.label} (${b.state})`:"No devices";let Z=`${E??""}|${i.devices.map((z)=>`${z.id}:${z.state}:${z.apiLevel??""}:${z.transport}:${Jt(z)}`).join(",")}`;if(Z===we)return;we=Z;while(B.firstChild)B.removeChild(B.firstChild);if(i.devices.length===0){let z=document.createElement("div");z.className="oc-sdk-popup-empty",z.textContent="No devices detected. Connect a TCP target below.",B.append(z);return}for(let z of i.devices){let Ue=z.id===E||z.serial!==null&&z.serial===E,pe=document.createElement("button");pe.type="button",pe.className="oc-sdk-option",pe.setAttribute("role","option"),pe.setAttribute("aria-selected",Ue?"true":"false"),pe.dataset.mark="check",pe.title=z.label;let le=document.createElement("span");le.className="oc-dev-dot",le.dataset.state=z.state;let ve=document.createElement("span");ve.className="oc-sdk-option-label",ve.textContent=Jt(z);let ne=document.createElement("span");ne.className="oc-sdk-option-hint",ne.textContent=Cn(z);let ee=document.createElement("span");ee.className="oc-sdk-option-check",ee.append(xt(ys,14)),pe.append(le,ve,ne,ee),pe.addEventListener("click",()=>{if(y(!1),!Ue)ge(z.id)}),B.append(pe)}},Fn=async(i)=>{if(re)return;re=!0;try{let[E,b,x,Z,z]=await Promise.all([t.host.storage.get("streamConfig"),t.host.storage.get("quality"),o.showFrameToggle?t.host.storage.get("framed"):Promise.resolve(void 0),!o.onPickDevice?t.host.storage.get("selectedDevice"):Promise.resolve(void 0),t.host.storage.get("savedTcpTargets")]),Ue=On(E,b);if(Ue.config&&!Te.hasUserEdited()){if(Ue.migratedFromLegacy){let Fe=Ue.config;await Je(async()=>{await t.host.storage.set("streamConfig",vn(Fe)),await t.host.storage.delete("quality")})}let ee=t.getState()?.streamConfig??i.streamConfig;if(!Te.hasUserEdited()&&!st(Ue.config,ee))await t.post("/stream-config",Ue.config,{silent:!0})}if(o.showFrameToggle&&typeof x==="boolean"&&x!==i.framed)await t.post("/frame",{on:x},{silent:!0});let pe=!1;if(!o.onPickDevice&&typeof Z==="string"&&Z.length>0&&!q){let ee=ft(i.devices,Z);if(ee){if(pe=!0,ee.id!==(i.active?.id??i.selectedId))await t.post("/select",{id:ee.id},{silent:!0})}else Ie=Z}let le=new Set((i.disconnectedTcpTargets??[]).map((ee)=>He(ee)).filter(Boolean)),ve=_t(z);if(le.size>0&&ve.some((ee)=>le.has(ee)))ve=await Xe((ee)=>ee.filter((Fe)=>!le.has(He(Fe))));let ne=En(ve,i.devices,le);if(ne.length>0)await Promise.allSettled(ne.map(async(ee)=>{let Fe=await t.post("/connect",{address:ee,select:!1},{silent:!0});if(Fe.ok&&Ie&&!q&&!pe){let Bn=t.getState()?.devices??Fe.state.devices,no=ft(Bn,Ie);if(no){Ie=null;let Kn=t.getState()?.active?.id??Fe.state.active?.id;if(no.id!==Kn)await t.post("/select",{id:no.id},{silent:!0})}}}));if(Ie&&!q){let ee=t.getState()??i,Fe=ft(ee.devices,Ie);if(Fe&&Fe.id!==(ee.active?.id??ee.selectedId))await t.post("/select",{id:Fe.id},{silent:!0})}Ie=null}catch{}};function ro(i){let E=i.active,b=E?.state==="booting",x=E?.state==="off"&&Boolean(E.avdName),Z=tr(E);n.update({label:Z?E?.kind==="emulator"?"Off":"Unplug":b?"Booting…":"Boot",variant:x?"default":"outline",disabled:ae||!x&&!Z,loading:ae||b&&!Z})}return{isExtrasOpen:()=>me,isStreamDrawerOpen:()=>ie,update:(i)=>{Y=i,Fn(i);let E=i.active?.id??i.selectedId;if(o.inlineDevicePicker)Vn(i,E);else Ye?.update({value:E,placeholder:i.devices.length>0?"Select device":"No devices",options:i.devices.map((z)=>({id:z.id,label:Jt(z),hint:Cn(z)}))});let b=i.active,x=b?.state==="booted",Z=b?.state==="booting";if(ro(i),S.update({disabled:!x}),T.update({disabled:!x}),D.update({disabled:!x}),w.update({disabled:!x}),W.update({disabled:!x,label:i.appearance==="dark"?"Light":"Dark"}),Me.update({disabled:!x}),xe?.update({variant:i.framed?"secondary":"outline"}),oo(),Hn.update({disabled:!x}),$n.update({disabled:!x}),i.agentActive)it.update({label:"Agent",tone:"info"});else if(!i.toolsAvailable.adb)it.update({label:"No adb",tone:"error"});else if(x&&i.stream.running)it.update({label:`${i.stream.fps} fps`,tone:"success"});else if(Z)it.update({label:"Booting",tone:"info"});else if(b)it.update({label:b.state,tone:"neutral"});else it.update({label:"None",tone:"neutral"})}}}var wn=document.createElement("style");wn.textContent=kt;document.head.append(wn);var sr=4,Pn="pageTiles",Is=document.querySelector("#root"),ir=document.createElement("div");ir.className="oc-page-bar";var cr=document.createElement("div");cr.className="oc-tiles";Is.append(ir,cr);var Mn=Uint8Array.fromBase64;function Un(e){if(typeof Mn==="function")return Mn(e);let t=window.atob(e),o=new Uint8Array(t.length);for(let s=0;s<t.length;s+=1)o[s]=t.charCodeAt(s);return o}function Cs(e){let{ctrl:t}=e,o=e.initialDeviceId,s=null,a=!1,c=0,d=0,u=0,m=0,A=0,j="",oe="",F=null,G=!1,g=null,L=null,C=[],H=!1,J=!1,te=0,B=!1,de=()=>window.isSecureContext&&typeof window.VideoDecoder==="function"&&typeof window.EncodedVideoChunk==="function",X=de(),fe=!1,ue=null,Q=null,Oe="",se=!0,_=null,f=document.createElement("div");f.className="oc-tile",f.tabIndex=0;let ye=document.createElement("div");ye.className="oc-tile-title";let Le=document.createElement("div");Le.className="oc-tile-corner";let Y=document.createElement("button");Y.className="oc-mini-btn",Y.type="button",Y.textContent="+",Y.title="Add simulator tile",Y.addEventListener("click",(l)=>{l.stopPropagation(),e.onAdd()});let me=document.createElement("button");me.className="oc-mini-btn",me.type="button",me.textContent="×",me.title="Close tile",me.addEventListener("click",(l)=>{l.stopPropagation(),e.onClose(V)}),Le.append(Y,me);let K=document.createElement("div");K.className="oc-device-stage";let ie=document.createElement("div");ie.className="oc-bezel is-framed";let k=document.createElement("canvas");k.className="oc-screen-canvas";let Be=document.createElement("div");Be.className="oc-hw-side";let U=(l,h,y)=>{let M=document.createElement("button");return M.type="button",M.className=`oc-hw-key ${l}`,M.title=y,M.addEventListener("click",(N)=>{N.stopPropagation(),t.act("/button",{id:o,name:h})}),M};Be.append(U("vol","volume_up","Volume Up"),U("vol","volume_down","Volume Down"),U("power","power","Power / Lock")),ie.append(k,Be);let $e=document.createElement("div");$e.className="oc-tile-empty",K.append(ie,$e),f.append(ye,Le,K);let ae=null;function re(){if(m<=0||A<=0)return;let l=K.getBoundingClientRect(),h=ie.classList.contains("is-framed")?38:16,y=ie.classList.contains("is-framed")?54:24,M=Math.max(80,l.width-h),N=Math.max(80,l.height-y),r=Math.min(M/m,N/A),n=`${Math.max(1,Math.floor(m*r))}px`,S=`${Math.max(1,Math.floor(A*r))}px`;if(n!==j)j=n,k.style.width=n;if(S!==oe)oe=S,k.style.height=S}let q=new ResizeObserver(()=>re());q.observe(K);function Ie(){if(H=!1,a||J||C.length===0||m<=0||A<=0){if(a||m<=0||A<=0)C=[];return}J=!0;let l=++te,h=o,y=C.slice(0,256);C=C.slice(256),t.host.serviceRequest({method:"POST",path:"/page/input",body:JSON.stringify({serial:h,width:m,height:A,events:y})}).catch(()=>{return}).finally(()=>{if(l!==te)return;if(J=!1,!a&&C.length>0&&!H)Ie()})}function we(l){let h=C[C.length-1];if(l.type==="pointer"&&l.action==="move"&&h?.type==="pointer"&&h.action==="move")C[C.length-1]=l;else C.push(l);if(!H&&!J)H=!0,window.requestAnimationFrame(Ie)}function De(l,h){let y=k.getBoundingClientRect(),M=y.width>0?(l-y.left)/y.width:0,N=y.height>0?(h-y.top)/y.height:0;return{x:Math.max(0,Math.min(m-1,Math.round(M*m))),y:Math.max(0,Math.min(A-1,Math.round(N*A)))}}function Ve(l){return{alt:l.altKey,ctrl:l.ctrlKey,meta:l.metaKey,shift:l.shiftKey}}f.addEventListener("pointerdown",()=>e.onFocus(V)),k.addEventListener("pointerdown",(l)=>{if(f.focus(),l.button!==0||m<=0)return;B=!0,k.setPointerCapture(l.pointerId);let h=De(l.clientX,l.clientY);we({type:"pointer",action:"down",x:h.x,y:h.y,button:l.button,buttons:l.buttons,modifiers:Ve(l)})}),k.addEventListener("pointermove",(l)=>{if(!B||m<=0)return;let h=De(l.clientX,l.clientY);we({type:"pointer",action:"move",x:h.x,y:h.y,button:-1,buttons:l.buttons,modifiers:Ve(l)})});let Je=(l)=>{if(!B)return;B=!1;let h=De(l.clientX,l.clientY);we({type:"pointer",action:"up",x:h.x,y:h.y,button:l.button,buttons:l.buttons,modifiers:Ve(l)})};k.addEventListener("pointerup",Je),k.addEventListener("pointercancel",Je),k.addEventListener("wheel",(l)=>{if(l.preventDefault(),m<=0)return;let h=De(l.clientX,l.clientY);we({type:"wheel",x:h.x,y:h.y,deltaX:l.deltaX,deltaY:l.deltaY,modifiers:Ve(l)})},{passive:!1}),f.addEventListener("keydown",(l)=>{if(l.target!==f)return;if(l.key.length===1&&!l.ctrlKey&&!l.metaKey&&!l.altKey){we({type:"text",text:l.key}),l.preventDefault();return}we({type:"key",action:"down",key:l.key,code:l.code,keyCode:l.keyCode,modifiers:Ve(l)})}),f.addEventListener("keyup",(l)=>{if(l.target!==f)return;if(l.key.length===1&&!l.ctrlKey&&!l.metaKey&&!l.altKey)return;we({type:"key",action:"up",key:l.key,code:l.code,keyCode:l.keyCode,modifiers:Ve(l)})}),f.addEventListener("paste",(l)=>{let h=l.clipboardData?.getData("text/plain");if(h)l.preventDefault(),we({type:"text",text:h})});function Xe(l){if(!_)return;let h=_;_=null,window.clearTimeout(h.timer),h.resolve(l)}function Ce(l=500){return Xe(!1),new Promise((h)=>{let y=window.setTimeout(()=>{if(_?.timer===y)_=null,h(!1)},l);_={resolve:h,timer:y}})}function ge(){if(Xe(!1),Q){try{if(Q.state!=="closed")Q.close()}catch{}Q=null}Oe="",se=!0}async function Ye(l,h){if(Q&&Q.state==="configured"&&Oe===l)return!0;if(ge(),!de())return!1;try{let y={codec:l,optimizeForLatency:!0},M=await window.VideoDecoder.isConfigSupported(y);if(a||h!==c||!M.supported)return!1;let N=new window.VideoDecoder({output:(r)=>{try{if(a||h!==c)return;let n=r.displayWidth||r.codedWidth,S=r.displayHeight||r.codedHeight;if(n<=0||S<=0)return;let T=m!==n||A!==S;if(k.width!==n||k.height!==S)k.width=n,k.height=S;if(m=n,A=S,k.getContext("2d")?.drawImage(r,0,0,n,S),T)re();Xe(!0)}finally{r.close()}},error:()=>{if(Xe(!1),h===c)fe=!0,X=!1,ge()}});if(N.configure(y),a||h!==c){try{if(N.state!=="closed")N.close()}catch{}return!1}return Q=N,Oe=l,se=!0,!0}catch{return ge(),!1}}async function Se(l){while(!a&&l===c){if(document.visibilityState==="hidden"){u=0,se=!0,await new Promise((M)=>setTimeout(M,400));continue}let h=s?.devices.find((M)=>M.id===o||M.serial===o);if(!h||h.state!=="booted"){await new Promise((M)=>setTimeout(M,600));continue}let y=h.serial??o;try{if(X){let w=se?2000:8000,W=await t.host.serviceRequest({method:"GET",path:`/page/video?serial=${encodeURIComponent(y)}&after=${u}&wait=${w}`});if(a||l!==c)break;if(!X){ge(),d=0;continue}if(W.status===204)continue;if(W.status!==200){await new Promise((Te)=>setTimeout(Te,400));continue}let Me=JSON.parse(W.body);if(Me.mode==="jpeg-fallback"){ue=Me.reason??"codec",X=!1,ge(),d=0;continue}if(Me.reset||Oe!==Me.codec){let Te=await Ye(Me.codec,l);if(a||l!==c)break;if(!Te){fe=!0,X=!1,ge(),d=0;continue}se=!0}let xe=se?Ce(500):null;for(let Te of Me.packets){if(!Q||Q.state!=="configured"||!X)break;if(se&&!Te.keyframe)continue;se=!1;try{let Tt=Un(Te.data);Q.decode(new window.EncodedVideoChunk({type:Te.keyframe?"key":"delta",timestamp:Te.timestampUs,data:Tt})),u=Te.seq}catch{fe=!0,X=!1,ge(),d=0;break}}if(xe){if(await xe,a||l!==c)break;if(!X||!Q||Q.state==="closed"){fe=!0,X=!1,ge(),d=0;continue}}continue}let M=await t.host.serviceRequest({method:"GET",path:`/page/frame?serial=${encodeURIComponent(y)}&after=${d}&wait=8000`});if(a||l!==c)break;if(M.status===204)continue;if(M.status!==200){await new Promise((w)=>setTimeout(w,400));continue}let N=JSON.parse(M.body);if(N.skipped){d=N.seq;continue}let r=Un(N.data);if(a||l!==c)break;let n=new Blob([r],{type:N.mime}),S=await window.createImageBitmap(n);if(a||l!==c){S.close();break}d=N.seq;let T=m!==N.width||A!==N.height;if(k.width!==N.width||k.height!==N.height)k.width=N.width,k.height=N.height;if(m=N.width,A=N.height,k.getContext("2d")?.drawImage(S,0,0,N.width,N.height),S.close(),T)re()}catch{await new Promise((M)=>setTimeout(M,450))}}}Se(c);function ke(l){let h=l?.state==="booted";if(ie.style.display=h?"flex":"none",$e.style.display=h?"none":"block",ye.textContent=l?l.avdName??l.model??l.label:o,Y.style.display=e.canAdd()?"":"none",me.style.display=e.canClose()?"":"none",!h){let y=l?`${l.avdName??l.label} is ${l.state}`:"No device selected",M=l?.state==="booting"?"Waiting for Android to finish booting…":l?.avdName?"Click Boot to start this emulator.":"Pick another device from the toolbar.",N=l?.state==="off"&&l.avdName?{label:"Boot",onClick:()=>{t.act("/boot",{id:l.id,avdName:l.avdName,select:!1})}}:void 0;if(!ae)ae=Ro($e,{title:y,body:M,action:N});else ae.update({title:y,body:M,action:N})}}let V={element:f,getDeviceId:()=>o,setDeviceId:(l)=>{if(l===o)return;if(c+=1,o=l,d=0,u=0,m=0,A=0,j="",oe="",B=!1,C=[],H=!1,J=!1,te+=1,ge(),fe=!1,ue=null,X=de(),s)ke(s.devices.find((h)=>h.id===o||h.serial===o)??null);Se(c)},setFocused:(l)=>{f.classList.toggle("is-focused",l)},updateState:(l)=>{s=l;let h=F!==l.framed;F=l.framed,ie.classList.toggle("is-framed",l.framed);let y=l.devices.find((W)=>W.id===o||W.serial===o)??null,M=y?.state==="booted",N=M&&!G,r=l.streamConfig.codec,n=l.stream.mode,S=g==="h265"&&r==="h264",T=L==="screencap"&&n==="scrcpy",D=y?.id===l.active?.id&&n==="screencap",w=!fe&&r==="h264"&&!D&&(S||T||ue==="codec"||ue==="screencap"&&n==="scrcpy");if(g=r,L=n,!M&&G)d=0,u=0,ge(),fe=!1,ue=null,X=de();else if(M&&!X&&de()&&w)c+=1,d=0,u=0,ge(),ue=null,X=!0,Se(c);if(G=M,ke(y),h||N)re()},dispose:()=>{a=!0,c+=1,B=!1,C=[],H=!1,te+=1,ge(),q.disconnect(),ae?.dispose(),f.remove()}};return V}var Ne=[],St=null,rr=null,Nn=!1;function ar(e){e.host.storage.set(Pn,Ne.map((t)=>t.getDeviceId()))}function nr(e,t){if(St===e)return;St=e;for(let o of Ne)o.setFocused(o===e);t.refresh(!1)}function Ln(e,t,o){if(Ne.length>=sr)return;let s=Cs({initialDeviceId:e,ctrl:t,onFocus:(a)=>nr(a,t),onAdd:()=>{let a=t.getState(),c=new Set(Ne.map((u)=>u.getDeviceId())),d=a?.devices.find((u)=>!c.has(u.id))?.id??a?.devices[0]?.id??e;Ln(d,t,a),ar(t)},onClose:(a)=>{if(Ne.length<=1)return;let c=Ne.indexOf(a);if(c===-1)return;if(Ne.splice(c,1),a.dispose(),St===a&&Ne[0])nr(Ne[0],t);let d=t.getState();if(d)for(let u of Ne)u.updateState(d);ar(t)},canAdd:()=>Ne.length<sr,canClose:()=>Ne.length>1});if(Ne.push(s),cr.append(s.element),!St)nr(s,t);if(o)for(let a of Ne)a.updateState(o)}var mt=_n({targetId:()=>St?.getDeviceId()??null,onReady:(e)=>{if(e.surface==="popover")return;if(!rr)rr=kn(ir,mt,{showFrameToggle:!0,onPickDevice:(t)=>{St?.setDeviceId(t),ar(mt),mt.refresh(!1)}})},onState:(e)=>{if(mt.getReady()?.surface==="popover")return;if(!Nn)Nn=!0,mt.host.storage.get(Pn).then((t)=>{let o=Array.isArray(t)?t.filter((a)=>typeof a==="string"&&a.length>0).slice(0,sr):[],s=o.length>0?o:[e.active?.id??e.devices[0]?.id??"default"];for(let a of s)Ln(a,mt,e)});rr?.update(e);for(let t of Ne)t.updateState(e)}});})();
