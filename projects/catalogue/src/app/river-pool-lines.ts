import type { RiverBatch, RiverPoolGroup, RiverPoolStep } from '@voidbrain/bricks/components';

const batch = (id: string, queue: string, zone: RiverBatch['zone'], label: string): RiverBatch => ({
  id,
  label,
  queue,
  zone,
  status: zone === 'running' ? 'running' : 'waiting',
  done: zone === 'running' ? 2 : 0,
  total: 5,
  hoursLeft: 4,
  steps: Array.from({ length: 5 }, (_, n) => ({
    id: `${label}-${n + 1}`,
    state: zone === 'running' && n < 2 ? 'done' : 'todo',
  })),
});

/** F-033-T60: invented batches and 650 steps, most of them folded, that wait on each other. */
export const POOL_LINE_BATCHES: readonly RiverBatch[] = [
  batch('pl-a1', 'Queue A', 'running', 'A·21'),
  batch('pl-a2', 'Queue A', 'queued', 'A·22'),
  batch('pl-b1', 'Queue B', 'running', 'B·21'),
  batch('pl-b2', 'Queue B', 'queued', 'B·22'),
];

/** What each step waits on: S-205 has a need and three that wait on it in each kind of row. */
const NEEDS: Readonly<Record<string, readonly string[]>> = {
  'S-203': ['pl-b2'],
  'S-204': ['pl-a1', 'pl-b1'],
  'S-205': ['S-202', 'pl-a2'],
  'S-209': ['S-205'],
  'S-211': ['pl-b2'],
  'S-221': ['S-205'],
  'S-242': ['pl-b2'],
  'S-281': ['S-205'],
};
const steps = (first: number, count: number): RiverPoolStep[] =>
  Array.from({ length: count }, (_, i) => {
    const id = `S-${first + i}`;
    return {
      id,
      title: `Invented step ${first + i}`,
      meta: `${1 + (i % 3)} h`,
      dependsOn: NEEDS[id] ?? [],
    };
  });
export const POOL_LINE_GROUPS: readonly RiverPoolGroup[] = [
  { id: 'pl-thu', label: '~02:03', day: 'Thu 24 Dec', steps: steps(201, 12) },
  { id: 'pl-fri', label: 'Fri 25 Dec', day: 'Fri 25 Dec', steps: steps(221, 9), count: 9 },
  { id: 'pl-sat', label: 'Sat 26 Dec', day: 'Sat 26 Dec', steps: steps(241, 4), count: 4 },
  { id: 'pl-week', label: 'next week', steps: steps(261, 15), count: 15 },
  { id: 'pl-later', label: 'later', steps: steps(281, 610), count: 610 },
];
