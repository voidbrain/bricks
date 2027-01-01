import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxLandingBoard } from './landing-board';

const words = (n: Element | null | undefined) => n?.textContent?.replace(/\s+/g, ' ').trim();

// F-033-T72, for 𖣂 NERV F-191-T30: a PR that did not land leads to what the host knows of it.
describe('BxLandingBoard: a waiting PR that opens (F-033-T72)', () => {
  it("opens a waiting PR by its words where the host asks for it, and says the count in the host's words", () => {
    const waiting = [
      { label: '#9', why: 'not landed · keeper on it', state: 'failed', opens: true },
      { label: '#8', why: 'in review' },
    ] as const;
    const f = TestBed.createComponent(BxLandingBoard);
    f.componentRef.setInput('landers', [
      {
        id: 'red',
        repository: 'repo-red',
        queues: [],
        waiting,
        waitingWord: '1 needs work',
        trains: [],
        noTrain: 'No train yet',
      },
    ]);
    f.detectChanges();
    const el: HTMLElement = f.nativeElement;
    const opened: string[][] = [];
    f.componentInstance.waitingOpen.subscribe((o) => opened.push([o.lander.id, o.waiting.label]));
    const buttons = [...el.querySelectorAll('button')];
    expect(buttons.map((b) => [b.type, words(b)])).toEqual([
      ['button', '#9 not landed · keeper on it › details'],
    ]);
    expect(words(el.querySelector('[data-row="landers"] .bx-lb-meta'))).toBe('1 needs work');
    buttons[0]!.click();
    expect(opened).toEqual([['red', '#9']]);
  });
});
