import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxSunburstChart, layoutSunburst, type SunburstNode } from './public-api';

// An invented tree: two projects, areas under them, records under one area.
const TREE: SunburstNode = {
  label: 'Solution',
  children: [
    {
      label: 'Alpha',
      children: [
        {
          label: 'Frontend',
          children: [
            { label: 'F-001', value: 3 },
            { label: 'F-002', value: 1 },
          ],
        },
        { label: 'Backend', value: 2 },
      ],
    },
    { label: 'Beta', value: 2 },
    { label: 'Empty', value: 0 },
  ],
};

@Component({
  imports: [BxSunburstChart],
  template: `<bx-sunburst-chart label="Hours left" unit="h" [data]="data()" zoomOutLabel="Indietro" />`,
})
class SunburstHost {
  readonly data = signal<SunburstNode | null>(TREE);
}

async function render() {
  const fixture = TestBed.createComponent(SunburstHost);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  const arcs = () => [...el.querySelectorAll<SVGGElement>('g.bx-chart-datum')];
  const labels = () => arcs().map((a) => a.getAttribute('aria-label'));
  const readout = () => el.querySelector('.bx-chart-frame-readout')?.textContent?.trim() ?? null;
  const rows = () =>
    [...el.querySelectorAll('table.bx-chart-frame-data-table tbody tr')].map((r) =>
      [...r.querySelectorAll('th, td')].map((c) => c.textContent?.trim()),
    );
  const key = async (target: Element, k: string) => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
    await fixture.whenStable();
  };
  return { fixture, el, arcs, labels, readout, rows, key };
}

describe('layoutSunburst (F-020-T01)', () => {
  it('sums a parent from its children, sizes angles by value and puts each depth on its own ring', () => {
    const arcs = layoutSunburst(TREE);
    expect(arcs.map((a) => [a.path.join(' › '), a.depth, a.value])).toEqual([
      ['Alpha', 1, 6],
      ['Alpha › Frontend', 2, 4],
      ['Alpha › Frontend › F-001', 3, 3],
      ['Alpha › Frontend › F-002', 3, 1],
      ['Alpha › Backend', 2, 2],
      ['Beta', 1, 2],
    ]);
    const alpha = arcs[0]!;
    expect(alpha.a1 - alpha.a0).toBeCloseTo((6 / 8) * 2 * Math.PI);
    expect(arcs[1]!.a0).toBeCloseTo(alpha.a0);
    expect(arcs[4]!.a1).toBeCloseTo(alpha.a1);
    expect(arcs.map((a) => a.branch)).toEqual([0, 0, 0, 0, 0, 1]);
  });

  it('lays out a zoomed branch as the whole circle, keeping its branch colour', () => {
    const arcs = layoutSunburst(TREE, ['Alpha']);
    expect(arcs.map((a) => [a.path.join(' › '), a.depth])).toEqual([
      ['Alpha › Frontend', 1],
      ['Alpha › Frontend › F-001', 2],
      ['Alpha › Frontend › F-002', 2],
      ['Alpha › Backend', 1],
    ]);
    expect(arcs[0]!.a1 - arcs[0]!.a0).toBeCloseTo((4 / 6) * 2 * Math.PI);
    expect(arcs.every((a) => a.branch === 0)).toBe(true);
  });

  it('draws nothing for an empty or zero tree', () => {
    expect(layoutSunburst({ label: 'None', children: [{ label: 'Zero', value: 0 }] })).toEqual([]);
    expect(layoutSunburst({ label: 'Leaf', value: -1 })).toEqual([]);
  });
});

describe('bx-sunburst-chart (F-020-T01)', () => {
  it('names every arc with its path, value and share, and lists them in the data table', async () => {
    const { el, labels, rows } = await render();
    expect(labels()).toEqual([
      'Alpha: 6 h (75 %)',
      'Alpha › Frontend: 4 h (50 %)',
      'Alpha › Frontend › F-001: 3 h (37.5 %)',
      'Alpha › Frontend › F-002: 1 h (12.5 %)',
      'Alpha › Backend: 2 h (25 %)',
      'Beta: 2 h (25 %)',
    ]);
    expect(rows()[0]).toEqual(['Alpha', '6', '75 %']);
    expect(rows().at(-1)).toEqual(['Total', '8', '100 %']);
    expect(el.querySelector('text.bx-chart-centre-value')?.textContent?.trim()).toBe('8 h');
  });

  it('shows a label only where it fits; the rest read from the tooltip', async () => {
    const { fixture, arcs } = await render();
    fixture.componentInstance.data.set({
      label: 'Root',
      children: [
        { label: 'Big', value: 99 },
        { label: 'A long name that cannot fit in a sliver', value: 1 },
      ],
    });
    await fixture.whenStable();
    expect(
      arcs().map((a) => a.querySelector('text.bx-chart-arc-label')?.textContent?.trim() ?? null),
    ).toEqual(['Big', null]);
    expect(arcs()[1]!.querySelector('title')?.textContent).toBe(
      'A long name that cannot fit in a sliver: 1 h (1 %)',
    );
  });

  it('moves between siblings and levels with arrows, zooms with Enter and goes back with Escape', async () => {
    const { el, arcs, labels, readout, key } = await render();
    const alpha = arcs()[0]!;
    expect(alpha.getAttribute('tabindex')).toBe('0');
    alpha.dispatchEvent(new FocusEvent('focus'));
    await key(alpha, 'ArrowRight');
    expect(document.activeElement).toBe(arcs()[5]);
    expect(readout()).toBe('Beta: 2 h (25 %)');
    await key(arcs()[5]!, 'ArrowRight');
    expect(document.activeElement).toBe(arcs()[0]);
    await key(arcs()[0]!, 'ArrowDown');
    expect(document.activeElement).toBe(arcs()[1]);
    await key(arcs()[1]!, 'ArrowRight');
    expect(document.activeElement).toBe(arcs()[4]);
    await key(arcs()[4]!, 'ArrowUp');
    expect(document.activeElement).toBe(arcs()[0]);

    await key(arcs()[0]!, 'Enter');
    expect(labels()[0]).toBe('Alpha › Frontend: 4 h (66.7 %)');
    expect(el.querySelector('text.bx-chart-centre-value')?.textContent?.trim()).toBe('6 h');
    expect(document.activeElement).toBe(arcs()[0]);
    // a leaf does not zoom
    await key(arcs()[3]!, 'Enter');
    expect(labels()).toHaveLength(4);
    await key(arcs()[0]!, 'Escape');
    expect(labels()).toHaveLength(6);
    expect(document.activeElement).toBe(arcs()[0]);
  });

  it('zooms out from the centre button, named in the given language', async () => {
    const { fixture, el, arcs, labels } = await render();
    expect(el.querySelector('g.bx-chart-centre[role="button"]')).toBeNull();
    arcs()[0]!.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    const centre = el.querySelector<SVGGElement>('g.bx-chart-centre[role="button"]')!;
    expect(centre.getAttribute('aria-label')).toBe('Indietro: Solution');
    centre.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(labels()).toHaveLength(6);
  });

  it('a pointer zoom leaves no readout behind; leaving the drawing clears the hover (B-017-T01)', async () => {
    const { fixture, el, arcs, readout } = await render();
    arcs()[0]!.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(readout()).toBe('Alpha: 6 h (75 %)');
    // the arc under the pointer is replaced by the zoom, so its mouseleave never fires
    arcs()[0]!.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(readout()).toBe('');
    expect(document.activeElement).toBe(el.querySelector('g.bx-chart-centre'));
    el.querySelector('g.bx-chart-centre')!.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(readout()).toBe('');

    arcs()[1]!.dispatchEvent(new MouseEvent('mouseenter'));
    await fixture.whenStable();
    expect(readout()).not.toBe('');
    el.querySelector('svg')!.dispatchEvent(new MouseEvent('mouseleave'));
    await fixture.whenStable();
    expect(readout()).toBe('');
  });

  it('a long legend label wraps left-aligned and its value never breaks (B-017-T01)', async () => {
    const { el } = await render();
    const btn = el.querySelector<HTMLElement>('.bx-chart-frame-legend-btn')!;
    expect(getComputedStyle(btn).textAlign).toBe('start');
    expect(
      getComputedStyle(el.querySelector<HTMLElement>('.bx-chart-frame-legend-detail')!).whiteSpace,
    ).toBe('nowrap');
  });

  it('renders labels as text, never markup, and shows the empty state', async () => {
    const { fixture, el } = await render();
    fixture.componentInstance.data.set({
      label: 'Root',
      children: [{ label: '<img src=x onerror=alert(1)>', value: 1 }],
    });
    await fixture.whenStable();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('g.bx-chart-datum')?.getAttribute('aria-label')).toContain('<img');
    fixture.componentInstance.data.set(null);
    await fixture.whenStable();
    expect(el.querySelector('svg')).toBeNull();
    expect(el.textContent).toContain('No data');
  });
});

describe('a branch colour chosen by the consumer (F-027-T01)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [SunburstHost] }));

  it('colours a top-level branch and every ring under it with its tone, violet among them', async () => {
    const { fixture, el } = await render();
    fixture.componentInstance.data.set({
      label: 'Solution',
      children: [
        { label: 'Beta', value: 2, tone: 'violet' },
        { label: 'Alpha', tone: 'green', children: [{ label: 'Frontend', value: 3 }] },
        { label: 'Gamma', value: 1 },
      ],
    });
    await fixture.whenStable();
    const fill = (label: string) =>
      el.querySelector<SVGPathElement>(`g.bx-chart-datum[aria-label^="${label}:"] path`)?.style
        .fill ?? '';
    expect(fill('Beta')).toContain('--bx-series-violet');
    expect(fill('Alpha')).toContain('--bx-series-green');
    expect(fill('Alpha › Frontend')).toContain('--bx-series-green');
    // a branch without a tone keeps the colour of its place (the third default tone)
    expect(fill('Gamma')).toContain('--bx-series-orange');
  });
});

describe('zoomed-in branch colours and interactive legend (F-028-T01, F-028-T02)', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [SunburstHost] }));

  it('colours zoomed-in children distinctly (using child tone or seriesTone) and updates the legend', async () => {
    const { fixture, el, arcs } = await render();
    fixture.componentInstance.data.set({
      label: 'Solution',
      children: [
        {
          label: 'Alpha',
          tone: 'orange',
          children: [
            { label: 'Frontend', tone: 'blue', children: [{ label: 'F-001', value: 3 }] },
            { label: 'Backend', children: [{ label: 'F-002', value: 2 }] },
          ],
        },
        { label: 'Beta', value: 1, tone: 'green' },
      ],
    });
    await fixture.whenStable();
    const fill = (label: string) =>
      el.querySelector<SVGPathElement>(`g.bx-chart-datum[aria-label^="${label}:"] path`)?.style
        .fill ?? '';
    // Unzoomed: Alpha and its children share Alpha's orange tone
    expect(fill('Alpha')).toContain('--bx-series-orange');
    expect(fill('Alpha › Frontend')).toContain('--bx-series-orange');
    expect(fill('Alpha › Backend')).toContain('--bx-series-orange');

    // Zoom into Alpha: Frontend takes its explicit blue tone, Backend takes the 2nd series tone (distinct from Frontend)
    arcs()[0]!.dispatchEvent(new MouseEvent('click'));
    await fixture.whenStable();
    expect(fill('Alpha › Frontend')).toContain('--bx-series-blue');
    expect(fill('Alpha › Frontend › F-001')).toContain('--bx-series-blue');
    expect(fill('Alpha › Backend')).not.toBe(fill('Alpha › Frontend'));
    const legendLabels = [...el.querySelectorAll('.bx-chart-frame-legend-label')].map((n) =>
      n.textContent?.trim(),
    );
    expect(legendLabels).toEqual(['Frontend', 'Backend']);
  });

  it('toggles branches on and off from the interactive legend', async () => {
    const { fixture, el, labels } = await render();
    const buttons = () => [...el.querySelectorAll<HTMLButtonElement>('.bx-chart-frame-legend-btn')];
    expect(buttons().length).toBe(2);
    expect(buttons()[0]!.getAttribute('aria-pressed')).toBe('true');

    // Hide Alpha -> only Beta remains, total drops from 8 h to 2 h
    buttons()[0]!.click();
    await fixture.whenStable();
    expect(buttons()[0]!.getAttribute('aria-pressed')).toBe('false');
    expect(buttons()[0]!.classList.contains('bx-chart-frame-legend-hidden')).toBe(true);
    expect(labels()).toEqual(['Beta: 2 h (100 %)']);
    expect(el.querySelector('text.bx-chart-centre-value')?.textContent?.trim()).toBe('2 h');

    // Re-enable Alpha -> restored
    buttons()[0]!.click();
    await fixture.whenStable();
    expect(buttons()[0]!.getAttribute('aria-pressed')).toBe('true');
    expect(el.querySelector('text.bx-chart-centre-value')?.textContent?.trim()).toBe('8 h');
  });
});
