import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxBarChart, type BarChartDatum } from './bar-chart';
import type { ChartOrientation } from './chart-base';

// B-065: axe's label-content-name-mismatch (WCAG 2.5.3) needs a bar's visible words, in DOM order, as a contiguous run
// of its accessible name's words; it drops punctuation, emoji and parentheticals and skips unrendered <title> text.
// Found by 🚁 FPVBuddy#125 on a weekly chart; invented categories.
@Component({
  imports: [BxBarChart],
  template: `
    <bx-bar-chart
      label="Charge cycles per week"
      [unit]="unit()"
      [bars]="bars()"
      [orientation]="orientation()"
    />
  `,
})
class Host {
  readonly bars = signal<readonly BarChartDatum[]>([
    { label: '2026-12-07', value: 3 },
    { label: 'Alpha', value: 2, icon: '🅰' },
    { label: 'A category name far too long to draw in full under its bar', value: -1 },
  ]);
  readonly orientation = signal<ChartOrientation>('vertical');
  readonly unit = signal('');
}

const words = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/\([^()]*\)/g, '')
    .replace(/\p{Extended_Pictographic}/gu, ' ')
    .replace(/[^\p{L}\p{N}]/gu, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

/** The text a bar draws, in DOM order, without its tooltip `<title>`s. */
function visibleText(bar: Element): string {
  const parts: string[] = [];
  const walk = (n: Node) => {
    if (n.nodeType === Node.TEXT_NODE) parts.push(n.textContent ?? '');
    else if (n.nodeName.toLowerCase() !== 'title') n.childNodes.forEach(walk);
  };
  walk(bar);
  return parts.join(' ');
}

function containsInOrder(name: string, text: string): boolean {
  const n = words(name);
  const t = words(text);
  if (!t.length) return true;
  for (let i = 0; i + t.length <= n.length; i++) if (t.every((w, j) => n[i + j] === w)) return true;
  return false;
}

describe('bx-bar-chart bar names contain their visible text (B-065)', () => {
  for (const orientation of ['vertical', 'horizontal'] as const) {
    for (const unit of ['', 'cycles']) {
      it(`names every ${orientation} bar with its drawn text in order${unit ? ', unit shown' : ''}`, async () => {
        const fixture = TestBed.createComponent(Host);
        fixture.componentInstance.orientation.set(orientation);
        fixture.componentInstance.unit.set(unit);
        await fixture.whenStable();
        const bars = [
          ...(fixture.nativeElement as HTMLElement).querySelectorAll('g.bx-chart-datum'),
        ];
        expect(bars.length).toBe(3);
        for (const bar of bars) {
          const name = bar.getAttribute('aria-label')!;
          expect(
            containsInOrder(name, visibleText(bar)),
            `"${name}" vs "${visibleText(bar)}"`,
          ).toBe(true);
        }
        // the full category stays in the name
        expect(bars[0]!.getAttribute('aria-label')).toBe(`2026-12-07: 3${unit ? ' cycles' : ''}`);
        expect(bars[2]!.getAttribute('aria-label')).toContain(
          'A category name far too long to draw in full under its bar',
        );
      });
    }
  }
});
