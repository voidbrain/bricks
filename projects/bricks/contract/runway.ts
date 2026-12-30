/** The runway surface (F-021-T01, F-006-T36): its types and its schema; surface.ts checks and exports it. */

export const RUNWAY_BLOCK_KINDS = [
  'owner',
  'unknown',
  'unavailable',
  'cycle',
  'record-blocked',
] as const;
export type RunwayBlockKind = (typeof RUNWAY_BLOCK_KINDS)[number];

/** One project's agent runway (F-021-T01), as the coordinator's runway tool gives it. */
export interface RunwayProject {
  name: string;
  /** Agent hours that can run before work reaches a block. */
  agentHours: number;
  /** Some steps have no estimate, so the hours are a lower bound. */
  atLeast: boolean;
  /** Open steps without an estimate in the runway (F-006-T36). */
  unestimated?: number;
  blocks: { kind: RunwayBlockKind; id: string }[];
  /** Owner hours that unblock the next layer; null when none would. */
  unblockOwnerHours: number | null;
}

/** A source problem reported with a runway (F-006-T36): the source name and why it failed. */
export interface RunwayProblem {
  name: string;
  text: string;
}

export interface RunwaySurface {
  version: 1;
  component: 'nerv-runway-card';
  props: {
    title: string;
    projects: RunwayProject[];
    /** Projects with nothing to do, and why. */
    idle: { name: string; reason: string }[];
    /** Sources that could not be read, and why (F-006-T36). */
    problems?: RunwayProblem[];
  };
}

const hours = { type: 'number', minimum: 0, maximum: 100000 } as const;
const name = { type: 'string', minLength: 1, maxLength: 80 } as const;

export const runwaySurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-runway-card' },
    props: {
      type: 'object',
      required: ['title', 'projects', 'idle'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        projects: {
          type: 'array',
          maxItems: 30,
          items: {
            type: 'object',
            required: ['name', 'agentHours', 'atLeast', 'blocks', 'unblockOwnerHours'],
            additionalProperties: false,
            properties: {
              name,
              agentHours: hours,
              atLeast: { type: 'boolean' },
              unestimated: { type: 'integer', minimum: 0, maximum: 10000 },
              blocks: {
                type: 'array',
                maxItems: 20,
                items: {
                  type: 'object',
                  required: ['kind', 'id'],
                  additionalProperties: false,
                  properties: {
                    kind: { enum: RUNWAY_BLOCK_KINDS },
                    id: { type: 'string', minLength: 1, maxLength: 120 },
                  },
                },
              },
              unblockOwnerHours: { anyOf: [hours, { type: 'null' }] },
            },
          },
        },
        idle: {
          type: 'array',
          maxItems: 30,
          items: {
            type: 'object',
            required: ['name', 'reason'],
            additionalProperties: false,
            properties: { name, reason: { type: 'string', minLength: 1, maxLength: 300 } },
          },
        },
        problems: {
          type: 'array',
          maxItems: 30,
          items: {
            type: 'object',
            required: ['name', 'text'],
            additionalProperties: false,
            properties: { name, text: { type: 'string', minLength: 1, maxLength: 300 } },
          },
        },
      },
    },
  },
} as const;
