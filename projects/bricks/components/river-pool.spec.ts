import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import type { RiverLabels } from './river';
import { BxRiverPool, RIVER_GROUPS, type RiverGroupBy } from './river-pool';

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
