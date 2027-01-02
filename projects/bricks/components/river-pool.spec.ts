import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { RiverLabels } from './river';
import { BxRiverPool, RIVER_GROUPS, type RiverGroupBy, type RiverPoolRow } from './river-pool';

const words = {
  pool: 'Pool',
  groupBy: 'Group by',
  poolView: 'Pool view',
  flow: 'Flow',
  list: 'List',
  groupLevels: {},
} as unknown as RiverLabels;

@Component({
  imports: [BxRiverPool],
  template: `
    <ng-template #chip let-step>{{ step.title }}</ng-template>
    <ng-template #change></ng-template>
    <bx-river-pool
      [rows]="[]"
      [words]="words"
      [chip]="chip"
      [change]="change"
      (groupChange)="picked.push($event)"
    />
  `,
})
class Host {
  protected readonly words = words;
  readonly picked: RiverGroupBy[] = [];
}

function make() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  fixture.detectChanges();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

const group = (id: string, open: boolean): RiverPoolRow => ({
  group: { id, label: 'tomorrow ~23:00', count: 3 },
  dayLine: false,
  open,
  name: `${id} name`,
  summary: '3 steps',
  milestones: [
    {
      milestone: { id: `m-${id}`, label: `Milestone ${id}`, group: id },
      open: false,
      name: '',
      chips: null,
    },
  ],
});

@Component({
  imports: [BxRiverPool],
  template: `
    <ng-template #chip let-step>{{ step.title }}</ng-template>
    <ng-template #change></ng-template>
    <bx-river-pool
      [rows]="rows"
      [words]="words"
      [chip]="chip"
      [change]="change"
      [view]="view"
    />
  `,
})
class MilestoneHost {
  protected readonly words = words;
  protected readonly rows = [group('shut', false), group('ajar', true)];
  view: 'flow' | 'list' = 'flow';
}

describe('BxRiverPool milestones (B-076)', () => {
  for (const view of ['flow', 'list'] as const)
    it(`draws no milestone row under a collapsed group, in the ${view}`, () => {
      const fixture = TestBed.createComponent(MilestoneHost);
      fixture.componentInstance.view = view;
      fixture.detectChanges();
      const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
      expect(text).not.toContain('Milestone shut');
      expect(text).toContain('Milestone ajar');
    });

  it('sizes the flow to its longest time label: one shared column, not a fixed 6rem', () => {
    const fixture = TestBed.createComponent(MilestoneHost);
    fixture.detectChanges();
    const css = [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    expect(css).not.toMatch(/grid-template-columns:\s*6rem/);
    expect(css).toMatch(/grid-template-columns:\s*max-content/);
  });
});

describe('BxRiverPool', () => {
  it('offers the four groupings', () => {
    expect(RIVER_GROUPS.map(([value]) => value)).toEqual(['day', 'week', 'month', 'all']);
  });

  it('shows its title and the Flow | List switch, List first', () => {
    const { el } = make();
    expect(el.querySelector('bx-river-pool .bx-rv-pool-title')?.textContent).toContain('Pool');
    const views = [...el.querySelectorAll<HTMLButtonElement>('.bx-rv-views button')];
    expect(views.map((b) => b.textContent?.trim())).toEqual(['Flow', 'List']);
    expect(views.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true']);
  });

  it('switches to the flow view on a click', () => {
    const { fixture, el } = make();
    el.querySelectorAll<HTMLButtonElement>('.bx-rv-views button')[0].click();
    fixture.detectChanges();
    const views = [...el.querySelectorAll('.bx-rv-views button')];
    expect(views.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
    expect(el.querySelector('.bx-rv-flow')).not.toBeNull();
  });

  it('emits the grouping a button names', () => {
    const { fixture, el } = make();
    const week = [...el.querySelectorAll<HTMLButtonElement>('.bx-rv-groups button')].find(
      (b) => b.textContent?.trim() === 'Week',
    );
    week?.click();
    expect(fixture.componentInstance.picked).toEqual(['week']);
  });
});
