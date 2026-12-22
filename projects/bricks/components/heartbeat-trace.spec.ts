import { Component, signal } from '@angular/core';
import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BxHeartbeatTrace, type HeartbeatState } from './heartbeat-trace';

// F-076-T01: a live pulse line for NERV's EVA cages (𖣂 NERV:F-130-T31).
@Component({
  imports: [BxHeartbeatTrace],
  template: `
    <bx-heartbeat-trace id="beats" label="EVA-01 heartbeat" [beats]="beats()" [state]="state()" />
    <bx-heartbeat-trace id="rate" label="EVA-02 heartbeat" [rate]="60" />
    <bx-heartbeat-trace
      id="it"
      label="Battito EVA-03"
      state="late"
      [rate]="30"
      [stateLabels]="{ alive: 'Vivo', late: 'In ritardo', stopped: 'Fermo' }"
    />
  `,
})
class Host {
  readonly beats = signal<readonly number[]>([1000, 2000, 3000, 4000]);
  readonly state = signal<HeartbeatState>('alive');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const spikes = (d: string | null) => (d ?? '').split(' ').filter((p) => p.endsWith(',2')).length;

describe('bx-heartbeat-trace', () => {
  it('is an image named by its label and its state in words, the word also shown', async () => {
    const { el } = await render();
    const t = el.querySelector('#beats')!;
    expect(t.getAttribute('role')).toBe('img');
    expect(t.getAttribute('aria-label')).toBe('EVA-01 heartbeat: Alive');
    expect(t.getAttribute('data-state')).toBe('alive');
    expect(t.querySelector('.bx-heartbeat-trace-state')?.textContent?.trim()).toBe('Alive');
  });

  it("says the state in the host's words", async () => {
    const { el } = await render();
    const t = el.querySelector('#it')!;
    expect(t.getAttribute('aria-label')).toBe('Battito EVA-03: In ritardo');
    expect(t.getAttribute('data-state')).toBe('late');
  });

  it('draws one spike a beat, from timestamps or from a rate over the window', async () => {
    const { el } = await render();
    expect(
      spikes(el.querySelector('#beats path.bx-heartbeat-trace-trace')!.getAttribute('d')),
    ).toBe(4);
    // 60 a minute over the default 10 s window: a beat at 0 s and every second back to -10 s.
    expect(spikes(el.querySelector('#rate path.bx-heartbeat-trace-trace')!.getAttribute('d'))).toBe(
      11,
    );
  });

  it('a stopped heartbeat draws a flat line and no sweep', async () => {
    const { fixture, el } = await render();
    fixture.componentInstance.state.set('stopped');
    await fixture.whenStable();
    const t = el.querySelector('#beats')!;
    expect(t.getAttribute('aria-label')).toBe('EVA-01 heartbeat: Stopped');
    expect(spikes(t.querySelector('path.bx-heartbeat-trace-trace')!.getAttribute('d'))).toBe(0);
    expect(t.querySelector('.bx-heartbeat-trace-sweep')).toBeNull();
  });

  it('a poll bringing the same beats leaves the trace and its sweep untouched', async () => {
    const { fixture, el } = await render();
    const t = el.querySelector('#beats')!;
    const path = t.querySelector('path.bx-heartbeat-trace-trace')!;
    const sweep = t.querySelector('.bx-heartbeat-trace-sweep')!;
    const changes: MutationRecord[] = [];
    const observer = new MutationObserver((m) => changes.push(...m));
    observer.observe(t, { attributes: true, childList: true, subtree: true });
    fixture.componentInstance.beats.set([1000, 2000, 3000, 4000]);
    await fixture.whenStable();
    observer.disconnect();
    expect(changes).toEqual([]);
    expect(t.querySelector('path.bx-heartbeat-trace-trace')).toBe(path);
    expect(t.querySelector('.bx-heartbeat-trace-sweep')).toBe(sweep);
  });

  it('a hidden page pauses the sweep, and showing the page again resumes it', async () => {
    const { fixture, el } = await render();
    const t = el.querySelector('#beats')!;
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    await fixture.whenStable();
    expect(t.hasAttribute('data-paused')).toBe(true);
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await fixture.whenStable();
    expect(t.hasAttribute('data-paused')).toBe(false);
    hidden.mockRestore();
  });
});
