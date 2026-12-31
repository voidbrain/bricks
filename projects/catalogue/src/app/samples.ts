/** Invented sample payloads for the catalogue, one set per theme section (and the variant preview) so every landmark name stays unique on the page. */
export function samples(theme: string): { name: string; surface: unknown }[] {
  return [
    { name: 'Status: ok', surface: status('Nodo online', 'Last heartbeat 12 s ago.', 'ok') },
    {
      name: 'Status: waiting',
      surface: status('Backup', 'Queued behind the nightly sync.', 'waiting'),
    },
    {
      name: 'Status: error',
      surface: status('Printer', 'No answer on the local network.', 'error'),
    },
    {
      name: 'Notice: info',
      surface: notice('Update', 'Version 0.1.0 is ready to install.', 'info'),
    },
    { name: 'Notice: warn', surface: notice('Storage', 'The disk is 92 % full.', 'warn') },
    { name: 'Notice: success', surface: notice('Sync', 'All lists are up to date.', 'success') },
    {
      name: 'Checklist',
      surface: {
        version: 1,
        component: 'nerv-checklist-card',
        props: {
          listId: `pack-${theme}`,
          name: `Packing list (${theme})`,
          items: [
            { id: 'charger', text: 'Charger', done: true },
            { id: 'goggles', text: 'Goggles', done: false },
            { id: 'spare-props', text: 'Spare propellers', done: false },
          ],
        },
      },
    },
    {
      name: 'Recipe',
      surface: {
        version: 1,
        component: 'nerv-recipe-card',
        props: {
          title: `Tomato soup (${theme})`,
          category: 'Dinner',
          body: '1. Soften an onion in olive oil.\n2. Add tomatoes and simmer for 20 minutes.\n3. Blend and season.',
          working: 'Doubles well; freezes for a month.',
          photos: [
            {
              id: 'soup',
              url: '/api/photos/soup',
              caption: 'Blended soup in a bowl',
              stepIndex: 2,
            },
          ],
        },
      },
    },
    {
      name: 'Image choice',
      surface: {
        version: 1,
        component: 'nerv-image-choice-card',
        props: {
          title: `Recipe photo (${theme})`,
          prompt: 'Choose one image for the recipe, or none.',
          candidates: [
            {
              id: `soup-${theme}`,
              imageUrl: placeholder('#b5651d'),
              alt: 'A bowl of tomato soup',
              author: 'A. Cook',
              source: 'Openverse',
              licence: 'CC0',
              sourceUrl: 'https://openverse.test/photo/soup',
            },
            {
              id: `basil-${theme}`,
              imageUrl: placeholder('#3a7d44'),
              alt: 'Fresh basil leaves',
              author: 'B. Gardener',
              source: 'Openverse',
              licence: 'CC BY',
              sourceUrl: 'https://openverse.test/photo/basil',
            },
            {
              id: `tomato-${theme}`,
              imageUrl: placeholder('#c0392b'),
              alt: 'Ripe tomatoes on the vine',
              author: 'Owner',
              source: 'Chat',
              licence: 'Owner photo',
            },
          ],
          allowNone: true,
        },
      },
    },
    {
      name: 'Runway',
      surface: {
        version: 1,
        component: 'nerv-runway-card',
        props: {
          title: `Agent runway (${theme})`,
          projects: [
            {
              name: 'Relay',
              agentHours: 6.5,
              atLeast: true,
              blocks: [{ kind: 'owner', id: 'relay:F-002-T03' }],
              unblockOwnerHours: 0.5,
            },
            {
              name: 'Garden',
              agentHours: 3,
              atLeast: false,
              blocks: [{ kind: 'cycle', id: 'garden:F-004' }],
              unblockOwnerHours: null,
            },
          ],
          idle: [{ name: 'Docs', reason: 'Every open step waits for the owner.' }],
        },
      },
    },
    {
      name: 'Board',
      surface: {
        version: 1,
        component: 'nerv-board-card',
        props: {
          title: `Release plan (${theme})`,
          readOnly: false,
          items: [
            { id: 'week', kind: 'group', x: 0, y: 0, w: 380, h: 130, label: 'Week 1' },
            {
              id: 'draft',
              kind: 'box',
              x: 20,
              y: 40,
              w: 140,
              h: 60,
              label: 'Draft the relay',
              group: 'week',
              by: 'owner',
            },
            {
              id: 'review',
              kind: 'box',
              x: 220,
              y: 40,
              w: 140,
              h: 60,
              label: 'Review',
              group: 'week',
            },
            {
              id: 'ask',
              kind: 'note',
              x: 20,
              y: 170,
              w: 180,
              h: 70,
              label: 'Ask about the antenna',
              by: 'agent',
            },
          ],
          links: [{ id: 'next', from: 'draft', to: 'review', label: 'then', by: 'agent' }],
        },
      },
    },
    {
      name: 'Diagram board',
      surface: {
        version: 2,
        component: 'nerv-board-card',
        props: {
          title: `Relay network (${theme})`,
          readOnly: false,
          items: [
            { id: 'heading', kind: 'text', x: 0, y: 0, w: 220, h: 32, label: 'Relay network' },
            {
              id: 'hub',
              kind: 'project',
              x: 0,
              y: 50,
              w: 200,
              h: 100,
              label: 'Hub',
              icon: '📡',
              description: 'Collects the readings',
            },
            {
              id: 'garden',
              kind: 'project',
              x: 260,
              y: 50,
              w: 200,
              h: 100,
              label: 'Garden',
              icon: 'folder',
              description: 'Waters the beds',
            },
            { id: 'spare', kind: 'box', x: 0, y: 190, w: 140, h: 60, label: 'Spare relay' },
            { id: 'probe', kind: 'box', x: 200, y: 190, w: 140, h: 60, label: 'Soil probe' },
            { id: 'weather', kind: 'ellipse', x: 400, y: 190, w: 120, h: 60, label: 'Weather' },
            {
              id: 'photo',
              kind: 'image',
              x: 480,
              y: 50,
              w: 120,
              h: 90,
              label: '',
              imageUrl: placeholder('#3a7d44'),
              alt: 'Photo of the garden bed',
            },
            {
              id: 'phase',
              kind: 'line',
              x: 0,
              y: 290,
              w: 520,
              h: 0,
              label: 'Phase 2 below',
              style: 'dashed',
            },
            {
              // F-082-T01: a tick drawn by a pen, with its pressure.
              id: 'tick',
              kind: 'stroke',
              x: 540,
              y: 200,
              w: 50,
              h: 40,
              label: 'Checked',
              points: [
                { x: 0, y: 20, pressure: 0.3 },
                { x: 8, y: 30, pressure: 0.5 },
                { x: 16, y: 40, pressure: 0.8 },
                { x: 28, y: 24, pressure: 0.6 },
                { x: 40, y: 10, pressure: 0.4 },
                { x: 50, y: 0, pressure: 0.2 },
              ],
            },
          ],
          links: [
            {
              id: 'feeds',
              from: 'hub',
              to: 'garden',
              label: 'feeds',
              style: 'dashed',
              fromSide: 'e',
              toSide: 'w',
            },
            { id: 'backup', from: 'spare', to: 'hub', style: 'dotted', toSide: 's' },
            { id: 'reads', from: 'probe', to: 'hub', toSide: 's' },
          ],
        },
      },
    },
    {
      // F-054-T06: arrows coloured by kind, with a legend.
      name: 'Map of parts',
      surface: {
        version: 2,
        component: 'nerv-board-card',
        props: {
          title: `Map of parts (${theme})`,
          readOnly: false,
          items: [
            {
              id: 'rules',
              kind: 'project',
              x: 170,
              y: 0,
              w: 130,
              h: 44,
              label: 'Rules',
              icon: '📏',
            },
            {
              id: 'screens',
              kind: 'project',
              x: 0,
              y: 110,
              w: 130,
              h: 44,
              label: 'Screens',
              icon: '🧩',
            },
            {
              id: 'garden',
              kind: 'project',
              x: 170,
              y: 110,
              w: 130,
              h: 44,
              label: 'Garden',
              icon: '🪴',
            },
            {
              id: 'maps',
              kind: 'project',
              x: 340,
              y: 110,
              w: 130,
              h: 44,
              label: 'Maps',
              icon: '🗺️',
            },
            {
              id: 'notes',
              kind: 'project',
              x: 340,
              y: 220,
              w: 130,
              h: 44,
              label: 'Notes',
              icon: '📝',
            },
            { id: 'hub', kind: 'project', x: 170, y: 220, w: 130, h: 44, label: 'Hub', icon: '📡' },
          ],
          links: [
            { id: 'r1', from: 'rules', to: 'screens', color: 'green', fromSide: 's', toSide: 'n' },
            { id: 'r2', from: 'rules', to: 'garden', color: 'green', fromSide: 's', toSide: 'n' },
            { id: 'r3', from: 'rules', to: 'maps', color: 'green', fromSide: 's', toSide: 'n' },
            {
              id: 's1',
              from: 'screens',
              to: 'garden',
              color: 'orange',
              fromSide: 'e',
              toSide: 'w',
            },
            {
              id: 's2',
              from: 'maps',
              to: 'garden',
              color: 'orange',
              style: 'dashed',
              fromSide: 'w',
              toSide: 'e',
            },
            { id: 'h1', from: 'hub', to: 'screens', color: 'blue', fromSide: 'n', toSide: 's' },
            { id: 'h2', from: 'hub', to: 'garden', color: 'blue', fromSide: 'n', toSide: 's' },
            { id: 'h3', from: 'hub', to: 'maps', color: 'blue', fromSide: 'n', toSide: 's' },
            { id: 'garden-notes', from: 'garden', to: 'notes' },
          ],
          legend: [
            { color: 'green', label: 'Rules for each part' },
            { color: 'orange', label: 'Shared screens (dashed: planned)' },
            { color: 'blue', label: 'Runs each part' },
          ],
        },
      },
    },
    {
      // F-054-T07: the diagram look, one right-angle line per arrow.
      name: 'Diagram of parts',
      surface: {
        version: 2,
        component: 'nerv-board-card',
        props: {
          title: `Diagram of parts (${theme})`,
          readOnly: false,
          look: 'diagram',
          items: [
            { id: 'shared', kind: 'group', x: 0, y: 130, w: 860, h: 110, label: 'Shared parts' },
            {
              id: 'law',
              kind: 'project',
              x: 345,
              y: 0,
              w: 170,
              h: 56,
              label: 'Rules',
              color: 'green',
              icon: '📏',
              description: 'What every part follows',
            },
            {
              id: 'ui',
              kind: 'project',
              x: 60,
              y: 160,
              w: 150,
              h: 56,
              label: 'Screens',
              color: 'orange',
              icon: '🧩',
              description: 'Shared buttons',
            },
            {
              id: 'checks',
              kind: 'project',
              x: 650,
              y: 160,
              w: 150,
              h: 56,
              label: 'Tests',
              color: 'violet',
              icon: '🧪',
              description: 'Tests each part',
            },
            {
              id: 'tent',
              kind: 'project',
              x: 60,
              y: 330,
              w: 150,
              h: 56,
              label: 'Garden',
              icon: '🪴',
              description: 'Waters the beds',
            },
            {
              id: 'atlas',
              kind: 'project',
              x: 355,
              y: 330,
              w: 150,
              h: 56,
              label: 'Maps',
              icon: '🗺️',
              description: 'Plans walks',
            },
            {
              id: 'pad',
              kind: 'project',
              x: 650,
              y: 330,
              w: 150,
              h: 56,
              label: 'Notes',
              icon: '📝',
              description: 'Keeps lists',
            },
            {
              id: 'centre',
              kind: 'project',
              x: 305,
              y: 490,
              w: 250,
              h: 56,
              label: 'Hub',
              color: 'red',
              icon: '📡',
              description: 'Runs the parts',
            },
          ],
          links: [
            { id: 'd1', from: 'law', to: 'ui', color: 'green' },
            { id: 'd2', from: 'law', to: 'checks', color: 'green' },
            { id: 'd3', from: 'law', to: 'tent', color: 'green' },
            { id: 'd4', from: 'law', to: 'atlas', color: 'green' },
            { id: 'd5', from: 'law', to: 'pad', color: 'green' },
            { id: 'd6', from: 'law', to: 'centre', color: 'green' },
            { id: 'd7', from: 'ui', to: 'tent', color: 'orange' },
            { id: 'd8', from: 'ui', to: 'atlas', color: 'orange' },
            { id: 'd9', from: 'ui', to: 'pad', color: 'orange', style: 'dashed' },
            { id: 'd10', from: 'checks', to: 'tent', color: 'violet' },
            { id: 'd11', from: 'checks', to: 'atlas', color: 'violet' },
            { id: 'd12', from: 'checks', to: 'pad', color: 'violet' },
            { id: 'd13', from: 'centre', to: 'tent', color: 'red' },
            { id: 'd14', from: 'centre', to: 'atlas', color: 'red' },
            { id: 'd15', from: 'centre', to: 'pad', color: 'red' },
            { id: 'd16', from: 'centre', to: 'ui', color: 'red' },
            { id: 'd17', from: 'centre', to: 'checks', color: 'red' },
            { id: 'd18', from: 'tent', to: 'centre', color: 'lime' },
            { id: 'd19', from: 'atlas', to: 'pad', color: 'teal' },
          ],
          legend: [
            { color: 'green', label: 'Rules guide the part' },
            { color: 'orange', label: 'The part builds its screens with Screens' },
            { color: 'violet', label: 'Tests checks the part' },
            { color: 'red', label: 'Hub gives the part work' },
            { color: 'lime', label: 'Garden warns Hub when a bed is dry' },
            { color: 'teal', label: 'Maps saves a walk in Notes' },
          ],
        },
      },
    },
    {
      name: 'Form',
      surface: {
        version: 1,
        component: 'nerv-form-card',
        props: {
          title: `Tank doses (${theme})`,
          fields: [
            {
              kind: 'number',
              id: 'grow',
              label: 'Grow',
              required: true,
              unit: 'mL',
              min: 0,
              max: 50,
            },
            { kind: 'date', id: 'from', label: 'Starting', required: true, min: '2026-01-01' },
            {
              kind: 'text',
              id: 'note',
              label: 'Note',
              required: false,
              maxLength: 200,
              hint: 'Optional',
            },
          ],
        },
      },
    },
    {
      name: 'Choice',
      surface: {
        version: 1,
        component: 'nerv-choice-card',
        props: {
          title: `Tonight's step (${theme})`,
          prompt: 'Which step should run tonight?',
          multiple: false,
          allowOther: true,
          options: [
            { id: 'relay', label: 'Relay pairing', hint: '2 h agent' },
            { id: 'garden', label: 'Garden sensors' },
          ],
        },
      },
    },
    {
      name: 'Order',
      surface: {
        version: 1,
        component: 'nerv-order-card',
        props: {
          title: `Night queue (${theme})`,
          prompt: 'Put tonight\u2019s steps in order',
          items: [
            { id: 'relay', label: 'Relay pairing', detail: '2 h agent' },
            { id: 'garden', label: 'Garden sensors' },
            { id: 'docs', label: 'Docs pass' },
          ],
        },
      },
    },
    {
      name: 'Proposal',
      surface: {
        version: 1,
        component: 'nerv-proposal-card',
        props: {
          title: `Move Garden sensors first (${theme})`,
          summary: 'The relay waits for hardware, so the sensors step can run tonight.',
          diff: [
            { kind: 'remove', text: '1. Relay pairing' },
            { kind: 'add', text: '1. Garden sensors' },
            { kind: 'same', text: '2. Docs pass' },
          ],
        },
      },
    },
    {
      name: 'Owner check',
      surface: {
        version: 1,
        component: 'nerv-owner-check-card',
        props: {
          title: `Relay answers on the network (${theme})`,
          commands: ['ping -c 1 relay.example.test', 'curl -s http://relay.example.test/health'],
          expected: 'One reply, then {"ok":true}.',
        },
      },
    },
    {
      name: 'List',
      surface: {
        version: 1,
        component: 'nerv-list-card',
        props: {
          title: `Pack for Saturday (${theme})`,
          rows: [
            { id: 'b1', label: 'Battery 1', detail: '4S 1500 mAh, 16.8 V', status: 'ok' },
            { id: 'b2', label: 'Battery 2', detail: 'Charging, 15.9 V', status: 'waiting' },
            { id: 'b3', label: 'Battery 3', detail: 'Puffed: do not fly', status: 'error' },
          ],
        },
      },
    },
    {
      name: 'Rejected payload',
      surface: { version: 1, component: 'nerv-iframe', props: { src: 'https://example.test' } },
    },
  ];
}

/** An invented inline SVG placeholder; the catalogue loads nothing from another origin. */
export function placeholder(fill: string): string {
  return (
    'data:image/svg+xml,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="${fill}"/><circle cx="2" cy="1.5" r="0.8" fill="#ffffff" opacity="0.5"/></svg>`,
    )
  );
}

/** F-091-T01: the image the page supplies for the recipe sample's photo, as a project does for one it fetched itself. */
export const RECIPE_PHOTO_SOURCES = { '/api/photos/soup': placeholder('#b5651d') };

export function status(title: string, detail: string, status: 'ok' | 'waiting' | 'error'): unknown {
  return { version: 1, component: 'nerv-status-card', props: { title, detail, status } };
}

function notice(topic: string, message: string, tone: 'info' | 'warn' | 'success'): unknown {
  return { version: 1, component: 'nerv-notice-card', props: { topic, message, tone } };
}

/** F-043-T03: an invented wiring of a flight controller to a four-in-one ESC and a battery lead, for bx-wiring-board. */
export function wiringSample(theme: string) {
  const pad = (id: string, label: string, side: 'n' | 's' | 'e' | 'w') => ({ id, label, side });
  return {
    title: `Quad wiring (${theme})`,
    readOnly: false,
    items: [
      {
        id: 'fc',
        kind: 'box' as const,
        x: 0,
        y: 0,
        w: 160,
        h: 140,
        label: 'Flight controller',
        pads: [
          pad('m1', 'M1', 'e'),
          pad('m2', 'M2', 'e'),
          pad('gnd', 'GND', 'e'),
          pad('vbat', 'VBAT', 's'),
        ],
      },
      {
        id: 'esc',
        kind: 'box' as const,
        x: 300,
        y: 0,
        w: 150,
        h: 140,
        label: 'ESC 4-in-1',
        pads: [
          pad('s1', 'S1', 'w'),
          pad('s2', 'S2', 'w'),
          pad('gnd', 'GND', 'w'),
          pad('bplus', 'BAT+', 's'),
          pad('bminus', 'BAT-', 's'),
        ],
      },
      {
        id: 'xt60',
        kind: 'box' as const,
        x: 160,
        y: 240,
        w: 120,
        h: 60,
        label: 'Battery lead',
        pads: [pad('plus', '+', 'n'), pad('minus', '-', 'e')],
      },
      {
        id: 'note',
        kind: 'note' as const,
        x: 480,
        y: 200,
        w: 160,
        h: 70,
        label: 'Invented sample',
      },
    ],
    links: [
      { id: 'w1', from: 'fc', to: 'esc', fromPad: 'm1', toPad: 's1' },
      { id: 'w2', from: 'fc', to: 'esc', fromPad: 'm2', toPad: 's2' },
      { id: 'w3', from: 'fc', to: 'esc', fromPad: 'gnd', toPad: 'gnd' },
      { id: 'w4', from: 'xt60', to: 'esc', fromPad: 'plus', toPad: 'bplus', label: '5V' },
      { id: 'w5', from: 'xt60', to: 'esc', fromPad: 'minus', toPad: 'bminus' },
    ],
  };
}

/** An invented drawing of a lantern, as the address of an SVG image. */
const drawing = (shapes: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect width="800" height="500" fill="#dfe7ec"/><g fill="#e2a33b" stroke="#22333b" stroke-width="8" stroke-linejoin="round">${shapes}</g></svg>`,
  )}`;

/** F-111-T01: the pictures of an invented lantern. */
export const LANTERN_PICTURES = [
  {
    src: drawing(
      '<path d="M330 90a70 70 0 0 1 140 0" fill="none"/><path d="M300 90h200l30 60H270z"/><rect x="300" y="150" width="200" height="230" fill="#fff3d6"/><path d="M400 210c50 60 35 110 0 110s-50-50 0-110z"/><rect x="270" y="380" width="260" height="50"/>',
    ),
    alt: 'A lantern from the front, with its flame lit',
    caption: 'The lantern from the front. The glass lifts out of the frame for cleaning.',
  },
  {
    src: drawing(
      '<path d="M400 90V40" fill="none"/><path d="M340 90h120l20 60H320z"/><rect x="340" y="150" width="120" height="230" fill="#fff3d6"/><rect x="320" y="380" width="160" height="50"/>',
    ),
    alt: 'The lantern from the side',
    caption: '',
  },
  {
    src: drawing(
      '<circle cx="400" cy="250" r="170"/><circle cx="400" cy="250" r="110" fill="#fff3d6"/><circle cx="400" cy="250" r="22"/>',
    ),
    alt: 'The lantern from above',
    caption: '',
  },
  // An address that is refused: what a picture that cannot be shown looks like.
  { src: '/pictures/base.png', alt: 'Its base', caption: '' },
];
