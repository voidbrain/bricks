/** The installed Bricks catalogue address; pings run only here, never on the public site. */
export const APP_ORIGIN = 'http://127.0.0.1:4360';
export const PING_INTERVAL_MS = 60_000;

export interface AppPingEnv {
  origin: string;
  doc: Pick<Document, 'visibilityState' | 'addEventListener' | 'removeEventListener'>;
  send: (url: string, init: RequestInit) => Promise<unknown>;
  intervalMs?: number;
}

/** Pings POST /app/ping at once and once a minute while visible on the installed app. */
export function startAppPing(env?: Partial<AppPingEnv>): () => void {
  const origin = env?.origin ?? globalThis.location?.origin ?? '';
  if (origin !== APP_ORIGIN) return () => undefined;

  const doc = env?.doc ?? globalThis.document;
  const send = env?.send ?? ((url: string, init: RequestInit) => globalThis.fetch(url, init));
  const intervalMs = env?.intervalMs ?? PING_INTERVAL_MS;

  let timer: ReturnType<typeof setInterval> | undefined;
  const stopTimer = () => {
    if (timer === undefined) return;
    clearInterval(timer);
    timer = undefined;
  };
  const ping = () => {
    if (doc.visibilityState !== 'visible') return;
    void Promise.resolve(send('/app/ping', { method: 'POST' })).catch(() => undefined);
  };
  const sync = () => {
    stopTimer();
    if (doc.visibilityState !== 'visible') return;
    ping();
    timer = setInterval(ping, intervalMs);
  };

  sync();
  doc.addEventListener('visibilitychange', sync);
  return () => {
    stopTimer();
    doc.removeEventListener('visibilitychange', sync);
  };
}
