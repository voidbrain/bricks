import { APP_ORIGIN, PING_INTERVAL_MS, startAppPing } from './app-ping';

function fakeDocument(initial: DocumentVisibilityState = 'visible') {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    doc: {
      get visibilityState(): DocumentVisibilityState {
        return state;
      },
      addEventListener(type: string, listener: EventListenerOrEventListenerObject) {
        if (type === 'visibilitychange' && typeof listener === 'function') {
          listeners.add(listener as () => void);
        }
      },
      removeEventListener(type: string, listener: EventListenerOrEventListenerObject) {
        if (type === 'visibilitychange' && typeof listener === 'function') {
          listeners.delete(listener as () => void);
        }
      },
    },
    listenerCount: () => listeners.size,
    setVisible(next: DocumentVisibilityState) {
      state = next;
      for (const fn of listeners) fn();
    },
  };
}

describe('startAppPing', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('does nothing outside the installed catalogue address', () => {
    const others = [
      'https://voidbrain.github.io',
      'http://localhost:4360',
      'http://localhost:4200',
      'http://127.0.0.1:4300',
      '',
    ];
    for (const origin of others) {
      const { doc, listenerCount } = fakeDocument('visible');
      const send = vi.fn(() => Promise.resolve());
      const stop = startAppPing({ origin, doc, send });
      vi.advanceTimersByTime(PING_INTERVAL_MS * 5);
      expect(send).not.toHaveBeenCalled();
      expect(listenerCount()).toBe(0);
      stop();
    }
  });

  it('pings at once and every minute while visible, and pauses when hidden', () => {
    const { doc, listenerCount, setVisible } = fakeDocument('visible');
    const send = vi.fn(() => Promise.resolve());
    const stop = startAppPing({ origin: APP_ORIGIN, doc, send });

    expect(send).toHaveBeenCalledTimes(1);
    expect(send).toHaveBeenLastCalledWith('/app/ping', { method: 'POST' });
    expect(listenerCount()).toBe(1);

    vi.advanceTimersByTime(PING_INTERVAL_MS);
    expect(send).toHaveBeenCalledTimes(2);

    vi.advanceTimersByTime(PING_INTERVAL_MS);
    expect(send).toHaveBeenCalledTimes(3);

    setVisible('hidden');
    vi.advanceTimersByTime(PING_INTERVAL_MS * 5);
    expect(send).toHaveBeenCalledTimes(3);

    setVisible('visible');
    expect(send).toHaveBeenCalledTimes(4);

    vi.advanceTimersByTime(PING_INTERVAL_MS);
    expect(send).toHaveBeenCalledTimes(5);

    stop();
    expect(listenerCount()).toBe(0);
    vi.advanceTimersByTime(PING_INTERVAL_MS * 5);
    expect(send).toHaveBeenCalledTimes(5);
  });

  it('waits until the tab is visible when opened hidden', () => {
    const { doc, setVisible } = fakeDocument('hidden');
    const send = vi.fn(() => Promise.resolve());
    const stop = startAppPing({ origin: APP_ORIGIN, doc, send });

    vi.advanceTimersByTime(PING_INTERVAL_MS * 3);
    expect(send).not.toHaveBeenCalled();

    setVisible('visible');
    expect(send).toHaveBeenCalledTimes(1);

    stop();
  });

  it('stays quiet when the app stops answering', async () => {
    const { doc } = fakeDocument('visible');
    const send = vi.fn(() => Promise.reject(new Error('offline')));
    const stop = startAppPing({ origin: APP_ORIGIN, doc, send });

    vi.advanceTimersByTime(PING_INTERVAL_MS);
    await Promise.resolve();
    expect(send).toHaveBeenCalledTimes(2);

    stop();
  });
});
