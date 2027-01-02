import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  BxTopologyMap,
  topologyNeighbour,
  type TopologyLink,
  type TopologyNode,
} from './topology-map';

// F-075-T01 (for 𖣂 NERV:F-130-T32, the bases map): a network of nodes placed by the host, the links between them, a
// live state per node and link in words and tone, packets on a link, a selected node.
const nodes: readonly TopologyNode[] = [
  { id: 'hub', label: 'Hub', x: 50, y: 50, state: 'online', tone: 'ok' },
  { id: 'north', label: 'North', x: 50, y: 10, state: 'standby', tone: 'warn' },
  { id: 'east', label: 'East', x: 90, y: 55, state: 'offline', tone: 'neutral' },
  { id: 'west', label: 'West', x: 10, y: 45, state: 'online', tone: 'ok' },
];
const links: readonly TopologyLink[] = [
  { from: 'north', to: 'hub', state: 'up', tone: 'ok' },
  { from: 'east', to: 'hub', state: 'down', tone: 'danger' },
  { from: 'west', to: 'north', state: 'slow', tone: 'warn' },
];

function make(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(BxTopologyMap);
  fixture.componentRef.setInput('nodes', nodes);
  fixture.componentRef.setInput('links', links);
  fixture.componentRef.setInput('label', 'Bases');
  for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}
const flat = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

describe('topologyNeighbour (F-075-T01)', () => {
  it('finds the nearest node in an arrow direction, or none', () => {
    expect(topologyNeighbour(nodes, 'hub', 'up')).toBe('north');
    expect(topologyNeighbour(nodes, 'hub', 'right')).toBe('east');
    expect(topologyNeighbour(nodes, 'hub', 'left')).toBe('west');
    expect(topologyNeighbour(nodes, 'north', 'up')).toBeNull();
    expect(topologyNeighbour(nodes, 'west', 'right')).toBe('hub');
  });
});

describe('BxTopologyMap (F-075-T01)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is a group named by its label, each node a button at its place with its state in words', () => {
    const { el } = make();
    const map = el.querySelector('[role="group"]')!;
    expect(map.getAttribute('aria-label')).toBe('Bases');
    const buttons = [...el.querySelectorAll<HTMLButtonElement>('button.bx-tm-node')];
    expect(buttons.map((b) => flat(b))).toEqual([
      'Hub online',
      'North standby',
      'East offline',
      'West online',
    ]);
    expect(buttons.map((b) => b.getAttribute('data-tone'))).toEqual([
      'ok',
      'warn',
      'neutral',
      'ok',
    ]);
    expect(buttons[1]!.style.left).toBe('50%');
    expect(buttons[1]!.style.top).toBe('10%');
  });

  it('draws each link as a line in its tone, and says every link and its state in words', () => {
    const { el } = make();
    const lines = [...el.querySelectorAll('svg line.bx-tm-link')];
    expect(lines.map((l) => l.getAttribute('data-tone'))).toEqual(['ok', 'danger', 'warn']);
    expect(lines[0]!.getAttribute('x1')).toBe('50');
    expect(lines[0]!.getAttribute('y1')).toBe('10');
    expect(lines[0]!.getAttribute('x2')).toBe('50');
    expect(lines[0]!.getAttribute('y2')).toBe('50');
    expect(el.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect([...el.querySelectorAll('.bx-tm-links li')].map((l) => flat(l))).toEqual([
      'North to Hub: up',
      'East to Hub: down',
      'West to North: slow',
    ]);
  });

  it('gives every link tone its own dash and weight, so colour never carries the tone alone', () => {
    const css = (
      (BxTopologyMap as unknown as { ɵcmp: { styles: string[] } }).ɵcmp.styles ?? []
    ).join('\n');
    const block = (selector: string) =>
      // Angular adds its own attribute to each selector.
      new RegExp(`\\.bx-tm-link${selector}(?:\\[_ngcontent[^\\]]*\\])?\\s*\\{([^}]*)\\}`).exec(
        css,
      )?.[1] ?? '';
    const base = block('');
    const read = (body: string, prop: string, fallback: string) =>
      new RegExp(`${prop}:\\s*([^;]+);`).exec(body)?.[1]?.trim() ?? fallback;
    const baseDash = read(base, 'stroke-dasharray', 'none');
    const baseWidth = read(base, 'stroke-width', '');
    expect(baseWidth).not.toBe('');
    const tones = ['ok', 'warn', 'danger', 'info', 'neutral'];
    const looks = [
      `${baseDash} / ${baseWidth}`,
      ...tones.map((tone) => {
        const body = block(`\\[data-tone=['"]?${tone}['"]?\\]`);
        expect(body, tone).not.toBe('');
        return `${read(body, 'stroke-dasharray', baseDash)} / ${read(body, 'stroke-width', baseWidth)}`;
      }),
    ];
    expect(new Set(looks).size, looks.join(' | ')).toBe(looks.length);
  });

  it('selects a node on click, marks it pressed and keeps one node in the tab order', () => {
    const { fixture, el } = make();
    const seen: (string | null)[] = [];
    fixture.componentInstance.selected.subscribe((id) => seen.push(id));
    const buttons = () => [...el.querySelectorAll<HTMLButtonElement>('button.bx-tm-node')];
    expect(buttons().map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
    buttons()[2]!.click();
    fixture.detectChanges();
    expect(seen).toEqual(['east']);
    expect(buttons().map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
      'false',
    ]);
    expect(buttons().map((b) => b.tabIndex)).toEqual([-1, -1, 0, -1]);
  });

  it('moves focus between nodes with the arrow keys', () => {
    const { fixture, el } = make();
    const button = (id: string) =>
      el.querySelector<HTMLButtonElement>(`button.bx-tm-node[data-node-id="${id}"]`)!;
    button('hub').focus();
    button('hub').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    fixture.detectChanges();
    expect(document.activeElement).toBe(button('north'));
    expect(button('north').tabIndex).toBe(0);
    button('north').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    expect(document.activeElement).toBe(button('north'));
  });

  it('draws packets on their link while it moves; a hidden page or reduced motion stops them', () => {
    const packets = [{ id: 'p1', from: 'north', to: 'hub' }];
    const moving = make({ packets }).el;
    expect(moving.getAttribute('data-moving')).toBe('true');
    const dot = moving.querySelector<HTMLElement>('.bx-tm-packet')!;
    expect(dot.style.getPropertyValue('--x0')).toBe('50%');
    expect(dot.style.getPropertyValue('--y1')).toBe('50%');

    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const { fixture, el } = make({ packets });
    expect(el.getAttribute('data-moving')).toBe('false');
    expect(el.querySelector('.bx-tm-packet')).toBeNull();
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    expect(el.getAttribute('data-moving')).toBe('true');
    hidden.mockRestore();

    vi.stubGlobal('matchMedia', (q: string) => ({
      matches: q.includes('reduce'),
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    const still = make({ packets }).el;
    expect(still.getAttribute('data-moving')).toBe('false');
    expect(still.querySelector('.bx-tm-packet')).toBeNull();
  });

  it('remembers a packet already drawn: a hidden then shown page does not draw it again (F-075-T02)', () => {
    const packets = [{ id: 'p1', from: 'north', to: 'hub' }];
    const { fixture, el } = make({ packets });
    expect(el.querySelectorAll('.bx-tm-packet')).toHaveLength(1);
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    expect(el.querySelector('.bx-tm-packet')).toBeNull();
    hidden.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    fixture.detectChanges();
    hidden.mockRestore();
    expect(el.getAttribute('data-moving')).toBe('true');
    expect(el.querySelector('.bx-tm-packet')).toBeNull();
    fixture.componentRef.setInput('packets', [...packets, { id: 'p2', from: 'north', to: 'hub' }]);
    fixture.detectChanges();
    expect(el.querySelectorAll('.bx-tm-packet')).toHaveLength(1);
  });

  it('takes the link words from labels, in Italian too', () => {
    const { el } = make({ labels: { linkTo: 'verso', links: 'Collegamenti' } });
    expect(flat(el.querySelector('.bx-tm-links li'))).toBe('North verso Hub: up');
    expect(el.querySelector('.bx-tm-links')?.getAttribute('aria-label')).toBe('Collegamenti');
  });
});
