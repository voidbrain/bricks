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
});
