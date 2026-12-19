import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { BxModelViewer, modelFormat, orbitKey, parseModel, type OrbitView } from './model-viewer';

/** An invented binary STL of `triangles` copies of one triangle. */
function stl(triangles: number): ArrayBuffer {
  const view = new DataView(new ArrayBuffer(84 + triangles * 50));
  view.setUint32(80, triangles, true);
  for (let t = 0; t < triangles; t++) {
    const at = 84 + t * 50 + 12;
    [0, 0, 0, 10, 0, 0, 0, 10, 0].forEach((c, i) => view.setFloat32(at + i * 4, c, true));
  }
  return view.buffer;
}

/** An invented GLB tetrahedron with one material; `bufferUri` names an outside file for its buffer instead. */
function glb(bufferUri?: string): ArrayBuffer {
  const pos = new Float32Array([0, 1, 0, -1, -1, 1, 1, -1, 1, 0, -1, -1]);
  const idx = new Uint16Array([0, 1, 2, 0, 2, 3, 0, 3, 1, 1, 3, 2]);
  const bin = new Uint8Array(pos.byteLength + idx.byteLength);
  bin.set(new Uint8Array(pos.buffer), 0);
  bin.set(new Uint8Array(idx.buffer), pos.byteLength);
  const gltf = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1, material: 0 }] }],
    materials: [{ pbrMetallicRoughness: { baseColorFactor: [0.5, 0.5, 0.5, 1] } }],
    buffers: [bufferUri ? { byteLength: bin.length, uri: bufferUri } : { byteLength: bin.length }],
    bufferViews: [
      { buffer: 0, byteOffset: 0, byteLength: pos.byteLength },
      { buffer: 0, byteOffset: pos.byteLength, byteLength: idx.byteLength },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 4,
        type: 'VEC3',
        min: [-1, -1, -1],
        max: [1, 1, 1],
      },
      { bufferView: 1, componentType: 5123, count: 12, type: 'SCALAR' },
    ],
  };
  const pad = (n: number) => (4 - (n % 4)) % 4;
  let json = new TextEncoder().encode(JSON.stringify(gltf));
  json = Uint8Array.from([...json, ...new Array(pad(json.length)).fill(0x20)]);
  const body = bufferUri
    ? new Uint8Array(0)
    : Uint8Array.from([...bin, ...new Array(pad(bin.length)).fill(0)]);
  const total = 12 + 8 + json.length + (body.length ? 8 + body.length : 0);
  const out = new DataView(new ArrayBuffer(total));
  out.setUint32(0, 0x46546c67, true);
  out.setUint32(4, 2, true);
  out.setUint32(8, total, true);
  out.setUint32(12, json.length, true);
  out.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(out.buffer).set(json, 20);
  if (body.length) {
    out.setUint32(20 + json.length, body.length, true);
    out.setUint32(24 + json.length, 0x004e4942, true);
    new Uint8Array(out.buffer).set(body, 28 + json.length);
  }
  return out.buffer;
}

@Component({
  imports: [BxModelViewer],
  template: `<bx-model-viewer label="Bracket" [fileName]="fileName()" [data]="data()" />`,
})
class Host {
  readonly viewer = viewChild.required(BxModelViewer);
  readonly fileName = signal('bracket.stl');
  readonly data = signal<ArrayBuffer | null>(null);
}

async function setup(fileName: string, data: ArrayBuffer) {
  const f = TestBed.createComponent(Host);
  f.componentInstance.fileName.set(fileName);
  f.componentInstance.data.set(data);
  document.body.append(f.nativeElement);
  f.detectChanges();
  await f.whenStable();
  const el: HTMLElement = f.nativeElement;
  const alert = () => el.querySelector('[role="alert"]')?.textContent?.trim() ?? '';
  return { f, el, alert };
}

describe('BxModelViewer (F-043-T02)', () => {
  it('a focusable picture named by its label, with the keys in its description and a reset button', async () => {
    const { f, el } = await setup('bracket.stl', stl(1));
    const canvas = el.querySelector('canvas')!;
    expect(canvas.getAttribute('role')).toBe('img');
    expect(canvas.getAttribute('aria-label')).toBe('Bracket');
    expect(canvas.tabIndex).toBe(0);
    const hint = el.querySelector(`#${canvas.getAttribute('aria-describedby')}`)!;
    expect(hint.textContent).toContain('arrow keys');
    expect(el.querySelector('bx-button')!.textContent).toContain('Reset view');
    f.destroy();
  });

  it('a file that does not parse shows an error, not a blank canvas', async () => {
    const { f, alert } = await setup('broken.glb', new Uint8Array([1, 2, 3, 4]).buffer);
    await vi.waitFor(() => expect(alert()).toContain('broken.glb'), { timeout: 10_000 });
    f.destroy();
  });

  it('a file of another kind shows an error naming the kinds it reads', async () => {
    const { f, alert } = await setup('notes.txt', stl(1));
    await vi.waitFor(() => expect(alert()).toContain('STL, 3MF or GLB'));
    f.destroy();
  });

  it('a model it read but cannot draw (no WebGL here) says so, not a blank canvas', async () => {
    const { f, alert } = await setup('bracket.stl', stl(2));
    await vi.waitFor(() => expect(alert()).toContain('WebGL'), { timeout: 10_000 });
    f.destroy();
  });
});

/**
 * A stand-in WebGL 2 context (jsdom has none): every call succeeds, constants are their own names, and the few
 * queries three.js reads as numbers or strings answer plausibly. Enough for three.js to draw into nothing.
 */
const fakeGl: unknown = new Proxy(function () {}, {
  get: (_, key) => {
    if (key === Symbol.toPrimitive) return () => 1;
    if (key === 'getParameter')
      return (p: unknown) =>
        p === 'VERSION'
          ? 'WebGL 2.0'
          : p === 'SHADING_LANGUAGE_VERSION'
            ? 'WebGL GLSL ES 3.00'
            : p === 'VIEWPORT' || p === 'SCISSOR_BOX'
              ? [0, 0, 300, 150]
              : 16;
    if (key === 'getShaderPrecisionFormat')
      return () => ({ precision: 23, rangeMin: 127, rangeMax: 127 });
    if (key === 'getContextAttributes') return () => ({ alpha: true, antialias: true });
    if (key === 'getSupportedExtensions') return () => [];
    if (key === 'getExtension') return () => null;
    if (key === 'getProgramInfoLog' || key === 'getShaderInfoLog') return () => '';
    if (typeof key === 'string' && /^[A-Z_0-9]+$/.test(key)) return key;
    return () => fakeGl;
  },
  apply: () => fakeGl,
});

interface StageView {
  stage: {
    camera: { position: { x: number; y: number; z: number; length(): number } };
    material: { color: { getHexString(): string } };
    model: object | null;
  } | null;
}

describe('BxModelViewer drawing (F-043-T02, a stand-in WebGL context)', () => {
  const real = HTMLCanvasElement.prototype.getContext;
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = (() =>
      fakeGl) as typeof HTMLCanvasElement.prototype.getContext;
  });
  afterAll(() => {
    HTMLCanvasElement.prototype.getContext = real;
  });

  async function drawn() {
    const { f, el, alert } = await setup('bracket.stl', stl(2));
    const view = f.componentInstance.viewer() as unknown as StageView;
    await vi.waitFor(() => expect(view.stage?.model).toBeTruthy(), { timeout: 10_000 });
    const camera = () => {
      const { x, y, z } = view.stage!.camera.position;
      return [x, y, z].map((n) => n.toFixed(6)).join(',');
    };
    return { f, el, alert, view, camera };
  }

  it('draws the model, with no error; arrow keys turn and + zooms the camera, 0 and the Reset view button bring it back', async () => {
    const { f, el, alert, view, camera } = await drawn();
    expect(alert()).toBe('');
    const canvas = el.querySelector('canvas')!;
    const home = camera();
    const press = (key: string) =>
      canvas.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    const distance = () => view.stage!.camera.position.length();
    const far = distance();
    expect(press('ArrowLeft')).toBe(false); // handled: the page does not scroll
    expect(camera()).not.toBe(home);
    press('+');
    expect(distance()).toBeLessThan(far);
    press('0');
    expect(camera()).toBe(home);
    press('ArrowUp');
    expect(press('a')).toBe(true); // not a viewer key: left to the page
    el.querySelector<HTMLButtonElement>('bx-button button')!.click();
    expect(camera()).toBe(home);
    f.destroy();
  });

  it("draws an STL in the theme's model colour and follows a theme change", async () => {
    const style = document.createElement('style');
    style.textContent = `
      [data-bx-mode='light'] { --bx-model-color: rgb(255, 0, 0); }
      [data-bx-mode='dark'] { --bx-model-color: rgb(0, 0, 255); }
    `;
    document.head.append(style);
    document.body.setAttribute('data-bx-mode', 'light');
    const { f, view } = await drawn();
    expect(view.stage!.material.color.getHexString()).toBe('ff0000');
    document.body.setAttribute('data-bx-mode', 'dark');
    await vi.waitFor(() => expect(view.stage!.material.color.getHexString()).toBe('0000ff'));
    document.body.removeAttribute('data-bx-mode');
    style.remove();
    f.destroy();
  });

  it('a new file replaces the model; null clears it', async () => {
    const { f, view } = await drawn();
    const first = view.stage!.model;
    f.componentInstance.data.set(stl(4));
    f.detectChanges();
    // The old model goes at once, the new one once it is read.
    await vi.waitFor(() =>
      expect(view.stage!.model !== null && view.stage!.model !== first).toBe(true),
    );
    f.componentInstance.data.set(null);
    f.detectChanges();
    await vi.waitFor(() => expect(view.stage!.model).toBeNull());
    f.destroy();
  });
});

describe('BxModelViewer lifetime (F-043-T02 review, a stand-in WebGL context)', () => {
  const real = HTMLCanvasElement.prototype.getContext;
  let contexts = 0;
  beforeAll(() => {
    HTMLCanvasElement.prototype.getContext = (() => {
      contexts++;
      return fakeGl;
    }) as typeof HTMLCanvasElement.prototype.getContext;
  });
  afterAll(() => {
    HTMLCanvasElement.prototype.getContext = real;
  });

  it('destroyed while its first model loads, it makes no renderer afterwards', async () => {
    const f = TestBed.createComponent(Host);
    f.componentInstance.data.set(stl(2));
    document.body.append(f.nativeElement);
    f.detectChanges();
    await f.whenStable();
    const view = f.componentInstance.viewer() as unknown as StageView;
    const before = contexts;
    f.destroy();
    await new Promise((r) => setTimeout(r, 200));
    expect(contexts).toBe(before);
    expect(view.stage).toBeNull();
  });

  it("a GLB's own materials are disposed when the model is replaced", async () => {
    const { f, view } = await setup('tetra.glb', glb()).then(async (r) => {
      const v = r.f.componentInstance.viewer() as unknown as StageView;
      await vi.waitFor(() => expect(v.stage?.model).toBeTruthy(), { timeout: 10_000 });
      return { ...r, view: v };
    });
    const disposed: string[] = [];
    (view.stage!.model as { traverse(cb: (o: object) => void): void }).traverse((o) => {
      const material = (o as { material?: { dispose(): void } }).material;
      if (material) {
        const dispose = material.dispose.bind(material);
        material.dispose = () => {
          disposed.push('material');
          dispose();
        };
      }
    });
    f.componentInstance.data.set(null);
    f.detectChanges();
    await vi.waitFor(() => expect(view.stage!.model).toBeNull());
    expect(disposed).toEqual(['material']);
    f.destroy();
  });
});

describe('modelFormat (F-043-T02)', () => {
  it('reads the format from the extension, ignoring case; null for another file', () => {
    expect(modelFormat('parts/Bracket.STL')).toBe('stl');
    expect(modelFormat('pyramid.3mf')).toBe('3mf');
    expect(modelFormat('tetra.glb')).toBe('glb');
    expect(modelFormat('scene.gltf')).toBeNull();
    expect(modelFormat('')).toBeNull();
  });
});

describe('orbitKey (F-043-T02)', () => {
  const at: OrbitView = { azimuth: 0, polar: Math.PI / 3, distance: 10 };
  it('arrows turn by 15°, keeping the camera off the poles; + and − zoom; 0 and Home reset; other keys do nothing', () => {
    const step = Math.PI / 12;
    expect(orbitKey(at, 'ArrowLeft')).toEqual({ ...at, azimuth: -step });
    expect(orbitKey(at, 'ArrowRight')).toEqual({ ...at, azimuth: step });
    expect(orbitKey(at, 'ArrowUp')).toEqual({ ...at, polar: Math.PI / 3 - step });
    expect(orbitKey(at, 'ArrowDown')).toEqual({ ...at, polar: Math.PI / 3 + step });
    const top = orbitKey({ ...at, polar: 0.1 }, 'ArrowUp') as OrbitView;
    expect(top.polar).toBeGreaterThan(0);
    const bottom = orbitKey({ ...at, polar: Math.PI - 0.1 }, 'ArrowDown') as OrbitView;
    expect(bottom.polar).toBeLessThan(Math.PI);
    expect((orbitKey(at, '+') as OrbitView).distance).toBeLessThan(10);
    expect((orbitKey(at, '=') as OrbitView).distance).toBeLessThan(10);
    expect((orbitKey(at, '-') as OrbitView).distance).toBeGreaterThan(10);
    expect(orbitKey(at, '0')).toBe('reset');
    expect(orbitKey(at, 'Home')).toBe('reset');
    expect(orbitKey(at, 'a')).toBeNull();
  });
});

describe('parseModel (F-043-T02)', () => {
  it('reads an STL into an object with its triangles', async () => {
    let vertices = 0;
    (await parseModel(stl(3), 'stl')).traverse((o) => {
      vertices +=
        (o as { geometry?: { attributes: { position?: { count: number } } } }).geometry?.attributes
          .position?.count ?? 0;
    });
    expect(vertices).toBe(9);
  });

  it('rejects a file with no triangles and a GLB that is not one', async () => {
    await expect(parseModel(stl(0), 'stl')).rejects.toThrow(/no geometry/);
    await expect(parseModel(new Uint8Array([1, 2, 3, 4]).buffer, 'glb')).rejects.toThrow();
  });

  it('reads a GLB, and refuses one that names an outside file, fetching nothing', async () => {
    const fetches = vi.spyOn(globalThis, 'fetch');
    expect(await parseModel(glb(), 'glb')).toBeTruthy();
    await expect(parseModel(glb('http://example.invalid/part.bin'), 'glb')).rejects.toThrow(
      /outside file/,
    );
    expect(
      fetches.mock.calls
        .map(([url]) => (url instanceof Request ? url.url : String(url)))
        .filter((u) => !u.startsWith('data:')),
    ).toEqual([]);
    fetches.mockRestore();
  });

  it('refuses a 3MF with too many entries before unpacking it', async () => {
    const { zipSync } = await import('three/addons/libs/fflate.module.js');
    const files: Record<string, Uint8Array> = {};
    for (let i = 0; i <= 1000; i++) files[`3D/part-${i}.model`] = new Uint8Array(1);
    await expect(parseModel(zipSync(files).buffer as ArrayBuffer, '3mf')).rejects.toThrow(
      /too many/,
    );
  });
});
