import type { BatchBandStep, RiverBatch } from '@voidbrain/bricks/components';

export const LIVE_QUEUES = ['Queue A', 'Queue B', 'Queue C', 'Queue D'] as const;

const FROM = Date.UTC(2026, 0, 5, 10);
const HOUR = 3_600_000;

/**
 * B-105, B-106: a plan as large as a host's live one: four queues of five batches, ten steps each, where most batches
 * wait on some of the other queues' and every second one on the batch before it. Small samples hid both bugs.
 */
export const LIVE_BATCHES: readonly RiverBatch[] = LIVE_QUEUES.flatMap((queue, q) =>
  Array.from({ length: 5 }, (_, i): RiverBatch => {
    const id = (column: number, row: number) => `live-${'abcd'[column]}${row + 1}`;
    const others = [0, 1, 2, 3].filter((r) => r !== q);
    const start = FROM + (i * 9 + (i && q)) * HOUR;
    const at = new Date(start).toISOString();
    return {
      id: id(q, i),
      label: `${'ABCD'[q]}·${11 + i}`,
      queue,
      zone: i ? 'queued' : 'running',
      status: i ? 'waiting' : 'running',
      done: i ? 0 : 3,
      total: 10,
      hoursLeft: i ? 10 : 7,
      start,
      time: at.slice(11, 16),
      day: `${Number(at.slice(8, 10))} Jan`,
      steps: Array.from({ length: 10 }, (_, n): BatchBandStep => ({
        id: `S-${100 * (q + 1) + 10 * i + n}`,
        state: i || n > 3 ? 'todo' : n < 3 ? 'done' : 'running',
      })),
      dependsOn: [
        ...(i % 2 ? [id(q, i - 1)] : []),
        ...(i ? others.filter((r) => (q * 2 + r + i) % 3).map((r) => id(r, i - 1)) : []),
        ...(i > 1 ? [id((q + 1) % 4, i - 2)] : []),
      ],
      // B-106-T03: why each line is there; the last row has none, as a host may not know.
      ...(i && i < 4
        ? {
            startReason: `starts when ${'ABCD'[q]}·${10 + i} ends, about ${at.slice(11, 16)}`,
            needReasons: Object.fromEntries(
              [0, 1, 2, 3].map((r) => [
                id(r, i - 1),
                `${'ABCD'[q]}·${11 + i} waits: S-${100 * (q + 1) + 10 * i} needs S-${100 * (r + 1) + 10 * (i - 1) + 9} (an invented step), not done yet`,
              ]),
            ),
          }
        : {}),
    };
  }),
);

export const MANY_QUEUES: readonly string[] = [...LIVE_QUEUES, 'Queue E', 'Queue F'];

/** B-106-T06: more queues than fit, two batches each; the second waits on the first of the queue before it. */
export const MANY_BATCHES: readonly RiverBatch[] = MANY_QUEUES.flatMap((queue, q) =>
  [0, 1].map((i): RiverBatch => ({
    id: `many-${'abcdef'[q]}${i + 1}`,
    label: `${'ABCDEF'[q]}·${31 + i}`,
    queue,
    zone: i ? 'queued' : 'running',
    status: i ? 'waiting' : 'running',
    done: i ? 0 : 1,
    total: 4,
    hoursLeft: 4,
    steps: Array.from({ length: 4 }, (_, n): BatchBandStep => ({
      id: `S-${700 + 10 * q + 4 * i + n}`,
      state: !i && !n ? 'done' : 'todo',
    })),
    dependsOn: i && q ? [`many-${'abcdef'[q - 1]}1`] : [],
  })),
);
