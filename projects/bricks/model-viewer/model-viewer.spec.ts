import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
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

@Component({
  imports: [BxModelViewer],
  template: `<bx-model-viewer label="Bracket" [fileName]="fileName()" [data]="data()" />`,
})
class Host {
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
});
