import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BxRunwayCard, BxSurface, validateSurfaceResult, type RunwayLabels } from './public-api';

// Invented projects and steps.
const runway = (props: Record<string, unknown> = {}) => ({
  version: 1,
  component: 'nerv-runway-card',
  props: {
    title: 'Agent runway',
    projects: [
      {
        name: 'Relay',
        agentHours: 6.5,
        atLeast: true,
        blocks: [
          { kind: 'owner', id: 'relay:F-002-T03' },
          { kind: 'cycle', id: 'relay:F-004' },
        ],
        unblockOwnerHours: 0.5,
      },
      { name: 'Garden', agentHours: 0, atLeast: false, blocks: [], unblockOwnerHours: null },
    ],
    idle: [{ name: 'Docs', reason: 'Every step waits for the owner' }],
    ...props,
  },
});

describe('runway surface validation (F-021-T01)', () => {
  it('accepts a runway and returns only the named fields', () => {
    const r = validateSurfaceResult(runway());
    expect(r.ok).toBe(true);
    expect(r.ok && r.surface).toEqual(runway());
  });

  it.each([
    ['no title', { title: '' }],
    ['a long title', { title: 'x'.repeat(121) }],
    ['projects not a list', { projects: 'Relay' }],
    [
      'too many projects',
      { projects: Array.from({ length: 31 }, () => runway().props.projects[1]) },
    ],
    [
      'an unknown block kind',
      { projects: [{ ...runway().props.projects[0], blocks: [{ kind: 'later', id: 'x' }] }] },
    ],
    ['negative hours', { projects: [{ ...runway().props.projects[1], agentHours: -1 }] }],
    ['hours as text', { projects: [{ ...runway().props.projects[1], agentHours: '3' }] }],
    ['an extra project key', { projects: [{ ...runway().props.projects[1], html: '<b>' }] }],
    ['a missing idle reason', { idle: [{ name: 'Docs' }] }],
    ['an extra prop', { colour: 'red' }],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(runway(props)).ok).toBe(false);
  });
});

@Component({
  imports: [BxRunwayCard],
  template: `<bx-runway-card [surface]="surface()" [labels]="labels()" />`,
})
class CardHost {
  readonly surface = signal<unknown>(runway());
  readonly labels = signal<Partial<RunwayLabels>>({});
}

async function card() {
  const fixture = TestBed.createComponent(CardHost);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('runway card (F-021-T01)', () => {
  it('shows each project with its agent hours, blocks and the owner hours that unblock, then the idle ones', async () => {
    const { el } = await card();
    const projects = [...el.querySelectorAll('.bx-runway-card-project')];
    expect(
      projects.map((p) => p.querySelector('.bx-runway-card-name')?.textContent?.trim()),
    ).toEqual(['Relay', 'Garden']);
    expect(projects[0]!.querySelector('.bx-runway-card-hours')?.textContent?.trim()).toBe(
      'at least 6.5 h agent',
    );
    expect(
      [...projects[0]!.querySelectorAll('.bx-runway-card-block')].map((b) =>
        b.textContent?.replace(/\s+/g, ' ').trim(),
      ),
    ).toEqual(['Owner step: relay:F-002-T03', 'Dependency cycle: relay:F-004']);
    expect(projects[0]!.querySelector('.bx-runway-card-unblock')?.textContent?.trim()).toBe(
      '0.5 h owner time unblocks it',
    );
    expect(projects[1]!.querySelector('.bx-runway-card-hours')?.textContent?.trim()).toBe(
      '0 h agent',
    );
    expect(projects[1]!.querySelector('.bx-runway-card-unblock')).toBeNull();
    expect(el.querySelector('.bx-runway-card-idle')?.textContent?.replace(/\s+/g, ' ')).toContain(
      'Docs: Every step waits for the owner',
    );
  });

  it('takes Italian labels from the consumer', async () => {
    const { fixture, el } = await card();
    fixture.componentInstance.labels.set({
      atLeast: 'almeno',
      agentHours: 'h agente',
      ownerHoursUnblock: 'h del proprietario lo sbloccano',
      idle: 'Niente da fare',
      kinds: {
        owner: 'Passo del proprietario',
        unknown: 'Prerequisito sconosciuto',
        unavailable: 'Repository non disponibile',
        cycle: 'Ciclo di dipendenze',
        'record-blocked': 'Record bloccato',
      },
    });
    await fixture.whenStable();
    expect(el.querySelector('.bx-runway-card-hours')?.textContent?.trim()).toBe(
      'almeno 6.5 h agente',
    );
    expect(el.querySelector('.bx-runway-card-block')?.textContent).toContain(
      'Passo del proprietario',
    );
    expect(el.querySelector('.bx-runway-card-unblock')?.textContent?.trim()).toBe(
      '0.5 h del proprietario lo sbloccano',
    );
    expect(el.querySelector('.bx-runway-card-idle h4')?.textContent?.trim()).toBe('Niente da fare');
  });

  it('shows hostile text as text and a fallback for another payload', async () => {
    const { fixture, el } = await card();
    fixture.componentInstance.surface.set(
      runway({ title: '<img src=x onerror=alert(1)>', idle: [] }),
    );
    await fixture.whenStable();
    expect(el.querySelector('img')).toBeNull();
    expect(el.textContent).toContain('<img src=x');
    expect(el.querySelector('.bx-runway-card-idle')).toBeNull();
    fixture.componentInstance.surface.set({
      version: 1,
      component: 'nerv-status-card',
      props: { title: 'T', detail: 'D', status: 'ok' },
    });
    await fixture.whenStable();
    expect(el.querySelector('.bx-runway-card-project')).toBeNull();
    expect(el.textContent).toContain('Invalid surface');
  });
});

@Component({
  imports: [BxSurface],
  template: `<bx-surface [surface]="surface" [labels]="{ runway: { idle: 'Niente da fare' } }" />`,
})
class RendererHost {
  readonly surface = runway();
}

describe('bx-surface runway (F-021-T01)', () => {
  it('renders the runway card and forwards the consumer labels', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('bx-runway-card .bx-runway-card-project')).not.toBeNull();
    expect(el.querySelector('.bx-runway-card-idle h4')?.textContent?.trim()).toBe('Niente da fare');
  });

  it('never makes blocks into buttons from a model surface (F-006-T36)', async () => {
    const fixture = TestBed.createComponent(RendererHost);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelectorAll('bx-runway-card button').length).toBe(0);
  });
});

describe('runway surface validation (F-006-T36)', () => {
  it('accepts optional unestimated counts and source problems while keeping older payloads valid', () => {
    const extended = runway({
      projects: [
        { ...runway().props.projects[0], unestimated: 2 },
        { ...runway().props.projects[1], unestimated: 0 },
      ],
      problems: [{ name: 'Atlas', text: 'Repository unavailable' }],
    });
    const r = validateSurfaceResult(extended);
    expect(r.ok).toBe(true);
    expect(r.ok && r.surface).toEqual(extended);

    const emptyProblems = runway({ problems: [] });
    const rEmpty = validateSurfaceResult(emptyProblems);
    expect(rEmpty.ok).toBe(true);
    expect(rEmpty.ok && rEmpty.surface).toEqual(emptyProblems);
  });

  it.each([
    ['negative unestimated', { projects: [{ ...runway().props.projects[0], unestimated: -1 }] }],
    ['fractional unestimated', { projects: [{ ...runway().props.projects[0], unestimated: 1.5 }] }],
    ['unestimated as text', { projects: [{ ...runway().props.projects[0], unestimated: '2' }] }],
    [
      'unestimated over the limit',
      { projects: [{ ...runway().props.projects[0], unestimated: 10001 }] },
    ],
    ['problems not a list', { problems: 'Atlas' }],
    [
      'too many problems',
      { problems: Array.from({ length: 31 }, () => ({ name: 'Atlas', text: 'Failed' })) },
    ],
    ['a problem without a name', { problems: [{ text: 'Failed' }] }],
    ['a problem with an empty name', { problems: [{ name: '', text: 'Failed' }] }],
    ['a problem without text', { problems: [{ name: 'Atlas' }] }],
    ['a problem with empty text', { problems: [{ name: 'Atlas', text: '' }] }],
    ['a problem with an extra key', { problems: [{ name: 'Atlas', text: 'Failed', extra: true }] }],
    [
      'a problem with a forbidden key',
      { problems: [{ name: 'Atlas', text: 'Failed', onclick: 'x' }] },
    ],
    ['openable in surface props', { openable: ['relay:F-002-T03'] }],
    [
      'openable on a block',
      {
        projects: [
          {
            ...runway().props.projects[0],
            blocks: [{ kind: 'owner', id: 'relay:F-002-T03', openable: true }],
          },
        ],
      },
    ],
  ])('rejects %s', (_, props) => {
    expect(validateSurfaceResult(runway(props)).ok).toBe(false);
  });
});

@Component({
  imports: [BxRunwayCard],
  template: `<bx-runway-card
    [surface]="surface()"
    [labels]="labels()"
    [openable]="openable()"
    (blockSelect)="selected.push($event)"
  />`,
})
class InteractiveCardHost {
  readonly surface = signal<unknown>(runway());
  readonly labels = signal<Partial<RunwayLabels>>({});
  readonly openable = signal<readonly string[]>([]);
  readonly selected: string[] = [];
}

async function interactiveCard() {
  const fixture = TestBed.createComponent(InteractiveCardHost);
  await fixture.whenStable();
  return { fixture, el: fixture.nativeElement as HTMLElement };
}

describe('runway card facts (F-006-T36)', () => {
  it('shows unestimated counts when positive and hides them when zero or absent', async () => {
    const { fixture, el } = await interactiveCard();
    expect(el.querySelector('.bx-runway-card-unestimated')).toBeNull();

    fixture.componentInstance.surface.set(
      runway({
        projects: [
          { ...runway().props.projects[0], unestimated: 2 },
          { ...runway().props.projects[1], unestimated: 0 },
        ],
      }),
    );
    await fixture.whenStable();
    const projects = [...el.querySelectorAll('.bx-runway-card-project')];
    expect(projects[0]!.querySelector('.bx-runway-card-unestimated')?.textContent?.trim()).toBe(
      '2 without an estimate',
    );
    expect(projects[1]!.querySelector('.bx-runway-card-unestimated')).toBeNull();
  });

  it('shows the lead-in before a project blocks list only when the page sets one', async () => {
    const { fixture, el } = await interactiveCard();
    expect(el.querySelector('.bx-runway-card-blocks-lead')).toBeNull();

    fixture.componentInstance.labels.set({ blocksLead: 'then waits on:' });
    await fixture.whenStable();
    const projects = [...el.querySelectorAll('.bx-runway-card-project')];
    expect(projects[0]!.querySelector('.bx-runway-card-blocks-lead')?.textContent?.trim()).toBe(
      'then waits on:',
    );
    expect(projects[1]!.querySelector('.bx-runway-card-blocks-lead')).toBeNull();
  });

  it('renders only openable blocks as Bricks buttons and emits blockSelect on activation', async () => {
    const { fixture, el } = await interactiveCard();
    expect(el.querySelectorAll('bx-button').length).toBe(0);

    fixture.componentInstance.openable.set(['relay:F-002-T03']);
    await fixture.whenStable();
    const blocks = [...el.querySelectorAll('.bx-runway-card-block')];
    const openBtn = blocks[0]!.querySelector('bx-button button') as HTMLButtonElement | null;
    expect(openBtn).not.toBeNull();
    expect(openBtn!.type).toBe('button');
    expect(openBtn!.textContent?.trim()).toBe('relay:F-002-T03');
    expect(blocks[1]!.querySelector('bx-button')).toBeNull();
    expect(blocks[1]!.querySelector('button')).toBeNull();
    expect(blocks[1]!.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      'Dependency cycle: relay:F-004',
    );

    openBtn!.click();
    expect(fixture.componentInstance.selected).toEqual(['relay:F-002-T03']);
  });

  it('shows source problems when present, hides them when empty, and renders hostile text as text', async () => {
    const { fixture, el } = await interactiveCard();
    expect(el.querySelector('.bx-runway-card-problems')).toBeNull();

    fixture.componentInstance.surface.set(runway({ problems: [] }));
    await fixture.whenStable();
    expect(el.querySelector('.bx-runway-card-problems')).toBeNull();

    fixture.componentInstance.surface.set(
      runway({
        problems: [
          { name: 'Atlas', text: 'Repository unavailable' },
          { name: '<script>x</script>', text: '<img src=x onerror=alert(1)>' },
        ],
      }),
    );
    await fixture.whenStable();
    const section = el.querySelector('.bx-runway-card-problems');
    expect(section?.querySelector('h4')?.textContent?.trim()).toBe('Source problems');
    expect(section?.textContent?.replace(/\s+/g, ' ')).toContain('Atlas: Repository unavailable');
    expect(el.querySelector('img')).toBeNull();
    expect(el.querySelector('script')).toBeNull();
    expect(section?.textContent).toContain('<img src=x');
  });

  it('takes consumer labels for unestimated, blocksLead and problems', async () => {
    const { fixture, el } = await interactiveCard();
    fixture.componentInstance.surface.set(
      runway({
        projects: [{ ...runway().props.projects[0], unestimated: 3 }],
        problems: [{ name: 'Atlas', text: 'Archivio non raggiungibile' }],
      }),
    );
    fixture.componentInstance.labels.set({
      unestimated: '{n} passi senza stima',
      blocksLead: 'Bloccato da',
      problems: 'Problemi sorgente',
    });
    await fixture.whenStable();
    expect(el.querySelector('.bx-runway-card-unestimated')?.textContent?.trim()).toBe(
      '3 passi senza stima',
    );
    expect(el.querySelector('.bx-runway-card-blocks-lead')?.textContent?.trim()).toBe(
      'Bloccato da',
    );
    expect(el.querySelector('.bx-runway-card-problems h4')?.textContent?.trim()).toBe(
      'Problemi sorgente',
    );

    fixture.componentInstance.labels.set({ unestimated: 'senza stima' });
    await fixture.whenStable();
    expect(el.querySelector('.bx-runway-card-unestimated')?.textContent?.trim()).toBe(
      '3 senza stima',
    );
  });
});
