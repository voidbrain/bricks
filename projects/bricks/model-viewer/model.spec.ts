import { describe, expect, it } from 'vitest';
import { Mesh } from 'three';
import { modelFormat, orbitStep, parseModel } from './model';

const stl = `solid part
facet normal 0 0 1
 outer loop
  vertex 0 0 0
  vertex 10 0 0
  vertex 0 10 0
 endloop
endfacet
endsolid part
`;
const bytes = (text: string) => new TextEncoder().encode(text).buffer as ArrayBuffer;

describe('modelFormat (F-043-T02)', () => {
  it('reads STL, 3MF and GLB from a file name or URL, none for anything else', () => {
    expect(modelFormat('parts/bracket.STL')).toBe('stl');
    expect(modelFormat('/files/frame.3mf?v=2')).toBe('3mf');
    expect(modelFormat('drone.glb')).toBe('glb');
    expect(modelFormat('drone.gltf')).toBeUndefined();
    expect(modelFormat('')).toBeUndefined();
  });
});

describe('parseModel (F-043-T02)', () => {
  it('turns an ASCII STL into a mesh', async () => {
    const model = await parseModel('stl', bytes(stl));
    let meshes = 0;
    model.traverse((o) => (meshes += o instanceof Mesh ? 1 : 0));
    expect(meshes).toBe(1);
  });

  it('refuses a file that does not parse, instead of an empty model', async () => {
    await expect(parseModel('stl', bytes('not a model'))).rejects.toThrow();
    await expect(parseModel('3mf', bytes('not a zip'))).rejects.toThrow();
    await expect(parseModel('glb', bytes('not a glb'))).rejects.toThrow();
  });
});

describe('orbitStep (F-043-T02)', () => {
  it('maps the arrow keys to turns, + and - to zoom, 0 and Home to reset; other keys do nothing', () => {
    expect(orbitStep('ArrowLeft')).toEqual({ turn: -1, tilt: 0, zoom: 0 });
    expect(orbitStep('ArrowRight')).toEqual({ turn: 1, tilt: 0, zoom: 0 });
    expect(orbitStep('ArrowUp')).toEqual({ turn: 0, tilt: -1, zoom: 0 });
    expect(orbitStep('ArrowDown')).toEqual({ turn: 0, tilt: 1, zoom: 0 });
    expect(orbitStep('+')).toEqual({ turn: 0, tilt: 0, zoom: 1 });
    expect(orbitStep('-')).toEqual({ turn: 0, tilt: 0, zoom: -1 });
    expect(orbitStep('0')).toBe('reset');
    expect(orbitStep('Home')).toBe('reset');
    expect(orbitStep('a')).toBeUndefined();
  });
});
