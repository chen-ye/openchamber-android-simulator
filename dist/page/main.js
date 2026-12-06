(()=>{var zr=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],jr=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Tn=(e,t)=>{t.style.colorScheme=e.mode;for(let[o,s]of zr)t.style.setProperty(o,e.tokens[s]);for(let[o,s,a]of jr){let c=e.tokens[a]??"";t.style.setProperty(o,c),t.style.setProperty(s,c)}t.style.setProperty("font-family",e.tokens.font),t.style.setProperty("font-size",e.tokens.fontSize??"0.875rem"),t.style.setProperty("line-height","1.45"),t.style.setProperty("color",e.tokens.foreground)},ao=(e,t)=>{if(Tn(e.theme,t),t.dataset)t.dataset.ocSurface=e.surface,t.dataset.ocTheme=e.theme.mode};var io=`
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
`;function co(e){let t=e.documentElement;if(t.hasAttribute("data-oc-scrollbar-activity"))return;t.setAttribute("data-oc-scrollbar-activity","");let o=new WeakMap;e.addEventListener("scroll",(s)=>{let a=s.target===e?t:s.target;if(!(a instanceof Element))return;if(!a.hasAttribute("data-oc-scrolling"))a.setAttribute("data-oc-scrolling","");let c=o.get(a);if(c!==void 0)clearTimeout(c);o.set(a,setTimeout(()=>{o.delete(a),a.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var Jr=`(${co.toString()})(document);`;var Qr={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},ce=(e,t)=>`var(--${e}, var(--oc-${Qr[e]}, ${t}))`,ze=ce("surface-background","transparent"),kt=ce("surface-elevated","transparent"),dt=ce("surface-elevated-foreground","inherit"),De=ce("surface-foreground","inherit"),Ee=ce("surface-muted-foreground","gray"),Yr=ce("surface-muted","transparent"),et=ce("interactive-border","currentColor"),we=ce("interactive-hover","transparent"),tt=ce("interactive-active","transparent"),lo=ce("interactive-selection","transparent"),uo=ce("interactive-selection-foreground","inherit"),We=ce("primary","currentColor"),po=ce("primary-text","inherit"),Eo=ce("error-text","inherit"),Zr=ce("font-sans","inherit"),_o=ce("font-mono","monospace"),On=ce("radius","9px"),fo=`calc(${On} - 2px)`,gn=`calc(${On} - 4px)`,_e=(e,t,o="transparent")=>`color-mix(in srgb, ${e} ${t}%, ${o})`,hn=`background-image: linear-gradient(${we}, ${we});`,mo=(e,t="0.5px")=>`box-shadow: inset 0 0 0 ${t} ${e}, var(--oc-sdk-field-lift);`,So="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",An="box-shadow: var(--oc-sdk-lit);",To=`inset 0 0.5px 0 0 ${_e(De,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,qr=`
:root {
  --oc-sdk-edge: ${_e(De,16)};
  --oc-sdk-field-bg: ${kt};
  --oc-sdk-raised-bg: ${ze};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${_e(De,14)};
  --oc-sdk-field-bg: ${_e(ze,50,kt)};
  --oc-sdk-raised-bg: ${kt};
  --oc-sdk-field-lift: ${To};
  --oc-sdk-raised-lift: ${To};
  --oc-sdk-lit: ${To};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,It=(e)=>{let t=ce(`status-${e}`,"currentColor");return`
.oc-sdk[data-tone="${e}"], .oc-sdk [data-tone="${e}"] { --oc-sdk-tone: ${t}; --oc-sdk-tone-text: ${ce(`${e}-text`,"inherit")}; }`},p=(e)=>`calc(${e}rem / 14)`,es=`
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
`,Mt=`${qr}
.oc-sdk { color: ${De}; font-family: ${Zr}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${hn} }
.oc-sdk-mono { font-family: ${_o}; }
.oc-sdk-muted { color: ${Ee}; }
${It("success")}${It("warning")}${It("error")}${It("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${We}; --oc-sdk-tone-text: ${po}; }

.oc-sdk-btn { border-radius: ${fo}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${gn}; }
.oc-sdk-btn[data-variant="default"] { color: ${po}; background: ${_e(We,10,ze)}; border-color: ${_e(We,12)}; ${An} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${_e(We,16,ze)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${_e(We,22,ze)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${Yr}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${we}, ${we}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${tt}, ${tt}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${dt}; ${So} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${we}, ${we}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${tt}, ${tt}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${we}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${tt}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${ce("status-error","red")}; color: ${Eo}; background: ${_e("var(--oc-sdk-tone)",7,ze)}; border-color: ${_e("var(--oc-sdk-tone)",12)}; ${An} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${_e("var(--oc-sdk-tone)",9,ze)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${_e("var(--oc-sdk-tone)",11,ze)}; box-shadow: none; }

.oc-sdk-field-note { color: ${Ee}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${Eo}; }
.oc-sdk-input { border-radius: ${fo}; background: var(--oc-sdk-field-bg); color: ${dt}; ${mo("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${Ee}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${we}, ${we}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${mo(_e(De,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${mo(ce("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${_o}; }

.oc-sdk-search-icon { color: ${Ee}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${We}; }
.oc-sdk-search-clear { border-radius: ${gn}; color: ${Ee}; }
.oc-sdk-search-clear:hover { background: ${we}; color: ${De}; }

.oc-sdk-trigger { border-radius: ${fo}; background: var(--oc-sdk-raised-bg); color: ${dt}; ${So} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${we}, ${we}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${tt}, ${tt}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${Ee}; }
.oc-sdk-trigger-chevron { color: ${Ee}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${dt}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${kt}; background-clip: padding-box; color: ${dt}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${we}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${lo}; color: ${uo}; }
.oc-sdk-option-check { color: ${De}; }
.oc-sdk-option[data-destructive="true"] { color: ${Eo}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${_e(ce("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${Ee}; }
.oc-sdk-popup-empty { color: ${Ee}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${et}; border-radius: 4px; color: ${De}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${_e(De,60,et)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${et}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${ze}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${We}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${hn} }
.oc-sdk-check-desc { color: ${Ee}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${_e(De,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${Ee}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${De}; }
.oc-sdk-tab[aria-selected="true"] { color: ${uo}; background: ${lo}; border-color: ${et}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${dt}; background: var(--oc-sdk-raised-bg); ${So} }
.oc-sdk-tab-count { color: ${Ee}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${_e(De,6)}; color: ${Ee}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${_e("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${we}; }
.oc-sdk-row[aria-selected="true"] { background: ${lo}; color: ${uo}; }
.oc-sdk-row-lead { font-family: ${_o}; color: ${Ee}; }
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
.oc-sdk-progress-track { border-radius: 9999px; background: ${_e(De,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${We}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${ce("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${ce("success-text","inherit")}; }

.oc-sdk-text a { color: ${po}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${_e(et,60)}; }
`,he=`
${io}
${es}
${Mt}`;var bn="oc-sdk-ui-style",ut=(e)=>{while(e.firstChild)e.removeChild(e.firstChild)},Ae=(e)=>{let t=document.getElementById(bn);if(t instanceof HTMLStyleElement){if(t.textContent!==e)t.textContent=e;return}co(document);let o=document.createElement("style");o.id=bn,o.textContent=e,document.head.appendChild(o)},L=(e,t)=>{let o=document.createElement(e);if(t)o.className=t;return o},Ke=(e)=>{let t=L("button",e);return t.type="button",t},Re=(e,t)=>{let o=t??"";if(e.textContent!==o)e.textContent=o},je=(e,t,o)=>{if(o===void 0||o===null||o==="")e.removeAttribute(t);else if(e.getAttribute(t)!==o)e.setAttribute(t,o)},Rn=(e,t)=>{let o=(s)=>{if(s.target instanceof Node&&e.contains(s.target))return;t()};return document.addEventListener("pointerdown",o,!0),()=>{document.removeEventListener("pointerdown",o,!0)}};var ts=()=>{let e=document.createElement("span");return e.className="oc-sdk-spinner-ring",e.setAttribute("aria-hidden","true"),e},Fe=(e,t)=>{Ae(he);let o=t,s=Ke("oc-sdk oc-sdk-btn"),a=ts(),c=document.createElement("span");s.append(c),e.append(s);let d=()=>{if(s.dataset.variant=o.variant??"default",s.dataset.size=o.size??"default",s.disabled=Boolean(o.disabled)||Boolean(o.loading),s.dataset.loading=o.loading?"true":"false",s.setAttribute("aria-busy",o.loading?"true":"false"),o.loading&&a.parentNode!==s)s.prepend(a);else if(!o.loading&&a.parentNode===s)a.remove();Re(c,o.label)},u=()=>{if(o.disabled||o.loading)return;o.onClick()};return s.addEventListener("click",u),d(),{update:(f)=>{o={...o,...f},d()},dispose:()=>{s.removeEventListener("click",u),s.remove()}}};var yt=(e,t)=>{Ae(he);let o=t,s=L("label","oc-sdk oc-sdk-field"),a=L("span","oc-sdk-field-label"),c=o.multiline?L("textarea","oc-sdk-input"):L("input","oc-sdk-input"),d=L("span","oc-sdk-field-note");s.append(a,c,d),e.append(s);let u=()=>{if(Re(a,o.label),a.hidden=!o.label,c instanceof HTMLInputElement)c.type=o.password?"password":"text";else c.rows=o.rows??3;if(c.value!==o.value)c.value=o.value;c.disabled=Boolean(o.disabled),je(c,"placeholder",o.placeholder),c.dataset.mono=o.mono?"true":"false";let g=Boolean(o.error);s.dataset.invalid=g?"true":"false",c.setAttribute("aria-invalid",g?"true":"false");let j=o.error??o.helper??"";Re(d,j),d.hidden=j===""},f=()=>{o.onChange(c.value)};return c.addEventListener("input",f),u(),{update:(g)=>{o={...o,...g},u()},dispose:()=>{c.removeEventListener("input",f),s.remove()}}};var yn="http://www.w3.org/2000/svg",os={search:"M18.031 16.617l4.283 4.282-1.415 1.415-4.282-4.283A8.96 8.96 0 0 1 11 20c-4.968 0-9-4.032-9-9s4.032-9 9-9 9 4.032 9 9a8.96 8.96 0 0 1-1.969 5.617zm-2.006-.742A6.977 6.977 0 0 0 18 11c0-3.868-3.133-7-7-7-3.868 0-7 3.132-7 7 0 3.867 3.132 7 7 7a6.977 6.977 0 0 0 4.875-1.975l.15-.15z",chevron:"M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",check:"M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",close:"M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z"},ot=(e,t,o)=>{let s=document.createElementNS(yn,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=p(t),s.style.height=p(t),s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let a=document.createElementNS(yn,"path");return a.setAttribute("d",os[e]),s.append(a),s};var nt=(e,t="vertical")=>{let[o,s]=t==="vertical"?["ArrowDown","ArrowUp"]:["ArrowRight","ArrowLeft"];if(e.key===o||e.ctrlKey&&e.key.toLowerCase()==="n")return"next";if(e.key===s||e.ctrlKey&&e.key.toLowerCase()==="p")return"previous";if(e.key==="Home")return"first";if(e.key==="End")return"last";return null},pt=(e,t,o)=>{let s=e.filter((f)=>!f.disabled);if(s.length===0)return null;let a=s[0],c=s[s.length-1];if(o==="first"||!a||!c)return a?.id??null;if(o==="last")return c.id;let d=s.findIndex((f)=>f.id===t);if(d===-1)return o==="next"?a.id:c.id;return s[Math.min(s.length-1,Math.max(0,d+(o==="next"?1:-1)))]?.id??null};var xn=(e,t)=>`${e}-${t??""}`,go=(e,t,o,s)=>{let a=Ke("oc-sdk-option");if(a.id=xn(e,o.id),a.setAttribute("role",t),a.tabIndex=-1,a.disabled=Boolean(o.disabled),t==="option")a.setAttribute("aria-selected",o.selected?"true":"false");a.dataset.destructive=o.destructive?"true":"false";let c=L("span","oc-sdk-option-label");if(c.textContent=o.label,a.append(c),o.hint){let d=L("span","oc-sdk-option-hint");d.textContent=o.hint,a.append(d)}if(t==="option"){a.dataset.mark="check";let d=L("span","oc-sdk-option-check");d.append(ot("check",14)),a.append(d)}return a.addEventListener("pointerenter",s.hover),a.addEventListener("click",s.pick),a},ho=(e,t,o,s)=>{let a=xn(o,s);for(let c of Array.from(e.children))if(c instanceof HTMLElement&&c.classList.contains("oc-sdk-option"))c.dataset.active=c.id===a?"true":"false";je(t,"aria-activedescendant",s?a:null),e.querySelector('[data-active="true"]')?.scrollIntoView({block:"nearest"})};var ns=(e,t)=>{let o=t.getBoundingClientRect();e.style.minWidth=`${Math.round(o.width)}px`,e.style.left=`${Math.round(o.left)}px`,e.style.top=`${Math.round(o.bottom+4)}px`;let s=e.offsetHeight,a=window.innerHeight-o.bottom-8;if(s>a&&o.top-8>a)e.style.top=`${Math.max(8,Math.round(o.top-4-s))}px`;let c=o.left+e.offsetWidth-window.innerWidth+8;if(c>0)e.style.left=`${Math.max(8,Math.round(o.left-c))}px`},Ao=(e,t,o,s)=>{e.append(o),ns(o,t);let a=Rn(e,s),c=()=>{s()},d=(u)=>{if(u.target instanceof Node&&o.contains(u.target))return;s()};return window.addEventListener("resize",c),window.addEventListener("scroll",d,!0),()=>{a(),window.removeEventListener("resize",c),window.removeEventListener("scroll",d,!0),o.remove()}};var vn=(e,t)=>{let o=t.trim().toLowerCase();if(!o)return[...e];return e.filter((s)=>s.label.toLowerCase().includes(o)||s.id.toLowerCase().includes(o))},rs=0,Oo=(e,t)=>{Ae(he);let o=t,s=`oc-sdk-select-${rs+=1}`,a=L("div","oc-sdk oc-sdk-select"),c=L("span","oc-sdk-field-label");c.id=`${s}-label`;let d=Ke("oc-sdk-trigger");d.setAttribute("aria-haspopup","listbox"),d.setAttribute("aria-labelledby",c.id);let u=L("span","oc-sdk-trigger-value");d.append(u,ot("chevron",14,"oc-sdk-trigger-chevron")),a.append(c,d),e.append(a);let f="",g=null,j=null,oe=L("div","oc-sdk oc-sdk-popup"),F=L("div","oc-sdk-popup-search"),G=L("input","oc-sdk-input");G.type="text",G.autocomplete="off",F.append(G);let h=L("div");h.setAttribute("role","listbox"),h.tabIndex=-1,oe.append(h);let P=()=>vn(o.options,o.searchable?f:""),I=()=>o.searchable?G:h,H=(_)=>{g=_,ho(h,I(),s,_)},J=()=>{ut(h);let _=P();if(_.length===0){let m=L("div","oc-sdk-popup-empty");m.textContent="No matches",h.append(m)}for(let m of _)h.append(go(s,"option",{...m,selected:m.id===o.value},{hover:()=>H(m.id),pick:()=>de(m.id)}));H(_.some((m)=>m.id===g)?g:_[0]?.id??null)},te=()=>{let _=j;j=null,_?.(),f="",G.value="",d.setAttribute("aria-expanded","false")},B=()=>{if(j||o.disabled)return;if(g=o.value,G.placeholder=o.searchPlaceholder??"Search",o.searchable)oe.prepend(F);else F.remove();J(),j=Ao(a,d,oe,te),d.setAttribute("aria-expanded","true"),I().focus()},de=(_)=>{if(te(),d.focus(),_!==o.value)o.onChange(_)},V=()=>{if(j)te();else B()},fe=(_)=>{if(!j&&nt(_))_.preventDefault(),B()},ue=(_)=>{let m=nt(_);if(m)_.preventDefault(),H(pt(P(),g,m));else if(_.key==="Enter"){if(_.preventDefault(),g)de(g)}else if(_.key==="Escape")_.preventDefault(),te(),d.focus();else if(o.searchable&&_.target!==G&&_.key.length===1&&!_.ctrlKey&&!_.metaKey)G.focus()},Q=()=>{f=G.value,J()},be=(_)=>{if(j&&!(_.relatedTarget instanceof Node&&a.contains(_.relatedTarget)))te()},se=()=>{Re(c,o.label),c.hidden=!o.label;let _=o.options.find((m)=>m.id===o.value);if(Re(u,_?.label??o.placeholder??"Select"),u.dataset.empty=_?"false":"true",d.disabled=Boolean(o.disabled),j)J()};return d.addEventListener("click",V),d.addEventListener("keydown",fe),oe.addEventListener("keydown",ue),G.addEventListener("input",Q),a.addEventListener("focusout",be),se(),{update:(_)=>{o={...o,..._},se()},dispose:()=>{te(),d.removeEventListener("click",V),d.removeEventListener("keydown",fe),oe.removeEventListener("keydown",ue),G.removeEventListener("input",Q),a.removeEventListener("focusout",be),a.remove()}}};var bo=(e,t)=>{je(e,"data-tone",t&&t!=="neutral"?t:null)},Ro=(e,t)=>{Ae(he);let o=t,s=L("span","oc-sdk oc-sdk-badge");e.append(s);let a=()=>{Re(s,o.label),bo(s,o.tone)};return a(),{update:(c)=>{o={...o,...c},a()},dispose:()=>{s.remove()}}};var yo=(e,t)=>{Ae(he);let o=t,s=L("div","oc-sdk oc-sdk-empty"),a=L("h2","oc-sdk-empty-title"),c=L("p","oc-sdk-empty-body"),d=L("div","oc-sdk-empty-action");s.append(a,c,d),e.append(s);let u=null,f=()=>{if(Re(a,o.title),Re(c,o.body),c.hidden=!o.body,d.hidden=!o.action,!o.action){u?.dispose(),u=null;return}let g={label:o.action.label,onClick:o.action.onClick};if(u)u.update(g);else u=Fe(d,{...g,variant:"outline",size:"sm"})};return f(),{update:(g)=>{o={...o,...g},f()},dispose:()=>{u?.dispose(),u=null,s.remove()}}};var v="openchamber.sdk",C=1;var xo=128,vo=65536;var Nt=128;var Ut=65536;var Co=8000,Io=192000,ko=120000;var Cn=(e)=>{let t=[],o=0,s=0;return{push:(a)=>{t.push(a),s+=a.length;while(s-o>e&&t.length>1){let c=t.shift();s-=c?.length??0,o=0}},pull:(a)=>{let c=0;while(c<a.length&&t.length>0){let d=t[0],u=Math.min(a.length-c,d.length-o);if(a.set(d.subarray(o,o+u),c),c+=u,o+=u,o>=d.length)t.shift(),s-=d.length,o=0}a.fill(0,c)},clear:()=>{t.length=0,o=0,s=0},get size(){return s-o}}};var Nn=/^[a-z][a-z0-9-]{0,39}$/;var In=(e)=>Object(e)===e&&!Array.isArray(e),Mo=(e,t)=>Object.keys(e).every((o)=>t.includes(o)),kn=(e)=>String(e)===e&&e.length>=1&&e.length<=60,Mn=(e)=>String(e)===e&&e.length>=1&&e.length<=80,Un=(e)=>{if(!Array.isArray(e)||e.length>4)return!1;let t=new Set;for(let o of e){if(!In(o)||!Nn.test(o.id)||!kn(o.label))return!1;if(o.disabled!==void 0&&o.disabled!==!0&&o.disabled!==!1)return!1;if(t.has(o.id))return!1;if(t.add(o.id),o.kind==="button"){if(!Mo(o,["kind","id","label","disabled"]))return!1;continue}if(o.kind!=="select"||!Mo(o,["kind","id","label","value","options","disabled"]))return!1;if(!Mn(o.value)||!Array.isArray(o.options)||o.options.length<1||o.options.length>16)return!1;let s=new Set;for(let a of o.options){if(!In(a)||!Mo(a,["value","label"])||!Mn(a.value)||!kn(a.label)||s.has(a.value))return!1;s.add(a.value)}if(!s.has(o.value))return!1}return!0};var wn=["{id}","{segment}","{segments+}"];var Bi=new Set(wn);var Ln=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var Ji=new Set(Ln);var wt=20000000,Lt=256;var No=(e)=>("bytes"in e)?e.bytes.byteLength:e.content.length,Pn=(e,t)=>{if(e.path!==t.path||e.readOnly!==t.readOnly)return!1;if(e.encoding==="text"||t.encoding==="text")return e.encoding==="text"&&t.encoding==="text"&&e.content===t.content;if(e.bytes.byteLength!==t.bytes.byteLength)return!1;for(let o=0;o<e.bytes.byteLength;o+=1)if(e.bytes[o]!==t.bytes[o])return!1;return!0};var Dn=/^[A-Za-z0-9_-]{1,80}$/;var Gn=["left","right","top","bottom"];var Hn=(e,t=0,o={remaining:16000})=>{if(--o.remaining<0||t>=32)return!1;if(e===null)return!0;let s=Array.isArray(e)?e:Object(e)===e?Object.values(e):[];for(let a of s)if(!Hn(a,t+1,o))return!1;return!0},Uo=(e)=>{if(e===null||e===!0||e===!1)return!0;if(Array.isArray(e))return Object.keys(e).every((t)=>/^(0|[1-9]\d*)$/.test(t)&&Number(t)<e.length)&&e.every(Uo);if(Object(e)===e){let t=Object.getPrototypeOf(e);return(t===null||t===Object.prototype)&&Object.values(e).every(Uo)}return String(e)===e||Number.isFinite(e)},wo=(e)=>{try{if(String(e.id)!==e.id||!Dn.test(e.id)||!Number.isFinite(e.anchor.x)||Math.abs(e.anchor.x)>1e5||!Number.isFinite(e.anchor.y)||Math.abs(e.anchor.y)>1e5||!Number.isFinite(e.anchor.width)||!Number.isFinite(e.anchor.height)||e.anchor.width<=0||e.anchor.height<=0||e.anchor.width>1e5||e.anchor.height>1e5||!Number.isInteger(e.width)||e.width<160||e.width>640||!Number.isInteger(e.height)||e.height<48||e.height>480||e.side!==void 0&&!Gn.includes(e.side)||e.focus!==void 0&&e.focus!==!0&&e.focus!==!1||!Hn(e.data)||!Uo(e.data))return!1;return JSON.stringify(e.data).length<=16000}catch{return!1}};var Vn=/^[0-9a-f]{7,64}$/i,Xn=(e)=>Vn.test(e),Lo=255,$n=(e,t,o)=>({openSurface:(s,a)=>e({channel:v,v:C,type:"open-surface",id:t(),payload:a===void 0?{surfaceId:s}:{surfaceId:s,options:a}}),openCommit:(s)=>Xn(s)?e({channel:v,v:C,type:"open-commit",id:t(),payload:{sha:s}}):o("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:s})=>{let a=s.trim();if(!a||a.length>Lo)return o(`Base must contain 1 to ${Lo} characters.`);return e({channel:v,v:C,type:"open-walkthrough",id:t(),payload:{base:a}})}});var Do=2000;var Bn=["file","directory","other","missing"],Go=(e)=>Boolean(e&&"sessionId"in e),Ho=(e)=>Boolean(e&&"sent"in e&&!("sessionId"in e));var Pt=500,Dt=32000,Kn=16000,Wn=128,zn=200,Gt=2000,jn=16000,Jn=80,Qn=200,Yn=16000;var Zn=2000;var Vo=20000,Ht=1024,Vt=2000000;var Xt=64000,$t=8000,Xo=4000;var $o=960000;var qn=999,er=1e4,xt=500,tr=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],or=["stopped","starting","ready","failed"],_s=new Set(tr),nr=(e)=>_s.has(e),rr=(e)=>e&&nr(e)?e:"HOST_REJECTED",Et=(e)=>{if(e===void 0)return!1;if(e===null||e===!0||e===!1)return!0;if(String(e)===e)return!0;if(Number(e)===e)return Number.isFinite(e);if(Array.isArray(e))return e.every(Et);if(Object(e)===e)return Object.values(e).every(Et);return!1},sr=(e)=>Et(e)&&JSON.stringify(e).length<=Yn,Fn=(e)=>e?.trim().slice(0,Qn)??"",rt=(e)=>{let t=e.id.trim().slice(0,Wn),o=e.title.trim().slice(0,zn),s=e.url.trim().slice(0,Gt),a=e.text?.trim().slice(0,jn),c=e.author?.trim().slice(0,Jn),d=e.kind==="pull"?"pull":"issue",u={providerId:e.providerId.trim(),id:t,title:o||t,url:s,kind:d};if(a)u.text=a;if(c)u.author=c;if(d==="pull"){let f=Fn(e.branches?.head),g=Fn(e.branches?.base);if(f&&g)u.branches={head:f,base:g}}if(sr(e.data))u.data=e.data;return u},Fo=(e)=>{let t=rt(e);if(e.projectId)t.projectId=e.projectId;if(e.navigation)t.navigation=e.navigation;if(e.worktree)t.worktree=e.worktree;return t},Bo=(e)=>{let t={text:e.text.trim().slice(0,Kn)};if(e.send)t.send=!0;return t},Ko=(e)=>{if(e===null||!Number.isFinite(e))return null;return Math.min(qn,Math.max(0,Math.round(e)))},Wo=(e)=>{if(!Number.isFinite(e))return 0;return Math.min(er,Math.max(0,Math.ceil(e)))};var _t=(e)=>e.length>0&&e.length<=Ht&&!e.includes("\x00")&&!e.includes("\\");var Ft=(e)=>{if(!e.startsWith("/")||e.includes("\x00")||e.includes("\\")||e.includes("://"))return!1;if(e.length>Zn)return!1;return!e.split("/").some((o)=>o==="."||o==="..")},fs=new Set(or),zo=(e)=>Boolean(e&&"status"in e&&fs.has(String(e.status))&&!("body"in e)),Bt=(e)=>Boolean(e&&"status"in e&&"body"in e&&Number.isInteger(e.status)),jo=(e)=>Boolean(e&&"content"in e&&String(e.content)===e.content),Jo=(e)=>Boolean(e&&"written"in e&&e.written===!0),Qo=(e)=>Boolean(e&&"entries"in e&&Array.isArray(e.entries)),ms=new Set(Bn),Yo=(e)=>Boolean(e&&"kind"in e&&"size"in e&&ms.has(String(e.kind))&&Number.isFinite(e.size)),Zo=(e)=>Boolean(e&&"text"in e&&String(e.text)===e.text&&!("status"in e)),Ss=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),Ts=(e)=>Object(e)===e?e:null,Po=(e)=>String(e)===e&&e.length>0,gs=(e)=>{if(!Po(e.id))return null;if(e.ok===!0){let t={channel:v,v:C,type:"result",id:e.id,ok:!0};if(Object(e.payload)===e.payload)t.payload=e.payload;return t}if(e.ok===!1&&Po(e.error))return{channel:v,v:C,type:"result",id:e.id,ok:!1,error:e.error,code:rr(Po(e.code)?e.code:void 0)};return null},qo=(e)=>{let t=Ts(e);if(!t||t.channel!==v||t.v!==C)return null;if(t.type==="result")return gs(t);if(!Ss.has(String(t.type))||Object(t.payload)!==t.payload)return null;return t};var ar=(e,t,o,s)=>{let a={channel:v,v:C},c=(u)=>u!==void 0&&(!u.trim()||u.length>1024),d=()=>o("UNSUPPORTED","This OpenChamber cannot target a session or remove a link.");return{sessionLink:(u)=>{if(c(u.sessionId))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(u.sessionId!==void 0&&!s())return d();return e({...a,type:"session-link",id:t(),payload:{...rt(u),sessionId:u.sessionId}})},sessionUnlink:({url:u,sessionId:f})=>{if(c(f))return o("HOST_REJECTED","Identity must contain 1 to 1024 characters.");if(!s())return d();let g=u.trim().slice(0,Gt);if(!g)return o("BAD_PATH","A link URL is required.");return e({...a,type:"session-unlink",id:t(),payload:{url:g,sessionId:f}})}}};var ir=(e)=>{if(!e||Object(e)!==e)return!1;let t=e;if(t.kind==="image"){let o=String(t.mime),s=String(t.dataUrl),a=t.background===null?null:String(t.background);return o===t.mime&&o.length>0&&s===t.dataUrl&&s.startsWith("data:")&&(a===null||a===t.background)}if(t.kind==="symbol"){let o=String(t.symbol),s=t.color===null?null:String(t.color);return o===t.symbol&&o.length>0&&(s===null||s===t.color)}return!1};var cr=(e,t,o,s)=>{let a={channel:v,v:C},c=async(d)=>{if(d.kind!=="projects")o(d.projectId);let u=await e({...a,type:"workspace-read",id:t(),payload:d});if(!u||!("kind"in u)||!("state"in u)||u.kind!==d.kind)return s("Host did not return workspace data.");return u};return{listProjects:async()=>{let d=await c({kind:"projects"});if(d.kind!=="projects")return s("Expected projects.");return d},getProjectIcon:async(d)=>{o(d);let u=await e({...a,type:"project-icon",id:t(),payload:{projectId:d}});if(!ir(u))return s("Host did not return a project icon.");return u},listWorktrees:async(d)=>{let u=await c({kind:"worktrees",projectId:d});if(u.kind!=="worktrees")return s("Expected worktrees.");return u},listSessions:async(d)=>{let u=await c({kind:"sessions",projectId:d});if(u.kind!=="sessions")return s("Expected sessions.");return u}}};var lr=(e)=>("key"in e)&&("metaKey"in e)&&("ctrlKey"in e),hs=(e)=>(e.metaKey||e.ctrlKey)&&!e.altKey&&!e.shiftKey&&e.key.toLowerCase()==="s";class O extends Error{code;constructor(e,t){super(t);this.name="HostRequestError",this.code=e}}var dr=()=>Promise.reject(new O("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Kt=()=>Promise.reject(new O("BAD_PATH",`File path must be 1 to ${Ht} characters without NUL or backslash.`)),Wt=(e)=>{if(e===void 0)return;if(Object(e)!==e||Array.isArray(e)||e.scope!==void 0&&e.scope!=="instance"&&e.scope!=="device")throw new O("HOST_REJECTED",'Storage scope must be "instance" or "device".');return e.scope==="device"?"device":void 0},R=(e)=>(e.value+=1,`oc-${e.value}`),en=(e={})=>{let t=e.target??("window"in globalThis?window:null);if(!t)throw new O("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let o=e.acceptSource??((n)=>n===t.parent),s=e.requestTimeoutMs??Vo,a=new Set,c=new Set,d=new Set,u=new Set,f=new Set,g=new Set,j=new Set,oe=new Set,F=new Set,G=new Set,h=new Set,P=new Set,I=[],H=null,J=null,te=new Set,B=new Set,de=null,V=null,fe=!1,ue=new Map,Q=new Map,be=new Map,se=!1,_={value:0},m=null,ye=null,Le=!1,Y=!1,me=null,K=null,ie=(n)=>{if(!n)return null;return{sessionId:n.id,phase:n.busy?"started":"completed"}},k=(n)=>{t.parent.postMessage(n,"*")},Be=()=>{if(se||t.parent===t||P.size===0||m?.features?.lateGenerateResults!==!0)return;k({channel:v,v:C,type:"generate-late-listen"})},N=(n,r)=>{for(let S of n)try{S(r)}catch(T){console.error(T)}},Ve=(n)=>{if(!(n instanceof MessageEvent))return;if(!o(n.source))return;let r=qo(n.data);if(!r)return;if(r.type==="workspace"){let T=Q.get(r.payload.subscriptionId);if(T)N([T],r.payload.snapshot);return}if(r.type==="shells"){let T=be.get(r.payload.subscriptionId);if(T)N([T],r.payload.snapshot);return}if(r.type==="microphone-audio"){K?.queue.push(r.payload.samples);return}if(r.type==="microphone-ended"){let T=K;if(!T)return;K=null,T.release(),N(T.endedListeners,r.payload.reason);return}if(r.type==="ready"){if(m=r.payload,ye=ie(r.payload.session),N(a,r.payload),N(c,r.payload.directory),N(d,r.payload.session),ye)N(u,ye);if(N(f,r.payload.connection),N(g,r.payload.settings),N(j,r.payload.item),r.payload.block)N(oe,r.payload.block);Be();return}if(r.type==="service-event"){N(F,r.payload);return}if(r.type==="generate-late"){if(P.size===0)I.push(r.payload);else N(P,r.payload);return}if(r.type==="directory"){if(m)m={...m,directory:r.payload.directory};N(c,r.payload.directory);return}if(r.type==="session"){if(m)m={...m,session:r.payload.session};if(!r.payload.session)ye=null;else if(ye?.sessionId!==r.payload.session.id)ye=ie(r.payload.session);N(d,r.payload.session);return}if(r.type==="session-lifecycle"){ye=r.payload,N(u,r.payload);return}if(r.type==="connection"){if(m)m={...m,connection:r.payload.connection};N(f,r.payload.connection);return}if(r.type==="settings"){if(m)m={...m,settings:r.payload.settings};N(g,r.payload.settings);return}if(r.type==="item"){if(m)m={...m,item:r.payload.item};N(j,r.payload.item);let T=n.ports[0];T?.postMessage(null),T?.close();return}if(r.type==="status-control-event"){N(G,r.payload);return}if(r.type==="popover-closed"){N(h,r.payload);return}if(r.type==="action"){let T=(w)=>{if(!se)k({channel:v,v:C,type:"action-result",id:r.id,payload:w})},D=J;if(!D){T({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>D(r.payload)).then(()=>T({ok:!0}),(w)=>{let W=(w instanceof Error?w.message:String(w)).trim();T({ok:!1,error:(W||"Action failed.").slice(0,xt)})});return}if(r.type==="file-open"){let T=r.payload;if(V&&Pn(V,T))return;V=T,N(te,r.payload);return}if(r.type==="file-saved"){N(B,r.payload.version);return}if(r.type==="file-snapshot"){let T=(W)=>{if(!se)k({channel:v,v:C,type:"file-snapshot-result",id:r.id,payload:W})},D=(W)=>T({error:(W.trim()||"Could not read the edited file.").slice(0,xt)}),w=de;if(!w){D("This extension does not edit files.");return}Promise.resolve().then(()=>w(r.payload.purpose)).then((W)=>{if(No(W)>wt){D(`The file is over ${wt} ${"bytes"in W?"bytes":"characters"}.`);return}if(W.version.length>Lt){D(`The snapshot version is over ${Lt} characters.`);return}T({snapshot:"bytes"in W?{bytes:W.bytes,version:W.version}:{content:W.content,version:W.version}})},(W)=>D(W instanceof Error?W.message:String(W)));return}if(r.type==="resolve"){let T=(w)=>{k({channel:v,v:C,type:"resolve-result",id:r.id,payload:w})},D=H;if(!D){T({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>D(r.payload)).then((w)=>T({item:w?rt(w):null}),(w)=>{let W=(w instanceof Error?w.message:String(w)).trim();T({error:(W||"Command failed.").slice(0,xt)})});return}let S=ue.get(r.id);if(!S)return;if(clearTimeout(S.timer),ue.delete(r.id),r.ok){S.resolve(r.payload);return}S.reject(new O(r.code,r.error))};t.addEventListener("message",Ve),k({channel:v,v:C,type:"hello"});let ae=(n,r=s)=>{if(se||t.parent===t)return Promise.reject(new O("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((S,T)=>{let D=setTimeout(()=>{ue.delete(n.id),T(new O("HOST_TIMEOUT","Host did not answer in time."))},r);ue.set(n.id,{resolve:S,reject:T,timer:D}),k(n)})},ne=(n)=>ae(n).then(()=>{return}),Z={channel:v,v:C},Ce=(n)=>{if(!se&&t.parent!==t)k(n)},Ue=()=>Ce({...Z,type:"file-save"}),Pe=()=>{if(!se&&t.parent!==t)k({...Z,type:"microphone-close",id:R(_)})},Xe=async()=>{if(K)throw new O("HOST_REJECTED","The microphone is already open in this frame.");if(m?.features?.microphone!==!0)throw new O("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let n=globalThis.AudioContext;if(typeof n!=="function")throw new O("UNSUPPORTED","This frame has no Web Audio.");let r=new n;if(r.sampleRate<Co||r.sampleRate>Io)throw r.close().catch(()=>{return}),new O("UNSUPPORTED",`Audio at ${r.sampleRate} Hz is not supported.`);let S=r.state==="suspended"?r.resume().catch(()=>{return}):void 0,T=Cn(Math.round(r.sampleRate/4)),D=r.createScriptProcessor(1024,1,1);D.onaudioprocess=(xe)=>T.pull(xe.outputBuffer.getChannelData(0));let w=r.createMediaStreamDestination();D.connect(w);let W=new Set,Me={queue:T,endedListeners:W,release:()=>{D.onaudioprocess=null,D.disconnect(),T.clear();for(let xe of w.stream.getTracks())xe.stop();r.close().catch(()=>{return})}};K=Me;try{let xe=await ae({...Z,type:"microphone-open",id:R(_),payload:{sampleRate:r.sampleRate}},ko);if(!xe||!("opened"in xe)||xe.opened!==!0)throw new O("HOST_REJECTED","Host did not open the microphone.");if(await S,K!==Me)throw new O("DISCONNECTED","The microphone closed while it was opening.")}catch(xe){if(K===Me)K=null;throw Me.release(),Pe(),xe}return{stream:w.stream,close:()=>{if(K!==Me)return;K=null,Me.release(),Pe()},onEnded:(xe)=>(W.add(xe),()=>{W.delete(xe)})}},Je=(n)=>{if(!lr(n)||!hs(n))return;n.preventDefault(),Ue()},He=(n)=>{if(!lr(n)||n.key!=="Escape"||m?.surface!=="popover"||!m.popover)return;n.preventDefault(),M(m.popover.id,"escape").catch(()=>{return})},Ie=()=>{let n=m?.surface==="popover"?m.popover:void 0;if(!n)return;let r=Le||Y;if(me===r)return;me=r,U(n.id,r).catch(()=>{return})},ge=()=>{if(m?.surface!=="popover"||Le)return;Le=!0,Ie()},Ye=(n)=>{if(m?.surface!=="popover"||n.relatedTarget!==null||!Le)return;Le=!1,Ie()},Se=()=>{if(m?.surface!=="popover"||Y)return;Y=!0,Ie()},ke=()=>{if(m?.surface!=="popover"||!Y)return;Y=!1,Ie()},X=(n,r=1024)=>{if(!n.trim()||n.length>r)throw new O("HOST_REJECTED",`Identity must contain 1 to ${r} characters.`)},l=async(n,r)=>{if(n.kind!=="projects")X(n.projectId);let S=R(_);Q.set(S,r);try{await ne({...Z,type:"workspace-subscribe",id:R(_),payload:{subscriptionId:S,query:n}})}catch(T){if(Q.delete(S),!se)k({...Z,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:S}});throw T}return()=>{if(!Q.delete(S)||se)return;k({...Z,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:S}})}},A=async(n,r)=>{if(n.kind==="session")X(n.sessionId);if(n.kind==="project")X(n.projectId);let S=R(_);be.set(S,r);try{await ne({...Z,type:"shells-subscribe",id:R(_),payload:{subscriptionId:S,scope:n}})}catch(T){if(be.delete(S),!se)k({...Z,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:S}});throw T}return()=>{if(!be.delete(S)||se)return;k({...Z,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:S}})}},y=async(n)=>{if("key"in n&&(n.key.length===0||n.key.length>xo))throw new O("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(n.op==="set"&&!Et(n.value))throw new O("HOST_REJECTED","Storage values must be JSON.");if(n.op==="set"&&new TextEncoder().encode(JSON.stringify(n.value)).length>vo)throw new O("HOST_REJECTED","Storage value exceeds 64 KiB.");if(n.scope==="device"&&m?.features?.deviceStorage!==!0)throw new O("UNSUPPORTED","This host does not support device storage.");let r=await ae({...Z,type:"storage",id:R(_),payload:n});if(!r||!("storage"in r)||r.op!==n.op)throw new O("HOST_REJECTED","Host did not return storage data.");return r},M=(n,r)=>m?.features?.popovers!==!0&&!(m?.surface==="popover"&&m.popover?.id===n)?Promise.reject(new O("UNSUPPORTED","This host does not support popovers.")):ne({...Z,type:"popover-close",id:R(_),payload:r?{id:n,reason:r}:{id:n}}),U=(n,r)=>m?.features?.popovers!==!0&&!(m?.surface==="popover"&&m.popover?.id===n)?Promise.reject(new O("UNSUPPORTED","This host does not support popovers.")):ne({...Z,type:"popover-anchor",id:R(_),payload:{id:n,active:r}});return t.addEventListener("keydown",He,!0),t.addEventListener("pointerover",ge),t.addEventListener("pointermove",ge),t.addEventListener("pointerout",Ye),t.addEventListener("focus",Se),t.addEventListener("blur",ke),{onAction:(n)=>(J=n,()=>{if(J===n)J=null}),...cr(ae,()=>R(_),X,(n)=>Promise.reject(new O("HOST_REJECTED",n))),onProjects:(n)=>l({kind:"projects"},(r)=>{if(r.kind==="projects")n(r)}),onWorktrees:(n,r)=>l({kind:"worktrees",projectId:n},(S)=>{if(S.kind==="worktrees")r(S)}),onSessions:(n,r)=>l({kind:"sessions",projectId:n},(S)=>{if(S.kind==="sessions")r(S)}),onRunningShells:(n,r)=>A(n,r),readShellOutput:async(n,r)=>{X(n,Nt);let S=r?.cursor;if(S!==void 0&&(!Number.isInteger(S)||S<0))throw new O("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let T=r?.tailBytes;if(T!==void 0&&(!Number.isInteger(T)||T<1||T>Ut))throw new O("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Ut}.`);let w=await ae({...Z,type:"shell-output",id:R(_),payload:{shellId:n,cursor:S,tailBytes:T}});if(!w||typeof w.output!=="string"||!Number.isFinite(w.cursor))throw new O("HOST_REJECTED","Host did not return shell output.");return w},stopShell:async(n)=>{if(X(n,Nt),(await ae({...Z,type:"shell-stop",id:R(_),payload:{shellId:n}}))?.stopped!==!0)throw new O("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(n,r)=>{X(n),await ne({...Z,type:"open-session",id:R(_),payload:{sessionId:n,messageId:r?.messageId}})},storage:{get:async(n,r)=>{let S=Wt(r),T={op:"get",key:n};if(S)T.scope=S;let D=await y(T);return D.op==="get"&&D.found?D.value:void 0},set:async(n,r,S)=>{let T=Wt(S),D={op:"set",key:n,value:r};if(T)D.scope=T;await y(D)},delete:async(n,r)=>{let S=Wt(r),T={op:"delete",key:n};if(S)T.scope=S;await y(T)},keys:async(n)=>{let r=Wt(n),S={op:"keys"};if(r)S.scope=r;let T=await y(S);if(T.op!=="keys")throw new O("HOST_REJECTED","Expected storage keys.");return T.keys}},onReady:(n)=>{if(a.add(n),m)n(m);return()=>{a.delete(n)}},onDirectory:(n)=>{if(c.add(n),m)n(m.directory);return()=>{c.delete(n)}},onSession:(n)=>{if(d.add(n),m)n(m.session);return()=>{d.delete(n)}},onSessionLifecycle:(n)=>{if(u.add(n),ye)n(ye);return()=>{u.delete(n)}},onConnection:(n)=>{if(f.add(n),m)n(m.connection);return()=>{f.delete(n)}},onSettings:(n)=>{if(g.add(n),m)n(m.settings);return()=>{g.delete(n)}},onItem:(n)=>{if(j.add(n),m)n(m.item);return()=>{j.delete(n)}},onBlock:(n)=>{if(oe.add(n),m?.block)n(m.block);return()=>{oe.delete(n)}},onServiceEvent:(n)=>(F.add(n),()=>{F.delete(n)}),onStatusControl:(n)=>(G.add(n),()=>{G.delete(n)}),onPopoverClosed:(n)=>(h.add(n),()=>{h.delete(n)}),setStatusControls:(n)=>{if(m?.features?.statusControls!==!0)return Promise.reject(new O("UNSUPPORTED","This host does not support status controls."));if(!Un(n))return Promise.reject(new O("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return ne({...Z,type:"status-controls",id:R(_),payload:{controls:n}})},openPopover:(n)=>{if(m?.features?.popovers!==!0)return Promise.reject(new O("UNSUPPORTED","This host does not support popovers."));if(!wo(n))return Promise.reject(new O("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return ne({...Z,type:"popover-open",id:R(_),payload:n})},closePopover:M,setPopoverAnchorActive:U,onResolve:(n)=>(H=n,()=>{if(H===n)H=null}),toast:(n)=>{let r=n.message.trim();if(!r||r.length>Pt)return Promise.reject(new O("HOST_REJECTED",`Toast message must contain 1 to ${Pt} characters.`));if(n.copy&&n.copy!==!0&&(!n.copy.text.length||n.copy.text.length>Dt))return Promise.reject(new O("HOST_REJECTED",`Toast copy text must contain 1 to ${Dt} characters.`));return ne({channel:v,v:C,type:"toast",id:R(_),payload:{...n,message:r}})},openUrl:(n)=>ne({channel:v,v:C,type:"open-url",id:R(_),payload:{url:n}}),...$n(ne,()=>R(_),(n)=>Promise.reject(new O("HOST_REJECTED",n))),answerBlock:(n)=>ne({channel:v,v:C,type:"block-answer",id:R(_),payload:{text:n.trim().slice(0,Do)}}),writeClipboard:(n)=>ne({channel:v,v:C,type:"clipboard-write",id:R(_),payload:{text:n}}),compose:(n)=>ne({channel:v,v:C,type:"compose",id:R(_),payload:n}),attach:(n)=>ne({channel:v,v:C,type:"attach",id:R(_),payload:rt(n)}),startSession:async(n)=>{if(n.projectId!==void 0)X(n.projectId);let r=n.worktree;if(r&&r!==!0)if(r.kind==="existing")X(r.directory);else{if(r.name!==void 0)X(r.name,200);if(r.baseBranch!==void 0)X(r.baseBranch,200)}let S=await ae({channel:v,v:C,type:"start-session",id:R(_),payload:Fo(n)},e.requestTimeoutMs??180000);if(!Go(S))throw new O("HOST_REJECTED","Host did not return a session.");return S},prompt:(n)=>ae({channel:v,v:C,type:"prompt",id:R(_),payload:Bo(n)}).then((r)=>{if(!Ho(r))throw new O("HOST_REJECTED","Host did not return a prompt result.");return r}),...ar(ne,()=>R(_),(n,r)=>Promise.reject(new O(n,r)),()=>m?.features?.sessionLinks===!0),close:()=>ne({channel:v,v:C,type:"close",id:R(_)}),oauthStart:()=>ne({channel:v,v:C,type:"oauth-start",id:R(_)}),oauthDisconnect:()=>ne({channel:v,v:C,type:"oauth-disconnect",id:R(_)}),request:(n)=>(Ft(n.path)?ae({channel:v,v:C,type:"request",id:R(_),payload:n}):dr()).then((r)=>{if(!Bt(r))throw new O("HOST_REJECTED","Host request result was empty.");return r}),serviceRequest:(n)=>(Ft(n.path)?ae({channel:v,v:C,type:"service-request",id:R(_),payload:n}):dr()).then((r)=>{if(!Bt(r))throw new O("HOST_REJECTED","Host service request result was empty.");return r}),serviceStatus:()=>ae({channel:v,v:C,type:"service-status",id:R(_)}).then((n)=>{if(!zo(n))throw new O("HOST_REJECTED","Host did not return service status.");return n}),readFile:(n)=>(_t(n)?ae({channel:v,v:C,type:"file-read",id:R(_),payload:{path:n}}):Kt()).then((r)=>{if(!jo(r))throw new O("HOST_REJECTED","Host did not return file content.");return r}),writeFile:(n,r)=>{if(!_t(n))return Kt();if(r.length>Vt)return Promise.reject(new O("FILE_TOO_LARGE",`Content is over ${Vt} characters.`));return ae({channel:v,v:C,type:"file-write",id:R(_),payload:{path:n,content:r}}).then((S)=>{if(!Jo(S))throw new O("HOST_REJECTED","Host did not confirm the write.");return S})},listDir:(n)=>(_t(n)?ae({channel:v,v:C,type:"file-list",id:R(_),payload:{path:n}}):Kt()).then((r)=>{if(!Qo(r))throw new O("HOST_REJECTED","Host did not return directory entries.");return r}),stat:(n)=>(_t(n)?ae({channel:v,v:C,type:"file-stat",id:R(_),payload:{path:n}}):Kt()).then((r)=>{if(!Yo(r))throw new O("HOST_REJECTED","Host did not return file status.");return r}),generate:(n)=>{let r=n.prompt.trim(),S=n.system?.trim();if(r.length===0||r.length>Xt)return Promise.reject(new O("HOST_REJECTED",`Prompt must be 1 to ${Xt} characters.`));if(S!==void 0&&(S.length===0||S.length>$t))return Promise.reject(new O("HOST_REJECTED",`System prompt must be 1 to ${$t} characters.`));let T=n.maxOutputTokens===void 0?void 0:Math.min(Xo,Math.max(1,Math.floor(n.maxOutputTokens)));if(T!==void 0&&!Number.isFinite(T))return Promise.reject(new O("HOST_REJECTED","maxOutputTokens must be a number."));let D={prompt:r};if(S!==void 0)D.system=S;if(T!==void 0)D.maxOutputTokens=T;return ae({channel:v,v:C,type:"generate",id:R(_),payload:D},e.requestTimeoutMs??$o).then((w)=>{if(!Zo(w))throw new O("HOST_REJECTED","Host did not return generated text.");return w})},onLateGenerateResult:(n)=>{P.add(n);for(let r of I.splice(0))N([n],r);return Be(),()=>{P.delete(n)}},openMicrophone:Xe,setBadge:(n)=>ne({channel:v,v:C,type:"badge",id:R(_),payload:{count:Ko(n)}}),setHeight:(n)=>ne({channel:v,v:C,type:"resize",id:R(_),payload:{height:Wo(n)}}),onFileOpen:(n)=>{if(te.add(n),!fe)fe=!0,t.addEventListener("keydown",Je,!0);if(V)n(V);return()=>{te.delete(n)}},onFileSnapshot:(n)=>(de=n,()=>{if(de===n)de=null}),onFileSaved:(n)=>(B.add(n),()=>{B.delete(n)}),reportFileChange:(n)=>Ce({...Z,type:"file-change",payload:{dirty:n.dirty,edited:n.edited}}),requestFileSave:Ue,reportFileUnsupported:()=>Ce({...Z,type:"file-unsupported"}),dispose:()=>{for(let n of Q.keys())k({...Z,type:"workspace-unsubscribe",id:R(_),payload:{subscriptionId:n}});Q.clear();for(let n of be.keys())k({...Z,type:"shells-unsubscribe",id:R(_),payload:{subscriptionId:n}});if(be.clear(),K)Pe(),K.release(),K=null;if(se=!0,H=null,J=null,de=null,te.clear(),B.clear(),fe)t.removeEventListener("keydown",Je,!0);t.removeEventListener("message",Ve),t.removeEventListener("keydown",He,!0),t.removeEventListener("pointerover",ge),t.removeEventListener("pointermove",ge),t.removeEventListener("pointerout",Ye),t.removeEventListener("focus",Se),t.removeEventListener("blur",ke);for(let n of ue.values())clearTimeout(n.timer),n.reject(new O("HOST_UNAVAILABLE","Host client was disposed."));ue.clear(),a.clear(),c.clear(),d.clear(),u.clear(),f.clear(),g.clear(),j.clear(),oe.clear(),F.clear(),G.clear(),h.clear(),P.clear(),I.length=0}}};var ur=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var Rc=new Set(ur);var pr=["none","agent","user"];var xc=new Set(pr);function Ge(e){let t=e.trim();if(!t)return"";if(t.startsWith("["))return t.includes("]:")?t:`${t}:5555`;if((t.match(/:/g)??[]).length===0)return`${t}:5555`;return t}function ft(e){if(!Array.isArray(e))return[];let t=new Set,o=[];for(let s of e){if(typeof s!=="string")continue;let a=Ge(s);if(!a||t.has(a))continue;t.add(a),o.push(a)}return o}function Er(e,t){let o=Ge(t);if(!o)return[...e];let s=ft(e);if(!s.includes(o))s.push(o);return s}function tn(e,t){let o=t.trim(),s=Ge(t);return ft(e).filter((a)=>a!==o&&a!==s)}function mt(e,t){let o=t.trim();if(!o)return null;let s=e.find((c)=>c.id===o||c.serial===o);if(s)return s;if(o.startsWith("avd:")){let c=o.slice(4),d=e.find((u)=>u.avdName===c);if(d)return d}let a=Ge(o);if(a&&a!==o){let c=e.find((d)=>d.id===a||d.serial===a);if(c)return c}return null}function _r(e,t,o=new Set){let s=new Set;for(let d of t){if(d.id){if(s.add(d.id),d.transport==="tcp")s.add(Ge(d.id))}if(d.serial){if(s.add(d.serial),d.transport==="tcp")s.add(Ge(d.serial))}}let a=new Set;for(let d of o){let u=Ge(d);if(u)a.add(u)}let c=[];for(let d of ft(e)){if(a.has(d)||s.has(d))continue;c.push(d)}return c}function on(e){if(!e?.serial)return!1;if(e.transport==="tcp")return e.state==="booted"||e.state==="booting"||e.state==="offline"||e.state==="unauthorized";return e.kind==="emulator"&&(e.state==="booted"||e.state==="offline")}function fr(e){let t=en(),o=null,s=null,a=!1,c=null,d=!1,u=0;function f(h){let P=e.targetId?.();if(!P)return h;let I=mt(h.devices,P),H=I?.id??null;if(h.active?.id===I?.id&&h.selectedId===H)return h;return{...h,selectedId:H,active:I}}function g(h){let P=e.targetId?.();if(P&&!h.includes("?")&&(h==="/stream-config"||h==="/quality"||h==="/frame"))return`${h}?id=${encodeURIComponent(P)}`;return h}async function j(h,P,I){try{let H=await t.serviceRequest({method:"POST",path:g(h),body:JSON.stringify(P??{})});if(H.status>=400){let B=`Action failed (${H.status})`;try{let de=JSON.parse(H.body);if(de.error)B=de.error;else if(de.message)B=de.message}catch{}if(!I?.silent)await t.toast({kind:"error",message:B});return{ok:!1,error:B}}let J=JSON.parse(H.body),te=f(J);if(o=te,e.onState(te,oe),J.detail&&!I?.silent)await t.toast({kind:"success",message:J.detail});return{ok:!0,state:J}}catch(H){let J=H instanceof Error?H.message:String(H);if(!I?.silent)await t.toast({kind:"error",message:J});return{ok:!1,error:J}}}let oe={host:t,getState:()=>o,getReady:()=>s,post:j,act:async(h,P)=>{if(a)return o;a=!0;try{let I=await j(h,P);return I.ok?I.state:o}finally{a=!1}},refresh:async(h=!0)=>{await F(h)}};async function F(h=!1){if(d)return;try{let P=e.targetId?.(),I=new URLSearchParams;if(h)I.set("refresh","1");if(P)I.set("id",P);let H=I.toString(),J=await t.serviceRequest({method:"GET",path:H?`/state?${H}`:"/state"});if(J.status===200){if(h)u=Date.now();let te=JSON.parse(J.body);o=f(te),e.onState(o,oe)}}catch{}}function G(){if(c!==null)window.clearTimeout(c);if(d||document.visibilityState==="hidden")return;let h=Boolean(o?.devices.some((P)=>P.state==="booting"))||o?.active?.state==="booted"&&o?.stream.running===!1;c=window.setTimeout(async()=>{let P=u===0||Date.now()-u>=1e4;await F(P),G()},h?1500:3000)}return document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")F(!0).then(()=>G());else if(c!==null)window.clearTimeout(c),c=null}),window.addEventListener("pagehide",()=>{if(d=!0,c!==null)window.clearTimeout(c)}),t.onReady((h)=>{if(s=h,ao(h,document.documentElement),e.onReady?.(h,oe),!o)F(!0).then(()=>G())}),oe}var mr=[{value:0,label:"Native"},{value:1440,label:"1440p"},{value:1080,label:"1080p"},{value:720,label:"720p"},{value:540,label:"540p"}],Sr=[{value:60,label:"60 fps"},{value:30,label:"30 fps"},{value:15,label:"15 fps"}],zt=[{value:12000000,label:"12 Mbps"},{value:8000000,label:"8 Mbps"},{value:4000000,label:"4 Mbps"},{value:2000000,label:"2 Mbps"},{value:1500000,label:"1.5 Mbps"},{value:1e6,label:"1 Mbps"}],jt=[{value:"h264",label:"H.264"},{value:"h265",label:"H.265"}],Jt=[{value:2,label:"Best (2)"},{value:4,label:"High (4)"},{value:6,label:"Medium (6)"},{value:9,label:"Fast (9)"},{value:12,label:"Low (12)"}];function As(e){switch(e){case"full":return{maxSize:0,maxFps:30,bitRate:8000000,jpegQ:4};case"balanced":return{maxSize:1080,maxFps:30,bitRate:4000000,jpegQ:6};case"fast":return{maxSize:720,maxFps:15,bitRate:1500000,jpegQ:9}}}function Qe(e){return{...As(e),codec:"h264"}}var vt=Qe("balanced");function st(e,t){return e.maxSize===t.maxSize&&e.maxFps===t.maxFps&&e.bitRate===t.bitRate&&e.codec===t.codec&&e.jpegQ===t.jpegQ}function Tr(e){for(let t of["full","balanced","fast"])if(st(e,Qe(t)))return t;return"custom"}function gr(e,t){return e.maxSize!==t.maxSize||e.maxFps!==t.maxFps||e.bitRate!==t.bitRate||e.codec!==t.codec}var Os=new Set(["maxSize","maxFps","bitRate","codec","jpegQ"]);function hr(e){if(!e||typeof e!=="object"||Array.isArray(e))return null;let t=Object.entries(e);if(t.length===0)return null;let o,s,a,c,d;for(let[u,f]of t){if(!Os.has(u))return null;switch(u){case"maxSize":{if(typeof f!=="number"||!Number.isInteger(f)||f!==0&&(f<128||f>4096))return null;o=f;break}case"maxFps":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>120)return null;s=f;break}case"bitRate":{if(typeof f!=="number"||!Number.isInteger(f)||f<1e5||f>50000000)return null;a=f;break}case"codec":{if(f!=="h264"&&f!=="h265")return null;c=f;break}case"jpegQ":{if(typeof f!=="number"||!Number.isInteger(f)||f<1||f>31)return null;d=f;break}}}return{...o!==void 0?{maxSize:o}:{},...s!==void 0?{maxFps:s}:{},...a!==void 0?{bitRate:a}:{},...c!==void 0?{codec:c}:{},...d!==void 0?{jpegQ:d}:{}}}var Ar=[{id:"full",label:"Native",summary:"Native · 30 fps · 8 Mbps · H.264 · JPEG High (4)",config:Qe("full")},{id:"balanced",label:"1080p",summary:"1080p · 30 fps · 4 Mbps · H.264 · JPEG Medium (6)",config:Qe("balanced")},{id:"fast",label:"720p",summary:"720p · 15 fps · 1.5 Mbps · H.264 · JPEG Fast (9)",config:Qe("fast")}];function nn(e){let o=[e.maxSize===0?"Native":`${e.maxSize}p`,String(e.maxFps)];if(e.codec==="h265")o.push("H.265");return o.join(" · ")}function bs(e){let t=zt.find((s)=>s.value===e);if(t)return t.label;let o=e/1e6;return`${Number.isInteger(o)?o:o.toFixed(1)} Mbps`}function Rs(e){return jt.find((t)=>t.value===e)?.label??e.toUpperCase()}function ys(e){return Jt.find((t)=>t.value===e)?.label??`q${e}`}function Or(e,t){let s=`${e.maxSize===0?"Native":`${e.maxSize}p`} · ${e.maxFps} fps · ${bs(e.bitRate)} · ${Rs(e.codec)} · Panel JPEG ${ys(e.jpegQ)}`;return t?`Applying stream settings — ${s}`:`Stream settings — ${s}`}function br(e,t){let o=hr(e);if(o)return{config:{...vt,...o},migratedFromLegacy:!1};if(t==="full"||t==="balanced"||t==="fast")return{config:Qe(t),migratedFromLegacy:!0};return{config:null,migratedFromLegacy:!1}}function Rr(e){let t=e.debounceMs??180,o=null,s=null,a=!1,c=!1,d=!1,u=!1,f=null;function g(){if(f!==null)clearTimeout(f),f=null}async function j(){if(u||a||!s)return;let F=s,G=e.getServerConfig();if(st(G,F)){o=null,s=null,c=!1,e.onChange();return}a=!0,c=gr(G,F),e.onChange();let h=!1;try{h=await e.sendConfig(F)}catch{h=!1}if(u)return;a=!1,c=!1;let P=s;if(P&&!st(P,F)){if(o=P,e.onChange(),f===null)j();return}if(g(),o=null,s=null,!h)e.persistConfig(e.getServerConfig());e.onChange()}function oe(F,G){if(u)return;let h=o??e.getServerConfig();if(st(h,F)&&!s)return;if(d=!0,o=F,s=F,e.persistConfig(F),e.onChange(),g(),G){if(!a)j();return}f=setTimeout(()=>{f=null,j()},t)}return{getEffectiveConfig:()=>o??e.getServerConfig(),isApplying:()=>a,isRestarting:()=>a&&c,hasUserEdited:()=>d,applyPreset:(F)=>{oe(Qe(F),!0)},applyPatch:(F)=>{let G=o??e.getServerConfig();oe({...G,...F},!1)},dispose:()=>{u=!0,g()}}}function yr(e=document){if(e.getElementById("oc-android-stream-style"))return;let t=e.createElement("style");t.id="oc-android-stream-style",t.textContent=`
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
`,e.head.append(t)}var xr="http://www.w3.org/2000/svg",vr="M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",xs="M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",vs="M3 5h5V3.5h3V5h10v2H11v1.5H8V7H3V5zm0 6h11V9.5h3V11h4v2h-4v1.5h-3V13H3v-2zm0 6h3v-1.5h3V17h12v2H9v1.5H6V19H3v-2z",Cs="M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z",Is={back:"M10.8284 12.0007L15.7782 16.9504L14.364 18.3646L8 12.0007L14.364 5.63672L15.7782 7.05093L10.8284 12.0007Z",home:"M13 19H19V9.97815L12 4.53371L5 9.97815V19H11V13H13V19ZM21 20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V9.48907C3 9.18048 3.14247 8.88917 3.38606 8.69972L11.3861 2.47749C11.7472 2.19663 12.2528 2.19663 12.6139 2.47749L20.6139 8.69972C20.8575 8.88917 21 9.18048 21 9.48907V20Z",recents:"M4 3H20C20.5523 3 21 3.44772 21 4V20C21 20.5523 20.5523 21 20 21H4C3.44772 21 3 20.5523 3 20V4C3 3.44772 3.44772 3 4 3ZM5 5V19H19V5H5Z",rotate:"M20 10.5858L21.8284 8.75736L23.2426 10.1716L19 14.4142L14.7574 10.1716L16.1716 8.75736L18 10.5858V8C18 6.34315 16.6569 5 15 5H11V3H15C17.7614 3 20 5.23858 20 8V10.5858ZM13 9C13.5523 9 14 9.44772 14 10V20C14 20.5523 13.5523 21 13 21H3C2.44772 21 2 20.5523 2 20V10C2 9.44772 2.44772 9 3 9H13ZM12 11H4V19H12V11Z",moon:"M10 7C10 10.866 13.134 14 17 14C18.9584 14 20.729 13.1957 21.9995 11.8995C22 11.933 22 11.9665 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C12.0335 2 12.067 2 12.1005 2.00049C10.8043 3.27098 10 5.04157 10 7ZM4 12C4 16.4183 7.58172 20 12 20C15.0583 20 17.7158 18.2839 19.062 15.7621C18.3945 15.9187 17.7035 16 17 16C12.0294 16 8 11.9706 8 7C8 6.29648 8.08133 5.60547 8.2379 4.938C5.71611 6.28423 4 8.9417 4 12Z",sun:"M12 18C8.68629 18 6 15.3137 6 12C6 8.68629 8.68629 6 12 6C15.3137 6 18 8.68629 18 12C18 15.3137 15.3137 18 12 18ZM12 16C14.2091 16 16 14.2091 16 12C16 9.79086 14.2091 8 12 8C9.79086 8 8 9.79086 8 12C8 14.2091 9.79086 16 12 16ZM11 1H13V4H11V1ZM11 20H13V23H11V20ZM3.51472 4.92893L4.92893 3.51472L7.05025 5.63604L5.63604 7.05025L3.51472 4.92893ZM16.9497 18.364L18.364 16.9497L20.4853 19.0711L19.0711 20.4853L16.9497 18.364ZM19.0711 3.51472L20.4853 4.92893L18.364 7.05025L16.9497 5.63604L19.0711 3.51472ZM5.63604 16.9497L7.05025 18.364L4.92893 20.4853L3.51472 19.0711L5.63604 16.9497ZM23 11V13H20V11H23ZM4 11V13H1V11H4Z",power:"M6.26489 3.80698L7.41191 5.44558C5.34875 6.89247 4 9.28873 4 12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12C20 9.28873 18.6512 6.89247 16.5881 5.44558L17.7351 3.80698C20.3141 5.61559 22 8.61091 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 8.61091 3.68594 5.61559 6.26489 3.80698ZM11 12V2H13V12H11Z",frame:"M7 4V20H17V4H7ZM6 2H18C18.5523 2 19 2.44772 19 3V21C19 21.5523 18.5523 22 18 22H6C5.44772 22 5 21.5523 5 21V3C5 2.44772 5.44772 2 6 2ZM12 17C12.5523 17 13 17.4477 13 18C13 18.5523 12.5523 19 12 19C11.4477 19 11 18.5523 11 18C11 17.4477 11.4477 17 12 17Z"};function at(e,t){let o=t,s=null,a=null,c=document.createElement("button");c.type="button",c.className="oc-sdk oc-sdk-btn oc-icon-btn";let d=document.createElement("span");c.append(d),e.append(c);let u=()=>{if(c.dataset.variant=o.variant??"outline",c.dataset.size=o.size??"xs",c.disabled=Boolean(o.disabled)||Boolean(o.loading),c.dataset.loading=o.loading?"true":"false",c.setAttribute("aria-busy",o.loading?"true":"false"),o.pressed===void 0)c.removeAttribute("aria-pressed");else c.setAttribute("aria-pressed",o.pressed?"true":"false");if(o.title){if(c.title!==o.title)c.title=o.title}else if(c.hasAttribute("title"))c.removeAttribute("title");if(o.icon!==s){let g=St(Is[o.icon],13,"oc-icon-btn-svg");if(a)a.replaceWith(g);else c.prepend(g);a=g,s=o.icon}if(d.textContent!==o.label)d.textContent=o.label},f=()=>{if(o.disabled||o.loading)return;o.onClick()};return c.addEventListener("click",f),u(),{update:(g)=>{o={...o,...g},u()},dispose:()=>{c.removeEventListener("click",f),c.remove()}}}function Cr(e){return{maxSize:e.maxSize,maxFps:e.maxFps,bitRate:e.bitRate,codec:e.codec,jpegQ:e.jpegQ}}var Ir=0;function St(e,t,o){let s=document.createElementNS(xr,"svg");if(s.setAttribute("viewBox","0 0 24 24"),s.setAttribute("width",String(t)),s.setAttribute("height",String(t)),s.style.width=`calc(${t}rem / 14)`,s.style.height=`calc(${t}rem / 14)`,s.setAttribute("aria-hidden","true"),s.setAttribute("fill","currentColor"),o)s.setAttribute("class",o);let a=document.createElementNS(xr,"path");return a.setAttribute("d",e),s.append(a),s}function Qt(e){return e.avdName||e.model||e.label}function kr(e){if(e.transport==="tcp")return e.apiLevel?`${e.state} · API ${e.apiLevel} · TCP`:`${e.state} · TCP`;return e.apiLevel?`${e.state} · API ${e.apiLevel}`:e.state}function Mr(e,t,o={}){yr(document);let s=document.createElement("div");s.className="oc-bar-wrap";let a=document.createElement("div");a.className="oc-bar-row";let c=document.createElement("div");c.className="oc-slot-device";let d=document.createElement("div");d.className="oc-slot-btn";let u=document.createElement("div");u.className="oc-slot-group";let f=document.createElement("div"),g=document.createElement("div"),j=document.createElement("div");u.append(f,g,j);let oe=document.createElement("div");oe.className="oc-slot-group";let F=document.createElement("div"),G=document.createElement("div"),h=document.createElement("div"),P=document.createElement("div"),I=document.createElement("div");I.className="oc-slot-stream";let H=document.createElement("div");if(oe.append(F,G,h),o.showFrameToggle)oe.append(P);oe.append(I,H);let J=document.createElement("div");J.className="oc-slot-badge",a.append(c,d,u,oe,J);let te=document.createElement("div");te.className="oc-sdk oc-device-drawer",te.style.display="none";let B=document.createElement("div");B.className="oc-device-list",B.setAttribute("role","listbox"),B.setAttribute("aria-label","Android devices");let de=`oc-stream-drawer-${++Ir}`,V=document.createElement("section");V.id=de,V.className="oc-sdk oc-stream-drawer",V.setAttribute("aria-label","Stream settings"),V.style.display="none";let fe=document.createElement("div"),ue=document.createElement("div"),Q=document.createElement("div");Q.className="oc-extras-row",Q.style.display="none";let be=document.createElement("div");be.className="oc-extra-pair";let se=document.createElement("div");se.className="oc-extra-field";let _=document.createElement("div");_.className="oc-extra-btn",be.append(se,_);let m=document.createElement("div");m.className="oc-extra-pair";let ye=document.createElement("div");ye.className="oc-extra-field";let Le=document.createElement("div");if(Le.className="oc-extra-btn",m.append(ye,Le),Q.append(be,m),o.inlineDevicePicker){let i=document.createElement("div");i.className="oc-tcp-row",fe.className="oc-tcp-field",ue.className="oc-tcp-btn",i.append(fe,ue),te.append(B,i),s.append(a,te,V,Q)}else{let i=document.createElement("div");i.className="oc-extra-pair",fe.className="oc-extra-field",ue.className="oc-extra-btn",i.append(fe,ue),Q.append(i),s.append(a,V,Q)}e.append(s);let Y=null,me=!1,K=!1,ie=!1,k="",Be="",N="",Ve=!1,ae=!1,ne=!1,Z=!1,Ce=null,Ue="",Pe=Promise.resolve();async function Xe(i){if(o.onPickDevice)return;let E=await t.host.storage.get("selectedDevice").catch(()=>{return});if(typeof E!=="string")return;let b=Ge(i);if(E===i||b&&Ge(E)===b)await t.host.storage.delete("selectedDevice").catch(()=>{return})}function Je(i){let E=Pe.then(async()=>{await i().catch(()=>{return})});return Pe=E.then(()=>{return},()=>{return}),E}function He(i){let E=Pe.then(async()=>{let b=await t.host.storage.get("savedTcpTargets").catch(()=>{return}),x=ft(b),q=i(x);if(JSON.stringify(q)!==JSON.stringify(x))await t.host.storage.set("savedTcpTargets",q).catch(()=>{return});return q});return Pe=E.then(()=>{return},()=>{return}),E}t.host.onServiceEvent((i)=>{if(i.topic==="tcp-disconnected"&&i.data&&typeof i.data==="object"){let E=i.data,b=typeof E.normalized==="string"?E.normalized:typeof E.serial==="string"?E.serial:"";if(b)He((x)=>tn(x,b)),Xe(b);t.refresh()}});let Ie=(i={})=>{let E=Y?.active?.id;return E?{id:E,...i}:i},ge=(i)=>{if(Z=!0,Ce=null,o.onPickDevice)o.onPickDevice(i);else t.host.storage.set("selectedDevice",i).catch(()=>{return}),t.post("/select",{id:i})},Ye=null,Se=null,ke=null,X=null;function l(i){if(me===i)return;if(me=i,Q.style.display=me?"flex":"none",Gr.update({variant:me?"secondary":"ghost"}),me){if(K)y(!1);if(ie)n(!1)}o.onExtrasToggle?.(me)}let A=(i)=>{if(!K)return;let E=i.target;if(E instanceof Node&&(c.contains(E)||te.contains(E)))return;y(!1)};function y(i){if(!o.inlineDevicePicker||K===i)return;if(K=i,te.style.display=K?"flex":"none",Se?.setAttribute("aria-expanded",K?"true":"false"),K){if(me)l(!1);if(ie)n(!1);document.addEventListener("pointerdown",A,!0)}else document.removeEventListener("pointerdown",A,!0);o.onDrawerToggle?.(K)}let M=(i)=>{if(!ie)return;let E=i.target;if(E instanceof Node&&(I.contains(E)||V.contains(E)))return;n(!1)},U=(i)=>{if(i.key!=="Escape"||!ie)return;i.preventDefault();let E=document.activeElement,b=E instanceof Node&&V.contains(E);if(n(!1),b)X?.focus()};function n(i){if(ie===i)return;if(ie=i,V.style.display=ie?"flex":"none",X?.setAttribute("aria-expanded",ie?"true":"false"),ie){if(K)y(!1);if(me)l(!1);document.addEventListener("pointerdown",M,!0),document.addEventListener("keydown",U,!0)}else document.removeEventListener("pointerdown",M,!0),document.removeEventListener("keydown",U,!0);o.onStreamDrawerToggle?.(ie)}if(o.inlineDevicePicker){let i=document.createElement("div");i.className="oc-sdk oc-sdk-select",Se=document.createElement("button"),Se.type="button",Se.className="oc-sdk-trigger",Se.setAttribute("aria-haspopup","listbox"),Se.setAttribute("aria-expanded","false"),Se.setAttribute("aria-label","Select Android device"),ke=document.createElement("span"),ke.className="oc-sdk-trigger-value",ke.dataset.empty="true",ke.textContent="No devices",Se.append(ke,St(vr,14,"oc-sdk-trigger-chevron")),i.append(Se),c.append(i),Se.addEventListener("click",()=>{y(!K)}),Se.addEventListener("keydown",(E)=>{if(E.key==="Escape"&&K)E.preventDefault(),y(!1);else if(E.key==="ArrowDown"&&!K)E.preventDefault(),y(!0),(B.querySelector('.oc-sdk-option[aria-selected="true"]')??B.querySelector(".oc-sdk-option"))?.focus()}),B.addEventListener("keydown",(E)=>{let b=[...B.querySelectorAll(".oc-sdk-option")];if(b.length===0)return;let x=b.indexOf(document.activeElement);if(E.key==="ArrowDown")E.preventDefault(),b[(x+1)%b.length]?.focus();else if(E.key==="ArrowUp")E.preventDefault(),b[x<=0?b.length-1:x-1]?.focus();else if(E.key==="Home")E.preventDefault(),b[0]?.focus();else if(E.key==="End")E.preventDefault(),b[b.length-1]?.focus()}),te.addEventListener("keydown",(E)=>{if(E.key==="Escape"&&K)E.preventDefault(),y(!1),Se?.focus()})}else Ye=Oo(c,{value:null,options:[],placeholder:"No devices",onChange:ge});let r=Fe(d,{label:"Boot",variant:"outline",size:"xs",onClick:()=>{let i=Y?.active;if(!i)return;if(i.state==="off"&&i.avdName){if(!o.onPickDevice)t.host.storage.set("selectedDevice",i.id).catch(()=>{return});t.act("/boot",{id:i.id,avdName:i.avdName})}else if(on(i)&&i.serial){if(ae)return;let E=i.serial;if(ae=!0,Y)ro(Y);(async()=>{try{if((await t.post("/shutdown",{id:i.id})).ok&&i.transport==="tcp")await He((x)=>tn(x,E)),await Xe(E)}finally{if(ae=!1,Y)ro(Y)}})()}}}),S=at(f,{label:"Back",icon:"back",variant:"outline",size:"xs",title:"Android Back",onClick:()=>void t.act("/button",Ie({name:"back"}))}),T=at(g,{label:"Home",icon:"home",variant:"outline",size:"xs",title:"Android Home",onClick:()=>void t.act("/button",Ie({name:"home"}))}),D=at(j,{label:"Recents",icon:"recents",variant:"outline",size:"xs",title:"Android Recents",onClick:()=>void t.act("/button",Ie({name:"recents"}))}),w=at(F,{label:"Rotate",icon:"rotate",variant:"outline",size:"xs",title:"Rotate screen",onClick:()=>void t.act("/rotate",Ie())}),W=at(G,{label:"Dark",icon:"moon",variant:"outline",size:"xs",title:"Switch to Dark mode",onClick:()=>void t.act("/appearance",Ie())}),Me=at(h,{label:"Power",icon:"power",variant:"outline",size:"xs",title:"Power / Lock screen",onClick:()=>void t.act("/button",Ie({name:"power"}))}),xe=o.showFrameToggle?at(P,{label:"Frame",icon:"frame",variant:"outline",size:"xs",title:"Toggle device frame",onClick:()=>{let i=!(Y?.framed??!0);t.host.storage.set("framed",i).catch(()=>{return}),t.act("/frame",{on:i})}}):null,Te=Rr({getServerConfig:()=>Y?.streamConfig??vt,sendConfig:async(i)=>(await t.post("/stream-config",i)).ok,persistConfig:(i)=>{Je(()=>t.host.storage.set("streamConfig",Cr(i)))},onChange:()=>no()});X=document.createElement("button"),X.type="button",X.className="oc-sdk oc-stream-trigger",X.setAttribute("aria-expanded","false"),X.setAttribute("aria-controls",de),X.dataset.applying="false";let ht=document.createElement("span");ht.className="oc-stream-spinner",ht.setAttribute("aria-hidden","true");let Ct=document.createElement("span");Ct.className="oc-stream-trigger-label",Ct.textContent=nn(vt),X.append(St(vs,13,"oc-stream-trigger-icon"),ht,Ct,St(vr,12,"oc-stream-trigger-chevron")),I.append(X);let Yt=document.createElement("div");Yt.className="oc-stream-header";let Zt=document.createElement("div");Zt.className="oc-stream-presets";let qt=document.createElement("span");qt.className="oc-stream-presets-label",qt.textContent="Presets";let At=document.createElement("div");At.className="oc-stream-preset-group",At.setAttribute("role","group"),At.setAttribute("aria-label","Stream presets");let un=Ar.map((i)=>{let E=document.createElement("button");return E.type="button",E.className="oc-stream-chip",E.textContent=i.label,E.title=i.summary,E.setAttribute("aria-pressed","false"),E.addEventListener("click",()=>{Te.applyPreset(i.id)}),At.append(E),{id:i.id,btn:E}}),Ot=document.createElement("span");Ot.className="oc-stream-custom-tag",Ot.textContent="Custom",Ot.style.display="none",Zt.append(qt,At,Ot);let eo=document.createElement("div");eo.className="oc-stream-header-meta";let it=document.createElement("span");it.className="oc-stream-status",it.setAttribute("aria-live","polite"),it.dataset.applying="false";let to=document.createElement("span");to.className="oc-stream-spinner",to.setAttribute("aria-hidden","true");let bt=document.createElement("span");it.append(to,bt);let Ze=document.createElement("button");Ze.type="button",Ze.className="oc-stream-close",Ze.setAttribute("aria-label","Close stream settings"),Ze.title="Close (Esc)",Ze.append(St(Cs,14)),Ze.addEventListener("click",()=>{n(!1),X?.focus()}),eo.append(it,Ze),Yt.append(Zt,eo);let oo=document.createElement("div");oo.className="oc-stream-grid";function Rt(i){let E=document.createElement("div");if(E.className="oc-stream-group",i.fullSpan)E.dataset.span="full";let b=document.createElement("div");b.className="oc-stream-group-head";let x=`oc-stream-lbl-${++Ir}`,q=document.createElement("span");q.id=x,q.className="oc-stream-label",q.textContent=i.label,b.append(q);let z=null;if(i.hint!==void 0)z=document.createElement("span"),z.className="oc-stream-hint",z.textContent=i.hint,b.append(z);let Oe=document.createElement("div");Oe.className="oc-stream-chips",Oe.setAttribute("role","radiogroup"),Oe.setAttribute("aria-labelledby",x);let pe=i.options.map((le,ve)=>{let re=document.createElement("button");re.type="button",re.className="oc-stream-chip",re.setAttribute("role","radio"),re.setAttribute("aria-checked","false"),re.tabIndex=ve===0?0:-1,re.textContent=le.label;let ee=i.optionTitle?.(le);if(ee)re.title=ee;return re.addEventListener("click",()=>{i.onSelect(le.value)}),Oe.append(re),{value:le.value,btn:re}});return Oe.addEventListener("keydown",(le)=>{if(pe.length===0)return;let ve=pe.findIndex((ee)=>ee.btn===document.activeElement);if(ve===-1)return;let re=-1;if(le.key==="ArrowRight"||le.key==="ArrowDown")re=(ve+1)%pe.length;else if(le.key==="ArrowLeft"||le.key==="ArrowUp")re=ve<=0?pe.length-1:ve-1;else if(le.key==="Home")re=0;else if(le.key==="End")re=pe.length-1;if(re!==-1)le.preventDefault(),pe[re]?.btn.focus()}),E.append(b,Oe),{element:E,hintEl:z,update:(le)=>{let ve=!1;for(let re of pe){let ee=re.value===le;if(ee)ve=!0;re.btn.setAttribute("aria-checked",ee?"true":"false"),re.btn.tabIndex=ee?0:-1}if(!ve&&pe[0])pe[0].btn.tabIndex=0}}}let pn=Rt({label:"Resolution",options:mr,onSelect:(i)=>Te.applyPatch({maxSize:i})}),En=Rt({label:"Bitrate",options:zt,onSelect:(i)=>Te.applyPatch({bitRate:i})}),_n=Rt({label:"Frame rate",options:Sr,onSelect:(i)=>Te.applyPatch({maxFps:i})}),qe=Rt({label:"Codec",options:jt,hint:"WebCodecs on Page · H.265 uses server decode",optionTitle:(i)=>i.value==="h265"?"Compact · server decode on Page":"Hardware WebCodecs decode on Page",onSelect:(i)=>Te.applyPatch({codec:i})}),fn=Rt({label:"Panel JPEG",options:Jt,hint:"Instant · no stream restart",fullSpan:!0,onSelect:(i)=>Te.applyPatch({jpegQ:i})});oo.append(pn.element,En.element,_n.element,qe.element,fn.element),V.append(Yt,oo),X.addEventListener("click",()=>{n(!ie)}),X.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&ie)i.preventDefault(),n(!1);else if(i.key==="ArrowDown"&&!ie)i.preventDefault(),n(!0),un[0]?.btn.focus()}),V.addEventListener("keydown",(i)=>{if(i.key==="Escape"&&ie)i.preventDefault(),n(!1),X?.focus()});function no(){let i=Te.getEffectiveConfig(),E=Te.isApplying(),b=Te.isRestarting();if(Ct.textContent=nn(i),X){X.dataset.applying=E?"true":"false";let q=Or(i,E);X.title=q,X.setAttribute("aria-label",q)}let x=Tr(i);for(let q of un)q.btn.setAttribute("aria-pressed",x===q.id?"true":"false");if(Ot.style.display=x==="custom"?"":"none",pn.update(i.maxSize),En.update(i.bitRate),_n.update(i.maxFps),qe.update(i.codec),fn.update(i.jpegQ),qe.hintEl)if(i.codec==="h265")qe.hintEl.textContent="Compact · server decode on Page",qe.hintEl.dataset.tone="info";else qe.hintEl.textContent="WebCodecs on Page · H.265 uses server decode",delete qe.hintEl.dataset.tone;if(it.dataset.applying=E?"true":"false",E)bt.textContent=b?"Restarting stream…":"Updating JPEG…";else if(Y?.stream.running&&Y.stream.width>0&&Y.stream.height>0)bt.textContent=`${Y.stream.width}×${Y.stream.height} · ${Y.stream.fps} fps`;else if(Y?.active?.state==="booted")bt.textContent="Stream idle";else bt.textContent="Applies on next stream"}no();let Gr=Fe(H,{label:o.inlineDevicePicker?"APK / URL":"APK / URL / TCP",variant:"ghost",size:"xs",onClick:()=>l(!me)}),ct=Ro(J,{label:"idle",tone:"neutral"}),Hr=yt(se,{value:"",placeholder:"~/path/to/app-debug.apk",onChange:(i)=>{k=i}}),Vr=Fe(_,{label:"Install APK",variant:"outline",size:"sm",onClick:()=>{if(!k.trim())return;t.act("/install-apk",Ie({apkPath:k.trim()}))}}),Xr=yt(ye,{value:"",placeholder:"https://... or myapp://deeplink",onChange:(i)=>{Be=i}}),$r=Fe(Le,{label:"Open URL",variant:"outline",size:"sm",onClick:()=>{if(!Be.trim())return;t.act("/open-url",Ie({url:Be.trim()}))}}),lt=yt(fe,{value:"",mono:!0,placeholder:"TCP host:port (10.0.0.5:5555)",onChange:(i)=>{N=i,lt.update({value:N,error:void 0})}}),mn=async()=>{if(Ve)return;let i=N.trim();if(!i){lt.update({value:N,error:"Enter host:port (e.g. 192.168.1.50:5555)"});return}Ve=!0,lt.update({value:N,error:void 0,disabled:!0}),Sn.update({loading:!0});try{let E=await t.post("/connect",{address:i,select:!o.onPickDevice});if(!E.ok){lt.update({value:N,error:E.error,disabled:!1});return}let b=E.state.connectedAddress??Ge(i);await He((q)=>Er(q,b)),N="",lt.update({value:"",error:void 0,disabled:!1});let x=E.state.connectedId??E.state.connectedAddress;if(o.onPickDevice&&x)o.onPickDevice(x);else if(!o.onPickDevice&&x)Z=!0,Ce=null,t.host.storage.set("selectedDevice",x).catch(()=>{return});if(o.inlineDevicePicker)y(!1)}finally{Ve=!1,lt.update({value:N,disabled:!1}),Sn.update({loading:!1})}},Sn=Fe(ue,{label:"Connect",variant:"outline",size:"sm",onClick:()=>void mn()});fe.addEventListener("keydown",(i)=>{if(i.key==="Enter"&&!i.isComposing)i.preventDefault(),mn()});let Fr=(i,E)=>{if(!ke||!Se)return;let b=i.devices.find((z)=>z.id===E||z.serial===E)??null,x=b?Qt(b):"No devices";if(ke.textContent!==x)ke.textContent=x;ke.dataset.empty=b?"false":"true",Se.title=b?`${b.label} (${b.state})`:"No devices";let q=`${E??""}|${i.devices.map((z)=>`${z.id}:${z.state}:${z.apiLevel??""}:${z.transport}:${Qt(z)}`).join(",")}`;if(q===Ue)return;Ue=q;while(B.firstChild)B.removeChild(B.firstChild);if(i.devices.length===0){let z=document.createElement("div");z.className="oc-sdk-popup-empty",z.textContent="No devices detected. Connect a TCP target below.",B.append(z);return}for(let z of i.devices){let Oe=z.id===E||z.serial!==null&&z.serial===E,pe=document.createElement("button");pe.type="button",pe.className="oc-sdk-option",pe.setAttribute("role","option"),pe.setAttribute("aria-selected",Oe?"true":"false"),pe.dataset.mark="check",pe.title=z.label;let le=document.createElement("span");le.className="oc-dev-dot",le.dataset.state=z.state;let ve=document.createElement("span");ve.className="oc-sdk-option-label",ve.textContent=Qt(z);let re=document.createElement("span");re.className="oc-sdk-option-hint",re.textContent=kr(z);let ee=document.createElement("span");ee.className="oc-sdk-option-check",ee.append(St(xs,14)),pe.append(le,ve,re,ee),pe.addEventListener("click",()=>{if(y(!1),!Oe)ge(z.id)}),B.append(pe)}},Br=async(i)=>{if(ne)return;ne=!0;try{let[E,b,x,q,z]=await Promise.all([t.host.storage.get("streamConfig"),t.host.storage.get("quality"),o.showFrameToggle?t.host.storage.get("framed"):Promise.resolve(void 0),!o.onPickDevice?t.host.storage.get("selectedDevice"):Promise.resolve(void 0),t.host.storage.get("savedTcpTargets")]),Oe=br(E,b);if(Oe.config&&!Te.hasUserEdited()){if(Oe.migratedFromLegacy){let $e=Oe.config;await Je(async()=>{await t.host.storage.set("streamConfig",Cr($e)),await t.host.storage.delete("quality")})}let ee=t.getState()?.streamConfig??i.streamConfig;if(!Te.hasUserEdited()&&!st(Oe.config,ee))await t.post("/stream-config",Oe.config,{silent:!0})}if(o.showFrameToggle&&typeof x==="boolean"&&x!==i.framed)await t.post("/frame",{on:x},{silent:!0});let pe=!1;if(!o.onPickDevice&&typeof q==="string"&&q.length>0&&!Z){let ee=mt(i.devices,q);if(ee){if(pe=!0,ee.id!==(i.active?.id??i.selectedId))await t.post("/select",{id:ee.id},{silent:!0})}else Ce=q}let le=new Set((i.disconnectedTcpTargets??[]).map((ee)=>Ge(ee)).filter(Boolean)),ve=ft(z);if(le.size>0&&ve.some((ee)=>le.has(ee)))ve=await He((ee)=>ee.filter(($e)=>!le.has(Ge($e))));let re=_r(ve,i.devices,le);if(re.length>0)await Promise.allSettled(re.map(async(ee)=>{let $e=await t.post("/connect",{address:ee,select:!1},{silent:!0});if($e.ok&&Ce&&!Z&&!pe){let Kr=t.getState()?.devices??$e.state.devices,so=mt(Kr,Ce);if(so){Ce=null;let Wr=t.getState()?.active?.id??$e.state.active?.id;if(so.id!==Wr)await t.post("/select",{id:so.id},{silent:!0})}}}));if(Ce&&!Z){let ee=t.getState()??i,$e=mt(ee.devices,Ce);if($e&&$e.id!==(ee.active?.id??ee.selectedId))await t.post("/select",{id:$e.id},{silent:!0})}Ce=null}catch{}};function ro(i){let E=i.active,b=E?.state==="booting",x=E?.state==="off"&&Boolean(E.avdName),q=on(E);r.update({label:q?E?.kind==="emulator"?"Off":"Unplug":b?"Booting…":"Boot",variant:x?"default":"outline",disabled:ae||!x&&!q,loading:ae||b&&!q})}return{isExtrasOpen:()=>me,isStreamDrawerOpen:()=>ie,update:(i)=>{Y=i,Br(i);let E=i.active?.id??i.selectedId;if(o.inlineDevicePicker)Fr(i,E);else Ye?.update({value:E,placeholder:i.devices.length>0?"Select device":"No devices",options:i.devices.map((Oe)=>({id:Oe.id,label:Qt(Oe),hint:kr(Oe)}))});let b=i.active,x=b?.state==="booted",q=b?.state==="booting";ro(i),S.update({disabled:!x}),T.update({disabled:!x}),D.update({disabled:!x}),w.update({disabled:!x});let z=i.appearance==="dark";if(W.update({disabled:!x,label:z?"Light":"Dark",icon:z?"sun":"moon",title:z?"Switch to Light mode":"Switch to Dark mode"}),Me.update({disabled:!x}),xe?.update({variant:i.framed?"secondary":"outline",pressed:i.framed}),no(),Vr.update({disabled:!x}),$r.update({disabled:!x}),i.agentActive)ct.update({label:"Agent",tone:"info"});else if(!i.toolsAvailable.adb)ct.update({label:"No adb",tone:"error"});else if(x&&i.stream.running)ct.update({label:`${i.stream.fps} fps`,tone:"success"});else if(q)ct.update({label:"Booting",tone:"info"});else if(b)ct.update({label:b.state,tone:"neutral"});else ct.update({label:"None",tone:"neutral"})}}}var Lr=document.createElement("style");Lr.textContent=Mt;document.head.append(Lr);var an=4,Pr="pageTiles",ks=document.querySelector("#root"),ln=document.createElement("div");ln.className="oc-page-bar";var dn=document.createElement("div");dn.className="oc-tiles";ks.append(ln,dn);var Nr=Uint8Array.fromBase64;function Ur(e){if(typeof Nr==="function")return Nr(e);let t=window.atob(e),o=new Uint8Array(t.length);for(let s=0;s<t.length;s+=1)o[s]=t.charCodeAt(s);return o}function Ms(e){let{ctrl:t}=e,o=e.initialDeviceId,s=null,a=!1,c=0,d=0,u=0,f=0,g=0,j="",oe="",F=null,G=!1,h=null,P=null,I=[],H=!1,J=!1,te=0,B=!1,de=()=>window.isSecureContext&&typeof window.VideoDecoder==="function"&&typeof window.EncodedVideoChunk==="function",V=de(),fe=!1,ue=null,Q=null,be="",se=!0,_=null,m=document.createElement("div");m.className="oc-tile",m.tabIndex=0;let ye=document.createElement("div");ye.className="oc-tile-title";let Le=document.createElement("div");Le.className="oc-tile-corner";let Y=document.createElement("button");Y.className="oc-mini-btn",Y.type="button",Y.textContent="+",Y.title="Add simulator tile",Y.addEventListener("click",(l)=>{l.stopPropagation(),e.onAdd()});let me=document.createElement("button");me.className="oc-mini-btn",me.type="button",me.textContent="×",me.title="Close tile",me.addEventListener("click",(l)=>{l.stopPropagation(),e.onClose(X)}),Le.append(Y,me);let K=document.createElement("div");K.className="oc-device-stage";let ie=document.createElement("div");ie.className="oc-bezel is-framed";let k=document.createElement("canvas");k.className="oc-screen-canvas";let Be=document.createElement("div");Be.className="oc-hw-side";let N=(l,A,y)=>{let M=document.createElement("button");return M.type="button",M.className=`oc-hw-key ${l}`,M.title=y,M.addEventListener("click",(U)=>{U.stopPropagation(),t.act("/button",{id:o,name:A})}),M};Be.append(N("vol","volume_up","Volume Up"),N("vol","volume_down","Volume Down"),N("power","power","Power / Lock")),ie.append(k,Be);let Ve=document.createElement("div");Ve.className="oc-tile-empty",K.append(ie,Ve),m.append(ye,Le,K);let ae=null;function ne(){if(f<=0||g<=0)return;let l=K.getBoundingClientRect(),A=ie.classList.contains("is-framed")?38:16,y=ie.classList.contains("is-framed")?54:24,M=Math.max(80,l.width-A),U=Math.max(80,l.height-y),n=Math.min(M/f,U/g),r=`${Math.max(1,Math.floor(f*n))}px`,S=`${Math.max(1,Math.floor(g*n))}px`;if(r!==j)j=r,k.style.width=r;if(S!==oe)oe=S,k.style.height=S}let Z=new ResizeObserver(()=>ne());Z.observe(K);function Ce(){if(H=!1,a||J||I.length===0||f<=0||g<=0){if(a||f<=0||g<=0)I=[];return}J=!0;let l=++te,A=o,y=I.slice(0,256);I=I.slice(256),t.host.serviceRequest({method:"POST",path:"/page/input",body:JSON.stringify({serial:A,width:f,height:g,events:y})}).catch(()=>{return}).finally(()=>{if(l!==te)return;if(J=!1,!a&&I.length>0&&!H)Ce()})}function Ue(l){let A=I[I.length-1];if(l.type==="pointer"&&l.action==="move"&&A?.type==="pointer"&&A.action==="move")I[I.length-1]=l;else I.push(l);if(!H&&!J)H=!0,window.requestAnimationFrame(Ce)}function Pe(l,A){let y=k.getBoundingClientRect(),M=y.width>0?(l-y.left)/y.width:0,U=y.height>0?(A-y.top)/y.height:0;return{x:Math.max(0,Math.min(f-1,Math.round(M*f))),y:Math.max(0,Math.min(g-1,Math.round(U*g)))}}function Xe(l){return{alt:l.altKey,ctrl:l.ctrlKey,meta:l.metaKey,shift:l.shiftKey}}m.addEventListener("pointerdown",()=>e.onFocus(X)),k.addEventListener("pointerdown",(l)=>{if(m.focus(),l.button!==0||f<=0)return;B=!0,k.setPointerCapture(l.pointerId);let A=Pe(l.clientX,l.clientY);Ue({type:"pointer",action:"down",x:A.x,y:A.y,button:l.button,buttons:l.buttons,modifiers:Xe(l)})}),k.addEventListener("pointermove",(l)=>{if(!B||f<=0)return;let A=Pe(l.clientX,l.clientY);Ue({type:"pointer",action:"move",x:A.x,y:A.y,button:-1,buttons:l.buttons,modifiers:Xe(l)})});let Je=(l)=>{if(!B)return;B=!1;let A=Pe(l.clientX,l.clientY);Ue({type:"pointer",action:"up",x:A.x,y:A.y,button:l.button,buttons:l.buttons,modifiers:Xe(l)})};k.addEventListener("pointerup",Je),k.addEventListener("pointercancel",Je),k.addEventListener("wheel",(l)=>{if(l.preventDefault(),f<=0)return;let A=Pe(l.clientX,l.clientY);Ue({type:"wheel",x:A.x,y:A.y,deltaX:l.deltaX,deltaY:l.deltaY,modifiers:Xe(l)})},{passive:!1}),m.addEventListener("keydown",(l)=>{if(l.target!==m)return;if(l.key.length===1&&!l.ctrlKey&&!l.metaKey&&!l.altKey){Ue({type:"text",text:l.key}),l.preventDefault();return}Ue({type:"key",action:"down",key:l.key,code:l.code,keyCode:l.keyCode,modifiers:Xe(l)})}),m.addEventListener("keyup",(l)=>{if(l.target!==m)return;if(l.key.length===1&&!l.ctrlKey&&!l.metaKey&&!l.altKey)return;Ue({type:"key",action:"up",key:l.key,code:l.code,keyCode:l.keyCode,modifiers:Xe(l)})}),m.addEventListener("paste",(l)=>{let A=l.clipboardData?.getData("text/plain");if(A)l.preventDefault(),Ue({type:"text",text:A})});function He(l){if(!_)return;let A=_;_=null,window.clearTimeout(A.timer),A.resolve(l)}function Ie(l=500){return He(!1),new Promise((A)=>{let y=window.setTimeout(()=>{if(_?.timer===y)_=null,A(!1)},l);_={resolve:A,timer:y}})}function ge(){if(He(!1),Q){try{if(Q.state!=="closed")Q.close()}catch{}Q=null}be="",se=!0}async function Ye(l,A){if(Q&&Q.state==="configured"&&be===l)return!0;if(ge(),!de())return!1;try{let y={codec:l,optimizeForLatency:!0},M=await window.VideoDecoder.isConfigSupported(y);if(a||A!==c||!M.supported)return!1;let U=new window.VideoDecoder({output:(n)=>{try{if(a||A!==c)return;let r=n.displayWidth||n.codedWidth,S=n.displayHeight||n.codedHeight;if(r<=0||S<=0)return;let T=f!==r||g!==S;if(k.width!==r||k.height!==S)k.width=r,k.height=S;if(f=r,g=S,k.getContext("2d")?.drawImage(n,0,0,r,S),T)ne();He(!0)}finally{n.close()}},error:()=>{if(He(!1),A===c)fe=!0,V=!1,ge()}});if(U.configure(y),a||A!==c){try{if(U.state!=="closed")U.close()}catch{}return!1}return Q=U,be=l,se=!0,!0}catch{return ge(),!1}}async function Se(l){while(!a&&l===c){if(document.visibilityState==="hidden"){u=0,se=!0,await new Promise((M)=>setTimeout(M,400));continue}let A=s?.devices.find((M)=>M.id===o||M.serial===o);if(!A||A.state!=="booted"){await new Promise((M)=>setTimeout(M,600));continue}let y=A.serial??o;try{if(V){let w=se?2000:8000,W=await t.host.serviceRequest({method:"GET",path:`/page/video?serial=${encodeURIComponent(y)}&after=${u}&wait=${w}`});if(a||l!==c)break;if(!V){ge(),d=0;continue}if(W.status===204)continue;if(W.status!==200){await new Promise((Te)=>setTimeout(Te,400));continue}let Me=JSON.parse(W.body);if(Me.mode==="jpeg-fallback"){ue=Me.reason??"codec",V=!1,ge(),d=0;continue}if(Me.reset||be!==Me.codec){let Te=await Ye(Me.codec,l);if(a||l!==c)break;if(!Te){fe=!0,V=!1,ge(),d=0;continue}se=!0}let xe=se?Ie(500):null;for(let Te of Me.packets){if(!Q||Q.state!=="configured"||!V)break;if(se&&!Te.keyframe)continue;se=!1;try{let ht=Ur(Te.data);Q.decode(new window.EncodedVideoChunk({type:Te.keyframe?"key":"delta",timestamp:Te.timestampUs,data:ht})),u=Te.seq}catch{fe=!0,V=!1,ge(),d=0;break}}if(xe){if(await xe,a||l!==c)break;if(!V||!Q||Q.state==="closed"){fe=!0,V=!1,ge(),d=0;continue}}continue}let M=await t.host.serviceRequest({method:"GET",path:`/page/frame?serial=${encodeURIComponent(y)}&after=${d}&wait=8000`});if(a||l!==c)break;if(M.status===204)continue;if(M.status!==200){await new Promise((w)=>setTimeout(w,400));continue}let U=JSON.parse(M.body);if(U.skipped){d=U.seq;continue}let n=Ur(U.data);if(a||l!==c)break;let r=new Blob([n],{type:U.mime}),S=await window.createImageBitmap(r);if(a||l!==c){S.close();break}d=U.seq;let T=f!==U.width||g!==U.height;if(k.width!==U.width||k.height!==U.height)k.width=U.width,k.height=U.height;if(f=U.width,g=U.height,k.getContext("2d")?.drawImage(S,0,0,U.width,U.height),S.close(),T)ne()}catch{await new Promise((M)=>setTimeout(M,450))}}}Se(c);function ke(l){let A=l?.state==="booted";if(ie.style.display=A?"flex":"none",Ve.style.display=A?"none":"block",ye.textContent=l?l.avdName??l.model??l.label:o,Y.style.display=e.canAdd()?"":"none",me.style.display=e.canClose()?"":"none",!A){let y=l?`${l.avdName??l.label} is ${l.state}`:"No device selected",M=l?.state==="booting"?"Waiting for Android to finish booting…":l?.avdName?"Click Boot to start this emulator.":"Pick another device from the toolbar.",U=l?.state==="off"&&l.avdName?{label:"Boot",onClick:()=>{t.act("/boot",{id:l.id,avdName:l.avdName,select:!1})}}:void 0;if(!ae)ae=yo(Ve,{title:y,body:M,action:U});else ae.update({title:y,body:M,action:U})}}let X={element:m,getDeviceId:()=>o,setDeviceId:(l)=>{if(l===o)return;if(c+=1,o=l,d=0,u=0,f=0,g=0,j="",oe="",B=!1,I=[],H=!1,J=!1,te+=1,ge(),fe=!1,ue=null,V=de(),s)ke(s.devices.find((A)=>A.id===o||A.serial===o)??null);Se(c)},setFocused:(l)=>{m.classList.toggle("is-focused",l)},updateState:(l)=>{s=l;let A=F!==l.framed;F=l.framed,ie.classList.toggle("is-framed",l.framed);let y=l.devices.find((W)=>W.id===o||W.serial===o)??null,M=y?.state==="booted",U=M&&!G,n=l.streamConfig.codec,r=l.stream.mode,S=h==="h265"&&n==="h264",T=P==="screencap"&&r==="scrcpy",D=y?.id===l.active?.id&&r==="screencap",w=!fe&&n==="h264"&&!D&&(S||T||ue==="codec"||ue==="screencap"&&r==="scrcpy");if(h=n,P=r,!M&&G)d=0,u=0,ge(),fe=!1,ue=null,V=de();else if(M&&!V&&de()&&w)c+=1,d=0,u=0,ge(),ue=null,V=!0,Se(c);if(G=M,ke(y),A||U)ne()},dispose:()=>{a=!0,c+=1,B=!1,I=[],H=!1,te+=1,ge(),Z.disconnect(),ae?.dispose(),m.remove()}};return X}var Ne=[],gt=null,rn=null,wr=!1;function cn(e){e.host.storage.set(Pr,Ne.map((t)=>t.getDeviceId()))}function sn(e,t){if(gt===e)return;gt=e;for(let o of Ne)o.setFocused(o===e);t.refresh(!1)}function Dr(e,t,o){if(Ne.length>=an)return;let s=Ms({initialDeviceId:e,ctrl:t,onFocus:(a)=>sn(a,t),onAdd:()=>{let a=t.getState(),c=new Set(Ne.map((u)=>u.getDeviceId())),d=a?.devices.find((u)=>!c.has(u.id))?.id??a?.devices[0]?.id??e;Dr(d,t,a),cn(t)},onClose:(a)=>{if(Ne.length<=1)return;let c=Ne.indexOf(a);if(c===-1)return;if(Ne.splice(c,1),a.dispose(),gt===a&&Ne[0])sn(Ne[0],t);let d=t.getState();if(d)for(let u of Ne)u.updateState(d);cn(t)},canAdd:()=>Ne.length<an,canClose:()=>Ne.length>1});if(Ne.push(s),dn.append(s.element),!gt)sn(s,t);if(o)for(let a of Ne)a.updateState(o)}var Tt=fr({targetId:()=>gt?.getDeviceId()??null,onReady:(e)=>{if(e.surface==="popover")return;if(!rn)rn=Mr(ln,Tt,{showFrameToggle:!0,onPickDevice:(t)=>{gt?.setDeviceId(t),cn(Tt),Tt.refresh(!1)}})},onState:(e)=>{if(Tt.getReady()?.surface==="popover")return;if(!wr)wr=!0,Tt.host.storage.get(Pr).then((t)=>{let o=Array.isArray(t)?t.filter((a)=>typeof a==="string"&&a.length>0).slice(0,an):[],s=o.length>0?o:[e.active?.id??e.devices[0]?.id??"default"];for(let a of s)Dr(a,Tt,e)});rn?.update(e);for(let t of Ne)t.updateState(e)}});})();
