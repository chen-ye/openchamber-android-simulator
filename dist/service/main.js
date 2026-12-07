// node_modules/@openchamber/sdk/dist/scrollbar-style.js
var GUEST_SCROLLING_ATTRIBUTE = "data-oc-scrolling";
var GUEST_SCROLLBAR_CSS = `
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
:hover, [${GUEST_SCROLLING_ATTRIBUTE}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${GUEST_SCROLLING_ATTRIBUTE}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;
function installGuestScrollbarActivity(doc) {
  const root = doc.documentElement;
  if (root.hasAttribute("data-oc-scrollbar-activity"))
    return;
  root.setAttribute("data-oc-scrollbar-activity", "");
  const timers = new WeakMap;
  doc.addEventListener("scroll", (event) => {
    const target = event.target === doc ? root : event.target;
    if (!(target instanceof Element))
      return;
    if (!target.hasAttribute("data-oc-scrolling"))
      target.setAttribute("data-oc-scrolling", "");
    const pending = timers.get(target);
    if (pending !== undefined)
      clearTimeout(pending);
    timers.set(target, setTimeout(() => {
      timers.delete(target);
      target.removeAttribute("data-oc-scrolling");
    }, 1000));
  }, { capture: true, passive: true });
}
var GUEST_SCROLLBAR_SCRIPT = `(${installGuestScrollbarActivity.toString()})(document);`;
// node_modules/@openchamber/sdk/dist/status-controls.js
var GUEST_STATUS_CONTROL_LABEL_MAX = 60;
var GUEST_STATUS_CONTROL_VALUE_MAX = 80;
// node_modules/@openchamber/sdk/dist/status-view.js
var GUEST_STATUS_VIEW_TEXT_MAX = 200;
var GUEST_STATUS_VIEW_NOTE_MAX = 300;
// node_modules/@openchamber/sdk/dist/manifest.js
var GUEST_PROVIDER_LOGO_BYTES_MAX = 1024 * 1024;
var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);
// node_modules/@openchamber/sdk/dist/session-events.js
var GUEST_SESSION_EVENT_TYPES = [
  "turn-finished",
  "turn-failed",
  "permission-asked",
  "question-asked",
  "turn-started",
  "session-created",
  "session-archived",
  "session-deleted"
];
var SESSION_EVENTS_IDLE_MS = 10 * 60000;
var EVENT_TYPES = new Set(GUEST_SESSION_EVENT_TYPES);
// node_modules/@openchamber/sdk/dist/service-host.js
var SERVICE_HOST_PATH = "/service/call";
var OPENCHAMBER_HOST_CALLBACK_URL_ENV = "OPENCHAMBER_HOST_CALLBACK_URL";
var SERVICE_HOST_TIMEOUT_MS = 30000;
var SERVICE_SCHEDULE_IDLE_MS = 10 * 60000;
var MENTIONS_IDLE_MS = 10 * 60000;
class ServiceHostError extends Error {
  code;
  status;
  constructor(message, code, status) {
    super(message);
    this.name = "ServiceHostError";
    this.code = code;
    this.status = status;
  }
}
var createServiceHost = ({ env }) => {
  const call = async (method, input) => {
    const base = env[OPENCHAMBER_HOST_CALLBACK_URL_ENV];
    const token = env.OPENCHAMBER_SERVICE_TOKEN;
    if (!base || !token)
      throw new ServiceHostError("This service was not started by OpenChamber.", "HOST_UNAVAILABLE", 0);
    let response;
    try {
      response = await fetch(`${base.replace(/\/+$/, "")}${SERVICE_HOST_PATH}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ method, input }),
        signal: AbortSignal.timeout(SERVICE_HOST_TIMEOUT_MS)
      });
    } catch {
      throw new ServiceHostError("OpenChamber did not answer.", "HOST_UNAVAILABLE", 0);
    }
    const body = await response.json().catch(() => null);
    if (response.ok && body?.result !== undefined)
      return body.result;
    throw new ServiceHostError(body?.error?.message ?? `OpenChamber answered HTTP ${response.status}.`, body?.error?.code ?? "HOST_UNAVAILABLE", response.status);
  };
  return {
    sessions: {
      start: (input) => call("sessions.start", input),
      send: (sessionId, prompt) => call("sessions.send", { sessionId, prompt }),
      retry: (sessionId) => call("sessions.retry", { sessionId }),
      status: (sessionId) => call("sessions.status", { sessionId }),
      lastReply: (sessionId) => call("sessions.lastReply", { sessionId }),
      stop: (sessionId) => call("sessions.stop", { sessionId }),
      answerPermission: (sessionId, requestId, answer) => call("sessions.answerPermission", { sessionId, requestId, ...answer }),
      answerForm: (sessionId, formId, values, message) => call("sessions.answerForm", { sessionId, formId, values, ...message === undefined ? {} : { message } })
    },
    setInstructions: (directory, text) => call("instructions.set", { directory, text }),
    emit: (topic, data) => call("panels.emit", { topic, data }),
    readSettings: () => call("settings.read", {}).then(({ settings }) => settings),
    needsConfiguration: (message) => call("status.set", { needsConfiguration: message }),
    setMark: (target, mark) => call("marks.set", { target, mark }),
    providerAccounts: {
      list: () => call("providerAccounts.list", {}).then(({ providers }) => providers),
      activate: (input) => call("providerAccounts.activate", input)
    }
  };
};
// node_modules/@openchamber/sdk/dist/file-editor.js
var patternExpressions = new Map;
// node_modules/@openchamber/sdk/dist/contract.js
var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
var GUEST_REQUEST_RESPONSE_MAX = 8000000;
var GUEST_GENERATE_LATE_KEEP_MS = 60 * 60000;
var HOST_REQUEST_ERROR_CODES = [
  "HOST_UNAVAILABLE",
  "HOST_TIMEOUT",
  "HOST_REJECTED",
  "DISCONNECTED",
  "DISABLED",
  "BAD_PATH",
  "NO_INTEGRATION",
  "NO_SERVICE",
  "SERVICE_FAILED",
  "REQUEST_FAILED",
  "RESPONSE_TOO_LARGE",
  "NO_SESSION",
  "SESSION_BUSY",
  "NOT_GRANTED",
  "NO_DIRECTORY",
  "NOT_FOUND",
  "FILE_TOO_LARGE",
  "DENIED",
  "NO_MODEL",
  "MODEL_FAILED",
  "UNSUPPORTED"
];
var SERVICE_STATUS_VALUES = ["stopped", "starting", "ready", "failed"];
var hostRequestErrorCodeSet = new Set(HOST_REQUEST_ERROR_CODES);
var serviceStatusSet = new Set(SERVICE_STATUS_VALUES);
var fileStatKindSet = new Set(GUEST_FILE_STAT_KINDS);
var HOST_PUSH_TYPES = new Set([
  "workspace",
  "shells",
  "ready",
  "directory",
  "session",
  "connection",
  "settings",
  "session-lifecycle",
  "item",
  "resolve",
  "action",
  "service-event",
  "status-control-event",
  "popover-closed",
  "file-open",
  "file-snapshot",
  "file-saved",
  "generate-late",
  "microphone-audio",
  "microphone-ended"
]);
// node_modules/@openchamber/sdk/dist/service-providers.js
var BROWSER_CONTROL_ACTIONS = [
  "browser.open",
  "browser.snapshot",
  "browser.click",
  "browser.type",
  "browser.select",
  "browser.scroll",
  "browser.back",
  "browser.forward",
  "browser.inspect",
  "browser.capture",
  "browser.resize",
  "browser.close"
];
var BROWSER_PROVIDER_IDLE_MS = 10 * 60000;
var CONTROL_ACTIONS = new Set(BROWSER_CONTROL_ACTIONS);
var SOURCE_CONTROL_PROVIDER_IDLE_MS = 10 * 60000;
var NOTIFICATIONS_PROVIDER_IDLE_MS = 10 * 60000;
var TRACKER_PROVIDER_IDLE_MS = 10 * 60000;
var QUOTA_PROVIDER_IDLE_MS = 10 * 60000;
// node_modules/@openchamber/sdk/dist/service-surface.js
var SURFACE_FRAME_PATH = "/surface/frame";
var SURFACE_INPUT_PATH = "/surface/input";
var SURFACE_CONTROL_PATH = "/surface/control";
var SURFACE_RESIZE_PATH = "/surface/resize";
var SURFACE_CLIPBOARD_PATH = "/surface/clipboard";
var SURFACE_SEQ_HEADER = "x-surface-seq";
var SURFACE_WIDTH_HEADER = "x-surface-width";
var SURFACE_HEIGHT_HEADER = "x-surface-height";
var SURFACE_TITLE_HEADER = "x-surface-title";
var SURFACE_AGENT_ACTIVE_HEADER = "x-surface-agent-active";
var SURFACE_FRAME_SEQ_HEADER = "x-surface-frame-seq";
var SURFACE_FRAME_WAIT_MS = 25000;
var SURFACE_FRAME_MAX_BYTES = 8000000;
var SURFACE_INPUT_BATCH_MAX = 256;
var SURFACE_TEXT_MAX = 64000;
var SURFACE_TITLE_MAX = 200;
var SURFACE_DIMENSION_MAX = 16384;
var SURFACE_AGENT_HOLD_MS = 30000;
var SURFACE_CONTROLLERS = ["none", "agent", "user"];
var isFiniteNumber = (value) => Number(value) === value && Number.isFinite(value);
var isBool = (value) => value === true || value === false;
var isText = (value) => String(value) === value;
var readModifiers = (value) => {
  if (Object(value) !== value || value === null)
    return null;
  const wire = value;
  if (!isBool(wire.alt) || !isBool(wire.ctrl) || !isBool(wire.meta) || !isBool(wire.shift))
    return null;
  return { alt: wire.alt, ctrl: wire.ctrl, meta: wire.meta, shift: wire.shift };
};
var readEvent = (value) => {
  if (value.type === "text") {
    if (!isText(value.text) || value.text.length > SURFACE_TEXT_MAX)
      return null;
    return { type: "text", text: value.text };
  }
  const modifiers = readModifiers(value.modifiers);
  if (!modifiers)
    return null;
  if (value.type === "pointer") {
    if (value.action !== "down" && value.action !== "up" && value.action !== "move")
      return null;
    if (!isFiniteNumber(value.x) || !isFiniteNumber(value.y) || !isFiniteNumber(value.button) || !isFiniteNumber(value.buttons))
      return null;
    return { type: "pointer", action: value.action, x: value.x, y: value.y, button: value.button, buttons: value.buttons, modifiers };
  }
  if (value.type === "wheel") {
    if (!isFiniteNumber(value.x) || !isFiniteNumber(value.y) || !isFiniteNumber(value.deltaX) || !isFiniteNumber(value.deltaY))
      return null;
    return { type: "wheel", x: value.x, y: value.y, deltaX: value.deltaX, deltaY: value.deltaY, modifiers };
  }
  if (value.type === "key") {
    if (value.action !== "down" && value.action !== "up")
      return null;
    if (!isText(value.key) || !isText(value.code) || value.key.length > 64 || value.code.length > 64)
      return null;
    if (value.keyCode === undefined)
      return { type: "key", action: value.action, key: value.key, code: value.code, modifiers };
    if (!isFiniteNumber(value.keyCode) || !Number.isInteger(value.keyCode) || value.keyCode < 0 || value.keyCode > 255)
      return null;
    return { type: "key", action: value.action, key: value.key, code: value.code, keyCode: value.keyCode, modifiers };
  }
  return null;
};
var readSurfaceInputBatch = (body) => {
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  if (Object(parsed) !== parsed || parsed === null || !Array.isArray(parsed.events))
    return null;
  if (parsed.events.length > SURFACE_INPUT_BATCH_MAX)
    return null;
  const events = [];
  for (const item of parsed.events) {
    if (Object(item) !== item || item === null)
      return null;
    const event = readEvent(item);
    if (!event)
      return null;
    events.push(event);
  }
  return { events };
};
var CONTROLLERS = new Set(SURFACE_CONTROLLERS);
var readSurfaceControlNotice = (body) => {
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  if (Object(parsed) !== parsed || parsed === null)
    return null;
  const { controller, viewer } = parsed;
  if (!isText(controller) || !CONTROLLERS.has(controller))
    return null;
  const notice = { controller };
  if (controller === "user" && isText(viewer) && viewer.length > 0)
    notice.viewer = viewer;
  return notice;
};
var readSurfaceResizeRequest = (body) => {
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    return null;
  }
  if (Object(parsed) !== parsed || parsed === null)
    return null;
  const { width, height } = parsed;
  if (!isFiniteNumber(width) || !isFiniteNumber(height))
    return null;
  if (width < 1 || height < 1 || width > SURFACE_DIMENSION_MAX || height > SURFACE_DIMENSION_MAX)
    return null;
  return { width: Math.round(width), height: Math.round(height) };
};
// src/service/server.ts
import { spawn as spawn4 } from "node:child_process";
import http from "node:http";

// src/core/adb.ts
import { accessSync, constants, existsSync as existsSync2, openSync, readFileSync } from "node:fs";
import os2 from "node:os";
import path2 from "node:path";

// src/shared/devices.ts
function normalizeTcpAddress(raw) {
  const trimmed = raw.trim();
  if (!trimmed)
    return "";
  if (trimmed.startsWith("[")) {
    return trimmed.includes("]:") ? trimmed : `${trimmed}:5555`;
  }
  const colonCount = (trimmed.match(/:/g) ?? []).length;
  if (colonCount === 0)
    return `${trimmed}:5555`;
  return trimmed;
}
function findDeviceMatch(devices, idOrSerial) {
  const wanted = idOrSerial.trim();
  if (!wanted)
    return null;
  const direct = devices.find((d) => d.id === wanted || d.serial === wanted);
  if (direct)
    return direct;
  if (wanted.startsWith("avd:")) {
    const avd = wanted.slice(4);
    const byAvd = devices.find((d) => d.avdName === avd);
    if (byAvd)
      return byAvd;
  }
  const norm = normalizeTcpAddress(wanted);
  if (norm && norm !== wanted) {
    const byNorm = devices.find((d) => d.id === norm || d.serial === norm);
    if (byNorm)
      return byNorm;
  }
  return null;
}
function canStopOrDisconnectDevice(dev) {
  if (!dev?.serial)
    return false;
  if (dev.transport === "tcp") {
    return dev.state === "booted" || dev.state === "booting" || dev.state === "offline" || dev.state === "unauthorized";
  }
  return dev.kind === "emulator" && (dev.state === "booted" || dev.state === "offline");
}

// src/core/exec.ts
import { execFile, spawn } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
function existingFile(candidate) {
  if (!candidate)
    return null;
  try {
    return existsSync(candidate) ? candidate : null;
  } catch {
    return null;
  }
}
function findInPath(name, extraDirs = []) {
  const pathEnv = process.env.PATH ?? "";
  const dirs = [
    ...pathEnv.split(path.delimiter).filter(Boolean),
    ...extraDirs,
    "/home/linuxbrew/.linuxbrew/bin",
    "/opt/homebrew/bin",
    "/usr/local/bin",
    "/usr/bin",
    "/bin"
  ];
  const seen = new Set;
  for (const dir of dirs) {
    if (seen.has(dir))
      continue;
    seen.add(dir);
    const full = path.join(dir, name);
    if (existingFile(full))
      return full;
  }
  return null;
}
function resolveSdkRoot() {
  const home = os.homedir();
  const candidates = [
    process.env.ANDROID_HOME,
    process.env.ANDROID_SDK_ROOT,
    path.join(home, "Android", "Sdk"),
    path.join(home, "Library", "Android", "sdk"),
    "/opt/android-sdk",
    "/usr/lib/android-sdk"
  ];
  for (const dir of candidates) {
    if (dir && existsSync(dir))
      return dir;
  }
  return null;
}
function resolveScrcpyServer() {
  const envPath = existingFile(process.env.SCRCPY_SERVER_PATH);
  if (envPath)
    return envPath;
  const fixed = [
    "/home/linuxbrew/.linuxbrew/share/scrcpy/scrcpy-server",
    "/opt/homebrew/share/scrcpy/scrcpy-server",
    "/usr/local/share/scrcpy/scrcpy-server",
    "/usr/share/scrcpy/scrcpy-server",
    "/usr/local/lib/scrcpy/scrcpy-server"
  ];
  for (const candidate of fixed) {
    if (existingFile(candidate))
      return candidate;
  }
  const scrcpyBin = findInPath("scrcpy");
  if (scrcpyBin) {
    const prefix = path.resolve(path.dirname(scrcpyBin), "..");
    const direct = path.join(prefix, "share", "scrcpy", "scrcpy-server");
    if (existingFile(direct))
      return direct;
  }
  for (const cellar of ["/home/linuxbrew/.linuxbrew/Cellar/scrcpy", "/opt/homebrew/Cellar/scrcpy"]) {
    try {
      if (!existsSync(cellar))
        continue;
      for (const ver of readdirSync(cellar)) {
        const candidate = path.join(cellar, ver, "share", "scrcpy", "scrcpy-server");
        if (existingFile(candidate))
          return candidate;
      }
    } catch {}
  }
  return null;
}
var cachedBinaries = null;
function resolveBinaries() {
  const key = [
    process.env.PATH ?? "",
    process.env.ANDROID_HOME ?? "",
    process.env.ANDROID_SDK_ROOT ?? "",
    process.env.SCRCPY_SERVER_PATH ?? ""
  ].join("|");
  const now = Date.now();
  if (cachedBinaries && cachedBinaries.key === key && now < cachedBinaries.expiresAt) {
    return cachedBinaries.value;
  }
  const sdkRoot = resolveSdkRoot();
  const adb = existingFile(sdkRoot ? path.join(sdkRoot, "platform-tools", "adb") : null) ?? findInPath("adb");
  const emulator = existingFile(sdkRoot ? path.join(sdkRoot, "emulator", "emulator") : null) ?? findInPath("emulator");
  const ffmpeg = findInPath("ffmpeg");
  const scrcpyServer = resolveScrcpyServer();
  const value = { adb, emulator, ffmpeg, scrcpyServer, sdkRoot };
  const allFound = Boolean(adb && emulator && ffmpeg && scrcpyServer);
  cachedBinaries = {
    key,
    expiresAt: now + (allFound ? 30000 : 3000),
    value
  };
  return value;
}
function androidToolEnv(sdkRoot) {
  const env = { ...process.env };
  if (sdkRoot) {
    env.ANDROID_HOME = env.ANDROID_HOME || sdkRoot;
    env.ANDROID_SDK_ROOT = env.ANDROID_SDK_ROOT || sdkRoot;
  }
  return env;
}
function execText(bin, args, options = {}) {
  return new Promise((resolve) => {
    execFile(bin, [...args], {
      timeout: options.timeoutMs ?? 15000,
      env: options.env ?? process.env,
      maxBuffer: options.maxBuffer ?? 8 * 1024 * 1024,
      encoding: "utf8"
    }, (err, stdout, stderr) => {
      const code = err && typeof err.code === "number" ? Number(err.code) : err ? 1 : 0;
      resolve({
        stdout: typeof stdout === "string" ? stdout : String(stdout ?? ""),
        stderr: typeof stderr === "string" ? stderr : String(stderr ?? ""),
        code
      });
    });
  });
}
function execBuffer(bin, args, options = {}) {
  return new Promise((resolve) => {
    execFile(bin, [...args], {
      timeout: options.timeoutMs ?? 15000,
      env: options.env ?? process.env,
      maxBuffer: options.maxBuffer ?? 32 * 1024 * 1024,
      encoding: "buffer"
    }, (err, stdout, stderr) => {
      const outBuf = Buffer.isBuffer(stdout) ? stdout : Buffer.from(stdout ?? "");
      const errStr = Buffer.isBuffer(stderr) ? stderr.toString("utf8") : String(stderr ?? "");
      const code = err ? 1 : 0;
      resolve({ stdout: outBuf, stderr: errStr, code });
    });
  });
}
function spawnDetachedLog(bin, args, logFd, env) {
  const child = spawn(bin, [...args], {
    detached: true,
    stdio: ["ignore", logFd, logFd],
    env
  });
  child.unref();
  return child.pid ?? null;
}

// src/core/adb.ts
function expandHomePath(p) {
  if (p === "~")
    return os2.homedir();
  if (p.startsWith("~/"))
    return path2.join(os2.homedir(), p.slice(2));
  return p;
}
function shellEscape(arg) {
  return `'${arg.replace(/'/g, `'\\''`)}'`;
}
function parseIniKeyValues(text) {
  const map = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || line.startsWith(";"))
      continue;
    const eq = line.indexOf("=");
    if (eq <= 0)
      continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    map[key] = val;
  }
  return map;
}
function readAvdMetadata(avdName) {
  const avdRoot = process.env.ANDROID_AVD_HOME || path2.join(os2.homedir(), ".android", "avd");
  const iniPath = path2.join(avdRoot, `${avdName}.ini`);
  let avdDir = path2.join(avdRoot, `${avdName}.avd`);
  if (existsSync2(iniPath)) {
    try {
      const ini = parseIniKeyValues(readFileSync(iniPath, "utf8"));
      if (ini.path && existsSync2(ini.path))
        avdDir = ini.path;
    } catch {}
  }
  const configPath = path2.join(avdDir, "config.ini");
  if (!existsSync2(configPath)) {
    return { model: null, apiLevel: null, screenWidth: null, screenHeight: null };
  }
  try {
    const cfg = parseIniKeyValues(readFileSync(configPath, "utf8"));
    const width = Number.parseInt(cfg["hw.lcd.width"] ?? "", 10);
    const height = Number.parseInt(cfg["hw.lcd.height"] ?? "", 10);
    const sysdir = cfg["image.sysdir.1"] ?? "";
    const apiMatch = /android-(\d+)/i.exec(sysdir);
    const model = cfg["hw.device.name"] || null;
    return {
      model,
      apiLevel: apiMatch?.[1] ?? null,
      screenWidth: Number.isFinite(width) && width > 0 ? width : null,
      screenHeight: Number.isFinite(height) && height > 0 ? height : null
    };
  } catch {
    return { model: null, apiLevel: null, screenWidth: null, screenHeight: null };
  }
}
var AVD_CACHE_TTL_MS = 15000;
var avdCache = null;
var deviceInfoCache = new Map;
async function listAvds(bins = resolveBinaries()) {
  if (!bins.emulator)
    return [];
  const cacheKey = `${bins.emulator}|${process.env.ANDROID_AVD_HOME ?? ""}`;
  const now = Date.now();
  if (avdCache && avdCache.key === cacheKey && now < avdCache.expiresAt) {
    return avdCache.value;
  }
  const res = await execText(bins.emulator, ["-list-avds"], {
    timeoutMs: 5000,
    env: androidToolEnv(bins.sdkRoot)
  });
  if (res.code !== 0)
    return [];
  const list = res.stdout.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.length > 0 && !line.startsWith("INFO") && !line.startsWith("WARNING")).map((avdName) => ({
    avdName,
    ...readAvdMetadata(avdName)
  }));
  avdCache = { key: cacheKey, expiresAt: now + AVD_CACHE_TTL_MS, value: list };
  return list;
}
function parseAdbDevicesOutput(stdout) {
  const rows = [];
  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("List of devices"))
      continue;
    const parts = line.split(/\s+/);
    const serial = parts[0];
    const rawState = parts[1];
    if (!serial || !rawState)
      continue;
    let model = null;
    for (const part of parts.slice(2)) {
      if (part.startsWith("model:")) {
        model = part.slice("model:".length).replace(/_/g, " ");
      }
    }
    const transport = serial.startsWith("emulator-") ? "local" : serial.includes(":") ? "tcp" : "usb";
    rows.push({ serial, rawState, model, transport });
  }
  return rows;
}
async function queryEmulatorAvdName(serial, bins) {
  if (!bins.adb)
    return null;
  const res = await execText(bins.adb, ["-s", serial, "emu", "avd", "name"], { timeoutMs: 2000 });
  if (res.code !== 0)
    return null;
  const firstLine = res.stdout.split(/\r?\n/).map((l) => l.trim()).find((l) => l.length > 0 && l !== "OK");
  return firstLine || null;
}
async function queryScreenSize(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return null;
  const res = await execText(bins.adb, ["-s", serial, "shell", "wm", "size"], { timeoutMs: 2500 });
  if (res.code !== 0)
    return null;
  const override = /Override size:\s*(\d+)x(\d+)/i.exec(res.stdout);
  const physical = /Physical size:\s*(\d+)x(\d+)/i.exec(res.stdout);
  const match = override ?? physical;
  if (!match)
    return null;
  const width = Number.parseInt(match[1] ?? "", 10);
  const height = Number.parseInt(match[2] ?? "", 10);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0)
    return null;
  return { width, height };
}
async function queryDeviceBooted(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return false;
  const res = await execText(bins.adb, ["-s", serial, "shell", "getprop", "sys.boot_completed"], { timeoutMs: 2500 });
  return res.code === 0 && res.stdout.trim() === "1";
}
async function queryApiLevel(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return null;
  const res = await execText(bins.adb, ["-s", serial, "shell", "getprop", "ro.build.version.sdk"], { timeoutMs: 2500 });
  if (res.code !== 0)
    return null;
  const val = res.stdout.trim();
  return /^\d+$/.test(val) ? val : null;
}
var pendingBoots = new Map;
async function ensureAdbServerRunning(bins = resolveBinaries()) {
  if (!bins.adb)
    return false;
  const res = await execText(bins.adb, ["start-server"], { timeoutMs: 6000 });
  return res.code === 0;
}
async function discoverDevices(bootingAvds = new Set, bins = resolveBinaries()) {
  const activeBootingAvds = new Set([...bootingAvds, ...pendingBoots.keys()]);
  const [avds, adbRes] = await Promise.all([
    listAvds(bins),
    bins.adb ? execText(bins.adb, ["devices", "-l"], { timeoutMs: 4000 }) : Promise.resolve(null)
  ]);
  const avdByName = new Map;
  for (const avd of avds)
    avdByName.set(avd.avdName, avd);
  const runningAvdNames = new Set;
  const devices = [];
  const rawRows = adbRes && adbRes.code === 0 ? parseAdbDevicesOutput(adbRes.stdout) : [];
  const activeReadySerials = new Set(rawRows.filter((r) => r.rawState === "device").map((r) => r.serial));
  for (const cachedSerial of [...deviceInfoCache.keys()]) {
    if (!activeReadySerials.has(cachedSerial)) {
      deviceInfoCache.delete(cachedSerial);
    }
  }
  await Promise.all(rawRows.map(async (row) => {
    const isEmulator = row.serial.startsWith("emulator-");
    let avdName = null;
    let state = "offline";
    let apiLevel = null;
    let screenWidth = null;
    let screenHeight = null;
    if (row.rawState === "unauthorized") {
      state = "unauthorized";
    } else if (row.rawState === "offline") {
      state = "offline";
    } else if (row.rawState === "device") {
      const cached = deviceInfoCache.get(row.serial);
      const [booted, size, sdk, emuAvd] = await Promise.all([
        cached?.bootCompleted ? Promise.resolve(true) : queryDeviceBooted(row.serial, bins),
        cached && cached.screenWidth !== null && cached.screenHeight !== null ? Promise.resolve({ width: cached.screenWidth, height: cached.screenHeight }) : queryScreenSize(row.serial, bins),
        cached && cached.apiLevel !== null ? Promise.resolve(cached.apiLevel) : queryApiLevel(row.serial, bins),
        isEmulator ? cached && cached.avdName !== null ? Promise.resolve(cached.avdName) : queryEmulatorAvdName(row.serial, bins) : Promise.resolve(null)
      ]);
      state = booted ? "booted" : "booting";
      avdName = emuAvd;
      apiLevel = sdk;
      screenWidth = size?.width ?? null;
      screenHeight = size?.height ?? null;
      if (booted) {
        deviceInfoCache.set(row.serial, {
          bootCompleted: true,
          apiLevel,
          avdName,
          screenWidth,
          screenHeight
        });
      }
    }
    if (avdName)
      runningAvdNames.add(avdName);
    const avdMeta = avdName ? avdByName.get(avdName) : undefined;
    const label = avdName ? `${avdName} (${row.serial})` : row.model ? `${row.model} (${row.serial})` : row.serial;
    devices.push({
      id: row.serial,
      serial: row.serial,
      avdName,
      label,
      kind: isEmulator ? "emulator" : "device",
      state,
      model: row.model ?? avdMeta?.model ?? null,
      apiLevel: apiLevel ?? avdMeta?.apiLevel ?? null,
      transport: row.transport,
      screenWidth: screenWidth ?? avdMeta?.screenWidth ?? null,
      screenHeight: screenHeight ?? avdMeta?.screenHeight ?? null
    });
  }));
  for (const avd of avds) {
    if (runningAvdNames.has(avd.avdName))
      continue;
    devices.push({
      id: `avd:${avd.avdName}`,
      serial: null,
      avdName: avd.avdName,
      label: avd.avdName,
      kind: "avd",
      state: activeBootingAvds.has(avd.avdName) ? "booting" : "off",
      model: avd.model,
      apiLevel: avd.apiLevel,
      transport: "avd",
      screenWidth: avd.screenWidth,
      screenHeight: avd.screenHeight
    });
  }
  const rank = (s) => {
    switch (s) {
      case "booted":
        return 0;
      case "booting":
        return 1;
      case "unauthorized":
        return 2;
      case "offline":
        return 3;
      case "off":
        return 4;
    }
  };
  devices.sort((a, b) => rank(a.state) - rank(b.state) || a.label.localeCompare(b.label));
  return devices;
}
async function bootAvdInternal(avdName, options = {}, bins = resolveBinaries()) {
  if (!bins.emulator) {
    throw new Error("Android emulator binary not found (checked ANDROID_HOME/emulator/emulator).");
  }
  if (!bins.adb) {
    throw new Error("adb binary not found (checked ANDROID_HOME/platform-tools/adb).");
  }
  const existing = (await discoverDevices(new Set, bins)).find((d) => d.avdName === avdName && d.serial);
  if (existing && existing.state === "booted")
    return existing;
  if (!existing) {
    const safeName = avdName.replace(/[^A-Za-z0-9_.-]/g, "_");
    const logPath = path2.join(os2.tmpdir(), `openchamber-android-sim-${safeName}.log`);
    const logFd = openSync(logPath, "a");
    const args = ["-avd", avdName, "-no-audio", "-no-boot-anim", "-gpu", "auto"];
    if (options.headless !== false) {
      args.push("-no-window");
    }
    if (options.cold === true) {
      args.push("-no-snapshot-load");
    }
    spawnDetachedLog(bins.emulator, args, logFd, androidToolEnv(bins.sdkRoot));
  }
  const deadline = Date.now() + (options.waitMs ?? 90000);
  while (Date.now() < deadline) {
    const devices = await discoverDevices(new Set([avdName]), bins);
    const match = devices.find((d) => d.avdName === avdName && d.serial && d.state === "booted");
    if (match)
      return match;
    await new Promise((r) => setTimeout(r, 1200));
  }
  throw new Error(`Timed out waiting for AVD "${avdName}" to finish booting.`);
}
function bootAvd(avdName, options = {}, bins = resolveBinaries()) {
  const existing = pendingBoots.get(avdName);
  if (existing)
    return existing;
  const promise = bootAvdInternal(avdName, options, bins).finally(() => {
    if (pendingBoots.get(avdName) === promise) {
      pendingBoots.delete(avdName);
    }
  });
  pendingBoots.set(avdName, promise);
  return promise;
}
async function shutdownDevice(serial, bins = resolveBinaries()) {
  deviceInfoCache.delete(serial);
  if (!bins.adb)
    throw new Error("adb binary not found.");
  if (serial.startsWith("emulator-")) {
    const res = await execText(bins.adb, ["-s", serial, "emu", "kill"], { timeoutMs: 8000 });
    if (res.code !== 0) {
      throw new Error(res.stderr.trim() || `Failed to shut down ${serial}.`);
    }
    return `Shut down ${serial}`;
  }
  if (serial.includes(":")) {
    const res = await execText(bins.adb, ["disconnect", serial], { timeoutMs: 5000 });
    if (res.code !== 0) {
      throw new Error(res.stderr.trim() || `Failed to disconnect ${serial}.`);
    }
    return `Disconnected ${serial}`;
  }
  throw new Error(`Cannot power off physical USB device ${serial} via adb.`);
}
async function getAppearance(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return null;
  const res = await execText(bins.adb, ["-s", serial, "shell", "cmd", "uimode", "night"], {
    timeoutMs: 3000
  });
  if (res.code !== 0)
    return null;
  const low = res.stdout.toLowerCase();
  if (low.includes("yes"))
    return "dark";
  if (low.includes("no"))
    return "light";
  return null;
}
async function setAppearance(serial, mode, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const res = await execText(bins.adb, ["-s", serial, "shell", "cmd", "uimode", "night", mode === "dark" ? "yes" : "no"], { timeoutMs: 4000 });
  if (res.code !== 0) {
    throw new Error(res.stderr.trim() || "Failed to update night mode.");
  }
  return mode;
}
async function getRotation(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return 0;
  const res = await execText(bins.adb, ["-s", serial, "shell", "settings", "get", "system", "user_rotation"], { timeoutMs: 3000 });
  const val = Number.parseInt(res.stdout.trim(), 10);
  switch (val) {
    case 1:
      return 90;
    case 2:
      return 180;
    case 3:
      return 270;
    default:
      return 0;
  }
}
async function setRotation(serial, degrees, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const current = await getRotation(serial, bins);
  const next = degrees !== undefined ? degrees : current === 0 ? 90 : 0;
  const userRot = next === 90 ? "1" : next === 180 ? "2" : next === 270 ? "3" : "0";
  await execText(bins.adb, ["-s", serial, "shell", "settings", "put", "system", "accelerometer_rotation", "0"], { timeoutMs: 3000 });
  const res = await execText(bins.adb, ["-s", serial, "shell", "settings", "put", "system", "user_rotation", userRot], { timeoutMs: 3000 });
  if (res.code !== 0) {
    throw new Error(res.stderr.trim() || "Failed to rotate device.");
  }
  deviceInfoCache.delete(serial);
  return next;
}
async function installApk(serial, apkPathOrPaths, optionsOrBins = {}, maybeBins) {
  const isBins = "adb" in optionsOrBins;
  const options = isBins ? {} : optionsOrBins;
  const bins = isBins ? optionsOrBins : maybeBins ?? resolveBinaries();
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const rawPaths = Array.isArray(apkPathOrPaths) ? apkPathOrPaths : [apkPathOrPaths];
  const resolved = rawPaths.map((p) => path2.resolve(expandHomePath(String(p).trim())));
  if (resolved.length === 0)
    throw new Error("At least one APK path is required.");
  for (const p of resolved) {
    if (!existsSync2(p))
      throw new Error(`APK not found: ${p}`);
  }
  const flags = ["-r", "-d"];
  if (options.grantPermissions)
    flags.push("-g");
  const args = resolved.length > 1 ? ["-s", serial, "install-multiple", ...flags, ...resolved] : ["-s", serial, "install", ...flags, resolved[0]];
  const res = await execText(bins.adb, args, { timeoutMs: 120000 });
  const combined = `${res.stdout}
${res.stderr}`.trim();
  if (res.code !== 0 || !combined.includes("Success")) {
    throw new Error(combined || "adb install failed.");
  }
  return combined;
}
function validateAdbConnectOutput(stdout, stderr, exitCode, target) {
  const out = `${stdout}
${stderr}`.trim();
  const hasConnectedLine = /^(?:already\s+)?connected to\s+/im.test(out);
  const hasErrorLine = /^(?:adb:\s*)?(?:failed|unable|cannot|bad port|missing port|empty address|invalid|error[:\s])/im.test(out);
  if (exitCode !== 0 || hasErrorLine || !hasConnectedLine) {
    throw new Error(out || `adb connect ${target} failed.`);
  }
  return out;
}
async function connectTcpDevice(address, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const target = address.trim();
  if (!target)
    throw new Error('"address" (host:port) is required.');
  const res = await execText(bins.adb, ["connect", target], { timeoutMs: 1e4 });
  return validateAdbConnectOutput(res.stdout, res.stderr, res.code, target);
}
async function launchApp(serial, packageName, activity, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const pkg = packageName.trim();
  if (!pkg)
    throw new Error('"package" is required.');
  if (activity && activity.trim()) {
    const component = activity.includes("/") ? activity.trim() : `${pkg}/${activity.trim()}`;
    const res = await execText(bins.adb, ["-s", serial, "shell", "am", "start", "-n", shellEscape(component)], { timeoutMs: 1e4 });
    const out = `${res.stdout}
${res.stderr}`.trim();
    if (res.code !== 0 || /Error:|Exception/i.test(out)) {
      throw new Error(out || `Failed to launch ${component}`);
    }
    return out || `Launched ${component}`;
  }
  const res = await execText(bins.adb, ["-s", serial, "shell", "monkey", "-p", shellEscape(pkg), "-c", "android.intent.category.LAUNCHER", "1"], { timeoutMs: 1e4 });
  const out = `${res.stdout}
${res.stderr}`.trim();
  if (res.code !== 0 || out.includes("No activities found")) {
    throw new Error(out || `Failed to launch ${pkg}`);
  }
  return out || `Launched ${pkg}`;
}
async function stopApp(serial, packageName, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const pkg = packageName.trim();
  if (!pkg)
    throw new Error('"package" is required.');
  const res = await execText(bins.adb, ["-s", serial, "shell", "am", "force-stop", shellEscape(pkg)], {
    timeoutMs: 6000
  });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || `Failed to stop ${pkg}`);
  return `Stopped ${pkg}`;
}
async function clearAppData(serial, packageName, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const pkg = packageName.trim();
  if (!pkg)
    throw new Error('"package" is required.');
  const res = await execText(bins.adb, ["-s", serial, "shell", "pm", "clear", shellEscape(pkg)], {
    timeoutMs: 8000
  });
  const out = `${res.stdout}
${res.stderr}`.trim();
  if (res.code !== 0 || !out.includes("Success")) {
    throw new Error(out || `Failed to clear data for ${pkg}`);
  }
  return out;
}
async function openUrl(serial, url, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const cleanUrl = url.trim();
  if (!cleanUrl)
    throw new Error("URL is required.");
  const res = await execText(bins.adb, ["-s", serial, "shell", "am", "start", "-a", "android.intent.action.VIEW", "-d", shellEscape(cleanUrl)], { timeoutMs: 1e4 });
  if (res.code !== 0) {
    throw new Error(res.stderr.trim() || res.stdout.trim() || "am start failed.");
  }
  return res.stdout.trim() || `Opened ${cleanUrl}`;
}
async function screencapPng(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const res = await execBuffer(bins.adb, ["-s", serial, "exec-out", "screencap", "-p"], {
    timeoutMs: 1e4
  });
  if (res.code !== 0 || res.stdout.length < 8) {
    throw new Error(res.stderr.trim() || "screencap failed.");
  }
  return res.stdout;
}
async function dumpUiXml(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const dumpRes = await execText(bins.adb, ["-s", serial, "shell", "uiautomator", "dump", "/data/local/tmp/oc_ui_dump.xml"], { timeoutMs: 12000 });
  const readRes = await execText(bins.adb, ["-s", serial, "exec-out", "cat", "/data/local/tmp/oc_ui_dump.xml"], { timeoutMs: 6000 });
  const raw = readRes.code === 0 && readRes.stdout.includes("<hierarchy") ? readRes.stdout : dumpRes.stdout;
  const start = raw.indexOf("<hierarchy");
  const end = raw.lastIndexOf("</hierarchy>");
  if (start === -1 || end === -1) {
    throw new Error(dumpRes.stderr.trim() || readRes.stderr.trim() || "uiautomator dump returned no hierarchy XML.");
  }
  return raw.slice(start, end + "</hierarchy>".length);
}
async function queryCurrentFocus(serial, bins = resolveBinaries()) {
  if (!bins.adb)
    return null;
  const res = await execText(bins.adb, ["-s", serial, "shell", "dumpsys", "window", "displays"], { timeoutMs: 4000 });
  const mFocus = /mCurrentFocus=Window\{[^\s]+\s+[^\s]+\s+([^}\r\n]+)\}/.exec(res.stdout);
  if (mFocus?.[1])
    return mFocus[1].trim();
  const mFocused = /mFocusedApp=ActivityRecord\{[^\s]+\s+[^\s]+\s+([^}\s]+)/.exec(res.stdout);
  return mFocused?.[1]?.trim() ?? null;
}
async function adbTap(serial, x, y, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const res = await execText(bins.adb, ["-s", serial, "shell", "input", "tap", String(Math.round(x)), String(Math.round(y))], { timeoutMs: 5000 });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || "adb tap failed.");
}
async function adbSwipe(serial, x1, y1, x2, y2, durationMs = 300, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const res = await execText(bins.adb, [
    "-s",
    serial,
    "shell",
    "input",
    "swipe",
    String(Math.round(x1)),
    String(Math.round(y1)),
    String(Math.round(x2)),
    String(Math.round(y2)),
    String(Math.max(50, Math.round(durationMs)))
  ], { timeoutMs: 8000 });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || "adb swipe failed.");
}
async function adbText(serial, text, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const escaped = shellEscape(text.replace(/ /g, "%s"));
  const res = await execText(bins.adb, ["-s", serial, "shell", "input", "text", escaped], {
    timeoutMs: 8000
  });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || "adb text failed.");
}
async function adbKey(serial, keycode, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  const res = await execText(bins.adb, ["-s", serial, "shell", "input", "keyevent", String(keycode)], { timeoutMs: 5000 });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || "adb keyevent failed.");
}
async function adbLogcat(serial, options = {}, bins = resolveBinaries()) {
  if (!bins.adb)
    throw new Error("adb binary not found.");
  if (options.clear) {
    await execText(bins.adb, ["-s", serial, "logcat", "-c"], { timeoutMs: 4000 });
    return "Cleared logcat buffer.";
  }
  const lines = Math.max(10, Math.min(500, options.lines ?? 120));
  const args = ["-s", serial, "logcat", "-d", "-t", String(lines)];
  if (options.filter && options.filter.trim()) {
    args.push("-s", options.filter.trim());
  }
  const res = await execText(bins.adb, args, { timeoutMs: 8000 });
  if (res.code !== 0)
    throw new Error(res.stderr.trim() || "adb logcat failed.");
  return res.stdout;
}
async function diagnoseEnvironment(options = {}, bins = resolveBinaries()) {
  const actionsTaken = [];
  if (options.attemptFix && bins.adb) {
    await execText(bins.adb, ["start-server"], { timeoutMs: 6000 });
    actionsTaken.push("Ensured adb server is running");
  }
  let kvmAccessible = null;
  if (process.platform === "linux") {
    if (!existsSync2("/dev/kvm")) {
      kvmAccessible = false;
    } else {
      try {
        accessSync("/dev/kvm", constants.R_OK | constants.W_OK);
        kvmAccessible = true;
      } catch {
        kvmAccessible = false;
      }
    }
  }
  const [adbVer, emuVer, ffVer] = await Promise.all([
    bins.adb ? execText(bins.adb, ["version"], { timeoutMs: 3000 }) : Promise.resolve(null),
    bins.emulator ? execText(bins.emulator, ["-version"], { timeoutMs: 4000, env: androidToolEnv(bins.sdkRoot) }) : Promise.resolve(null),
    bins.ffmpeg ? execText(bins.ffmpeg, ["-version"], { timeoutMs: 3000 }) : Promise.resolve(null)
  ]);
  const devices = await discoverDevices(options.bootingAvds ?? new Set, bins);
  const target = options.serial ? findDeviceMatch(devices, options.serial) : null;
  let deviceProbe = null;
  if (target?.serial && target.state === "booted") {
    if (options.attemptFix && bins.adb) {
      await execText(bins.adb, ["-s", target.serial, "shell", "rm", "-f", "/data/local/tmp/oc_ui_dump.xml"], {
        timeoutMs: 3000
      });
      actionsTaken.push(`Cleared stale uiautomator dump on ${target.serial}`);
    }
    let screencapOk = false;
    let screencapBytes = 0;
    let uiautomatorOk = false;
    let focus = null;
    let probeError = null;
    try {
      const png = await screencapPng(target.serial, bins);
      screencapOk = png.length > 8;
      screencapBytes = png.length;
    } catch (err) {
      probeError = err instanceof Error ? err.message : String(err);
    }
    try {
      const xml = await dumpUiXml(target.serial, bins);
      uiautomatorOk = xml.includes("<hierarchy");
      focus = await queryCurrentFocus(target.serial, bins);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      probeError = probeError ? `${probeError}; ${msg}` : msg;
    }
    deviceProbe = {
      serial: target.serial,
      screencapOk,
      screencapBytes,
      uiautomatorOk,
      currentFocus: focus,
      ...probeError ? { error: probeError } : {}
    };
  }
  return {
    sdkRoot: bins.sdkRoot,
    kvmAccessible,
    binaries: {
      adb: bins.adb ? { path: bins.adb, version: adbVer?.stdout.split(`
`)[0]?.trim() ?? null } : null,
      emulator: bins.emulator ? { path: bins.emulator, version: emuVer?.stdout.split(`
`)[0]?.trim() ?? null } : null,
      scrcpyServer: bins.scrcpyServer ? { path: bins.scrcpyServer } : null,
      ffmpeg: bins.ffmpeg ? { path: bins.ffmpeg, version: ffVer?.stdout.split(`
`)[0]?.trim() ?? null } : null
    },
    devices,
    deviceProbe,
    ...actionsTaken.length > 0 ? { actionsTaken } : {}
  };
}

// src/core/controller.ts
import { mkdirSync, writeFileSync } from "node:fs";
import path3 from "node:path";

// src/core/uiautomator.ts
import { spawn as spawn2 } from "node:child_process";
function decodeXmlEntities(value) {
  return value.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&#(\d+);/g, (_, code) => {
    const n = Number.parseInt(code, 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : _;
  });
}
function parseAttributes(raw) {
  const attrs = {};
  const attrRe = /([A-Za-z0-9_:-]+)\s*=\s*"([^"]*)"/g;
  let m;
  while ((m = attrRe.exec(raw)) !== null) {
    const key = m[1];
    const val = m[2];
    if (key)
      attrs[key] = decodeXmlEntities(val ?? "");
  }
  return attrs;
}
function parseBounds(raw) {
  const m = /^\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]$/.exec(raw.trim());
  if (!m)
    return null;
  const left = Number.parseInt(m[1], 10);
  const top = Number.parseInt(m[2], 10);
  const right = Number.parseInt(m[3], 10);
  const bottom = Number.parseInt(m[4], 10);
  if (right <= left || bottom <= top)
    return null;
  return { left, top, right, bottom };
}
function parseUiHierarchyXml(xml, options = {}) {
  const flatNodes = [];
  const roots = [];
  const stack = [];
  const includeAll = options.includeNonInteractive === true;
  const limit = options.maxNodes ?? 200;
  const screen = options.screen ?? null;
  const tagRe = /<(\/?)node\b([^>]*?)(\/?)>/g;
  let m;
  let nextIndex = 1;
  let xmlDepth = 0;
  while ((m = tagRe.exec(xml)) !== null) {
    const isClosing = m[1] === "/";
    const rawAttrs = m[2] ?? "";
    const isSelfClosing = m[3] === "/";
    if (isClosing) {
      while (stack.length > 0 && stack[stack.length - 1].xmlDepth >= xmlDepth) {
        stack.pop();
      }
      xmlDepth = Math.max(0, xmlDepth - 1);
      continue;
    }
    const curDepth = xmlDepth;
    const attrs = parseAttributes(rawAttrs);
    const bounds = parseBounds(attrs.bounds ?? "");
    let keptMutable = null;
    if (bounds && flatNodes.length < limit) {
      const clickable = attrs.clickable === "true";
      const longClickable = attrs["long-clickable"] === "true";
      const scrollable = attrs.scrollable === "true";
      const checkable = attrs.checkable === "true";
      const checked = attrs.checked === "true";
      const selected = attrs.selected === "true";
      const password = attrs.password === "true";
      const enabled = attrs.enabled !== "false";
      const focused = attrs.focused === "true";
      const hidden = attrs["visible-to-user"] === "false";
      const className = attrs.class ?? "";
      const editable = attrs.editable === "true" || className.endsWith("EditText") || className.includes("TextInput");
      const text = (attrs.text ?? "").trim();
      const contentDesc = (attrs["content-desc"] ?? "").trim();
      const resourceId = (attrs["resource-id"] ?? "").trim();
      const packageName = (attrs.package ?? "").trim();
      const offScreen = screen ? bounds.right <= 0 || bounds.bottom <= 0 || bounds.left >= screen.width || bounds.top >= screen.height : false;
      const isInteractive = clickable || longClickable || scrollable || checkable || editable;
      const hasLabel = text.length > 0 || contentDesc.length > 0;
      if (includeAll || isInteractive || hasLabel) {
        let parentMutable = null;
        for (let i = stack.length - 1;i >= 0; i -= 1) {
          if (stack[i].keptNode) {
            parentMutable = stack[i].keptNode;
            break;
          }
        }
        const baseNode = {
          index: nextIndex,
          depth: parentMutable ? parentMutable.node.depth + 1 : 0,
          parentIndex: parentMutable ? parentMutable.node.index : null,
          text,
          contentDesc,
          resourceId,
          className,
          packageName,
          bounds,
          center: {
            x: Math.round((bounds.left + bounds.right) / 2),
            y: Math.round((bounds.top + bounds.bottom) / 2)
          },
          clickable,
          longClickable,
          scrollable,
          editable,
          checkable,
          checked,
          selected,
          password,
          enabled,
          focused,
          hidden,
          offScreen
        };
        nextIndex += 1;
        flatNodes.push(baseNode);
        keptMutable = { node: baseNode, children: [] };
        if (parentMutable) {
          parentMutable.children.push(keptMutable);
        } else {
          roots.push(keptMutable);
        }
      }
    }
    if (!isSelfClosing) {
      xmlDepth += 1;
      stack.push({ xmlDepth, keptNode: keptMutable });
    }
  }
  if (!options.tree)
    return flatNodes;
  const freezeTree = (item) => item.children.length > 0 ? { ...item.node, children: item.children.map(freezeTree) } : item.node;
  return roots.map(freezeTree);
}
function splitSelectorClauses(raw) {
  const clauses = [];
  let buf = "";
  let inRegex = false;
  let quote = null;
  const flush = () => {
    const trimmed = buf.trim();
    buf = "";
    if (!trimmed)
      return;
    const eq = trimmed.indexOf("=");
    const colon = trimmed.indexOf(":");
    const sep = eq !== -1 && (colon === -1 || eq < colon) ? eq : colon;
    if (sep <= 0) {
      clauses.push({ key: "anytext", value: trimmed });
      return;
    }
    const key = trimmed.slice(0, sep).trim().toLowerCase();
    let val = trimmed.slice(sep + 1).trim();
    if (val.startsWith('"') && val.endsWith('"') || val.startsWith("'") && val.endsWith("'")) {
      val = val.slice(1, -1);
    }
    clauses.push({ key, value: val });
  };
  for (let i = 0;i < raw.length; i += 1) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote && raw[i - 1] !== "\\")
        quote = null;
      buf += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }
    if (ch === "/" && buf.includes("=") || ch === "/" && inRegex) {
      inRegex = !inRegex;
      buf += ch;
      continue;
    }
    if (ch === "," && !inRegex) {
      flush();
      continue;
    }
    buf += ch;
  }
  flush();
  return clauses;
}
function matchStringField(actual, expected) {
  if (expected === "*")
    return actual.length > 0;
  const regexMatch = /^\/(.+)\/([gimsuy]*)$/.exec(expected);
  if (regexMatch) {
    try {
      const re = new RegExp(regexMatch[1], regexMatch[2] || "i");
      return re.test(actual);
    } catch {
      return false;
    }
  }
  return actual.toLowerCase().includes(expected.toLowerCase());
}
function parseBool(raw) {
  const low = raw.trim().toLowerCase();
  if (low === "true" || low === "1" || low === "yes")
    return true;
  if (low === "false" || low === "0" || low === "no")
    return false;
  return null;
}
function nodeMatchesClause(node, clause) {
  switch (clause.key) {
    case "text":
    case "txt":
      return matchStringField(node.text, clause.value);
    case "id":
    case "res":
    case "resourceid":
    case "resource-id":
      return matchStringField(node.resourceId, clause.value);
    case "desc":
    case "content":
    case "contentdesc":
    case "content-desc":
      return matchStringField(node.contentDesc, clause.value);
    case "anytext":
      return matchStringField(node.text, clause.value) || matchStringField(node.contentDesc, clause.value);
    case "class":
    case "clazz":
    case "cls":
    case "clz":
    case "classname":
      return matchStringField(node.className, clause.value);
    case "pkg":
    case "package":
      return matchStringField(node.packageName, clause.value);
    case "clickable":
      return parseBool(clause.value) === node.clickable;
    case "longclickable":
    case "long-clickable":
      return parseBool(clause.value) === node.longClickable;
    case "scrollable":
      return parseBool(clause.value) === node.scrollable;
    case "editable":
      return parseBool(clause.value) === node.editable;
    case "checkable":
      return parseBool(clause.value) === node.checkable;
    case "checked":
      return parseBool(clause.value) === node.checked;
    case "selected":
      return parseBool(clause.value) === node.selected;
    case "focused":
      return parseBool(clause.value) === node.focused;
    case "enabled":
      return parseBool(clause.value) === node.enabled;
    case "password":
      return parseBool(clause.value) === node.password;
    case "hidden":
      return parseBool(clause.value) === node.hidden;
    case "offscreen":
      return parseBool(clause.value) === node.offScreen;
    default:
      return false;
  }
}
function matchUiNodes(nodes, selector) {
  const flat = [];
  const collect = (list) => {
    for (const n of list) {
      flat.push(n);
      if (n.children)
        collect(n.children);
    }
  };
  collect(nodes);
  if (typeof selector === "string") {
    const clauses = splitSelectorClauses(selector);
    if (clauses.length === 0)
      return [];
    const allowHidden = clauses.some((c) => c.key === "hidden" || c.key === "offscreen");
    return flat.filter((n) => (allowHidden || !n.hidden && !n.offScreen) && clauses.every((c) => nodeMatchesClause(n, c)));
  }
  return flat.filter((n) => {
    if (!selector.includeHidden && (n.hidden || n.offScreen))
      return false;
    if (selector.text !== undefined && !matchStringField(n.text, selector.text))
      return false;
    if (selector.resourceId !== undefined && !matchStringField(n.resourceId, selector.resourceId))
      return false;
    if (selector.contentDesc !== undefined && !matchStringField(n.contentDesc, selector.contentDesc))
      return false;
    if (selector.className !== undefined && !matchStringField(n.className, selector.className))
      return false;
    if (selector.clickable !== undefined && n.clickable !== selector.clickable)
      return false;
    if (selector.longClickable !== undefined && n.longClickable !== selector.longClickable)
      return false;
    if (selector.scrollable !== undefined && n.scrollable !== selector.scrollable)
      return false;
    if (selector.editable !== undefined && n.editable !== selector.editable)
      return false;
    if (selector.checkable !== undefined && n.checkable !== selector.checkable)
      return false;
    if (selector.checked !== undefined && n.checked !== selector.checked)
      return false;
    if (selector.selected !== undefined && n.selected !== selector.selected)
      return false;
    if (selector.focused !== undefined && n.focused !== selector.focused)
      return false;
    if (selector.enabled !== undefined && n.enabled !== selector.enabled)
      return false;
    return true;
  });
}
var GLYPHS = {
  "#": ["101", "111", "101", "111", "101"],
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "001", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"]
};
function setPixel(buf, width, height, x, y, r, g, b, a = 255) {
  if (x < 0 || y < 0 || x >= width || y >= height)
    return;
  const idx = (y * width + x) * 4;
  buf[idx] = r;
  buf[idx + 1] = g;
  buf[idx + 2] = b;
  buf[idx + 3] = a;
}
function drawRectOutline(buf, width, height, left, top, right, bottom, thickness, color) {
  const [r, g, b] = color;
  for (let t = 0;t < thickness; t += 1) {
    for (let x = left;x <= right; x += 1) {
      setPixel(buf, width, height, x, top + t, r, g, b);
      setPixel(buf, width, height, x, bottom - t, r, g, b);
    }
    for (let y = top;y <= bottom; y += 1) {
      setPixel(buf, width, height, left + t, y, r, g, b);
      setPixel(buf, width, height, right - t, y, r, g, b);
    }
  }
}
function drawBadge(buf, width, height, x, y, label, color) {
  const scale = 2;
  const charW = 3 * scale;
  const gap = 2;
  const pad = 4;
  const textW = label.length * charW + Math.max(0, label.length - 1) * gap;
  const boxW = textW + pad * 2;
  const boxH = 5 * scale + pad * 2;
  const bx = Math.max(0, Math.min(width - boxW, x));
  const by = Math.max(0, Math.min(height - boxH, y));
  for (let py = by;py < by + boxH; py += 1) {
    for (let px = bx;px < bx + boxW; px += 1) {
      setPixel(buf, width, height, px, py, color[0], color[1], color[2], 240);
    }
  }
  let cursorX = bx + pad;
  const cursorY = by + pad;
  for (const ch of label) {
    const glyph = GLYPHS[ch];
    if (glyph) {
      for (let gy = 0;gy < 5; gy += 1) {
        const row = glyph[gy] ?? "";
        for (let gx = 0;gx < 3; gx += 1) {
          if (row[gx] !== "1")
            continue;
          for (let sy = 0;sy < scale; sy += 1) {
            for (let sx = 0;sx < scale; sx += 1) {
              setPixel(buf, width, height, cursorX + gx * scale + sx, cursorY + gy * scale + sy, 255, 255, 255);
            }
          }
        }
      }
    }
    cursorX += charW + gap;
  }
}
function parsePngDimensions(png) {
  if (png.length < 24)
    return null;
  if (png.readUInt32BE(0) !== 2303741511)
    return null;
  return {
    width: png.readUInt32BE(16),
    height: png.readUInt32BE(20)
  };
}
function runFfmpegPipe(ffmpeg, args, input) {
  return new Promise((resolve, reject) => {
    const proc = spawn2(ffmpeg, [...args], { stdio: ["pipe", "pipe", "pipe"] });
    const chunks = [];
    let errText = "";
    proc.stdout.on("data", (chunk) => chunks.push(chunk));
    proc.stderr.on("data", (chunk) => {
      errText += chunk.toString("utf8");
    });
    proc.on("error", reject);
    proc.on("close", (code) => {
      if (code === 0)
        resolve(Buffer.concat(chunks));
      else
        reject(new Error(errText.trim() || `ffmpeg exited ${code}`));
    });
    proc.stdin.end(input);
  });
}
async function annotateScreenshotPng(png, nodes) {
  const bins = resolveBinaries();
  const dims = parsePngDimensions(png);
  if (!bins.ffmpeg || !dims || nodes.length === 0)
    return png;
  const rgba = await runFfmpegPipe(bins.ffmpeg, ["-v", "error", "-f", "image2pipe", "-i", "pipe:0", "-f", "rawvideo", "-pix_fmt", "rgba", "pipe:1"], png);
  if (rgba.length !== dims.width * dims.height * 4)
    return png;
  const palette = [
    [220, 38, 38],
    [37, 99, 235],
    [5, 150, 105],
    [217, 119, 6],
    [124, 58, 237]
  ];
  const drawNode = (node) => {
    if (!node.hidden && !node.offScreen && (node.clickable || node.editable || node.scrollable || node.checkable)) {
      const color = palette[(node.index - 1) % palette.length];
      drawRectOutline(rgba, dims.width, dims.height, node.bounds.left, node.bounds.top, node.bounds.right, node.bounds.bottom, 3, color);
      drawBadge(rgba, dims.width, dims.height, node.bounds.left, Math.max(0, node.bounds.top - 18), `#${node.index}`, color);
    }
    if (node.children) {
      for (const child of node.children)
        drawNode(child);
    }
  };
  for (const node of nodes)
    drawNode(node);
  return runFfmpegPipe(bins.ffmpeg, [
    "-v",
    "error",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba",
    "-s",
    `${dims.width}x${dims.height}`,
    "-i",
    "pipe:0",
    "-f",
    "image2pipe",
    "-vcodec",
    "png",
    "pipe:1"
  ], rgba);
}

// src/core/controller.ts
var TEMP_DIR = "/tmp/opencode";
var ARTIFACT_SUBDIR = "android-sim";
var KEYCODE_DEL = 67;
var KEYCODE_ENTER = 66;
var KEYCODE_MOVE_END = 123;
var SAFE_SCREENSHOT_NAME_RE = /^[A-Za-z0-9._-]+$/;
var artifactSeq = 0;
function nextArtifactSeq() {
  artifactSeq = (artifactSeq + 1) % 1e6;
  return artifactSeq;
}
function safeSerialTag(serial) {
  const cleaned = serial.replace(/[^A-Za-z0-9_.-]/g, "_");
  if (!cleaned || /^\.+$/.test(cleaned))
    return "device";
  return cleaned;
}
function ensureDeviceTempDir(serial) {
  const dir = path3.join(TEMP_DIR, ARTIFACT_SUBDIR, safeSerialTag(serial));
  mkdirSync(dir, { recursive: true });
  return dir;
}
function resolveScreenshotPath(serial, rawFilename) {
  if (rawFilename === undefined || rawFilename === null) {
    const dir = ensureDeviceTempDir(serial);
    return path3.join(dir, `screenshot-${Date.now()}-${process.pid}-${nextArtifactSeq()}.png`);
  }
  if (typeof rawFilename !== "string") {
    throw new Error("filename must be a string when provided.");
  }
  const trimmed = rawFilename.trim();
  if (!trimmed) {
    const dir = ensureDeviceTempDir(serial);
    return path3.join(dir, `screenshot-${Date.now()}-${process.pid}-${nextArtifactSeq()}.png`);
  }
  if (trimmed.includes("/") || trimmed.includes("\\") || trimmed.includes("\x00") || trimmed === "." || trimmed === ".." || trimmed.includes("..")) {
    throw new Error(`filename must be a plain file name under /tmp/opencode/${ARTIFACT_SUBDIR}/<serial>/ (no path separators or "..").`);
  }
  if (!SAFE_SCREENSHOT_NAME_RE.test(trimmed)) {
    throw new Error('filename may only contain letters, digits, ".", "_", and "-".');
  }
  const withExt = trimmed.toLowerCase().endsWith(".png") ? trimmed : `${trimmed}.png`;
  const dir = ensureDeviceTempDir(serial);
  const resolved = path3.resolve(dir, withExt);
  const resolvedDir = path3.resolve(dir);
  if (!resolved.startsWith(`${resolvedDir}${path3.sep}`)) {
    throw new Error(`filename resolved outside /tmp/opencode/${ARTIFACT_SUBDIR}/.`);
  }
  return resolved;
}
var deviceLocks = new Map;
async function withDeviceLock(serial, fn) {
  const prev = deviceLocks.get(serial) ?? Promise.resolve();
  let release;
  const gate = new Promise((r) => {
    release = r;
  });
  const chained = prev.then(() => gate);
  deviceLocks.set(serial, chained);
  await prev;
  try {
    return await fn();
  } finally {
    release();
    if (deviceLocks.get(serial) === chained) {
      deviceLocks.delete(serial);
    }
  }
}
var lastLayoutBySerial = new Map;
function resolveKeycodeNumber(raw) {
  if (typeof raw === "number" && Number.isFinite(raw))
    return Math.round(raw);
  if (typeof raw === "string") {
    const upper = raw.trim().toUpperCase().replace(/^KEYCODE_/, "");
    const map = {
      HOME: 3,
      BACK: 4,
      CALL: 5,
      ENDCALL: 6,
      DPAD_UP: 19,
      DPAD_DOWN: 20,
      DPAD_LEFT: 21,
      DPAD_RIGHT: 22,
      DPAD_CENTER: 23,
      VOLUME_UP: 24,
      VOLUME_DOWN: 25,
      POWER: 26,
      CAMERA: 27,
      CLEAR: 28,
      TAB: 61,
      SPACE: 62,
      ENTER: 66,
      DEL: 67,
      BACKSPACE: 67,
      MENU: 82,
      SEARCH: 84,
      ESCAPE: 111,
      FORWARD_DEL: 112,
      MOVE_HOME: 122,
      MOVE_END: 123,
      APP_SWITCH: 187,
      RECENTS: 187
    };
    if (upper in map)
      return map[upper];
    const parsed = Number.parseInt(raw.trim(), 10);
    if (Number.isFinite(parsed))
      return parsed;
  }
  throw new Error(`Unknown Android keycode: ${String(raw)}`);
}
function findMatchedDevice(devices, wanted) {
  return findDeviceMatch(devices, wanted) ?? devices.find((d) => d.avdName === wanted) ?? null;
}
function resolveBootedSerialFromDevices(requestedSerial, preferredSerial, devices) {
  const booted = devices.filter((d) => d.state === "booted" && d.serial);
  if (typeof requestedSerial === "string" && requestedSerial.trim()) {
    const wanted = requestedSerial.trim();
    const match = findMatchedDevice(booted, wanted);
    if (match?.serial) {
      return match.serial;
    }
    const existing = findMatchedDevice(devices, wanted);
    if (existing) {
      if (existing.state === "off") {
        throw new Error(`AVD "${existing.avdName ?? wanted}" is off. Call android_device({ action: "boot", avd: "${existing.avdName ?? wanted}" }) first.`);
      }
      if (existing.state === "booting") {
        throw new Error(`Device "${wanted}" (${existing.serial ?? existing.id}) is still booting; wait and retry.`);
      }
      const id = existing.serial ?? existing.id;
      throw new Error(`Device "${wanted}" (${id}) is currently ${existing.state}. Check ADB connection or run android_device({ action: "diagnose", serial: "${id}", attemptFix: true }).`);
    }
    throw new Error(`Device "${wanted}" is not booted or not found.`);
  }
  if (preferredSerial) {
    const pref = findMatchedDevice(booted, preferredSerial);
    if (pref?.serial)
      return pref.serial;
    const existing = findMatchedDevice(devices, preferredSerial);
    throw new Error(`Session-bound device "${preferredSerial}" is ${existing ? `currently ${existing.state}` : "not connected"}. Specify "serial" or re-bind this session with android_device({ action: "select", serial: "..." }).`);
  }
  if (booted.length === 1 && booted[0]?.serial) {
    return booted[0].serial;
  }
  if (booted.length === 0) {
    const nonBooted = devices.filter((d) => d.state === "booting" || d.state === "offline" || d.state === "unauthorized").map((d) => `${d.serial ?? d.id} [${d.state}]`);
    const offAvds = devices.filter((d) => d.kind === "avd" && d.state === "off" && d.avdName).map((d) => d.avdName);
    const parts = ["No Android device is booted."];
    if (nonBooted.length > 0) {
      parts.push(`Detected non-booted devices: ${nonBooted.join(", ")}.`);
    }
    if (offAvds.length > 0) {
      parts.push(`Available AVDs: ${offAvds.join(", ")}. Call android_device with action="boot" first.`);
    }
    throw new Error(parts.join(" "));
  }
  throw new Error(`Multiple booted Android devices found (${booted.map((d) => d.serial).join(", ")}). Specify "serial" or bind this session with android_device({ action: "select", serial: "..." }).`);
}
function resolveDiagnoseSerialFromDevices(requestedSerial, preferredSerial, devices) {
  if (typeof requestedSerial === "string" && requestedSerial.trim()) {
    const wanted = requestedSerial.trim();
    const match = findMatchedDevice(devices, wanted);
    if (match)
      return match.serial ?? undefined;
    return wanted.startsWith("avd:") ? undefined : wanted;
  }
  if (preferredSerial) {
    const match = findMatchedDevice(devices, preferredSerial);
    if (match)
      return match.serial ?? undefined;
    return preferredSerial.startsWith("avd:") ? undefined : preferredSerial;
  }
  const booted = devices.filter((d) => d.state === "booted" && d.serial);
  if (booted.length === 1 && booted[0]?.serial) {
    return booted[0].serial;
  }
  if (booted.length > 1) {
    throw new Error(`Multiple booted Android devices found (${booted.map((d) => d.serial).join(", ")}). Specify "serial" for diagnose or bind this session with android_device({ action: "select", serial: "..." }).`);
  }
  return;
}
async function resolveBootedSerial(requestedSerial, preferredSerial, bins = resolveBinaries(), bootingAvds = new Set) {
  const devices = await discoverDevices(bootingAvds, bins);
  return resolveBootedSerialFromDevices(requestedSerial, preferredSerial, devices);
}
function summarizeNode(n) {
  const label = n.text || n.contentDesc || n.resourceId || n.className.split(".").pop() || "node";
  return `#${n.index} "${label.slice(0, 40)}" (${n.center.x},${n.center.y})`;
}
async function captureFreshFlatLayout(serial, bins) {
  const [xml, size] = await Promise.all([
    dumpUiXml(serial, bins),
    queryScreenSize(serial, bins)
  ]);
  const nodes = parseUiHierarchyXml(xml, {
    includeNonInteractive: false,
    maxNodes: 200,
    screen: size,
    tree: false
  });
  lastLayoutBySerial.set(serial, { nodes, screen: size, capturedAt: Date.now() });
  return { nodes, screen: size };
}
function parseNodeIndex(raw) {
  if (typeof raw === "number" && Number.isFinite(raw))
    return Math.round(raw);
  if (typeof raw === "string") {
    const m = /^#?(\d+)$/.exec(raw.trim());
    if (m)
      return Number.parseInt(m[1], 10);
  }
  return null;
}
async function resolveNodeBySelector(serial, selector, options, bins) {
  const waitMs = Math.max(0, Math.min(15000, options.waitMs ?? 0));
  const matchMode = options.match === "first" ? "first" : "single";
  const deadline = Date.now() + waitMs;
  while (true) {
    const { nodes } = await captureFreshFlatLayout(serial, bins);
    const matches = matchUiNodes(nodes, selector);
    if (matches.length === 1)
      return matches[0];
    if (matches.length > 1) {
      if (matchMode === "first")
        return matches[0];
      throw new Error(`Selector matched ${matches.length} nodes (pass match="first" or narrow selector): ${matches.slice(0, 5).map(summarizeNode).join(", ")}`);
    }
    if (Date.now() >= deadline) {
      throw new Error(`No UI node matched selector ${JSON.stringify(selector)}.`);
    }
    await new Promise((r) => setTimeout(r, 300));
  }
}
async function resolveTargetPoint(serial, step, bins) {
  const nodeIdx = parseNodeIndex(step.node);
  if (nodeIdx !== null) {
    const cached = lastLayoutBySerial.get(serial);
    if (!cached) {
      throw new Error(`No cached layout for ${serial}; call android_inspect({ action: "layout" }) first.`);
    }
    const found = cached.nodes.find((n) => n.index === nodeIdx);
    if (!found) {
      throw new Error(`Node #${nodeIdx} not found in latest layout (${cached.nodes.length} nodes).`);
    }
    return { x: found.center.x, y: found.center.y, matchedNode: found };
  }
  if (step.selector !== undefined && step.selector !== null && step.selector !== "") {
    const matched = await resolveNodeBySelector(serial, step.selector, {
      match: step.match === "first" ? "first" : "single",
      waitMs: typeof step.waitMs === "number" ? step.waitMs : 0
    }, bins);
    return { x: matched.center.x, y: matched.center.y, matchedNode: matched };
  }
  const nx = Number(step.x);
  const ny = Number(step.y);
  if (!Number.isFinite(nx) || !Number.isFinite(ny)) {
    throw new Error('Provide "x" & "y", "node", or "selector".');
  }
  const normalized = step.normalized === true;
  if (normalized || nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1 && (nx % 1 !== 0 || ny % 1 !== 0)) {
    const size = await queryScreenSize(serial, bins);
    if (!size)
      throw new Error(`Could not query screen size for ${serial}.`);
    return {
      x: Math.round(Math.max(0, Math.min(1, nx)) * (size.width - 1)),
      y: Math.round(Math.max(0, Math.min(1, ny)) * (size.height - 1))
    };
  }
  return { x: Math.round(nx), y: Math.round(ny) };
}
async function runSingleInputStep(serial, step, ctx, bins) {
  const action = String(step.action ?? "");
  switch (action) {
    case "wait": {
      const ms = Math.max(0, Math.min(15000, Number(step.ms ?? step.durationMs ?? 300)));
      await new Promise((r) => setTimeout(r, ms));
      return { action: "wait", ms };
    }
    case "tap": {
      const target = await resolveTargetPoint(serial, step, bins);
      const usedScrcpy = await ctx.onScrcpyTap?.(serial, target.x, target.y) ?? false;
      if (!usedScrcpy)
        await adbTap(serial, target.x, target.y, bins);
      return {
        action: "tap",
        x: target.x,
        y: target.y,
        ...target.matchedNode ? { node: summarizeNode(target.matchedNode) } : {},
        transport: usedScrcpy ? "scrcpy" : "adb"
      };
    }
    case "long_press": {
      const target = await resolveTargetPoint(serial, step, bins);
      const durationMs = Math.max(300, Math.min(5000, Number(step.durationMs ?? 700)));
      const usedScrcpy = await ctx.onScrcpyTap?.(serial, target.x, target.y, durationMs) ?? false;
      if (!usedScrcpy) {
        await adbSwipe(serial, target.x, target.y, target.x, target.y, durationMs, bins);
      }
      return {
        action: "long_press",
        x: target.x,
        y: target.y,
        durationMs,
        ...target.matchedNode ? { node: summarizeNode(target.matchedNode) } : {},
        transport: usedScrcpy ? "scrcpy" : "adb"
      };
    }
    case "swipe": {
      const p1 = await resolveTargetPoint(serial, step, bins);
      const p2 = await resolveTargetPoint(serial, { x: step.x2, y: step.y2, normalized: step.normalized }, bins);
      const durationMs = typeof step.durationMs === "number" ? step.durationMs : 300;
      await adbSwipe(serial, p1.x, p1.y, p2.x, p2.y, durationMs, bins);
      return { action: "swipe", from: { x: p1.x, y: p1.y }, to: { x: p2.x, y: p2.y }, durationMs };
    }
    case "scroll": {
      const direction = String(step.direction ?? "down").toLowerCase();
      if (!["up", "down", "left", "right"].includes(direction)) {
        throw new Error(`Invalid scroll direction: ${direction}`);
      }
      const durationMs = Math.max(120, Math.min(2000, Number(step.durationMs ?? 350)));
      const until = step.until;
      const maxScrolls = Math.max(1, Math.min(15, Number(step.maxScrolls ?? 5)));
      let bounds = null;
      if (step.node !== undefined || step.selector !== undefined) {
        const target = await resolveTargetPoint(serial, step, bins);
        bounds = target.matchedNode?.bounds ?? null;
      }
      const layout = await captureFreshFlatLayout(serial, bins);
      if (until) {
        const already = matchUiNodes(layout.nodes, until);
        if (already.length > 0) {
          return { action: "scroll", direction, scrolls: 0, found: summarizeNode(already[0]) };
        }
      }
      if (!bounds) {
        const scrollables = layout.nodes.filter((n) => n.scrollable && !n.hidden && !n.offScreen).sort((a, b) => (b.bounds.right - b.bounds.left) * (b.bounds.bottom - b.bounds.top) - (a.bounds.right - a.bounds.left) * (a.bounds.bottom - a.bounds.top));
        if (scrollables[0]) {
          bounds = scrollables[0].bounds;
        } else {
          const size = layout.screen ?? await queryScreenSize(serial, bins) ?? { width: 1080, height: 2400 };
          bounds = { left: 0, top: 0, right: size.width, bottom: size.height };
        }
      }
      const cx = Math.round((bounds.left + bounds.right) / 2);
      const cy = Math.round((bounds.top + bounds.bottom) / 2);
      const spanX = Math.max(40, Math.round((bounds.right - bounds.left) * 0.3));
      const spanY = Math.max(40, Math.round((bounds.bottom - bounds.top) * 0.3));
      const [x1, y1, x2, y2] = direction === "down" ? [cx, cy + spanY, cx, cy - spanY] : direction === "up" ? [cx, cy - spanY, cx, cy + spanY] : direction === "right" ? [cx + spanX, cy, cx - spanX, cy] : [cx - spanX, cy, cx + spanX, cy];
      const attempts = until ? maxScrolls : 1;
      for (let i = 1;i <= attempts; i += 1) {
        await adbSwipe(serial, x1, y1, x2, y2, durationMs, bins);
        if (until) {
          await new Promise((r) => setTimeout(r, 250));
          const nextLayout = await captureFreshFlatLayout(serial, bins);
          const found = matchUiNodes(nextLayout.nodes, until);
          if (found.length > 0) {
            return {
              action: "scroll",
              direction,
              scrolls: i,
              found: summarizeNode(found[0])
            };
          }
        }
      }
      return {
        action: "scroll",
        direction,
        scrolls: attempts,
        ...until ? { found: null } : {}
      };
    }
    case "text": {
      const text = String(step.text ?? "");
      if (!text)
        throw new Error('"text" is required for action="text".');
      let focusedNode;
      if (step.node !== undefined || step.selector !== undefined || step.x !== undefined && step.y !== undefined) {
        const target = await resolveTargetPoint(serial, step, bins);
        focusedNode = target.matchedNode;
        const usedTap = await ctx.onScrcpyTap?.(serial, target.x, target.y) ?? false;
        if (!usedTap)
          await adbTap(serial, target.x, target.y, bins);
        await new Promise((r) => setTimeout(r, 120));
      }
      if (step.clearFirst === true) {
        const clearLen = focusedNode?.text ? Math.min(80, focusedNode.text.length + 4) : 40;
        await adbKey(serial, KEYCODE_MOVE_END, bins);
        for (let i = 0;i < Math.min(clearLen, 24); i += 1) {
          await adbKey(serial, KEYCODE_DEL, bins);
        }
      }
      const usedScrcpy = await ctx.onScrcpyText?.(serial, text) ?? false;
      if (!usedScrcpy)
        await adbText(serial, text, bins);
      if (step.submit === true) {
        const sentEnter = await ctx.onScrcpyKey?.(serial, KEYCODE_ENTER) ?? false;
        if (!sentEnter)
          await adbKey(serial, KEYCODE_ENTER, bins);
      }
      return {
        action: "text",
        length: text.length,
        submitted: step.submit === true,
        ...focusedNode ? { node: summarizeNode(focusedNode) } : {},
        transport: usedScrcpy ? "scrcpy" : "adb"
      };
    }
    case "key": {
      const keycode = resolveKeycodeNumber(step.keycode);
      const usedScrcpy = await ctx.onScrcpyKey?.(serial, keycode) ?? false;
      if (!usedScrcpy)
        await adbKey(serial, keycode, bins);
      return { action: "key", keycode, transport: usedScrcpy ? "scrcpy" : "adb" };
    }
    case "back": {
      const usedScrcpy = await ctx.onScrcpyKey?.(serial, 4) ?? false;
      if (!usedScrcpy)
        await adbKey(serial, 4, bins);
      return { action: "back", keycode: 4 };
    }
    case "home": {
      const usedScrcpy = await ctx.onScrcpyKey?.(serial, 3) ?? false;
      if (!usedScrcpy)
        await adbKey(serial, 3, bins);
      return { action: "home", keycode: 3 };
    }
    case "recents": {
      const usedScrcpy = await ctx.onScrcpyKey?.(serial, 187) ?? false;
      if (!usedScrcpy)
        await adbKey(serial, 187, bins);
      return { action: "recents", keycode: 187 };
    }
    case "power": {
      const usedScrcpy = await ctx.onScrcpyKey?.(serial, 26) ?? false;
      if (!usedScrcpy)
        await adbKey(serial, 26, bins);
      return { action: "power", keycode: 26 };
    }
    default:
      throw new Error(`Unsupported android_input action: ${action}`);
  }
}
async function executeAgentTool(tool, input, ctx = {}) {
  const bins = resolveBinaries();
  const bootingAvds = ctx.bootingAvds ?? new Set;
  if (tool === "android_device") {
    const action = String(input.action ?? "list");
    switch (action) {
      case "list": {
        const devices = await discoverDevices(bootingAvds, bins);
        return {
          devices,
          selectedSerial: ctx.preferredSerial ?? null,
          tools: {
            adb: Boolean(bins.adb),
            emulator: Boolean(bins.emulator),
            scrcpyServer: Boolean(bins.scrcpyServer),
            ffmpeg: Boolean(bins.ffmpeg)
          }
        };
      }
      case "select": {
        const id = String(input.serial ?? input.avd ?? "").trim();
        if (!id)
          throw new Error('Provide "serial" or "avd" to select.');
        const devices = await discoverDevices(bootingAvds, bins);
        const match = findMatchedDevice(devices, id);
        if (!match)
          throw new Error(`Device "${id}" not found.`);
        ctx.onSelectDevice?.(match.id);
        return { selected: match };
      }
      case "connect": {
        const address = String(input.address ?? input.serial ?? "").trim();
        const message = await connectTcpDevice(address, bins);
        await ctx.onDeviceListChanged?.();
        return { address, message };
      }
      case "boot": {
        const devices = await discoverDevices(bootingAvds, bins);
        let avdName = typeof input.avd === "string" && input.avd.trim() ? input.avd.trim() : null;
        if (!avdName && typeof input.serial === "string" && input.serial.startsWith("avd:")) {
          avdName = input.serial.slice(4);
        }
        if (!avdName) {
          const avds = devices.filter((d) => d.avdName);
          if (avds.length === 1 && avds[0]?.avdName)
            avdName = avds[0].avdName;
          else if (avds.length === 0)
            throw new Error("No Android Virtual Devices (AVDs) configured.");
          else {
            throw new Error(`Multiple AVDs found (${avds.map((d) => d.avdName).join(", ")}). Specify "avd".`);
          }
        }
        ctx.onBootStart?.(avdName);
        let booted;
        try {
          booted = await bootAvd(avdName, { headless: input.headless !== false, cold: input.cold === true }, bins);
        } finally {
          ctx.onBootEnd?.(avdName);
        }
        ctx.onSelectDevice?.(booted.id);
        await ctx.onDeviceListChanged?.();
        return { device: booted };
      }
      case "shutdown": {
        let serial = null;
        const devices = await discoverDevices(bootingAvds, bins);
        if (typeof input.serial === "string" && input.serial.trim()) {
          const match = findMatchedDevice(devices, input.serial.trim());
          if (match?.serial && canStopOrDisconnectDevice(match)) {
            serial = match.serial;
          }
        } else if (ctx.preferredSerial) {
          const match = findMatchedDevice(devices, ctx.preferredSerial);
          if (match?.serial && canStopOrDisconnectDevice(match)) {
            serial = match.serial;
          }
        }
        if (!serial) {
          serial = resolveBootedSerialFromDevices(input.serial, ctx.preferredSerial, devices);
        }
        const matchedDevice = findMatchedDevice(devices, serial);
        await ctx.onBeforeShutdown?.(serial);
        const message = await shutdownDevice(serial, bins);
        lastLayoutBySerial.delete(serial);
        ctx.onAfterShutdown?.(serial, matchedDevice);
        await ctx.onDeviceListChanged?.();
        return { serial, message };
      }
      case "diagnose": {
        const attemptFix = input.attemptFix === true;
        if (attemptFix) {
          await ensureAdbServerRunning(bins);
        }
        const devices = await discoverDevices(bootingAvds, bins);
        const serial = resolveDiagnoseSerialFromDevices(input.serial, ctx.preferredSerial, devices);
        if (serial) {
          return withDeviceLock(serial, () => diagnoseEnvironment({ serial, attemptFix, bootingAvds }, bins));
        }
        return diagnoseEnvironment({ attemptFix, bootingAvds }, bins);
      }
      case "rotate": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        return withDeviceLock(serial, async () => {
          const deg = input.rotation === 0 || input.rotation === 90 || input.rotation === 180 || input.rotation === 270 ? input.rotation : undefined;
          const rotation = await setRotation(serial, deg, bins);
          return { serial, rotation };
        });
      }
      case "appearance": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        return withDeviceLock(serial, async () => {
          const mode = input.appearance === "dark" || input.appearance === "light" ? input.appearance : "dark";
          const applied = await setAppearance(serial, mode, bins);
          return { serial, appearance: applied };
        });
      }
      case "open_url": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        const url = String(input.url ?? "").trim();
        if (!url)
          throw new Error('"url" is required for action="open_url".');
        return withDeviceLock(serial, async () => {
          const output = await openUrl(serial, url, bins);
          return { serial, url, output };
        });
      }
      case "install_apk": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        const paths = Array.isArray(input.apkPaths) ? input.apkPaths.map((p) => String(p).trim()).filter(Boolean) : String(input.apkPath ?? "").trim();
        const grantPermissions = input.grantPermissions === true;
        return withDeviceLock(serial, async () => {
          const output = await installApk(serial, paths, { grantPermissions }, bins);
          return { serial, output };
        });
      }
      case "launch": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        const pkg = String(input.package ?? "").trim();
        const activity = typeof input.activity === "string" ? input.activity : undefined;
        return withDeviceLock(serial, async () => {
          const output = await launchApp(serial, pkg, activity, bins);
          return { serial, package: pkg, output };
        });
      }
      case "stop_app": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        const pkg = String(input.package ?? "").trim();
        return withDeviceLock(serial, async () => {
          const output = await stopApp(serial, pkg, bins);
          return { serial, package: pkg, output };
        });
      }
      case "clear_data": {
        const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
        const pkg = String(input.package ?? "").trim();
        return withDeviceLock(serial, async () => {
          const output = await clearAppData(serial, pkg, bins);
          return { serial, package: pkg, output };
        });
      }
      default:
        throw new Error(`Unsupported android_device action: ${action}`);
    }
  }
  if (tool === "android_input") {
    const action = String(input.action ?? "");
    const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
    return withDeviceLock(serial, async () => {
      if (action === "sequence") {
        const steps = Array.isArray(input.steps) ? input.steps : [];
        if (steps.length === 0)
          throw new Error('"steps" array is required for action="sequence".');
        if (steps.length > 30)
          throw new Error("Maximum 30 steps per sequence.");
        const results = [];
        for (const rawStep of steps) {
          if (!rawStep || typeof rawStep !== "object") {
            throw new Error("Each sequence step must be an object.");
          }
          results.push(await runSingleInputStep(serial, rawStep, ctx, bins));
        }
        return { serial, action: "sequence", results };
      }
      const result = await runSingleInputStep(serial, input, ctx, bins);
      return { serial, ...result };
    });
  }
  if (tool === "android_inspect") {
    const action = String(input.action ?? "layout");
    const serial = await resolveBootedSerial(input.serial, ctx.preferredSerial, bins, bootingAvds);
    return withDeviceLock(serial, async () => {
      switch (action) {
        case "screenshot": {
          const filePath = resolveScreenshotPath(serial, input.filename);
          const [png, size, focus] = await Promise.all([
            screencapPng(serial, bins),
            queryScreenSize(serial, bins),
            queryCurrentFocus(serial, bins)
          ]);
          writeFileSync(filePath, png);
          const width = size?.width ?? (png.length >= 24 ? png.readUInt32BE(16) : 0);
          const height = size?.height ?? (png.length >= 24 ? png.readUInt32BE(20) : 0);
          return { serial, path: filePath, width, height, currentFocus: focus };
        }
        case "layout": {
          const [xml, size, focus] = await Promise.all([
            dumpUiXml(serial, bins),
            queryScreenSize(serial, bins),
            queryCurrentFocus(serial, bins)
          ]);
          const includeAll = input.includeAll === true;
          const maxNodes = typeof input.maxNodes === "number" ? input.maxNodes : 120;
          const flatNodes = parseUiHierarchyXml(xml, {
            includeNonInteractive: includeAll,
            maxNodes,
            screen: size,
            tree: false
          });
          lastLayoutBySerial.set(serial, {
            nodes: flatNodes,
            screen: size,
            capturedAt: Date.now()
          });
          const nodes = input.tree === true ? parseUiHierarchyXml(xml, {
            includeNonInteractive: includeAll,
            maxNodes,
            screen: size,
            tree: true
          }) : flatNodes;
          let annotatedPath = null;
          if (input.annotate === true) {
            const png = await screencapPng(serial, bins);
            const annotated = await annotateScreenshotPng(png, flatNodes);
            const dir = ensureDeviceTempDir(serial);
            annotatedPath = path3.join(dir, `layout-${Date.now()}-${process.pid}-${nextArtifactSeq()}.png`);
            writeFileSync(annotatedPath, annotated);
          }
          return {
            serial,
            currentFocus: focus,
            screen: size,
            nodeCount: flatNodes.length,
            ...annotatedPath ? { annotatedPath } : {},
            nodes
          };
        }
        case "logcat": {
          const lines = typeof input.lines === "number" ? input.lines : 120;
          const filter = typeof input.filter === "string" ? input.filter : undefined;
          const clear = input.clear === true;
          const output = await adbLogcat(serial, { lines, filter, clear }, bins);
          return { serial, lines, output };
        }
        default:
          throw new Error(`Unsupported android_inspect action: ${action}`);
      }
    });
  }
  throw new Error(`Unknown tool: ${tool}`);
}

// src/shared/types.ts
function qualityStreamParams(quality) {
  switch (quality) {
    case "full":
      return { maxSize: 0, maxFps: 30, bitRate: 8000000, jpegQ: 4 };
    case "balanced":
      return { maxSize: 1080, maxFps: 30, bitRate: 4000000, jpegQ: 6 };
    case "fast":
      return { maxSize: 720, maxFps: 15, bitRate: 1500000, jpegQ: 9 };
  }
}
function qualityStreamConfig(quality) {
  return { ...qualityStreamParams(quality), codec: "h264" };
}
var DEFAULT_STREAM_CONFIG = qualityStreamConfig("balanced");
function streamConfigEqual(a, b) {
  return a.maxSize === b.maxSize && a.maxFps === b.maxFps && a.bitRate === b.bitRate && a.codec === b.codec && a.jpegQ === b.jpegQ;
}
function matchingQualityPreset(config) {
  for (const preset of ["full", "balanced", "fast"]) {
    if (streamConfigEqual(config, qualityStreamConfig(preset))) {
      return preset;
    }
  }
  return "custom";
}
function needsScrcpyRestart(prev, next) {
  return prev.maxSize !== next.maxSize || prev.maxFps !== next.maxFps || prev.bitRate !== next.bitRate || prev.codec !== next.codec;
}
var STREAM_CONFIG_KEYS = new Set([
  "maxSize",
  "maxFps",
  "bitRate",
  "codec",
  "jpegQ"
]);
function parseStreamConfigPatch(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }
  const entries = Object.entries(raw);
  if (entries.length === 0) {
    return null;
  }
  let maxSize;
  let maxFps;
  let bitRate;
  let codec;
  let jpegQ;
  for (const [key, value] of entries) {
    if (!STREAM_CONFIG_KEYS.has(key)) {
      return null;
    }
    switch (key) {
      case "maxSize": {
        if (typeof value !== "number" || !Number.isInteger(value) || value !== 0 && (value < 128 || value > 4096)) {
          return null;
        }
        maxSize = value;
        break;
      }
      case "maxFps": {
        if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 120) {
          return null;
        }
        maxFps = value;
        break;
      }
      case "bitRate": {
        if (typeof value !== "number" || !Number.isInteger(value) || value < 1e5 || value > 50000000) {
          return null;
        }
        bitRate = value;
        break;
      }
      case "codec": {
        if (value !== "h264" && value !== "h265") {
          return null;
        }
        codec = value;
        break;
      }
      case "jpegQ": {
        if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 31) {
          return null;
        }
        jpegQ = value;
        break;
      }
    }
  }
  return {
    ...maxSize !== undefined ? { maxSize } : {},
    ...maxFps !== undefined ? { maxFps } : {},
    ...bitRate !== undefined ? { bitRate } : {},
    ...codec !== undefined ? { codec } : {},
    ...jpegQ !== undefined ? { jpegQ } : {}
  };
}

// src/service/scrcpy.ts
import { spawn as spawn3 } from "node:child_process";
import net from "node:net";
var SCRCPY_SERVER_VERSION = "5.0.1";
var AMOTION_ACTION_DOWN = 0;
var AMOTION_ACTION_UP = 1;
var AMOTION_ACTION_MOVE = 2;
var AMOTION_BUTTON_PRIMARY = 1;
var AKEY_ACTION_DOWN = 0;
var AKEY_ACTION_UP = 1;
var CONTROL_MSG_INJECT_KEYCODE = 0;
var CONTROL_MSG_INJECT_TEXT = 1;
var CONTROL_MSG_INJECT_TOUCH_EVENT = 2;
var CONTROL_MSG_INJECT_SCROLL_EVENT = 3;
var CONTROL_MSG_GET_CLIPBOARD = 8;
var CONTROL_MSG_SET_CLIPBOARD = 9;
function encodeTouchEvent(params) {
  const buf = Buffer.allocUnsafe(32);
  const w = Math.max(1, Math.min(65535, Math.round(params.screenWidth)));
  const h = Math.max(1, Math.min(65535, Math.round(params.screenHeight)));
  const x = Math.max(0, Math.min(w - 1, Math.round(params.x)));
  const y = Math.max(0, Math.min(h - 1, Math.round(params.y)));
  const pressure = params.pressure !== undefined ? Math.max(0, Math.min(65535, Math.round(params.pressure * 65535))) : params.action === AMOTION_ACTION_UP ? 0 : 65535;
  buf.writeUInt8(CONTROL_MSG_INJECT_TOUCH_EVENT, 0);
  buf.writeUInt8(params.action, 1);
  buf.writeBigInt64BE(params.pointerId, 2);
  buf.writeInt32BE(x, 10);
  buf.writeInt32BE(y, 14);
  buf.writeUInt16BE(w, 18);
  buf.writeUInt16BE(h, 20);
  buf.writeUInt16BE(pressure, 22);
  buf.writeInt32BE(params.actionButton ?? (params.action === AMOTION_ACTION_MOVE ? 0 : AMOTION_BUTTON_PRIMARY), 24);
  buf.writeInt32BE(params.buttons ?? (params.action === AMOTION_ACTION_UP ? 0 : AMOTION_BUTTON_PRIMARY), 28);
  return buf;
}
function encodeScrollEvent(params) {
  const buf = Buffer.allocUnsafe(21);
  const w = Math.max(1, Math.min(65535, Math.round(params.screenWidth)));
  const h = Math.max(1, Math.min(65535, Math.round(params.screenHeight)));
  const x = Math.max(0, Math.min(w - 1, Math.round(params.x)));
  const y = Math.max(0, Math.min(h - 1, Math.round(params.y)));
  const toFixed16 = (v) => {
    const clamped = Math.max(-1, Math.min(1, v));
    return Math.max(-32768, Math.min(32767, Math.round(clamped * 32767)));
  };
  buf.writeUInt8(CONTROL_MSG_INJECT_SCROLL_EVENT, 0);
  buf.writeInt32BE(x, 1);
  buf.writeInt32BE(y, 5);
  buf.writeUInt16BE(w, 9);
  buf.writeUInt16BE(h, 11);
  buf.writeInt16BE(toFixed16(params.hScroll), 13);
  buf.writeInt16BE(toFixed16(params.vScroll), 15);
  buf.writeInt32BE(params.buttons ?? 0, 17);
  return buf;
}
function encodeKeycodeEvent(params) {
  const buf = Buffer.allocUnsafe(14);
  buf.writeUInt8(CONTROL_MSG_INJECT_KEYCODE, 0);
  buf.writeUInt8(params.action, 1);
  buf.writeInt32BE(params.keycode, 2);
  buf.writeInt32BE(params.repeat ?? 0, 6);
  buf.writeInt32BE(params.metastate ?? 0, 10);
  return buf;
}
function encodeTextEvent(text) {
  const utf8 = Buffer.from(text, "utf8");
  const buf = Buffer.allocUnsafe(5 + utf8.length);
  buf.writeUInt8(CONTROL_MSG_INJECT_TEXT, 0);
  buf.writeUInt32BE(utf8.length, 1);
  utf8.copy(buf, 5);
  return buf;
}
function encodeSetClipboard(text, paste, sequence) {
  const utf8 = Buffer.from(text, "utf8");
  const buf = Buffer.allocUnsafe(14 + utf8.length);
  buf.writeUInt8(CONTROL_MSG_SET_CLIPBOARD, 0);
  buf.writeBigInt64BE(sequence, 1);
  buf.writeUInt8(paste ? 1 : 0, 9);
  buf.writeUInt32BE(utf8.length, 10);
  utf8.copy(buf, 14);
  return buf;
}
function encodeGetClipboard(copyKey = 1) {
  return Buffer.from([CONTROL_MSG_GET_CLIPBOARD, copyKey]);
}
class ScrcpyVideoParser {
  buf = Buffer.alloc(0);
  stage = "dummy";
  deviceName = "";
  codecId = 0;
  push(chunk) {
    this.buf = this.buf.length === 0 ? chunk : Buffer.concat([this.buf, chunk]);
    const out = [];
    while (true) {
      if (this.stage === "dummy") {
        if (this.buf.length < 1)
          break;
        this.buf = this.buf.subarray(1);
        this.stage = "deviceMeta";
      }
      if (this.stage === "deviceMeta") {
        if (this.buf.length < 64)
          break;
        const rawName = this.buf.subarray(0, 64);
        const nul = rawName.indexOf(0);
        this.deviceName = rawName.subarray(0, nul === -1 ? 64 : nul).toString("utf8");
        this.buf = this.buf.subarray(64);
        this.stage = "codecMeta";
      }
      if (this.stage === "codecMeta") {
        if (this.buf.length < 4)
          break;
        this.codecId = this.buf.readUInt32BE(0);
        this.buf = this.buf.subarray(4);
        this.stage = "packets";
      }
      if (this.stage === "packets") {
        if (this.buf.length < 12)
          break;
        const hi = this.buf.readUInt32BE(0);
        const lo = this.buf.readUInt32BE(4);
        const size = this.buf.readInt32BE(8);
        if ((hi & 2147483648) !== 0) {
          this.buf = this.buf.subarray(12);
          out.push({ kind: "session", width: lo, height: size });
          continue;
        }
        if (size < 0 || size > 32 * 1024 * 1024) {
          throw new Error(`Invalid scrcpy frame size: ${size}`);
        }
        if (this.buf.length < 12 + size)
          break;
        const payload = Buffer.from(this.buf.subarray(12, 12 + size));
        this.buf = this.buf.subarray(12 + size);
        const config = (hi & 1073741824) !== 0;
        const keyframe = (hi & 536870912) !== 0;
        const pts = BigInt(hi & 536870911) << 32n | BigInt(lo);
        out.push({ kind: "frame", config, keyframe, pts, payload });
      }
    }
    return out;
  }
  info() {
    return { deviceName: this.deviceName, codecId: this.codecId };
  }
}
var JPEG_SOI = Buffer.from([255, 216]);
var JPEG_EOI = Buffer.from([255, 217]);
var CODEC_ID_H264 = 1748121140;
var CODEC_ID_HEVC = 1748121141;
var H264_AUD = Buffer.from([0, 0, 0, 1, 9, 240]);
var HEVC_AUD = Buffer.from([0, 0, 0, 1, 70, 1, 80]);
var MAX_FFMPEG_STDIN_BYTES = 2 * 1024 * 1024;
function codecAudFor(codecId) {
  if (codecId === CODEC_ID_H264)
    return H264_AUD;
  if (codecId === CODEC_ID_HEVC)
    return HEVC_AUD;
  return null;
}
function parseAvcCodecFromAnnexB(buf) {
  const startPositions = [];
  for (let i = 0;i + 3 <= buf.length; i += 1) {
    if (buf[i] === 0 && buf[i + 1] === 0) {
      if (buf[i + 2] === 1) {
        startPositions.push({ offset: i, scLen: 3 });
        i += 2;
      } else if (i + 3 < buf.length && buf[i + 2] === 0 && buf[i + 3] === 1) {
        startPositions.push({ offset: i, scLen: 4 });
        i += 3;
      }
    }
  }
  for (let idx = 0;idx < startPositions.length; idx += 1) {
    const cur = startPositions[idx];
    const nalStart = cur.offset + cur.scLen;
    const nalEnd = idx + 1 < startPositions.length ? startPositions[idx + 1].offset : buf.length;
    if (nalStart >= nalEnd)
      continue;
    if ((buf[nalStart] & 31) !== 7)
      continue;
    const spsBytes = [];
    let zeros = 0;
    for (let j = nalStart + 1;j < nalEnd && spsBytes.length < 3; j += 1) {
      const b = buf[j];
      if (zeros >= 2 && b === 3) {
        zeros = 0;
        continue;
      }
      spsBytes.push(b);
      zeros = b === 0 ? zeros + 1 : 0;
    }
    if (spsBytes.length < 3)
      return null;
    const hex = (n) => n.toString(16).padStart(2, "0");
    return `avc1.${hex(spsBytes[0])}${hex(spsBytes[1])}${hex(spsBytes[2])}`;
  }
  return null;
}

class JpegFrameSplitter {
  buf = Buffer.alloc(0);
  searchFrom = 2;
  push(chunk) {
    this.buf = this.buf.length === 0 ? chunk : Buffer.concat([this.buf, chunk]);
    const frames = [];
    while (true) {
      if (this.searchFrom === 2) {
        const soi = this.buf.indexOf(JPEG_SOI);
        if (soi === -1) {
          if (this.buf.length > 1)
            this.buf = this.buf.subarray(this.buf.length - 1);
          break;
        }
        if (soi > 0)
          this.buf = this.buf.subarray(soi);
      }
      if (this.buf.length < 4)
        break;
      const eoi = this.buf.indexOf(JPEG_EOI, this.searchFrom);
      if (eoi === -1) {
        this.searchFrom = Math.max(2, this.buf.length - 1);
        break;
      }
      const frame = Buffer.from(this.buf.subarray(0, eoi + 2));
      this.buf = this.buf.subarray(eoi + 2);
      this.searchFrom = 2;
      frames.push(frame);
    }
    return frames;
  }
}

class FfmpegPacketFeeder {
  needKeyframe = true;
  sentConfigForDecoder = false;
  configHeader = null;
  resetForDecoder(configHeader, waitForKeyframe = true, alreadySentConfig = false) {
    this.needKeyframe = waitForKeyframe;
    this.sentConfigForDecoder = alreadySentConfig;
    this.configHeader = configHeader;
  }
  requireKeyframe() {
    this.needKeyframe = true;
  }
  setConfigHeader(payload) {
    this.configHeader = payload;
  }
  feed(stdin, pkt, codecId) {
    if (pkt.config) {
      this.configHeader = pkt.payload;
      this.sentConfigForDecoder = true;
      stdin.write(pkt.payload);
      return true;
    }
    if (stdin.writableLength > MAX_FFMPEG_STDIN_BYTES) {
      this.needKeyframe = true;
      this.sentConfigForDecoder = false;
      return false;
    }
    if (this.needKeyframe) {
      if (!pkt.keyframe)
        return false;
      this.needKeyframe = false;
    }
    if (!this.sentConfigForDecoder && this.configHeader) {
      stdin.write(this.configHeader);
      this.sentConfigForDecoder = true;
    }
    stdin.write(pkt.payload);
    const aud = codecAudFor(codecId);
    if (aud) {
      stdin.write(aud);
    }
    return true;
  }
}
async function allocateFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close((err) => {
        if (err)
          reject(err);
        else
          resolve(port);
      });
    });
  });
}
var SOCKET_RETRY_DELAYS_MS = [15, 25, 40, 60, 80];
async function connectVideoSocketWithDummyRetry(port, timeoutMs, shouldAbort) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  let attempt = 0;
  while (Date.now() < deadline && !shouldAbort?.()) {
    try {
      const remaining = Math.max(1, deadline - Date.now());
      const result = await new Promise((resolve, reject) => {
        const s = net.createConnection({ host: "127.0.0.1", port });
        let settled = false;
        const cleanup = () => {
          clearTimeout(attemptTimer);
          if (abortCheckTimer)
            clearInterval(abortCheckTimer);
          s.off("error", finishErr);
          s.off("close", onClose);
          s.off("data", onData);
        };
        const finishErr = (err) => {
          if (settled)
            return;
          settled = true;
          cleanup();
          s.destroy();
          reject(err);
        };
        const onClose = () => {
          finishErr(new Error("adb forward closed before scrcpy-server dummy byte"));
        };
        const onData = (chunk) => {
          if (settled)
            return;
          settled = true;
          cleanup();
          s.setNoDelay(true);
          resolve({ sock: s, initialChunk: chunk });
        };
        const attemptTimer = setTimeout(() => {
          finishErr(new Error(`Timed out waiting for scrcpy video socket on port ${port}`));
        }, remaining);
        const abortCheckTimer = shouldAbort ? setInterval(() => {
          if (shouldAbort()) {
            finishErr(new Error(`Aborted waiting for scrcpy video socket on port ${port}`));
          }
        }, 25) : null;
        abortCheckTimer?.unref();
        s.once("error", finishErr);
        s.once("close", onClose);
        s.once("data", onData);
      });
      return result;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (shouldAbort?.())
        break;
      const delay = SOCKET_RETRY_DELAYS_MS[Math.min(attempt, SOCKET_RETRY_DELAYS_MS.length - 1)];
      attempt += 1;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr ?? new Error(`Timed out waiting for scrcpy video socket on port ${port}`);
}
async function connectSocketWithRetry(port, timeoutMs, shouldAbort) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  let attempt = 0;
  while (Date.now() < deadline && !shouldAbort?.()) {
    try {
      const remaining = Math.max(1, deadline - Date.now());
      const sock = await new Promise((resolve, reject) => {
        const s = net.createConnection({ host: "127.0.0.1", port });
        let settled = false;
        const cleanup = () => {
          clearTimeout(attemptTimer);
          if (abortCheckTimer)
            clearInterval(abortCheckTimer);
          s.off("error", onErr);
          s.off("close", onClose);
          s.off("connect", onConnect);
        };
        const onErr = (err) => {
          if (settled)
            return;
          settled = true;
          cleanup();
          s.destroy();
          reject(err);
        };
        const onClose = () => {
          onErr(new Error(`adb forward closed while connecting to port ${port}`));
        };
        const onConnect = () => {
          if (settled)
            return;
          settled = true;
          cleanup();
          s.setNoDelay(true);
          resolve(s);
        };
        const attemptTimer = setTimeout(() => {
          onErr(new Error(`Timed out connecting to scrcpy forward port ${port}`));
        }, remaining);
        const abortCheckTimer = shouldAbort ? setInterval(() => {
          if (shouldAbort()) {
            onErr(new Error(`Aborted connecting to scrcpy forward port ${port}`));
          }
        }, 25) : null;
        abortCheckTimer?.unref();
        s.once("error", onErr);
        s.once("close", onClose);
        s.once("connect", onConnect);
      });
      return sock;
    } catch (err) {
      lastErr = err instanceof Error ? err : new Error(String(err));
      if (shouldAbort?.())
        break;
      const delay = SOCKET_RETRY_DELAYS_MS[Math.min(attempt, SOCKET_RETRY_DELAYS_MS.length - 1)];
      attempt += 1;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr ?? new Error(`Timed out connecting to scrcpy forward port ${port}`);
}

class ScrcpySession {
  serial;
  maxSize;
  maxFps;
  bitRate;
  jpegQ;
  codec;
  codecOptions;
  lazyFfmpeg;
  skipPush;
  onJarPushed;
  onJarInvalidated;
  execTextFn;
  spawnFn;
  bins;
  callbacks;
  serverProc = null;
  ffmpegProc = null;
  videoSock = null;
  controlSock = null;
  localPort = 0;
  closed = false;
  streamWidth = 0;
  streamHeight = 0;
  controlReadBuf = Buffer.alloc(0);
  clipboardWaiters = [];
  latestClipboard = null;
  configHeader = null;
  codecId = CODEC_ID_H264;
  packetFeeder = new FfmpegPacketFeeder;
  stopPromise = null;
  forwardCleanupPromise = null;
  constructor(serial, maxSizeOrOpts, callbacks, bins = resolveBinaries()) {
    this.serial = serial;
    const opts = typeof maxSizeOrOpts === "number" ? { maxSize: maxSizeOrOpts } : maxSizeOrOpts;
    this.maxSize = opts.maxSize;
    this.maxFps = opts.maxFps ?? 30;
    this.bitRate = opts.bitRate ?? 4000000;
    this.jpegQ = opts.jpegQ ?? 5;
    this.codec = opts.codec ?? "h264";
    this.codecOptions = opts.codecOptions;
    this.lazyFfmpeg = opts.lazyFfmpeg ?? false;
    this.skipPush = opts.skipPush ?? false;
    this.onJarPushed = opts.onJarPushed;
    this.onJarInvalidated = opts.onJarInvalidated;
    this.execTextFn = opts.deps?.execText ?? execText;
    this.spawnFn = opts.deps?.spawn ?? spawn3;
    this.callbacks = callbacks;
    this.bins = bins;
  }
  dimensions() {
    return { width: this.streamWidth, height: this.streamHeight };
  }
  currentCodecId() {
    return this.codecId;
  }
  getJpegQ() {
    return this.jpegQ;
  }
  async pushServerJar() {
    if (!this.bins.adb || !this.bins.scrcpyServer) {
      throw new Error("adb and scrcpy-server are required for scrcpy streaming.");
    }
    const pushRes = await this.execTextFn(this.bins.adb, ["-s", this.serial, "push", this.bins.scrcpyServer, "/data/local/tmp/scrcpy-server.jar"], { timeoutMs: 15000 });
    if (pushRes.code !== 0) {
      throw new Error(pushRes.stderr.trim() || "Failed to push scrcpy-server.jar");
    }
    if (!this.closed) {
      this.onJarPushed?.();
    }
  }
  async launchAndConnect() {
    if (!this.bins.adb) {
      throw new Error("adb is required for scrcpy streaming.");
    }
    const scid = Math.floor(Math.random() * 2147483647);
    const scidHex = scid.toString(16).padStart(8, "0");
    const port = await allocateFreePort();
    if (this.closed)
      return;
    const fwdRes = await this.execTextFn(this.bins.adb, ["-s", this.serial, "forward", `tcp:${port}`, `localabstract:scrcpy_${scidHex}`], { timeoutMs: 5000 });
    if (fwdRes.code !== 0) {
      throw new Error(fwdRes.stderr.trim() || "adb forward failed");
    }
    this.localPort = port;
    if (this.closed) {
      await this.execTextFn(this.bins.adb, ["-s", this.serial, "forward", "--remove", `tcp:${port}`], {
        timeoutMs: 2000
      }).catch(() => {
        return;
      });
      this.localPort = 0;
      return;
    }
    const serverArgs = [
      "-s",
      this.serial,
      "shell",
      `CLASSPATH=/data/local/tmp/scrcpy-server.jar`,
      "app_process",
      "/",
      "com.genymobile.scrcpy.Server",
      SCRCPY_SERVER_VERSION,
      `scid=${scidHex}`,
      "tunnel_forward=true",
      "video=true",
      "audio=false",
      "control=true",
      `video_codec=${this.codec}`,
      `max_size=${this.maxSize}`,
      `max_fps=${this.maxFps}`,
      `video_bit_rate=${this.bitRate}`,
      ...this.codecOptions ? [`video_codec_options=${this.codecOptions}`] : [],
      "send_dummy_byte=true",
      "send_device_meta=true",
      "send_stream_meta=true",
      "send_frame_meta=true",
      "stay_awake=false",
      "power_on=false",
      "cleanup=false"
    ];
    const proc = this.spawnFn(this.bins.adb, serverArgs, { stdio: ["pipe", "pipe", "pipe"] });
    this.serverProc = proc;
    let outputTail = "";
    let connected = false;
    let exitedEarly = false;
    let exitCodeEarly = null;
    let spawnError = null;
    const appendOutput = (d) => {
      outputTail = (outputTail + d.toString("utf8")).slice(-1000);
    };
    proc.stdout.on("data", appendOutput);
    proc.stderr.on("data", appendOutput);
    const onProcError = (err) => {
      if (!connected) {
        spawnError = err;
        exitedEarly = true;
        return;
      }
      if (!this.closed && this.serverProc === proc) {
        this.callbacks.onError?.(err);
        this.stop();
      }
    };
    const onProcExit = (code) => {
      if (!connected) {
        exitCodeEarly = code;
        exitedEarly = true;
        return;
      }
      if (!this.closed && this.serverProc === proc) {
        this.callbacks.onError?.(new Error(outputTail.trim() || `scrcpy-server exited (${code ?? "signal"})`));
        this.stop();
      }
    };
    proc.on("error", onProcError);
    proc.on("exit", onProcExit);
    let videoSock = null;
    let controlSock = null;
    try {
      const videoRes = await connectVideoSocketWithDummyRetry(port, 6000, () => this.closed || exitedEarly);
      videoSock = videoRes.sock;
      if (this.closed) {
        videoSock.destroy();
        return;
      }
      if (exitedEarly) {
        throw spawnError ?? new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? "signal"})`);
      }
      controlSock = await connectSocketWithRetry(port, 3000, () => this.closed || exitedEarly);
      if (this.closed) {
        videoSock.destroy();
        controlSock.destroy();
        return;
      }
      if (exitedEarly) {
        throw spawnError ?? new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? "signal"})`);
      }
      connected = true;
      this.videoSock = videoSock;
      this.controlSock = controlSock;
      this.wireControlReader(controlSock);
      this.wireVideoReader(videoSock, videoRes.initialChunk);
    } catch (err) {
      proc.off("error", onProcError);
      proc.off("exit", onProcExit);
      if (proc.exitCode === null && proc.signalCode === null) {
        try {
          proc.kill("SIGKILL");
        } catch {}
      }
      if (this.serverProc === proc) {
        this.serverProc = null;
      }
      if (videoSock && !videoSock.destroyed)
        videoSock.destroy();
      if (controlSock && !controlSock.destroyed)
        controlSock.destroy();
      if (this.localPort === port && this.bins.adb) {
        this.localPort = 0;
        this.execTextFn(this.bins.adb, ["-s", this.serial, "forward", "--remove", `tcp:${port}`], { timeoutMs: 2000 }).catch(() => {
          return;
        });
      }
      if (exitedEarly) {
        throw spawnError ?? new Error(outputTail.trim() || `scrcpy-server exited (${exitCodeEarly ?? "signal"})`);
      }
      throw err;
    }
  }
  async start() {
    if (!this.bins.adb || !this.bins.scrcpyServer) {
      throw new Error("adb and scrcpy-server are required for scrcpy streaming.");
    }
    if (!this.lazyFfmpeg && !this.bins.ffmpeg) {
      throw new Error("ffmpeg is required for non-lazy scrcpy JPEG decoding.");
    }
    if (!this.skipPush) {
      await this.pushServerJar();
      if (this.closed)
        return;
      await this.launchAndConnect();
      return;
    }
    try {
      await this.launchAndConnect();
    } catch {
      if (this.closed)
        return;
      this.onJarInvalidated?.();
      await this.pushServerJar();
      if (this.closed)
        return;
      await this.launchAndConnect();
    }
  }
  startDecoderWithReplay(replayPackets, options) {
    const hasReplay = Boolean(replayPackets && replayPackets.length > 0);
    const proc = this.restartDecoder(this.streamWidth, this.streamHeight, {
      waitForKeyframe: !hasReplay,
      alreadySentConfig: hasReplay
    });
    if (!proc)
      return false;
    if (hasReplay && replayPackets) {
      for (const rp of replayPackets) {
        this.packetFeeder.feed(proc.stdin, { kind: "frame", config: false, keyframe: rp.keyframe, pts: 0n, payload: rp.raw }, this.codecId);
      }
      if (options?.overflowed) {
        this.packetFeeder.requireKeyframe();
      }
    }
    return true;
  }
  ensureDecoder(replayPackets, options) {
    if (this.closed || !this.bins.ffmpeg || this.streamWidth <= 0 || this.streamHeight <= 0) {
      return false;
    }
    if (this.ffmpegProc)
      return true;
    return this.startDecoderWithReplay(replayPackets, options);
  }
  setJpegQuality(jpegQ, replayPackets, options) {
    this.jpegQ = jpegQ;
    if (this.closed || !this.bins.ffmpeg || this.streamWidth <= 0 || this.streamHeight <= 0 || this.ffmpegProc === null) {
      return false;
    }
    return this.startDecoderWithReplay(replayPackets, options);
  }
  stopDecoder() {
    const proc = this.ffmpegProc;
    this.ffmpegProc = null;
    if (proc) {
      try {
        proc.stdin.end();
        proc.kill("SIGKILL");
      } catch {}
    }
  }
  restartDecoder(width, height, feederOpts) {
    this.stopDecoder();
    if (this.closed || !this.bins.ffmpeg)
      return null;
    const decW = width;
    const decH = height;
    const inputFormat = this.codecId === CODEC_ID_HEVC || this.codec === "h265" ? "hevc" : "h264";
    const proc = this.spawnFn(this.bins.ffmpeg, [
      "-v",
      "error",
      "-flags",
      "low_delay",
      "-probesize",
      "4096",
      "-analyzeduration",
      "100000",
      "-threads",
      "1",
      "-f",
      inputFormat,
      "-i",
      "pipe:0",
      "-threads",
      "1",
      "-thread_type",
      "slice",
      "-vf",
      "scale=in_range=auto:out_range=full:in_color_matrix=auto:out_color_matrix=bt601,format=yuvj420p",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-q:v",
      String(this.jpegQ),
      "-flush_packets",
      "1",
      "pipe:1"
    ], { stdio: ["pipe", "pipe", "pipe"] });
    this.ffmpegProc = proc;
    this.packetFeeder.resetForDecoder(this.configHeader, feederOpts?.waitForKeyframe ?? true, feederOpts?.alreadySentConfig ?? false);
    const splitter = new JpegFrameSplitter;
    let stderrTail = "";
    proc.stderr.on("data", (d) => {
      stderrTail = (stderrTail + d.toString("utf8")).slice(-1000);
    });
    proc.stdout.on("data", (chunk) => {
      if (this.closed || this.ffmpegProc !== proc)
        return;
      for (const jpeg of splitter.push(chunk)) {
        if (this.closed || this.ffmpegProc !== proc)
          return;
        this.callbacks.onFrame({
          jpeg,
          width: decW,
          height: decH
        });
      }
    });
    proc.stdin.on("error", () => {});
    proc.on("error", (err) => {
      if (this.ffmpegProc === proc) {
        this.ffmpegProc = null;
        if (!this.closed)
          this.callbacks.onError?.(err);
      }
    });
    proc.on("exit", (code, signal) => {
      if (this.ffmpegProc !== proc)
        return;
      this.ffmpegProc = null;
      if (!this.closed && code !== 0) {
        this.callbacks.onError?.(new Error(stderrTail.trim() || `ffmpeg exited (${code ?? signal ?? "unknown"})`));
      }
    });
    return proc;
  }
  wireVideoReader(sock, initialChunk) {
    const parser = new ScrcpyVideoParser;
    const handleChunk = (chunk) => {
      if (this.closed)
        return;
      try {
        const packets = parser.push(chunk);
        const parsedCodecId = parser.info().codecId;
        if (parsedCodecId) {
          this.codecId = parsedCodecId;
        }
        for (const pkt of packets) {
          if (pkt.kind === "session") {
            const changed = pkt.width !== this.streamWidth || pkt.height !== this.streamHeight;
            const hadDecoder = this.ffmpegProc !== null;
            this.streamWidth = pkt.width;
            this.streamHeight = pkt.height;
            if (changed) {
              this.configHeader = null;
            }
            if (hadDecoder && changed || !this.lazyFfmpeg && (!hadDecoder || changed)) {
              this.restartDecoder(pkt.width, pkt.height);
            }
            this.callbacks.onSession?.({
              width: pkt.width,
              height: pkt.height,
              codecId: this.codecId
            });
          } else {
            if (pkt.config) {
              this.configHeader = pkt.payload;
              this.packetFeeder.setConfigHeader(pkt.payload);
            }
            this.callbacks.onVideoPacket?.({
              config: pkt.config,
              keyframe: pkt.keyframe,
              pts: pkt.pts,
              payload: pkt.payload,
              codecId: this.codecId,
              width: this.streamWidth,
              height: this.streamHeight
            });
            let dec = this.ffmpegProc;
            if (!dec && !this.lazyFfmpeg && this.streamWidth > 0 && this.streamHeight > 0) {
              dec = this.restartDecoder(this.streamWidth, this.streamHeight);
            }
            if (dec) {
              this.packetFeeder.feed(dec.stdin, pkt, this.codecId);
            }
          }
        }
      } catch (err) {
        this.callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
        this.stop();
      }
    };
    if (initialChunk && initialChunk.length > 0) {
      handleChunk(initialChunk);
    }
    sock.on("data", handleChunk);
    sock.on("error", (err) => {
      if (!this.closed)
        this.callbacks.onError?.(err);
    });
    sock.on("close", () => {
      if (!this.closed)
        this.stop();
    });
  }
  wireControlReader(sock) {
    sock.on("data", (chunk) => {
      this.controlReadBuf = this.controlReadBuf.length === 0 ? chunk : Buffer.concat([this.controlReadBuf, chunk]);
      while (this.controlReadBuf.length >= 1) {
        const type = this.controlReadBuf.readUInt8(0);
        if (type === 0) {
          if (this.controlReadBuf.length < 5)
            break;
          const len = this.controlReadBuf.readUInt32BE(1);
          if (this.controlReadBuf.length < 5 + len)
            break;
          const text = this.controlReadBuf.subarray(5, 5 + len).toString("utf8");
          this.controlReadBuf = this.controlReadBuf.subarray(5 + len);
          this.latestClipboard = text;
          this.callbacks.onClipboard?.(text);
          while (this.clipboardWaiters.length > 0) {
            const w = this.clipboardWaiters.shift();
            w?.(text);
          }
        } else if (type === 1) {
          if (this.controlReadBuf.length < 9)
            break;
          this.controlReadBuf = this.controlReadBuf.subarray(9);
        } else if (type === 2) {
          if (this.controlReadBuf.length < 5)
            break;
          const size = this.controlReadBuf.readUInt16BE(3);
          if (this.controlReadBuf.length < 5 + size)
            break;
          this.controlReadBuf = this.controlReadBuf.subarray(5 + size);
        } else {
          this.controlReadBuf = Buffer.alloc(0);
          break;
        }
      }
    });
    sock.on("error", () => {});
  }
  sendControl(buf) {
    if (this.closed || !this.controlSock || this.controlSock.destroyed)
      return false;
    try {
      this.controlSock.write(buf);
      return true;
    } catch {
      return false;
    }
  }
  async fetchClipboard(timeoutMs = 800) {
    if (this.closed || !this.controlSock || this.controlSock.destroyed)
      return this.latestClipboard;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        const idx = this.clipboardWaiters.indexOf(onClip);
        if (idx !== -1)
          this.clipboardWaiters.splice(idx, 1);
        resolve(this.latestClipboard);
      }, timeoutMs);
      const onClip = (text) => {
        clearTimeout(timer);
        resolve(text);
      };
      this.clipboardWaiters.push(onClip);
      this.sendControl(encodeGetClipboard(1));
    });
  }
  stop(options) {
    if (!this.stopPromise) {
      this.closed = true;
      this.stopPromise = this.stopInternal(options);
    }
    if (options?.waitForForwardCleanup !== false) {
      return this.stopPromise.then(() => this.forwardCleanupPromise ?? undefined);
    }
    return this.stopPromise;
  }
  async stopInternal(options) {
    try {
      this.videoSock?.destroy();
    } catch {}
    try {
      this.controlSock?.destroy();
    } catch {}
    this.stopDecoder();
    const proc = this.serverProc;
    if (proc && proc.exitCode === null && proc.signalCode === null) {
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try {
            proc.kill("SIGKILL");
          } catch {}
          resolve();
        }, 400);
        proc.once("exit", () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
    if (this.localPort > 0 && this.bins.adb) {
      const cleanup = this.execTextFn(this.bins.adb, ["-s", this.serial, "forward", "--remove", `tcp:${this.localPort}`], { timeoutMs: 2000 }).then(() => {
        return;
      }, () => {
        return;
      });
      this.forwardCleanupPromise = cleanup;
      if (options?.waitForForwardCleanup !== false) {
        await cleanup;
      }
    }
    this.callbacks.onClose?.();
  }
}

// src/service/input.ts
var KEYCODE_HOME = 3;
var KEYCODE_BACK = 4;
var KEYCODE_POWER = 26;
var KEYCODE_VOLUME_UP = 24;
var KEYCODE_VOLUME_DOWN = 25;
var KEYCODE_APP_SWITCH = 187;
var KEYCODE_DEL2 = 67;
var KEYCODE_FORWARD_DEL = 112;
var KEYCODE_ENTER2 = 66;
var KEYCODE_TAB = 61;
var KEYCODE_ESCAPE = 111;
var KEYCODE_SPACE = 62;
var KEYCODE_DPAD_UP = 19;
var KEYCODE_DPAD_DOWN = 20;
var KEYCODE_DPAD_LEFT = 21;
var KEYCODE_DPAD_RIGHT = 22;
var KEYCODE_MOVE_HOME = 122;
var KEYCODE_MOVE_END2 = 123;
var KEYCODE_PAGE_UP = 92;
var KEYCODE_PAGE_DOWN = 93;
var KEYCODE_COPY = 278;
var AMETA_SHIFT_ON = 1;
var AMETA_ALT_ON = 2;
var AMETA_CTRL_ON = 4096;
var AMETA_META_ON = 65536;
function androidMetaState(mod) {
  let state = 0;
  if (mod.shift)
    state |= AMETA_SHIFT_ON;
  if (mod.alt)
    state |= AMETA_ALT_ON;
  if (mod.ctrl)
    state |= AMETA_CTRL_ON;
  if (mod.meta)
    state |= AMETA_META_ON;
  return state;
}
function mapWebKeyToAndroidKeycode(ev) {
  switch (ev.key) {
    case "Backspace":
      return KEYCODE_DEL2;
    case "Delete":
      return KEYCODE_FORWARD_DEL;
    case "Enter":
      return KEYCODE_ENTER2;
    case "Tab":
      return KEYCODE_TAB;
    case "Escape":
      return KEYCODE_ESCAPE;
    case " ":
      return KEYCODE_SPACE;
    case "ArrowUp":
      return KEYCODE_DPAD_UP;
    case "ArrowDown":
      return KEYCODE_DPAD_DOWN;
    case "ArrowLeft":
      return KEYCODE_DPAD_LEFT;
    case "ArrowRight":
      return KEYCODE_DPAD_RIGHT;
    case "Home":
      return KEYCODE_MOVE_HOME;
    case "End":
      return KEYCODE_MOVE_END2;
    case "PageUp":
      return KEYCODE_PAGE_UP;
    case "PageDown":
      return KEYCODE_PAGE_DOWN;
    case "BrowserBack":
    case "GoBack":
      return KEYCODE_BACK;
    default:
      break;
  }
  if (/^Key([A-Z])$/.test(ev.code)) {
    const ch = ev.code.charCodeAt(3);
    return 29 + (ch - 65);
  }
  if (/^Digit([0-9])$/.test(ev.code)) {
    const ch = ev.code.charCodeAt(5);
    return 7 + (ch - 48);
  }
  return null;
}
function isAsciiPrintable(text) {
  for (let i = 0;i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 32 || code > 126)
      return false;
  }
  return text.length > 0;
}

class DeviceInputState {
  touching = false;
  lastX = 0;
  lastY = 0;
  lastCopyAt = 0;
  resetTouch(session, screenW, screenH) {
    if (!this.touching)
      return;
    this.touching = false;
    if (session && screenW > 0 && screenH > 0) {
      session.sendControl(encodeTouchEvent({
        action: AMOTION_ACTION_UP,
        pointerId: 1n,
        x: this.lastX,
        y: this.lastY,
        screenWidth: screenW,
        screenHeight: screenH
      }));
    }
  }
}
function rescaleEventsIfSameOrientation(events, srcW, srcH, dstW, dstH) {
  if (srcW <= 0 || srcH <= 0 || dstW <= 0 || dstH <= 0)
    return { ok: false };
  if (srcW === dstW && srcH === dstH)
    return { ok: true, events };
  if (srcW > srcH !== dstW > dstH)
    return { ok: false };
  const mapped = events.map((ev) => {
    if (ev.type === "pointer" || ev.type === "wheel") {
      return {
        ...ev,
        x: Math.max(0, Math.min(dstW - 1, Math.round(ev.x / srcW * dstW))),
        y: Math.max(0, Math.min(dstH - 1, Math.round(ev.y / srcH * dstH)))
      };
    }
    return ev;
  });
  return { ok: true, events: mapped };
}
async function dispatchSurfaceEvents(params) {
  const { events, session, serial, screenWidth, screenHeight, state } = params;
  const w = Math.max(1, screenWidth);
  const h = Math.max(1, screenHeight);
  for (const ev of events) {
    if (ev.type === "pointer") {
      const x = Math.max(0, Math.min(w - 1, Math.round(ev.x)));
      const y = Math.max(0, Math.min(h - 1, Math.round(ev.y)));
      state.lastX = x;
      state.lastY = y;
      if (ev.action === "down") {
        if (ev.button !== 0 && (ev.buttons & 1) === 0)
          continue;
        state.touching = true;
        if (session) {
          session.sendControl(encodeTouchEvent({
            action: AMOTION_ACTION_DOWN,
            pointerId: 1n,
            x,
            y,
            screenWidth: w,
            screenHeight: h
          }));
        }
      } else if (ev.action === "move") {
        if (!state.touching)
          continue;
        if (session) {
          session.sendControl(encodeTouchEvent({
            action: AMOTION_ACTION_MOVE,
            pointerId: 1n,
            x,
            y,
            screenWidth: w,
            screenHeight: h
          }));
        }
      } else if (ev.action === "up") {
        if (!state.touching)
          continue;
        state.touching = false;
        if (session) {
          session.sendControl(encodeTouchEvent({
            action: AMOTION_ACTION_UP,
            pointerId: 1n,
            x,
            y,
            screenWidth: w,
            screenHeight: h
          }));
        }
      }
      continue;
    }
    if (ev.type === "wheel") {
      const x = Math.max(0, Math.min(w - 1, Math.round(ev.x)));
      const y = Math.max(0, Math.min(h - 1, Math.round(ev.y)));
      const hScroll = Math.max(-1, Math.min(1, -ev.deltaX / 120));
      const vScroll = Math.max(-1, Math.min(1, -ev.deltaY / 120));
      if (session) {
        session.sendControl(encodeScrollEvent({
          x,
          y,
          screenWidth: w,
          screenHeight: h,
          hScroll,
          vScroll
        }));
      }
      continue;
    }
    if (ev.type === "text") {
      if (!ev.text)
        continue;
      if (session) {
        if (isAsciiPrintable(ev.text) && !ev.text.includes(`
`) && ev.text.length <= 200) {
          session.sendControl(encodeTextEvent(ev.text));
        } else {
          session.sendControl(encodeSetClipboard(ev.text, true, BigInt(Date.now())));
        }
      } else {
        await adbText(serial, ev.text);
      }
      continue;
    }
    if (ev.type === "key") {
      const hasShortcutMod = ev.modifiers.ctrl || ev.modifiers.meta;
      const lower = ev.key.toLowerCase();
      if (ev.action === "down" && hasShortcutMod && lower === "c") {
        state.lastCopyAt = Date.now();
        if (session) {
          session.sendControl(encodeKeycodeEvent({ action: AKEY_ACTION_DOWN, keycode: KEYCODE_COPY }));
          session.sendControl(encodeKeycodeEvent({ action: AKEY_ACTION_UP, keycode: KEYCODE_COPY }));
        } else {
          await adbKey(serial, KEYCODE_COPY);
        }
        continue;
      }
      const keycode = mapWebKeyToAndroidKeycode(ev);
      if (keycode === null)
        continue;
      const isSpecialNav = keycode === KEYCODE_DEL2 || keycode === KEYCODE_FORWARD_DEL || keycode === KEYCODE_ENTER2 || keycode === KEYCODE_TAB || keycode === KEYCODE_ESCAPE || keycode === KEYCODE_DPAD_UP || keycode === KEYCODE_DPAD_DOWN || keycode === KEYCODE_DPAD_LEFT || keycode === KEYCODE_DPAD_RIGHT || keycode === KEYCODE_MOVE_HOME || keycode === KEYCODE_MOVE_END2 || keycode === KEYCODE_PAGE_UP || keycode === KEYCODE_PAGE_DOWN || keycode === KEYCODE_BACK;
      if (!isSpecialNav && !hasShortcutMod && !ev.modifiers.alt) {
        continue;
      }
      if (session) {
        session.sendControl(encodeKeycodeEvent({
          action: ev.action === "down" ? AKEY_ACTION_DOWN : AKEY_ACTION_UP,
          keycode,
          metastate: androidMetaState(ev.modifiers)
        }));
      } else if (ev.action === "down") {
        await adbKey(serial, keycode);
      }
    }
  }
}
async function injectAndroidKey(serial, keycode, session) {
  if (session) {
    const okDown = session.sendControl(encodeKeycodeEvent({ action: AKEY_ACTION_DOWN, keycode }));
    const okUp = session.sendControl(encodeKeycodeEvent({ action: AKEY_ACTION_UP, keycode }));
    if (okDown && okUp)
      return;
  }
  await adbKey(serial, keycode);
}

// src/service/status.ts
function fnv1aHex6(input) {
  let hash = 2166136261;
  for (let i = 0;i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 6);
}
function statusActionId(kind, target) {
  const slug = target.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 22).replace(/-+$/g, "");
  const hash = fnv1aHex6(target);
  return slug ? `${kind}-${slug}-${hash}` : `${kind}-${hash}`;
}
function resolveStatusAction(actionId, devices) {
  for (const d of devices) {
    if (d.avdName && statusActionId("boot", d.avdName) === actionId) {
      return { kind: "boot", avdName: d.avdName };
    }
    if (d.serial && statusActionId("shutdown", d.serial) === actionId) {
      return { kind: "shutdown", serial: d.serial };
    }
  }
  return null;
}
function clampText(raw, maxLen, fallback = "-") {
  const trimmed = raw.trim() || fallback;
  return trimmed.length <= maxLen ? trimmed : `${trimmed.slice(0, Math.max(1, maxLen - 1))}…`;
}
function buildStatusView(state) {
  const rows = [];
  if (!state.toolsAvailable.adb) {
    rows.push({
      kind: "note",
      id: "missing-adb",
      tone: "error",
      text: "adb not found. Set ANDROID_HOME or install Android platform-tools."
    });
    return { rows };
  }
  const active = state.active;
  if (active) {
    const dot = active.state === "booted" ? "success" : active.state === "booting" ? "info" : active.state === "unauthorized" ? "warning" : "muted";
    const actions = [];
    if (active.state === "off" && active.avdName) {
      actions.push({
        kind: "button",
        id: statusActionId("boot", active.avdName),
        label: "Boot",
        variant: "outline"
      });
    } else if (canStopOrDisconnectDevice(active) && active.serial) {
      actions.push({
        kind: "button",
        id: statusActionId("shutdown", active.serial),
        label: active.kind === "emulator" ? "Power off" : "Disconnect",
        variant: "outline",
        ...active.kind === "emulator" ? { confirm: "Power off?" } : {}
      });
    }
    const rawValue = active.state === "booted" ? active.apiLevel ? `API ${active.apiLevel}` : "booted" : active.apiLevel ? `${active.state} · API ${active.apiLevel}` : active.state;
    const detailParts = [
      active.label,
      active.apiLevel ? `API ${active.apiLevel}` : null,
      active.screenWidth && active.screenHeight ? `${active.screenWidth}×${active.screenHeight}` : null,
      active.state
    ].filter(Boolean);
    rows.push({
      kind: "line",
      id: "active-device",
      label: clampText(active.avdName ?? active.model ?? active.label, GUEST_STATUS_CONTROL_LABEL_MAX, "Android device"),
      dot,
      value: clampText(rawValue, GUEST_STATUS_CONTROL_VALUE_MAX),
      tooltip: clampText(detailParts.join(" · "), GUEST_STATUS_VIEW_TEXT_MAX),
      ...actions.length > 0 ? { actions } : {}
    });
  } else {
    rows.push({
      kind: "note",
      id: "no-device",
      tone: "muted",
      text: state.devices.length === 0 ? "No AVDs or ADB devices found." : "Pick a device in the Android Simulator panel."
    });
  }
  if (active?.state === "booted") {
    const streamValue = state.stream.running ? state.stream.width > 0 && state.stream.height > 0 ? `${state.stream.width}×${state.stream.height} · ${Math.round(state.stream.fps)}fps` : `${Math.round(state.stream.fps)} fps` : "idle";
    rows.push({
      kind: "line",
      id: "stream",
      label: state.stream.running ? `Stream · ${state.stream.mode}` : "Stream",
      dot: state.stream.running ? state.agentActive ? "info" : "success" : "muted",
      value: clampText(streamValue, GUEST_STATUS_CONTROL_VALUE_MAX),
      ...state.stream.running ? {
        tooltip: clampText(`${state.stream.mode} · ${state.stream.width}×${state.stream.height} · ${state.stream.fps} fps`, GUEST_STATUS_VIEW_TEXT_MAX)
      } : {},
      ...state.agentActive ? { badge: { label: "Agent active", tone: "info" } } : {}
    });
  }
  const streamError = state.stream.error?.trim();
  if (streamError) {
    rows.push({
      kind: "note",
      id: "stream-error",
      tone: "warning",
      text: clampText(streamError, GUEST_STATUS_VIEW_NOTE_MAX)
    });
  }
  const bootedCount = state.devices.filter((d) => d.state === "booted").length;
  if (bootedCount > 1) {
    rows.push({
      kind: "line",
      id: "other-booted",
      label: "Connected",
      value: `${bootedCount} online`,
      dot: "info"
    });
  }
  return { rows };
}

// src/service/stream.ts
import { statSync } from "node:fs";
import { deflateSync } from "node:zlib";
var MAX_GOP_RAW_BYTES = 4 * 1024 * 1024;
var DEFAULT_AVC_CODEC = "avc1.42e01f";

class H264GopAccumulator {
  nextVideoSeq = 0;
  decoderResetSeq = 1;
  basePts = null;
  configHeader = null;
  codecString = null;
  codecId = CODEC_ID_H264;
  width = 0;
  height = 0;
  gopPackets = [];
  gopStartSeq = 0;
  gopBytes = 0;
  gopOverflowed = false;
  oversizedIdr = false;
  resetSession(width = 0, height = 0, codecId = CODEC_ID_H264) {
    this.width = width;
    this.height = height;
    this.codecId = codecId;
    this.basePts = null;
    this.configHeader = null;
    this.codecString = null;
    this.gopPackets = [];
    this.gopStartSeq = 0;
    this.gopBytes = 0;
    this.gopOverflowed = false;
    this.oversizedIdr = false;
    this.decoderResetSeq = this.nextVideoSeq + 1;
  }
  pushPacket(pkt) {
    if (pkt.width > 0 && pkt.height > 0) {
      this.width = pkt.width;
      this.height = pkt.height;
    }
    if (pkt.codecId) {
      this.codecId = pkt.codecId;
    }
    if (pkt.config) {
      this.configHeader = pkt.payload;
      if (this.codecId === CODEC_ID_H264) {
        const parsed = parseAvcCodecFromAnnexB(pkt.payload);
        if (parsed)
          this.codecString = parsed;
      }
      return false;
    }
    if (this.codecId !== CODEC_ID_H264) {
      this.gopPackets = [];
      this.gopStartSeq = 0;
      this.gopBytes = 0;
      return true;
    }
    if (this.basePts === null) {
      this.basePts = pkt.pts;
    }
    const rawUs = Number(pkt.pts - this.basePts);
    const timestampUs = Number.isFinite(rawUs) && rawUs >= 0 ? rawUs : 0;
    if (pkt.keyframe) {
      const fullAu = this.configHeader ? Buffer.concat([this.configHeader, pkt.payload]) : pkt.payload;
      if (!this.codecString) {
        const parsed = parseAvcCodecFromAnnexB(fullAu);
        if (parsed)
          this.codecString = parsed;
      }
      if (fullAu.length > MAX_GOP_RAW_BYTES) {
        this.oversizedIdr = true;
        this.gopPackets = [];
        this.gopStartSeq = 0;
        this.gopBytes = 0;
        this.gopOverflowed = false;
        this.decoderResetSeq = this.nextVideoSeq + 1;
        return true;
      }
      this.oversizedIdr = false;
      const seq = ++this.nextVideoSeq;
      this.gopPackets = [{ seq, keyframe: true, timestampUs, raw: fullAu }];
      this.gopStartSeq = seq;
      this.gopBytes = fullAu.length;
      this.gopOverflowed = false;
      return true;
    }
    if (this.oversizedIdr || this.gopOverflowed || this.gopPackets.length === 0) {
      return false;
    }
    if (this.gopBytes + pkt.payload.length > MAX_GOP_RAW_BYTES) {
      this.gopOverflowed = true;
      return false;
    }
    const seq = ++this.nextVideoSeq;
    this.gopPackets.push({ seq, keyframe: false, timestampUs, raw: pkt.payload });
    this.gopBytes += pkt.payload.length;
    return true;
  }
  replayPackets() {
    return this.gopPackets;
  }
  isOverflowed() {
    return this.gopOverflowed;
  }
  query(afterSeq) {
    if (this.codecId !== CODEC_ID_H264) {
      return { kind: "jpeg-fallback", reason: "codec" };
    }
    if (this.oversizedIdr) {
      return { kind: "jpeg-fallback", reason: "oversized-idr" };
    }
    if (this.gopPackets.length === 0) {
      return { kind: "wait" };
    }
    const K = this.gopStartSeq;
    const N = this.gopPackets[this.gopPackets.length - 1].seq;
    if (afterSeq === N) {
      return { kind: "wait" };
    }
    const codec = this.codecString ?? DEFAULT_AVC_CODEC;
    const canDelta = afterSeq > 0 && afterSeq >= K - 1 && afterSeq >= this.decoderResetSeq && afterSeq < N;
    if (canDelta) {
      return {
        kind: "h264",
        reset: false,
        codec,
        width: this.width,
        height: this.height,
        packets: this.gopPackets.filter((p) => p.seq > afterSeq)
      };
    }
    return {
      kind: "h264",
      reset: true,
      codec,
      width: this.width,
      height: this.height,
      packets: this.gopPackets
    };
  }
}
var CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0;i < 256; i += 1) {
    let c = i;
    for (let k = 0;k < 8; k += 1) {
      c = (c & 1) !== 0 ? 3988292384 ^ c >>> 1 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();
function crc32(buf) {
  let crc = 4294967295;
  for (let i = 0;i < buf.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 255] ^ crc >>> 8;
  }
  return (crc ^ 4294967295) >>> 0;
}
function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.allocUnsafe(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.allocUnsafe(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}
function buildSolidPng(width, height, rgbHex) {
  const r = rgbHex >> 16 & 255;
  const g = rgbHex >> 8 & 255;
  const b = rgbHex & 255;
  const stride = 1 + width * 4;
  const raw = Buffer.allocUnsafe(stride * height);
  for (let y = 0;y < height; y += 1) {
    const row = y * stride;
    raw[row] = 0;
    for (let x = 0;x < width; x += 1) {
      const p = row + 1 + x * 4;
      raw[p] = r;
      raw[p + 1] = g;
      raw[p + 2] = b;
      raw[p + 3] = 255;
    }
  }
  const ihdr = Buffer.allocUnsafe(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0))
  ]);
}
var DEFAULT_PLACEHOLDER = buildSolidPng(360, 780, 1579035);
function computeJarKey(jarPath) {
  if (!jarPath)
    return null;
  try {
    const st = statSync(jarPath);
    return `${jarPath}:${st.size}:${st.mtimeMs}`;
  } catch {
    return jarPath;
  }
}

class DeviceStream {
  serial;
  allocSeq;
  jarCache;
  resolveBinariesFn;
  createSessionFn;
  screencapPngFn;
  config;
  title;
  scrcpy = null;
  fallbackTimer = null;
  idleTimer = null;
  mode = "off";
  error = null;
  running = false;
  latest = null;
  streamDimensions = null;
  lastDimensions = null;
  frameDimsBySeq = new Map;
  waiters = new Set;
  videoWaiters = new Set;
  frameTimestamps = [];
  packetTimestamps = [];
  lastViewerPollAt = 0;
  lastJpegViewerAt = 0;
  jpegActive = false;
  lazyScreencapTimer = null;
  lifecycleQueue = Promise.resolve();
  pendingConfig = null;
  configCoalescePromise = null;
  configVersion = 0;
  generation = 0;
  gop = new H264GopAccumulator;
  constructor(serial, configOrQuality, title, allocSeq, options = {}) {
    this.serial = serial;
    this.config = typeof configOrQuality === "string" ? qualityStreamConfig(configOrQuality) : { ...configOrQuality };
    this.title = title;
    this.allocSeq = allocSeq;
    this.jarCache = options.jarCache;
    this.resolveBinariesFn = options.resolveBinaries ?? resolveBinaries;
    this.createSessionFn = options.createSession ?? ((s, opts, callbacks, bins) => new ScrcpySession(s, opts, callbacks, bins));
    this.screencapPngFn = options.screencapPng ?? screencapPng;
  }
  getScrcpySession() {
    return this.scrcpy;
  }
  getConfig() {
    return this.config;
  }
  getQuality() {
    return matchingQualityPreset(this.config);
  }
  setTitle(title) {
    this.title = title;
  }
  current() {
    return this.latest;
  }
  dimensions() {
    if (this.mode === "scrcpy" && this.scrcpy) {
      const scDims = this.scrcpy.dimensions();
      if (scDims.width > 0 && scDims.height > 0) {
        return scDims;
      }
    }
    return this.streamDimensions ?? this.lastDimensions ?? (this.latest ? { width: this.latest.width, height: this.latest.height } : null);
  }
  dimensionsForSeq(seq) {
    return this.frameDimsBySeq.get(seq) ?? (this.latest && this.latest.seq === seq ? { width: this.latest.width, height: this.latest.height } : null);
  }
  recordFrameDims(seq, width, height, updateStreamDims = true) {
    if (width <= 0 || height <= 0)
      return;
    const dims = { width, height };
    if (updateStreamDims) {
      this.streamDimensions = dims;
      this.lastDimensions = dims;
    }
    this.frameDimsBySeq.set(seq, dims);
    while (this.frameDimsBySeq.size > 16) {
      const oldest = this.frameDimsBySeq.keys().next().value;
      if (oldest === undefined)
        break;
      this.frameDimsBySeq.delete(oldest);
    }
  }
  status() {
    const now = Date.now();
    const sourceTimestamps = this.mode === "scrcpy" ? this.packetTimestamps : this.frameTimestamps;
    const recent = sourceTimestamps.filter((t) => now - t <= 2000);
    if (this.mode === "scrcpy") {
      this.packetTimestamps = recent;
    } else {
      this.frameTimestamps = recent;
    }
    const fps = recent.length > 0 ? Math.round(recent.length / 2 * 10) / 10 : 0;
    const dims = this.streamDimensions ?? (this.latest ? { width: this.latest.width, height: this.latest.height } : null);
    return {
      running: this.running,
      mode: this.mode,
      width: dims?.width ?? 0,
      height: dims?.height ?? 0,
      fps,
      error: this.error
    };
  }
  touchViewer() {
    this.lastViewerPollAt = Date.now();
    this.ensureIdleCheck();
  }
  wakeWaiters() {
    for (const wake of [...this.waiters])
      wake();
  }
  wakeVideoWaiters() {
    for (const wake of [...this.videoWaiters])
      wake();
  }
  stopLazyJpegConsumers() {
    this.jpegActive = false;
    this.scrcpy?.stopDecoder();
    if (this.lazyScreencapTimer) {
      clearInterval(this.lazyScreencapTimer);
      this.lazyScreencapTimer = null;
    }
    this.latest = null;
  }
  startLazyScreencapLoop(gen) {
    if (this.lazyScreencapTimer || gen !== this.generation || !this.running)
      return;
    let inFlight = false;
    const tick = async () => {
      if (inFlight || !this.running || !this.jpegActive || this.generation !== gen)
        return;
      inFlight = true;
      try {
        const png = await this.screencapPngFn(this.serial);
        if (!this.running || !this.jpegActive || this.generation !== gen)
          return;
        const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
        const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
        this.publishFrame("image/png", png, w, h, false);
      } catch {} finally {
        inFlight = false;
      }
    };
    tick();
    this.lazyScreencapTimer = setInterval(() => void tick(), 450);
    this.lazyScreencapTimer.unref();
  }
  activateJpegBridge() {
    if (!this.jpegActive || this.mode !== "scrcpy" || !this.scrcpy)
      return;
    const bins = this.resolveBinariesFn();
    if (bins.ffmpeg) {
      if (this.lazyScreencapTimer) {
        clearInterval(this.lazyScreencapTimer);
        this.lazyScreencapTimer = null;
      }
      this.scrcpy.ensureDecoder(this.gop.replayPackets(), { overflowed: this.gop.isOverflowed() });
    } else {
      this.startLazyScreencapLoop(this.generation);
    }
  }
  ensureJpegConsumer() {
    this.touchViewer();
    this.lastJpegViewerAt = Date.now();
    this.jpegActive = true;
    this.activateJpegBridge();
  }
  ensureIdleCheck() {
    if (this.idleTimer)
      return;
    this.idleTimer = setInterval(() => {
      const now = Date.now();
      if (this.jpegActive && this.waiters.size === 0 && this.lastJpegViewerAt > 0 && now - this.lastJpegViewerAt > 15000) {
        this.stopLazyJpegConsumers();
      }
      if (this.running && this.waiters.size === 0 && this.videoWaiters.size === 0 && this.lastViewerPollAt > 0 && now - this.lastViewerPollAt > 45000) {
        this.stop();
      }
    }, 5000);
    this.idleTimer.unref();
  }
  enqueueLifecycle(fn) {
    const run = this.lifecycleQueue.then(fn, fn);
    this.lifecycleQueue = run.then(() => {
      return;
    }, () => {
      return;
    });
    return run;
  }
  async ensureStarted(configOrQuality) {
    this.touchViewer();
    const versionAtCall = this.configVersion;
    const requested = configOrQuality === undefined ? undefined : typeof configOrQuality === "string" ? qualityStreamConfig(configOrQuality) : { ...configOrQuality };
    return this.enqueueLifecycle(async () => {
      if (requested && this.configVersion === versionAtCall && !streamConfigEqual(requested, this.config)) {
        await this.applyConfigInternal(requested);
      }
      if (this.running)
        return;
      const gen = ++this.generation;
      await this.startInternal(gen);
    });
  }
  async setConfig(nextConfig) {
    const normalized = { ...nextConfig };
    this.configVersion += 1;
    this.pendingConfig = normalized;
    if (this.configCoalescePromise) {
      return this.configCoalescePromise;
    }
    const promise = this.enqueueLifecycle(async () => {
      try {
        while (this.pendingConfig !== null) {
          const target = this.pendingConfig;
          this.pendingConfig = null;
          await this.applyConfigInternal(target);
        }
      } finally {
        if (this.configCoalescePromise === promise) {
          this.configCoalescePromise = null;
        }
      }
    });
    this.configCoalescePromise = promise;
    return promise;
  }
  async setQuality(quality) {
    return this.setConfig(qualityStreamConfig(quality));
  }
  async applyConfigInternal(target) {
    const prev = this.config;
    if (streamConfigEqual(prev, target)) {
      return;
    }
    this.config = target;
    if (!this.running) {
      return;
    }
    if (!needsScrcpyRestart(prev, target)) {
      if (this.mode === "scrcpy" && this.scrcpy) {
        const restarted = this.scrcpy.setJpegQuality(target.jpegQ, this.gop.replayPackets(), { overflowed: this.gop.isOverflowed() });
        if (restarted) {
          this.latest = null;
        }
      }
      return;
    }
    const hadJpeg = this.jpegActive || this.waiters.size > 0;
    this.latest = null;
    this.generation += 1;
    await this.stopInternal(false, { waitForForwardCleanup: false });
    this.jpegActive = hadJpeg;
    const gen = ++this.generation;
    await this.startInternal(gen);
  }
  async startInternal(gen) {
    if (gen !== this.generation)
      return;
    this.ensureIdleCheck();
    this.error = null;
    const cfg = this.config;
    this.gop.resetSession(0, 0, cfg.codec === "h265" ? CODEC_ID_HEVC : CODEC_ID_H264);
    const bins = this.resolveBinariesFn();
    const jarKey = computeJarKey(bins.scrcpyServer);
    const skipPush = Boolean(jarKey && this.jarCache?.get(this.serial) === jarKey);
    if (bins.adb && bins.scrcpyServer) {
      const session = this.createSessionFn(this.serial, {
        maxSize: cfg.maxSize,
        maxFps: cfg.maxFps,
        bitRate: cfg.bitRate,
        jpegQ: cfg.jpegQ,
        codec: cfg.codec,
        codecOptions: "i-frame-interval=1",
        lazyFfmpeg: true,
        skipPush,
        onJarPushed: () => {
          if (jarKey)
            this.jarCache?.set(this.serial, jarKey);
        },
        onJarInvalidated: () => {
          this.jarCache?.delete(this.serial);
        }
      }, {
        onSession: ({ width, height, codecId }) => {
          if (this.generation !== gen || this.scrcpy !== session)
            return;
          if (width > 0 && height > 0) {
            this.streamDimensions = { width, height };
            this.lastDimensions = { width, height };
          }
          this.gop.resetSession(width, height, codecId);
          this.wakeVideoWaiters();
          this.activateJpegBridge();
        },
        onVideoPacket: (pkt) => {
          if (this.generation !== gen || this.scrcpy !== session)
            return;
          if (!pkt.config) {
            this.packetTimestamps.push(Date.now());
          }
          if (pkt.width > 0 && pkt.height > 0) {
            this.streamDimensions = { width: pkt.width, height: pkt.height };
            this.lastDimensions = { width: pkt.width, height: pkt.height };
          }
          if (this.gop.pushPacket(pkt)) {
            this.wakeVideoWaiters();
          }
        },
        onFrame: ({ jpeg, width, height }) => {
          if (this.generation !== gen || this.scrcpy !== session)
            return;
          this.mode = "scrcpy";
          this.running = true;
          this.error = null;
          this.publishFrame("image/jpeg", jpeg, width, height, false);
        },
        onError: (err) => {
          if (this.generation === gen)
            this.error = err.message;
        },
        onClose: () => {
          if (this.scrcpy === session) {
            this.scrcpy = null;
            this.running = false;
            this.mode = "off";
            this.wakeWaiters();
            this.wakeVideoWaiters();
          }
        }
      }, bins);
      try {
        this.scrcpy = session;
        this.running = true;
        this.mode = "scrcpy";
        await session.start();
        if (gen !== this.generation || this.scrcpy !== session) {
          await session.stop({ waitForForwardCleanup: false }).catch(() => {
            return;
          });
          return;
        }
        this.activateJpegBridge();
        if (bins.ffmpeg) {
          const fallbackSeedTimer = setTimeout(() => {
            if (this.running && this.jpegActive && this.generation === gen && this.scrcpy === session && !this.latest) {
              this.captureSingleFallbackFrame(session, gen);
            }
          }, 900);
          fallbackSeedTimer.unref();
        }
        return;
      } catch (err) {
        if (this.scrcpy === session) {
          this.scrcpy = null;
        }
        await session.stop().catch(() => {
          return;
        });
        if (gen !== this.generation)
          return;
        this.error = err instanceof Error ? err.message : String(err);
      }
    }
    if (gen !== this.generation)
      return;
    this.startScreencapFallback(gen);
  }
  async captureSingleFallbackFrame(session, gen) {
    try {
      const png = await this.screencapPngFn(this.serial);
      const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
      const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
      if (this.running && this.generation === gen && this.scrcpy === session && !this.latest) {
        this.publishFrame("image/png", png, w, h, false);
      }
    } catch {}
  }
  startScreencapFallback(gen) {
    if (this.fallbackTimer || gen !== this.generation)
      return;
    this.running = true;
    this.mode = "screencap";
    this.wakeVideoWaiters();
    let inFlight = false;
    const tick = async () => {
      if (inFlight || !this.running || this.generation !== gen)
        return;
      inFlight = true;
      try {
        const png = await this.screencapPngFn(this.serial);
        if (!this.running || this.generation !== gen)
          return;
        const w = png.length >= 24 ? png.readUInt32BE(16) : 1080;
        const h = png.length >= 24 ? png.readUInt32BE(20) : 2400;
        this.error = null;
        this.publishFrame("image/png", png, w, h, false);
      } catch (err) {
        if (this.generation === gen) {
          this.error = err instanceof Error ? err.message : String(err);
        }
      } finally {
        inFlight = false;
      }
    };
    tick();
    this.fallbackTimer = setInterval(() => void tick(), 450);
    this.fallbackTimer.unref();
  }
  publishFrame(mime, bytes, width, height, placeholder) {
    const seq = this.allocSeq();
    if (this.mode !== "scrcpy") {
      this.frameTimestamps.push(Date.now());
    }
    const isScrcpyPngFallback = this.mode === "scrcpy" && mime === "image/png";
    this.recordFrameDims(seq, width, height, !isScrcpyPngFallback || !this.streamDimensions);
    this.latest = {
      seq,
      mime,
      bytes,
      width,
      height,
      title: this.title,
      placeholder
    };
    this.wakeWaiters();
  }
  async waitForFrame(afterSeq, waitMs, abortSignal) {
    this.touchViewer();
    if (this.latest && this.latest.seq > afterSeq) {
      return this.latest;
    }
    if (waitMs <= 0)
      return null;
    return new Promise((resolve) => {
      const done = (frame) => {
        clearTimeout(timer);
        this.waiters.delete(onWake);
        abortSignal?.removeEventListener("abort", onAbort);
        const now = Date.now();
        this.lastViewerPollAt = now;
        if (this.jpegActive)
          this.lastJpegViewerAt = now;
        resolve(frame);
      };
      const onWake = () => {
        if (!this.running) {
          done(null);
          return;
        }
        if (this.latest && this.latest.seq > afterSeq)
          done(this.latest);
      };
      const onAbort = () => done(null);
      const timer = setTimeout(() => done(null), waitMs);
      this.waiters.add(onWake);
      abortSignal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  async waitForVideo(afterSeq, waitMs, abortSignal) {
    this.touchViewer();
    const check = () => {
      if (this.mode === "screencap") {
        return { kind: "jpeg-fallback", reason: "screencap" };
      }
      const res = this.gop.query(afterSeq);
      return res.kind === "wait" ? null : res;
    };
    const immediate = check();
    if (immediate)
      return immediate;
    if (waitMs <= 0)
      return null;
    return new Promise((resolve) => {
      const done = (res) => {
        clearTimeout(timer);
        this.videoWaiters.delete(onWake);
        abortSignal?.removeEventListener("abort", onAbort);
        this.lastViewerPollAt = Date.now();
        resolve(res);
      };
      const onWake = () => {
        if (!this.running) {
          done(null);
          return;
        }
        const next = check();
        if (next)
          done(next);
      };
      const onAbort = () => done(null);
      const timer = setTimeout(() => done(null), waitMs);
      this.videoWaiters.add(onWake);
      abortSignal?.addEventListener("abort", onAbort, { once: true });
    });
  }
  async stopInternal(wakeFrameWaiters = true, options) {
    this.running = false;
    this.mode = "off";
    this.streamDimensions = null;
    this.jpegActive = false;
    this.frameTimestamps = [];
    this.packetTimestamps = [];
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.lazyScreencapTimer) {
      clearInterval(this.lazyScreencapTimer);
      this.lazyScreencapTimer = null;
    }
    if (this.idleTimer) {
      clearInterval(this.idleTimer);
      this.idleTimer = null;
    }
    if (wakeFrameWaiters) {
      this.wakeWaiters();
    }
    this.wakeVideoWaiters();
    const s = this.scrcpy;
    this.scrcpy = null;
    await s?.stop(options);
  }
  async stop() {
    this.generation += 1;
    this.pendingConfig = null;
    this.running = false;
    this.mode = "off";
    const earlyScrcpy = this.scrcpy;
    earlyScrcpy?.stop().catch(() => {
      return;
    });
    return this.enqueueLifecycle(() => this.stopInternal(true));
  }
}

class StreamManager {
  streams = new Map;
  pushedJarKeys = new Map;
  options;
  nextSeq = 0;
  constructor(options = {}) {
    this.options = options;
  }
  allocSeq = () => {
    this.nextSeq += 1;
    return this.nextSeq;
  };
  get(serial) {
    return this.streams.get(serial) ?? null;
  }
  hasCachedJar(serial) {
    return this.pushedJarKeys.has(serial);
  }
  getOrCreate(serial, configOrQuality, title) {
    let stream = this.streams.get(serial);
    if (!stream) {
      stream = new DeviceStream(serial, configOrQuality, title, this.allocSeq, {
        jarCache: {
          get: (s) => this.pushedJarKeys.get(s) ?? null,
          set: (s, key) => {
            this.pushedJarKeys.set(s, key);
          },
          delete: (s) => {
            this.pushedJarKeys.delete(s);
          }
        },
        resolveBinaries: this.options.resolveBinaries,
        createSession: this.options.createSession,
        screencapPng: this.options.screencapPng
      });
      this.streams.set(serial, stream);
    } else {
      stream.setTitle(title);
    }
    return stream;
  }
  placeholderFrame(title) {
    return {
      seq: this.allocSeq(),
      mime: "image/png",
      bytes: DEFAULT_PLACEHOLDER,
      width: 360,
      height: 780,
      title,
      placeholder: true
    };
  }
  async applyConfig(config) {
    await Promise.all([...this.streams.values()].map((stream) => stream.setConfig(config)));
  }
  async applyQuality(quality) {
    await this.applyConfig(qualityStreamConfig(quality));
  }
  async stopAllExcept(keepSerials) {
    for (const [serial, stream] of this.streams) {
      if (!keepSerials.has(serial)) {
        this.streams.delete(serial);
        this.pushedJarKeys.delete(serial);
        await stream.stop();
      }
    }
  }
  async stop(serial) {
    this.pushedJarKeys.delete(serial);
    const stream = this.streams.get(serial);
    if (!stream)
      return;
    this.streams.delete(serial);
    await stream.stop();
  }
  async stopAll() {
    const all = [...this.streams.values()];
    this.streams.clear();
    this.pushedJarKeys.clear();
    await Promise.all(all.map((s) => s.stop()));
  }
}

// src/service/server.ts
function createSimulatorService(options) {
  const { token, host } = options;
  const deps = {
    discoverDevices: options.deps?.discoverDevices ?? discoverDevices,
    bootAvd: options.deps?.bootAvd ?? bootAvd,
    connectTcpDevice: options.deps?.connectTcpDevice ?? connectTcpDevice,
    shutdownDevice: options.deps?.shutdownDevice ?? shutdownDevice,
    getAppearance: options.deps?.getAppearance ?? getAppearance,
    setAppearance: options.deps?.setAppearance ?? setAppearance,
    getRotation: options.deps?.getRotation ?? getRotation,
    setRotation: options.deps?.setRotation ?? setRotation,
    installApk: options.deps?.installApk ?? installApk,
    openUrl: options.deps?.openUrl ?? openUrl,
    resolveBinaries: options.deps?.resolveBinaries ?? resolveBinaries,
    executeAgentTool: options.deps?.executeAgentTool ?? executeAgentTool
  };
  const streams = new StreamManager;
  const surfaceInputState = new DeviceInputState;
  const pageInputStates = new Map;
  const bootingAvds = new Set;
  const disconnectedTcpTargets = new Set;
  const pendingConnects = new Map;
  const sessionSelections = new Map;
  const appearanceBySerial = new Map;
  const rotationBySerial = new Map;
  const appearanceSyncedAt = new Map;
  const rotationSyncedAt = new Map;
  const METADATA_SYNC_TTL_MS = 1e4;
  let activeRefresh = null;
  let devicesCache = [];
  let selectedId = null;
  let streamConfig = { ...DEFAULT_STREAM_CONFIG };
  let framed = true;
  let surfaceController = "none";
  let agentActiveUntil = 0;
  let nextAgentPointerId = 2n;
  let lastAction = null;
  let lastInstructionsText = "";
  const placeholderWaiters = new Set;
  let lastPlaceholderKey = "";
  let lastPlaceholderSeq = 0;
  const MAX_PAGE_FRAME_RAW_BYTES = Math.floor((GUEST_REQUEST_RESPONSE_MAX - 512) * 0.75);
  function transcodePngToJpeg(pngBytes, ffmpegBin) {
    if (!ffmpegBin)
      return Promise.resolve(null);
    return new Promise((resolve) => {
      const proc = spawn4(ffmpegBin, [
        "-v",
        "error",
        "-f",
        "image2pipe",
        "-vcodec",
        "png",
        "-i",
        "pipe:0",
        "-f",
        "image2pipe",
        "-vcodec",
        "mjpeg",
        "-q:v",
        "6",
        "pipe:1"
      ], { stdio: ["pipe", "pipe", "ignore"] });
      const chunks = [];
      let total = 0;
      let done = false;
      const finish = (res) => {
        if (done)
          return;
        done = true;
        clearTimeout(timer);
        resolve(res);
      };
      const timer = setTimeout(() => {
        try {
          proc.kill("SIGKILL");
        } catch {}
        finish(null);
      }, 3000);
      proc.stdout.on("data", (c) => {
        total += c.length;
        if (total <= GUEST_REQUEST_RESPONSE_MAX)
          chunks.push(c);
      });
      proc.on("error", () => finish(null));
      proc.on("close", (code) => {
        if (code === 0 && chunks.length > 0 && total <= GUEST_REQUEST_RESPONSE_MAX) {
          finish(Buffer.concat(chunks, total));
        } else {
          finish(null);
        }
      });
      proc.stdin.on("error", () => finish(null));
      proc.stdin.end(pngBytes);
    });
  }
  function pageInputOf(serial) {
    let st = pageInputStates.get(serial);
    if (!st) {
      st = new DeviceInputState;
      pageInputStates.set(serial, st);
    }
    return st;
  }
  function wakePlaceholderWaiters() {
    lastPlaceholderKey = "";
    for (const wake of placeholderWaiters)
      wake();
    placeholderWaiters.clear();
  }
  function noteAction(message) {
    lastAction = { message, at: Date.now() };
  }
  function recordTcpDisconnected(serial, devicesSnapshot = devicesCache) {
    const matched = devicesSnapshot.find((d) => d.serial === serial || d.id === serial);
    if (!serial.includes(":") && matched?.transport !== "tcp")
      return;
    const normalized = normalizeTcpAddress(serial);
    if (!normalized)
      return;
    disconnectedTcpTargets.add(normalized);
    if (host) {
      host.emit("tcp-disconnected", { serial, normalized }).catch(() => {
        return;
      });
    }
  }
  function clearSelectedIfMatches(serial) {
    if (!selectedId)
      return;
    if (selectedId === serial) {
      selectedId = null;
      return;
    }
    const norm = normalizeTcpAddress(serial);
    if (norm && normalizeTcpAddress(selectedId) === norm) {
      selectedId = null;
    }
  }
  function clearSessionSelectionsForSerial(serial, devicesSnapshot = devicesCache) {
    const norm = normalizeTcpAddress(serial);
    const matched = devicesSnapshot.find((d) => d.serial === serial || d.id === serial);
    const avdId = matched?.avdName ? `avd:${matched.avdName}` : null;
    for (const [sid, bound] of sessionSelections) {
      if (bound === serial || matched && bound === matched.id || avdId && bound === avdId || norm && normalizeTcpAddress(bound) === norm) {
        sessionSelections.delete(sid);
      }
    }
  }
  function clearDeviceMetadata(serial) {
    appearanceBySerial.delete(serial);
    rotationBySerial.delete(serial);
    appearanceSyncedAt.delete(serial);
    rotationSyncedAt.delete(serial);
  }
  function pickActiveDevice(devices) {
    if (selectedId) {
      const match = findDeviceMatch(devices, selectedId);
      if (match) {
        if (selectedId !== match.id)
          selectedId = match.id;
        return match;
      }
    }
    const booted = devices.find((d) => d.state === "booted");
    if (booted) {
      selectedId = booted.id;
      return booted;
    }
    const first = devices[0] ?? null;
    if (first)
      selectedId = first.id;
    return first;
  }
  async function updateAgentInstructions(devices) {
    if (!host)
      return;
    const summary = devices.length === 0 ? "Android Simulator extension active; no AVDs or ADB devices currently detected." : `Android Simulator devices (${devices.map((d) => `${d.avdName ?? d.serial ?? d.id} [${d.state}${d.serial ? `, ${d.serial}` : ""}]`).join("; ")}). Use android_device, android_input, and android_inspect tools.`;
    const text = summary.slice(0, 4000);
    if (text === lastInstructionsText)
      return;
    lastInstructionsText = text;
    await host.setInstructions(null, text).catch(() => {
      return;
    });
  }
  async function refreshDevices(syncMetadata = false, refreshOptions) {
    const force = Boolean(refreshOptions?.force);
    if (!force && activeRefresh) {
      if (syncMetadata)
        activeRefresh.syncMetadata = true;
      return activeRefresh.promise;
    }
    if (force) {
      while (activeRefresh) {
        try {
          await activeRefresh.promise;
        } catch {}
      }
    }
    const job = {
      promise: Promise.resolve([]),
      syncMetadata,
      force
    };
    activeRefresh = job;
    const run = (async () => {
      try {
        const next = await deps.discoverDevices(bootingAvds);
        devicesCache = next;
        pickActiveDevice(next);
        const bootedDevices = next.filter((d) => Boolean(d.state === "booted" && d.serial));
        if (job.syncMetadata && bootedDevices.length > 0) {
          const now = Date.now();
          await Promise.all(bootedDevices.map(async (dev) => {
            const appSynced = appearanceSyncedAt.get(dev.serial);
            const rotSynced = rotationSyncedAt.get(dev.serial);
            const needApp = job.force || appSynced === undefined || now - appSynced >= METADATA_SYNC_TTL_MS;
            const needRot = job.force || rotSynced === undefined || now - rotSynced >= METADATA_SYNC_TTL_MS;
            if (!needApp && !needRot)
              return;
            const [app, rot] = await Promise.all([
              needApp ? deps.getAppearance(dev.serial) : Promise.resolve(undefined),
              needRot ? deps.getRotation(dev.serial) : Promise.resolve(undefined)
            ]);
            if (needApp) {
              if (app !== null && app !== undefined)
                appearanceBySerial.set(dev.serial, app);
              else
                appearanceBySerial.delete(dev.serial);
              appearanceSyncedAt.set(dev.serial, Date.now());
            }
            if (needRot && rot !== undefined) {
              rotationBySerial.set(dev.serial, rot);
              rotationSyncedAt.set(dev.serial, Date.now());
            }
          }));
        }
        const bootedIds = new Set(bootedDevices.map((d) => d.serial));
        for (const d of next) {
          if (d.state === "booted" && d.serial) {
            streams.get(d.serial)?.setTitle(d.label);
          }
        }
        for (const existing of [...pageInputStates.keys()]) {
          if (!bootedIds.has(existing))
            pageInputStates.delete(existing);
        }
        for (const existing of [...appearanceBySerial.keys()]) {
          if (!bootedIds.has(existing))
            appearanceBySerial.delete(existing);
        }
        for (const existing of [...rotationBySerial.keys()]) {
          if (!bootedIds.has(existing))
            rotationBySerial.delete(existing);
        }
        for (const existing of [...appearanceSyncedAt.keys()]) {
          if (!bootedIds.has(existing))
            appearanceSyncedAt.delete(existing);
        }
        for (const existing of [...rotationSyncedAt.keys()]) {
          if (!bootedIds.has(existing))
            rotationSyncedAt.delete(existing);
        }
        updateAgentInstructions(next);
        return next;
      } finally {
        if (activeRefresh === job) {
          activeRefresh = null;
        }
      }
    })();
    job.promise = run;
    return run;
  }
  function buildStateSnapshot(targetId) {
    const bins = deps.resolveBinaries();
    const hasTarget = typeof targetId === "string" && targetId.length > 0;
    const active = hasTarget ? findDeviceMatch(devicesCache, targetId) : pickActiveDevice(devicesCache);
    const stream = active?.serial ? streams.get(active.serial) : null;
    const activeSerial = active?.state === "booted" ? active.serial : null;
    return {
      devices: devicesCache,
      selectedId: hasTarget ? active?.id ?? null : active?.id ?? selectedId,
      active,
      stream: stream?.status() ?? {
        running: false,
        mode: "off",
        width: active?.screenWidth ?? 0,
        height: active?.screenHeight ?? 0,
        fps: 0,
        error: null
      },
      quality: matchingQualityPreset(streamConfig),
      streamConfig,
      framed,
      appearance: activeSerial ? appearanceBySerial.get(activeSerial) ?? null : null,
      rotation: activeSerial ? rotationBySerial.get(activeSerial) ?? 0 : 0,
      agentActive: Date.now() < agentActiveUntil,
      toolsAvailable: {
        adb: Boolean(bins.adb),
        emulator: Boolean(bins.emulator),
        scrcpyServer: Boolean(bins.scrcpyServer),
        ffmpeg: Boolean(bins.ffmpeg)
      },
      lastAction,
      disconnectedTcpTargets: [...disconnectedTcpTargets]
    };
  }
  function resolveSerialTarget(bodySerial) {
    if (typeof bodySerial === "string" && bodySerial.trim()) {
      const wanted = bodySerial.trim();
      const match = findDeviceMatch(devicesCache, wanted);
      if (match) {
        if (match.serial && match.state === "booted")
          return match.serial;
        throw new Error(`Device "${wanted}" is not booted (state: ${match.state}).`);
      }
      if (wanted.startsWith("avd:")) {
        throw new Error(`AVD "${wanted.slice(4)}" is not booted.`);
      }
      return wanted;
    }
    const active = pickActiveDevice(devicesCache);
    if (!active?.serial || active.state !== "booted") {
      throw new Error("No booted Android device selected.");
    }
    return active.serial;
  }
  function resolveShutdownTarget(bodyId) {
    if (typeof bodyId === "string" && bodyId.trim()) {
      const wanted = bodyId.trim();
      const match = findDeviceMatch(devicesCache, wanted);
      if (match) {
        if (match.serial && canStopOrDisconnectDevice(match))
          return match.serial;
        throw new Error(`Device "${wanted}" cannot be stopped or disconnected (state: ${match.state}).`);
      }
      if (wanted.startsWith("avd:")) {
        throw new Error(`AVD "${wanted.slice(4)}" is not running.`);
      }
      return wanted;
    }
    const active = pickActiveDevice(devicesCache);
    if (active?.serial && canStopOrDisconnectDevice(active)) {
      return active.serial;
    }
    throw new Error("No running emulator or TCP device selected.");
  }
  function sanitizeTitle(title) {
    return title.replace(/[^\x20-\x7e]/g, "").slice(0, SURFACE_TITLE_MAX) || "Android";
  }
  function readBody(req) {
    return new Promise((resolve, reject) => {
      let data = "";
      req.setEncoding("utf8");
      req.on("data", (chunk) => {
        data += chunk;
        if (data.length > 4 * 1024 * 1024) {
          reject(new Error("Body too large"));
          req.destroy();
        }
      });
      req.on("end", () => resolve(data));
      req.on("error", reject);
    });
  }
  async function readJsonObject(req) {
    const raw = await readBody(req);
    if (!raw.trim())
      return {};
    try {
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
        return null;
      return parsed;
    } catch {
      return null;
    }
  }
  function json(res, status, body) {
    const text = JSON.stringify(body);
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    });
    res.end(text);
  }
  async function connectTcpDeduped(address) {
    const key = normalizeTcpAddress(address) || address.trim();
    const existing = pendingConnects.get(key);
    if (existing)
      return existing;
    const promise = deps.connectTcpDevice(address).finally(() => {
      pendingConnects.delete(key);
    });
    pendingConnects.set(key, promise);
    return promise;
  }
  async function handleSurfaceFrame(_req, res, url) {
    const after = Number.parseInt(url.searchParams.get("after") ?? "0", 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get("wait") ?? "0", 10) || 0;
    const waitMs = Math.max(0, Math.min(SURFACE_FRAME_WAIT_MS, reqWait));
    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }
    const active = pickActiveDevice(devicesCache);
    const abortCtrl = new AbortController;
    res.on("close", () => abortCtrl.abort());
    if (!active || active.state !== "booted" || !active.serial) {
      const title = active ? `${active.label} (${active.state})` : "No Android device";
      const key = `${active?.id ?? "none"}:${active?.state ?? "none"}`;
      if (after === 0 || key !== lastPlaceholderKey || after < lastPlaceholderSeq) {
        const frame = streams.placeholderFrame(title);
        lastPlaceholderKey = key;
        lastPlaceholderSeq = frame.seq;
        const headers = {
          "Content-Type": frame.mime,
          "Content-Length": frame.bytes.length,
          "Cache-Control": "no-store",
          [SURFACE_SEQ_HEADER]: String(frame.seq),
          [SURFACE_WIDTH_HEADER]: String(frame.width),
          [SURFACE_HEIGHT_HEADER]: String(frame.height),
          [SURFACE_TITLE_HEADER]: sanitizeTitle(frame.title)
        };
        res.writeHead(200, headers);
        res.end(frame.bytes);
        return;
      }
      if (waitMs > 0) {
        await new Promise((resolve) => {
          const done = () => {
            clearTimeout(timer);
            placeholderWaiters.delete(done);
            abortCtrl.signal.removeEventListener("abort", done);
            resolve();
          };
          const timer = setTimeout(done, Math.min(waitMs, 4000));
          placeholderWaiters.add(done);
          abortCtrl.signal.addEventListener("abort", done, { once: true });
        });
      }
      res.writeHead(204).end();
      return;
    }
    const stream = streams.getOrCreate(active.serial, streamConfig, active.label);
    await stream.ensureStarted(streamConfig);
    stream.ensureJpegConsumer();
    const frame = await stream.waitForFrame(after, waitMs, abortCtrl.signal);
    if (!frame || frame.bytes.length > SURFACE_FRAME_MAX_BYTES) {
      res.writeHead(204).end();
      return;
    }
    const headers = {
      "Content-Type": frame.mime,
      "Content-Length": frame.bytes.length,
      "Cache-Control": "no-store",
      [SURFACE_SEQ_HEADER]: String(frame.seq),
      [SURFACE_WIDTH_HEADER]: String(frame.width),
      [SURFACE_HEIGHT_HEADER]: String(frame.height),
      [SURFACE_TITLE_HEADER]: sanitizeTitle(frame.title)
    };
    if (Date.now() < agentActiveUntil) {
      headers[SURFACE_AGENT_ACTIVE_HEADER] = "1";
    }
    res.writeHead(200, headers);
    res.end(frame.bytes);
  }
  async function handleSurfaceInput(req, res) {
    const raw = await readBody(req);
    const batch = readSurfaceInputBatch(raw);
    if (!batch) {
      json(res, 400, { error: "Invalid input batch" });
      return;
    }
    const active = pickActiveDevice(devicesCache);
    if (!active || active.state !== "booted" || !active.serial) {
      json(res, 409, { error: "No booted Android device" });
      return;
    }
    const stream = streams.get(active.serial);
    if (!stream) {
      json(res, 409, { error: "No simulator picture yet" });
      return;
    }
    if (!stream.status().running) {
      await stream.ensureStarted(streamConfig);
    }
    const current = stream.current();
    if (current?.placeholder) {
      json(res, 409, { error: "No simulator picture yet" });
      return;
    }
    const targetDims = stream.dimensions();
    if (!targetDims || targetDims.width <= 0 || targetDims.height <= 0) {
      json(res, 409, { error: "No simulator picture yet" });
      return;
    }
    const clientSeqHeader = req.headers[SURFACE_FRAME_SEQ_HEADER];
    const clientSeq = typeof clientSeqHeader === "string" ? Number.parseInt(clientSeqHeader, 10) : 0;
    if (clientSeq > 0 && current && current.seq > 0 && Math.abs(current.seq - clientSeq) > 120) {
      json(res, 409, { error: "Stale frame" });
      return;
    }
    const srcDims = (clientSeq > 0 ? stream.dimensionsForSeq(clientSeq) : null) ?? (current && !current.placeholder ? { width: current.width, height: current.height } : null) ?? targetDims;
    const rescaled = rescaleEventsIfSameOrientation(batch.events, srcDims.width, srcDims.height, targetDims.width, targetDims.height);
    if (!rescaled.ok) {
      json(res, 409, { error: "Stale frame orientation" });
      return;
    }
    await dispatchSurfaceEvents({
      events: rescaled.events,
      session: stream.getScrcpySession(),
      serial: active.serial,
      screenWidth: targetDims.width,
      screenHeight: targetDims.height,
      state: surfaceInputState
    });
    res.writeHead(204).end();
  }
  async function handlePageFrame(res, url) {
    const serialParam = url.searchParams.get("serial") ?? "";
    const after = Number.parseInt(url.searchParams.get("after") ?? "0", 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get("wait") ?? "0", 10) || 0;
    const waitMs = Math.max(0, Math.min(1e4, reqWait));
    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }
    const target = devicesCache.find((d) => d.id === serialParam || d.serial === serialParam);
    if (!target || target.state !== "booted" || !target.serial) {
      res.writeHead(204).end();
      return;
    }
    const abortCtrl = new AbortController;
    res.on("close", () => abortCtrl.abort());
    const stream = streams.getOrCreate(target.serial, streamConfig, target.label);
    await stream.ensureStarted(streamConfig);
    stream.ensureJpegConsumer();
    const frame = await stream.waitForFrame(after, waitMs, abortCtrl.signal);
    if (!frame) {
      res.writeHead(204).end();
      return;
    }
    let outBytes = frame.bytes;
    let outMime = frame.mime;
    if (outBytes.length > MAX_PAGE_FRAME_RAW_BYTES) {
      if (outMime === "image/png") {
        const jpeg = await transcodePngToJpeg(outBytes, deps.resolveBinaries().ffmpeg);
        if (jpeg && jpeg.length <= MAX_PAGE_FRAME_RAW_BYTES) {
          outBytes = jpeg;
          outMime = "image/jpeg";
        }
      }
      if (outBytes.length > MAX_PAGE_FRAME_RAW_BYTES) {
        const skipped = { seq: frame.seq, skipped: true };
        json(res, 200, skipped);
        return;
      }
    }
    const base64 = outBytes.toString("base64");
    const payload = {
      seq: frame.seq,
      mime: outMime,
      width: frame.width,
      height: frame.height,
      rotation: rotationBySerial.get(target.serial) ?? 0,
      data: base64
    };
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, "utf8") > GUEST_REQUEST_RESPONSE_MAX) {
      const skipped = { seq: frame.seq, skipped: true };
      json(res, 200, skipped);
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    });
    res.end(serialized);
  }
  async function handlePageVideo(res, url) {
    const serialParam = url.searchParams.get("serial") ?? "";
    const after = Number.parseInt(url.searchParams.get("after") ?? "0", 10) || 0;
    const reqWait = Number.parseInt(url.searchParams.get("wait") ?? "0", 10) || 0;
    const waitMs = Math.max(0, Math.min(1e4, reqWait));
    if (devicesCache.length === 0) {
      await refreshDevices(false);
    }
    const target = devicesCache.find((d) => d.id === serialParam || d.serial === serialParam);
    if (!target || target.state !== "booted" || !target.serial) {
      res.writeHead(204).end();
      return;
    }
    const abortCtrl = new AbortController;
    res.on("close", () => abortCtrl.abort());
    const stream = streams.getOrCreate(target.serial, streamConfig, target.label);
    await stream.ensureStarted(streamConfig);
    const result = await stream.waitForVideo(after, waitMs, abortCtrl.signal);
    if (!result) {
      res.writeHead(204).end();
      return;
    }
    if (result.kind === "jpeg-fallback") {
      const fallbackPayload = {
        mode: "jpeg-fallback",
        reason: result.reason
      };
      json(res, 200, fallbackPayload);
      return;
    }
    const payload = {
      mode: "h264",
      reset: result.reset,
      codec: result.codec,
      width: result.width,
      height: result.height,
      rotation: rotationBySerial.get(target.serial) ?? 0,
      packets: result.packets.map((p) => ({
        seq: p.seq,
        keyframe: p.keyframe,
        timestampUs: p.timestampUs,
        data: p.raw.toString("base64")
      }))
    };
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, "utf8") > GUEST_REQUEST_RESPONSE_MAX) {
      const fallbackPayload = {
        mode: "jpeg-fallback",
        reason: "oversized-payload"
      };
      json(res, 200, fallbackPayload);
      return;
    }
    res.writeHead(200, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store"
    });
    res.end(serialized);
  }
  async function handlePageInput(req, res) {
    const raw = await readBody(req);
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      json(res, 400, { error: "Invalid JSON" });
      return;
    }
    const batch = readSurfaceInputBatch(JSON.stringify({ events: parsed.events }));
    if (!batch) {
      json(res, 400, { error: "Invalid input batch" });
      return;
    }
    const serial = typeof parsed.serial === "string" ? parsed.serial : "";
    const dev = devicesCache.find((d) => d.id === serial || d.serial === serial);
    if (!dev?.serial || dev.state !== "booted") {
      json(res, 409, { error: "Device is not booted" });
      return;
    }
    const stream = streams.get(dev.serial);
    if (!stream) {
      json(res, 409, { error: "No stream frame" });
      return;
    }
    if (!stream.status().running) {
      await stream.ensureStarted(streamConfig);
    }
    const targetDims = stream.dimensions();
    if (!targetDims || targetDims.width <= 0 || targetDims.height <= 0) {
      json(res, 409, { error: "No stream frame" });
      return;
    }
    const srcW = typeof parsed.width === "number" && parsed.width > 0 ? parsed.width : targetDims.width;
    const srcH = typeof parsed.height === "number" && parsed.height > 0 ? parsed.height : targetDims.height;
    const rescaled = rescaleEventsIfSameOrientation(batch.events, srcW, srcH, targetDims.width, targetDims.height);
    if (!rescaled.ok) {
      json(res, 409, { error: "Stale frame dimensions" });
      return;
    }
    await dispatchSurfaceEvents({
      events: rescaled.events,
      session: stream.getScrcpySession(),
      serial: dev.serial,
      screenWidth: targetDims.width,
      screenHeight: targetDims.height,
      state: pageInputOf(dev.serial)
    });
    res.writeHead(204).end();
  }
  async function route(req, res) {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const pathname = url.pathname;
    const method = req.method ?? "GET";
    if (pathname === "/health") {
      json(res, 200, { ok: true });
      return;
    }
    if (method === "GET" && pathname === SURFACE_FRAME_PATH) {
      await handleSurfaceFrame(req, res, url);
      return;
    }
    if (method === "POST" && pathname === SURFACE_INPUT_PATH) {
      await handleSurfaceInput(req, res);
      return;
    }
    if (method === "POST" && pathname === SURFACE_CONTROL_PATH) {
      const raw = await readBody(req);
      const notice = readSurfaceControlNotice(raw);
      if (!notice) {
        json(res, 400, { error: "Invalid control notice" });
        return;
      }
      surfaceController = notice.controller;
      if (notice.controller !== "user") {
        const active = pickActiveDevice(devicesCache);
        const activeStream = active?.serial ? streams.get(active.serial) : null;
        const dims = activeStream?.dimensions() ?? null;
        surfaceInputState.resetTouch(activeStream?.getScrcpySession() ?? null, dims?.width ?? 0, dims?.height ?? 0);
      }
      res.writeHead(204).end();
      return;
    }
    if (method === "POST" && pathname === SURFACE_RESIZE_PATH) {
      const raw = await readBody(req);
      if (!readSurfaceResizeRequest(raw)) {
        json(res, 400, { error: "Invalid resize request" });
        return;
      }
      json(res, 400, { error: "fixed size" });
      return;
    }
    if (method === "GET" && pathname === SURFACE_CLIPBOARD_PATH) {
      const active = pickActiveDevice(devicesCache);
      const session = active?.serial ? streams.get(active.serial)?.getScrcpySession() ?? null : null;
      if (!session) {
        json(res, 404, { error: "No active scrcpy session" });
        return;
      }
      const elapsed = Date.now() - surfaceInputState.lastCopyAt;
      if (elapsed >= 0 && elapsed < 150) {
        await new Promise((r) => setTimeout(r, 150 - elapsed));
      }
      const text = await session.fetchClipboard(700);
      if (!text) {
        json(res, 404, { error: "Clipboard empty" });
        return;
      }
      json(res, 200, { text });
      return;
    }
    if (method === "GET" && pathname === "/page/frame") {
      await handlePageFrame(res, url);
      return;
    }
    if (method === "GET" && pathname === "/page/video") {
      await handlePageVideo(res, url);
      return;
    }
    if (method === "POST" && pathname === "/page/input") {
      await handlePageInput(req, res);
      return;
    }
    if (method === "GET" && pathname === "/state") {
      const refresh = url.searchParams.get("refresh") === "1";
      if (refresh || devicesCache.length === 0) {
        await refreshDevices(true);
      }
      json(res, 200, buildStateSnapshot(url.searchParams.get("id")));
      return;
    }
    if (method === "POST" && pathname === "/select") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      await refreshDevices(false);
      if (typeof body.id === "string" && body.id) {
        const match = findDeviceMatch(devicesCache, body.id);
        if (!match) {
          json(res, 404, { error: `Device not found: ${body.id}` });
          return;
        }
        selectedId = match.id;
        noteAction(`Selected ${match.label}`);
        wakePlaceholderWaiters();
        if (match.state === "booted" && match.serial) {
          const [app, rot] = await Promise.all([
            deps.getAppearance(match.serial),
            deps.getRotation(match.serial)
          ]);
          if (app !== null)
            appearanceBySerial.set(match.serial, app);
          else
            appearanceBySerial.delete(match.serial);
          rotationBySerial.set(match.serial, rot);
          const now = Date.now();
          appearanceSyncedAt.set(match.serial, now);
          rotationSyncedAt.set(match.serial, now);
        }
      }
      json(res, 200, buildStateSnapshot());
      return;
    }
    if (method === "POST" && pathname === "/connect") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      const rawAddress = typeof body.address === "string" ? body.address.trim() : "";
      if (!rawAddress) {
        json(res, 400, {
          error: '"address" (host:port) is required.',
          message: '"address" (host:port) is required.'
        });
        return;
      }
      const normalized = normalizeTcpAddress(rawAddress);
      try {
        const msg = await connectTcpDeduped(normalized);
        disconnectedTcpTargets.delete(normalized);
        await refreshDevices(true, { force: true });
        const matched = findDeviceMatch(devicesCache, normalized) ?? findDeviceMatch(devicesCache, rawAddress);
        if (matched && body.select !== false) {
          selectedId = matched.id;
          if (matched.state === "booted" && matched.serial && (!appearanceSyncedAt.has(matched.serial) || !rotationSyncedAt.has(matched.serial))) {
            const [app, rot] = await Promise.all([
              deps.getAppearance(matched.serial),
              deps.getRotation(matched.serial)
            ]);
            if (app !== null)
              appearanceBySerial.set(matched.serial, app);
            else
              appearanceBySerial.delete(matched.serial);
            rotationBySerial.set(matched.serial, rot);
            const now = Date.now();
            appearanceSyncedAt.set(matched.serial, now);
            rotationSyncedAt.set(matched.serial, now);
          }
        }
        noteAction(msg);
        wakePlaceholderWaiters();
        json(res, 200, {
          ...buildStateSnapshot(),
          detail: msg,
          connectedAddress: matched?.serial ?? normalized,
          ...matched ? { connectedId: matched.id } : {}
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 502, { error: message, message });
      }
      return;
    }
    if (method === "POST" && pathname === "/boot") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      const id = typeof body.id === "string" ? body.id : undefined;
      const bodyAvd = typeof body.avdName === "string" ? body.avdName : undefined;
      await refreshDevices(false);
      let avdName = bodyAvd?.trim() || null;
      if (!avdName && id) {
        const match = devicesCache.find((d) => d.id === id || d.avdName === id);
        avdName = match?.avdName ?? (id.startsWith("avd:") ? id.slice(4) : null);
      }
      if (!avdName) {
        const active = pickActiveDevice(devicesCache);
        avdName = active?.avdName ?? null;
      }
      if (!avdName) {
        json(res, 400, { error: "Select an AVD to boot." });
        return;
      }
      bootingAvds.add(avdName);
      try {
        const booted = await deps.bootAvd(avdName, { headless: true });
        if (body.select !== false)
          selectedId = booted.id;
        noteAction(`Booted ${booted.label}`);
        await refreshDevices(true, { force: true });
        wakePlaceholderWaiters();
        json(res, 200, buildStateSnapshot());
      } finally {
        bootingAvds.delete(avdName);
      }
      return;
    }
    if (method === "POST" && pathname === "/shutdown") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveShutdownTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      await streams.stop(serial);
      const msg = await deps.shutdownDevice(serial);
      recordTcpDisconnected(serial);
      clearSelectedIfMatches(serial);
      clearSessionSelectionsForSerial(serial);
      clearDeviceMetadata(serial);
      noteAction(msg);
      await refreshDevices(false, { force: true });
      wakePlaceholderWaiters();
      json(res, 200, buildStateSnapshot());
      return;
    }
    if (method === "POST" && pathname === "/button") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const session = streams.get(serial)?.getScrcpySession() ?? null;
      const keyMap = {
        back: KEYCODE_BACK,
        home: KEYCODE_HOME,
        recents: KEYCODE_APP_SWITCH,
        power: KEYCODE_POWER,
        lock: KEYCODE_POWER,
        volume_up: KEYCODE_VOLUME_UP,
        volume_down: KEYCODE_VOLUME_DOWN
      };
      const keycode = keyMap[String(body.name ?? "").toLowerCase()];
      if (!keycode) {
        json(res, 400, { error: `Unknown button: ${String(body.name)}` });
        return;
      }
      await injectAndroidKey(serial, keycode, session);
      noteAction(`Pressed ${body.name}`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }
    if (method === "POST" && pathname === "/rotate") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const nextRotation = await withDeviceLock(serial, () => deps.setRotation(serial, body.rotation));
      rotationBySerial.set(serial, nextRotation);
      rotationSyncedAt.set(serial, Date.now());
      noteAction(`Rotated to ${nextRotation}°`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }
    if (method === "POST" && pathname === "/appearance") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const appliedAppearance = await withDeviceLock(serial, async () => {
        let curAppearance = appearanceBySerial.get(serial) ?? null;
        if (body.mode === undefined && curAppearance === null) {
          curAppearance = await deps.getAppearance(serial);
        }
        const nextMode = body.mode ?? (curAppearance === "dark" ? "light" : "dark");
        return deps.setAppearance(serial, nextMode);
      });
      appearanceBySerial.set(serial, appliedAppearance);
      appearanceSyncedAt.set(serial, Date.now());
      noteAction(`Appearance: ${appliedAppearance}`);
      json(res, 200, buildStateSnapshot(body.id));
      return;
    }
    if (method === "POST" && pathname === "/quality") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      if (body.value === "full" || body.value === "balanced" || body.value === "fast") {
        streamConfig = qualityStreamConfig(body.value);
        await streams.applyConfig(streamConfig);
        noteAction(`Stream quality: ${body.value}`);
      }
      json(res, 200, buildStateSnapshot(url.searchParams.get("id")));
      return;
    }
    if (method === "POST" && pathname === "/stream-config") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      const patch = parseStreamConfigPatch(body);
      if (!patch) {
        const msg = "Invalid stream config patch: provide at least one valid field (maxSize, maxFps, bitRate, codec, jpegQ).";
        json(res, 400, { error: msg, message: msg });
        return;
      }
      streamConfig = { ...streamConfig, ...patch };
      await streams.applyConfig(streamConfig);
      const preset = matchingQualityPreset(streamConfig);
      noteAction(preset === "custom" ? `Stream config: ${streamConfig.maxSize === 0 ? "Native" : `${streamConfig.maxSize}p`} ${streamConfig.maxFps}fps ${streamConfig.codec.toUpperCase()}` : `Stream quality: ${preset}`);
      json(res, 200, buildStateSnapshot(url.searchParams.get("id")));
      return;
    }
    if (method === "POST" && pathname === "/frame") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      framed = body.on !== false;
      json(res, 200, buildStateSnapshot(url.searchParams.get("id")));
      return;
    }
    if (method === "POST" && pathname === "/open-url") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const msg = await withDeviceLock(serial, () => deps.openUrl(serial, String(body.url ?? "")));
      noteAction(`Opened ${body.url}`);
      json(res, 200, { ...buildStateSnapshot(body.id), detail: msg });
      return;
    }
    if (method === "POST" && pathname === "/install-apk") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      let serial;
      try {
        serial = resolveSerialTarget(body.id);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        json(res, 400, { error: message, message });
        return;
      }
      const msg = await withDeviceLock(serial, () => deps.installApk(serial, String(body.apkPath ?? "")));
      noteAction("Installed APK");
      json(res, 200, { ...buildStateSnapshot(body.id), detail: msg });
      return;
    }
    if (method === "GET" && pathname === "/status") {
      await refreshDevices(false);
      json(res, 200, buildStatusView(buildStateSnapshot()));
      return;
    }
    if (method === "POST" && pathname === "/status") {
      const body = await readJsonObject(req);
      if (!body) {
        json(res, 400, { error: "Invalid JSON body", message: "Invalid JSON body" });
        return;
      }
      const actionId = String(body.id ?? "");
      if (devicesCache.length === 0) {
        await refreshDevices(false);
      }
      const target = resolveStatusAction(actionId, devicesCache);
      if (!target) {
        json(res, 404, {
          error: "Device is no longer available.",
          message: "Device is no longer available."
        });
        return;
      }
      if (target.kind === "boot") {
        const avd = target.avdName;
        bootingAvds.add(avd);
        try {
          const booted = await deps.bootAvd(avd, { headless: true });
          selectedId = booted.id;
          wakePlaceholderWaiters();
        } finally {
          bootingAvds.delete(avd);
        }
      } else {
        const serial = target.serial;
        await streams.stop(serial);
        await deps.shutdownDevice(serial);
        recordTcpDisconnected(serial);
        clearSelectedIfMatches(serial);
        clearSessionSelectionsForSerial(serial);
        clearDeviceMetadata(serial);
        wakePlaceholderWaiters();
      }
      await refreshDevices(true, { force: true });
      json(res, 200, buildStatusView(buildStateSnapshot()));
      return;
    }
    if (method === "POST" && pathname === "/agent/tool") {
      const reqBody = JSON.parse(await readBody(req));
      agentActiveUntil = Date.now() + SURFACE_AGENT_HOLD_MS;
      const sessionId = typeof reqBody.sessionId === "string" && reqBody.sessionId.trim() ? reqBody.sessionId.trim() : "default";
      const sessionSelected = sessionSelections.get(sessionId) ?? null;
      const preToolDevices = devicesCache;
      let listRefreshed = false;
      const data = await deps.executeAgentTool(reqBody.tool, reqBody.input ?? {}, {
        preferredSerial: sessionSelected,
        bootingAvds,
        onSelectDevice: (id) => {
          sessionSelections.set(sessionId, id);
        },
        onBeforeShutdown: async (serial) => {
          await streams.stop(serial);
        },
        onBootStart: (avdName) => {
          bootingAvds.add(avdName);
        },
        onBootEnd: (avdName) => {
          bootingAvds.delete(avdName);
        },
        onDeviceListChanged: async () => {
          if (reqBody.tool === "android_device" && reqBody.input?.action === "connect") {
            const addr = String(reqBody.input.address ?? reqBody.input.serial ?? "").trim();
            const norm = normalizeTcpAddress(addr);
            if (norm)
              disconnectedTcpTargets.delete(norm);
          }
          listRefreshed = true;
          await refreshDevices(true, { force: true });
        },
        onScrcpyTap: async (serial, x, y, holdMs = 45) => {
          const stream = streams.get(serial);
          const session = stream?.getScrcpySession();
          const dims = stream?.dimensions() ?? null;
          if (!session || !dims || dims.width <= 0 || dims.height <= 0)
            return false;
          const dev = devicesCache.find((d) => d.serial === serial);
          let devW = dev?.screenWidth ?? 0;
          let devH = dev?.screenHeight ?? 0;
          if (devW > 0 && devH > 0 && dims.width > dims.height !== devW > devH) {
            [devW, devH] = [devH, devW];
          }
          const sx = devW > 0 ? Math.round(x / devW * dims.width) : x;
          const sy = devH > 0 ? Math.round(y / devH * dims.height) : y;
          const pointerId = nextAgentPointerId;
          nextAgentPointerId = nextAgentPointerId >= 9n ? 2n : nextAgentPointerId + 1n;
          const ok1 = session.sendControl(encodeTouchEvent({
            action: AMOTION_ACTION_DOWN,
            pointerId,
            x: sx,
            y: sy,
            screenWidth: dims.width,
            screenHeight: dims.height
          }));
          await new Promise((r) => setTimeout(r, Math.max(40, holdMs)));
          const ok2 = session.sendControl(encodeTouchEvent({
            action: AMOTION_ACTION_UP,
            pointerId,
            x: sx,
            y: sy,
            screenWidth: dims.width,
            screenHeight: dims.height
          }));
          return ok1 && ok2;
        },
        onScrcpyText: async (serial, text) => {
          const session = streams.get(serial)?.getScrcpySession();
          if (!session)
            return false;
          return session.sendControl(encodeTextEvent(text));
        },
        onScrcpyKey: async (serial, keycode) => {
          const session = streams.get(serial)?.getScrcpySession();
          if (!session)
            return false;
          await injectAndroidKey(serial, keycode, session);
          return true;
        }
      });
      if (data && typeof data === "object") {
        const record = data;
        if (reqBody.tool === "android_device" && reqBody.input?.action === "rotate" && typeof record.serial === "string" && (record.rotation === 0 || record.rotation === 90 || record.rotation === 180 || record.rotation === 270)) {
          rotationBySerial.set(record.serial, record.rotation);
          rotationSyncedAt.set(record.serial, Date.now());
        } else if (reqBody.tool === "android_device" && reqBody.input?.action === "appearance" && typeof record.serial === "string" && (record.appearance === "light" || record.appearance === "dark")) {
          appearanceBySerial.set(record.serial, record.appearance);
          appearanceSyncedAt.set(record.serial, Date.now());
        } else if (reqBody.tool === "android_device" && reqBody.input?.action === "shutdown" && typeof record.serial === "string") {
          const serial = record.serial;
          await streams.stop(serial);
          recordTcpDisconnected(serial, preToolDevices);
          clearSelectedIfMatches(serial);
          clearSessionSelectionsForSerial(serial, preToolDevices);
          clearDeviceMetadata(serial);
          wakePlaceholderWaiters();
          if (!listRefreshed) {
            await refreshDevices(true, { force: true });
          }
        }
      }
      json(res, 200, { ok: true, data });
      return;
    }
    json(res, 404, { error: `Not found: ${pathname}` });
  }
  const server = http.createServer((req, res) => {
    if (!token || req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401).end();
      return;
    }
    route(req, res).catch((err) => {
      const message = err instanceof Error ? err.message : String(err);
      if (!res.headersSent) {
        json(res, 500, { error: message, message });
      } else {
        res.end();
      }
    });
  });
  return {
    server,
    refreshDevices,
    buildStateSnapshot,
    stop: async () => {
      await streams.stopAll();
      await new Promise((resolve) => {
        if (!server.listening) {
          resolve();
          return;
        }
        server.close(() => resolve());
      });
    }
  };
}

// src/service/state-file.ts
import { chmodSync, existsSync as existsSync3, readFileSync as readFileSync2, unlinkSync, writeFileSync as writeFileSync2 } from "node:fs";
import os3 from "node:os";
import path4 from "node:path";

// src/shared/protocol.ts
var SERVICE_DISCOVERY_FILENAME = "openchamber-android-simulator-service.json";

// src/service/state-file.ts
function discoveryFilePath() {
  return path4.join(os3.tmpdir(), SERVICE_DISCOVERY_FILENAME);
}
function writeServiceDiscovery(record) {
  const file = discoveryFilePath();
  writeFileSync2(file, JSON.stringify(record), { mode: 384 });
  try {
    chmodSync(file, 384);
  } catch {}
}
function readServiceDiscovery() {
  const file = discoveryFilePath();
  if (!existsSync3(file))
    return null;
  try {
    const raw = JSON.parse(readFileSync2(file, "utf8"));
    if (typeof raw.port === "number" && raw.port > 0 && typeof raw.token === "string" && raw.token.length > 0 && typeof raw.pid === "number") {
      return raw;
    }
  } catch {}
  return null;
}
function clearServiceDiscovery(pid) {
  const current = readServiceDiscovery();
  if (current && current.pid !== pid)
    return;
  try {
    unlinkSync(discoveryFilePath());
  } catch {}
}

// src/service/main.ts
var port = Number(process.env.OPENCHAMBER_SERVICE_PORT ?? "0");
var token = process.env.OPENCHAMBER_SERVICE_TOKEN ?? "";
var host = createServiceHost({ env: process.env });
var service = createSimulatorService({ token, host });
var pollTimer = setInterval(() => {
  service.refreshDevices(false);
}, 8000);
pollTimer.unref();
var cleanup = async () => {
  clearInterval(pollTimer);
  clearServiceDiscovery(process.pid);
  await service.stop();
};
process.on("SIGTERM", () => {
  cleanup().finally(() => process.exit(0));
});
process.on("SIGINT", () => {
  cleanup().finally(() => process.exit(0));
});
service.server.listen(port, "127.0.0.1", () => {
  const addr = service.server.address();
  const actualPort = typeof addr === "object" && addr ? addr.port : port;
  if (actualPort > 0 && token) {
    writeServiceDiscovery({
      port: actualPort,
      token,
      pid: process.pid,
      startedAt: Date.now()
    });
  }
  service.refreshDevices(true);
});
