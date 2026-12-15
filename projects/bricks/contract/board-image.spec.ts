import { describe, expect, it } from 'vitest';
import {
  applyBoardOps,
  applyBoardOpsV2,
  boardSurfaceSchemaV2,
  validateSurfaceAnswer,
  validateSurfaceResult,
  type BoardSurfaceV2,
} from './public-api';

// F-080-T01: an invented mood board with one picture, board format version 2.
const photo = {
  id: 'pic',
  kind: 'image',
  x: 40,
  y: 20,
  w: 160,
  h: 120,
  label: 'Morning light',
  imageUrl: '/media/ridge.jpg',
  alt: 'A ridge at dawn under low cloud',
};
const board = (items: unknown[] = [photo], links: unknown[] = []) => ({
  version: 2,
  component: 'nerv-board-card',
  props: { title: 'Mood', readOnly: false, items, links },
});
const props = () => (validateSurfaceResult(board()) as { surface: BoardSurfaceV2 }).surface.props;
const box = { id: 'b', kind: 'box', x: 300, y: 0, w: 120, h: 60, label: 'Note' };

describe('board image item (F-080-T01)', () => {
  it('accepts an image with its source, alt text, position and size, and returns only those fields', () => {
    const r = validateSurfaceResult(board());
    expect(r.ok && r.surface).toEqual(board());
    const item = boardSurfaceSchemaV2.properties.props.properties.items.items;
    expect(item.properties.kind.enum).toContain('image');
    expect(item.properties.imageUrl.maxLength).toBe(2000);
    expect(item.properties.alt.maxLength).toBe(500);
  });

  it.each([
    ['an image without alt text', { ...photo, alt: undefined }],
    ['an image with empty alt text', { ...photo, alt: '' }],
    ['an image without a source', { ...photo, imageUrl: undefined }],
    [
      'an absolute source (default pattern is relative only)',
      { ...photo, imageUrl: 'https://x.example/a.jpg' },
    ],
    ['a script source', { ...photo, imageUrl: 'javascript:alert(1)' }],
    ['a protocol-relative source', { ...photo, imageUrl: '//x.example/a.jpg' }],
    ['a source on a box', { ...box, imageUrl: '/a.jpg', alt: 'A' }],
    ['alt text on a box', { ...box, alt: 'A' }],
    ['a src key', { ...photo, src: '/a.jpg' }],
  ])('refuses %s', (_, item) => {
    const clean = JSON.parse(JSON.stringify(item));
    expect(validateSurfaceResult(board([clean])).ok).toBe(false);
  });

  it('takes a consumer image pattern', () => {
    const same = { imageUrlPattern: /^\/api\// };
    expect(validateSurfaceResult(board(), same).ok).toBe(false);
    expect(validateSurfaceResult(board([{ ...photo, imageUrl: '/api/media/1' }]), same).ok).toBe(
      true,
    );
  });

  it('keeps version 1 as it was: no image kind there', () => {
    expect(validateSurfaceResult({ ...board(), version: 1 }).ok).toBe(false);
    const v1 = { title: 'Plan', readOnly: false, items: [box], links: [] } as never;
    expect(applyBoardOps(v1, [{ op: 'add', by: 'agent', item: photo }]).ok).toBe(false);
    expect(applyBoardOps(v1, [{ op: 'remove', by: 'agent', id: 'b' }]).ok).toBe(false);
  });

  it('adds, moves and removes an image by operations; removing an item drops its links and frees its group', () => {
    const start = (
      validateSurfaceResult(
        board([box, { id: 'g', kind: 'group', x: 280, y: -40, w: 200, h: 140, label: 'G' }], []),
      ) as { surface: BoardSurfaceV2 }
    ).surface.props;
    const r = applyBoardOpsV2(start, [
      { op: 'add', by: 'agent', item: photo },
      { op: 'connect', by: 'agent', link: { id: 'l1', from: 'pic', to: 'b' } },
      { op: 'move', by: 'owner', id: 'pic', x: 60, y: 30 },
      { op: 'group', by: 'owner', ids: ['b'], group: 'g' },
    ]);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.props.items.find((i) => i.id === 'pic')).toEqual({
      ...photo,
      x: 60,
      y: 30,
      by: 'agent',
    });
    const gone = applyBoardOpsV2(r.props, [
      { op: 'remove', by: 'owner', id: 'pic' },
      { op: 'remove', by: 'owner', id: 'g' },
    ]);
    expect(gone.ok).toBe(true);
    if (!gone.ok) return;
    expect(gone.props.items.map((i) => i.id)).toEqual(['b']);
    expect(gone.props.items[0]!.group).toBeUndefined();
    expect(gone.props.links).toEqual([]);
    expect(applyBoardOpsV2(props(), [{ op: 'remove', by: 'owner', id: 'nope' }]).ok).toBe(false);
  });

  it('refuses an added image with an absolute source, all or nothing', () => {
    const r = applyBoardOpsV2(props(), [
      { op: 'move', by: 'owner', id: 'pic', x: 0, y: 0 },
      { op: 'add', by: 'agent', item: { ...photo, id: 'p2', imageUrl: 'https://x.example/a.jpg' } },
    ]);
    expect(r.ok).toBe(false);
  });

  it("checks a version-2 board's answer with version 2's operations", () => {
    const surface = (validateSurfaceResult(board()) as { surface: BoardSurfaceV2 }).surface;
    const today = '2026-12-15';
    expect(
      validateSurfaceAnswer(surface, { op: 'remove', by: 'owner', id: 'pic' }, { today }).ok,
    ).toBe(true);
    expect(
      validateSurfaceAnswer(surface, { op: 'remove', by: 'owner', id: 'nope' }, { today }).ok,
    ).toBe(false);
  });
});
