import { connectHost, type HostReadyContext } from '@openchamber/sdk';
import { applyHostReady } from '@openchamber/sdk/ui';
import { findDeviceMatch } from '../shared/devices.ts';
import type { SimulatorState } from '../shared/types.ts';

export type GuestHostClient = ReturnType<typeof connectHost>;

export type FrameActionState = SimulatorState & {
  readonly detail?: string;
  readonly connectedAddress?: string;
  readonly connectedId?: string;
};

export type FramePostResult =
  | { readonly ok: true; readonly state: FrameActionState }
  | { readonly ok: false; readonly error: string };

export interface FrameController {
  readonly host: GuestHostClient;
  readonly getState: () => SimulatorState | null;
  readonly getReady: () => HostReadyContext | null;
  readonly act: (path: string, body?: unknown) => Promise<SimulatorState | null>;
  readonly post: (
    path: string,
    body?: unknown,
    options?: { readonly silent?: boolean },
  ) => Promise<FramePostResult>;
  readonly refresh: () => Promise<void>;
}

export function startFrame(options: {
  onState: (state: SimulatorState, ctrl: FrameController) => void;
  onReady?: (ctx: HostReadyContext, ctrl: FrameController) => void;
  targetId?: () => string | null;
}): FrameController {
  const host = connectHost();
  let currentState: SimulatorState | null = null;
  let readyCtx: HostReadyContext | null = null;
  let busy = false;
  let pollTimer: number | null = null;
  let stopped = false;

  function alignStateToTarget(state: FrameActionState): FrameActionState {
    const target = options.targetId?.();
    if (!target) return state;
    const matched = findDeviceMatch(state.devices, target);
    const nextSelectedId = matched?.id ?? null;
    if (state.active?.id === matched?.id && state.selectedId === nextSelectedId) {
      return state;
    }
    return {
      ...state,
      selectedId: nextSelectedId,
      active: matched,
    };
  }

  async function postInternal(
    path: string,
    body?: unknown,
    postOptions?: { readonly silent?: boolean },
  ): Promise<FramePostResult> {
    try {
      const res = await host.serviceRequest({
        method: 'POST',
        path,
        body: JSON.stringify(body ?? {}),
      });
      if (res.status >= 400) {
        let msg = `Action failed (${res.status})`;
        try {
          const parsed = JSON.parse(res.body) as { error?: string; message?: string };
          if (parsed.error) msg = parsed.error;
          else if (parsed.message) msg = parsed.message;
        } catch {
          // ignore
        }
        if (!postOptions?.silent) {
          await host.toast({ kind: 'error', message: msg });
        }
        return { ok: false, error: msg };
      }
      const rawNext = JSON.parse(res.body) as FrameActionState;
      const next = alignStateToTarget(rawNext);
      currentState = next;
      options.onState(next, ctrl);
      if (rawNext.detail && !postOptions?.silent) {
        await host.toast({ kind: 'success', message: rawNext.detail });
      }
      return { ok: true, state: rawNext };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!postOptions?.silent) {
        await host.toast({ kind: 'error', message: msg });
      }
      return { ok: false, error: msg };
    }
  }

  const ctrl: FrameController = {
    host,
    getState: () => currentState,
    getReady: () => readyCtx,
    post: postInternal,
    act: async (path: string, body?: unknown) => {
      if (busy) return currentState;
      busy = true;
      try {
        const result = await postInternal(path, body);
        return result.ok ? result.state : currentState;
      } finally {
        busy = false;
      }
    },
    refresh: async () => {
      await pollOnce(true);
    },
  };

  async function pollOnce(forceRefresh = false): Promise<void> {
    if (stopped) return;
    try {
      const target = options.targetId?.();
      const params = new URLSearchParams();
      if (forceRefresh) params.set('refresh', '1');
      if (target) params.set('id', target);
      const q = params.toString();
      const res = await host.serviceRequest({
        method: 'GET',
        path: q ? `/state?${q}` : '/state',
      });
      if (res.status === 200) {
        const raw = JSON.parse(res.body) as FrameActionState;
        currentState = alignStateToTarget(raw);
        options.onState(currentState, ctrl);
      }
    } catch {
      // ignore transient service wakeups
    }
  }

  function schedulePoll(): void {
    if (pollTimer !== null) window.clearTimeout(pollTimer);
    if (stopped || document.visibilityState === 'hidden') return;
    const isBusy =
      currentState?.devices.some((d) => d.state === 'booting') ||
      currentState?.stream.running === false;
    pollTimer = window.setTimeout(async () => {
      await pollOnce(true);
      schedulePoll();
    }, isBusy ? 1500 : 3000);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void pollOnce(true).then(() => schedulePoll());
    } else if (pollTimer !== null) {
      window.clearTimeout(pollTimer);
      pollTimer = null;
    }
  });

  window.addEventListener('pagehide', () => {
    stopped = true;
    if (pollTimer !== null) window.clearTimeout(pollTimer);
  });

  host.onReady((ctx) => {
    readyCtx = ctx;
    applyHostReady(ctx, document.documentElement);
    options.onReady?.(ctx, ctrl);
    if (!currentState) {
      void pollOnce(true).then(() => schedulePoll());
    }
  });

  return ctrl;
}
