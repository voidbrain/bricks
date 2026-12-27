import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BxStepCard, STEP_CARD_SIZES, type StepCardItem } from './step-card';

const SAMPLE: StepCardItem = {
  id: 'alpha:F-001-T01',
  title: 'Wire sensor relay',
  rank: 1,
  projectMark: '🚦',
  projectLabel: 'Alpha',
  area: 'core',
  areaStyle: { area: 'core', colorSlot: 'info', pattern: 'stripe' },
  state: 'available',
  stateWord: 'ready',
  meta: '2 h · critical',
  queue: 'Q1',
  tone: 'accent',
  start: '2026-12-08',
  end: '2026-12-10',
  subtitle: 'Evening session · 30 min',
  critical: true,
};

describe('BxStepCard', () => {
  it('titles the full card, the row and the box with the item tooltip (F-017-T31)', () => {
    for (const size of ['full', 'row', 'box'] as const) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', {
        ...SAMPLE,
        tooltip: 'Waits on B-001 · starts 2026-12-22',
      });
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button.bx-sc-btn') as HTMLButtonElement;
      expect(btn.getAttribute('title'), size).toBe('Waits on B-001 · starts 2026-12-22');
      fixture.destroy();
    }
  });

  it('keeps the present titles when the item has no tooltip (F-017-T31)', () => {
    const titles: Record<string, string | null> = {};
    for (const size of STEP_CARD_SIZES) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', SAMPLE);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const btn = fixture.nativeElement.querySelector('button.bx-sc-btn') as HTMLButtonElement;
      titles[size] = btn.getAttribute('title');
      fixture.destroy();
    }
    expect(titles['full']).toBeNull();
    expect(titles['row']).toBeNull();
    expect(titles['box']).toBeNull();
    expect(titles['block']).toContain(SAMPLE.title);
    expect(titles['bar']).toContain(SAMPLE.title);
  });

  it('shows hours, queue, runner, working and note on the box, all in its name (F-099-T01)', () => {
    const fixture = TestBed.createComponent(BxStepCard);
    const item = {
      ...SAMPLE,
      runner: 'robin',
      working: 'working 12 min',
      note: 'has a note',
    };
    const marks = () =>
      [...fixture.nativeElement.querySelectorAll('.bx-sc-marks > *')].map((e) =>
        (e as HTMLElement).textContent?.trim(),
      );
    fixture.componentRef.setInput('item', item);
    fixture.componentRef.setInput('size', 'box');
    fixture.detectChanges();
    expect(marks()).toEqual(['2 h · critical', 'Q1', 'robin', 'working 12 min', '']);
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.bx-sc-marks bx-icon[title]')?.getAttribute('title')).toBe(
      'has a note',
    );
    expect(el.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Alpha · alpha:F-001-T01 · Wire sensor relay · 2 h · critical · Q1 · robin · working 12 min · has a note',
    );
    fixture.componentRef.setInput('item', { id: 'S-1', title: 'Bare' });
    fixture.detectChanges();
    expect(el.querySelector('.bx-sc-marks')).toBeNull();
    expect(el.querySelector('button')?.getAttribute('aria-label')).toBe('S-1 · Bare');
  });

  it('marks the searched words in the ID and title of a full card and a row, not in their name (F-017-T36)', () => {
    for (const [size, twoLines] of [
      ['full', false],
      ['row', false],
      ['row', true],
    ] as const) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', { ...SAMPLE, id: 'F-9' });
      fixture.componentRef.setInput('size', size);
      fixture.componentRef.setInput('twoLines', twoLines);
      fixture.detectChanges();
      const el = fixture.nativeElement as HTMLElement;
      const button = el.querySelector('button.bx-sc-btn')!;
      const name = button.getAttribute('aria-label');
      const text = button.textContent;
      expect(el.querySelector('mark'), size).toBeNull();
      const marked = (what: string) => {
        fixture.componentRef.setInput('mark', what);
        fixture.detectChanges();
        return [...el.querySelectorAll('mark')].map((m) => m.textContent);
      };
      expect(marked('SENSOR'), size).toEqual(['sensor']);
      expect(marked('f-9'), size).toEqual(['F-9']);
      expect(button.getAttribute('aria-label'), size).toBe(name);
      expect(button.textContent, size).toBe(text);
      fixture.destroy();
    }
  });

  it('marks a waiting step only on its full card (F-017-T25)', () => {
    for (const size of STEP_CARD_SIZES) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', { ...SAMPLE, waiting: 'to verify' });
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const root = fixture.nativeElement.querySelector('.bx-sc') as HTMLElement;
      expect(root.hasAttribute('data-waiting'), size).toBe(size === 'full');
      if (size === 'full') expect(root.textContent).toContain('to verify');
      fixture.destroy();
    }
  });

  it('renders all five sizes from one item model with accessible names', () => {
    for (const size of STEP_CARD_SIZES) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', SAMPLE);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const root = fixture.nativeElement.querySelector('.bx-sc') as HTMLElement;
      expect(root.dataset['size']).toBe(size);
      expect(root.textContent).toContain(SAMPLE.title);
      const btn = root.querySelector('button.bx-sc-btn') as HTMLButtonElement;
      expect(btn).toBeTruthy();
      fixture.destroy();
    }
  });

  it('emits open, selectedChange and menuRequest in full size', () => {
    const fixture = TestBed.createComponent(BxStepCard);
    fixture.componentRef.setInput('item', SAMPLE);
    fixture.componentRef.setInput('size', 'full');
    fixture.componentRef.setInput('selectable', true);
    fixture.componentRef.setInput('menu', true);
    fixture.detectChanges();

    const opened: string[] = [];
    const toggled: boolean[] = [];
    const menus: string[] = [];
    fixture.componentInstance.open.subscribe((id) => opened.push(id));
    fixture.componentInstance.selectedChange.subscribe((v) => toggled.push(v));
    fixture.componentInstance.menuRequest.subscribe((id) => menus.push(id));

    (fixture.nativeElement.querySelector('button.bx-sc-full-btn') as HTMLButtonElement).click();
    (fixture.nativeElement.querySelector('input.bx-sc-check') as HTMLInputElement).click();
    (fixture.nativeElement.querySelector('button.bx-sc-more') as HTMLButtonElement).click();

    expect(opened).toEqual(['alpha:F-001-T01']);
    expect(toggled).toEqual([true]);
    expect(menus).toEqual(['alpha:F-001-T01']);
    expect(
      fixture.nativeElement.querySelector('.bx-sc-zone')?.getAttribute('data-area-pattern'),
    ).toBe('stripe');
    expect(fixture.nativeElement.querySelector('.bx-sc-glyph')?.getAttribute('data-glyph')).toBe(
      'available',
    );
    fixture.destroy();
  });

  it("says the host's words for its area, which the edge stands for, in the name of a row (B-122)", () => {
    const fixture = TestBed.createComponent(BxStepCard);
    fixture.componentRef.setInput('size', 'row');
    fixture.componentRef.setInput('twoLines', true);
    fixture.componentRef.setInput('item', {
      id: 'S-1',
      title: 'One',
      stateWord: 'to do',
      areaLabel: 'Area: Garden · 5 steps left',
    });
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button.bx-sc-row-btn')!;
    expect(button.getAttribute('aria-label')).toBe(
      'S-1 · One · to do · Area: Garden · 5 steps left',
    );
    expect(button.textContent).not.toContain('Garden');
  });

  it('renders bar and block aria-labels with dates and subtitle', () => {
    const barFixture = TestBed.createComponent(BxStepCard);
    barFixture.componentRef.setInput('item', SAMPLE);
    barFixture.componentRef.setInput('size', 'bar');
    barFixture.detectChanges();
    expect(
      barFixture.nativeElement.querySelector('button.bx-sc-bar-btn')?.getAttribute('aria-label'),
    ).toBe('Wire sensor relay, 2026-12-08 to 2026-12-10');
    barFixture.destroy();

    const blockFixture = TestBed.createComponent(BxStepCard);
    blockFixture.componentRef.setInput('item', SAMPLE);
    blockFixture.componentRef.setInput('size', 'block');
    blockFixture.detectChanges();
    expect(
      blockFixture.nativeElement
        .querySelector('button.bx-sc-block-btn')
        ?.getAttribute('aria-label'),
    ).toContain('Evening session · 30 min');
    blockFixture.destroy();
  });
});

describe('BxStepCard block name (B-010-T01)', () => {
  it('starts with the words the block shows, in their order; the date comes last', () => {
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', {
      id: 'S-1',
      title: 'Owner review',
      start: '2026-12-07',
      subtitle: 'F-01, F-02',
      meta: '1 h',
      tone: 'accent',
    } satisfies StepCardItem);
    f.componentRef.setInput('size', 'block');
    f.detectChanges();
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-block-btn');
    expect(button.getAttribute('aria-label')).toBe('Owner review, F-01, F-02, 1 h, 2026-12-07');
    f.destroy();
  });
  it('F-006-T18: shows the step category icon named by its label in full, row and block sizes', () => {
    const item: StepCardItem = { ...SAMPLE, categoryIcon: 'code', categoryLabel: 'Code' };
    for (const size of ['full', 'row', 'block'] as const) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', item);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      const cat = fixture.nativeElement.querySelector('.bx-sc-cat') as HTMLElement | null;
      expect(cat, size).toBeTruthy();
      expect(cat!.getAttribute('title')).toBe('Code');
      expect(cat!.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe('Code');
      const btn = fixture.nativeElement.querySelector('button.bx-sc-btn') as HTMLButtonElement;
      const name = btn.getAttribute('aria-label');
      if (name !== null) expect(name, size).toContain('Code');
      fixture.destroy();
    }
  });

  it('F-006-T18: draws no category icon when the item names none', () => {
    for (const size of STEP_CARD_SIZES) {
      const fixture = TestBed.createComponent(BxStepCard);
      fixture.componentRef.setInput('item', SAMPLE);
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.bx-sc-cat'), size).toBeNull();
      fixture.destroy();
    }
  });
});

/** The text a row card shows, as axe's Label in Name reads it: aria-hidden parts left out, a named icon by its name. */
function shownText(el: Element): string {
  let text = '';
  for (const node of Array.from(el.childNodes)) {
    if (node.nodeType === Node.TEXT_NODE) text += node.textContent ?? '';
    else if (node instanceof Element && node.getAttribute('aria-hidden') !== 'true') {
      text +=
        node.getAttribute('role') === 'img'
          ? (node.getAttribute('aria-label') ?? '')
          : shownText(node);
    }
  }
  return text;
}
const curated = (s: string) =>
  s
    .replace(/[\p{P}\p{S}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

describe('BxStepCard row name (B-025-T01)', () => {
  it('holds the text the row shows, in its order, with a space between the parts', () => {
    const item: StepCardItem = { ...SAMPLE, categoryIcon: 'code', categoryLabel: 'Code' };
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', item);
    f.componentRef.setInput('size', 'row');
    f.detectChanges();
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-row-btn');
    const shown = curated(shownText(button));
    expect(shown).toBe('code alpha f 001 t01 wire sensor relay ready 2 h critical');
    expect(curated(button.getAttribute('aria-label') ?? '')).toContain(shown);
    f.destroy();
  });
});

// F-033-T26: a row on two lines for bx-batch-band's stacked cards, as NERV's mock.
describe('BxStepCard two-line row (F-033-T26)', () => {
  it('puts mark, ID and title on the first line and the host words then the meta on the second', () => {
    const item: StepCardItem = { ...SAMPLE, categoryIcon: 'code', categoryLabel: 'Code' };
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', item);
    f.componentRef.setInput('size', 'row');
    f.componentRef.setInput('twoLines', true);
    f.detectChanges();
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-two');
    const lines = [...button.querySelectorAll('.bx-sc-line')].map((l) =>
      curated(shownText(l as HTMLElement)),
    );
    expect(lines).toEqual(['code alpha f 001 t01 wire sensor relay', 'ready 2 h critical']);
    expect(curated(button.getAttribute('aria-label') ?? '')).toContain(lines.join(' '));
    f.destroy();
  });

  it('sets the project of an ID apart only beside a mark (F-033-T58), the whole ID in the text and the name', () => {
    for (const [projectMark, prefix] of [
      ['🫐', 'Blue:'],
      [undefined, undefined],
    ]) {
      const f = TestBed.createComponent(BxStepCard);
      f.componentRef.setInput('item', { ...SAMPLE, id: 'Blue:F-001-T60', projectMark });
      f.componentRef.setInput('size', 'row');
      f.componentRef.setInput('twoLines', true);
      f.detectChanges();
      const id: HTMLElement = f.nativeElement.querySelector('.bx-sc-id');
      expect(id.textContent).toBe('Blue:F-001-T60');
      expect(id.querySelector('.bx-sc-prefix')?.textContent).toBe(prefix);
      expect(f.nativeElement.querySelector('button').getAttribute('aria-label')).toContain(
        'Blue:F-001-T60',
      );
      f.destroy();
    }
  });

  // F-033-T33 (found by 𖣂 NERV:F-185-T19): a long meta is cut with an ellipsis; its whole text stays in its tooltip.
  it('keeps a long meta on one cut line with the whole text in its tooltip and the name', () => {
    const meta = 'code · from A·0 · skipped: waits on a design review by the owner · 1 h · ~12:00';
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', { ...SAMPLE, meta });
    f.componentRef.setInput('size', 'row');
    f.componentRef.setInput('twoLines', true);
    f.detectChanges();
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-two');
    const span = button.querySelector('.bx-sc-meta-text') as HTMLElement;
    expect(span.getAttribute('title')).toBe(meta);
    expect(button.getAttribute('aria-label')).toContain(meta);
    f.destroy();
  });
});

// B-077-T02 (for 𖣂 NERV:B-458-T01): a host lets the two-line row's meta wrap so its end (hours, finish) stays visible.
describe('BxStepCard two-line row, wrapMeta (B-077-T02)', () => {
  const meta = 'code · from A·0 · skipped: waits on a design review by the owner · 1 h · ~12:00';
  const make = (wrapMeta?: boolean) => {
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', { ...SAMPLE, meta });
    f.componentRef.setInput('size', 'row');
    f.componentRef.setInput('twoLines', true);
    if (wrapMeta !== undefined) f.componentRef.setInput('wrapMeta', wrapMeta);
    f.detectChanges();
    return f;
  };

  it('keeps the ellipsis by default', () => {
    const f = make();
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-two');
    expect(button.hasAttribute('data-wrap-meta')).toBe(false);
    f.destroy();
  });

  it('wraps the second line when asked, with the whole meta still in its tooltip and the name', () => {
    const f = make(true);
    const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-two');
    expect(button.hasAttribute('data-wrap-meta')).toBe(true);
    expect(button.querySelector('.bx-sc-meta-text')?.getAttribute('title')).toBe(meta);
    expect(button.getAttribute('aria-label')).toContain(meta);
    f.destroy();
  });
});

// B-033-T01 (found by 𖣂 NERV:F-181-T10): a word or letter mark is read apart from the ID ("Alpha Alpha:F-001-T21",
// not "AlphaAlpha:F-001-T21"), so the row's text stays a run of its name (axe label-content-name-mismatch).
describe('BxStepCard row mark (B-033-T01)', () => {
  for (const [mark, label] of [
    ['Alpha', 'Alpha'],
    ['𖣂', 'NERV'],
  ] as const) {
    it(`keeps a space between the mark ${mark} and the ID`, () => {
      const f = TestBed.createComponent(BxStepCard);
      f.componentRef.setInput('item', {
        id: `${label}:F-001-T21`,
        title: 'Wire the relay',
        projectMark: mark,
        projectLabel: label,
      } satisfies StepCardItem);
      f.componentRef.setInput('size', 'row');
      f.detectChanges();
      const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-row-btn');
      expect(button.textContent?.replace(/\s+/g, ' ').trim()).toBe(
        `${mark} ${label}:F-001-T21 Wire the relay`,
      );
      // axe reads the aria-hidden mark as shown text too: a letter mark must be in the name, an emoji is dropped.
      expect(curated(button.getAttribute('aria-label') ?? '')).toContain(
        curated(button.textContent ?? ''),
      );
      f.destroy();
    });
  }
});

// B-043-T01 (found by 🧱 Bricks Queue B batch 17 on bx-work-graph's treemap): a box's visible text ran its ID and title
// together ("K-01Draft the form"), so its name did not contain it (axe label-content-name-mismatch).
describe('BxStepCard box name (B-043-T01)', () => {
  for (const item of [SAMPLE, { ...SAMPLE, categoryIcon: 'code', categoryLabel: 'Code' }]) {
    it(`holds the text the box shows${item.categoryIcon ? ', its category included' : ''}`, () => {
      const f = TestBed.createComponent(BxStepCard);
      f.componentRef.setInput('item', item);
      f.componentRef.setInput('size', 'box');
      f.detectChanges();
      const button: HTMLElement = f.nativeElement.querySelector('button.bx-sc-box-btn');
      const shown = curated(shownText(button));
      expect(shown).toContain('f 001 t01 wire sensor relay');
      expect(curated(button.getAttribute('aria-label') ?? '')).toContain(shown);
      f.destroy();
    });
  }
});

// F-033-T30 (owner 2026-12-14, NERV's approved mock mock2-1440.png, card F-171-T05): an owner's step shows the face
// before its project mark and ID; the face is decorative (the host's words say "owner check").
describe('BxStepCard two-line row, the owner face (F-033-T30)', () => {
  const make = (owner: boolean) => {
    const f = TestBed.createComponent(BxStepCard);
    f.componentRef.setInput('item', {
      id: 'F-171-T05',
      title: 'Check the phone layout',
      projectMark: '𖣂',
      projectLabel: 'NERV',
      stateWord: 'owner check · to do',
      meta: '0.5 h · ~01:30',
      owner,
    } satisfies StepCardItem);
    f.componentRef.setInput('size', 'row');
    f.componentRef.setInput('twoLines', true);
    f.detectChanges();
    return f;
  };

  it('draws the face icon first on the first line, hidden from the name', () => {
    const f = make(true);
    const first = f.nativeElement.querySelector('.bx-sc-line') as HTMLElement;
    const face = first.firstElementChild as HTMLElement;
    expect(face.tagName).toBe('BX-ICON');
    expect(face.classList.contains('bx-sc-owner')).toBe(true);
    expect(face.getAttribute('name')).toBe('face');
    expect(face.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(first.querySelector('.bx-sc-mark')).not.toBeNull();
    f.destroy();
  });

  it('draws no face for an agent step', () => {
    const f = make(false);
    expect(f.nativeElement.querySelector('.bx-sc-owner')).toBeNull();
    f.destroy();
  });
});
