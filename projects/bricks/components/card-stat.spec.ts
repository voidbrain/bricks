import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxBadge } from './badge';
import { BxCard } from './card';
import { BxStat, STAT_TONES, type StatTone } from './stat';

@Component({
  imports: [BxCard, BxBadge, BxStat],
  template: `
    <bx-card heading="Relay status" [headingLevel]="level()" id="headed">
      <bx-badge bx-card-meta tone="ok">3 online</bx-badge>
      <p>Body</p>
    </bx-card>
    <bx-card heading="Fixed id" headingId="fixed-heading" label="Ignored" id="fixed"><p>Body</p></bx-card>
    <bx-card heading="No meta" id="bare"><p>Body</p></bx-card>
    <bx-stat label="Queue depth" value="12" detail="last hour" id="full" />
    <bx-stat label="Uptime" [value]="value()" id="short" />
  `,
})
class Host {
  readonly level = signal<unknown>(2);
  readonly value = signal('99 %');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const el: HTMLElement = fixture.nativeElement;
  return { fixture, el };
}

describe('bx-card header', () => {
  it('renders the heading and names the region by it', async () => {
    const { el } = await render();
    const section = el.querySelector('#headed section.bx-card')!;
    const h2 = section.querySelector('header h2')!;
    expect(h2.textContent?.trim()).toBe('Relay status');
    expect(section.getAttribute('role')).toBe('region');
    expect(section.getAttribute('aria-labelledby')).toBe(h2.id);
    expect(section.hasAttribute('aria-label')).toBe(false);
  });

  it('projects meta content into the header, and body content below it', async () => {
    const { el } = await render();
    const card = el.querySelector('#headed')!;
    expect(card.querySelector('header .bx-card-meta bx-badge')?.textContent?.trim()).toBe(
      '3 online',
    );
    expect(card.querySelector('.bx-card-body p')?.textContent).toBe('Body');
    expect(card.querySelector('.bx-card-body bx-badge')).toBeNull();
  });

  it('uses the given heading level and falls back to 2 for anything else', async () => {
    const { fixture, el } = await render();
    fixture.componentInstance.level.set('4');
    await fixture.whenStable();
    expect(el.querySelector('#headed h4')?.textContent?.trim()).toBe('Relay status');
    fixture.componentInstance.level.set(9);
    await fixture.whenStable();
    expect(el.querySelector('#headed h2')).not.toBeNull();
    expect(el.querySelector('#headed h4')).toBeNull();
  });

  it('keeps a given heading id; a heading takes precedence over label', async () => {
    const { el } = await render();
    const section = el.querySelector('#fixed section.bx-card')!;
    expect(section.querySelector('h2')?.id).toBe('fixed-heading');
    expect(section.getAttribute('aria-labelledby')).toBe('fixed-heading');
    expect(section.hasAttribute('aria-label')).toBe(false);
  });

  it('gives every card its own generated heading id', async () => {
    const { el } = await render();
    const a = el.querySelector('#headed h2')!.id;
    const b = el.querySelector('#bare h2')!.id;
    expect(a).toMatch(/^bx-card-heading-\d+$/);
    expect(a).not.toBe(b);
  });

  it('renders a heading as text, never markup', async () => {
    TestBed.overrideTemplate(Host, `<bx-card heading="<img src=x onerror=alert(1)>" />`);
    const { el } = await render();
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('h2')?.textContent).toContain('<img');
  });
});

describe('bx-stat', () => {
  it('is a group named by its label, with value and detail', async () => {
    const { el } = await render();
    const stat = el.querySelector('#full')!;
    const label = stat.querySelector('.bx-stat-label')!;
    expect(stat.getAttribute('role')).toBe('group');
    expect(stat.getAttribute('aria-labelledby')).toBe(label.id);
    expect(label.textContent).toBe('Queue depth');
    expect(stat.querySelector('.bx-stat-value')?.textContent).toBe('12');
    expect(stat.querySelector('.bx-stat-detail')?.textContent).toBe('last hour');
  });

  it('omits an empty detail and updates its value in place', async () => {
    const { fixture, el } = await render();
    const stat = el.querySelector('#short')!;
    expect(stat.querySelector('.bx-stat-detail')).toBeNull();
    const value = stat.querySelector('.bx-stat-value')!;
    fixture.componentInstance.value.set('98 %');
    await fixture.whenStable();
    expect(stat.querySelector('.bx-stat-value')).toBe(value);
    expect(value.textContent).toBe('98 %');
    expect(el.querySelector('#full .bx-stat-label')!.id).not.toBe(
      stat.querySelector('.bx-stat-label')!.id,
    );
  });
});

@Component({
  imports: [BxCard],
  template: `
    <div class="room" style="display: flex; flex-direction: column; block-size: 300px">
      <bx-card heading="Steps" fill id="filled">
        <p>Controls</p>
        <div bx-card-grow id="grow"><p style="block-size: 900px; margin: 0">Steps</p></div>
      </bx-card>
    </div>
    <bx-card heading="Plain" id="plain"><p>Body</p></bx-card>
  `,
})
class FillHost {}

describe('bx-card fill (F-006-T19)', () => {
  it('marks the host, lets the body scroll and gives the grow child its own row', async () => {
    const fixture = TestBed.createComponent(FillHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const filled = el.querySelector<HTMLElement>('#filled')!;
    const body = filled.querySelector<HTMLElement>('.bx-card-body')!;
    const grow = filled.querySelector<HTMLElement>('#grow')!;
    // Heights are measured in the browser suite (e2e/catalogue.spec.ts); jsdom draws no layout.
    expect(filled.classList.contains('bx-card-fill')).toBe(true);
    expect(getComputedStyle(body).overflowY).toBe('auto');
    expect(grow.parentElement?.classList.contains('bx-card-grow')).toBe(true);
  });

  it('changes nothing without fill', async () => {
    const fixture = TestBed.createComponent(FillHost);
    await fixture.whenStable();
    const plain = (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('#plain')!;
    expect(plain.classList.contains('bx-card-fill')).toBe(false);
    expect(getComputedStyle(plain.querySelector('.bx-card-body')!).overflowY).toBe('visible');
  });
});

@Component({
  imports: [BxStat],
  template: `
    <bx-stat label="Relays" value="3" [tone]="tone()" [toneWord]="toneWord()" id="toned">
      <button bx-stat-action type="button">Restart</button>
    </bx-stat>
    <bx-stat label="Plain" value="1" id="plain-stat" />
  `,
})
class ToneHost {
  readonly tone = signal<StatTone | undefined>('bad');
  readonly toneWord = signal('');
}

describe('bx-stat tone and action (F-006-T23)', () => {
  async function renderTone() {
    const fixture = TestBed.createComponent(ToneHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    return { fixture, el, stat: el.querySelector<HTMLElement>('#toned')! };
  }

  it('takes ok, warn or bad as data-tone and says it in a bx-badge on the matching tone', async () => {
    const { fixture, stat } = await renderTone();
    expect(STAT_TONES).toEqual(['ok', 'warn', 'bad']);
    const cases: [StatTone, string, string][] = [
      ['ok', 'ok', 'ok'],
      ['warn', 'warn', 'warn'],
      ['bad', 'danger', 'bad'],
    ];
    for (const [tone, badgeTone, word] of cases) {
      fixture.componentInstance.tone.set(tone);
      await fixture.whenStable();
      expect(stat.getAttribute('data-tone')).toBe(tone);
      const badge = stat.querySelector('bx-badge.bx-stat-tone')!;
      expect(badge.getAttribute('data-tone')).toBe(badgeTone);
      expect(badge.textContent!.trim()).toBe(word);
    }
  });

  it('reads the tone word from toneWord (Italian), inline after the value', async () => {
    const { fixture, stat } = await renderTone();
    fixture.componentInstance.toneWord.set('guasto');
    await fixture.whenStable();
    const badge = stat.querySelector('bx-badge.bx-stat-tone')!;
    expect(badge.textContent!.trim()).toBe('guasto');
    expect(badge.parentElement!.classList.contains('bx-stat-row')).toBe(true);
    expect(badge.previousElementSibling!.classList.contains('bx-stat-value')).toBe(true);
  });

  it('shows no tone without one', async () => {
    const { fixture, el, stat } = await renderTone();
    fixture.componentInstance.tone.set(undefined);
    await fixture.whenStable();
    expect(stat.hasAttribute('data-tone')).toBe(false);
    expect(stat.querySelector('bx-badge')).toBeNull();
    expect(el.querySelector('#plain-stat bx-badge')).toBeNull();
  });

  it('projects [bx-stat-action] content into the tile, inside its group', async () => {
    const { el, stat } = await renderTone();
    const action = stat.querySelector('.bx-stat-action button[bx-stat-action]')!;
    expect(action.textContent).toBe('Restart');
    expect(el.querySelector('#plain-stat .bx-stat-action')!.children.length).toBe(0);
  });
});
