import * as THREE from 'three';
import { World, TICKS_PER_SECOND } from './sim/world';
import { tileAt, tileSlope, isBuildable } from './sim/terrain';
import { Stage } from './render/stage';
import { CameraRig } from './render/camera';
import { InputController } from './render/input';
import { TerrainView } from './render/terrainView';
import { detectQuality } from './render/quality';
import { Hud } from './ui/hud';
import { T } from './data/metinler';

const params = new URLSearchParams(location.search);
let debug = params.has('debug');

/** Yeni harita için tohum. Simülasyonun dışında olduğu için tarayıcının rastgele üreteci kullanılabilir. */
const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;

const quality = detectQuality();
const stage = new Stage(document.getElementById('game')!, quality);
const rig = new CameraRig();
const input = new InputController(stage.renderer.domElement, rig);

let world: World;
let view: TerrainView | null = null;

function loadWorld(seed: number): void {
  world = new World(seed);
  if (view) {
    stage.scene.remove(view.group);
    view.dispose();
  }
  view = new TerrainView(world.terrain);
  stage.scene.add(view.group);
  stage.fitSunToMap(world.terrain.size);
  rig.setMapSize(world.terrain.size);
  hud.setSeed(seed);
  const url = new URL(location.href);
  url.searchParams.set('harita', String(seed));
  history.replaceState(null, '', url);
}

const hud = new Hud(document.getElementById('hud')!, {
  rotateLeft: () => rig.rotateStep(-1),
  rotateRight: () => rig.rotateStep(1),
  zoomIn: () => rig.zoomBy(0.7),
  zoomOut: () => rig.zoomBy(1.4),
  newMap: () => loadWorld(randomSeed()),
});

function resize(): void {
  const w = window.innerWidth, h = window.innerHeight;
  stage.resize(w, h);
  rig.setAspect(w / h);
}
window.addEventListener('resize', resize);
window.addEventListener('keydown', (e) => { if (e.key === '`') debug = !debug; });

loadWorld(Number(params.get('harita')) || randomSeed());
resize();

// Oyun döngüsü: simülasyon sabit aralıklarla (tik), görüntü her karede.
const TICK = 1 / TICKS_PER_SECOND;
let acc = 0;
let last = performance.now();
let fpsFrames = 0, fpsTime = 0, fps = 0;
const raycaster = new THREE.Raycaster();

stage.renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;

  acc += dt;
  while (acc >= TICK) {
    world.step();
    acc -= TICK;
  }

  input.update(dt);
  rig.update(dt);
  view!.update(now / 1000);

  // Fare altındaki kare
  let tileInfo = '';
  if (input.hover && view) {
    raycaster.setFromCamera(input.hover, rig.camera);
    const hit = raycaster.intersectObject(view.surface, false)[0];
    if (hit) {
      const t = world.terrain;
      const i = Math.min(t.size - 1, Math.floor(hit.point.x));
      const j = Math.min(t.size - 1, Math.floor(hit.point.z));
      view.setHover({ i, j });
      tileInfo = `kare ${i},${j}  ${T.kare[tileAt(t, i, j)]}  eğim ${tileSlope(t, i, j).toFixed(2)}  ${isBuildable(t, i, j) ? 'kurulabilir' : '—'}`;
    } else view.setHover(null);
  } else view?.setHover(null);

  stage.renderer.render(stage.scene, rig.camera);

  fpsFrames++; fpsTime += dt;
  if (fpsTime >= 0.5) { fps = fpsFrames / fpsTime; fpsFrames = 0; fpsTime = 0; }
  if (debug) {
    const info = stage.renderer.info.render;
    hud.setDebug(`FPS ${fps.toFixed(0)}  çizim ${info.calls}  üçgen ${(info.triangles / 1000).toFixed(1)}k\ntik ${world.tick}  ağaç ${world.terrain.trees.length}\n${tileInfo}`);
  } else hud.setDebug(null);
});
