const STYLE_ID = 'oc-android-stream-style';

export const STREAM_UI_CSS = `
.oc-slot-stream {
  flex: 0 0 auto;
}
.oc-sdk.oc-sdk-btn.oc-icon-btn,
.oc-sdk.oc-sdk-btn.oc-icon-btn[data-size="xs"] {
  gap: calc(5rem / 14);
}
.oc-icon-btn-svg {
  flex: 0 0 auto;
  opacity: 0.82;
  transition: opacity 150ms ease-out;
}
.oc-icon-btn:hover:not(:disabled) .oc-icon-btn-svg,
.oc-icon-btn:focus-visible .oc-icon-btn-svg,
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
`;

export function ensureStreamUiStyles(doc: Document = document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = STREAM_UI_CSS;
  doc.head.append(style);
}
