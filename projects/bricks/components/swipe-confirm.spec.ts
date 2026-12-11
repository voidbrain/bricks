import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxSwipeConfirm } from './swipe-confirm';

@Component({
  imports: [BxSwipeConfirm],
  template: `
    <bx-swipe-confirm
      label="Land #12"
      hint="Swipe to land"
      [disabled]="disabled()"
      (confirm)="confirmed.set(confirmed() + 1)"
    />
  `,
})
class Host {
  readonly disabled = signal(false);
  readonly confirmed = signal(0);
}

/** A track 200 px wide and a 40 px thumb at its start: 160 px of travel. */
function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const el: HTMLElement = fixture.nativeElement;
  const track = el.querySelector<HTMLElement>('.bx-swipe-track')!;
  const thumb = el.querySelector<HTMLElement>('.bx-swipe-thumb')!;
  Object.defineProperty(track, 'clientWidth', { value: 200 });
  Object.defineProperty(thumb, 'offsetWidth', { value: 40 });
  Object.defineProperty(thumb, 'offsetLeft', { value: 0 });
  track.setPointerCapture = () => {};
  const button = el.querySelector<HTMLButtonElement>('button.bx-swipe-tap')!;
  return { fixture, el, track, thumb, button };
}

function pointer(target: HTMLElement, type: string, clientX: number) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0 });
  Object.defineProperty(event, 'pointerId', { value: 1 });
  Object.defineProperty(event, 'clientX', { value: clientX });
  target.dispatchEvent(event);
}

function drag(target: HTMLElement, to: number, end = 'pointerup') {
  pointer(target, 'pointerdown', 10);
  pointer(target, 'pointermove', 10 + to / 2);
  pointer(target, 'pointermove', 10 + to);
  pointer(target, end, 10 + to);
}

describe('bx-swipe-confirm (F-046-T01)', () => {
  it('draws a track in the host words, hidden from readers, and one button named with the label', () => {
    const { track, button, el } = setup();
    expect(track.getAttribute('aria-hidden')).toBe('true');
    expect(track.textContent).toContain('Swipe to land');
    expect(el.querySelectorAll('button').length).toBe(1);
    expect(button.textContent!.trim()).toBe('Land #12');
    expect(button.type).toBe('button');
  });

  it('a drag to the end of the track confirms once and the thumb stays at the end', () => {
    const { fixture, track, thumb, button } = setup();
    pointer(track, 'pointerdown', 10);
    pointer(track, 'pointermove', 100);
    fixture.detectChanges();
    expect(thumb.style.transform).toBe('translateX(90px)');
    expect(fixture.componentInstance.confirmed()).toBe(0);
    pointer(track, 'pointermove', 400);
    pointer(track, 'pointerup', 400);
    fixture.detectChanges();
    expect(fixture.componentInstance.confirmed()).toBe(1);
    expect(thumb.style.transform).toBe('translateX(160px)');
    expect(button.disabled).toBe(true);
    drag(track, 400);
    button.click();
    expect(fixture.componentInstance.confirmed()).toBe(1);
  });

  it('a partial drag springs back and confirms nothing', () => {
    const { fixture, track, thumb, button } = setup();
    drag(track, 150);
    fixture.detectChanges();
    expect(fixture.componentInstance.confirmed()).toBe(0);
    expect(thumb.style.transform).toBe('translateX(0px)');
    expect(button.disabled).toBe(false);
  });

  it('a cancelled drag springs back and confirms nothing', () => {
    const { fixture, track, thumb } = setup();
    drag(track, 400, 'pointercancel');
    fixture.detectChanges();
    expect(fixture.componentInstance.confirmed()).toBe(0);
    expect(thumb.style.transform).toBe('translateX(0px)');
  });

  it('a drag never moves the thumb before the start of the track', () => {
    const { fixture, track, thumb } = setup();
    pointer(track, 'pointerdown', 50);
    pointer(track, 'pointermove', 0);
    fixture.detectChanges();
    expect(thumb.style.transform).toBe('translateX(0px)');
  });

  it('a tap on the button confirms once', () => {
    const { fixture, button } = setup();
    button.click();
    fixture.detectChanges();
    button.click();
    expect(fixture.componentInstance.confirmed()).toBe(1);
    expect(button.disabled).toBe(true);
  });

  it('disabled: neither a drag nor a tap confirms', () => {
    const { fixture, track, thumb, button } = setup();
    fixture.componentInstance.disabled.set(true);
    fixture.detectChanges();
    expect(button.disabled).toBe(true);
    drag(track, 400);
    button.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.confirmed()).toBe(0);
    expect(thumb.style.transform).toBe('translateX(0px)');
  });
});
