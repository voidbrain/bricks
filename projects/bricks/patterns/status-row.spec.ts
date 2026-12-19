import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxButton } from '@voidbrain/bricks/components';
import { BxStatusRow } from './status-row';

@Component({
  imports: [BxStatusRow, BxButton],
  template: `
    <bx-status-row
      [label]="label()"
      [status]="status()"
      [tone]="tone()"
      [detail]="detail()"
    >
      @if (actions()) {
        <bx-button bx-status-row-actions size="sm" variant="ghost">Details</bx-button>
      }
    </bx-status-row>
  `,
})
class Host {
  readonly label = signal('Relay north');
  readonly status = signal('ok');
  readonly tone = signal<'neutral' | 'ok' | 'danger'>('neutral');
  readonly detail = signal('online · 12 ms');
  readonly actions = signal(true);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('BxStatusRow (F-003-T05)', () => {
  it('names a thing and says its status in a badge, on the list-row surface', () => {
    const { el } = setup();
    expect(el.querySelector('bx-list-row')).not.toBeNull();
    expect(el.querySelector('.bx-list-row-label')?.textContent).toContain('Relay north');
    const badge = el.querySelector('bx-badge')!;
    expect(badge.textContent).toContain('ok');
    expect(badge.getAttribute('data-tone')).toBe('neutral');
  });

  it('passes the tone to the status badge', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.tone.set('danger');
    fixture.componentInstance.status.set('offline');
    fixture.detectChanges();
    const badge = el.querySelector('bx-badge')!;
    expect(badge.getAttribute('data-tone')).toBe('danger');
    expect(badge.textContent).toContain('offline');
  });

  it('shows optional meta as secondary text and omits it when empty', () => {
    const { fixture, el } = setup();
    expect(el.querySelector('.bx-list-row-detail')?.textContent).toContain('online · 12 ms');
    fixture.componentInstance.detail.set('');
    fixture.detectChanges();
    expect(el.querySelector('.bx-list-row-detail')).toBeNull();
  });

  it('projects actions beside the badge, and the badge stands alone without them', () => {
    const { fixture, el } = setup();
    const trailing = el.querySelector('.bx-list-row-trailing')!;
    expect(trailing.querySelector('bx-badge')).not.toBeNull();
    expect(trailing.querySelector('[bx-status-row-actions] button')).not.toBeNull();
    fixture.componentInstance.actions.set(false);
    fixture.detectChanges();
    expect(el.querySelector('[bx-status-row-actions]')).toBeNull();
    expect(el.querySelector('.bx-list-row-trailing bx-badge')).not.toBeNull();
  });

  it('is not interactive: the row itself is no button and emits nothing', () => {
    const { el } = setup();
    expect(el.querySelector('button.bx-list-row-main')).toBeNull();
    expect(el.querySelector('.bx-list-row-row')?.getAttribute('aria-pressed')).toBeNull();
  });

  it('renders label and status as text, never markup', () => {
    const { fixture, el } = setup();
    fixture.componentInstance.label.set('<img src=x onerror=alert(1)>');
    fixture.componentInstance.status.set('<b>ok</b>');
    fixture.detectChanges();
    expect(el.querySelector('.bx-list-row-label img')).toBeNull();
    expect(el.querySelector('.bx-list-row-label')?.textContent).toContain(
      '<img src=x onerror=alert(1)>',
    );
    expect(el.querySelector('bx-badge b')).toBeNull();
    expect(el.querySelector('bx-badge')?.textContent).toContain('<b>ok</b>');
  });
});
