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
  'nerv-list-card',
] as const;
export type RegisteredComponent = (typeof REGISTERED_COMPONENTS)[number];

export interface StatusSurface {
  version: 1;
  component: 'nerv-status-card';
  props: { title: string; detail: string; status: 'ok' | 'waiting' | 'error' };
}

/** F-066-T01: a list row's status, the same words as `nerv-status-card`'s. */
export const LIST_ROW_STATUSES = ['ok', 'waiting', 'error'] as const;
export type ListRowStatus = (typeof LIST_ROW_STATUSES)[number];

/** F-066-T01 (for 🚁 FPVBuddy:F-009-T03's battery packs): a title and rows that each carry their own status. */
export interface ListSurface {
  version: 1;
  component: 'nerv-list-card';
  props: {
    title: string;
    rows: { id: string; label: string; detail?: string; status: ListRowStatus }[];
  };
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
/**
 * F-054: a version 2 board adds a free text label, a project card, an ellipse and a line (F-054-T05), an image
 * (F-080-T01) and a freehand stroke (F-082-T01).
 */
export const BOARD_ITEM_KINDS_V2 = [
  ...BOARD_ITEM_KINDS,
  'text',
  'project',
  'ellipse',
  'line',
  'image',
  'stroke',
] as const;
export type BoardItemKind = (typeof BOARD_ITEM_KINDS_V2)[number];
/** A board's surface version: 1 (F-021-T07, frozen) or 2 (F-054: resize, text, project cards). */
export type BoardVersion = 1 | 2;
/**
 * The rules a board's props follow: the sketch board's version 1 or 2 (`bx-board-card`), or the wiring board's
 * (`bx-wiring-board`, F-043-T03): parts (boxes) with pads on their sides, notes, and wires from pad to pad.
 */
export type BoardRules = BoardVersion | 'wiring';
/** F-043-T03: the item kinds of a wiring board: a part (`box`, which carries pads) and a note. */
export const WIRING_ITEM_KINDS = ['box', 'note'] as const;

/**
 * F-090-T02: what a wiring board's wire carries, as the host knows it: battery or supply plus, ground, signal and data,
 * a motor phase, or not sure. The board draws each with its own colour and line.
 */
export const WIRE_KINDS = ['plus', 'ground', 'signal', 'motor', 'unsure'] as const;
export type WireKind = (typeof WIRE_KINDS)[number];

/**
 * F-043-T04: the state a wiring board's part, pad or wire is in, as the host knows it: good, to check, damaged (`danger`)
 * or worth knowing. The board draws each with a theme token and a sign of its own, never a free colour.
 */
export const WIRING_TONES = ['ok', 'warn', 'danger', 'info'] as const;
export type WiringTone = (typeof WIRING_TONES)[number];

/** F-043-T03: a labelled connection point on one side of a wiring board's part; a side's pads share it evenly. */
export interface BoardPad {
  id: string;
  label: string;
  side: BoardSide;
  /** The pad's state (F-043-T04). */
  tone?: WiringTone;
}

/** F-082-T01: a point of a stroke, from its item's top left corner; `pressure` (0 to 1) is a pen's. */
export interface BoardPoint {
  x: number;
  y: number;
  pressure?: number;
}

/**
 * A box, a sticky note or a group frame on a board (F-021-T07); `by` names who made it. Version 2 (F-054) adds a free
 * text label (`text`) and a project card (`project`: `label` is its title, with an `icon` and a `description`), and
 * (F-054-T05) an `ellipse` in its box and a `line` from (`x`, `y`) to (`x + w`, `y + h`): a line's `w` and `h` may be
 * negative or zero, its length is at least `BOARD_LIMITS.minSize`, and it has an arrow's `style`, without a head.
 * F-082-T01 adds a freehand `stroke`: its `points` lie inside its box, whose `w` and `h` may be 0.
 */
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
  /** A project card's icon: an emoji or a Bricks icon name (version 2). */
  icon?: string;
  /** A project card's description (version 2). */
  description?: string;
  /** A project card's own colour, by name (version 2, F-054-T08); the diagram look draws its border in it. */
  color?: BoardLinkColor;
  /** A line's style, solid when missing (version 2, F-054-T05). */
  style?: BoardLinkStyle;
  /** An image item's address: a path the image-URL pattern accepts (version 2, F-080-T01). */
  imageUrl?: string;
  /** An image item's alt text, drawn as its accessible name; its `label` is empty (version 2, F-080-T01, T02). */
  alt?: string;
  /** A stroke's points in the order they were drawn (version 2, F-082-T01). */
  points?: BoardPoint[];
  /** A wiring board part's pads (F-043-T03); their ids are unique on the part. */
  pads?: BoardPad[];
  /** The state of a wiring board's part (F-043-T04). */
  tone?: WiringTone;
  by?: string;
}

export const BOARD_LINK_STYLES = ['solid', 'dashed', 'dotted'] as const;
export type BoardLinkStyle = (typeof BOARD_LINK_STYLES)[number];
/**
 * F-054-T06: the colours an arrow may take, by name; the board draws each with a theme token, never a free colour.
 * `strong` is the theme's text colour: white on dark, near black on light.
 */
export const BOARD_LINK_COLORS = [
  'green',
  'orange',
  'blue',
  'violet',
  'neutral',
  'red',
  'teal',
  'pink',
  'yellow',
  'lime',
  'strong',
] as const;
export type BoardLinkColor = (typeof BOARD_LINK_COLORS)[number];
/** F-054-T07: how a board draws: `diagram` runs its arrows at right angles, each on its own line. */
export const BOARD_LOOKS = ['diagram'] as const;
export type BoardLook = (typeof BOARD_LOOKS)[number];
/** What one arrow colour means on a board. */
export interface BoardLegendEntry {
  color: BoardLinkColor;
  label: string;
}
export const BOARD_SIDES = ['n', 's', 'e', 'w'] as const;
/** A card's north, south, east or west side. */
export type BoardSide = (typeof BOARD_SIDES)[number];

/**
 * An arrow from one item to another. Version 2 (F-054-T03) adds a line `style` (solid when missing) and ends fixed
 * to a side of each item (`fromSide`, `toSide`); an end with no side aims at the item's centre. F-054-T06 adds a named
 * `color`.
 */
export interface BoardLink {
  id: string;
  from: string;
  to: string;
  label?: string;
  style?: BoardLinkStyle;
  color?: BoardLinkColor;
  fromSide?: BoardSide;
  toSide?: BoardSide;
  /** A wiring board's wire runs from this pad of `from` (F-043-T03); every wire has both pads. */
  fromPad?: string;
  /** … to this pad of `to`. */
  toPad?: string;
  /** What a wiring board's wire carries (F-090-T02). */
  kind?: WireKind;
  /** What is wrong with a wiring board's wire, in the host's words (F-090-T02). */
  warning?: string;
  /** The state of a wiring board's wire (F-043-T04), beside what it carries. */
  tone?: WiringTone;
  by?: string;
}

export interface BoardSurface {
  version: BoardVersion;
  component: 'nerv-board-card';
  props: {
    title: string;
    /** A generated view (a code graph): pan and zoom only. */
    readOnly: boolean;
    items: BoardItem[];
    links: BoardLink[];
    /** What each arrow colour means (F-054-T06, version 2): one text per colour. */
    legend?: BoardLegendEntry[];
    /** How the board draws (F-054-T07, version 2); straight arrows when absent. */
    look?: BoardLook;
  };
}

/** Board limits: items, links, coordinates and sizes. */
export const BOARD_LIMITS = {
  items: 200,
  links: 400,
  place: 20000,
  minSize: 20,
  maxSize: 4000,
  /** A project card's icon and description (version 2). */
  icon: 16,
  description: 500,
  /** An image item's address and alt text (version 2, F-080-T01). */
  imageUrl: 500,
  alt: 200,
  /** A stroke's points (version 2, F-082-T01). */
  strokePoints: 1000,
  /** A wiring board part's pads and a pad's label (F-043-T03). */
  pads: 32,
  padLabel: 40,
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
  | ListSurface;

/**
 * The default imageUrl pattern: relative paths only (root-relative `/…` or a relative segment), never a
 * scheme (`https:`, `javascript:`, `data:`), never protocol-relative (`//host`), no backslash and no control
 * character, which a browser reads as a slash or drops (B-101). A consumer passes its own
 * pattern through SurfaceValidationOptions (NERV: same-origin `/api/…`), so the card loads no third-party image.
 */
export const DEFAULT_IMAGE_URL_PATTERN =
  /^(?!\/\/)(?![A-Za-z][A-Za-z0-9+.-]*:)(?!.*\s)[!-[\]-~\u00a1-\uffff]+$/;

/** Printable characters only, without the backslash (`!` to `~`, then past the control characters) and no space. */
const IMAGE_URL_CHARACTERS = /^(?!.*\s)[!-[\]-~\u00a1-\uffff]+$/;
const RECIPE_PHOTO_PATTERN = /^\/api\/photos\/[A-Za-z0-9-]+$/;

/**
 * B-101: the one check of every image address in a surface. Whatever the pattern: no space, backslash or control
 * character, and an address without a scheme stays on the page's own origin. The page's address is not needed for
 * that: a path keeps the origin of any page it is resolved against, and `//host` or `/\host` keeps none.
 */
function imageUrlAllowed(url: string, pattern: RegExp): boolean {
  // B-140: a pattern with the g or y flag keeps its place between calls; start each check at the beginning.
  pattern.lastIndex = 0;
  if (!IMAGE_URL_CHARACTERS.test(url) || !pattern.test(url)) return false;
  pattern.lastIndex = 0;
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(url)) return true;
  const page = 'https://page.invalid';
  return URL.canParse(url, page) && new URL(url, page).origin === page;
}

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

const boardSchemaProps = boardSurfaceSchema.properties.props;
const boardSchemaItem = boardSchemaProps.properties.items.items;
const boardSchemaLink = boardSchemaProps.properties.links.items;

/**
 * F-054: board version 2 adds the text, project, ellipse and line kinds, a project card's icon and description and a
 * line's style, an arrow's colour with the legend of colours (F-054-T06), and a stroke with its points (F-082-T01).
 * Also checked in code: a line is at least 20 long, a stroke's points are inside its box, no link joins either, a
 * colour is in the legend once, and an image item's label is empty (F-080-T02).
 */
export const boardSurfaceSchemaV2 = {
  ...boardSurfaceSchema,
  properties: {
    ...boardSurfaceSchema.properties,
    version: { const: 2 },
    props: {
      ...boardSchemaProps,
      properties: {
        ...boardSchemaProps.properties,
        items: {
          ...boardSchemaProps.properties.items,
          items: {
            ...boardSchemaItem,
            properties: {
              ...boardSchemaItem.properties,
              kind: { enum: [...BOARD_ITEM_KINDS_V2] },
              // A line's w and h run to its end and may be negative; code checks every other kind's from 20.
              w: { type: 'number', minimum: -4000, maximum: 4000 },
              h: { type: 'number', minimum: -4000, maximum: 4000 },
              icon: { type: 'string', minLength: 1, maxLength: 16 },
              description: { type: 'string', maxLength: 500 },
              color: { enum: [...BOARD_LINK_COLORS] },
              style: { enum: [...BOARD_LINK_STYLES] },
              imageUrl: {
                type: 'string',
                minLength: 1,
                maxLength: 500,
                pattern: DEFAULT_IMAGE_URL_PATTERN.source,
              },
              alt: { type: 'string', minLength: 1, maxLength: 200 },
              points: {
                type: 'array',
                minItems: 1,
                maxItems: 1000,
                items: {
                  type: 'object',
                  required: ['x', 'y'],
                  additionalProperties: false,
                  properties: {
                    x: { type: 'number', minimum: 0, maximum: 4000 },
                    y: { type: 'number', minimum: 0, maximum: 4000 },
                    pressure: { type: 'number', minimum: 0, maximum: 1 },
                  },
                },
              },
            },
          },
        },
        links: {
          ...boardSchemaProps.properties.links,
          items: {
            ...boardSchemaLink,
            properties: {
              ...boardSchemaLink.properties,
              style: { enum: [...BOARD_LINK_STYLES] },
              color: { enum: [...BOARD_LINK_COLORS] },
              fromSide: { enum: [...BOARD_SIDES] },
              toSide: { enum: [...BOARD_SIDES] },
            },
          },
        },
        look: { enum: [...BOARD_LOOKS] },
        legend: {
          type: 'array',
          maxItems: BOARD_LINK_COLORS.length,
          items: {
            type: 'object',
            required: ['color', 'label'],
            additionalProperties: false,
            properties: {
              color: { enum: [...BOARD_LINK_COLORS] },
              label: { type: 'string', minLength: 1, maxLength: 80 },
            },
          },
        },
      },
    },
  },
} as const;

/**
 * F-043-T03: the wiring board's props (`bx-wiring-board`): parts and notes, pads on a part's sides, and wires that
 * always join two pads and may carry a kind and a warning (F-090-T02); a part, a pad and a wire may carry a tone
 * (F-043-T04). Also checked in code: pads and a tone only on a part, never on a note, pad ids unique on their part, a wire's pads on its
 * two parts.
 */
export const wiringBoardSchema = {
  ...boardSchemaProps,
  properties: {
    ...boardSchemaProps.properties,
    items: {
      ...boardSchemaProps.properties.items,
      items: {
        ...boardSchemaItem,
        properties: {
          id: boardId,
          kind: { enum: [...WIRING_ITEM_KINDS] },
          x: place,
          y: place,
          w: size,
          h: size,
          label: boardSchemaItem.properties.label,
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
                side: { enum: [...BOARD_SIDES] },
                tone: { enum: [...WIRING_TONES] },
              },
            },
          },
          tone: { enum: [...WIRING_TONES] },
          by: author,
        },
      },
    },
    links: {
      ...boardSchemaProps.properties.links,
      items: {
        ...boardSchemaLink,
        required: ['id', 'from', 'to', 'fromPad', 'toPad'],
        properties: {
          ...boardSchemaLink.properties,
          fromPad: boardId,
          toPad: boardId,
          kind: { enum: [...WIRE_KINDS] },
          warning: { type: 'string', minLength: 1, maxLength: 200 },
          tone: { enum: [...WIRING_TONES] },
        },
      },
    },
  },
} as const;

/** Also checked in code: unique row ids. */
export const listSurfaceSchema = {
  type: 'object',
  required: ['version', 'component', 'props'],
  additionalProperties: false,
  properties: {
    version: { const: 1 },
    component: { const: 'nerv-list-card' },
    props: {
      type: 'object',
      required: ['title', 'rows'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', minLength: 1, maxLength: 120 },
        rows: {
          type: 'array',
          minItems: 1,
          maxItems: 50,
          items: {
            type: 'object',
            required: ['id', 'label', 'status'],
            additionalProperties: false,
            properties: {
              id: { type: 'string', minLength: 1, maxLength: 120 },
              label: { type: 'string', minLength: 1, maxLength: 200 },
              detail: { type: 'string', maxLength: 300 },
              status: { enum: LIST_ROW_STATUSES },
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
  'nerv-list-card': listSurfaceSchema,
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

function whole(v: unknown, what: string, max: number): number {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > max)
    throw new PropsError(`Invalid surface props: ${what} must be an integer from 0 to ${max}.`);
  return v;
}

function runwayProps(p: unknown): RunwaySurface['props'] {
  const props = fields(p, 'runway', ['title', 'projects', 'idle'], ['problems']);
  return {
    title: text(props['title'], 'title', 1, 120),
    projects: list(props['projects'], 'projects', 0, 30).map((raw) => {
      const project = fields(
        raw,
        'project',
        ['name', 'agentHours', 'atLeast', 'blocks', 'unblockOwnerHours'],
        ['unestimated'],
      );
      const unblock = project['unblockOwnerHours'];
      return {
        name: text(project['name'], 'project name', 1, 80),
        agentHours: count(project['agentHours'], 'agentHours', 100000),
        atLeast: flag(project['atLeast'], 'atLeast'),
        ...('unestimated' in project
          ? { unestimated: whole(project['unestimated'], 'unestimated', 10000) }
          : {}),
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
    ...('problems' in props
      ? {
          problems: list(props['problems'], 'problems', 0, 30).map((raw) => {
            const problem = fields(raw, 'problem', ['name', 'text']);
            return {
              name: text(problem['name'], 'problem name', 1, 80),
              text: text(problem['text'], 'problem text', 1, 300),
            };
          }),
        }
      : {}),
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

function listProps(p: unknown): ListSurface['props'] {
  const props = fields(p, 'list', ['title', 'rows']);
  const rows = list(props['rows'], 'rows', 1, 50).map((raw) => {
    const row = fields(raw, 'row', ['id', 'label', 'status'], ['detail']);
    return {
      id: text(row['id'], 'row id', 1, 120),
      label: text(row['label'], 'row label', 1, 200),
      ...('detail' in row ? { detail: text(row['detail'], 'row detail', 0, 300) } : {}),
      status: oneOf(row['status'], 'row status', LIST_ROW_STATUSES),
    };
  });
  unique(
    rows.map((r) => r.id),
    'row id',
  );
  return { title: text(props['title'], 'title', 1, 120), rows };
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
    label: text(f['label'], 'pad label', 0, BOARD_LIMITS.padLabel),
    side: oneOf(f['side'], 'pad side', BOARD_SIDES),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'pad tone', WIRING_TONES) } : {}),
  };
}

/** A stroke's point, inside its item's box of `w` by `h`. */
function boardPoint(raw: unknown, w: number, h: number): BoardPoint {
  const f = fields(raw, 'stroke point', ['x', 'y'], ['pressure']);
  return {
    x: boardNumber(f['x'], 'point x', 0, w),
    y: boardNumber(f['y'], 'point y', 0, h),
    ...('pressure' in f ? { pressure: boardNumber(f['pressure'], 'point pressure', 0, 1) } : {}),
  };
}

function boardItem(
  raw: unknown,
  version: BoardRules,
  imageUrlPattern: RegExp = DEFAULT_IMAGE_URL_PATTERN,
): BoardItem {
  const f = fields(
    raw,
    'board item',
    ['id', 'kind', 'x', 'y', 'w', 'h', 'label'],
    version === 1
      ? ['group', 'by']
      : version === 2
        ? ['group', 'icon', 'description', 'color', 'style', 'imageUrl', 'alt', 'points', 'by']
        : ['pads', 'tone', 'by'],
  );
  const { place, minSize, maxSize } = BOARD_LIMITS;
  const kind = oneOf(
    f['kind'],
    'item kind',
    version === 1 ? BOARD_ITEM_KINDS : version === 2 ? BOARD_ITEM_KINDS_V2 : WIRING_ITEM_KINDS,
  );
  if (kind !== 'box' && 'pads' in f)
    throw new PropsError('Invalid surface props: only a part has pads.');
  if (kind !== 'box' && 'tone' in f)
    throw new PropsError('Invalid surface props: only a part has a tone.');
  const pads =
    'pads' in f ? list(f['pads'], 'pads', 0, BOARD_LIMITS.pads).map(boardPad) : undefined;
  if (pads)
    unique(
      pads.map((p) => p.id),
      'pad id',
    );
  if (kind !== 'project' && ('icon' in f || 'description' in f || 'color' in f))
    throw new PropsError(
      'Invalid surface props: only a project card has an icon, a description or a colour.',
    );
  if (kind !== 'line' && 'style' in f)
    throw new PropsError('Invalid surface props: only a line has a style.');
  if (kind === 'image' ? !('imageUrl' in f && 'alt' in f) : 'imageUrl' in f || 'alt' in f)
    throw new PropsError(
      'Invalid surface props: an image item has an imageUrl and an alt, and no other item does.',
    );
  if (kind === 'image' && f['label'] !== '')
    throw new PropsError('Invalid surface props: an image item has an alt text, not a label.');
  const imageUrl =
    'imageUrl' in f ? text(f['imageUrl'], 'item imageUrl', 1, BOARD_LIMITS.imageUrl) : undefined;
  if (imageUrl !== undefined && !imageUrlAllowed(imageUrl, imageUrlPattern))
    throw new PropsError(
      'Invalid surface props: item imageUrl does not match the allowed pattern.',
    );
  if ((kind === 'stroke') !== 'points' in f)
    throw new PropsError('Invalid surface props: a stroke has points, and no other item does.');
  // F-054-T05: a line's w and h run from its start to its end, either way. F-082-T01: a stroke may be flat, or a dot.
  const least = kind === 'line' ? -maxSize : kind === 'stroke' ? 0 : minSize;
  const w = boardNumber(f['w'], 'w', least, maxSize);
  const h = boardNumber(f['h'], 'h', least, maxSize);
  if (kind === 'line' && Math.hypot(w, h) < minSize)
    throw new PropsError(`Invalid surface props: a line is at least ${minSize} long.`);
  return {
    id: text(f['id'], 'item id', 1, 120),
    kind,
    x: boardNumber(f['x'], 'x', -place, place),
    y: boardNumber(f['y'], 'y', -place, place),
    w,
    h,
    label: text(f['label'], 'item label', 0, 200),
    ...('group' in f ? { group: text(f['group'], 'item group', 1, 120) } : {}),
    ...('icon' in f ? { icon: text(f['icon'], 'item icon', 1, BOARD_LIMITS.icon) } : {}),
    ...('description' in f
      ? { description: text(f['description'], 'item description', 0, BOARD_LIMITS.description) }
      : {}),
    ...('color' in f ? { color: oneOf(f['color'], 'item color', BOARD_LINK_COLORS) } : {}),
    ...('style' in f ? { style: oneOf(f['style'], 'item style', BOARD_LINK_STYLES) } : {}),
    ...(imageUrl !== undefined
      ? { imageUrl, alt: text(f['alt'], 'item alt', 1, BOARD_LIMITS.alt) }
      : {}),
    ...('points' in f
      ? {
          points: list(f['points'], 'points', 1, BOARD_LIMITS.strokePoints).map((p) =>
            boardPoint(p, w, h),
          ),
        }
      : {}),
    ...(pads ? { pads } : {}),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'item tone', WIRING_TONES) } : {}),
    ...('by' in f ? { by: text(f['by'], 'by', 1, 60) } : {}),
  };
}

function boardLink(raw: unknown, version: BoardRules): BoardLink {
  const f = fields(
    raw,
    'board link',
    version === 'wiring' ? ['id', 'from', 'to', 'fromPad', 'toPad'] : ['id', 'from', 'to'],
    version === 1
      ? ['label', 'by']
      : version === 2
        ? ['label', 'style', 'color', 'fromSide', 'toSide', 'by']
        : ['label', 'kind', 'warning', 'tone', 'by'],
  );
  return {
    id: text(f['id'], 'link id', 1, 120),
    from: text(f['from'], 'link from', 1, 120),
    to: text(f['to'], 'link to', 1, 120),
    ...('label' in f ? { label: text(f['label'], 'link label', 0, 80) } : {}),
    ...('style' in f ? { style: oneOf(f['style'], 'link style', BOARD_LINK_STYLES) } : {}),
    ...('color' in f ? { color: oneOf(f['color'], 'link color', BOARD_LINK_COLORS) } : {}),
    ...('fromSide' in f ? { fromSide: oneOf(f['fromSide'], 'link fromSide', BOARD_SIDES) } : {}),
    ...('toSide' in f ? { toSide: oneOf(f['toSide'], 'link toSide', BOARD_SIDES) } : {}),
    ...('fromPad' in f ? { fromPad: text(f['fromPad'], 'link fromPad', 1, 120) } : {}),
    ...('toPad' in f ? { toPad: text(f['toPad'], 'link toPad', 1, 120) } : {}),
    ...('kind' in f ? { kind: oneOf(f['kind'], 'wire kind', WIRE_KINDS) } : {}),
    ...('warning' in f ? { warning: text(f['warning'], 'wire warning', 1, 200) } : {}),
    ...('tone' in f ? { tone: oneOf(f['tone'], 'wire tone', WIRING_TONES) } : {}),
    ...('by' in f ? { by: text(f['by'], 'by', 1, 60) } : {}),
  };
}

function legendEntry(raw: unknown): BoardLegendEntry {
  const f = fields(raw, 'legend entry', ['color', 'label']);
  return {
    color: oneOf(f['color'], 'legend color', BOARD_LINK_COLORS),
    label: text(f['label'], 'legend label', 1, 80),
  };
}

/**
 * A board's props, checked: limits, unique ids, links between existing items, groups one level deep. Version 1 takes
 * only version 1's kinds and fields; `'wiring'` takes the wiring board's (F-043-T03), each wire's pads on its parts.
 */
export function boardProps(
  p: unknown,
  version: BoardRules = 1,
  imageUrlPattern?: RegExp,
): BoardSurface['props'] {
  const props = fields(
    p,
    'board',
    ['title', 'readOnly', 'items', 'links'],
    version === 2 ? ['legend', 'look'] : [],
  );
  const items = list(props['items'], 'items', 0, BOARD_LIMITS.items).map((i) =>
    boardItem(i, version, imageUrlPattern),
  );
  const links = list(props['links'], 'links', 0, BOARD_LIMITS.links).map((l) =>
    boardLink(l, version),
  );
  unique([...items.map((i) => i.id), ...links.map((l) => l.id)], 'item or link id');
  const kinds = new Map(items.map((i) => [i.id, i.kind]));
  for (const i of items)
    if (i.group !== undefined && (i.kind === 'group' || kinds.get(i.group) !== 'group'))
      throw new PropsError(
        'Invalid surface props: an item sits only in a group item, and a group in none.',
      );
  for (const l of links)
    if (!kinds.has(l.from) || !kinds.has(l.to) || l.from === l.to)
      throw new PropsError('Invalid surface props: a link joins two different items of the board.');
    else if ([l.from, l.to].some((id) => ['line', 'stroke'].includes(kinds.get(id)!)))
      throw new PropsError('Invalid surface props: a link never joins a line or a stroke.');
    else
      for (const [pad, end] of [
        [l.fromPad, l.from],
        [l.toPad, l.to],
      ] as const)
        if (pad !== undefined && !items.find((i) => i.id === end)!.pads?.some((x) => x.id === pad))
          throw new PropsError(
            `Invalid surface props: a wire's pad '${pad}' is not on item '${end}'.`,
          );
  const legend =
    'legend' in props
      ? list(props['legend'], 'legend', 0, BOARD_LINK_COLORS.length).map(legendEntry)
      : undefined;
  if (legend)
    unique(
      legend.map((e) => e.color),
      'legend color',
    );
  return {
    title: text(props['title'], 'title', 1, 120),
    readOnly: flag(props['readOnly'], 'readOnly'),
    items,
    links,
    ...(legend ? { legend } : {}),
    ...('look' in props ? { look: oneOf(props['look'], 'look', BOARD_LOOKS) } : {}),
  };
}

/** A validated change to a board (F-021-T07): what a model or the owner may do, attributed by `by`. */
export type BoardOp =
  | { op: 'add'; by: string; item: BoardItem }
  | { op: 'connect'; by: string; link: BoardLink }
  | { op: 'move'; by: string; id: string; x: number; y: number }
  | { op: 'group'; by: string; ids: string[]; group: string | null }
  | { op: 'label'; by: string; id: string; label: string }
  | { op: 'resize'; by: string; id: string; w: number; h: number }
  | { op: 'describe'; by: string; id: string; description: string }
  /** Removes an image (F-080-T01) or a stroke (F-082-T01), version 2; the other kinds have no remove yet. */
  | { op: 'remove'; by: string; id: string }
  /**
   * F-054-T03: a link's style and the sides its ends meet; a side set to null aims at the centre again. F-054-T05: on a
   * line item it sets the style only. F-054-T06: a link's colour; null takes it off.
   */
  | {
      op: 'arrow';
      by: string;
      id: string;
      style?: BoardLinkStyle;
      color?: BoardLinkColor | null;
      fromSide?: BoardSide | null;
      toSide?: BoardSide | null;
    }
  /** F-054-T06: what an arrow colour means on the board; null takes its text off. */
  | { op: 'legend'; by: string; color: BoardLinkColor; label: string | null }
  /** F-043-T03, a wiring board: a pad added to a part, a pad removed (never while wired), a link removed. */
  | { op: 'pad'; by: string; id: string; pad: BoardPad }
  | { op: 'unpad'; by: string; id: string; pad: string }
  | { op: 'disconnect'; by: string; id: string }
  /** F-043-T04, a wiring board: the tone of a part or a wire, or of a part's `pad`; null takes it off. */
  | { op: 'tone'; by: string; id: string; pad?: string; tone: WiringTone | null };
export const BOARD_OP_KINDS = ['add', 'connect', 'move', 'group', 'label'] as const;
/**
 * F-054: a version 2 board also takes resize (any item but a stroke), describe (a project card), arrow (a link) and
 * legend; remove takes an image (F-080-T01) or a stroke (F-082-T01).
 */
export const BOARD_OP_KINDS_V2 = [
  ...BOARD_OP_KINDS,
  'resize',
  'describe',
  'arrow',
  'legend',
  'remove',
] as const;
/** F-043-T03: a wiring board takes add, move, label, resize and connect (pad to pad), and pad, unpad, disconnect and tone. */
export const BOARD_OP_KINDS_WIRING = [
  'add',
  'move',
  'label',
  'resize',
  'connect',
  'pad',
  'unpad',
  'disconnect',
  'tone',
] as const;
/** At most this many operations in one call. */
export const BOARD_OPS_MAX = 100;

function boardOp(raw: unknown, version: BoardRules, imageUrlPattern?: RegExp): BoardOp {
  const op = oneOf(
    fields(
      raw,
      'operation',
      ['op', 'by'],
      [
        'item',
        'link',
        'id',
        'x',
        'y',
        'w',
        'h',
        'ids',
        'group',
        'label',
        'description',
        'style',
        'color',
        'fromSide',
        'toSide',
        'pad',
        'tone',
      ],
    )['op'],
    'op',
    version === 1 ? BOARD_OP_KINDS : version === 2 ? BOARD_OP_KINDS_V2 : BOARD_OP_KINDS_WIRING,
  );
  const need = {
    add: ['item'],
    connect: ['link'],
    move: ['id', 'x', 'y'],
    group: ['ids', 'group'],
    label: ['id', 'label'],
    resize: ['id', 'w', 'h'],
    describe: ['id', 'description'],
    arrow: ['id'],
    legend: ['color', 'label'],
    remove: ['id'],
    pad: ['id', 'pad'],
    unpad: ['id', 'pad'],
    disconnect: ['id'],
    tone: ['id', 'tone'],
  }[op];
  const f = fields(
    raw,
    `${op} operation`,
    ['op', 'by', ...need],
    op === 'arrow' ? ['style', 'color', 'fromSide', 'toSide'] : op === 'tone' ? ['pad'] : [],
  );
  const by = text(f['by'], 'by', 1, 60);
  const id = () => text(f['id'], 'id', 1, 120);
  const { place } = BOARD_LIMITS;
  switch (op) {
    case 'add':
      return { op, by, item: { ...boardItem(f['item'], version, imageUrlPattern), by } };
    case 'connect':
      return { op, by, link: { ...boardLink(f['link'], version), by } };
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
    case 'resize':
      // The item's own size rules (a line's may be negative) are checked on the board after the operations.
      return {
        op,
        by,
        id: id(),
        w: boardNumber(f['w'], 'w', -BOARD_LIMITS.maxSize, BOARD_LIMITS.maxSize),
        h: boardNumber(f['h'], 'h', -BOARD_LIMITS.maxSize, BOARD_LIMITS.maxSize),
      };
    case 'describe':
      return {
        op,
        by,
        id: id(),
        description: text(f['description'], 'description', 0, BOARD_LIMITS.description),
      };
    case 'arrow': {
      const side = (k: 'fromSide' | 'toSide') =>
        k in f ? { [k]: f[k] === null ? null : oneOf(f[k], k, BOARD_SIDES) } : {};
      if (!('style' in f) && !('color' in f) && !('fromSide' in f) && !('toSide' in f))
        throw new PropsError(
          'Invalid operation: an arrow operation changes a style, a colour or a side.',
        );
      return {
        op,
        by,
        id: id(),
        ...('style' in f ? { style: oneOf(f['style'], 'style', BOARD_LINK_STYLES) } : {}),
        ...('color' in f
          ? { color: f['color'] === null ? null : oneOf(f['color'], 'color', BOARD_LINK_COLORS) }
          : {}),
        ...side('fromSide'),
        ...side('toSide'),
      };
    }
    case 'legend':
      return {
        op,
        by,
        color: oneOf(f['color'], 'color', BOARD_LINK_COLORS),
        label: f['label'] === null ? null : text(f['label'], 'label', 1, 80),
      };
    case 'pad':
      return { op, by, id: id(), pad: boardPad(f['pad']) };
    case 'unpad':
      return { op, by, id: id(), pad: text(f['pad'], 'pad', 1, 120) };
    case 'tone':
      return {
        op,
        by,
        id: id(),
        ...('pad' in f ? { pad: text(f['pad'], 'pad', 1, 120) } : {}),
        tone: f['tone'] === null ? null : oneOf(f['tone'], 'tone', WIRING_TONES),
      };
    case 'disconnect':
    case 'remove':
      return { op, by, id: id() };
  }
}

/**
 * Applies operations to a board in order, all or nothing: each is checked (shape, author, ids it names), and the
 * board after them must still hold every board rule. `props` is never changed; the result is a new board. `version` is
 * the board's surface version: version 1 takes only version 1's operations, kinds and fields; `'wiring'` the wiring
 * board's (F-043-T03).
 */
export function applyBoardOps(
  props: BoardSurface['props'],
  ops: readonly unknown[],
  version: BoardRules = 1,
  imageUrlPattern?: RegExp,
): { ok: true; props: BoardSurface['props'] } | { ok: false; reason: string } {
  try {
    const checked = list(ops, 'operations', 1, BOARD_OPS_MAX).map((o) =>
      boardOp(o, version, imageUrlPattern),
    );
    const items = props.items.map((i) => ({ ...i }));
    const links = props.links.map((l) => ({ ...l }));
    let legend = props.legend;
    const find = <T extends { id: string }>(xs: T[], id: string): T => {
      const x = xs.find((v) => v.id === id);
      if (!x) throw new PropsError(`Invalid operation: no item or link '${id}'.`);
      return x;
    };
    for (const o of checked) {
      if (o.op === 'add') items.push(o.item);
      else if (o.op === 'connect') links.push(o.link);
      else if (o.op === 'move') Object.assign(find(items, o.id), { x: o.x, y: o.y });
      else if (o.op === 'resize') {
        const item = find(items, o.id);
        if (item.kind === 'stroke')
          throw new PropsError('Invalid operation: a stroke keeps the size it was drawn in.');
        Object.assign(item, { w: o.w, h: o.h });
      } else if (o.op === 'pad') {
        const item = find(items, o.id);
        item.pads = [...(item.pads ?? []), o.pad];
      } else if (o.op === 'unpad') {
        const item = find(items, o.id);
        if (!item.pads?.some((p) => p.id === o.pad))
          throw new PropsError(`Invalid operation: no pad '${o.pad}' on '${o.id}'.`);
        item.pads = item.pads.filter((p) => p.id !== o.pad);
      } else if (o.op === 'disconnect') links.splice(links.indexOf(find(links, o.id)), 1);
      else if (o.op === 'tone') {
        const item = items.find((i) => i.id === o.id);
        // The pads are the caller's own until copied here.
        if (o.pad !== undefined && item) item.pads = item.pads?.map((p) => ({ ...p }));
        const target =
          o.pad === undefined
            ? (item ?? find(links, o.id))
            : find(items, o.id).pads?.find((p) => p.id === o.pad);
        if (!target) throw new PropsError(`Invalid operation: no pad '${o.pad}' on '${o.id}'.`);
        if (o.tone === null) delete target.tone;
        else target.tone = o.tone;
      } else if (o.op === 'remove') {
        const item = find(items, o.id);
        if (item.kind !== 'image' && item.kind !== 'stroke')
          throw new PropsError('Invalid operation: only an image or a stroke can be removed.');
        items.splice(items.indexOf(item), 1);
        for (let n = links.length - 1; n >= 0; n--)
          if (links[n]!.from === o.id || links[n]!.to === o.id) links.splice(n, 1);
      } else if (o.op === 'describe') {
        const item = find(items, o.id);
        if (item.kind !== 'project')
          throw new PropsError('Invalid operation: only a project card has a description.');
        item.description = o.description;
      } else if (o.op === 'arrow') {
        const line = items.find((i) => i.id === o.id && i.kind === 'line');
        if (line) {
          if (!o.style || 'color' in o || 'fromSide' in o || 'toSide' in o)
            throw new PropsError('Invalid operation: a line takes a style only.');
          line.style = o.style;
          continue;
        }
        const link = find(links, o.id);
        if (o.style) link.style = o.style;
        if (o.color === null) delete link.color;
        else if (o.color) link.color = o.color;
        for (const k of ['fromSide', 'toSide'] as const)
          if (o[k] === null) delete link[k];
          else if (o[k]) link[k] = o[k];
      } else if (o.op === 'legend') {
        const { color, label } = o;
        const at = (legend ?? []).findIndex((e) => e.color === color);
        legend = (legend ?? []).filter((e) => e.color !== color);
        if (label !== null) legend.splice(at < 0 ? legend.length : at, 0, { color, label });
      } else if (o.op === 'group')
        for (const id of o.ids) {
          const item = find(items, id);
          if (o.group === null) delete item.group;
          else item.group = o.group;
        }
      else {
        const target = items.find((i) => i.id === o.id) ?? find(links, o.id);
        if (o.label.length > ('from' in target ? 80 : 200))
          throw new PropsError('Invalid operation: a link label holds at most 80 characters.');
        if ('kind' in target && target.kind === 'image')
          throw new PropsError('Invalid operation: an image item has an alt text, not a label.');
        target.label = o.label;
      }
    }
    return {
      ok: true,
      props: boardProps(
        { ...props, items, links, ...(legend ? { legend } : {}) },
        version,
        imageUrlPattern,
      ),
    };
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

  // F-054: version 2 exists for the board only.
  if (
    value['version'] !== 1 &&
    !(value['version'] === 2 && value['component'] === 'nerv-board-card')
  ) {
    return {
      ok: false,
      reason: `Unsupported surface version: ${String(value['version'])}. Only version 1 is supported, and 2 for nerv-board-card.`,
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
        if (!imageUrlAllowed(raw['url'], RECIPE_PHOTO_PATTERN)) {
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
      if (!imageUrlAllowed(raw['imageUrl'], imageUrlPattern)) {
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
    if (comp === 'nerv-list-card')
      return { ok: true, surface: { version: 1, component: comp, props: listProps(p) } };
    if (comp === 'nerv-board-card') {
      const version = value['version'] as BoardVersion;
      return {
        ok: true,
        surface: {
          version,
          component: comp,
          props: boardProps(p, version, options?.imageUrlPattern),
        },
      };
    }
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
