import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxCalendar } from './calendar';

@Component({
  imports: [BxCalendar],
  template: `<bx-calendar label="Calendario" anchorDate="2026-12-07" [viewLabels]="words" />`,
})
class ItalianHost {
  words = { week: 'Settimana', month: 'Mese', group: 'Calendario: vista' };
}

@Component({
  imports: [BxCalendar],
  template: `<bx-calendar label="Plan" anchorDate="2026-12-07" />`,
})
class DefaultHost {}

describe('BxCalendar view words (F-029-T15)', () => {
  it('says Week, Month and the view group in the host words', () => {
    const f = TestBed.createComponent(ItalianHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-view="week"]')!.textContent?.trim()).toBe('Settimana');
    expect(el.querySelector('[data-cal-view="month"]')!.textContent?.trim()).toBe('Mese');
    expect(el.querySelector('[data-cal-view="week"]')!.parentElement!.getAttribute('aria-label')).toBe(
      'Calendario: vista',
    );
  });

  it('keeps the English defaults', () => {
    const f = TestBed.createComponent(DefaultHost);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    expect(el.querySelector('[data-cal-view="week"]')!.textContent?.trim()).toBe('Week');
    expect(el.querySelector('[data-cal-view="month"]')!.textContent?.trim()).toBe('Month');
    expect(el.querySelector('[data-cal-view="week"]')!.parentElement!.getAttribute('aria-label')).toBe(
      'Plan view',
    );
  });
});
