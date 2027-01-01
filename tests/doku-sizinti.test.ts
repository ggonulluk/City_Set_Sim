import { describe, expect, it } from 'vitest';
import type * as THREE from 'three';
import { World } from '../src/sim/world';
import { TerrainView } from '../src/render/terrainView';

describe('doku sızıntısı (SORULAR 322)', () => {
  it('arazi kapanınca boya ve su derinliği dokusu bırakılır', () => {
    const v = new TerrainView(new World(7, 32, { flat: true }).terrain) as unknown as { dispose(): void; depthTex: THREE.Texture; paintUni: { uPaint: { value: THREE.Texture } } };
    const birakilan: string[] = [];
    v.depthTex.addEventListener('dispose', () => birakilan.push('su'));
    v.paintUni.uPaint.value.addEventListener('dispose', () => birakilan.push('boya'));
    v.dispose();
    expect(birakilan.sort()).toEqual(['boya', 'su']);
  });
});
