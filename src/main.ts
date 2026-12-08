import * as THREE from 'three';
import { World, TICKS_PER_SECOND } from './sim/world';
import { tileAt, tileSlope, isBuildable } from './sim/terrain';
import { Stage } from './render/stage';
import { CameraRig } from './render/camera';
import { InputController } from './render/input';
import { TerrainView } from './render/terrainView';
import { CityView } from './render/cityView';
import { BuildingView } from './render/buildingView';
import { CarView } from './render/carView';
import { JunctionView } from './render/junctionView';
import { detectQuality } from './render/quality';
import { Hud } from './ui/hud';
import { ToolController, type ToolId } from './ui/tools';
import { T } from './data/metinler';

const params = new URLSearchParams(location.search);
let debug = params.has('debug');

/** Yeni harita için tohum. Simülasyonun dışında olduğu için tarayıcının rastgele üreteci kullanılabilir. */
const randomSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000;

const quality = detectQuality();
const stage = new Stage(document.getElementById('game')!, quality);
const rig = new CameraRig();
const input = new InputController(stage.renderer.domElement, rig);
const raycaster = new THREE.Raycaster();

let world: World;
let terrainView: TerrainView;
let cityView: CityView;
let buildingView: BuildingView;
let carView: CarView;
let junctionView: JunctionView;

function pickTile(ndc: THREE.Vector2) {
  raycaster.setFromCamera(ndc, rig.camera);
  return terrainView.pick(raycaster);
}

const tools = new ToolController(() => world, () => cityView, pickTile, () => {});
input.tool = tools;

function loadWorld(seed: number): void {
  if (terrainView) {
    for (const v of [terrainView, cityView, buildingView, junctionView]) { stage.scene.remove(v.group); v.dispose(); }
    stage.scene.remove(carView.group);
    carView.dispose();
  }
  world = new World(seed);
  world.traffic.maxCars = quality.isTouch ? 150 : 300;
  world.traffic.maxWalkers = quality.isTouch ? 100 : 200;
  terrainView = new TerrainView(world.terrain);
  cityView = new CityView(world);
  cityView.setTrafficVisible(trafficMode);
  buildingView = new BuildingView(world);
  carView = new CarView(world, world.traffic.maxCars, world.traffic.maxWalkers);
  junctionView = new JunctionView(world);
  stage.scene.add(terrainView.group, cityView.group, buildingView.group, carView.group, junctionView.group);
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
  selectTool: (t: ToolId) => { tools.tool = t; hud.setTool(t); },
  selectRoad: (r: number) => { tools.roadType = r; hud.setRoad(r); },
  selectJunction: (r: number) => { tools.junctionType = r; hud.setJunction(r); },
  toggleTraffic: () => { trafficMode = !trafficMode; cityView.setTrafficVisible(trafficMode); hud.setTrafficMode(trafficMode); },
});
let trafficMode = false;
hud.setRoad(1);
hud.setJunction(1);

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
let fpsFrames = 0, fpsTime = 0, fps = 0, statsTime = 0;

stage.renderer.setAnimationLoop((now: number) => {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  const time = now / 1000;

  acc += dt;
  while (acc >= TICK) {
    world.step();
    acc -= TICK;
  }

  input.update(dt);
  rig.update(dt);
  terrainView.update(time);
  terrainView.syncTerrain(world.version.terrain);
  terrainView.syncTrees(world.version.trees);
  junctionView.update();
  cityView.update();
  buildingView.update(time);
  carView.update(acc / TICK, TICK);

  // Fare altındaki kare
  let tileInfo = '';
  const tile = input.hover ? pickTile(input.hover) : null;
  terrainView.setHover(tile);
  if (tile) {
    const t = world.terrain;
    tileInfo = `kare ${tile.i},${tile.j}  ${T.kare[tileAt(t, tile.i, tile.j)]}  eğim ${tileSlope(t, tile.i, tile.j).toFixed(2)}  ${isBuildable(t, tile.i, tile.j) ? 'kurulabilir' : '—'}`;
  }

  stage.renderer.render(stage.scene, rig.camera);

  statsTime += dt;
  if (statsTime > 0.5) {
    statsTime = 0;
    hud.setStats(world.population, world.demand, world.traffic.score, world.traffic.cars.length);
    cityView.updateTraffic();
  }

  fpsFrames++; fpsTime += dt;
  if (fpsTime >= 0.5) { fps = fpsFrames / fpsTime; fpsFrames = 0; fpsTime = 0; }
  if (debug) {
    const info = stage.renderer.info.render;
    hud.setDebug(`FPS ${fps.toFixed(0)}  çizim ${info.calls}  üçgen ${(info.triangles / 1000).toFixed(1)}k\ntik ${world.tick}  bina ${world.buildings.size}  araç ${world.traffic.cars.length}  yaya ${world.traffic.walkers.length}  gecikme x${world.traffic.delayRatio.toFixed(2)}  iş ${world.jobs}\n${tileInfo}`);
  } else hud.setDebug(null);
});

// Geliştirme ve otomatik test için: konsoldan erişim.
(window as unknown as Record<string, unknown>).oyun = {
  get world() { return world; },
  rig,
  tools,
  /** Bir karenin ekrandaki konumu (piksel). */
  screenOf(i: number, j: number) {
    const v = new THREE.Vector3(i + 0.5, world.terrain.heights[j * (world.size + 1) + i], j + 0.5).project(rig.camera);
    return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
  },
};
