import {
  imageChoiceSurfaceSchema,
  REGISTERED_COMPONENTS,
  runwaySurfaceSchema,
  SURFACE_SCHEMAS,
  validateSurface,
  validateSurfaceResult,
} from './surface';

const status = {
  version: 1,
  component: 'nerv-status-card',
  props: { title: 'Nodo', detail: 'Up', status: 'ok' },
};
const notice = {
  version: 1,
  component: 'nerv-notice-card',
  props: { topic: 'T', message: 'M', tone: 'warn' },
};
const checklist = {
  version: 1,
  component: 'nerv-checklist-card',
  props: { listId: 'l1', name: 'Pack', items: [{ id: 'i1', text: 'Charger', done: true }] },
};
const recipe = {
  version: 1,
  component: 'nerv-recipe-card',
  props: {
    title: 'Soup',
    category: 'Dinner',
    body: '1. Boil',
    working: 'Notes',
    photos: [{ id: 'p1', url: '/api/photos/p1', caption: 'Pot', stepIndex: 0 }],
  },
};
const imageChoice = {
  version: 1,
  component: 'nerv-image-choice-card',
  props: {
    title: 'Recipe photo',
    prompt: 'Choose one image',
    candidates: [
      {
        id: 'c1',
        imageUrl: '/api/photos/c1',
        alt: 'A bowl of soup',
        source: 'Openverse',
        licence: 'CC0',
        author: 'Anon',
        sourceUrl: 'https://openverse.test/photo/c1',
      },
    ],
    allowNone: true,
  },
};

describe('surface contract', () => {
  it('accepts every registered component and returns a clean copy', () => {
    for (const s of [status, notice, checklist, recipe, imageChoice])
      expect(validateSurface(s)).toEqual(s);
  });

  it('has one schema per registered component, naming that component', () => {
    expect(Object.keys(SURFACE_SCHEMAS).sort()).toEqual([...REGISTERED_COMPONENTS].sort());
    for (const [id, schema] of Object.entries(SURFACE_SCHEMAS))
      expect(schema.properties.component.const).toBe(id);
  });

  it.each([
    ['not an object', 'not a surface'],
    ['an array', [status]],
    ['an unregistered component', { ...status, component: 'nerv-iframe' }],
    ['another version', { ...status, version: 2 }],
    ['an extra root key', { ...status, extra: 1 }],
    ['a forbidden root key', { ...status, script: 'x' }],
    ['an event handler prop', { ...status, props: { ...status.props, onclick: 'x' } }],
    ['a data- prop', { ...status, props: { ...status.props, 'data-x': 'x' } }],
    ['an unknown status', { ...status, props: { ...status.props, status: 'maybe' } }],
    [
      'a title over 120 characters',
      { ...status, props: { ...status.props, title: 'x'.repeat(121) } },
    ],
    ['an unknown tone', { ...notice, props: { ...notice.props, tone: 'loud' } }],
    ['an empty checklist name', { ...checklist, props: { ...checklist.props, name: '' } }],
    [
      'more than 200 items',
      {
        ...checklist,
        props: { ...checklist.props, items: Array(201).fill(checklist.props.items[0]) },
      },
    ],
    [
      'a non-boolean done',
      { ...checklist, props: { ...checklist.props, items: [{ id: 'i', text: 't', done: 'yes' }] } },
    ],
    [
      'a handler on an item',
      {
        ...checklist,
        props: { ...checklist.props, items: [{ id: 'i', text: 't', done: true, onload: 1 }] },
      },
    ],
    ['a recipe without a body', { ...recipe, props: { title: 'S', category: 'C' } }],
    [
      'a photo from another origin',
      {
        ...recipe,
        props: { ...recipe.props, photos: [{ id: 'p', url: 'https://evil.test/p.png' }] },
      },
    ],
    [
      'a negative step index',
      {
        ...recipe,
        props: { ...recipe.props, photos: [{ id: 'p', url: '/api/photos/p', stepIndex: -1 }] },
      },
    ],
    [
      'an image-choice javascript: url',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: 'javascript:alert(1)', alt: 'x' }],
        },
      },
    ],
    [
      'an image-choice data: url other than image/',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: 'data:text/html,<script>bad()</script>', alt: 'x' }],
        },
      },
    ],
    [
      'an image-choice third-party url under the default relative-only pattern',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: 'https://evil.test/p.png', alt: 'x' }],
        },
      },
    ],
    [
      'an image-choice protocol-relative url',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: '//evil.test/p.png', alt: 'x' }],
        },
      },
    ],
    [
      'an image-choice oversize title',
      { ...imageChoice, props: { ...imageChoice.props, title: 'x'.repeat(161) } },
    ],
    [
      'an image-choice candidate without alt',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: '/api/photos/c1' }],
        },
      },
    ],
    [
      'an image-choice empty alt',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: '/api/photos/c1', alt: '' }],
        },
      },
    ],
    [
      'an image-choice duplicate candidate id',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [
            { id: 'c1', imageUrl: '/api/photos/c1', alt: 'a' },
            { id: 'c1', imageUrl: '/api/photos/c2', alt: 'b' },
          ],
        },
      },
    ],
    [
      'an image-choice empty candidate list',
      { ...imageChoice, props: { ...imageChoice.props, candidates: [] } },
    ],
    [
      'an image-choice list over 12 candidates',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: Array.from({ length: 13 }, (_, i) => ({
            id: `c${i}`,
            imageUrl: `/api/photos/c${i}`,
            alt: 'a',
          })),
        },
      },
    ],
    [
      'an image-choice non-boolean allowNone',
      { ...imageChoice, props: { ...imageChoice.props, allowNone: 'yes' } },
    ],
    [
      'an image-choice handler on a candidate',
      {
        ...imageChoice,
        props: {
          ...imageChoice.props,
          candidates: [{ id: 'c1', imageUrl: '/api/photos/c1', alt: 'a', onerror: 'x' }],
        },
      },
    ],
  ])('rejects %s', (_name, value) => {
    const result = validateSurfaceResult(value);
    expect(result.ok).toBe(false);
    expect(() => validateSurface(value)).toThrow();
  });

  it('drops empty optional recipe fields', () => {
    const s = validateSurface({
      ...recipe,
      props: { title: 'S', category: 'C', body: 'B', working: '', photos: [] },
    });
    expect(s.props).toEqual({ title: 'S', category: 'C', body: 'B' });
  });

  it('drops empty optional image-choice fields and keeps a chosen candidate clean', () => {
    const s = validateSurface({
      version: 1,
      component: 'nerv-image-choice-card',
      props: {
        title: 'T',
        prompt: 'P',
        candidates: [{ id: 'c1', imageUrl: 'images/c1.png', alt: 'a', source: '', licence: '' }],
      },
    });
    expect(s.props).toEqual({
      title: 'T',
      prompt: 'P',
      candidates: [{ id: 'c1', imageUrl: 'images/c1.png', alt: 'a' }],
    });
  });

  // B-101: a browser reads a backslash as a slash and drops control characters, so each of these is another site.
  const elsewhere = [
    '/\\evil.test/p.png',
    '\\\\evil.test/p.png',
    '\\/evil.test/p.png',
    '//evil.test/p.png',
    '\u0001//evil.test/p.png',
    '/\t/evil.test/p.png',
    '\u0000https://evil.test/p.png',
  ];
  const withImage = (imageUrl: string) => ({
    ...imageChoice,
    props: { ...imageChoice.props, candidates: [{ id: 'c1', imageUrl, alt: 'a' }] },
  });

  it.each(elsewhere)('refuses the image address %j, which leads to another site (B-101)', (url) => {
    expect(new URL(url, 'https://page.test/a/').origin).toBe('https://evil.test');
    expect(validateSurfaceResult(withImage(url)).ok).toBe(false);
    const schema =
      imageChoiceSurfaceSchema.properties.props.properties.candidates.items.properties.imageUrl;
    expect(new RegExp(schema.pattern).test(url)).toBe(false);
    // Nor with a host's own pattern that is wider than it meant to be.
    expect(validateSurfaceResult(withImage(url), { imageUrlPattern: /./ }).ok).toBe(false);
  });

  it('still takes a path of the page, and another scheme only when the host allows it (B-101)', () => {
    for (const url of [
      '/api/photos/c1',
      'images/c1.png',
      '../c1.png?w=2#a',
      '/a//b.png',
      '/[è]~1.png',
    ])
      expect(validateSurfaceResult(withImage(url)).ok, url).toBe(true);
    const data = withImage('data:image/svg+xml,%3Csvg%3E');
    expect(validateSurfaceResult(data).ok).toBe(false);
    expect(validateSurfaceResult(data, { imageUrlPattern: /^data:image\// }).ok).toBe(true);
  });

  // B-140: RegExp.test keeps its place between calls with the g or y flag, so one board was accepted, refused, accepted.
  it.each([/^\/api\/photos\/[a-z0-9]+$/g, /^\/api\/photos\/[a-z0-9]+$/y])(
    'gives the same answer every time with a pattern with the g or y flag, %s (B-140)',
    (imageUrlPattern) => {
      const answers = [1, 2, 3, 4].map(
        () => validateSurfaceResult(withImage('/api/photos/c1'), { imageUrlPattern }).ok,
      );
      expect(answers).toEqual([true, true, true, true]);
    },
  );

  it('accepts a relative image url by default and honours a consumer pattern', () => {
    const relative = {
      ...imageChoice,
      props: {
        ...imageChoice.props,
        candidates: [{ id: 'c1', imageUrl: 'images/c1.png', alt: 'a' }],
      },
    };
    expect(validateSurfaceResult(relative).ok).toBe(true);
    // NERV passes a same-origin /api/ pattern: a bare relative path is then rejected.
    const nerv = { imageUrlPattern: /^\/api\/[^\s]+$/ };
    expect(validateSurfaceResult(relative, nerv).ok).toBe(false);
    expect(validateSurfaceResult(imageChoice, nerv).ok).toBe(true);
    expect(validateSurface(imageChoice, nerv).component).toBe('nerv-image-choice-card');
  });

  describe('runway surface contract (F-006-T36)', () => {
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
            blocks: [{ kind: 'owner', id: 'relay:F-002-T03' }],
            unblockOwnerHours: 0.5,
          },
        ],
        idle: [],
        ...props,
      },
    });

    it('declares optional unestimated and problems in runwaySurfaceSchema', () => {
      const props = runwaySurfaceSchema.properties.props;
      expect(props.required).toEqual(['title', 'projects', 'idle']);
      expect(props.properties.problems.items.required).toEqual(['name', 'text']);
      const project = props.properties.projects.items;
      expect(project.required).toEqual([
        'name',
        'agentHours',
        'atLeast',
        'blocks',
        'unblockOwnerHours',
      ]);
      expect(project.properties.unestimated).toEqual({
        type: 'integer',
        minimum: 0,
        maximum: 10000,
      });
    });

    it('accepts optional unestimated and problems and keeps older surfaces valid', () => {
      const older = runway();
      expect(validateSurface(older)).toEqual(older);

      const extended = runway({
        projects: [{ ...runway().props.projects[0], unestimated: 3 }],
        problems: [{ name: 'Atlas', text: 'Repository unavailable' }],
      });
      expect(validateSurface(extended)).toEqual(extended);
    });

    it.each([
      ['negative unestimated', { projects: [{ ...runway().props.projects[0], unestimated: -1 }] }],
      [
        'non-integer unestimated',
        { projects: [{ ...runway().props.projects[0], unestimated: 0.5 }] },
      ],
      [
        'NaN unestimated',
        { projects: [{ ...runway().props.projects[0], unestimated: Number.NaN }] },
      ],
      ['problems with missing text', { problems: [{ name: 'Atlas' }] }],
      ['problems with over-long text', { problems: [{ name: 'Atlas', text: 'x'.repeat(301) }] }],
      ['problems with over-long name', { problems: [{ name: 'x'.repeat(81), text: 'Failed' }] }],
      ['openable on runway props', { openable: ['relay:F-002-T03'] }],
    ])('rejects %s', (_label, props) => {
      expect(validateSurfaceResult(runway(props)).ok).toBe(false);
    });
  });
});
