(()=>{var Dn=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],Gn=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],ur=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,s]of Dn)t.style.setProperty(o,e.tokens[s]);for(let[o,s,i]of Gn){let c=e.tokens[i]??"";t.style.setProperty(o,c),t.style.setProperty(s,c)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},so=(e,t)=>{if(ur(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var ao=`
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
`;function io(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(s)=>{let i=s.target===e?t:s.target;if(!(i instanceof Element))return;if(!i.hasAttribute("data-oc-scrolling"))i.setAttribute("data-oc-scrolling","");let c=o.get(i);if(c!==void 0)clearTimeout(c);o.set(i,setTimeout(()=>{o.delete(i),i.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var Hn=`(${io.toString()})(document);`;var Vn={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},Q=(e,t)=>`var(--${e}, var(--oc-${Vn[e]}, ${t}))`,Le=Q("surface-background","transparent"),Ct=Q("surface-elevated","transparent"),rt=Q("surface-elevated-foreground","inherit"),xe=Q("surface-foreground","inherit"),te=Q("surface-muted-foreground","gray"),Xn=Q("surface-muted","transparent"),Fe=Q("interactive-border","currentColor"),Te=Q("interactive-hover","transparent"),Ke=Q("interactive-active","transparent"),co=Q("interactive-selection","transparent"),lo=Q("interactive-selection-foreground","inherit"),Ne=Q("primary","currentColor"),uo=Q("primary-text","inherit"),po=Q("error-text","inherit"),$n=Q("font-sans","inherit"),Eo=Q("font-mono","monospace"),fr=Q("radius","9px"),_o=`calc(${fr} - 2px)`,pr=`calc(${fr} - 4px)`,oe=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,Er=`background-image: linear-gradient(${Te}, ${Te});`,fo=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,So="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",_r="box-shadow: var(--oc-sdk-lit);",mo=`inset 0 0.5px 0 0 ${oe(xe,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,Bn=`
:root {
  --oc-sdk-edge: ${oe(xe,16)};
  --oc-sdk-field-bg: ${Ct};
  --oc-sdk-raised-bg: ${Le};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${oe(xe,14)};
  --oc-sdk-field-bg: ${oe(Le,50,Ct)};
  --oc-sdk-raised-bg: ${Ct};
  --oc-sdk-field-lift: ${mo};
  --oc-sdk-raised-lift: ${mo};
  --oc-sdk-lit: ${mo};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,yt=(e)=>{let t=Q(`status-${e}`,"currentColor");return`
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
`,It=`${Bn}
.oc-sdk { color: ${xe}; font-family: ${$n}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${Er} }
.oc-sdk-mono { font-family: ${Eo}; }
.oc-sdk-muted { color: ${te}; }
${yt("success")}${yt("warning")}${yt("error")}${yt("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${Ne}; --oc-sdk-tone-text: ${uo}; }

.oc-sdk-btn { border-radius: ${_o}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${pr}; }
.oc-sdk-btn[data-variant="default"] { color: ${uo}; background: ${oe(Ne,10,Le)}; border-color: ${oe(Ne,12)}; ${_r} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${oe(Ne,16,Le)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${oe(Ne,22,Le)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Xn}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${Te}, ${Te}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${Ke}, ${Ke}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${rt}; ${So} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${Te}, ${Te}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${Ke}, ${Ke}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${Te}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${Ke}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${Q("status-error","red")}; color: ${po}; background: ${oe("var(--oc-sdk-tone)",7,Le)}; border-color: ${oe("var(--oc-sdk-tone)",12)}; ${_r} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${oe("var(--oc-sdk-tone)",9,Le)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${oe("var(--oc-sdk-tone)",11,Le)}; box-shadow: none; }

.oc-sdk-field-note { color: ${te}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${po}; }
.oc-sdk-input { border-radius: ${_o}; background: var(--oc-sdk-field-bg); color: ${rt}; ${fo("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${te}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${Te}, ${Te}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${fo(oe(xe,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${fo(Q("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${Eo}; }

.oc-sdk-search-icon { color: ${te}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${Ne}; }
.oc-sdk-search-clear { border-radius: ${pr}; color: ${te}; }
.oc-sdk-search-clear:hover { background: ${Te}; color: ${xe}; }

.oc-sdk-trigger { border-radius: ${_o}; background: var(--oc-sdk-raised-bg); color: ${rt}; ${So} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${Te}, ${Te}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${Ke}, ${Ke}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${te}; }
.oc-sdk-trigger-chevron { color: ${te}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${rt}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${Ct}; background-clip: padding-box; color: ${rt}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${Te}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${co}; color: ${lo}; }
.oc-sdk-option-check { color: ${xe}; }
.oc-sdk-option[data-destructive="true"] { color: ${po}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${oe(Q("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${te}; }
.oc-sdk-popup-empty { color: ${te}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${Fe}; border-radius: 4px; color: ${xe}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${oe(xe,60,Fe)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${Fe}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${Le}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${Ne}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Er} }
.oc-sdk-check-desc { color: ${te}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${oe(xe,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${te}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${xe}; }
.oc-sdk-tab[aria-selected="true"] { color: ${lo}; background: ${co}; border-color: ${Fe}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${rt}; background: var(--oc-sdk-raised-bg); ${So} }
.oc-sdk-tab-count { color: ${te}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${oe(xe,6)}; color: ${te}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${oe("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${Te}; }
.oc-sdk-row[aria-selected="true"] { background: ${co}; color: ${lo}; }
.oc-sdk-row-lead { font-family: ${Eo}; color: ${te}; }
.oc-sdk-row-sub { color: ${te}; }
.oc-sdk-row-meta { color: ${te}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${te}; }

.oc-sdk-empty-body { color: ${te}; }

.oc-sdk-spinner { color: ${te}; }
.oc-sdk-spinner-ring { border-color: ${Fe}; border-top-color: ${Ne}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${oe("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${te}; }

.oc-sdk-separator { color: ${te}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${oe(Fe,40)}; }

.oc-sdk-progress-label { color: ${te}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${oe(xe,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${Ne}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${Q("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${Q("success-text","inherit")}; }

.oc-sdk-text a { color: ${uo}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${oe(Fe,60)}; }
`,se=`
${ao}
${Fn}
${It}`;var Sr="oc-sdk-ui-style",nt=(e)=>{while(e.firstChild)e.removeChild(e.firstChild)},ae=(e)=>{let t=document.getElementById(Sr);if(t instanceof HTMLStyleElement){if(t.textContent!==e)t.textContent=e;return}io(document);let o=document.createElement("style");o.id=Sr,o.textContent=e,document.head.appendChild(o)},I=(e,t)=>{let o=document.createElement(e);if(t)o.className=t;return o},ke=(e)=>{let t=I("button",e);return t.type="button",t},_e=(e,t)=>{let o=t??"";if(e.textContent!==o)e.textContent=o},Pe=(e,t,o)=>{if(o===void 0||o===null||o==="")e.removeAttribute(t);else if(e.getAttribute(t)!==o)e.setAttribute(t,o)},mr=(e,t)=>{let o=(s)=>{if(s.target instanceof Node&&e.contains(s.target))return;t()};return document.addEventListener("pointerdown",o,!0),()=>{document.removeEventListener("pointerdown",o,!0)}};var Kn=()=>{let e=document.createElement("span");return e.className="oc-sdk-spinner-ring",e.setAttribute("aria-hidden","true"),e},Me=(e,t)=>{ae(se);let o=t,s=ke("oc-sdk oc-sdk-btn"),i=Kn(),c=document.createElement("span");s.append(c),e.append(s);let l=()=>{if(s.dataset.variant=o.variant??"default",s.dataset.size=o.size??"default",s.disabled=Boolean(o.disabled)||Boolean(o.loading),s.dataset.loading=o.loading?"true":"false",s.setAttribute("aria-busy",o.loading?"true":"false"),o.loading&&i.parentNode!==s)s.prepend(i);else if(!o.loading&&i.parentNode===s)i.remove();_e(c,o.label)},E=()=>{if(o.disabled||o.loading)return;o.onClick()};return s.addEventListener("click",E),l(),{update:(f)=>{o={...o,...f},l()},dispose:()=>{s.removeEventListener("click",E),s.remove()}}};var ht=(e,t)=>{ae(se);let o=t,s=I("label","oc-sdk oc-sdk-field"),i=I("span","oc-sdk-field-label"),c=o.multiline?I("textarea","oc-sdk-input"):I("input","oc-sdk-input"),l=I("span","oc-sdk-field-note");s.append(i,c,l),e.append(s);let E=()=>{if(_e(i,o.label),i.hidden=!o.label,c instanceof HTMLInputElement)c.type=o.password?"password":"text";else c.rows=o.rows??3;if(c.value!==o.value)c.value=o.value;c.disabled=Boolean(o.disabled),Pe(c,"placeholder",o.placeholder),c.dataset.mono=o.mono?"true":"false";let x=Boolean(o.error);s.dataset.invalid=x?"true":"false",c.setAttribute("aria-invalid",x?"true":"false");let G=o.error??o.helper??"";_e(l,G),l.hidden=G===""},f=()=>{o.onChange(c.value)};return c.addEventListener("input",f),E(),{update:(x)=>{o={...o,...x},E()},dispose:()=>{c.removeEventListener("input",f),s.remove()}}};var Tr="http://www.w3.org/2000/svg",Wn={search:"M18.031 16.617l4.283 4.282-1.415 1.415-4.282-4.283A8.96 8.96 0 0 1 11 20c-4.968 0-9-4.032-9-9s4.032-9 9-9 9 4.032 9 9a8.96 8.96 0 0 1-1.969 5.617zm-2.006-.742A6.977 6.977 0 0 0 18 11c0-3.868-3.133-7-7-7-3.868 0-7 3.132-7 7 0 3.867 3.132 7 7 7a6.977 6.977 0 0 0 4.875-1.975l.15-.15z",chevron:"M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",check:"M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",close:"M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z"},We=(e,t,o)=>{let s=document.createElementNS(Tr,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=d(t),s.style.height=d(t),s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let i=document.createElementNS(Tr,"path");return i.setAttribute("d",Wn[e]),s.append(i),s};var ze=(e,t="vertical")=>{let[o,s]=t==="vertical"?["ArrowDown","ArrowUp"]:["ArrowRight","ArrowLeft"];if(e.key===o||e.ctrlKey&&e.key.toLowerCase()==="n")return"next";if(e.key===s||e.ctrlKey&&e.key.toLowerCase()==="p")return"previous";if(e.key==="Home")return"first";if(e.key==="End")return"last";return null},st=(e,t,o)=>{let s=e.filter((f)=>!f.disabled);if(s.length===0)return null;let i=s[0],c=s[s.length-1];if(o==="first"||!i||!c)return i?.id??null;if(o==="last")return c.id;let l=s.findIndex((f)=>f.id===t);if(l===-1)return o==="next"?i.id:c.id;return s[Math.min(s.length-1,Math.max(0,l+(o==="next"?1:-1)))]?.id??null};var gr=(e,t)=>`${e}-${t??""}`,To=(e,t,o,s)=>{let i=ke("oc-sdk-option");if(i.id=gr(e,o.id),i.setAttribute("role",t),i.tabIndex=-1,i.disabled=Boolean(o.disabled),t==="option")i.setAttribute("aria-selected",o.selected?"true":"false");i.dataset.destructive=o.destructive?"true":"false";let c=I("span","oc-sdk-option-label");if(c.textContent=o.label,i.append(c),o.hint){let l=I("span","oc-sdk-option-hint");l.textContent=o.hint,i.append(l)}if(t==="option"){i.dataset.mark="check";let l=I("span","oc-sdk-option-check");l.append(We("check",14)),i.append(l)}return i.addEventListener("pointerenter",s.hover),i.addEventListener("click",s.pick),i},go=(e,t,o,s)=>{let i=gr(o,s);for(let c of Array.from(e.children))if(c instanceof HTMLElement&&c.classList.contains("oc-sdk-option"))c.dataset.active=c.id===i?"true":"false";Pe(t,"aria-activedescendant",s?i:null),e.querySelector('[data-active="true"]')?.scrollIntoView({block:"nearest"})};var zn=(e,t)=>{let o=t.getBoundingClientRect();e.style.minWidth=`${Math.round(o.width)}px`,e.style.left=`${Math.round(o.left)}px`,e.style.top=`${Math.round(o.bottom+4)}px`;let s=e.offsetHeight,i=window.innerHeight-o.bottom-8;if(s>i&&o.top-8>i)e.style.top=`${Math.max(8,Math.round(o.top-4-s))}px`;let c=o.left+e.offsetWidth-window.innerWidth+8;if(c>0)e.style.left=`${Math.max(8,Math.round(o.left-c))}px`},Ao=(e,t,o,s)=>{e.append(o),zn(o,t);let i=mr(e,s),c=()=>{s()},l=(E)=>{if(E.target instanceof Node&&o.contains(E.target))return;s()};return window.addEventListener("resize",c),window.addEventListener("scroll",l,!0),()=>{i(),window.removeEventListener("resize",c),window.removeEventListener("scroll",l,!0),o.remove()}};var Ar=(e,t)=>{let o=t.trim().toLowerCase();if(!o)return[...e];return e.filter((s)=>s.label.toLowerCase().includes(o)||s.id.toLowerCase().includes(o))},jn=0,ho=(e,t)=>{ae(se);let o=t,s=`oc-sdk-select-${jn+=1}`,i=I("div","oc-sdk oc-sdk-select"),c=I("span","oc-sdk-field-label");c.id=`${s}-label`;let l=ke("oc-sdk-trigger");l.setAttribute("aria-haspopup","listbox"),l.setAttribute("aria-labelledby",c.id);let E=I("span","oc-sdk-trigger-value");l.append(E,We("chevron",14,"oc-sdk-trigger-chevron")),i.append(c,l),e.append(i);let f="",x=null,G=null,W=I("div","oc-sdk oc-sdk-popup"),U=I("div","oc-sdk-popup-search"),N=I("input","oc-sdk-input");N.type="text",N.autocomplete="off",U.append(N);let g=I("div");g.setAttribute("role","listbox"),g.tabIndex=-1,W.append(g);let v=()=>Ar(o.options,o.searchable?f:""),B=()=>o.searchable?N:g,H=(p)=>{x=p,go(g,B(),s,p)},z=()=>{nt(g);let p=v();if(p.length===0){let _=I("div","oc-sdk-popup-empty");_.textContent="No matches",g.append(_)}for(let _ of p)g.append(To(s,"option",{..._,selected:_.id===o.value},{hover:()=>H(_.id),pick:()=>Ee(_.id)}));H(p.some((_)=>_.id===x)?x:p[0]?.id??null)},j=()=>{let p=G;G=null,p?.(),f="",N.value="",l.setAttribute("aria-expanded","false")},F=()=>{if(G||o.disabled)return;if(x=o.value,N.placeholder=o.searchPlaceholder??"Search",o.searchable)W.prepend(U);else U.remove();z(),G=Ao(i,l,W,j),l.setAttribute("aria-expanded","true"),B().focus()},Ee=(p)=>{if(j(),l.focus(),p!==o.value)o.onChange(p)},re=()=>{if(G)j();else F()},ge=(p)=>{if(!G&&ze(p))p.preventDefault(),F()},fe=(p)=>{let _=ze(p);if(_)p.preventDefault(),H(st(v(),x,_));else if(p.key==="Enter"){if(p.preventDefault(),x)Ee(x)}else if(p.key==="Escape")p.preventDefault(),j(),l.focus();else if(o.searchable&&p.target!==N&&p.key.length===1&&!p.ctrlKey&&!p.metaKey)N.focus()},de=()=>{f=N.value,z()},Ae=(p)=>{if(G&&!(p.relatedTarget instanceof Node&&i.contains(p.relatedTarget)))j()},ie=()=>{_e(c,o.label),c.hidden=!o.label;let p=o.options.find((_)=>_.id===o.value);if(_e(E,p?.label??o.placeholder??"Select"),E.dataset.empty=p?"false":"true",l.disabled=Boolean(o.disabled),G)z()};return l.addEventListener("click",re),l.addEventListener("keydown",ge),W.addEventListener("keydown",fe),N.addEventListener("input",de),i.addEventListener("focusout",Ae),ie(),{update:(p)=>{o={...o,...p},ie()},dispose:()=>{j(),l.removeEventListener("click",re),l.removeEventListener("keydown",ge),W.removeEventListener("keydown",fe),N.removeEventListener("input",de),i.removeEventListener("focusout",Ae),i.remove()}}};var Oo=(e,t)=>{Pe(e,"data-tone",t&&t!=="neutral"?t:null)},Ro=(e,t)=>{ae(se);let o=t,s=I("span","oc-sdk oc-sdk-badge");e.append(s);let i=()=>{_e(s,o.label),Oo(s,o.tone)};return i(),{update:(c)=>{o={...o,...c},i()},dispose:()=>{s.remove()}}};var R="openchamber.sdk",b=1;var bo=128,xo=65536;var kt=128;var Mt=65536;var vo=8000,yo=192000,Co=120000;var hr=(e)=>{let t=[],o=0,s=0;return{push:(i)=>{t.push(i),s+=i.length;while(s-o>e&&t.length>1){let c=t.shift();s-=c?.length??0,o=0}},pull:(i)=>{let c=0;while(c<i.length&&t.length>0){let l=t[0],E=Math.min(i.length-c,l.length-o);if(i.set(l.subarray(o,o+E),c),c+=E,o+=E,o>=l.length)t.shift(),s-=l.length,o=0}i.fill(0,c)},clear:()=>{t.length=0,o=0,s=0},get size(){return s-o}}};var xr=/^[a-z][a-z0-9-]{0,39}$/;var Or=(e)=>Object(e)===e&&!Array.isArray(e),Io=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),Rr=(e)=>String(e)===e&&e.length>=1&&e.length<=60,br=(e)=>String(e)===e&&e.length>=1&&e.length<=80,vr=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!Or(o)||!xr.test(o.id)||!Rr(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!Io(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!Io(o,["kind","id","label","value","options","disabled"]))return!1;if(!br(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let s=new Set;for(let i of o.options){if(!Or(i)||!Io(i,["value","label"])||!br(i.value)||!Rr(i.label)||s.has(i.value))return!1;s.add(i.value)}if(!s.has(o.value))return!1}return!0};var yr=["{id}","{segment}","{segments+}"];var Ni=new Set(yr);var Cr=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var Gi=new Set(Cr);var Ut=20000000,Nt=256;var ko=(e)=>("bytes"in e)?e.bytes.byteLength:e.content.length,Ir=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var kr=/^[A-Za-z0-9_-]{1,80}$/;var Mr=["left","right","top","bottom"];var Ur=(e,t=0,o={remaining:16000})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let i of s)if(!Ur(i,t+1,o))return!1;return!0},Mo=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(Mo);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(Mo)}return String(e)===e||Number.isFinite(e)},Uo=(e)=>{try{if(String(e.id)!==e.id||!kr.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!Mr.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Ur(e.data)||!Mo(e.data))return!1;return JSON.stringify(e.data).length<=16000}catch{return!1}};var Nr=/^[0-9a-f]{7,64}$/i,Lr=(e)=>Nr.test(e),No=255,Pr=(e,t,o)=>({openSurface:(s,i)=>e({channel:R,v:b,type:"open-surface",id:t(),payload:i===void 0?{surfaceId:s}:{surfaceId:s,options:i}}),openCommit:(s)=>Lr(s)?e({channel:R,v:b,type:"open-commit",id:t(),payload:{sha:s}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:s})=>{let i=s.trim();if(!i||i.length>No)return o(`Base must contain 1 to ${No} characters.`);return e({channel:R,v:b,type:"open-walkthrough",id:t(),payload:{base:i}})}});var Po=2000;var Dr=["file","directory","other","missing"],wo=(e)=>Boolean(e&&"sessionId"in e),Do=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var Lt=500,Pt=32000,Gr=16000,Hr=128,Vr=200,wt=2000,Xr=16000,$r=80,Br=200,Fr=16000;var Kr=2000;var Go=20000,Dt=1024,Gt=2000000;var Ht=64000,Vt=8000,Ho=4000;var Vo=960000;var Wr=999,zr=1e4,Ot=500,jr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],Qr=["stopped","starting","ready","failed"],ns=new Set(jr),Jr=(e)=>ns.has(e),Yr=(e)=>e&&Jr(e)?e:"HOST_REJECTED",at=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(at);if(Object(e)===e)return Object.values(e).every(at);return!1},Zr=(e)=>at(e)&&JSON.stringify(e).length<=Fr,wr=(e)=>e?.trim().slice(0,Br)??"",je=(e)=>{let t=e.id.trim().slice(0,Hr),o=e.title.trim().slice(0,Vr),s=e.url.trim().slice(0,wt),i=e.text?.trim().slice(0,Xr),c=e.author?.trim().slice(0,$r),l=e.kind==="pull"?"pull":"issue",E={providerId:e.providerId.trim(),id:t,title:o||t,url:s,kind:l};if(i)E.text=i;if(c)E.author=c;if(l==="pull"){let f=wr(e.branches?.head),x=wr(e.branches?.base);if(f&&x)E.branches={head:f,base:x}}if(Zr(e.data))E.data=e.data;return E},Xo=(e)=>{let t=je(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},$o=(e)=>{let t={text:e.text.trim().slice(0,Gr)};if(e.send)t.send=!0;return t},Bo=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(Wr,Math.max(0,Math.round(e)))},Fo=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(zr,Math.max(0,Math.ceil(e)))};var it=(e)=>e.length>0&&e.length<=Dt&&!e.includes("\x00")&&!e.includes("\\");var Xt=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>Kr)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},ss=new Set(Qr),Ko=(e)=>Boolean(e&&"status"in e&&ss.has(String(e.status))&&!("body"in e)),$t=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),Wo=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),zo=(e)=>Boolean(e&&"written"in e&&e.written===!0),jo=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),as=new Set(Dr),Qo=(e)=>Boolean(e&&"kind"in e&&"size"in e&&as.has(String(e.kind))&&Number.isFinite(e.size)),Jo=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),is=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),cs=(e)=>Object(e)===e?e:null,Lo=(e)=>String(e)===e&&e.length>0,ls=(e)=>{if(!Lo(e.id))return null;if(e.ok===!0){let t={channel:R,v:b,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&Lo(e.error))return{channel:R,v:b,type:"result",id:e.id,ok:!1,error:e.error,code:Yr(Lo(e.code)?e.code:void 0)};return null},Yo=(e)=>{let t=cs(e);if(!t||t.channel!==R||t.v!==b)return null;if(t.type==="result")return ls(t);if(!is.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var qr=(e,t,o,s)=>{let i={channel:R,v:b},c=(E)=>E!==void 0&&(!E.trim()||E.length>1024),l=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(E)=>{if(c(E.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(E.sessionId!==void 0&&!s())return l();return e({...i,type:"session-link",id:t(),payload:{...je(E),sessionId:E.sessionId}})},sessionUnlink:({url:E,sessionId:f})=>{if(c(f))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!s())return l();let x=E.trim().slice(0,wt);if(!x)return o("BAD_PATH","A link URL is required.");return e({...i,type:"session-unlink",id:t(),payload:{url:x,sessionId:f}})}}};var en=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),s=String(t.dataUrl),i=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&s===t.dataUrl&&s.startsWith("data:")&&(i===null||i===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),s=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(s===null||s===t.color)}return!1};var tn=(e,t,o,s)=>{let i={channel:R,v:b},c=async(l)=>{if(l.kind!=="projects")o(l.projectId);let E=await e({...i,type:"workspace-read",id:t(),payload:l});if(!E||!("kind"in E)||!("state"in E)||E.kind!==l.kind)return s("Host did not return workspace data.");return E};return{listProjects:async()=>{let l=await c({kind:"projects"});if(l.kind!=="projects")return s("Expected projects.");return l},getProjectIcon:async(l)=>{o(l);let E=await e({...i,type:"project-icon",id:t(),payload:{projectId:l}});if(!en(E))return s("Host did not return a project icon.");return E},listWorktrees:async(l)=>{let E=await c({kind:"worktrees",projectId:l});if(E.kind!=="worktrees")return s("Expected worktrees.");return E},listSessions:async(l)=>{let E=await c({kind:"sessions",projectId:l});if(E.kind!=="sessions")return s("Expected sessions.");return E}}};var on=(e)=>("key"in e)&&("metaKey"in e)&&("ctrlKey"in e),ds=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s";class T extends Error{code;constructor(e,t){super(t);this.name="HostRequestError",this.code=e}}var rn=()=>Promise.reject(new T("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Bt=()=>Promise.reject(new T("BAD_PATH",`File path must be 1 to ${Dt} characters without NUL or backslash.`)),Ft=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new T("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},h=(e)=>(e.value+=1,`oc-${e.value}`),Zo=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new T("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((r)=>r===t.parent),s=e.requestTimeoutMs??Go,i=new Set,c=new Set,l=new Set,E=new Set,f=new Set,x=new Set,G=new Set,W=new Set,U=new Set,N=new Set,g=new Set,v=new Set,B=[],H=null,z=null,j=new Set,F=new Set,Ee=null,re=null,ge=!1,fe=new Map,de=new Map,Ae=new Map,ie=!1,p={value:0},_=null,he=null,Ue=!1,Z=!1,Oe=null,V=null,ce=(r)=>{if(!r)return null;return{sessionId:r.id,phase:r.busy?"started":"completed"}},le=(r)=>{t.parent.postMessage(r,"*")},Ze=()=>{if(ie||t.parent===t||v.size===0||_?.features?.lateGenerateResults!==!0)return;le({channel:R,v:b,type:"generate-late-listen"})},y=(r,n)=>{for(let m of r)try{m(n)}catch(S){console.error(S)}},qe=(r)=>{if(!(r instanceof MessageEvent))return;if(!o(r.source))return;let n=Yo(r.data);if(!n)return;if(n.type==="workspace"){let S=de.get(n.payload.subscriptionId);if(S)y([S],n.payload.snapshot);return}if(n.type==="shells"){let S=Ae.get(n.payload.subscriptionId);if(S)y([S],n.payload.snapshot);return}if(n.type==="microphone-audio"){V?.queue.push(n.payload.samples);return}if(n.type==="microphone-ended"){let S=V;if(!S)return;V=null,S.release(),y(S.endedListeners,n.payload.reason);return}if(n.type==="ready"){if(_=n.payload,he=ce(n.payload.session),y(i,n.payload),y(c,n.payload.directory),y(l,n.payload.session),he)y(E,he);if(y(f,n.payload.connection),y(x,n.payload.settings),y(G,n.payload.item),n.payload.block)y(W,n.payload.block);Ze();return}if(n.type==="service-event"){y(U,n.payload);return}if(n.type==="generate-late"){if(v.size===0)B.push(n.payload);else y(v,n.payload);return}if(n.type==="directory"){if(_)_={..._,directory:n.payload.directory};y(c,n.payload.directory);return}if(n.type==="session"){if(_)_={..._,session:n.payload.session};if(!n.payload.session)he=null;else if(he?.sessionId!==n.payload.session.id)he=ce(n.payload.session);y(l,n.payload.session);return}if(n.type==="session-lifecycle"){he=n.payload,y(E,n.payload);return}if(n.type==="connection"){if(_)_={..._,connection:n.payload.connection};y(f,n.payload.connection);return}if(n.type==="settings"){if(_)_={..._,settings:n.payload.settings};y(x,n.payload.settings);return}if(n.type==="item"){if(_)_={..._,item:n.payload.item};y(G,n.payload.item);let S=r.ports[0];S?.postMessage(null),S?.close();return}if(n.type==="status-control-event"){y(N,n.payload);return}if(n.type==="popover-closed"){y(g,n.payload);return}if(n.type==="action"){let S=(M)=>{if(!ie)le({channel:R,v:b,type:"action-result",id:n.id,payload:M})},k=z;if(!k){S({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>k(n.payload)).then(()=>S({ok:!0}),(M)=>{let K=(M instanceof Error?M.message:String(M)).trim();S({ok:!1,error:(K||"Action failed.").slice(0,Ot)})});return}if(n.type==="file-open"){let S=n.payload;if(re&&Ir(re,S))return;re=S,y(j,n.payload);return}if(n.type==="file-saved"){y(F,n.payload.version);return}if(n.type==="file-snapshot"){let S=(K)=>{if(!ie)le({channel:R,v:b,type:"file-snapshot-result",id:n.id,payload:K})},k=(K)=>S({error:(K.trim()||"Could not read the edited file.").slice(0,Ot)}),M=Ee;if(!M){k("This extension does not edit files.");return}Promise.resolve().then(()=>M(n.payload.purpose)).then((K)=>{if(ko(K)>Ut){k(`The file is over ${Ut} ${"bytes"in K?"bytes":"characters"}.`);return}if(K.version.length>Nt){k(`The snapshot version is over ${Nt} characters.`);return}S({snapshot:"bytes"in K?{bytes:K.bytes,version:K.version}:{content:K.content,version:K.version}})},(K)=>k(K instanceof Error?K.message:String(K)));return}if(n.type==="resolve"){let S=(M)=>{le({channel:R,v:b,type:"resolve-result",id:n.id,payload:M})},k=H;if(!k){S({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>k(n.payload)).then((M)=>S({item:M?je(M):null}),(M)=>{let K=(M instanceof Error?M.message:String(M)).trim();S({error:(K||"Command failed.").slice(0,Ot)})});return}let m=fe.get(n.id);if(!m)return;if(clearTimeout(m.timer),fe.delete(n.id),n.ok){m.resolve(n.payload);return}m.reject(new T(n.code,n.error))};t.addEventListener("message",qe),le({channel:R,v:b,type:"hello"});let q=(r,n=s)=>{if(ie||t.parent===t)return Promise.reject(new T("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((m,S)=>{let k=setTimeout(()=>{fe.delete(r.id),S(new T("HOST_TIMEOUT","Host did not answer in time."))},n);fe.set(r.id,{resolve:m,reject:S,timer:k}),le(r)})},J=(r)=>q(r).then(()=>{return}),X={channel:R,v:b},Re=(r)=>{if(!ie&&t.parent!==t)le(r)},pt=()=>Re({...X,type:"file-save"}),we=()=>{if(!ie&&t.parent!==t)le({...X,type:"microphone-close",id:h(p)})},bt=async()=>{if(V)throw new T("HOST_REJECTED","The microphone is already open in this frame.");if(_?.features?.microphone!==!0)throw new T("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let r=globalThis.AudioContext;if(typeof r!=="function")throw new T("UNSUPPORTED","This frame has no Web Audio.");let n=new r;if(n.sampleRate<vo||n.sampleRate>yo)throw n.close().catch(()=>{return}),new T("UNSUPPORTED",`Audio at ${n.sampleRate} Hz is not supported.`);let m=n.state==="suspended"?n.resume().catch(()=>{return}):void 0,S=hr(Math.round(n.sampleRate/4)),k=n.createScriptProcessor(1024,1,1);k.onaudioprocess=(me)=>S.pull(me.outputBuffer.getChannelData(0));let M=n.createMediaStreamDestination();k.connect(M);let K=new Set,De={queue:S,endedListeners:K,release:()=>{k.onaudioprocess=null,k.disconnect(),S.clear();for(let me of M.stream.getTracks())me.stop();n.close().catch(()=>{return})}};V=De;try{let me=await q({...X,type:"microphone-open",id:h(p),payload:{sampleRate:n.sampleRate}},Co);if(!me||!("opened"in me)||me.opened!==!0)throw new T("HOST_REJECTED","Host did not open the microphone.");if(await m,V!==De)throw new T("DISCONNECTED","The microphone closed while it was opening.")}catch(me){if(V===De)V=null;throw De.release(),we(),me}return{stream:M.stream,close:()=>{if(V!==De)return;V=null,De.release(),we()},onEnded:(me)=>(K.add(me),()=>{K.delete(me)})}},Et=(r)=>{if(!on(r)||!ds(r))return;r.preventDefault(),pt()},He=(r)=>{if(!on(r)||r.key!=="Escape"||_?.surface!=="popover"||!_.popover)return;r.preventDefault(),ft(_.popover.id,"escape").catch(()=>{return})},be=()=>{let r=_?.surface==="popover"?_.popover:void 0;if(!r)return;let n=Ue||Z;if(Oe===n)return;Oe=n,St(r.id,n).catch(()=>{return})},Ve=()=>{if(_?.surface!=="popover"||Ue)return;Ue=!0,be()},_t=(r)=>{if(_?.surface!=="popover"||r.relatedTarget!==null||!Ue)return;Ue=!1,be()},ue=()=>{if(_?.surface!=="popover"||Z)return;Z=!0,be()},ye=()=>{if(_?.surface!=="popover"||!Z)return;Z=!1,be()},L=(r,n=1024)=>{if(!r.trim()||r.length>n)throw new T("HOST_REJECTED",`Identity must contain 1 to ${n} characters.`)},Xe=async(r,n)=>{if(r.kind!=="projects")L(r.projectId);let m=h(p);de.set(m,n);try{await J({...X,type:"workspace-subscribe",id:h(p),payload:{subscriptionId:m,query:r}})}catch(S){if(de.delete(m),!ie)le({...X,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:m}});throw S}return()=>{if(!de.delete(m)||ie)return;le({...X,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:m}})}},xt=async(r,n)=>{if(r.kind==="session")L(r.sessionId);if(r.kind==="project")L(r.projectId);let m=h(p);Ae.set(m,n);try{await J({...X,type:"shells-subscribe",id:h(p),payload:{subscriptionId:m,scope:r}})}catch(S){if(Ae.delete(m),!ie)le({...X,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:m}});throw S}return()=>{if(!Ae.delete(m)||ie)return;le({...X,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:m}})}},Se=async(r)=>{if("key"in r&&(r.key.length===0||r.key.length>bo))throw new T("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(r.op==="set"&&!at(r.value))throw new T("HOST_REJECTED","Storage values must be JSON.");if(r.op==="set"&&new TextEncoder().encode(JSON.stringify(r.value)).length>xo)throw new T("HOST_REJECTED","Storage value exceeds 64 KiB.");if(r.scope==="device"&&_?.features?.deviceStorage!==!0)throw new T("UNSUPPORTED","This host does not support device storage.");let n=await q({...X,type:"storage",id:h(p),payload:r});if(!n||!("storage"in n)||n.op!==r.op)throw new T("HOST_REJECTED","Host did not return storage data.");return n},ft=(r,n)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===r)?Promise.reject(new T("UNSUPPORTED","This host does not support popovers.")):J({...X,type:"popover-close",id:h(p),payload:n?{id:r,reason:n}:{id:r}}),St=(r,n)=>_?.features?.popovers!==!0&&!(_?.surface==="popover"&&_.popover?.id===r)?Promise.reject(new T("UNSUPPORTED","This host does not support popovers.")):J({...X,type:"popover-anchor",id:h(p),payload:{id:r,active:n}});return t.addEventListener("keydown",He,!0),t.addEventListener("pointerover",Ve),t.addEventListener("pointermove",Ve),t.addEventListener("pointerout",_t),t.addEventListener("focus",ue),t.addEventListener("blur",ye),{onAction:(r)=>(z=r,()=>{if(z===r)z=null}),...tn(q,()=>h(p),L,(r)=>Promise.reject(new T("HOST_REJECTED",r))),onProjects:(r)=>Xe({kind:"projects"},(n)=>{if(n.kind==="projects")r(n)}),onWorktrees:(r,n)=>Xe({kind:"worktrees",projectId:r},(m)=>{if(m.kind==="worktrees")n(m)}),onSessions:(r,n)=>Xe({kind:"sessions",projectId:r},(m)=>{if(m.kind==="sessions")n(m)}),onRunningShells:(r,n)=>xt(r,n),readShellOutput:async(r,n)=>{L(r,kt);let m=n?.cursor;if(m!==void 0&&(!Number.isInteger(m)||m<0))throw new T("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let S=n?.tailBytes;if(S!==void 0&&(!Number.isInteger(S)||S<1||S>Mt))throw new T("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Mt}.`);let M=await q({...X,type:"shell-output",id:h(p),payload:{shellId:r,cursor:m,tailBytes:S}});if(!M||typeof M.output!=="string"||!Number.isFinite(M.cursor))throw new T("HOST_REJECTED","Host did not return shell output.");return M},stopShell:async(r)=>{if(L(r,kt),(await q({...X,type:"shell-stop",id:h(p),payload:{shellId:r}}))?.stopped!==!0)throw new T("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(r,n)=>{L(r),await J({...X,type:"open-session",id:h(p),payload:{sessionId:r,messageId:n?.messageId}})},storage:{get:async(r,n)=>{let m=Ft(n),S={op:"get",key:r};if(m)S.scope=m;let k=await Se(S);return k.op==="get"&&k.found?k.value:void 0},set:async(r,n,m)=>{let S=Ft(m),k={op:"set",key:r,value:n};if(S)k.scope=S;await Se(k)},delete:async(r,n)=>{let m=Ft(n),S={op:"delete",key:r};if(m)S.scope=m;await Se(S)},keys:async(r)=>{let n=Ft(r),m={op:"keys"};if(n)m.scope=n;let S=await Se(m);if(S.op!=="keys")throw new T("HOST_REJECTED","Expected storage keys.");return S.keys}},onReady:(r)=>{if(i.add(r),_)r(_);return()=>{i.delete(r)}},onDirectory:(r)=>{if(c.add(r),_)r(_.directory);return()=>{c.delete(r)}},onSession:(r)=>{if(l.add(r),_)r(_.session);return()=>{l.delete(r)}},onSessionLifecycle:(r)=>{if(E.add(r),he)r(he);return()=>{E.delete(r)}},onConnection:(r)=>{if(f.add(r),_)r(_.connection);return()=>{f.delete(r)}},onSettings:(r)=>{if(x.add(r),_)r(_.settings);return()=>{x.delete(r)}},onItem:(r)=>{if(G.add(r),_)r(_.item);return()=>{G.delete(r)}},onBlock:(r)=>{if(W.add(r),_?.block)r(_.block);return()=>{W.delete(r)}},onServiceEvent:(r)=>(U.add(r),()=>{U.delete(r)}),onStatusControl:(r)=>(N.add(r),()=>{N.delete(r)}),onPopoverClosed:(r)=>(g.add(r),()=>{g.delete(r)}),setStatusControls:(r)=>{if(_?.features?.statusControls!==!0)return Promise.reject(new T("UNSUPPORTED","This host does not support status controls."));if(!vr(r))return Promise.reject(new T("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return J({...X,type:"status-controls",id:h(p),payload:{controls:r}})},openPopover:(r)=>{if(_?.features?.popovers!==!0)return Promise.reject(new T("UNSUPPORTED","This host does not support popovers."));if(!Uo(r))return Promise.reject(new T("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return J({...X,type:"popover-open",id:h(p),payload:r})},closePopover:ft,setPopoverAnchorActive:St,onResolve:(r)=>(H=r,()=>{if(H===r)H=null}),toast:(r)=>{let n=r.message.trim();if(!n||n.length>Lt)return Promise.reject(new T("HOST_REJECTED",`Toast message must contain 1 to ${Lt} characters.`));if(r.copy&&r.copy!==!0&&(!r.copy.text.length||r.copy.text.length>Pt))return Promise.reject(new T("HOST_REJECTED",`Toast copy text must contain 1 to ${Pt} characters.`));return J({channel:R,v:b,type:"toast",id:h(p),payload:{...r,message:n}})},openUrl:(r)=>J({channel:R,v:b,type:"open-url",id:h(p),payload:{url:r}}),...Pr(J,()=>h(p),(r)=>Promise.reject(new T("HOST_REJECTED",r))),answerBlock:(r)=>J({channel:R,v:b,type:"block-answer",id:h(p),payload:{text:r.trim().slice(0,Po)}}),writeClipboard:(r)=>J({channel:R,v:b,type:"clipboard-write",id:h(p),payload:{text:r}}),compose:(r)=>J({channel:R,v:b,type:"compose",id:h(p),payload:r}),attach:(r)=>J({channel:R,v:b,type:"attach",id:h(p),payload:je(r)}),startSession:async(r)=>{if(r.projectId!==void 0)L(r.projectId);let n=r.worktree;if(n&&n!==!0)if(n.kind==="existing")L(n.directory);else{if(n.name!==void 0)L(n.name,200);if(n.baseBranch!==void 0)L(n.baseBranch,200)}let m=await q({channel:R,v:b,type:"start-session",id:h(p),payload:Xo(r)},e.requestTimeoutMs??180000);if(!wo(m))throw new T("HOST_REJECTED","Host did not return a session.");return m},prompt:(r)=>q({channel:R,v:b,type:"prompt",id:h(p),payload:$o(r)}).then((n)=>{if(!Do(n))throw new T("HOST_REJECTED","Host did not return a prompt result.");return n}),...qr(J,()=>h(p),(r,n)=>Promise.reject(new T(r,n)),()=>_?.features?.sessionLinks===!0),close:()=>J({channel:R,v:b,type:"close",id:h(p)}),oauthStart:()=>J({channel:R,v:b,type:"oauth-start",id:h(p)}),oauthDisconnect:()=>J({channel:R,v:b,type:"oauth-disconnect",id:h(p)}),request:(r)=>(Xt(r.path)?q({channel:R,v:b,type:"request",id:h(p),payload:r}):rn()).then((n)=>{if(!$t(n))throw new T("HOST_REJECTED","Host request result was empty.");return n}),serviceRequest:(r)=>(Xt(r.path)?q({channel:R,v:b,type:"service-request",id:h(p),payload:r}):rn()).then((n)=>{if(!$t(n))throw new T("HOST_REJECTED","Host service request result was empty.");return n}),serviceStatus:()=>q({channel:R,v:b,type:"service-status",id:h(p)}).then((r)=>{if(!Ko(r))throw new T("HOST_REJECTED","Host did not return service status.");return r}),readFile:(r)=>(it(r)?q({channel:R,v:b,type:"file-read",id:h(p),payload:{path:r}}):Bt()).then((n)=>{if(!Wo(n))throw new T("HOST_REJECTED","Host did not return file content.");return n}),writeFile:(r,n)=>{if(!it(r))return Bt();if(n.length>Gt)return Promise.reject(new T("FILE_TOO_LARGE",`Content is over ${Gt} characters.`));return q({channel:R,v:b,type:"file-write",id:h(p),payload:{path:r,content:n}}).then((m)=>{if(!zo(m))throw new T("HOST_REJECTED","Host did not confirm the write.");return m})},listDir:(r)=>(it(r)?q({channel:R,v:b,type:"file-list",id:h(p),payload:{path:r}}):Bt()).then((n)=>{if(!jo(n))throw new T("HOST_REJECTED","Host did not return directory entries.");return n}),stat:(r)=>(it(r)?q({channel:R,v:b,type:"file-stat",id:h(p),payload:{path:r}}):Bt()).then((n)=>{if(!Qo(n))throw new T("HOST_REJECTED","Host did not return file status.");return n}),generate:(r)=>{let n=r.prompt.trim(),m=r.system?.trim();if(n.length===0||n.length>Ht)return Promise.reject(new T("HOST_REJECTED",`Prompt must be 1 to ${Ht} characters.`));if(m!==void 0&&(m.length===0||m.length>Vt))return Promise.reject(new T("HOST_REJECTED",`System prompt must be 1 to ${Vt} characters.`));let S=r.maxOutputTokens===void 0?void 0:Math.min(Ho,Math.max(1,Math.floor(r.maxOutputTokens)));if(S!==void 0&&!Number.isFinite(S))return Promise.reject(new T("HOST_REJECTED","maxOutputTokens must be a number."));let k={prompt:n};if(m!==void 0)k.system=m;if(S!==void 0)k.maxOutputTokens=S;return q({channel:R,v:b,type:"generate",id:h(p),payload:k},e.requestTimeoutMs??Vo).then((M)=>{if(!Jo(M))throw new T("HOST_REJECTED","Host did not return generated text.");return M})},onLateGenerateResult:(r)=>{v.add(r);for(let n of B.splice(0))y([r],n);return Ze(),()=>{v.delete(r)}},openMicrophone:bt,setBadge:(r)=>J({channel:R,v:b,type:"badge",id:h(p),payload:{count:Bo(r)}}),setHeight:(r)=>J({channel:R,v:b,type:"resize",id:h(p),payload:{height:Fo(r)}}),onFileOpen:(r)=>{if(j.add(r),!ge)ge=!0,t.addEventListener("keydown",Et,!0);if(re)r(re);return()=>{j.delete(r)}},onFileSnapshot:(r)=>(Ee=r,()=>{if(Ee===r)Ee=null}),onFileSaved:(r)=>(F.add(r),()=>{F.delete(r)}),reportFileChange:(r)=>Re({...X,type:"file-change",payload:{dirty:r.dirty,edited:r.edited}}),requestFileSave:pt,reportFileUnsupported:()=>Re({...X,type:"file-unsupported"}),dispose:()=>{for(let r of de.keys())le({...X,type:"workspace-unsubscribe",id:h(p),payload:{subscriptionId:r}});de.clear();for(let r of Ae.keys())le({...X,type:"shells-unsubscribe",id:h(p),payload:{subscriptionId:r}});if(Ae.clear(),V)we(),V.release(),V=null;if(ie=!0,H=null,z=null,Ee=null,j.clear(),F.clear(),ge)t.removeEventListener("keydown",Et,!0);t.removeEventListener("message",qe),t.removeEventListener("keydown",He,!0),t.removeEventListener("pointerover",Ve),t.removeEventListener("pointermove",Ve),t.removeEventListener("pointerout",_t),t.removeEventListener("focus",ue),t.removeEventListener("blur",ye);for(let r of fe.values())clearTimeout(r.timer),r.reject(new T("HOST_UNAVAILABLE","Host client was disposed."));fe.clear(),i.clear(),c.clear(),l.clear(),E.clear(),f.clear(),x.clear(),G.clear(),W.clear(),U.clear(),N.clear(),g.clear(),v.clear(),B.length=0}}};var nn=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Ec=new Set(nn);var sn=["none","agent","user"];var fc=new Set(sn);function ve(e){let t=e.trim();if(!t)return"";if(t.startsWith("["))return t.includes("]:")?t:`${t}:5555`;if((t.match(/:/g)??[]).length===0)return`${t}:5555`;return t}function ct(e){if(!Array.isArray(e))return[];let t=new Set,o=[];for(let s of e){if(typeof s!=="string")continue;let i=ve(s);if(!i||t.has(i))continue;t.add(i),o.push(i)}return o}function an(e,t){let o=ve(t);if(!o)return[...e];let s=ct(e);if(!s.includes(o))s.push(o);return s}function qo(e,t){let o=t.trim(),s=ve(t);return ct(e).filter((i)=>i!==o&&i!==s)}function lt(e,t){let o=t.trim();if(!o)return null;let s=e.find((c)=>c.id===o||c.serial===o);if(s)return s;if(o.startsWith("avd:")){let c=o.slice(4),l=e.find((E)=>E.avdName===c);if(l)return l}let i=ve(o);if(i&&i!==o){let c=e.find((l)=>l.id===i||l.serial===i);if(c)return c}return null}function cn(e,t,o=new Set){let s=new Set;for(let l of t){if(l.id){if(s.add(l.id),l.transport==="tcp")s.add(ve(l.id))}if(l.serial){if(s.add(l.serial),l.transport==="tcp")s.add(ve(l.serial))}}let i=new Set;for(let l of o){let E=ve(l);if(E)i.add(E)}let c=[];for(let l of ct(e)){if(i.has(l)||s.has(l))continue;c.push(l)}return c}function er(e){if(!e?.serial)return!1;if(e.transport==="tcp")return e.state==="booted"||e.state==="booting"||e.state==="offline"||e.state==="unauthorized";return e.kind==="emulator"&&(e.state==="booted"||e.state==="offline")}function ln(e){let t=Zo(),o=null,s=null,i=!1,c=null,l=!1,E=0;function f(g){let v=e.targetId?.();if(!v)return g;let B=lt(g.devices,v),H=B?.id??null;if(g.active?.id===B?.id&&g.selectedId===H)return g;return{...g,selectedId:H,active:B}}function x(g){let v=e.targetId?.();if(v&&!g.includes("?")&&(g==="/stream-config"||g==="/quality"||g==="/frame"))return`${g}?id=${encodeURIComponent(v)}`;return g}async function G(g,v,B){try{let H=await t.serviceRequest({method:"POST",path:x(g),body:JSON.stringify(v??{})});if(H.status>=400){let F=`Action failed (${H.status})`;try{let Ee=JSON.parse(H.body);if(Ee.error)F=Ee.error;else if(Ee.message)F=Ee.message}catch{}if(!B?.silent)await t.toast({kind:"error",message:F});return{ok:!1,error:F}}let z=JSON.parse(H.body),j=f(z);if(o=j,e.onState(j,W),z.detail&&!B?.silent)await t.toast({kind:"success",message:z.detail});return{ok:!0,state:z}}catch(H){let z=H instanceof Error?H.message:String(H);if(!B?.silent)await t.toast({kind:"error",message:z});return{ok:!1,error:z}}}let W={host:t,getState:()=>o,getReady:()=>s,post:G,act:async(g,v)=>{if(i)return o;i=!0;try{let B=await G(g,v);return B.ok?B.state:o}finally{i=!1}},refresh:async(g=!0)=>{await U(g)}};async function U(g=!1){if(l)return;try{let v=e.targetId?.(),B=new URLSearchParams;if(g)B.set("refresh","1");if(v)B.set("id",v);let H=B.toString(),z=await t.serviceRequest({method:"GET",path:H?`/state?${H}`:"/state"});if(z.status===200){if(g)E=Date.now();let j=JSON.parse(z.body);o=f(j),e.onState(o,W)}}catch{}}function N(){if(c!==null)window.clearTimeout(c);if(l||document.visibilityState==="hidden")return;let g=Boolean(o?.devices.some((v)=>v.state==="booting"))||o?.active?.state==="booted"&&o?.stream.running===!1;c=window.setTimeout(async()=>{let v=E===0||Date.now()-E>=1e4;await U(v),N()},g?1500:3000)}return document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")U(!0).then(()=>N());else if(c!==null)window.clearTimeout(c),c=null}),window.addEventListener("pagehide",()=>{if(l=!0,c!==null)window.clearTimeout(c)}),t.onReady((g)=>{if(s=g,so(g,document.documentElement),e.onReady?.(g,W),!o)U(!0).then(()=>N())}),W}var dn=[{value:0,label:"Native"},{value:1440,label:"1440p"},{value:1080,label:"1080p"},{value:720,label:"720p"},{value:540,label:"540p"}],un=[{value:60,label:"60 fps"},{value:30,label:"30 fps"},{value:15,label:"15 fps"}],Kt=[{value:12000000,label:"12 Mbps"},{value:8000000,label:"8 Mbps"},{value:4000000,label:"4 Mbps"},{value:2000000,label:"2 Mbps"},{value:1500000,label:"1.5 Mbps"},{value:1e6,label:"1 Mbps"}],Wt=[{value:"h264",label:"H.264"},{value:"h265",label:"H.265"}],zt=[{value:2,label:"Best (2)"},{value:4,label:"High (4)"},{value:6,label:"Medium (6)"},{value:9,label:"Fast (9)"},{value:12,label:"Low (12)"}];function us(e){switch(e){case"full":return{maxSize:0,maxFps:30,bitRate:8000000,jpegQ:4};case"balanced":return{maxSize:1080,maxFps:30,bitRate:4000000,jpegQ:6};case"fast":return{maxSize:720,maxFps:15,bitRate:1500000,jpegQ:9}}}function Ge(e){return{...us(e),codec:"h264"}}var Rt=Ge("balanced");function Qe(e,t){return e.maxSize===t.maxSize&&e.maxFps===t.maxFps&&e.bitRate===t.bitRate&&e.codec===t.codec&&e.jpegQ===t.jpegQ}function pn(e){for(let t of["full","balanced","fast"])if(Qe(e,Ge(t)))return t;return"custom"}function En(e,t){return e.maxSize!==t.maxSize||e.maxFps!==t.maxFps||e.bitRate!==t.bitRate||e.codec!==t.codec}var ps=new Set(["maxSize","maxFps","bitRate","codec","jpegQ"]);function _n(e){if(!e||typeof e!=="object"||Array.isArray(e))return null;let t=Object.entries(e);if(t.length===0)return null;let o,s,i,c,l;for(let[E,f]of t){if(!ps.has(E))return null;switch(E){case"maxSize":{if(typeof f!=="number"||!Number.isInteger(f)||f!==0&&(f<128||f>4096))return null;o=f;break}case"maxFps":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>120)return null;s=f;break}case"bitRate":{if(typeof f!=="number"||!Number.isInteger(f)||f<1e5||f>50000000)return null;i=f;break}case"codec":{if(f!=="h264"&&f!=="h265")return null;c=f;break}case"jpegQ":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>31)return null;l=f;break}}}return{...o!==void 0?{maxSize:o}:{},...s!==void 0?{maxFps:s}:{},...i!==void 0?{bitRate:i}:{},...c!==void 0?{codec:c}:{},...l!==void 0?{jpegQ:l}:{}}}var fn=[{id:"full",label:"Native",summary:"Native · 30 fps · 8 Mbps · H.264 · JPEG High (4)",config:Ge("full")},{id:"balanced",label:"1080p",summary:"1080p · 30 fps · 4 Mbps · H.264 · JPEG Medium (6)",config:Ge("balanced")},{id:"fast",label:"720p",summary:"720p · 15 fps · 1.5 Mbps · H.264 · JPEG Fast (9)",config:Ge("fast")}];function tr(e){let o=[e.maxSize===0?"Native":`${e.maxSize}p`,String(e.maxFps)];if(e.codec==="h265")o.push("H.265");return o.join(" · ")}function Es(e){let t=Kt.find((s)=>s.value===e);if(t)return t.label;let o=e/1e6;return`${Number.isInteger(o)?o:o.toFixed(1)} Mbps`}function _s(e){return Wt.find((t)=>t.value===e)?.label??e.toUpperCase()}function fs(e){return zt.find((t)=>t.value===e)?.label??`q${e}`}function Sn(e,t){let s=`${e.maxSize===0?"Native":`${e.maxSize}p`} · ${e.maxFps} fps · ${Es(e.bitRate)} · ${_s(e.codec)} · Panel JPEG ${fs(e.jpegQ)}`;return t?`Applying stream settings — ${s}`:`Stream settings — ${s}`}function mn(e,t){let o=_n(e);if(o)return{config:{...Rt,...o},migratedFromLegacy:!1};if(t==="full"||t==="balanced"||t==="fast")return{config:Ge(t),migratedFromLegacy:!0};return{config:null,migratedFromLegacy:!1}}function Tn(e){let t=e.debounceMs??180,o=null,s=null,i=!1,c=!1,l=!1,E=!1,f=null;function x(){if(f!==null)clearTimeout(f),f=null}async function G(){if(E||i||!s)return;let U=s,N=e.getServerConfig();if(Qe(N,U)){o=null,s=null,c=!1,e.onChange();return}i=!0,c=En(N,U),e.onChange();let g=!1;try{g=await e.sendConfig(U)}catch{g=!1}if(E)return;i=!1,c=!1;let v=s;if(v&&!Qe(v,U)){if(o=v,e.onChange(),f===null)G();return}if(x(),o=null,s=null,!g)e.persistConfig(e.getServerConfig());e.onChange()}function W(U,N){if(E)return;let g=o??e.getServerConfig();if(Qe(g,U)&&!s)return;if(l=!0,o=U,s=U,e.persistConfig(U),e.onChange(),x(),N){if(!i)G();return}f=setTimeout(()=>{f=null,G()},t)}return{getEffectiveConfig:()=>o??e.getServerConfig(),isApplying:()=>i,isRestarting:()=>i&&c,hasUserEdited:()=>l,applyPreset:(U)=>{W(Ge(U),!0)},applyPatch:(U)=>{let N=o??e.getServerConfig();W({...N,...U},!1)},dispose:()=>{E=!0,x()}}}function gn(e=document){if(e.getElementById("oc-android-stream-style"))return;let t=e.createElement("style");t.id="oc-android-stream-style",t.textContent=`
.oc-slot-stream {
  flex: 0 0 auto;
}
.oc-icon-btn {
  gap: calc(5rem / 14);
}
.oc-icon-btn-svg {
  flex: 0 0 auto;
  opacity: 0.82;
  transition: opacity 150ms ease-out;
}
.oc-icon-btn:hover:not(:disabled) .oc-icon-btn-svg,
.oc-icon-btn[data-variant="secondary"] .oc-icon-btn-svg,
.oc-icon-btn[aria-pressed="true"] .oc-icon-btn-svg {
  opacity: 1;
}
.oc-sdk.oc-icon-btn:focus-visible {
  outline: 2px solid color-mix(in srgb, var(--interactive-focus-ring, var(--primary, var(--oc-primary, currentColor))) 65%, transparent);
  outline-offset: 1px;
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
  .oc-sdk-btn.oc-icon-btn[data-size="xs"] {
    padding: 0 calc(10rem / 14);
  }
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
  .oc-icon-btn-svg,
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
`,e.head.append(t)}var An="http://www.w3.org/2000/svg",hn="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",Ss="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",ms="M3 5h5V3.5h3V5h10v2H11v1.5H8V7H3V5zm0 6h11V9.5h3V11h4v2h-4v1.5h-3V13H3v-2zm0 6h3v-1.5h3V17h12v2H9v1.5H6V19H3v-2z",Ts="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z",gs={back:"M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z",home:"M13 19H19V9.97815L12 4.53371L5 9.97815V19H11V13H13V19ZM21 20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.48907C3 9.18048 3.14247 8.88917 3.38606 8.69972L11.3861 2.47749C11.7472 2.19663 12.2528 2.19663 12.6139 2.47749L20.6139 8.69972C20.8575 8.88917 21 9.18048 21 9.48907V20Z",recents:"M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM5 5V19H19V5H5Z",rotate:"M20 10.5858L21.8284 8.75736L23.2426 10.1716L19 14.4142L14.7574 10.1716L16.1716 8.75736L18 10.5858V8C18 6.34315 16.6569 5 15 5H11V3H15C17.7614 3 20 5.23858 20 8V10.5858ZM13 9C13.5523 9 14 9.44772 14 10V20C14 20.5523 13.5523 21 13 21H3C2.44772 21 2 20.5523 2 20V10C2 9.44772 2.44772 9 3 9H13ZM12 11H4V19H12V11Z",moon:"M10 7C10 10.866 13.134 14 17 14C18.9584 14 20.729 13.1957 21.9995 11.8995C22 11.933 22 11.9665 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C12.0335 2 12.067 2 12.1005 2.00049C10.8043 3.27098 10 5.04157 10 7ZM4 12C4 16.4183 7.58172 20 12 20C15.0583 20 17.7158 18.2839 19.062 15.7621C18.3945 15.9187 17.7035 16 17 16C12.0294 16 8 11.9706 8 7C8 6.29648 8.08133 5.60547 8.2379 4.938C5.71611 6.28423 4 8.9417 4 12Z",sun:"M12 18C8.68629 18 6 15.3137 6 12C6 8.68629 8.68629 6 12 6C15.3137 6 18 8.68629 18 12C18 15.3137 15.3137 18 12 18ZM12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16ZM11 1H13V4H11V1ZM11 20H13V23H11V20ZM3.51472 4.92893L4.92893 3.51472L7.05025 5.63604L5.63604 7.05025L3.51472 4.92893ZM16.9497 18.364L18.364 16.9497L20.4853 19.0711L19.0711 20.4853L16.9497 18.364ZM19.0711 3.51472L20.4853 4.92893L18.364 7.05025L16.9497 5.63604L19.0711 3.51472ZM5.63604 16.9497L7.05025 18.364L4.92893 20.4853L3.51472 19.0711L5.63604 16.9497ZM23 11V13H20V11H23ZM4 11V13H1V11H4Z",power:"M6.26489 3.80698L7.41191 5.44558C5.34875 6.89247 4 9.28873 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 9.28873 18.6512 6.89247 16.5881 5.44558L17.7351 3.80698C20.3141 5.61559 22 8.61091 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 8.61091 3.68594 5.61559 6.26489 3.80698ZM11 12V2H13V12H11Z",frame:"M7 4V20H17V4H7ZM6 2H18C18.5523 2 19 2.44772 19 3V21C19 21.5523 18.5523 22 18 22H6C5.44772 22 5 21.5523 5 21V3C5 2.44772 5.44772 2 6 2ZM12 17C12.5523 17 13 17.4477 13 18C13 18.5523 12.5523 19 12 19C11.4477 19 11 18.5523 11 18C11 17.4477 11.4477 17 12 17Z"};function Je(e,t){let o=t,s=null,i=null,c=document.createElement("button");c.type="button",c.className="oc-sdk oc-sdk-btn oc-icon-btn";let l=document.createElement("span");c.append(l),e.append(c);let E=()=>{if(c.dataset.variant=o.variant??"outline",c.dataset.size=o.size??"xs",c.disabled=Boolean(o.disabled)||Boolean(o.loading),c.dataset.loading=o.loading?"true":"false",c.setAttribute("aria-busy",o.loading?"true":"false"),o.pressed===void 0)c.removeAttribute("aria-pressed");else c.setAttribute("aria-pressed",o.pressed?"true":"false");if(o.title){if(c.title!==o.title)c.title=o.title}else if(c.hasAttribute("title"))c.removeAttribute("title");if(o.icon!==s){let x=dt(gs[o.icon],13,"oc-icon-btn-svg");if(i)i.replaceWith(x);else c.prepend(x);i=x,s=o.icon}if(l.textContent!==o.label)l.textContent=o.label},f=()=>{if(o.disabled||o.loading)return;o.onClick()};return c.addEventListener("click",f),E(),{update:(x)=>{o={...o,...x},E()},dispose:()=>{c.removeEventListener("click",f),c.remove()}}}function On(e){return{maxSize:e.maxSize,maxFps:e.maxFps,bitRate:e.bitRate,codec:e.codec,jpegQ:e.jpegQ}}var Rn=0;function dt(e,t,o){let s=document.createElementNS(An,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=`calc(${t}rem / 14)`,s.style.height=`calc(${t}rem / 14)`,s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let i=document.createElementNS(An,"path");return i.setAttribute("d",e),s.append(i),s}function jt(e){return e.avdName||e.model||e.label}function bn(e){if(e.transport==="tcp")return e.apiLevel?`${e.state} · API ${e.apiLevel} · TCP`:`${e.state} · TCP`;return e.apiLevel?`${e.state} · API ${e.apiLevel}`:e.state}function xn(e,t,o={}){gn(document);let s=document.createElement("div");s.className="oc-bar-wrap";let i=document.createElement("div");i.className="oc-bar-row";let c=document.createElement("div");c.className="oc-slot-device";let l=document.createElement("div");l.className="oc-slot-btn";let E=document.createElement("div");E.className="oc-slot-group";let f=document.createElement("div"),x=document.createElement("div"),G=document.createElement("div");E.append(f,x,G);let W=document.createElement("div");W.className="oc-slot-group";let U=document.createElement("div"),N=document.createElement("div"),g=document.createElement("div"),v=document.createElement("div"),B=document.createElement("div");B.className="oc-slot-stream";let H=document.createElement("div");if(W.append(U,N,g),o.showFrameToggle)W.append(v);W.append(B,H);let z=document.createElement("div");z.className="oc-slot-badge",i.append(c,l,E,W,z);let j=document.createElement("div");j.className="oc-sdk oc-device-drawer",j.style.display="none";let F=document.createElement("div");F.className="oc-device-list",F.setAttribute("role","listbox"),F.setAttribute("aria-label","Android devices");let Ee=`oc-stream-drawer-${++Rn}`,re=document.createElement("section");re.id=Ee,re.className="oc-sdk oc-stream-drawer",re.setAttribute("aria-label","Stream settings"),re.style.display="none";let ge=document.createElement("div"),fe=document.createElement("div"),de=document.createElement("div");de.className="oc-extras-row",de.style.display="none";let Ae=document.createElement("div");Ae.className="oc-extra-pair";let ie=document.createElement("div");ie.className="oc-extra-field";let p=document.createElement("div");p.className="oc-extra-btn",Ae.append(ie,p);let _=document.createElement("div");_.className="oc-extra-pair";let he=document.createElement("div");he.className="oc-extra-field";let Ue=document.createElement("div");if(Ue.className="oc-extra-btn",_.append(he,Ue),de.append(Ae,_),o.inlineDevicePicker){let a=document.createElement("div");a.className="oc-tcp-row",ge.className="oc-tcp-field",fe.className="oc-tcp-btn",a.append(ge,fe),j.append(F,a),s.append(i,j,re,de)}else{let a=document.createElement("div");a.className="oc-extra-pair",ge.className="oc-extra-field",fe.className="oc-extra-btn",a.append(ge,fe),de.append(a),s.append(i,re,de)}e.append(s);let Z=null,Oe=!1,V=!1,ce=!1,le="",Ze="",y="",qe=!1,q=!1,J=!1,X=!1,Re=null,pt="",we=Promise.resolve();async function bt(a){if(o.onPickDevice)return;let u=await t.host.storage.get("selectedDevice").catch(()=>{return});if(typeof u!=="string")return;let A=ve(a);if(u===a||A&&ve(u)===A)await t.host.storage.delete("selectedDevice").catch(()=>{return})}function Et(a){let u=we.then(async()=>{await a().catch(()=>{return})});return we=u.then(()=>{return},()=>{return}),u}function He(a){let u=we.then(async()=>{let A=await t.host.storage.get("savedTcpTargets").catch(()=>{return}),O=ct(A),P=a(O);if(JSON.stringify(P)!==JSON.stringify(O))await t.host.storage.set("savedTcpTargets",P).catch(()=>{return});return P});return we=u.then(()=>{return},()=>{return}),u}t.host.onServiceEvent((a)=>{if(a.topic==="tcp-disconnected"&&a.data&&typeof a.data==="object"){let u=a.data,A=typeof u.normalized==="string"?u.normalized:typeof u.serial==="string"?u.serial:"";if(A)He((O)=>qo(O,A)),bt(A);t.refresh()}});let be=(a={})=>{let u=Z?.active?.id;return u?{id:u,...a}:a},Ve=(a)=>{if(X=!0,Re=null,o.onPickDevice)o.onPickDevice(a);else t.host.storage.set("selectedDevice",a).catch(()=>{return}),t.post("/select",{id:a})},_t=null,ue=null,ye=null,L=null;function Xe(a){if(Oe===a)return;if(Oe=a,de.style.display=Oe?"flex":"none",Cn.update({variant:Oe?"secondary":"ghost"}),Oe){if(V)Se(!1);if(ce)r(!1)}o.onExtrasToggle?.(Oe)}let xt=(a)=>{if(!V)return;let u=a.target;if(u instanceof Node&&(c.contains(u)||j.contains(u)))return;Se(!1)};function Se(a){if(!o.inlineDevicePicker||V===a)return;if(V=a,j.style.display=V?"flex":"none",ue?.setAttribute("aria-expanded",V?"true":"false"),V){if(Oe)Xe(!1);if(ce)r(!1);document.addEventListener("pointerdown",xt,!0)}else document.removeEventListener("pointerdown",xt,!0);o.onDrawerToggle?.(V)}let ft=(a)=>{if(!ce)return;let u=a.target;if(u instanceof Node&&(B.contains(u)||re.contains(u)))return;r(!1)},St=(a)=>{if(a.key!=="Escape"||!ce)return;a.preventDefault();let u=document.activeElement,A=u instanceof Node&&re.contains(u);if(r(!1),A)L?.focus()};function r(a){if(ce===a)return;if(ce=a,re.style.display=ce?"flex":"none",L?.setAttribute("aria-expanded",ce?"true":"false"),ce){if(V)Se(!1);if(Oe)Xe(!1);document.addEventListener("pointerdown",ft,!0),document.addEventListener("keydown",St,!0)}else document.removeEventListener("pointerdown",ft,!0),document.removeEventListener("keydown",St,!0);o.onStreamDrawerToggle?.(ce)}if(o.inlineDevicePicker){let a=document.createElement("div");a.className="oc-sdk oc-sdk-select",ue=document.createElement("button"),ue.type="button",ue.className="oc-sdk-trigger",ue.setAttribute("aria-haspopup","listbox"),ue.setAttribute("aria-expanded","false"),ue.setAttribute("aria-label","Select Android device"),ye=document.createElement("span"),ye.className="oc-sdk-trigger-value",ye.dataset.empty="true",ye.textContent="No devices",ue.append(ye,dt(hn,14,"oc-sdk-trigger-chevron")),a.append(ue),c.append(a),ue.addEventListener("click",()=>{Se(!V)}),ue.addEventListener("keydown",(u)=>{if(u.key==="Escape"&&V)u.preventDefault(),Se(!1);else if(u.key==="ArrowDown"&&!V)u.preventDefault(),Se(!0),(F.querySelector('.oc-sdk-option[aria-selected="true"]')??F.querySelector(".oc-sdk-option"))?.focus()}),F.addEventListener("keydown",(u)=>{let A=[...F.querySelectorAll(".oc-sdk-option")];if(A.length===0)return;let O=A.indexOf(document.activeElement);if(u.key==="ArrowDown")u.preventDefault(),A[(O+1)%A.length]?.focus();else if(u.key==="ArrowUp")u.preventDefault(),A[O<=0?A.length-1:O-1]?.focus();else if(u.key==="Home")u.preventDefault(),A[0]?.focus();else if(u.key==="End")u.preventDefault(),A[A.length-1]?.focus()}),j.addEventListener("keydown",(u)=>{if(u.key==="Escape"&&V)u.preventDefault(),Se(!1),ue?.focus()})}else _t=ho(c,{value:null,options:[],placeholder:"No devices",onChange:Ve});let n=Me(l,{label:"Boot",variant:"outline",size:"xs",onClick:()=>{let a=Z?.active;if(!a)return;if(a.state==="off"&&a.avdName){if(!o.onPickDevice)t.host.storage.set("selectedDevice",a.id).catch(()=>{return});t.act("/boot",{id:a.id,avdName:a.avdName})}else if(er(a)&&a.serial){if(q)return;let u=a.serial;if(q=!0,Z)ro(Z);(async()=>{try{if((await t.post("/shutdown",{id:a.id})).ok&&a.transport==="tcp")await He((O)=>qo(O,u)),await bt(u)}finally{if(q=!1,Z)ro(Z)}})()}}}),m=Je(f,{label:"Back",icon:"back",variant:"outline",size:"xs",title:"Android Back",onClick:()=>void t.act("/button",be({name:"back"}))}),S=Je(x,{label:"Home",icon:"home",variant:"outline",size:"xs",title:"Android Home",onClick:()=>void t.act("/button",be({name:"home"}))}),k=Je(G,{label:"Recents",icon:"recents",variant:"outline",size:"xs",title:"Android Recents",onClick:()=>void t.act("/button",be({name:"recents"}))}),M=Je(U,{label:"Rotate",icon:"rotate",variant:"outline",size:"xs",title:"Rotate screen",onClick:()=>void t.act("/rotate",be())}),K=Je(N,{label:"Dark",icon:"moon",variant:"outline",size:"xs",title:"Switch to Dark mode",onClick:()=>void t.act("/appearance",be())}),De=Je(g,{label:"Power",icon:"power",variant:"outline",size:"xs",title:"Power / Lock screen",onClick:()=>void t.act("/button",be({name:"power"}))}),me=o.showFrameToggle?Je(v,{label:"Frame",icon:"frame",variant:"outline",size:"xs",title:"Toggle device frame",onClick:()=>{let a=!(Z?.framed??!0);t.host.storage.set("framed",a).catch(()=>{return}),t.act("/frame",{on:a})}}):null,Ce=Tn({getServerConfig:()=>Z?.streamConfig??Rt,sendConfig:async(a)=>(await t.post("/stream-config",a)).ok,persistConfig:(a)=>{Et(()=>t.host.storage.set("streamConfig",On(a)))},onChange:()=>oo()});L=document.createElement("button"),L.type="button",L.className="oc-sdk oc-stream-trigger",L.setAttribute("aria-expanded","false"),L.setAttribute("aria-controls",Ee),L.dataset.applying="false";let Qt=document.createElement("span");Qt.className="oc-stream-spinner",Qt.setAttribute("aria-hidden","true");let vt=document.createElement("span");vt.className="oc-stream-trigger-label",vt.textContent=tr(Rt),L.append(dt(ms,13,"oc-stream-trigger-icon"),Qt,vt,dt(hn,12,"oc-stream-trigger-chevron")),B.append(L);let Jt=document.createElement("div");Jt.className="oc-stream-header";let Yt=document.createElement("div");Yt.className="oc-stream-presets";let Zt=document.createElement("span");Zt.className="oc-stream-presets-label",Zt.textContent="Presets";let mt=document.createElement("div");mt.className="oc-stream-preset-group",mt.setAttribute("role","group"),mt.setAttribute("aria-label","Stream presets");let nr=fn.map((a)=>{let u=document.createElement("button");return u.type="button",u.className="oc-stream-chip",u.textContent=a.label,u.title=a.summary,u.setAttribute("aria-pressed","false"),u.addEventListener("click",()=>{Ce.applyPreset(a.id)}),mt.append(u),{id:a.id,btn:u}}),Tt=document.createElement("span");Tt.className="oc-stream-custom-tag",Tt.textContent="Custom",Tt.style.display="none",Yt.append(Zt,mt,Tt);let qt=document.createElement("div");qt.className="oc-stream-header-meta";let et=document.createElement("span");et.className="oc-stream-status",et.setAttribute("aria-live","polite"),et.dataset.applying="false";let eo=document.createElement("span");eo.className="oc-stream-spinner",eo.setAttribute("aria-hidden","true");let gt=document.createElement("span");et.append(eo,gt);let $e=document.createElement("button");$e.type="button",$e.className="oc-stream-close",$e.setAttribute("aria-label","Close stream settings"),$e.title="Close (Esc)",$e.append(dt(Ts,14)),$e.addEventListener("click",()=>{r(!1),L?.focus()}),qt.append(et,$e),Jt.append(Yt,qt);let to=document.createElement("div");to.className="oc-stream-grid";function At(a){let u=document.createElement("div");if(u.className="oc-stream-group",a.fullSpan)u.dataset.span="full";let A=document.createElement("div");A.className="oc-stream-group-head";let O=`oc-stream-lbl-${++Rn}`,P=document.createElement("span");P.id=O,P.className="oc-stream-label",P.textContent=a.label,A.append(P);let C=null;if(a.hint!==void 0)C=document.createElement("span"),C.className="oc-stream-hint",C.textContent=a.hint,A.append(C);let ne=document.createElement("div");ne.className="oc-stream-chips",ne.setAttribute("role","radiogroup"),ne.setAttribute("aria-labelledby",O);let ee=a.options.map((Y,pe)=>{let D=document.createElement("button");D.type="button",D.className="oc-stream-chip",D.setAttribute("role","radio"),D.setAttribute("aria-checked","false"),D.tabIndex=pe===0?0:-1,D.textContent=Y.label;let w=a.optionTitle?.(Y);if(w)D.title=w;return D.addEventListener("click",()=>{a.onSelect(Y.value)}),ne.append(D),{value:Y.value,btn:D}});return ne.addEventListener("keydown",(Y)=>{if(ee.length===0)return;let pe=ee.findIndex((w)=>w.btn===document.activeElement);if(pe===-1)return;let D=-1;if(Y.key==="ArrowRight"||Y.key==="ArrowDown")D=(pe+1)%ee.length;else if(Y.key==="ArrowLeft"||Y.key==="ArrowUp")D=pe<=0?ee.length-1:pe-1;else if(Y.key==="Home")D=0;else if(Y.key==="End")D=ee.length-1;if(D!==-1)Y.preventDefault(),ee[D]?.btn.focus()}),u.append(A,ne),{element:u,hintEl:C,update:(Y)=>{let pe=!1;for(let D of ee){let w=D.value===Y;if(w)pe=!0;D.btn.setAttribute("aria-checked",w?"true":"false"),D.btn.tabIndex=w?0:-1}if(!pe&&ee[0])ee[0].btn.tabIndex=0}}}let sr=At({label:"Resolution",options:dn,onSelect:(a)=>Ce.applyPatch({maxSize:a})}),ar=At({label:"Bitrate",options:Kt,onSelect:(a)=>Ce.applyPatch({bitRate:a})}),ir=At({label:"Frame rate",options:un,onSelect:(a)=>Ce.applyPatch({maxFps:a})}),Be=At({label:"Codec",options:Wt,hint:"WebCodecs on Page · H.265 uses server decode",optionTitle:(a)=>a.value==="h265"?"Compact · server decode on Page":"Hardware WebCodecs decode on Page",onSelect:(a)=>Ce.applyPatch({codec:a})}),cr=At({label:"Panel JPEG",options:zt,hint:"Instant · no stream restart",fullSpan:!0,onSelect:(a)=>Ce.applyPatch({jpegQ:a})});to.append(sr.element,ar.element,ir.element,Be.element,cr.element),re.append(Jt,to),L.addEventListener("click",()=>{r(!ce)}),L.addEventListener("keydown",(a)=>{if(a.key==="Escape"&&ce)a.preventDefault(),r(!1);else if(a.key==="ArrowDown"&&!ce)a.preventDefault(),r(!0),nr[0]?.btn.focus()}),re.addEventListener("keydown",(a)=>{if(a.key==="Escape"&&ce)a.preventDefault(),r(!1),L?.focus()});function oo(){let a=Ce.getEffectiveConfig(),u=Ce.isApplying(),A=Ce.isRestarting();if(vt.textContent=tr(a),L){L.dataset.applying=u?"true":"false";let P=Sn(a,u);L.title=P,L.setAttribute("aria-label",P)}let O=pn(a);for(let P of nr)P.btn.setAttribute("aria-pressed",O===P.id?"true":"false");if(Tt.style.display=O==="custom"?"":"none",sr.update(a.maxSize),ar.update(a.bitRate),ir.update(a.maxFps),Be.update(a.codec),cr.update(a.jpegQ),Be.hintEl)if(a.codec==="h265")Be.hintEl.textContent="Compact · server decode on Page",Be.hintEl.dataset.tone="info";else Be.hintEl.textContent="WebCodecs on Page · H.265 uses server decode",delete Be.hintEl.dataset.tone;if(et.dataset.applying=u?"true":"false",u)gt.textContent=A?"Restarting stream…":"Updating JPEG…";else if(Z?.stream.running&&Z.stream.width>0&&Z.stream.height>0)gt.textContent=`${Z.stream.width}×${Z.stream.height} · ${Z.stream.fps} fps`;else if(Z?.active?.state==="booted")gt.textContent="Stream idle";else gt.textContent="Applies on next stream"}oo();let Cn=Me(H,{label:o.inlineDevicePicker?"APK / URL":"APK / URL / TCP",variant:"ghost",size:"xs",onClick:()=>Xe(!Oe)}),tt=Ro(z,{label:"idle",tone:"neutral"}),In=ht(ie,{value:"",placeholder:"~/path/to/app-debug.apk",onChange:(a)=>{le=a}}),kn=Me(p,{label:"Install APK",variant:"outline",size:"sm",onClick:()=>{if(!le.trim())return;t.act("/install-apk",be({apkPath:le.trim()}))}}),Mn=ht(he,{value:"",placeholder:"https://... or myapp://deeplink",onChange:(a)=>{Ze=a}}),Un=Me(Ue,{label:"Open URL",variant:"outline",size:"sm",onClick:()=>{if(!Ze.trim())return;t.act("/open-url",be({url:Ze.trim()}))}}),ot=ht(ge,{value:"",mono:!0,placeholder:"TCP host:port (10.0.0.5:5555)",onChange:(a)=>{y=a,ot.update({value:y,error:void 0})}}),lr=async()=>{if(qe)return;let a=y.trim();if(!a){ot.update({value:y,error:"Enter host:port (e.g. 192.168.1.50:5555)"});return}qe=!0,ot.update({value:y,error:void 0,disabled:!0}),dr.update({loading:!0});try{let u=await t.post("/connect",{address:a,select:!o.onPickDevice});if(!u.ok){ot.update({value:y,error:u.error,disabled:!1});return}let A=u.state.connectedAddress??ve(a);await He((P)=>an(P,A)),y="",ot.update({value:"",error:void 0,disabled:!1});let O=u.state.connectedId??u.state.connectedAddress;if(o.onPickDevice&&O)o.onPickDevice(O);else if(!o.onPickDevice&&O)X=!0,Re=null,t.host.storage.set("selectedDevice",O).catch(()=>{return});if(o.inlineDevicePicker)Se(!1)}finally{qe=!1,ot.update({value:y,disabled:!1}),dr.update({loading:!1})}},dr=Me(fe,{label:"Connect",variant:"outline",size:"sm",onClick:()=>void lr()});ge.addEventListener("keydown",(a)=>{if(a.key==="Enter"&&!a.isComposing)a.preventDefault(),lr()});let Nn=(a,u)=>{if(!ye||!ue)return;let A=a.devices.find((C)=>C.id===u||C.serial===u)??null,O=A?jt(A):"No devices";if(ye.textContent!==O)ye.textContent=O;ye.dataset.empty=A?"false":"true",ue.title=A?`${A.label} (${A.state})`:"No devices";let P=`${u??""}|${a.devices.map((C)=>`${C.id}:${C.state}:${C.apiLevel??""}:${C.transport}:${jt(C)}`).join(",")}`;if(P===pt)return;pt=P;while(F.firstChild)F.removeChild(F.firstChild);if(a.devices.length===0){let C=document.createElement("div");C.className="oc-sdk-popup-empty",C.textContent="No devices detected. Connect a TCP target below.",F.append(C);return}for(let C of a.devices){let ne=C.id===u||C.serial!==null&&C.serial===u,ee=document.createElement("button");ee.type="button",ee.className="oc-sdk-option",ee.setAttribute("role","option"),ee.setAttribute("aria-selected",ne?"true":"false"),ee.dataset.mark="check",ee.title=C.label;let Y=document.createElement("span");Y.className="oc-dev-dot",Y.dataset.state=C.state;let pe=document.createElement("span");pe.className="oc-sdk-option-label",pe.textContent=jt(C);let D=document.createElement("span");D.className="oc-sdk-option-hint",D.textContent=bn(C);let w=document.createElement("span");w.className="oc-sdk-option-check",w.append(dt(Ss,14)),ee.append(Y,pe,D,w),ee.addEventListener("click",()=>{if(Se(!1),!ne)Ve(C.id)}),F.append(ee)}},Ln=async(a)=>{if(J)return;J=!0;try{let[u,A,O,P,C]=await Promise.all([t.host.storage.get("streamConfig"),t.host.storage.get("quality"),o.showFrameToggle?t.host.storage.get("framed"):Promise.resolve(void 0),!o.onPickDevice?t.host.storage.get("selectedDevice"):Promise.resolve(void 0),t.host.storage.get("savedTcpTargets")]),ne=mn(u,A);if(ne.config&&!Ce.hasUserEdited()){if(ne.migratedFromLegacy){let Ie=ne.config;await Et(async()=>{await t.host.storage.set("streamConfig",On(Ie)),await t.host.storage.delete("quality")})}let w=t.getState()?.streamConfig??a.streamConfig;if(!Ce.hasUserEdited()&&!Qe(ne.config,w))await t.post("/stream-config",ne.config,{silent:!0})}if(o.showFrameToggle&&typeof O==="boolean"&&O!==a.framed)await t.post("/frame",{on:O},{silent:!0});let ee=!1;if(!o.onPickDevice&&typeof P==="string"&&P.length>0&&!X){let w=lt(a.devices,P);if(w){if(ee=!0,w.id!==(a.active?.id??a.selectedId))await t.post("/select",{id:w.id},{silent:!0})}else Re=P}let Y=new Set((a.disconnectedTcpTargets??[]).map((w)=>ve(w)).filter(Boolean)),pe=ct(C);if(Y.size>0&&pe.some((w)=>Y.has(w)))pe=await He((w)=>w.filter((Ie)=>!Y.has(ve(Ie))));let D=cn(pe,a.devices,Y);if(D.length>0)await Promise.allSettled(D.map(async(w)=>{let Ie=await t.post("/connect",{address:w,select:!1},{silent:!0});if(Ie.ok&&Re&&!X&&!ee){let Pn=t.getState()?.devices??Ie.state.devices,no=lt(Pn,Re);if(no){Re=null;let wn=t.getState()?.active?.id??Ie.state.active?.id;if(no.id!==wn)await t.post("/select",{id:no.id},{silent:!0})}}}));if(Re&&!X){let w=t.getState()??a,Ie=lt(w.devices,Re);if(Ie&&Ie.id!==(w.active?.id??w.selectedId))await t.post("/select",{id:Ie.id},{silent:!0})}Re=null}catch{}};function ro(a){let u=a.active,A=u?.state==="booting",O=u?.state==="off"&&Boolean(u.avdName),P=er(u);n.update({label:P?u?.kind==="emulator"?"Off":"Unplug":A?"Booting…":"Boot",variant:O?"default":"outline",disabled:q||!O&&!P,loading:q||A&&!P})}return{isExtrasOpen:()=>Oe,isStreamDrawerOpen:()=>ce,update:(a)=>{Z=a,Ln(a);let u=a.active?.id??a.selectedId;if(o.inlineDevicePicker)Nn(a,u);else _t?.update({value:u,placeholder:a.devices.length>0?"Select device":"No devices",options:a.devices.map((ne)=>({id:ne.id,label:jt(ne),hint:bn(ne)}))});let A=a.active,O=A?.state==="booted",P=A?.state==="booting";ro(a),m.update({disabled:!O}),S.update({disabled:!O}),k.update({disabled:!O}),M.update({disabled:!O});let C=a.appearance==="dark";if(K.update({disabled:!O,label:C?"Light":"Dark",icon:C?"sun":"moon",title:C?"Switch to Light mode":"Switch to Dark mode"}),De.update({disabled:!O}),me?.update({variant:a.framed?"secondary":"outline",pressed:a.framed}),oo(),kn.update({disabled:!O}),Un.update({disabled:!O}),a.agentActive)tt.update({label:"Agent",tone:"info"});else if(!a.toolsAvailable.adb)tt.update({label:"No adb",tone:"error"});else if(O&&a.stream.running)tt.update({label:`${a.stream.fps} fps`,tone:"success"});else if(P)tt.update({label:"Booting",tone:"info"});else if(A)tt.update({label:A.state,tone:"neutral"});else tt.update({label:"None",tone:"neutral"})}}}var yn=document.createElement("style");yn.textContent=It;document.head.append(yn);var rr=document.querySelector("#root"),or=null,vn=0;function ut(e){window.requestAnimationFrame(()=>{let t=Math.max(44,Math.ceil(rr.getBoundingClientRect().height));if(t!==vn)vn=t,e.host.setHeight(t)})}var Ye=ln({onReady:()=>{if(!or)or=xn(rr,Ye,{showFrameToggle:!1,inlineDevicePicker:!0,onExtrasToggle:()=>ut(Ye),onDrawerToggle:()=>ut(Ye),onStreamDrawerToggle:()=>ut(Ye)}),new ResizeObserver(()=>ut(Ye)).observe(rr);ut(Ye)},onState:(e)=>{or?.update(e),ut(Ye)}});})();
