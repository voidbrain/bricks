/*
 * The genUI surface contract, ported from NERV's shared/surface.ts (origin/main 5e1237dd) with the same schemas,
 * component ids and validation, so NERV can switch to bricks without changing a payload. Declarative only: no HTML,
 * scripts, attributes, styles or URLs accepted beyond what each schema names. Framework-free: no Angular imports here.
 * Not ported: NERV's global rejection log; the bx-surface renderer emits (rejected) and the project logs it.
 */
export const REGISTERED_COMPONENTS = [
  'nerv-status-card',
  'nerv-notice-card',
  'nerv-checklist-card',
  'nerv-recipe-card',
  'nerv-image-choice-card',
  'nerv-runway-card',
  'nerv-choice-card',
  'nerv-order-card',
  'nerv-proposal-card',
  'nerv-owner-check-card',
  'nerv-form-card',
  'nerv-board-card',
] as const;
export type RegisteredComponent = (typeof REGISTERED_COMPONENTS)[number];

export interface StatusSurface {
  version: 1;
  component: 'nerv-status-card';
  props: { title: string; detail: string; status: 'ok' | 'waiting' | 'error' };
}

export interface NoticeSurface {
  version: 1;
  component: 'nerv-notice-card';
  props: { topic: string; message: string; tone: 'info' | 'warn' | 'success' };
}

export interface ChecklistSurfaceItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ChecklistSurface {
  version: 1;
  component: 'nerv-checklist-card';
  props: { listId: string; name: string; items: ChecklistSurfaceItem[] };
}

export interface RecipePhoto {
  id: string;
  url: string;
  caption?: string;
  stepIndex?: number | null;
}

export interface RecipeSurface {
  version: 1;
  component: 'nerv-recipe-card';
  props: {
    title: string;
    category: string;
    body: string;
    working?: string;
    photos?: RecipePhoto[];
  };
}

export interface ImageChoiceCandidate {
  id: string;
  imageUrl: string;
  alt: string;
  source?: string;
  licence?: string;
  author?: string;
  sourceUrl?: string;
}

export interface ImageChoiceSurface {
  version: 1;
  component: 'nerv-image-choice-card';
  props: {
    title: string;
    prompt: string;
    candidates: ImageChoiceCandidate[];
    allowNone?: boolean;
  };
}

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
  blocks: { kind: RunwayBlockKind; id: string }[];
  /** Owner hours that unblock the next layer; null when none would. */
  unblockOwnerHours: number | null;
}

export interface RunwaySurface {
  version: 1;
  component: 'nerv-runway-card';
  props: {
    title: string;
    projects: RunwayProject[];
    /** Projects with nothing to do, and why. */
    idle: { name: string; reason: string }[];
  };
}

export interface ChoiceSurface {
  version: 1;
  component: 'nerv-choice-card';
  props: {
    title: string;
    prompt: string;
    /** Several options may be picked (checkboxes) instead of one (radios). */
    multiple: boolean;
    /** An Other choice with a text field. */
    allowOther: boolean;
    options: { id: string; label: string; hint?: string }[];
  };
}

export interface OrderSurface {
  version: 1;
  component: 'nerv-order-card';
  props: {
    title: string;
    prompt: string;
    items: { id: string; label: string; detail?: string }[];
  };
}

export const PROPOSAL_DECISIONS = ['accept', 'decline', 'postpone', 'reevaluate'] as const;
export type ProposalDecision = (typeof PROPOSAL_DECISIONS)[number];

export interface ProposalSurface {
  version: 1;
  component: 'nerv-proposal-card';
  props: {
    title: string;
    summary: string;
    /** Lines of a diff: added, removed or unchanged. */
    diff?: { kind: 'add' | 'remove' | 'same'; text: string }[];
    /** A text preview of the result. */
    preview?: string;
  };
}

export interface OwnerCheckSurface {
  version: 1;
  component: 'nerv-owner-check-card';
  props: {
    title: string;
    /** Commands the owner pastes, in order. */
    commands: string[];
    /** What the owner should see. */
    expected: string;
  };
}

/** One typed field of a form surface (F-021-T06). Bounds are optional; a date is `YYYY-MM-DD`. */
export type FormField =
  | {
      kind: 'number';
      id: string;
      label: string;
      required: boolean;
      hint?: string;
      unit?: string;
      min?: number;
      max?: number;
    }
  | {
      kind: 'text';
      id: string;
      label: string;
      required: boolean;
      hint?: string;
      /** At most this many characters (default 500). */
      maxLength?: number;
    }
  | {
      kind: 'date';
      id: string;
      label: string;
      required: boolean;
      hint?: string;
      min?: string;
      max?: string;
    };
export const FORM_FIELD_KINDS = ['number', 'text', 'date'] as const;

export interface FormSurface {
  version: 1;
  component: 'nerv-form-card';
  props: {
    title: string;
    fields: FormField[];
  };
}

export const BOARD_ITEM_KINDS = ['box', 'note', 'group'] as const;
export type BoardItemKind = (typeof BOARD_ITEM_KINDS)[number];

/** A box, a sticky note or a group frame on a board (F-021-T07); `by` names who made it. */
export interface BoardItem {
  id: string;
  kind: BoardItemKind;
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  /** The group item it sits in. */
  group?: string;
  by?: string;
}

/** An arrow from one item to another. */
export interface BoardLink {
  id: string;
  from: string;
  to: string;
  label?: string;
  by?: string;
}

export interface BoardSurface {
  version: 1;
  component: 'nerv-board-card';
  props: {
    title: string;
    /** A generated view (a code graph): pan and zoom only. */
    readOnly: boolean;
    items: BoardItem[];
    links: BoardLink[];
  };
}

/** F-043-T03: board format version 2 adds pads, wires from pad to pad and a tone per item, pad or wire. */
export const BOARD_TONES = ['neutral', 'info', 'ok', 'warn', 'danger'] as const;
export type BoardTone = (typeof BOARD_TONES)[number];
export const BOARD_PAD_SIDES = ['left', 'right', 'top', 'bottom'] as const;
export type BoardPadSide = (typeof BOARD_PAD_SIDES)[number];

/** A labelled connection point on a side of a box; pads on one side are spread evenly along it. */
export interface BoardPad {
  id: string;
  label: string;
  side: BoardPadSide;
  tone?: BoardTone;
}

/** F-080-T01: version 2's item kinds, version 1's and an image. */
export const BOARD_ITEM_KINDS_V2 = [...BOARD_ITEM_KINDS, 'image'] as const;
export type BoardItemKindV2 = (typeof BOARD_ITEM_KINDS_V2)[number];

export interface BoardItemV2 extends Omit<BoardItem, 'kind'> {
  kind: BoardItemKindV2;
  pads?: BoardPad[];
  tone?: BoardTone;
  /** F-080-T01: an image item's picture (the image-choice pattern, relative paths by default) and its alt text;
   * an image item needs both, any other item has neither. */
  imageUrl?: string;
  alt?: string;
}

/** A link; with `fromPad` and `toPad` a wire between those pads of its two items. */
export interface BoardLinkV2 extends BoardLink {
  fromPad?: string;
  toPad?: string;
  tone?: BoardTone;
}

export interface BoardSurfaceV2 {
  version: 2;
  component: 'nerv-board-card';
  props: {
    title: string;
    readOnly: boolean;
    items: BoardItemV2[];
    links: BoardLinkV2[];
  };
}

/** A version-1 board opened as version 2: the same items and links (version 2 only adds optional fields). */
export function upgradeBoard(surface: BoardSurface | BoardSurfaceV2): BoardSurfaceV2 {
  return surface.version === 2 ? surface : { ...surface, version: 2 };
}

/** Where a pad sits on the board: on its item's side, the n-th of the side's pads spread evenly; undefined if none. */
export function padPoint(item: BoardItemV2, padId: string): { x: number; y: number } | undefined {
  const pad = item.pads?.find((p) => p.id === padId);
  if (!pad) return undefined;
  const same = item.pads!.filter((p) => p.side === pad.side);
  const at = (length: number) => (length * (same.indexOf(pad) + 1)) / (same.length + 1);
  if (pad.side === 'left') return { x: item.x, y: item.y + at(item.h) };
  if (pad.side === 'right') return { x: item.x + item.w, y: item.y + at(item.h) };
  if (pad.side === 'top') return { x: item.x + at(item.w), y: item.y };
  return { x: item.x + at(item.w), y: item.y + item.h };
}

/** Board limits: items, links, coordinates and sizes. */
export const BOARD_LIMITS = {
  items: 200,
  links: 400,
  place: 20000,
  minSize: 20,
  maxSize: 4000,
} as const;

export type Surface =
  | StatusSurface
  | NoticeSurface
  | ChecklistSurface
  | RecipeSurface
  | ImageChoiceSurface
  | RunwaySurface
  | OwnerCheckSurface
  | ProposalSurface
  | OrderSurface
  | ChoiceSurface
  | FormSurface
  | BoardSurface
  | BoardSurfaceV2;

/**
 * The default imageUrl pattern: relative paths only (root-relative `/…` or a relative segment), never a
 * scheme (`https:`, `javascript:`, `data:`) and never protocol-relative (`//host`). A consumer passes its own
 * pattern through SurfaceValidationOptions (NERV: same-origin `/api/…`), so the card loads no third-party image.
 */
export const DEFAULT_IMAGE_URL_PATTERN = /^(?!\/\/)(?![A-Za-z][A-Za-z0-9+.-]*:)\S+$/;

export const statusSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-status-card' },
    props: {
      type: 'object',
      required: ['title', 'detail', 'status'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', maxLength: 120 },
        detail: { type: 'string', maxLength: 500 },
        status: { enum: ['ok', 'waiting', 'error'] },
      },
    },
  },
} as const;

export const noticeSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-notice-card' },
    props: {
      type: 'object',
      required: ['topic', 'message', 'tone'],
      additionalProperties: false,
      properties: {
        topic: { type: 'string', maxLength: 120 },
        message: { type: 'string', maxLength: 500 },
        tone: { enum: ['info', 'warn', 'success'] },
      },
    },
  },
} as const;

export const checklistSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-checklist-card' },
    props: {
      type: 'object',
      required: ['listId', 'name', 'items'],
      additionalProperties: false,
      properties: {
        listId: { type: 'string', maxLength: 120 },
        name: { type: 'string', maxLength: 120 },
        items: {
          type: 'array',
          maxItems: 200,
          items: {
            type: 'object',
            required: ['id', 'text', 'done'],
            additionalProperties: false,
            properties: {
              id: { type: 'string', maxLength: 120 },
              text: { type: 'string', maxLength: 500 },
              done: { type: 'boolean' },
            },
          },
        },
      },
    },
  },
} as const;

/** Added in bricks (NERV validates the recipe card in code only): the same limits as validateSurfaceResult. */
export const recipeSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-recipe-card' },
    props: {
      type: 'object',
      required: ['title', 'category', 'body'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 160 },
        category: { type: 'string', minLength: 1, maxLength: 60 },
        body: { type: 'string', minLength: 1, maxLength: 16000 },
        working: { type: 'string', maxLength: 4000 },
        photos: {
          type: 'array',
          maxItems: 20,
          items: {
            type: 'object',
            required: ['id', 'url'],
            properties: {
              id: { type: 'string' },
              url: { type: 'string', pattern: '^/api/photos/[A-Za-z0-9-]+$' },
              caption: { type: 'string', maxLength: 200 },
              stepIndex: { type: ['integer', 'null'], minimum: 0 },
            },
          },
        },
      },
    },
  },
} as const;

/** Added in bricks (F-013): the image-choice surface. imageUrl uses the default relative-only pattern. */
export const imageChoiceSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-image-choice-card' },
    props: {
      type: 'object',
      required: ['title', 'prompt', 'candidates'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 160 },
        prompt: { type: 'string', minLength: 1, maxLength: 500 },
        candidates: {
          type: 'array',
          minItems: 1,
          maxItems: 12,
          items: {
            type: 'object',
            required: ['id', 'imageUrl', 'alt'],
            additionalProperties: false,
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 120 },
              imageUrl: {
                type: 'string',
                minLength: 1,
                maxLength: 2000,
                pattern: DEFAULT_IMAGE_URL_PATTERN.source,
              },
              alt: { type: 'string', minLength: 1, maxLength: 500 },
              source: { type: 'string', maxLength: 200 },
              licence: { type: 'string', maxLength: 200 },
              author: { type: 'string', maxLength: 200 },
              sourceUrl: { type: 'string', maxLength: 500 },
            },
          },
        },
        allowNone: { type: 'boolean' },
      },
    },
  },
} as const;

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
      },
    },
  },
} as const;

export const choiceSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-choice-card' },
    props: {
      type: 'object',
      required: ['title', 'prompt', 'multiple', 'allowOther', 'options'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        prompt: { type: 'string', minLength: 1, maxLength: 500 },
        multiple: { type: 'boolean' },
        allowOther: { type: 'boolean' },
        options: {
          type: 'array',
          minItems: 2,
          maxItems: 20,
          items: {
            type: 'object',
            required: ['id', 'label'],
            additionalProperties: false,
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 120 },
              label: { type: 'string', minLength: 1, maxLength: 200 },
              hint: { type: 'string', maxLength: 300 },
            },
          },
        },
      },
    },
  },
} as const;

export const orderSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-order-card' },
    props: {
      type: 'object',
      required: ['title', 'prompt', 'items'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        prompt: { type: 'string', minLength: 1, maxLength: 500 },
        items: {
          type: 'array',
          minItems: 2,
          maxItems: 50,
          items: {
            type: 'object',
            required: ['id', 'label'],
            additionalProperties: false,
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 120 },
              label: { type: 'string', minLength: 1, maxLength: 200 },
              detail: { type: 'string', maxLength: 300 },
            },
          },
        },
      },
    },
  },
} as const;

export const proposalSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-proposal-card' },
    props: {
      type: 'object',
      required: ['title', 'summary'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        summary: { type: 'string', minLength: 1, maxLength: 1000 },
        diff: {
          type: 'array',
          minItems: 1,
          maxItems: 200,
          items: {
            type: 'object',
            required: ['kind', 'text'],
            additionalProperties: false,
            properties: {
              kind: { enum: ['add', 'remove', 'same'] },
              text: { type: 'string', maxLength: 500 },
            },
          },
        },
        preview: { type: 'string', minLength: 1, maxLength: 4000 },
      },
    },
  },
} as const;

export const ownerCheckSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-owner-check-card' },
    props: {
      type: 'object',
      required: ['title', 'commands', 'expected'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        commands: {
          type: 'array',
          minItems: 1,
          maxItems: 10,
          items: { type: 'string', minLength: 1, maxLength: 500 },
        },
        expected: { type: 'string', minLength: 1, maxLength: 1000 },
      },
    },
  },
} as const;

const fieldBase = {
  id: { type: 'string', minLength: 1, maxLength: 120 },
  label: { type: 'string', minLength: 1, maxLength: 200 },
  required: { type: 'boolean' },
  hint: { type: 'string', maxLength: 300 },
} as const;
const bound = { type: 'number', minimum: -1e9, maximum: 1e9 } as const;
const day = { type: 'string', pattern: '^\\d{4}-\\d{2}-\\d{2}$' } as const;

/** Also checked in code: unique ids, min not above max, real calendar days. */
export const formSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-form-card' },
    props: {
      type: 'object',
      required: ['title', 'fields'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        fields: {
          type: 'array',
          minItems: 1,
          maxItems: 12,
          items: {
            oneOf: [
              {
                type: 'object',
                required: ['kind', 'id', 'label', 'required'],
                additionalProperties: false,
                properties: {
                  kind: { const: 'number' },
                  ...fieldBase,
                  unit: { type: 'string', minLength: 1, maxLength: 20 },
                  min: bound,
                  max: bound,
                },
              },
              {
                type: 'object',
                required: ['kind', 'id', 'label', 'required'],
                additionalProperties: false,
                properties: {
                  kind: { const: 'text' },
                  ...fieldBase,
                  maxLength: { type: 'integer', minimum: 1, maximum: 2000 },
                },
              },
              {
                type: 'object',
                required: ['kind', 'id', 'label', 'required'],
                additionalProperties: false,
                properties: { kind: { const: 'date' }, ...fieldBase, min: day, max: day },
              },
            ],
          },
        },
      },
    },
  },
} as const;

const boardId = { type: 'string', minLength: 1, maxLength: 120 } as const;
const author = { type: 'string', minLength: 1, maxLength: 60 } as const;
const place = { type: 'number', minimum: -20000, maximum: 20000 } as const;
const size = { type: 'number', minimum: 20, maximum: 4000 } as const;

/** Also checked in code: unique ids, links between existing items and never to themselves, groups one level deep. */
export const boardSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-board-card' },
    props: {
      type: 'object',
      required: ['title', 'readOnly', 'items', 'links'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        readOnly: { type: 'boolean' },
        items: {
          type: 'array',
          maxItems: 200,
          items: {
            type: 'object',
            required: ['id', 'kind', 'x', 'y', 'w', 'h', 'label'],
            additionalProperties: false,
            properties: {
              id: boardId,
              kind: { enum: ['box', 'note', 'group'] },
              x: place,
              y: place,
              w: size,
              h: size,
              label: { type: 'string', maxLength: 200 },
              group: boardId,
              by: author,
            },
          },
        },
        links: {
          type: 'array',
          maxItems: 400,
          items: {
            type: 'object',
            required: ['id', 'from', 'to'],
            additionalProperties: false,
            properties: {
              id: boardId,
              from: boardId,
              to: boardId,
              label: { type: 'string', maxLength: 80 },
              by: author,
            },
          },
        },
      },
    },
  },
} as const;

const tone = { enum: ['neutral', 'info', 'ok', 'warn', 'danger'] } as const;
const boardItemsV1 = boardSurfaceSchema.properties.props.properties.items;
const boardLinksV1 = boardSurfaceSchema.properties.props.properties.links;

/** F-043-T03: version 2 of the board, version 1's fields plus pads, pad-to-pad wires and tones; F-080-T01: and the
 * image item. Also checked in code: pad ids unique on their item, a wire's pads on its two items, `imageUrl` and `alt`
 * on an image item and on no other (the consumer's image pattern). Version 1's schema stays as it was. */
export const boardSurfaceSchemaV2 = {
  ...boardSurfaceSchema,
  properties: {
    ...boardSurfaceSchema.properties,
    version: { const: 2 },
    props: {
      ...boardSurfaceSchema.properties.props,
      properties: {
        ...boardSurfaceSchema.properties.props.properties,
        items: {
          ...boardItemsV1,
          items: {
            ...boardItemsV1.items,
            properties: {
              ...boardItemsV1.items.properties,
              kind: { enum: ['box', 'note', 'group', 'image'] },
              imageUrl:
                imageChoiceSurfaceSchema.properties.props.properties.candidates.items.properties
                  .imageUrl,
              alt: { type: 'string', minLength: 1, maxLength: 500 },
              tone,
              pads: {
                type: 'array',
                maxItems: 32,
                items: {
                  type: 'object',
                  required: ['id', 'label', 'side'],
                  additionalProperties: false,
                  properties: {
                    id: boardId,
                    label: { type: 'string', maxLength: 40 },
                    side: { enum: ['left', 'right', 'top', 'bottom'] },
                    tone,
                  },
                },
              },
            },
          },
        },
        links: {
          ...boardLinksV1,
          items: {
            ...boardLinksV1.items,
            properties: {
              ...boardLinksV1.items.properties,
              fromPad: boardId,
              toPad: boardId,
              tone,
            },
          },
        },
      },
    },
  },
} as const;

/** Every surface schema, by component id. */
export const SURFACE_SCHEMAS = {
  'nerv-status-card': statusSurfaceSchema,
  'nerv-notice-card': noticeSurfaceSchema,
  'nerv-checklist-card': checklistSurfaceSchema,
  'nerv-recipe-card': recipeSurfaceSchema,
  'nerv-image-choice-card': imageChoiceSurfaceSchema,
  'nerv-runway-card': runwaySurfaceSchema,
  'nerv-choice-card': choiceSurfaceSchema,
  'nerv-order-card': orderSurfaceSchema,
  'nerv-proposal-card': proposalSurfaceSchema,
  'nerv-owner-check-card': ownerCheckSurfaceSchema,
  'nerv-form-card': formSurfaceSchema,
  'nerv-board-card': boardSurfaceSchema,
} as const satisfies Record<RegisteredComponent, unknown>;

export const FORBIDDEN_SURFACE_KEYS = [
  'script',
  'code',
  'action',
  'actions',
  'execute',
  'eval',
  'html',
  'onclick',
  'onload',
  'onerror',
  'href',
  'src',
  'data',
  'handler',
  'javascript',
] as const;

const record = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v);

/** A props check failed; its message is the rejection reason (the surfaces added from F-021 on). */
class PropsError extends Error {}

const forbidden = (k: string) =>
  FORBIDDEN_SURFACE_KEYS.includes(k as (typeof FORBIDDEN_SURFACE_KEYS)[number]) ||
  k.startsWith('on') ||
  k.startsWith('data-');

/** `v` as a plain object holding every `required` key, any `optional` one and nothing else. */
function fields(
  v: unknown,
  what: string,
  required: readonly string[],
  optional: readonly string[] = [],
): Record<string, unknown> {
  if (!record(v)) throw new PropsError(`Invalid surface props: ${what} must be a plain object.`);
  for (const k of Object.keys(v)) {
    if (forbidden(k)) throw new PropsError(`Forbidden key: '${k}' is not permitted.`);
    if (!required.includes(k) && !optional.includes(k))
      throw new PropsError(`Invalid surface props: ${what} has an unknown key '${k}'.`);
  }
  const missing = required.find((k) => !(k in v));
  if (missing) throw new PropsError(`Invalid surface props: ${what} needs '${missing}'.`);
  return v;
}

function text(v: unknown, what: string, min: number, max: number): string {
  if (typeof v !== 'string' || v.length < min || v.length > max)
    throw new PropsError(
      `Invalid surface props: ${what} must be a string of ${min} to ${max} characters.`,
    );
  return v;
}

function count(v: unknown, what: string, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > max)
    throw new PropsError(`Invalid surface props: ${what} must be a number from 0 to ${max}.`);
  return v;
}

function flag(v: unknown, what: string): boolean {
  if (typeof v !== 'boolean')
    throw new PropsError(`Invalid surface props: ${what} must be a boolean.`);
  return v;
}

function list(v: unknown, what: string, min: number, max: number): unknown[] {
  if (!Array.isArray(v) || v.length < min || v.length > max)
    throw new PropsError(
      `Invalid surface props: ${what} must be a list of ${min} to ${max} items.`,
    );
  return v;
}

function oneOf<T extends string>(v: unknown, what: string, allowed: readonly T[]): T {
  if (!allowed.includes(v as T))
    throw new PropsError(`Invalid surface props: ${what} must be one of [${allowed.join(', ')}].`);
  return v as T;
}

function unique(ids: readonly string[], what: string): void {
  if (new Set(ids).size !== ids.length)
    throw new PropsError(`Invalid surface props: each ${what} must be unique.`);
}

function runwayProps(p: unknown): RunwaySurface['props'] {
  const props = fields(p, 'runway', ['title', 'projects', 'idle']);
  return {
    title: text(props['title'], 'title', 1, 120),
    projects: list(props['projects'], 'projects', 0, 30).map((raw) => {
      const project = fields(raw, 'project', [
        'name',
        'agentHours',
        'atLeast',
        'blocks',
        'unblockOwnerHours',
      ]);
      const unblock = project['unblockOwnerHours'];
      return {
        name: text(project['name'], 'project name', 1, 80),
        agentHours: count(project['agentHours'], 'agentHours', 100000),
        atLeast: flag(project['atLeast'], 'atLeast'),
        blocks: list(project['blocks'], 'blocks', 0, 20).map((rawBlock) => {
          const block = fields(rawBlock, 'block', ['kind', 'id']);
          return {
            kind: oneOf(block['kind'], 'block kind', RUNWAY_BLOCK_KINDS),
            id: text(block['id'], 'block id', 1, 120),
          };
        }),
        unblockOwnerHours: unblock === null ? null : count(unblock, 'unblockOwnerHours', 100000),
      };
    }),
    idle: list(props['idle'], 'idle', 0, 30).map((raw) => {
      const idle = fields(raw, 'idle project', ['name', 'reason']);
      return {
        name: text(idle['name'], 'idle name', 1, 80),
        reason: text(idle['reason'], 'idle reason', 1, 300),
      };
    }),
  };
}

function choiceProps(p: unknown): ChoiceSurface['props'] {
  const props = fields(p, 'choice', ['title', 'prompt', 'multiple', 'allowOther', 'options']);
  const options = list(props['options'], 'options', 2, 20).map((raw) => {
    const option = fields(raw, 'option', ['id', 'label'], ['hint']);
    return {
      id: text(option['id'], 'option id', 1, 120),
      label: text(option['label'], 'option label', 1, 200),
      ...('hint' in option ? { hint: text(option['hint'], 'option hint', 0, 300) } : {}),
    };
  });
  unique(
    options.map((o) => o.id),
    'option id',
  );
  return {
    title: text(props['title'], 'title', 1, 120),
    prompt: text(props['prompt'], 'prompt', 1, 500),
    multiple: flag(props['multiple'], 'multiple'),
    allowOther: flag(props['allowOther'], 'allowOther'),
    options,
  };
}

function orderProps(p: unknown): OrderSurface['props'] {
  const props = fields(p, 'order', ['title', 'prompt', 'items']);
  const items = list(props['items'], 'items', 2, 50).map((raw) => {
    const item = fields(raw, 'item', ['id', 'label'], ['detail']);
    return {
      id: text(item['id'], 'item id', 1, 120),
      label: text(item['label'], 'item label', 1, 200),
      ...('detail' in item ? { detail: text(item['detail'], 'item detail', 0, 300) } : {}),
    };
  });
  unique(
    items.map((i) => i.id),
    'item id',
  );
  return {
    title: text(props['title'], 'title', 1, 120),
    prompt: text(props['prompt'], 'prompt', 1, 500),
    items,
  };
}

function proposalProps(p: unknown): ProposalSurface['props'] {
  const props = fields(p, 'proposal', ['title', 'summary'], ['diff', 'preview']);
  return {
    title: text(props['title'], 'title', 1, 120),
    summary: text(props['summary'], 'summary', 1, 1000),
    ...('diff' in props
      ? {
          diff: list(props['diff'], 'diff', 1, 200).map((raw) => {
            const line = fields(raw, 'diff line', ['kind', 'text']);
            return {
              kind: oneOf(line['kind'], 'diff line kind', ['add', 'remove', 'same'] as const),
              text: text(line['text'], 'diff line text', 0, 500),
            };
          }),
        }
      : {}),
    ...('preview' in props ? { preview: text(props['preview'], 'preview', 1, 4000) } : {}),
  };
}

function ownerCheckProps(p: unknown): OwnerCheckSurface['props'] {
  const props = fields(p, 'owner check', ['title', 'commands', 'expected']);
  return {
    title: text(props['title'], 'title', 1, 120),
    commands: list(props['commands'], 'commands', 1, 10).map((c) => text(c, 'command', 1, 500)),
    expected: text(props['expected'], 'expected', 1, 1000),
  };
}

/** A real calendar day as `YYYY-MM-DD`. */
export function isFormDate(v: unknown): v is string {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

function bounded(v: unknown, what: string): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e9)
    throw new PropsError(`Invalid surface props: ${what} must be a number from -1e9 to 1e9.`);
  return v;
}

function formField(raw: unknown): FormField {
  const kind = oneOf(
    fields(
      raw,
      'field',
      ['kind'],
      ['id', 'label', 'required', 'hint', 'unit', 'min', 'max', 'maxLength'],
    )['kind'],
    'field kind',
    FORM_FIELD_KINDS,
  );
  const extra = { number: ['unit', 'min', 'max'], text: ['maxLength'], date: ['min', 'max'] }[kind];
  const f = fields(raw, `${kind} field`, ['kind', 'id', 'label', 'required'], ['hint', ...extra]);
  const base = {
    id: text(f['id'], 'field id', 1, 120),
    label: text(f['label'], 'field label', 1, 200),
    required: flag(f['required'], 'required'),
    ...('hint' in f ? { hint: text(f['hint'], 'field hint', 0, 300) } : {}),
  };
  const order = (min: number | string | undefined, max: number | string | undefined) => {
    if (min !== undefined && max !== undefined && min > max)
      throw new PropsError('Invalid surface props: a field minimum must not be above its maximum.');
  };
  if (kind === 'number') {
    const min = 'min' in f ? bounded(f['min'], 'min') : undefined;
    const max = 'max' in f ? bounded(f['max'], 'max') : undefined;
    order(min, max);
    return {
      kind,
      ...base,
      ...('unit' in f ? { unit: text(f['unit'], 'unit', 1, 20) } : {}),
      ...(min !== undefined ? { min } : {}),
      ...(max !== undefined ? { max } : {}),
    };
  }
  if (kind === 'text') {
    const limit = f['maxLength'];
    if (
      'maxLength' in f &&
      !(Number.isInteger(limit) && (limit as number) >= 1 && (limit as number) <= 2000)
    )
      throw new PropsError(
        'Invalid surface props: maxLength must be a whole number from 1 to 2000.',
      );
    return { kind, ...base, ...('maxLength' in f ? { maxLength: limit as number } : {}) };
  }
  const date = (v: unknown, what: string) => {
    if (!isFormDate(v))
      throw new PropsError(`Invalid surface props: ${what} must be a day as YYYY-MM-DD.`);
    return v;
  };
  const min = 'min' in f ? date(f['min'], 'min') : undefined;
  const max = 'max' in f ? date(f['max'], 'max') : undefined;
  order(min, max);
  return {
    kind,
    ...base,
    ...(min !== undefined ? { min } : {}),
    ...(max !== undefined ? { max } : {}),
  };
}

function formProps(p: unknown): FormSurface['props'] {
  const props = fields(p, 'form', ['title', 'fields']);
  const formFields = list(props['fields'], 'fields', 1, 12).map(formField);
  unique(
    formFields.map((f) => f.id),
    'field id',
  );
  return { title: text(props['title'], 'title', 1, 120), fields: formFields };
}

function boardNumber(v: unknown, what: string, min: number, max: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max)
    throw new PropsError(`Invalid surface props: ${what} must be a number from ${min} to ${max}.`);
  return v;
}

function boardPad(raw: unknown): BoardPad {
  const f = fields(raw, 'pad', ['id', 'label', 'side'], ['tone']);
  return {
    id: text(f['id'], 'pad id', 1, 120),
    label: text(f['label'], 'pad label', 0, 40),
    side: oneOf(f['side'], 'pad side', BOARD_PAD_SIDES),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'tone', BOARD_TONES) } : {}),
  };
}

/** A board item; `v2` also takes version 2's pads, tone and image item (its source checked by `imageUrlPattern`). */
function boardItem(
  raw: unknown,
  v2 = false,
  imageUrlPattern = DEFAULT_IMAGE_URL_PATTERN,
): BoardItemV2 {
  const kind = oneOf(
    record(raw) ? raw['kind'] : undefined,
    'item kind',
    v2 ? BOARD_ITEM_KINDS_V2 : BOARD_ITEM_KINDS,
  );
  const image = kind === 'image';
  const f = fields(
    raw,
    'board item',
    ['id', 'kind', 'x', 'y', 'w', 'h', 'label', ...(image ? ['imageUrl', 'alt'] : [])],
    v2 ? ['group', 'by', 'pads', 'tone'] : ['group', 'by'],
  );
  if (image && !imageUrlPattern.test(text(f['imageUrl'], 'imageUrl', 1, 2000)))
    throw new PropsError('Invalid surface props: imageUrl does not match the allowed pattern.');
  const { place, minSize, maxSize } = BOARD_LIMITS;
  const pads = 'pads' in f ? list(f['pads'], 'pads', 0, 32).map(boardPad) : undefined;
  if (pads)
    unique(
      pads.map((p) => p.id),
      'pad id',
    );
  return {
    id: text(f['id'], 'item id', 1, 120),
    kind,
    x: boardNumber(f['x'], 'x', -place, place),
    y: boardNumber(f['y'], 'y', -place, place),
    w: boardNumber(f['w'], 'w', minSize, maxSize),
    h: boardNumber(f['h'], 'h', minSize, maxSize),
    label: text(f['label'], 'item label', 0, 200),
    ...('group' in f ? { group: text(f['group'], 'item group', 1, 120) } : {}),
    ...('by' in f ? { by: text(f['by'], 'by', 1, 60) } : {}),
    ...(pads ? { pads } : {}),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'tone', BOARD_TONES) } : {}),
    ...(image ? { imageUrl: f['imageUrl'] as string, alt: text(f['alt'], 'alt', 1, 500) } : {}),
  };
}

/** A board link; `v2` also takes version 2's pads and tone. */
function boardLink(raw: unknown, v2 = false): BoardLinkV2 {
  const f = fields(
    raw,
    'board link',
    ['id', 'from', 'to'],
    v2 ? ['label', 'by', 'fromPad', 'toPad', 'tone'] : ['label', 'by'],
  );
  return {
    id: text(f['id'], 'link id', 1, 120),
    from: text(f['from'], 'link from', 1, 120),
    to: text(f['to'], 'link to', 1, 120),
    ...('label' in f ? { label: text(f['label'], 'link label', 0, 80) } : {}),
    ...('by' in f ? { by: text(f['by'], 'by', 1, 60) } : {}),
    ...('fromPad' in f ? { fromPad: text(f['fromPad'], 'link fromPad', 1, 120) } : {}),
    ...('toPad' in f ? { toPad: text(f['toPad'], 'link toPad', 1, 120) } : {}),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'tone', BOARD_TONES) } : {}),
  };
}

/** A board's props, checked: limits, unique ids, links between existing items, groups one level deep. */
export function boardProps(p: unknown): BoardSurface['props'] {
  // version 1 takes only version 1's item kinds
  return checkBoard(p, false) as BoardSurface['props'];
}

/** F-043-T03: a version-2 board's props, checked as version 1's and each wire's pads on its two items. */
export function boardPropsV2(
  p: unknown,
  options?: SurfaceValidationOptions,
): BoardSurfaceV2['props'] {
  return checkBoard(p, true, options?.imageUrlPattern);
}

function checkBoard(p: unknown, v2: boolean, imageUrlPattern?: RegExp): BoardSurfaceV2['props'] {
  const props = fields(p, 'board', ['title', 'readOnly', 'items', 'links']);
  const items = list(props['items'], 'items', 0, BOARD_LIMITS.items).map((i) =>
    boardItem(i, v2, imageUrlPattern),
  );
  const links = list(props['links'], 'links', 0, BOARD_LIMITS.links).map((l) => boardLink(l, v2));
  unique([...items.map((i) => i.id), ...links.map((l) => l.id)], 'item or link id');
  const byId = new Map(items.map((i) => [i.id, i]));
  for (const i of items)
    if (i.group !== undefined && (i.kind === 'group' || byId.get(i.group)?.kind !== 'group'))
      throw new PropsError(
        'Invalid surface props: an item sits only in a group item, and a group in none.',
      );
  for (const l of links) {
    if (!byId.has(l.from) || !byId.has(l.to) || l.from === l.to)
      throw new PropsError('Invalid surface props: a link joins two different items of the board.');
    for (const [pad, item] of [
      [l.fromPad, l.from],
      [l.toPad, l.to],
    ] as const)
      if (pad !== undefined && !byId.get(item)!.pads?.some((x) => x.id === pad))
        throw new PropsError(
          `Invalid surface props: a wire's pad '${pad}' is not on item '${item}'.`,
        );
  }
  return {
    title: text(props['title'], 'title', 1, 120),
    readOnly: flag(props['readOnly'], 'readOnly'),
    items,
    links,
  };
}

/** A validated change to a board (F-021-T07): what a model or the owner may do, attributed by `by`. */
export type BoardOp =
  | { op: 'add'; by: string; item: BoardItem }
  | { op: 'connect'; by: string; link: BoardLink }
  | { op: 'move'; by: string; id: string; x: number; y: number }
  | { op: 'group'; by: string; ids: string[]; group: string | null }
  | { op: 'label'; by: string; id: string; label: string };
export const BOARD_OP_KINDS = ['add', 'connect', 'move', 'group', 'label'] as const;
/** At most this many operations in one call. */
export const BOARD_OPS_MAX = 100;

/** F-043-T03: version 2's changes: version 1's (items and links may carry pads and tones), plus adding and removing a
 * pad, removing a link, and setting or clearing (`null`) the tone of an item, its pad (`pad`) or a link. */
export type BoardOpV2 =
  | { op: 'add'; by: string; item: BoardItemV2 }
  | { op: 'connect'; by: string; link: BoardLinkV2 }
  | Exclude<BoardOp, { op: 'add' } | { op: 'connect' }>
  | { op: 'pad'; by: string; id: string; pad: BoardPad }
  | { op: 'unpad'; by: string; id: string; pad: string }
  | { op: 'disconnect'; by: string; id: string }
  | { op: 'tone'; by: string; id: string; pad?: string; tone: BoardTone | null }
  | { op: 'remove'; by: string; id: string };
/** F-080-T01: `remove` takes an item off the board with its links; the items in a removed group stay, ungrouped. */
export const BOARD_OP_KINDS_V2 = [
  ...BOARD_OP_KINDS,
  'pad',
  'unpad',
  'disconnect',
  'tone',
  'remove',
] as const;

function boardOp(raw: unknown, v2: boolean, imageUrlPattern?: RegExp): BoardOpV2 {
  const op = oneOf(
    fields(
      raw,
      'operation',
      ['op', 'by'],
      ['item', 'link', 'id', 'x', 'y', 'ids', 'group', 'label', ...(v2 ? ['pad', 'tone'] : [])],
    )['op'],
    'op',
    v2 ? BOARD_OP_KINDS_V2 : BOARD_OP_KINDS,
  );
  const need = {
    add: ['item'],
    connect: ['link'],
    move: ['id', 'x', 'y'],
    group: ['ids', 'group'],
    label: ['id', 'label'],
    pad: ['id', 'pad'],
    unpad: ['id', 'pad'],
    disconnect: ['id'],
    tone: ['id', 'tone'],
    remove: ['id'],
  }[op];
  const f = fields(raw, `${op} operation`, ['op', 'by', ...need], op === 'tone' ? ['pad'] : []);
  const by = text(f['by'], 'by', 1, 60);
  const id = () => text(f['id'], 'id', 1, 120);
  const { place } = BOARD_LIMITS;
  switch (op) {
    case 'add':
      return { op, by, item: { ...boardItem(f['item'], v2, imageUrlPattern), by } };
    case 'connect':
      return { op, by, link: { ...boardLink(f['link'], v2), by } };
    case 'move':
      return {
        op,
        by,
        id: id(),
        x: boardNumber(f['x'], 'x', -place, place),
        y: boardNumber(f['y'], 'y', -place, place),
      };
    case 'group':
      return {
        op,
        by,
        ids: list(f['ids'], 'ids', 1, BOARD_LIMITS.items).map((v) => text(v, 'id', 1, 120)),
        group: f['group'] === null ? null : text(f['group'], 'group', 1, 120),
      };
    case 'label':
      return { op, by, id: id(), label: text(f['label'], 'label', 0, 200) };
    case 'pad':
      return { op, by, id: id(), pad: boardPad(f['pad']) };
    case 'unpad':
      return { op, by, id: id(), pad: text(f['pad'], 'pad', 1, 120) };
    case 'disconnect':
    case 'remove':
      return { op, by, id: id() };
    case 'tone':
      return {
        op,
        by,
        id: id(),
        ...('pad' in f ? { pad: text(f['pad'], 'pad', 1, 120) } : {}),
        tone: f['tone'] === null ? null : oneOf(f['tone'], 'tone', BOARD_TONES),
      };
  }
}

/**
 * Applies operations to a board in order, all or nothing: each is checked (shape, author, ids it names), and the
 * board after them must still hold every board rule. `props` is never changed; the result is a new board.
 */
export function applyBoardOps(
  props: BoardSurface['props'],
  ops: readonly unknown[],
): { ok: true; props: BoardSurface['props'] } | { ok: false; reason: string } {
  // version 1's operations add only version 1's item kinds
  return applyOps(props, ops, false) as
    { ok: true; props: BoardSurface['props'] } | { ok: false; reason: string };
}

/** F-043-T03: `applyBoardOps` for a version-2 board, with version 2's operations too; F-080-T01: an added image's
 * source is checked by the consumer's `imageUrlPattern` (relative paths by default). */
export function applyBoardOpsV2(
  props: BoardSurfaceV2['props'],
  ops: readonly unknown[],
  options?: SurfaceValidationOptions,
): { ok: true; props: BoardSurfaceV2['props'] } | { ok: false; reason: string } {
  return applyOps(props, ops, true, options?.imageUrlPattern);
}

function applyOps(
  props: BoardSurfaceV2['props'],
  ops: readonly unknown[],
  v2: boolean,
  imageUrlPattern?: RegExp,
): { ok: true; props: BoardSurfaceV2['props'] } | { ok: false; reason: string } {
  try {
    const checked = list(ops, 'operations', 1, BOARD_OPS_MAX).map((o) =>
      boardOp(o, v2, imageUrlPattern),
    );
    let items = props.items.map((i) => ({
      ...i,
      ...(i.pads ? { pads: i.pads.map((p) => ({ ...p })) } : {}),
    }));
    let links = props.links.map((l) => ({ ...l }));
    const find = <T extends { id: string }>(xs: T[], id: string): T => {
      const x = xs.find((v) => v.id === id);
      if (!x) throw new PropsError(`Invalid operation: no item or link '${id}'.`);
      return x;
    };
    for (const o of checked) {
      if (o.op === 'add') items.push(o.item);
      else if (o.op === 'connect') links.push(o.link);
      else if (o.op === 'move') Object.assign(find(items, o.id), { x: o.x, y: o.y });
      else if (o.op === 'group')
        for (const id of o.ids) {
          const item = find(items, id);
          if (o.group === null) delete item.group;
          else item.group = o.group;
        }
      else if (o.op === 'label') {
        const target = items.find((i) => i.id === o.id) ?? find(links, o.id);
        if (o.label.length > ('from' in target ? 80 : 200))
          throw new PropsError('Invalid operation: a link label holds at most 80 characters.');
        target.label = o.label;
      } else if (o.op === 'pad') {
        const item = find(items, o.id);
        item.pads = [...(item.pads ?? []), o.pad];
      } else if (o.op === 'unpad') {
        const item = find(items, o.id);
        find(item.pads ?? [], o.pad);
        item.pads = item.pads!.filter((p) => p.id !== o.pad);
        links = links.filter(
          (l) => !(l.from === o.id && l.fromPad === o.pad) && !(l.to === o.id && l.toPad === o.pad),
        );
      } else if (o.op === 'disconnect') {
        find(links, o.id);
        links = links.filter((l) => l.id !== o.id);
      } else if (o.op === 'remove') {
        find(items, o.id);
        items = items.filter((i) => i.id !== o.id);
        for (const i of items) if (i.group === o.id) delete i.group;
        links = links.filter((l) => l.from !== o.id && l.to !== o.id);
      } else {
        const item = items.find((i) => i.id === o.id);
        const target =
          o.pad !== undefined ? find(item?.pads ?? [], o.pad) : (item ?? find(links, o.id));
        if (o.tone === null) delete target.tone;
        else target.tone = o.tone;
      }
    }
    return { ok: true, props: checkBoard({ ...props, items, links }, v2, imageUrlPattern) };
  } catch (e) {
    if (e instanceof PropsError) return { ok: false, reason: e.message };
    throw e;
  }
}

export type SurfaceValidationResult =
  { ok: true; surface: Surface } | { ok: false; reason: string };

/** Consumer options. imageUrlPattern narrows (or widens) the image-choice imageUrl check; the default is relative paths only. */
export interface SurfaceValidationOptions {
  imageUrlPattern?: RegExp;
}

export function validateSurfaceResult(
  value: unknown,
  options?: SurfaceValidationOptions,
): SurfaceValidationResult {
  if (!record(value)) {
    return { ok: false, reason: 'Surface payload must be a non-null plain object.' };
  }

  // Reject forbidden root keys and executable action/code payloads
  const topKeys = Object.keys(value);
  for (const k of topKeys) {
    if (
      FORBIDDEN_SURFACE_KEYS.includes(k as (typeof FORBIDDEN_SURFACE_KEYS)[number]) ||
      k.startsWith('on') ||
      k.startsWith('data-')
    ) {
      return { ok: false, reason: `Forbidden key or action payload: '${k}' is not permitted.` };
    }
  }

  if (topKeys.length !== 3 || topKeys.some((k) => !['version', 'component', 'props'].includes(k))) {
    return { ok: false, reason: 'Surface must contain exactly [version, component, props] keys.' };
  }

  // F-043-T03: version 2 exists for the board only.
  if (value['version'] === 2 && value['component'] === 'nerv-board-card') {
    if (!record(value['props']))
      return { ok: false, reason: 'Surface props must be a plain object.' };
    try {
      return {
        ok: true,
        surface: {
          version: 2,
          component: 'nerv-board-card',
          props: boardPropsV2(value['props'], options),
        },
      };
    } catch (e) {
      if (e instanceof PropsError) return { ok: false, reason: e.message };
      throw e;
    }
  }

  if (value['version'] !== 1) {
    return {
      ok: false,
      reason: `Unsupported surface version: ${String(value['version'])}. Only version 1 is supported.`,
    };
  }

  const comp = value['component'];
  if (typeof comp !== 'string' || !REGISTERED_COMPONENTS.includes(comp as RegisteredComponent)) {
    return {
      ok: false,
      reason: `Unregistered component: '${String(comp)}' is not in the allowed catalog.`,
    };
  }

  const p = value['props'];
  if (!record(p)) {
    return { ok: false, reason: 'Surface props must be a plain object.' };
  }

  // Reject forbidden keys inside props
  const propKeys = Object.keys(p);
  for (const k of propKeys) {
    if (
      FORBIDDEN_SURFACE_KEYS.includes(k as (typeof FORBIDDEN_SURFACE_KEYS)[number]) ||
      k.startsWith('on') ||
      k.startsWith('data-')
    ) {
      return { ok: false, reason: `Forbidden prop key: '${k}' is not permitted.` };
    }
  }

  if (comp === 'nerv-status-card') {
    if (propKeys.length !== 3 || propKeys.some((k) => !['title', 'detail', 'status'].includes(k))) {
      return {
        ok: false,
        reason: 'Invalid surface props: status card requires exactly [title, detail, status].',
      };
    }
    if (typeof p['title'] !== 'string' || p['title'].length > 120) {
      return {
        ok: false,
        reason: 'Invalid surface props: title must be a string up to 120 characters.',
      };
    }
    if (typeof p['detail'] !== 'string' || p['detail'].length > 500) {
      return {
        ok: false,
        reason: 'Invalid surface props: detail must be a string up to 500 characters.',
      };
    }
    if (!['ok', 'waiting', 'error'].includes(p['status'] as string)) {
      return {
        ok: false,
        reason: "Invalid surface props: status must be one of ['ok', 'waiting', 'error'].",
      };
    }
    return {
      ok: true,
      surface: {
        version: 1,
        component: 'nerv-status-card',
        props: {
          title: p['title'],
          detail: p['detail'],
          status: p['status'] as StatusSurface['props']['status'],
        },
      },
    };
  }

  if (comp === 'nerv-notice-card') {
    if (propKeys.length !== 3 || propKeys.some((k) => !['topic', 'message', 'tone'].includes(k))) {
      return {
        ok: false,
        reason: 'Invalid surface props: notice card requires exactly [topic, message, tone].',
      };
    }
    if (typeof p['topic'] !== 'string' || p['topic'].length > 120) {
      return {
        ok: false,
        reason: 'Invalid surface props: topic must be a string up to 120 characters.',
      };
    }
    if (typeof p['message'] !== 'string' || p['message'].length > 500) {
      return {
        ok: false,
        reason: 'Invalid surface props: message must be a string up to 500 characters.',
      };
    }
    if (!['info', 'warn', 'success'].includes(p['tone'] as string)) {
      return {
        ok: false,
        reason: "Invalid surface props: tone must be one of ['info', 'warn', 'success'].",
      };
    }
    return {
      ok: true,
      surface: {
        version: 1,
        component: 'nerv-notice-card',
        props: {
          topic: p['topic'],
          message: p['message'],
          tone: p['tone'] as NoticeSurface['props']['tone'],
        },
      },
    };
  }

  if (comp === 'nerv-checklist-card') {
    if (propKeys.length !== 3 || propKeys.some((k) => !['listId', 'name', 'items'].includes(k))) {
      return {
        ok: false,
        reason: 'Invalid surface props: checklist card requires exactly [listId, name, items].',
      };
    }
    if (typeof p['listId'] !== 'string' || p['listId'].length === 0 || p['listId'].length > 120) {
      return {
        ok: false,
        reason: 'Invalid surface props: listId must be a non-empty string up to 120 characters.',
      };
    }
    if (typeof p['name'] !== 'string' || p['name'].length === 0 || p['name'].length > 120) {
      return {
        ok: false,
        reason: 'Invalid surface props: name must be a non-empty string up to 120 characters.',
      };
    }
    if (!Array.isArray(p['items']) || p['items'].length > 200) {
      return {
        ok: false,
        reason: 'Invalid surface props: items must be an array of at most 200 items.',
      };
    }
    const items: ChecklistSurfaceItem[] = [];
    for (const rawItem of p['items']) {
      if (!record(rawItem)) {
        return {
          ok: false,
          reason: 'Invalid surface props: each checklist item must be a plain object.',
        };
      }
      const itemKeys = Object.keys(rawItem);
      for (const k of itemKeys) {
        if (
          FORBIDDEN_SURFACE_KEYS.includes(k as (typeof FORBIDDEN_SURFACE_KEYS)[number]) ||
          k.startsWith('on') ||
          k.startsWith('data-')
        ) {
          return { ok: false, reason: `Forbidden item key: '${k}' is not permitted.` };
        }
      }
      if (itemKeys.length !== 3 || itemKeys.some((k) => !['id', 'text', 'done'].includes(k))) {
        return {
          ok: false,
          reason: 'Invalid surface props: each checklist item requires exactly [id, text, done].',
        };
      }
      if (
        typeof rawItem['id'] !== 'string' ||
        rawItem['id'].length === 0 ||
        rawItem['id'].length > 120
      ) {
        return {
          ok: false,
          reason: 'Invalid surface props: item id must be a non-empty string up to 120 characters.',
        };
      }
      if (
        typeof rawItem['text'] !== 'string' ||
        rawItem['text'].length === 0 ||
        rawItem['text'].length > 500
      ) {
        return {
          ok: false,
          reason:
            'Invalid surface props: item text must be a non-empty string up to 500 characters.',
        };
      }
      if (typeof rawItem['done'] !== 'boolean') {
        return { ok: false, reason: 'Invalid surface props: item done must be a boolean.' };
      }
      items.push({ id: rawItem['id'], text: rawItem['text'], done: rawItem['done'] });
    }
    return {
      ok: true,
      surface: {
        version: 1,
        component: 'nerv-checklist-card',
        props: {
          listId: p['listId'],
          name: p['name'],
          items,
        },
      },
    };
  }

  if (comp === 'nerv-recipe-card') {
    const allowedKeys = ['title', 'category', 'body', 'working', 'photos'];
    if (
      propKeys.length < 3 ||
      propKeys.length > 5 ||
      propKeys.some((k) => !allowedKeys.includes(k)) ||
      !('title' in p) ||
      !('category' in p) ||
      !('body' in p)
    ) {
      return {
        ok: false,
        reason:
          'Invalid surface props: recipe card requires [title, category, body] and optional [working, photos].',
      };
    }
    if (typeof p['title'] !== 'string' || p['title'].length === 0 || p['title'].length > 160) {
      return {
        ok: false,
        reason: 'Invalid surface props: title must be a non-empty string up to 160 characters.',
      };
    }
    if (
      typeof p['category'] !== 'string' ||
      p['category'].length === 0 ||
      p['category'].length > 60
    ) {
      return {
        ok: false,
        reason: 'Invalid surface props: category must be a non-empty string up to 60 characters.',
      };
    }
    if (typeof p['body'] !== 'string' || p['body'].length === 0 || p['body'].length > 16_000) {
      return {
        ok: false,
        reason: 'Invalid surface props: body must be a non-empty string up to 16000 characters.',
      };
    }
    if ('working' in p && (typeof p['working'] !== 'string' || p['working'].length > 4000)) {
      return {
        ok: false,
        reason: 'Invalid surface props: working must be a string up to 4000 characters.',
      };
    }
    let photos: RecipePhoto[] | undefined;
    if ('photos' in p && p['photos'] !== undefined) {
      if (!Array.isArray(p['photos']) || p['photos'].length > 20) {
        return {
          ok: false,
          reason: 'Invalid surface props: photos must be an array of at most 20 items.',
        };
      }
      photos = [];
      for (const raw of p['photos']) {
        if (!record(raw) || typeof raw['id'] !== 'string' || typeof raw['url'] !== 'string') {
          return { ok: false, reason: 'Invalid surface props: photo requires string id and url.' };
        }
        if (!/^\/api\/photos\/[A-Za-z0-9-]+$/.test(raw['url'])) {
          return {
            ok: false,
            reason: 'Invalid surface props: photo url must be /api/photos/<id>.',
          };
        }
        if (
          'caption' in raw &&
          raw['caption'] !== undefined &&
          (typeof raw['caption'] !== 'string' || raw['caption'].length > 200)
        ) {
          return {
            ok: false,
            reason: 'Invalid surface props: photo caption must be a string up to 200 characters.',
          };
        }
        if (
          'stepIndex' in raw &&
          raw['stepIndex'] !== undefined &&
          raw['stepIndex'] !== null &&
          (!Number.isInteger(raw['stepIndex']) || (raw['stepIndex'] as number) < 0)
        ) {
          return {
            ok: false,
            reason:
              'Invalid surface props: photo stepIndex must be a non-negative integer or null.',
          };
        }
        photos.push({
          id: raw['id'],
          url: raw['url'],
          ...(typeof raw['caption'] === 'string' && raw['caption'].length > 0
            ? { caption: raw['caption'] }
            : {}),
          ...(raw['stepIndex'] !== undefined
            ? { stepIndex: raw['stepIndex'] as number | null }
            : {}),
        });
      }
    }
    return {
      ok: true,
      surface: {
        version: 1,
        component: 'nerv-recipe-card',
        props: {
          title: p['title'],
          category: p['category'],
          body: p['body'],
          ...(typeof p['working'] === 'string' && p['working'].length > 0
            ? { working: p['working'] }
            : {}),
          ...(photos && photos.length > 0 ? { photos } : {}),
        },
      },
    };
  }

  if (comp === 'nerv-image-choice-card') {
    const allowedKeys = ['title', 'prompt', 'candidates', 'allowNone'];
    if (
      propKeys.length < 3 ||
      propKeys.length > 4 ||
      propKeys.some((k) => !allowedKeys.includes(k)) ||
      !('title' in p) ||
      !('prompt' in p) ||
      !('candidates' in p)
    ) {
      return {
        ok: false,
        reason:
          'Invalid surface props: image-choice card requires [title, prompt, candidates] and optional [allowNone].',
      };
    }
    if (typeof p['title'] !== 'string' || p['title'].length === 0 || p['title'].length > 160) {
      return {
        ok: false,
        reason: 'Invalid surface props: title must be a non-empty string up to 160 characters.',
      };
    }
    if (typeof p['prompt'] !== 'string' || p['prompt'].length === 0 || p['prompt'].length > 500) {
      return {
        ok: false,
        reason: 'Invalid surface props: prompt must be a non-empty string up to 500 characters.',
      };
    }
    if ('allowNone' in p && p['allowNone'] !== undefined && typeof p['allowNone'] !== 'boolean') {
      return { ok: false, reason: 'Invalid surface props: allowNone must be a boolean.' };
    }
    if (
      !Array.isArray(p['candidates']) ||
      p['candidates'].length < 1 ||
      p['candidates'].length > 12
    ) {
      return {
        ok: false,
        reason: 'Invalid surface props: candidates must be an array of 1 to 12 items.',
      };
    }
    const imageUrlPattern = options?.imageUrlPattern ?? DEFAULT_IMAGE_URL_PATTERN;
    const candidates: ImageChoiceCandidate[] = [];
    const seen = new Set<string>();
    for (const raw of p['candidates']) {
      if (!record(raw)) {
        return {
          ok: false,
          reason: 'Invalid surface props: each candidate must be a plain object.',
        };
      }
      const candidateKeys = Object.keys(raw);
      for (const k of candidateKeys) {
        if (
          FORBIDDEN_SURFACE_KEYS.includes(k as (typeof FORBIDDEN_SURFACE_KEYS)[number]) ||
          k.startsWith('on') ||
          k.startsWith('data-')
        ) {
          return { ok: false, reason: `Forbidden candidate key: '${k}' is not permitted.` };
        }
      }
      const allowedCandidateKeys = [
        'id',
        'imageUrl',
        'alt',
        'source',
        'licence',
        'author',
        'sourceUrl',
      ];
      if (
        candidateKeys.some((k) => !allowedCandidateKeys.includes(k)) ||
        !('id' in raw) ||
        !('imageUrl' in raw) ||
        !('alt' in raw)
      ) {
        return {
          ok: false,
          reason:
            'Invalid surface props: candidate requires [id, imageUrl, alt] and optional [source, licence, author, sourceUrl].',
        };
      }
      if (typeof raw['id'] !== 'string' || raw['id'].length === 0 || raw['id'].length > 120) {
        return {
          ok: false,
          reason:
            'Invalid surface props: candidate id must be a non-empty string up to 120 characters.',
        };
      }
      if (seen.has(raw['id'])) {
        return {
          ok: false,
          reason: `Invalid surface props: duplicate candidate id '${raw['id']}'.`,
        };
      }
      seen.add(raw['id']);
      if (
        typeof raw['imageUrl'] !== 'string' ||
        raw['imageUrl'].length === 0 ||
        raw['imageUrl'].length > 2000
      ) {
        return {
          ok: false,
          reason:
            'Invalid surface props: imageUrl must be a non-empty string up to 2000 characters.',
        };
      }
      if (!imageUrlPattern.test(raw['imageUrl'])) {
        return {
          ok: false,
          reason: 'Invalid surface props: imageUrl does not match the allowed pattern.',
        };
      }
      if (typeof raw['alt'] !== 'string' || raw['alt'].length === 0 || raw['alt'].length > 500) {
        return {
          ok: false,
          reason: 'Invalid surface props: alt must be a non-empty string up to 500 characters.',
        };
      }
      for (const key of ['source', 'licence', 'author'] as const) {
        if (
          key in raw &&
          raw[key] !== undefined &&
          (typeof raw[key] !== 'string' || (raw[key] as string).length > 200)
        ) {
          return {
            ok: false,
            reason: `Invalid surface props: ${key} must be a string up to 200 characters.`,
          };
        }
      }
      if (
        'sourceUrl' in raw &&
        raw['sourceUrl'] !== undefined &&
        (typeof raw['sourceUrl'] !== 'string' || raw['sourceUrl'].length > 500)
      ) {
        return {
          ok: false,
          reason: 'Invalid surface props: sourceUrl must be a string up to 500 characters.',
        };
      }
      candidates.push({
        id: raw['id'],
        imageUrl: raw['imageUrl'],
        alt: raw['alt'],
        ...(typeof raw['source'] === 'string' && raw['source'].length > 0
          ? { source: raw['source'] }
          : {}),
        ...(typeof raw['licence'] === 'string' && raw['licence'].length > 0
          ? { licence: raw['licence'] }
          : {}),
        ...(typeof raw['author'] === 'string' && raw['author'].length > 0
          ? { author: raw['author'] }
          : {}),
        ...(typeof raw['sourceUrl'] === 'string' && raw['sourceUrl'].length > 0
          ? { sourceUrl: raw['sourceUrl'] }
          : {}),
      });
    }
    return {
      ok: true,
      surface: {
        version: 1,
        component: 'nerv-image-choice-card',
        props: {
          title: p['title'],
          prompt: p['prompt'],
          candidates,
          ...(p['allowNone'] === true ? { allowNone: true } : {}),
        },
      },
    };
  }

  try {
    if (comp === 'nerv-runway-card')
      return { ok: true, surface: { version: 1, component: comp, props: runwayProps(p) } };
    if (comp === 'nerv-choice-card')
      return { ok: true, surface: { version: 1, component: comp, props: choiceProps(p) } };
    if (comp === 'nerv-order-card')
      return { ok: true, surface: { version: 1, component: comp, props: orderProps(p) } };
    if (comp === 'nerv-proposal-card')
      return { ok: true, surface: { version: 1, component: comp, props: proposalProps(p) } };
    if (comp === 'nerv-owner-check-card')
      return { ok: true, surface: { version: 1, component: comp, props: ownerCheckProps(p) } };
    if (comp === 'nerv-form-card')
      return { ok: true, surface: { version: 1, component: comp, props: formProps(p) } };
    if (comp === 'nerv-board-card')
      return { ok: true, surface: { version: 1, component: comp, props: boardProps(p) } };
  } catch (e) {
    if (e instanceof PropsError) return { ok: false, reason: e.message };
    throw e;
  }

  return { ok: false, reason: `Unknown component: ${String(comp)}.` };
}

export function validateSurface(value: unknown, options?: SurfaceValidationOptions): Surface {
  const result = validateSurfaceResult(value, options);
  if (!result.ok) {
    throw new Error(result.reason);
  }
  return result.surface;
}
