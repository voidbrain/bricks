/*
 * The answers the input surfaces give, and their check against the surface they answer (F-036-T01): the same rules
 * as the card answer builders, so a backend can check an answer it receives. Framework-free: no Angular imports here.
 */
import {
  PROPOSAL_DECISIONS,
  applyBoardOps,
  applyBoardOpsV2,
  isFormDate,
  type BoardOp,
  type FormField,
  type ProposalDecision,
  type Surface,
} from './surface';

/** The owner's answer to a choice surface: picked option ids (in the surface's order) and the Other text. */
export interface ChoiceAnswer {
  optionIds: string[];
  other: string | null;
}

/** The owner's answer to an order surface: every item id once, in the new order. */
export interface OrderAnswer {
  order: string[];
}

/** The owner's answer to a proposal: the decision, the day to look again (Postpone only) and an optional reason. */
export interface ProposalAnswer {
  decision: ProposalDecision;
  until: string | null;
  reason: string | null;
}

export type OwnerCheckResult = 'pass' | 'fail';

/** The owner's answer to a check: Pass or Fail and an optional note. */
export interface OwnerCheckAnswer {
  result: OwnerCheckResult;
  note: string | null;
}

/** The owner's answer to a form surface: each field's typed value by id; `null` for an empty optional field. */
export interface FormAnswer {
  values: Record<string, number | string | null>;
}

/** An input surface's validated answer, with the component that gave it (F-021). */
export type SurfaceAnswer =
  | { component: 'nerv-owner-check-card'; answer: OwnerCheckAnswer }
  | { component: 'nerv-proposal-card'; answer: ProposalAnswer }
  | { component: 'nerv-order-card'; answer: OrderAnswer }
  | { component: 'nerv-choice-card'; answer: ChoiceAnswer }
  | { component: 'nerv-form-card'; answer: FormAnswer }
  | { component: 'nerv-board-card'; answer: BoardOp };

export type SurfaceAnswerResult =
  { ok: true; answer: SurfaceAnswer } | { ok: false; reason: string };

/** `today` (YYYY-MM-DD, the consumer's calendar day): a Postpone day before it is rejected. */
export interface SurfaceAnswerOptions {
  today: string;
}

class AnswerError extends Error {}

function fail(reason: string): never {
  throw new AnswerError(reason);
}

/** The answer's fields, exactly these keys: an extra or a missing one is rejected. */
function exact(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    fail('The answer is not an object.');
  const record = value as Record<string, unknown>;
  const extra = Object.keys(record).find((k) => !keys.includes(k));
  if (extra !== undefined) fail(`Unknown field: ${extra}.`);
  const missing = keys.find((k) => !(k in record));
  if (missing !== undefined) fail(`Missing field: ${missing}.`);
  return record;
}

function ids(value: unknown, name: string): string[] {
  if (!Array.isArray(value) || value.some((v) => typeof v !== 'string'))
    fail(`${name} is not a list of ids.`);
  if (new Set(value).size !== value.length) fail(`${name} repeats an id.`);
  return value as string[];
}

/** A trimmed text of at most `max` characters, or null; an empty text is not an answer, null is. */
function note(value: unknown, name: string, max: number): string | null {
  if (value === null) return null;
  if (typeof value !== 'string' || value !== value.trim() || value.length < 1 || value.length > max)
    fail(`${name} is not a trimmed text of 1 to ${max} characters.`);
  return value;
}

function formValue(f: FormField, value: unknown): number | string | null {
  if (value === null) return f.required ? fail(`${f.id} is required.`) : null;
  if (f.kind === 'text') return note(value, f.id, f.maxLength ?? 500);
  const good =
    f.kind === 'number' ? typeof value === 'number' && Number.isFinite(value) : isFormDate(value);
  if (!good) fail(`${f.id} is not a ${f.kind}.`);
  const v = value as number | string;
  if ((f.min !== undefined && v < f.min) || (f.max !== undefined && v > f.max))
    fail(`${f.id} is out of range.`);
  return v;
}

function answerFor(surface: Surface, value: unknown, options: SurfaceAnswerOptions): SurfaceAnswer {
  switch (surface.component) {
    case 'nerv-choice-card': {
      const { multiple, allowOther, options: choices } = surface.props;
      const f = exact(value, ['optionIds', 'other']);
      const picked = ids(f['optionIds'], 'optionIds');
      if (picked.some((id) => !choices.some((o) => o.id === id)))
        fail('An option id is not on the surface.');
      const other = note(f['other'], 'other', 500);
      if (other !== null && !allowOther) fail('This surface takes no Other text.');
      const count = picked.length + (other === null ? 0 : 1);
      if (count === 0 || (!multiple && count > 1))
        fail(multiple ? 'Nothing is picked.' : 'Pick exactly one.');
      const optionIds = choices.map((o) => o.id).filter((id) => picked.includes(id));
      return { component: surface.component, answer: { optionIds, other } };
    }
    case 'nerv-order-card': {
      const order = ids(exact(value, ['order'])['order'], 'order');
      const all = surface.props.items.map((item) => item.id);
      if (order.length !== all.length || order.some((id) => !all.includes(id)))
        fail('The order must hold every item id once.');
      return { component: surface.component, answer: { order } };
    }
    case 'nerv-proposal-card': {
      const f = exact(value, ['decision', 'until', 'reason']);
      const decision = f['decision'];
      if (!PROPOSAL_DECISIONS.includes(decision as ProposalDecision)) fail('Unknown decision.');
      let until: string | null = null;
      if (decision === 'postpone') {
        if (!isFormDate(f['until'])) fail('Postpone needs a real day, YYYY-MM-DD.');
        until = f['until'];
        if (until < options.today) fail('The Postpone day is in the past.');
      } else if (f['until'] !== null) fail('Only Postpone takes a day.');
      const reason = note(f['reason'], 'reason', 500);
      return {
        component: surface.component,
        answer: { decision: decision as ProposalDecision, until, reason },
      };
    }
    case 'nerv-owner-check-card': {
      const f = exact(value, ['result', 'note']);
      if (f['result'] !== 'pass' && f['result'] !== 'fail') fail('The result is pass or fail.');
      return {
        component: surface.component,
        answer: { result: f['result'], note: note(f['note'], 'note', 1000) },
      };
    }
    case 'nerv-form-card': {
      const { fields } = surface.props;
      const values = exact(
        exact(value, ['values'])['values'],
        fields.map((field) => field.id),
      );
      return {
        component: surface.component,
        answer: {
          values: Object.fromEntries(
            fields.map((field) => [field.id, formValue(field, values[field.id])]),
          ),
        },
      };
    }
    case 'nerv-board-card': {
      if (surface.props.readOnly) fail('A read-only board takes no change.');
      // a version-2 board takes version 2's changes too (F-080-T01)
      const applied =
        surface.version === 2
          ? applyBoardOpsV2(surface.props, [value])
          : applyBoardOps(surface.props, [value]);
      if (!applied.ok) fail(applied.reason);
      return { component: surface.component, answer: value as BoardOp };
    }
    default:
      return fail(`${surface.component} takes no answer.`);
  }
}

/**
 * Checks an answer against the surface it answers, with the card answer builders' rules: the exact fields, option
 * and item ids on the surface, every item once, real days (a Postpone day not before `today`), form values of their
 * kind within their bounds, texts trimmed within their limits, a board change the board accepts.
 */
export function validateSurfaceAnswer(
  surface: Surface,
  answer: unknown,
  options: SurfaceAnswerOptions,
): SurfaceAnswerResult {
  try {
    return { ok: true, answer: answerFor(surface, answer, options) };
  } catch (e) {
    if (e instanceof AnswerError) return { ok: false, reason: e.message };
    throw e;
  }
}
