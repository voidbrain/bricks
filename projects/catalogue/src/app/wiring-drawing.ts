import type { BoardPad, BoardSide, WireKind } from '@voidbrain/bricks/contract';

/** A part of the invented toy quad: where it stands, and its pads by side as `id=label` words. */
type Part = [
  id: string,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  pads: Partial<Record<BoardSide, string>>,
];

const IN =
  'p1=5V p2=GND p3=R1 p4=T1 p5=5V p6=GND p7=R2 p8=T2 p9=SDA p10=SCL p11=9V p12=GND p13=T3 p14=R3 p15=5V p16=GND p17=CAM p18=BZ+ p19=BZ-';
const TO_ESC = 'p20=BAT p21=GND p22=M1 p23=M2 p24=M3 p25=M4 p26=CUR p27=TLM';
const MOTORS =
  'p11=M4A p12=M4B p13=M4C p14=M2A p15=M2B p16=M2C p17=M3A p18=M3B p19=M3C p20=M1A p21=M1B p22=M1C p9=B+ p10=B-';
const RX = 'p1=5V p2=GND p3=TX p4=RX';
const GPS = `${RX} p5=SDA p6=SCL`;
const VTX = 'p1=9V p2=GND p3=RX p4=TX';
const CAM = 'p1=5V p2=GND p3=VID';
const TWO = 'p1=+ p2=-';
const MOTOR = 'p1=a p2=b p3=c';

const WIDE: Part[] = [
  ['rx', 0, 0, 150, 110, 'Receiver', { e: RX }],
  ['gps', 0, 144, 150, 154, 'GPS', { e: GPS }],
  ['vtx', 0, 332, 150, 110, 'Video sender', { e: VTX }],
  ['cam', 0, 476, 150, 88, 'Camera', { e: CAM }],
  ['buz', 0, 598, 150, 66, 'Buzzer', { e: TWO }],
  ['fc', 280, 0, 190, 664, 'Flight controller', { e: TO_ESC, w: IN }],
  [
    'esc',
    570,
    0,
    190,
    664,
    '4-in-1 ESC',
    { e: MOTORS, w: 'p1=BAT p2=GND p3=M1 p4=M2 p5=M3 p6=M4 p7=CUR p8=TLM' },
  ],
  ['m4', 890, 0, 150, 88, 'Motor M4', { w: MOTOR }],
  ['m2', 890, 122, 150, 88, 'Motor M2', { w: MOTOR }],
  ['m3', 890, 244, 150, 88, 'Motor M3', { w: MOTOR }],
  ['m1', 890, 366, 150, 88, 'Motor M1', { w: MOTOR }],
  ['bat', 890, 488, 150, 66, 'Battery lead', { w: TWO }],
];

const NARROW: Part[] = [
  ['fc', 52, 0, 104, 656, 'Flight controller', { e: IN, w: TO_ESC }],
  ['rx', 206, 0, 114, 110, 'Receiver', { w: RX }],
  ['gps', 206, 142, 114, 154, 'GPS', { w: GPS }],
  ['vtx', 206, 328, 114, 110, 'Video sender', { w: VTX }],
  ['cam', 206, 470, 114, 88, 'Camera', { w: CAM }],
  ['buz', 206, 590, 114, 66, 'Buzzer', { w: TWO }],
  [
    'esc',
    52,
    696,
    104,
    546,
    '4-in-1 ESC',
    { e: MOTORS, w: 'p8=TLM p7=CUR p6=M4 p5=M3 p4=M2 p3=M1 p2=GND p1=BAT' },
  ],
  ['m4', 206, 696, 114, 88, 'Motor M4', { w: MOTOR }],
  ['m2', 206, 816, 114, 88, 'Motor M2', { w: MOTOR }],
  ['m3', 206, 936, 114, 88, 'Motor M3', { w: MOTOR }],
  ['m1', 206, 1056, 114, 88, 'Motor M1', { w: MOTOR }],
  ['bat', 206, 1176, 114, 66, 'Battery lead', { w: TWO }],
];

/** Which pads each wire joins, as `part first pad, part first pad, how many pads in a row`. */
const WIRES: [from: string, first: number, to: string, first: number, count: number][] = [
  ['rx', 1, 'fc', 1, 4],
  ['gps', 1, 'fc', 5, 6],
  ['vtx', 1, 'fc', 11, 4],
  ['cam', 1, 'fc', 15, 3],
  ['buz', 1, 'fc', 18, 2],
  ['fc', 20, 'esc', 1, 8],
  ['esc', 9, 'bat', 1, 2],
  ['esc', 11, 'm4', 1, 3],
  ['esc', 14, 'm2', 1, 3],
  ['esc', 17, 'm3', 1, 3],
  ['esc', 20, 'm1', 1, 3],
];

/** The pad's name on the flight controller or the ESC, which say what a wire carries. */
function padName(parts: Part[], from: string, pad: string, to: string): string {
  const words = Object.values(parts.find(([id]) => id === from)![6])
    .join(' ')
    .split(' ');
  const name = words.find((word) => word.startsWith(`${pad}=`))!.split('=')[1]!;
  return from === 'buz' && to === 'fc' ? `BZ${name}` : name;
}

/**
 * F-090: an invented toy quad's wiring, read-only, as the drawing the owner approved (🏗️ Blueprints:F-005-T02,
 * 2026-12-22): 12 parts and 41 wires, laid out for a wide page or a phone.
 */
export function wiringDrawing(title: string, narrow: boolean) {
  const parts = narrow ? NARROW : WIDE;
  return {
    title,
    readOnly: true,
    items: parts.map(([id, x, y, w, h, label, sides]) => ({
      id,
      kind: 'box' as const,
      x,
      y,
      w,
      h,
      label,
      pads: Object.entries(sides).flatMap(([side, words]) =>
        words.split(' ').map((word): BoardPad => {
          const [pad, name] = word.split('=');
          return { id: pad!, label: name!, side: side as BoardSide };
        }),
      ),
    })),
    links: WIRES.flatMap(([from, first, to, start, count]) =>
      Array.from({ length: count }, (_, n) => ({
        id: `${from}-${to}-${n + 1}`,
        from,
        to,
        fromPad: `p${first + n}`,
        toPad: `p${start + n}`,
        kind: kindOf(padName(parts, from, `p${first + n}`, to)),
      })),
    ),
  };
}

/** What an invented wire carries, read from its pad's name (F-090-T02); a host works it out itself. */
function kindOf(pad: string): WireKind {
  if (/^(BAT|\d+V|B\+|\+)$/.test(pad)) return 'plus';
  if (/^(GND|B-|-)$/.test(pad)) return 'ground';
  if (/^M\d[ABC]$/.test(pad)) return 'motor';
  return pad.startsWith('BZ') ? 'unsure' : 'signal';
}

/** F-090-T03: an invented little build whose parts have pads on top, where their wires leave. */
export function wiringTopPads(title: string) {
  const part = (id: string, x: number, y: number, label: string, sides: string) => ({
    id,
    kind: 'box' as const,
    x,
    y,
    w: 130,
    h: 90,
    label,
    pads: [...sides].map((side, n): BoardPad => {
      const names: Partial<Record<string, string>> = { n: n % 2 ? 'GND' : '5V' };
      return { id: `p${n + 1}`, label: names[side] ?? 'SIG', side: side as BoardSide };
    }),
  });
  const wire = (from: string, a: number, to: string, z: number, kind: WireKind) => ({
    id: `${from}-${to}-${a}`,
    from,
    to,
    fromPad: `p${a}`,
    toPad: `p${z}`,
    kind,
  });
  return {
    title,
    readOnly: true,
    items: [
      part('reg', 0, 60, 'Voltage regulator', 'nne'),
      part('fan', 200, 60, 'Fan', 'ww'),
      part('lamp', 400, 60, 'Lamp driver', 'nns'),
      part('sense', 200, 240, 'Light sensor', 'nns'),
    ],
    links: [
      wire('reg', 1, 'lamp', 1, 'plus'),
      wire('reg', 2, 'lamp', 2, 'ground'),
      wire('reg', 3, 'fan', 1, 'signal'),
      wire('sense', 1, 'reg', 1, 'plus'),
      wire('sense', 2, 'reg', 2, 'ground'),
      wire('sense', 3, 'lamp', 3, 'signal'),
    ],
  };
}

/** F-090-T02: an invented wrong wire, plus to ground, with the host's warning. */
export function wiringWarning(title: string) {
  const pads = (side: BoardSide): BoardPad[] => [
    { id: 'plus', label: '5V', side },
    { id: 'minus', label: 'GND', side },
    { id: 'data', label: 'LED', side },
  ];
  const part = (id: string, x: number, label: string, side: BoardSide) => ({
    id,
    kind: 'box' as const,
    x,
    y: 0,
    w: 110,
    h: 110,
    label,
    pads: pads(side),
  });
  const wire = { from: 'fc', to: 'led' };
  return {
    title,
    readOnly: true,
    items: [part('fc', 0, 'Flight controller', 'e'), part('led', 190, 'Lights', 'w')],
    links: [
      {
        ...wire,
        id: 'short',
        fromPad: 'plus',
        toPad: 'minus',
        kind: 'plus' as const,
        warning: 'Plus may go to ground here: check before soldering, it could be a short circuit',
      },
      { ...wire, id: 'data', fromPad: 'data', toPad: 'data', kind: 'signal' as const },
    ],
  };
}

/** F-043-T04: an invented bench check, each tone on a part, a pad and a wire; one wire has a kind and a warning too. */
export function wiringTones(title: string) {
  const part = (id: string, x: number, y: number, label: string, pads: BoardPad[]) => ({
    id,
    kind: 'box' as const,
    x,
    y,
    w: 110,
    h: 90,
    label,
    pads,
  });
  const pads = (side: BoardSide): [BoardPad, BoardPad] => [
    { id: 'plus', label: '5V', side },
    { id: 'data', label: 'SIG', side },
  ];
  const [hubPlus, hubData] = pads('e');
  const [lampPlus, lampData] = pads('w');
  const wire = (id: string, from: string, to: string, pad: string) => ({
    id,
    from,
    to,
    fromPad: pad,
    toPad: pad,
  });
  return {
    title,
    readOnly: true,
    items: [
      {
        ...part('hub', 0, 0, 'Hub', [
          { ...hubPlus, tone: 'ok' as const },
          { ...hubData, tone: 'info' as const },
        ]),
        tone: 'ok' as const,
      },
      {
        ...part('lamp', 200, 0, 'Lamp', [
          { ...lampPlus, tone: 'danger' as const },
          { ...lampData, tone: 'warn' as const },
        ]),
        tone: 'danger' as const,
      },
      { ...part('spare', 0, 130, 'Spare hub', pads('e')), tone: 'info' as const },
      { ...part('fan', 200, 130, 'Fan', pads('w')), tone: 'warn' as const },
    ],
    links: [
      {
        ...wire('hub-plus', 'hub', 'lamp', 'plus'),
        kind: 'plus' as const,
        tone: 'danger' as const,
        warning: 'The insulation is worn: change this wire before use',
      },
      {
        ...wire('hub-data', 'hub', 'lamp', 'data'),
        kind: 'signal' as const,
        tone: 'warn' as const,
      },
      { ...wire('spare-plus', 'spare', 'fan', 'plus'), kind: 'plus' as const, tone: 'ok' as const },
      {
        ...wire('spare-data', 'spare', 'fan', 'data'),
        kind: 'signal' as const,
        tone: 'info' as const,
      },
    ],
  };
}
