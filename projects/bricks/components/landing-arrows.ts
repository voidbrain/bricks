/** A lander card's place: its centre and its lower edge, with the queues that feed it. */
export interface LanderPlace {
  readonly x: number;
  readonly bottom: number;
  readonly queues: readonly string[];
}

/** A queue column's place: its centre and width, and the upper edge of its head. */
export interface QueuePlace {
  readonly x: number;
  readonly width: number;
  readonly top: number;
}

export interface LandingArrow {
  /** The lander's place in the list. */
  readonly lander: number;
  readonly queue: string;
  readonly points: readonly (readonly [number, number])[];
}

/** The room under a lander for its arrowhead, and between two landers' lanes. */
export const LANE_FIRST = 20;
export const LANE_STEP = 12;
/** Most room between two arrows leaving one queue. */
const APART = 16;

/**
 * F-033-T49 (owner layout 2026-12-22): the arrows up from each queue's head, across the now line, to every lander it
 * feeds. The queue right below a lander goes straight up; every other turns on that lander's own lane under the cards
 * and enters at the card's centre. An arrow for another lander leaves its queue beside the centre, so it never runs on
 * the line that enters the card above. A queue with no column is left out.
 */
export function landingArrows(
  landers: readonly LanderPlace[],
  queues: ReadonlyMap<string, QueuePlace>,
): LandingArrow[] {
  const sides = Math.ceil(landers.length / 2);
  return landers.flatMap((l, j) => {
    const lane = l.bottom + LANE_FIRST + LANE_STEP * j;
    return l.queues.flatMap((queue): LandingArrow[] => {
      const q = queues.get(queue);
      if (!q) return [];
      if (Math.abs(q.x - l.x) < 1)
        return [
          {
            lander: j,
            queue,
            points: [
              [l.x, q.top],
              [l.x, l.bottom],
            ],
          },
        ];
      const apart = Math.min(APART, q.width / 2 / (sides + 1));
      const x = q.x + (j % 2 ? 1 : -1) * apart * (Math.floor(j / 2) + 1);
      return [
        {
          lander: j,
          queue,
          points: [
            [x, q.top],
            [x, lane],
            [l.x, lane],
            [l.x, l.bottom],
          ],
        },
      ];
    });
  });
}
