import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxWiringBoard, type BoardOp, type BoardSurface } from './public-api';

// F-043-T03: an invented flight controller wired to one ESC.
const wiring = (patch: Partial<BoardSurface['props']> = {}): BoardSurface['props'] => ({
  title: 'Quad wiring',
  readOnly: false,
  items: [
    {
      id: 'fc',
      kind: 'box',
      x: 0,
      y: 0,
      w: 160,
      h: 120,
      label: 'Flight controller',
      pads: [
        { id: 'm1', label: 'M1', side: 'e' },
        { id: 'gnd', label: 'GND', side: 'e' },
      ],
    },
    {
      id: 'esc',
      kind: 'box',
      x: 300,
      y: 0,
      w: 140,
      h: 120,
      label: 'ESC',
      pads: [
        { id: 's1', label: 'S1', side: 'w' },
        { id: 'gnd', label: 'GND', side: 'w' },
      ],
    },
  ],
  links: [{ id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1' }],
  ...patch,
});

@Component({
  imports: [BxWiringBoard],
  template: `<bx-wiring-board [board]="board()" [headingLevel]="level()" author="owner" (changed)="ops.push($event)" />`,
})
class Host {
  readonly board = signal<unknown>(wiring());
  readonly level = signal(3);
  readonly ops: BoardOp[] = [];
}

async function render(board: unknown = wiring()) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.board.set(board);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const part = (id: string) => el.querySelector<SVGGElement>(`[data-board-id="${id}"]`)!;
  const pad = (part: string, id: string) =>
    el.querySelector<SVGGElement>(`[data-pad="${part} ${id}"]`)!;
  const key = async (target: Element, k: string, init: KeyboardEventInit = {}) => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }),
    );
    await fixture.whenStable();
  };
  const button = (name: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('button')].find(
      (b) => b.textContent?.trim() === name || b.getAttribute('aria-label') === name,
    )!;
  const select = async (name: string, value: string) => {
    const s = el.querySelector<HTMLSelectElement>(`select[name="${name}"]`)!;
    s.value = value;
    s.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  return { fixture, el, part, pad, key, button, select, host: fixture.componentInstance };
}

describe('bx-wiring-board (F-043-T03)', () => {
  it('draws parts, their pads on the named sides and a wire from pad to pad, each named', async () => {
    const { el, part, pad } = await render();
    expect(part('fc').getAttribute('aria-label')).toBe('Part: Flight controller, 2 pads');
    expect(pad('fc', 'm1').getAttribute('aria-label')).toBe('Pad M1 of Flight controller, east');
    expect(pad('fc', 'm1').getAttribute('tabindex')).toBe('0');
    // Two pads on the east side share it evenly: at a third and two thirds of its height.
    const dot = (p: SVGGElement) => p.querySelector('circle')!;
    expect([dot(pad('fc', 'm1')), dot(pad('fc', 'gnd'))].map((c) => c.getAttribute('cy'))).toEqual([
      '40',
      '80',
    ]);
    expect(dot(pad('fc', 'm1')).getAttribute('cx')).toBe('160');
    const wire = el.querySelector('path.bx-wiring-board-wire[data-wire-id="w1"]')!;
    expect(wire.getAttribute('d')).toMatch(/^M160 40 /);
    expect(wire.getAttribute('d')).toMatch(/ 300 40$/);
    expect(el.querySelector('.bx-wiring-board-wiring-list')?.textContent).toContain(
      'Flight controller M1 → ESC S1',
    );
  });

  it('moves a part by arrow keys and its wire follows', async () => {
    const { el, part, key, host } = await render();
    await key(part('fc'), 'ArrowDown');
    expect(host.ops).toEqual([{ op: 'move', by: 'owner', id: 'fc', x: 0, y: 10 }]);
    expect(el.querySelector('path.bx-wiring-board-wire')!.getAttribute('d')).toMatch(/^M160 50 /);
  });

  it('wires two pads by keys: Enter picks a pad, Enter on a pad of another part connects them', async () => {
    const { el, pad, key, host } = await render();
    await key(pad('fc', 'gnd'), 'Enter');
    expect(pad('fc', 'gnd').getAttribute('aria-pressed')).toBe('true');
    await key(pad('esc', 'gnd'), 'Enter');
    expect(host.ops).toEqual([
      {
        op: 'connect',
        by: 'owner',
        link: { id: 'wire-1', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd' },
      },
    ]);
    expect(el.querySelectorAll('path.bx-wiring-board-wire')).toHaveLength(2);
    expect(pad('fc', 'gnd').getAttribute('aria-pressed')).toBe('false');
  });

  it('B-138-T01: a part and a pad with spaces in their ids are wired by key as the others', async () => {
    const board = wiring({
      items: [
        {
          id: 'motor 1',
          kind: 'box',
          x: 0,
          y: 0,
          w: 160,
          h: 120,
          label: 'Motor',
          pads: [{ id: 'p 1', label: 'P1', side: 'e' }],
        },
        {
          id: 'esc 2',
          kind: 'box',
          x: 300,
          y: 0,
          w: 140,
          h: 120,
          label: 'ESC',
          pads: [{ id: 's 1', label: 'S1', side: 'w' }],
        },
      ],
      links: [],
    });
    const { pad, key, host } = await render(board);
    await key(pad('motor 1', 'p 1'), 'Enter');
    expect(pad('motor 1', 'p 1').getAttribute('aria-pressed')).toBe('true');
    await key(pad('esc 2', 's 1'), 'Enter');
    expect(host.ops).toEqual([
      {
        op: 'connect',
        by: 'owner',
        link: { id: 'wire-1', from: 'motor 1', to: 'esc 2', fromPad: 'p 1', toPad: 's 1' },
      },
    ]);
  });

  it('Escape drops a picked pad; a second press on the same pad drops it too', async () => {
    const { pad, key, host } = await render();
    await key(pad('fc', 'gnd'), ' ');
    await key(pad('fc', 'gnd'), 'Escape');
    expect(pad('fc', 'gnd').getAttribute('aria-pressed')).toBe('false');
    await key(pad('fc', 'gnd'), 'Enter');
    await key(pad('fc', 'gnd'), 'Enter');
    expect(pad('fc', 'gnd').getAttribute('aria-pressed')).toBe('false');
    expect(host.ops).toEqual([]);
  });

  it('the wiring list adds a pad, adds a wire and removes a wire without the board', async () => {
    const { el, button, select, fixture, host } = await render();
    await select('pad-part', 'esc');
    await select('pad-side', 's');
    const label = el.querySelector<HTMLInputElement>('input[name="pad-label"]')!;
    label.value = 'VIN';
    label.dispatchEvent(new Event('input'));
    button('Add pad').click();
    await fixture.whenStable();
    expect(host.ops.at(-1)).toEqual({
      op: 'pad',
      by: 'owner',
      id: 'esc',
      pad: { id: 'pad-1', label: 'VIN', side: 's' },
    });
    await select('wire-from', 'fc gnd');
    await select('wire-to', 'esc pad-1');
    button('Add wire').click();
    await fixture.whenStable();
    expect(host.ops.at(-1)).toMatchObject({
      op: 'connect',
      link: { from: 'fc', fromPad: 'gnd', to: 'esc', toPad: 'pad-1' },
    });
    button('Remove wire Flight controller M1 → ESC S1').click();
    await fixture.whenStable();
    expect(host.ops.at(-1)).toEqual({ op: 'disconnect', by: 'owner', id: 'w1' });
    expect(el.querySelectorAll('path.bx-wiring-board-wire')).toHaveLength(1);
  });

  it('removes an unwired pad from the list, and a wired pad stays', async () => {
    const { button, fixture, host } = await render();
    button('Remove pad GND of Flight controller').click();
    await fixture.whenStable();
    expect(host.ops).toEqual([{ op: 'unpad', by: 'owner', id: 'fc', pad: 'gnd' }]);
    // M1 is wired: the board rules refuse, and nothing is emitted.
    button('Remove pad M1 of Flight controller').click();
    await fixture.whenStable();
    expect(host.ops).toHaveLength(1);
  });

  it('a read-only board keeps pan and zoom only; an invalid board says so', async () => {
    const ro = await render(wiring({ readOnly: true }));
    expect(ro.pad('fc', 'm1').getAttribute('tabindex')).toBeNull();
    expect(ro.el.querySelector('select[name="pad-part"]')).toBeNull();
    expect(ro.button('Zoom in')).toBeTruthy();
    TestBed.resetTestingModule();
    const bad = await render({ ...wiring(), links: [{ id: 'w', from: 'fc', to: 'esc' }] });
    expect(bad.el.textContent).toContain('Invalid wiring board');
  });

  it("F-090-T01: a part's name stands above its box, a note's text stays inside", async () => {
    const note = { id: 'n', kind: 'note' as const, x: 0, y: 200, w: 100, h: 60, label: 'Spare' };
    const { part } = await render(wiring({ items: [...wiring().items, note] }));
    const text = (id: string) => part(id).querySelector('text')!;
    expect(Number(text('esc').getAttribute('y'))).toBeLessThan(-5);
    expect(text('esc').getAttribute('x')).toBe('300');
    expect(Number(text('n').getAttribute('y'))).toBeGreaterThan(200);
  });

  it('F-090-T01: the host sets the heading level, 3 by default and for anything else', async () => {
    const { fixture, el, host } = await render();
    const level = () => {
      const h = el.querySelector('.bx-wiring-board-title')!;
      return h.getAttribute('aria-level') ?? h.tagName.slice(1);
    };
    expect(level()).toBe('3');
    host.level.set(2);
    await fixture.whenStable();
    expect(level()).toBe('2');
    host.level.set(9);
    await fixture.whenStable();
    expect(level()).toBe('3');
  });

  it("F-090-T01: a read-only board is as tall as its drawing at every zoom, and up and down stay the page's", async () => {
    const { el, key, button, fixture } = await render(wiring({ readOnly: true }));
    const svg = el.querySelector<SVGSVGElement>('svg.bx-wiring-board-board')!;
    const box = () => svg.getAttribute('viewBox')!.split(' ').map(Number);
    const [x, y, w, h] = box() as [number, number, number, number];
    // The parts (0 to 440, 0 to 120) and the names above them, and little more.
    expect(x).toBeLessThan(0);
    expect(x + w).toBeGreaterThan(440);
    expect(w).toBeLessThan(470);
    expect(y).toBeLessThan(-20);
    expect(h).toBeLessThan(170);
    button('Zoom in').click();
    await fixture.whenStable();
    expect(box()[2]).toBeLessThan(w);
    expect(box()[3]).toBe(h);
    await key(svg, 'ArrowDown');
    expect(box()[1]).toBe(y);
    const left = box()[0];
    await key(svg, 'ArrowRight');
    expect(box()[0]).toBeGreaterThan(left!);
  });

  it('F-090-T02: a legend names only the kinds the board has, and each wire says its kind', async () => {
    const plain = await render();
    expect(plain.el.querySelector('.bx-wiring-board-legend')).toBeNull();
    expect(plain.el.querySelector('[data-wire-id]')!.getAttribute('data-kind')).toBeNull();
    TestBed.resetTestingModule();
    const { el } = await render(
      wiring({
        links: [
          { id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1', kind: 'signal' },
          { id: 'w2', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd', kind: 'ground' },
        ],
      }),
    );
    const legend = [...el.querySelectorAll('.bx-wiring-board-legend li')];
    expect(legend.map((li) => li.textContent?.trim())).toEqual(['Ground', 'Signal and data']);
    const wire = el.querySelector('path[data-wire-id="w1"]')!;
    expect(wire.getAttribute('data-kind')).toBe('signal');
    expect(wire.getAttribute('aria-label')).toBe('Flight controller M1 to ESC S1: signal and data');
    expect(el.querySelector('.bx-wiring-board-wiring-list')!.textContent).toContain(
      'Flight controller GND → ESC GND: ground',
    );
  });

  it("F-090-T02: a wire's warning shows with its mark and in words, above the other wires, without picking it", async () => {
    const warning = 'Plus goes to ground: a short circuit if soldered';
    const { el } = await render(
      wiring({
        links: [
          { id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 'gnd', kind: 'plus', warning },
          { id: 'w2', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 's1', kind: 'signal' },
        ],
      }),
    );
    const wires = [...el.querySelectorAll('path.bx-wiring-board-wire')];
    expect(wires.at(-1)!.getAttribute('data-wire-id')).toBe('w1');
    expect(wires.at(-1)!.getAttribute('aria-label')).toBe(
      `Flight controller M1 to ESC GND: plus. Warning: ${warning}`,
    );
    expect(el.querySelectorAll('.bx-wiring-board-warning-mark')).toHaveLength(1);
    expect(el.querySelector('.bx-wiring-board-warnings')!.textContent).toContain(warning);
    expect(el.querySelector('.bx-wiring-board-warnings')!.textContent).toContain(
      'Flight controller M1 to ESC GND',
    );
    expect(el.querySelector('.bx-wiring-board-wiring-list')!.textContent).toContain(warning);
  });

  it('F-043-T04: a tone shows as a mark with its own sign, is named in a legend and said in words', async () => {
    const plain = await render();
    expect(plain.el.querySelector('.bx-wiring-board-tones, .bx-wiring-board-tone-mark')).toBeNull();
    TestBed.resetTestingModule();
    const [fc, esc] = wiring().items;
    const { el, part, pad } = await render(
      wiring({
        items: [
          { ...fc!, tone: 'danger' },
          { ...esc!, pads: [{ ...esc!.pads![0]!, tone: 'warn' }, esc!.pads![1]!] },
        ],
        links: [{ ...wiring().links[0]!, kind: 'signal', warning: 'Check it', tone: 'ok' }],
      }),
    );
    const legend = [...el.querySelectorAll('.bx-wiring-board-tones li')];
    expect(legend.map((li) => li.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
      '✓ Good',
      '? To check',
      '× Damaged',
    ]);
    expect(part('fc').getAttribute('data-tone')).toBe('danger');
    expect(part('fc').textContent).toContain('×');
    expect(part('fc').getAttribute('aria-label')).toBe('Part: Flight controller, 2 pads, damaged');
    expect(part('esc').getAttribute('data-tone')).toBeNull();
    expect(pad('esc', 's1').getAttribute('data-tone')).toBe('warn');
    expect(pad('esc', 's1').textContent).toContain('?');
    expect(pad('esc', 's1').getAttribute('aria-label')).toBe('Pad S1 of ESC, west, to check');
    // The wire keeps its kind and its warning, and the tone has its own mark beside the warning's.
    const wire = el.querySelector('path[data-wire-id="w1"]')!;
    expect(wire.getAttribute('data-kind')).toBe('signal');
    expect(wire.getAttribute('aria-label')).toBe(
      'Flight controller M1 to ESC S1: signal and data, good. Warning: Check it',
    );
    const under = el.querySelector('path.bx-wiring-board-wire-tone')!;
    expect(under.getAttribute('data-tone')).toBe('ok');
    expect(under.getAttribute('d')).toBe(wire.getAttribute('d'));
    const marks = el.querySelectorAll('.bx-wiring-board-warning-mark, .bx-wiring-board-wire-mark');
    expect(new Set([...marks].map((m) => m.getAttribute('transform'))).size).toBe(2);
    const list = el
      .querySelector('.bx-wiring-board-wiring-list')!
      .textContent!.replace(/\s+/g, ' ');
    expect(list).toContain('Flight controller: damaged');
    expect(list).toContain('S1 (west): to check');
  });

  it('F-043-T04: the wiring list sets and takes off a tone; a read-only board has no such form', async () => {
    const { el, part, pad, button, select, fixture, host } = await render();
    const mark = async (what: string, tone: string) => {
      await select('tone-of', what);
      await select('tone', tone);
      button('Set mark').click();
      await fixture.whenStable();
    };
    await mark('part fc', 'danger');
    expect(host.ops.at(-1)).toEqual({ op: 'tone', by: 'owner', id: 'fc', tone: 'danger' });
    expect(part('fc').getAttribute('data-tone')).toBe('danger');
    await mark('pad esc gnd', 'info');
    expect(host.ops.at(-1)).toEqual({
      op: 'tone',
      by: 'owner',
      id: 'esc',
      pad: 'gnd',
      tone: 'info',
    });
    expect(pad('esc', 'gnd').getAttribute('data-tone')).toBe('info');
    await mark('wire w1', 'warn');
    expect(host.ops.at(-1)).toEqual({ op: 'tone', by: 'owner', id: 'w1', tone: 'warn' });
    await mark('part fc', '');
    expect(host.ops.at(-1)).toEqual({ op: 'tone', by: 'owner', id: 'fc', tone: null });
    expect(part('fc').getAttribute('data-tone')).toBeNull();
    TestBed.resetTestingModule();
    const ro = await render(wiring({ readOnly: true }));
    expect(ro.el.querySelector('select[name="tone-of"]')).toBeNull();
    expect(el).not.toBe(ro.el);
  });

  it('F-090-T03: a wire is picked by key on a read-only board, said in words, and let go again', async () => {
    const { el, key } = await render(
      wiring({
        readOnly: true,
        links: [
          { id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1', kind: 'signal' },
          { id: 'w2', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd', kind: 'ground' },
        ],
      }),
    );
    const wire = (id: string) => el.querySelector<SVGPathElement>(`path[data-wire-id="${id}"]`)!;
    const said = () => el.querySelector('.bx-wiring-board-picked')!.textContent!.trim();
    expect(said()).toBe('Pick a wire or a pad to see both ends.');
    // One tab stop for all the wires; the arrow keys go from wire to wire.
    const stops = () => [wire('w1'), wire('w2')].map((w) => w.getAttribute('tabindex'));
    expect(stops()).toEqual(['0', '-1']);
    wire('w1').focus();
    await key(wire('w1'), 'ArrowDown');
    expect(stops()).toEqual(['-1', '0']);
    expect(document.activeElement).toBe(wire('w2'));
    await key(wire('w2'), 'Enter');
    expect(said()).toBe('Flight controller GND to ESC GND: ground');
    expect(wire('w2').getAttribute('aria-pressed')).toBe('true');
    expect(wire('w1').getAttribute('aria-pressed')).toBe('false');
    expect(
      [...el.querySelectorAll('.bx-wiring-board-end')].map((p) => p.getAttribute('data-pad')),
    ).toEqual(['fc gnd', 'esc gnd']);
    await key(wire('w2'), 'Enter');
    expect(wire('w2').getAttribute('aria-pressed')).toBe('false');
    await key(wire('w2'), ' ');
    expect(wire('w2').getAttribute('aria-pressed')).toBe('true');
    await key(wire('w2'), 'Escape');
    expect(said()).toBe('Pick a wire or a pad to see both ends.');
  });

  it('F-090-T03: a plain click, as a screen reader sends it, picks a wire; the click after a press does not undo it', async () => {
    const { el, fixture } = await render(wiring({ readOnly: true }));
    const wire = el.querySelector<SVGPathElement>('path[data-wire-id="w1"]')!;
    const click = async (detail: number) => {
      wire.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }));
      await fixture.whenStable();
      return wire.getAttribute('aria-pressed');
    };
    expect(await click(0)).toBe('true');
    expect(await click(1)).toBe('true');
    expect(await click(0)).toBe('false');
  });

  it('F-090-T03: while a part is dragged its blocked wires are plain curves, and go around once it is let go', async () => {
    const wall = { id: 'wall', kind: 'box' as const, x: 200, y: 300, w: 60, h: 300, label: 'Wall' };
    const { el, part, fixture } = await render(wiring({ items: [...wiring().items, wall] }));
    const svg = el.querySelector<SVGSVGElement>('svg.bx-wiring-board-board')!;
    svg.getScreenCTM = () => ({ a: 1, inverse: () => ({}) }) as unknown as DOMMatrix;
    vi.stubGlobal(
      'DOMPoint',
      class {
        constructor(
          readonly x: number,
          readonly y: number,
        ) {}
        matrixTransform() {
          return this;
        }
      },
    );
    const send = async (at: Element, type: string, clientX: number, clientY: number) => {
      at.dispatchEvent(
        new PointerEvent(type, { bubbles: true, button: 0, pointerId: 1, clientX, clientY }),
      );
      await fixture.whenStable();
    };
    const line = () => el.querySelector('path[data-wire-id="w1"]')!.getAttribute('d')!;
    await send(part('wall'), 'pointerdown', 230, 400);
    await send(svg, 'pointermove', 230, 0);
    expect(line()).toContain('C');
    await send(svg, 'pointerup', 230, 0);
    expect(line()).not.toContain('C');
    vi.unstubAllGlobals();
  });
});
