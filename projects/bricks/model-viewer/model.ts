import { Group, Mesh, MeshStandardMaterial, type BufferGeometry, type Object3D } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { ThreeMFLoader } from 'three/examples/jsm/loaders/3MFLoader.js';

export const MODEL_FORMATS = ['stl', '3mf', 'glb'] as const;
export type ModelFormat = (typeof MODEL_FORMATS)[number];

/** The model format a file name or URL names by its extension; undefined when it is none of STL, 3MF, GLB. */
export function modelFormat(name: string): ModelFormat | undefined {
  const ext = name.split(/[?#]/)[0].split('.').pop()?.toLowerCase();
  return MODEL_FORMATS.find((f) => f === ext);
}

function meshCount(model: Object3D): number {
  let n = 0;
  model.traverse((o) => {
    const geometry = (o as Mesh).geometry as BufferGeometry | undefined;
    if (o instanceof Mesh && (geometry?.getAttribute('position')?.count ?? 0) > 0) n++;
  });
  return n;
}

/** Parses a model file into a three.js object; rejects a file that does not parse or holds no geometry. */
export async function parseModel(format: ModelFormat, data: ArrayBuffer): Promise<Object3D> {
  let model: Object3D;
  if (format === 'stl') {
    const geometry = new STLLoader().parse(data);
    model = new Group().add(new Mesh(geometry, new MeshStandardMaterial()));
  } else if (format === '3mf') {
    model = new ThreeMFLoader().parse(data);
  } else {
    model = (await new GLTFLoader().parseAsync(data, '')).scene;
  }
  if (!meshCount(model)) throw new Error(`The ${format.toUpperCase()} file holds no model.`);
  return model;
}

export interface OrbitMove {
  /** Around the vertical axis: -1 left, 1 right. */
  readonly turn: number;
  /** Up or down: -1 up, 1 down. */
  readonly tilt: number;
  /** 1 closer, -1 farther. */
  readonly zoom: number;
}

/** What a key does to the view: an orbit move, a reset, or nothing. */
export function orbitStep(key: string): OrbitMove | 'reset' | undefined {
  const moves: Record<string, OrbitMove> = {
    ArrowLeft: { turn: -1, tilt: 0, zoom: 0 },
    ArrowRight: { turn: 1, tilt: 0, zoom: 0 },
    ArrowUp: { turn: 0, tilt: -1, zoom: 0 },
    ArrowDown: { turn: 0, tilt: 1, zoom: 0 },
    '+': { turn: 0, tilt: 0, zoom: 1 },
    '=': { turn: 0, tilt: 0, zoom: 1 },
    '-': { turn: 0, tilt: 0, zoom: -1 },
  };
  if (key === '0' || key === 'Home') return 'reset';
  return moves[key];
}
