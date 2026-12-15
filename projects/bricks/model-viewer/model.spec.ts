import { describe, expect, it } from 'vitest';
import { Mesh } from 'three';
import { strToU8, zipSync } from 'three/examples/jsm/libs/fflate.module.js';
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

/** An invented one-triangle 3MF: the model part zipped as the format asks. */
function threeMf(): ArrayBuffer {
  const model = `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">
 <resources><object id="1" type="model"><mesh>
  <vertices><vertex x="0" y="0" z="0"/><vertex x="10" y="0" z="0"/><vertex x="0" y="10" z="0"/></vertices>
  <triangles><triangle v1="0" v2="1" v3="2"/></triangles>
 </mesh></object></resources>
 <build><item objectid="1"/></build>
</model>`;
  const rels = `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
 <Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>
</Relationships>`;
  return zipSync({ '_rels/.rels': strToU8(rels), '3D/3dmodel.model': strToU8(model) })
    .buffer as ArrayBuffer;
}

/** An invented one-triangle GLB: a JSON chunk and a binary chunk of three float positions. */
function glb(): ArrayBuffer {
  const positions = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]);
  const json = JSON.stringify({
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [{ byteLength: 36 }],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [0, 0, 0],
        max: [1, 1, 0],
      },
    ],
  });
  const jsonBytes = new TextEncoder().encode(json.padEnd(Math.ceil(json.length / 4) * 4, ' '));
  const total = 12 + 8 + jsonBytes.length + 8 + 36;
  const out = new DataView(new ArrayBuffer(total));
  out.setUint32(0, 0x46546c67, true);
  out.setUint32(4, 2, true);
  out.setUint32(8, total, true);
  out.setUint32(12, jsonBytes.length, true);
  out.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(out.buffer, 20, jsonBytes.length).set(jsonBytes);
  out.setUint32(20 + jsonBytes.length, 36, true);
  out.setUint32(24 + jsonBytes.length, 0x004e4942, true);
  new Uint8Array(out.buffer, 28 + jsonBytes.length, 36).set(new Uint8Array(positions.buffer));
  return out.buffer;
}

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

  it('turns a 3MF and a GLB into meshes', async () => {
    for (const [format, data] of [
      ['3mf', threeMf()],
      ['glb', glb()],
    ] as const) {
      let meshes = 0;
      (await parseModel(format, data)).traverse((o) => (meshes += o instanceof Mesh ? 1 : 0));
      expect(meshes, format).toBe(1);
    }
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
