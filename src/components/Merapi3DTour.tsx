import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  DoorOpen,
  Eye,
  Layers,
  RotateCcw,
  Volume2,
} from 'lucide-react';

export type TourEra = 'pre2006' | 'post2006' | '2010' | 'present';
export type CameraPresetId = 'overview' | 'portal' | 'doors' | 'bathroom' | 'merapi';

interface Merapi3DTourProps {
  externalEraRequest?: 'present' | '2006' | '2010' | 'cutaway' | null;
  onPlayAudioForHotspot?: (trackId: string) => void;
}

interface HotspotInfo {
  id: string;
  title: string;
  eraNote: string;
  description: string;
  preset: CameraPresetId;
  position: [number, number, number];
  audioTrackId: string;
}

const HOTSPOTS: HotspotInfo[] = [
  {
    id: 'door-outer',
    title: 'Outer Steel Blast Door (Door 1)',
    eraNote: '2003 Structural Shield',
    description:
      'Heavy steel-plated outer door engineered to deflect lateral pyroclastic blast waves. During the June 14, 2006 surge, scorching ash packed tightly against its frame and seeped through hinge tolerances.',
    preset: 'doors',
    position: [0, 1.35, 2.35],
    audioTrackId: 'track-2',
  },
  {
    id: 'door-inner',
    title: 'Second Iron Door (Door 2)',
    eraNote: 'June 16, 2006 · 07:15 WIB',
    description:
      'An airlock vestibule separates the outer door from this inner iron door. After two days of water cooling through 300°C debris, SAR teams forced open this second door and discovered Sarjono near the threshold at 7:15 AM WIB.',
    preset: 'doors',
    position: [0, 1.35, 0.75],
    audioTrackId: 'track-3',
  },
  {
    id: 'bathroom-tank',
    title: 'Interior Bathroom & Brick Water Tank',
    eraNote: 'June 16, 2006 · 07:50 WIB',
    description:
      'Tiled interior bathroom housing a brick water reservoir (bak mandi). As trapped heat rose inside the sealed vault, volunteer Sudarwanto (Kenteng) climbed into the tank for relief; rescuers recovered him here at 7:50 AM WIB.',
    preset: 'bathroom',
    position: [-1.25, 1.05, -2.05],
    audioTrackId: 'track-3',
  },
  {
    id: 'terrace-sign',
    title: 'Memorial Terrace & Merapi Sightline',
    eraNote: 'Post-2010 Preservation',
    description:
      'Flanked by Javanese brick pillars and stone retaining masonry, the upper terrace looks straight up the southern slope toward Mount Merapi’s summit 4.5 km away. In November 2010, 4 meters of volcanic sand reached this parapet.',
    preset: 'overview',
    position: [0, 3.8, 0.2],
    audioTrackId: 'track-4',
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  overview: {
    label: 'Overview & Merapi',
    pos: [0.5, 6.2, 16.5],
    target: [0, 2.2, -4],
  },
  portal: {
    label: 'Entrance Steps',
    pos: [2.8, 2.6, 8.6],
    target: [0, 1.4, 1.6],
  },
  doors: {
    label: 'Double Iron Doors',
    pos: [1.5, 2.4, 4.8],
    target: [0, 1.15, 1.3],
  },
  bathroom: {
    label: 'Interior Bathroom',
    pos: [1.4, 3.3, -0.35],
    target: [-1.15, 0.9, -2.0],
  },
  merapi: {
    label: 'Merapi & Kali Gendol',
    pos: [14, 9.5, 19],
    target: [0, 5.5, -26],
  },
};

const ERA_DETAILS: Record<
  TourEra,
  {
    label: string;
    years: string;
    summary: string;
    skyColor: number;
    fogColor: number;
    fogDensity: number;
    keyColor: number;
    keyIntensity: number;
  }
> = {
  pre2006: {
    label: 'Pre-2006 Shelter',
    years: '2005 Inauguration',
    summary:
      'Clean reinforced concrete emergency shelter, freshly painted blast doors, and active observation terrace overlooking green Merapi slopes.',
    skyColor: 0xbfd9ea,
    fogColor: 0xcbdde9,
    fogDensity: 0.008,
    keyColor: 0xfff5e4,
    keyIntensity: 2.3,
  },
  post2006: {
    label: 'Post-2006 Surge',
    years: 'June 14–16, 2006',
    summary:
      'Incandescent wedhus gembel ash and 300°C volcanic sand piled across the entrance portal and Kali Gendol gorge while SAR teams excavated the doors.',
    skyColor: 0x6f6259,
    fogColor: 0x77685e,
    fogDensity: 0.017,
    keyColor: 0xffb37a,
    keyIntensity: 1.75,
  },
  '2010': {
    label: '2010 Deep Burial',
    years: 'Nov 2010 Eruption',
    summary:
      'Roughly 4 meters of pyroclastic sand, tephra, and boulders buried the entire concrete chamber and steps up to the upper retaining parapet.',
    skyColor: 0x5c5855,
    fogColor: 0x68635f,
    fogDensity: 0.02,
    keyColor: 0xe6cbb3,
    keyIntensity: 1.5,
  },
  present: {
    label: 'Present Memorial',
    years: 'Post-2010 – Today',
    summary:
      'Excavated and permanently decommissioned as a shelter. Framed by memorial brick pillars and the Bunker Kaliadem sign beneath Merapi’s smoking cone.',
    skyColor: 0x87b7de,
    fogColor: 0xb7d1e4,
    fogDensity: 0.0075,
    keyColor: 0xfff4e0,
    keyIntensity: 2.4,
  },
};

function createConcreteTexture(sootAmount = 0): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = sootAmount > 0.3 ? '#6c6862' : '#a8a49c';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = Math.random() * 3 + 0.5;
    const shade = Math.floor(115 + Math.random() * 75 - sootAmount * 45);
    ctx.fillStyle = `rgba(${shade}, ${shade - 3}, ${shade - 6}, 0.28)`;
    ctx.fillRect(x, y, r, r);
  }
  // subtle formwork seams
  ctx.strokeStyle = 'rgba(55, 50, 45, 0.2)';
  ctx.lineWidth = 2;
  for (let y = 64; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createStoneMasonryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d6d3cd';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 8;
  const cw = 512 / cols;
  const ch = 512 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + (r % 2 === 0 ? 4 : -6) + (Math.random() * 6 - 3);
      const y = r * ch + 4;
      const w = cw - 10;
      const h = ch - 10;
      const v = 30 + Math.floor(Math.random() * 28);
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 4})`;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 8);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  return tex;
}

function createTileBathroomTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cfcac0';
  ctx.fillRect(0, 0, 512, 512);

  const grid = 8;
  const cell = 512 / grid;
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      // Simulate upper missing/heat-damaged plaster as in IMG_1098
      if (r < 2 && (c < 3 || c > 5)) {
        ctx.fillStyle = '#4a4742';
        ctx.fillRect(c * cell + 1, r * cell + 1, cell - 2, cell - 2);
        continue;
      }
      const tint = 205 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 6})`;
      ctx.fillRect(c * cell + 2, r * cell + 2, cell - 4, cell - 4);
      // Thermal soot patches
      if (Math.random() > 0.45) {
        ctx.fillStyle = `rgba(38, 34, 30, ${0.12 + Math.random() * 0.28})`;
        ctx.fillRect(c * cell + 4, r * cell + 4, cell - 8, cell - 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSteelDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#3f3d3b';
  ctx.fillRect(0, 0, 512, 512);

  // Brushed metal & rust streaks
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.65 ? 'rgba(138, 62, 32, 0.2)' : 'rgba(90, 92, 95, 0.25)';
    ctx.fillRect(x, y, 16, 2);
  }
  // Steel reinforcement ribs & rivets
  ctx.strokeStyle = '#252321';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 476);
  ctx.beginPath();
  ctx.moveTo(18, 256);
  ctx.lineTo(494, 256);
  ctx.stroke();

  ctx.fillStyle = '#716b64';
  for (let i = 36; i <= 476; i += 44) {
    for (const ry of [32, 240, 272, 480]) {
      ctx.beginPath();
      ctx.arc(i, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVolcanicSandTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4c4743';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 45 + Math.floor(Math.random() * 65);
    ctx.fillStyle = `rgba(${v + 4}, ${v}, ${v - 3}, 0.45)`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function createSignboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 1024, 192);
  ctx.fillStyle = '#9A3412';
  ctx.font = 'bold 96px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUNKER KALIADEM', 512, 102);
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 3;
  ctx.strokeText('BUNKER KALIADEM', 512, 102);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Reusable math scratchpad outside loop (Zero GC)
const _targetCamPos = new THREE.Vector3();
const _targetCtrlPos = new THREE.Vector3();

export const Merapi3DTour: React.FC<Merapi3DTourProps> = ({
  externalEraRequest,
  onPlayAudioForHotspot,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [era, setEra] = useState<TourEra>('present');
  const [preset, setPreset] = useState<CameraPresetId>('overview');
  const [doorsOpen, setDoorsOpen] = useState<boolean>(false);
  const [cutawayRoof, setCutawayRoof] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotInfo>(HOTSPOTS[0]);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  // Refs synced to Three.js render loop without tearing down canvas
  const stateRef = useRef({
    era: 'present' as TourEra,
    doorsOpen: false,
    cutawayRoof: false,
    transitionActive: false,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    ctrlTargetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
  });

  const requestRenderRef = useRef<() => void>(() => {});
  const onHotspotSelectRef = useRef<(hs: HotspotInfo) => void>(() => {});

  onHotspotSelectRef.current = (hs: HotspotInfo) => {
    setSelectedHotspot(hs);
    triggerCameraPreset(hs.preset);
    if (hs.preset === 'doors' || hs.preset === 'bathroom') {
      setDoorsOpen(true);
    }
    if (hs.preset === 'bathroom') {
      setCutawayRoof(true);
    }
  };

  function triggerCameraPreset(nextPreset: CameraPresetId) {
    setPreset(nextPreset);
    const p = CAMERA_PRESETS[nextPreset];
    stateRef.current.camTargetPos.set(...p.pos);
    stateRef.current.ctrlTargetPos.set(...p.target);
    stateRef.current.transitionActive = true;
    if (nextPreset === 'doors') {
      setDoorsOpen(true);
    }
    if (nextPreset === 'bathroom') {
      setDoorsOpen(true);
      setCutawayRoof(true);
    }
    requestRenderRef.current();
  }

  // Handle external jumps from Chronicle or Timeline
  useEffect(() => {
    if (!externalEraRequest) return;
    if (externalEraRequest === '2006') {
      setEra('post2006');
      setCutawayRoof(false);
      triggerCameraPreset('portal');
    } else if (externalEraRequest === '2010') {
      setEra('2010');
      setCutawayRoof(false);
      triggerCameraPreset('overview');
    } else if (externalEraRequest === 'cutaway') {
      setEra('present');
      triggerCameraPreset('bathroom');
    } else {
      setEra('present');
      setCutawayRoof(false);
      triggerCameraPreset('overview');
    }
  }, [externalEraRequest]);

  // Sync React controls to mutable ref
  useEffect(() => {
    stateRef.current.era = era;
    stateRef.current.doorsOpen = doorsOpen;
    stateRef.current.cutawayRoof = cutawayRoof;
    requestRenderRef.current();
  }, [era, doorsOpen, cutawayRoof]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software-WebGL probe
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || 1000;
    const height = container.clientHeight || 620;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    // 2. Scene, Camera, Environment
    const scene = new THREE.Scene();
    const initialCfg = ERA_DETAILS.present;
    scene.background = new THREE.Color(initialCfg.skyColor);
    scene.fog = new THREE.FogExp2(initialCfg.fogColor, initialCfg.fogDensity);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 240);
    camera.position.set(...CAMERA_PRESETS.overview.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 1.6;
    controls.maxDistance = 44;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    controls.addEventListener('start', () => {
      stateRef.current.transitionActive = false;
    });

    // 3. Lighting Rig (Warm key + Cool Hemisphere + Interior Chamber Lamp)
    const hemiLight = new THREE.HemisphereLight(0xcbe1f2, 0x564d44, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialCfg.keyColor, initialCfg.keyIntensity);
    keyLight.position.set(16, 24, 18);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 70;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9e8f5, 0.55);
    rimLight.position.set(-14, 12, -20);
    scene.add(rimLight);

    const interiorLight = new THREE.PointLight(0xffddb0, 2.2, 10, 1.8);
    interiorLight.position.set(-0.6, 2.15, -1.5);
    scene.add(interiorLight);

    // 4. Procedural Textures
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const concreteTex = createConcreteTexture(0.15);
    concreteTex.anisotropy = maxAniso;
    const masonryTex = createStoneMasonryTexture();
    masonryTex.anisotropy = maxAniso;
    const tileTex = createTileBathroomTexture();
    tileTex.anisotropy = maxAniso;
    const steelTex = createSteelDoorTexture();
    steelTex.anisotropy = maxAniso;
    const sandTex = createVolcanicSandTexture();
    sandTex.anisotropy = maxAniso;
    const signTex = createSignboardTexture();
    signTex.anisotropy = maxAniso;

    const concreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.88,
      metalness: 0.04,
      color: 0xd0ccc4,
    });
    const darkConcreteMat = new THREE.MeshStandardMaterial({
      map: concreteTex,
      roughness: 0.92,
      metalness: 0.05,
      color: 0x7a7670,
    });
    const masonryMat = new THREE.MeshStandardMaterial({
      map: masonryTex,
      roughness: 0.82,
      metalness: 0.05,
    });
    const tileMat = new THREE.MeshStandardMaterial({
      map: tileTex,
      roughness: 0.32,
      metalness: 0.05,
    });
    const steelDoorMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      roughness: 0.42,
      metalness: 0.78,
      color: 0x8e8984,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0x9a3d22,
      roughness: 0.84,
      metalness: 0.04,
    });
    const railGreenMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.45,
      metalness: 0.45,
    });
    const railBlueMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.45,
      metalness: 0.45,
    });
    const waterTankBrickMat = new THREE.MeshStandardMaterial({
      color: 0x5c362e,
      roughness: 0.88,
      metalness: 0.02,
    });
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a4c,
      roughness: 0.12,
      metalness: 0.05,
      transparent: true,
      opacity: 0.82,
    });

    // 5. Extended Volcanic Terrain (No floating box!)
    const terrainGeo = new THREE.PlaneGeometry(180, 180, 72, 72);
    terrainGeo.rotateX(-Math.PI / 2);
    const tPos = terrainGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const vx = tPos.getX(i);
      const vz = tPos.getZ(i);
      // Keep courtyard & approach plaza relatively flat
      const distCenter = Math.hypot(vx, vz - 3);
      let y = 0;
      if (vz < -4) {
        // Gentle upward slope behind bunker toward Merapi
        y += Math.min(8, (-vz - 4) * 0.11);
      }
      if (Math.abs(vx) > 6 || vz > 8) {
        y += Math.sin(vx * 0.14) * Math.cos(vz * 0.12) * 0.75;
      }
      if (distCenter < 5.5) {
        y *= Math.max(0, (distCenter - 3.5) / 2.0);
      }
      // Carve Kali Gendol channel along right flank
      if (vx > 11 && vx < 24) {
        y -= Math.sin(((vx - 11) / 13) * Math.PI) * 1.6;
      }
      tPos.setY(i, y);
    }
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      map: sandTex,
      roughness: 0.95,
      metalness: 0.02,
      color: 0x8e867c,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // 6. Mount Merapi Stratovolcano Group (Background Summit ~4.5km north)
    const merapiGroup = new THREE.Group();
    const coneGeo = new THREE.ConeGeometry(42, 28, 64, 24, true);
    const cPos = coneGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const z = cPos.getZ(i);
      const angle = Math.atan2(z, x);
      const heightRatio = (y + 14) / 28;
      // Truncated crater rim + radial erosion ridges
      let ny = y;
      if (heightRatio > 0.92) {
        ny = 14 * 0.92 - (heightRatio - 0.92) * 5;
      }
      const ridge = Math.sin(angle * 7) * 1.4 + Math.cos(angle * 13) * 0.7;
      const factor = 1 + (ridge * (1 - heightRatio * 0.6)) / 24;
      cPos.setXYZ(i, x * factor, ny, z * factor);
    }
    coneGeo.computeVertexNormals();
    const merapiMat = new THREE.MeshStandardMaterial({
      color: 0x45494c,
      roughness: 0.92,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const merapiCone = new THREE.Mesh(coneGeo, merapiMat);
    merapiCone.position.set(0, 14, -66);
    merapiGroup.add(merapiCone);

    // Shoulder ridge on right
    const shoulderGeo = new THREE.ConeGeometry(28, 16, 36, 12);
    const shoulderMesh = new THREE.Mesh(shoulderGeo, merapiMat);
    shoulderMesh.position.set(28, 7.5, -58);
    merapiGroup.add(shoulderMesh);

    // Summit fumarole plume puffs
    const plumeGroup = new THREE.Group();
    const plumeGeo = new THREE.SphereGeometry(2.2, 12, 12);
    const plumeMat = new THREE.MeshStandardMaterial({
      color: 0xf4f4f5,
      roughness: 1,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const plumePuffs: { mesh: THREE.Mesh; offset: number; baseX: number; baseY: number }[] = [];
    for (let i = 0; i < 6; i++) {
      const puff = new THREE.Mesh(plumeGeo, plumeMat);
      const bx = -0.8 + i * 0.9;
      const by = 27.6 + i * 0.85;
      puff.position.set(bx, by, -66 + i * 0.5);
      puff.scale.setScalar(0.8 + i * 0.28);
      plumeGroup.add(puff);
      plumePuffs.push({ mesh: puff, offset: i * 1.1, baseX: bx, baseY: by });
    }
    merapiGroup.add(plumeGroup);
    scene.add(merapiGroup);

    // 7. Instanced Trees & Volcanic Boulders
    const treeCount = 48;
    const treeGeo = new THREE.ConeGeometry(0.95, 3.8, 7);
    treeGeo.translate(0, 1.9, 0);
    const treeMat = new THREE.MeshStandardMaterial({
      color: 0x36532c,
      roughness: 0.9,
    });
    const trees = new THREE.InstancedMesh(treeGeo, treeMat, treeCount);
    trees.castShadow = !isSoftwareGl;
    const dummy = new THREE.Object3D();
    const treeColor = new THREE.Color();
    for (let i = 0; i < treeCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const tx = side * (9 + Math.random() * 24);
      const tz = -10 - Math.random() * 28;
      const s = 0.75 + Math.random() * 0.75;
      dummy.position.set(tx, (-tz - 4) * 0.08, tz);
      dummy.scale.set(s, s * (0.9 + Math.random() * 0.35), s);
      dummy.rotation.y = Math.random() * Math.PI * 2;
      dummy.updateMatrix();
      trees.setMatrixAt(i, dummy.matrix);
      treeColor.setHSL(0.28 + Math.random() * 0.04, 0.35, 0.22 + Math.random() * 0.08);
      trees.setColorAt(i, treeColor);
    }
    trees.computeBoundingSphere();
    scene.add(trees);

    const boulderCount = 34;
    const boulderGeo = new THREE.DodecahedronGeometry(0.65, 1);
    const boulderMat = new THREE.MeshStandardMaterial({
      color: 0x4b4844,
      roughness: 0.94,
    });
    const boulders = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderCount);
    boulders.castShadow = !isSoftwareGl;
    for (let i = 0; i < boulderCount; i++) {
      const bx = (Math.random() - 0.5) * 34;
      const bz = 5 + Math.random() * 14;
      if (Math.abs(bx) < 4.5 && bz < 9) {
        dummy.position.set(bx + 7, 0.25, bz);
      } else {
        dummy.position.set(bx, 0.25, bz);
      }
      const s = 0.45 + Math.random() * 0.95;
      dummy.scale.set(s * 1.2, s * 0.8, s);
      dummy.rotation.set(Math.random(), Math.random(), Math.random());
      dummy.updateMatrix();
      boulders.setMatrixAt(i, dummy.matrix);
    }
    boulders.computeBoundingSphere();
    scene.add(boulders);

    // 8. Bunker Kaliadem Complex (Composite Multi-Part Group)
    const bunkerGroup = new THREE.Group();
    scene.add(bunkerGroup);

    // 8a. Entrance Concrete Steps & Floor Slab
    for (let s = 0; s < 4; s++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(6.8 - s * 0.35, 0.22, 0.55),
        concreteMat
      );
      step.position.set(0, 0.11 + (3 - s) * 0.16, 4.9 - s * 0.52);
      step.castShadow = true;
      step.receiveShadow = true;
      bunkerGroup.add(step);
    }

    // Bunker Interior Floor (recessed slightly)
    const chamberFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.2, 6.6),
      darkConcreteMat
    );
    chamberFloor.position.set(0, -0.05, -0.3);
    chamberFloor.receiveShadow = true;
    bunkerGroup.add(chamberFloor);

    // 8b. Angled Concrete Wing-Walls (matching IMG_1096)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(3.2, 0);
    wingShape.lineTo(3.2, 2.3);
    wingShape.lineTo(1.2, 2.3);
    wingShape.lineTo(0, 0.55);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 1.6,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.05,
      bevelSegments: 2,
    });
    const leftWing = new THREE.Mesh(wingGeo, concreteMat);
    leftWing.rotation.y = Math.PI / 2;
    leftWing.position.set(-4.35, 0, 5.2);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    bunkerGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, concreteMat);
    rightWing.rotation.y = Math.PI / 2;
    rightWing.position.set(2.75, 0, 5.2);
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    bunkerGroup.add(rightWing);

    // 8c. Bunker Vault Walls & Arched Portal Facade
    const portalHeader = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.85, 0.65),
      concreteMat
    );
    portalHeader.position.set(0, 2.35, 2.45);
    portalHeader.castShadow = true;
    portalHeader.receiveShadow = true;
    bunkerGroup.add(portalHeader);

    const portalLeftPillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.1, 0.65),
      concreteMat
    );
    portalLeftPillar.position.set(-2.15, 1.05, 2.45);
    portalLeftPillar.castShadow = true;
    bunkerGroup.add(portalLeftPillar);

    const portalRightPillar = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 2.1, 0.65),
      concreteMat
    );
    portalRightPillar.position.set(2.15, 1.05, 2.45);
    portalRightPillar.castShadow = true;
    bunkerGroup.add(portalRightPillar);

    // Outer Vault Side Walls & Back Wall
    const leftVaultWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.6, 6.2),
      concreteMat
    );
    leftVaultWall.position.set(-2.6, 1.3, -0.5);
    leftVaultWall.receiveShadow = true;
    bunkerGroup.add(leftVaultWall);

    const rightVaultWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 2.6, 6.2),
      concreteMat
    );
    rightVaultWall.position.set(2.6, 1.3, -0.5);
    rightVaultWall.receiveShadow = true;
    bunkerGroup.add(rightVaultWall);

    const backVaultWall = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 2.6, 0.45),
      concreteMat
    );
    backVaultWall.position.set(0, 1.3, -3.4);
    backVaultWall.receiveShadow = true;
    bunkerGroup.add(backVaultWall);

    // Inner Airlock Partition Wall (at z = 0.75) holding Second Iron Door
    const innerLeftWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.45, 0.32),
      darkConcreteMat
    );
    innerLeftWall.position.set(-1.55, 1.22, 0.75);
    bunkerGroup.add(innerLeftWall);

    const innerRightWall = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.45, 0.32),
      darkConcreteMat
    );
    innerRightWall.position.set(1.55, 1.22, 0.75);
    bunkerGroup.add(innerRightWall);

    const innerTopHeader = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.55, 0.32),
      darkConcreteMat
    );
    innerTopHeader.position.set(0, 2.18, 0.75);
    bunkerGroup.add(innerTopHeader);

    // 8d. DOUBLE-LAYERED IRON BLAST DOORS (Animated hinge pivots)
    const outerDoorPivot = new THREE.Group();
    outerDoorPivot.position.set(-0.68, 0.05, 2.38);
    const outerDoorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 1.92, 0.1),
      steelDoorMat
    );
    outerDoorLeaf.position.set(0.68, 0.96, 0);
    outerDoorLeaf.castShadow = true;
    // Steel handle bar on outer door
    const handleBar1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.9, roughness: 0.25 })
    );
    handleBar1.position.set(1.18, 0.96, 0.08);
    outerDoorPivot.add(outerDoorLeaf, handleBar1);
    bunkerGroup.add(outerDoorPivot);

    const innerDoorPivot = new THREE.Group();
    innerDoorPivot.position.set(-0.65, 0.05, 0.78);
    const innerDoorLeaf = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.88, 0.1),
      steelDoorMat
    );
    innerDoorLeaf.position.set(0.65, 0.94, 0);
    innerDoorLeaf.castShadow = true;
    const handleBar2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.03, 0.34, 8),
      new THREE.MeshStandardMaterial({ color: 0x1c1917, metalness: 0.9, roughness: 0.25 })
    );
    handleBar2.position.set(1.12, 0.94, 0.08);
    innerDoorPivot.add(innerDoorLeaf, handleBar2);
    bunkerGroup.add(innerDoorPivot);

    // 8e. INTERIOR TILED BATHROOM & BRICK WATER TANK (matching IMG_1098)
    const bathroomGroup = new THREE.Group();
    // Bathroom Partition Wall (right side of bathroom at x = -0.15)
    const bathPartition = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 2.3, 2.2),
      tileMat
    );
    bathPartition.position.set(-0.15, 1.15, -2.1);
    bathroomGroup.add(bathPartition);

    // Bathroom Tiled Back & Left Wall Panels
    const bathBackTiles = new THREE.Mesh(
      new THREE.PlaneGeometry(2.2, 2.25),
      tileMat
    );
    bathBackTiles.position.set(-1.25, 1.15, -3.14);
    bathroomGroup.add(bathBackTiles);

    const bathLeftTiles = new THREE.Mesh(
      new THREE.PlaneGeometry(2.8, 2.25),
      tileMat
    );
    bathLeftTiles.rotation.y = Math.PI / 2;
    bathLeftTiles.position.set(-2.34, 1.15, -1.75);
    bathroomGroup.add(bathLeftTiles);

    // Brick Water Tank (Bak Mandi) in back-left corner
    const tankWallsGroup = new THREE.Group();
    tankWallsGroup.position.set(-1.68, 0.05, -2.55);

    const tankFront = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.12),
      waterTankBrickMat
    );
    tankFront.position.set(0, 0.425, 0.46);
    const tankRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.85, 0.95),
      waterTankBrickMat
    );
    tankRight.position.set(0.49, 0.425, 0);
    const tankBack = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.12),
      waterTankBrickMat
    );
    tankBack.position.set(0, 0.425, -0.46);
    const tankLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.85, 0.95),
      waterTankBrickMat
    );
    tankLeft.position.set(-0.49, 0.425, 0);

    const tankWater = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.8),
      waterMat
    );
    tankWater.rotation.x = -Math.PI / 2;
    tankWater.position.set(0, 0.62, 0);

    // Small blue plastic bucket on corner rim (faithful detail from IMG_1098!)
    const blueBucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.1, 0.22, 14),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 })
    );
    blueBucket.position.set(0.46, 0.96, 0.36);

    tankWallsGroup.add(tankFront, tankRight, tankBack, tankLeft, tankWater, blueBucket);
    bathroomGroup.add(tankWallsGroup);
    bunkerGroup.add(bathroomGroup);

    // 8f. Removable / Cutaway Roof & Memorial Terrace Group
    const roofAndTerraceGroup = new THREE.Group();

    const concreteRoofSlab = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.45, 6.4),
      concreteMat
    );
    concreteRoofSlab.position.set(0, 2.72, -0.45);
    concreteRoofSlab.castShadow = true;
    concreteRoofSlab.receiveShadow = true;
    roofAndTerraceGroup.add(concreteRoofSlab);

    // Stone Masonry Retaining Terrace Wall (matching IMG_1096 blue/cobble base)
    const terraceMasonry = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 1.05, 1.3),
      masonryMat
    );
    terraceMasonry.position.set(0, 3.45, 1.25);
    terraceMasonry.castShadow = true;
    roofAndTerraceGroup.add(terraceMasonry);

    // Terraced blue accent coping bars
    const terraceCoping = new THREE.Mesh(
      new THREE.BoxGeometry(5.95, 0.14, 1.4),
      railBlueMat
    );
    terraceCoping.position.set(0, 4.0, 1.25);
    roofAndTerraceGroup.add(terraceCoping);

    // "BUNKER KALIADEM" Monument Signboard
    const signMat = new THREE.MeshStandardMaterial({
      map: signTex,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
      roughness: 0.55,
    });
    const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.96), signMat);
    signMesh.position.set(0, 4.5, 1.65);
    roofAndTerraceGroup.add(signMesh);

    // Flanking Javanese Brick Pillars & Railings (Present Day Memorial)
    const memorialPillarsGroup = new THREE.Group();
    for (const side of [-1, 1]) {
      const px = side * 4.05;
      const pillarCol = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 2.3, 0.62),
        brickMat
      );
      pillarCol.position.set(px, 3.25, 2.8);
      pillarCol.castShadow = true;

      const pillarCap = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.48, 4),
        railBlueMat
      );
      pillarCap.rotation.y = Math.PI / 4;
      pillarCap.position.set(px, 4.64, 2.8);

      const railTop = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 0.1, 0.1),
        railBlueMat
      );
      railTop.position.set(side * 3.1, 3.55, 2.7);

      const railPost1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.15, 0.12),
        railGreenMat
      );
      railPost1.position.set(side * 2.55, 3.0, 2.7);

      const railPost2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.15, 0.12),
        railGreenMat
      );
      railPost2.position.set(side * 3.35, 3.0, 2.7);

      memorialPillarsGroup.add(pillarCol, pillarCap, railTop, railPost1, railPost2);
    }
    roofAndTerraceGroup.add(memorialPillarsGroup);
    bunkerGroup.add(roofAndTerraceGroup);

    // 9. Era-Dynamic Pyroclastic / Volcanic Burial Deposits
    const burial2006Geo = new THREE.ConeGeometry(6.8, 2.4, 24);
    burial2006Geo.scale(1.4, 1, 1.15);
    const burial2006Mat = new THREE.MeshStandardMaterial({
      map: sandTex,
      color: 0x5c4b42,
      emissive: 0x451203,
      emissiveIntensity: 0.35,
      roughness: 0.96,
    });
    const burial2006Mesh = new THREE.Mesh(burial2006Geo, burial2006Mat);
    burial2006Mesh.position.set(0, 0.6, 3.2);
    burial2006Mesh.visible = false;
    scene.add(burial2006Mesh);

    const burial2010Geo = new THREE.BoxGeometry(17, 4.1, 12.5, 16, 4, 16);
    const b10Pos = burial2010Geo.attributes.position;
    for (let i = 0; i < b10Pos.count; i++) {
      const y = b10Pos.getY(i);
      if (y > 1.5) {
        const x = b10Pos.getX(i);
        const z = b10Pos.getZ(i);
        b10Pos.setY(i, y + Math.sin(x * 0.6) * Math.cos(z * 0.6) * 0.35);
      }
    }
    burial2010Geo.computeVertexNormals();
    const burial2010Mat = new THREE.MeshStandardMaterial({
      map: sandTex,
      color: 0x615b55,
      roughness: 0.96,
    });
    const burial2010Mesh = new THREE.Mesh(burial2010Geo, burial2010Mat);
    burial2010Mesh.position.set(0, 1.85, 1.1);
    burial2010Mesh.visible = false;
    scene.add(burial2010Mesh);

    // 10. Interactive 3D Hotspot Markers (Layer 1 for fast raycasting)
    const clickableMeshes: THREE.Mesh[] = [];
    const hotspotRingGeo = new THREE.SphereGeometry(0.18, 16, 16);
    HOTSPOTS.forEach((hs) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x9a3412,
        emissive: 0x9a3412,
        emissiveIntensity: 0.65,
        roughness: 0.3,
      });
      const pin = new THREE.Mesh(hotspotRingGeo, mat);
      pin.position.set(...hs.position);
      pin.layers.enable(1);
      pin.userData.hotspot = hs;
      scene.add(pin);
      clickableMeshes.push(pin);
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();

    let pointerDownX = 0;
    let pointerDownY = 0;
    const onPointerDown = (e: PointerEvent) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moved > 6) return; // Ignore orbit drags
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hs = hits[0].object.userData.hotspot as HotspotInfo | undefined;
        if (hs) {
          onHotspotSelectRef.current(hs);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // 11. Pre-warm shaders (GPU only)
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 12. Paced Render Loop
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function applyEraVisuals(currentEra: TourEra, isCutaway: boolean) {
      const cfg = ERA_DETAILS[currentEra];
      (scene.background as THREE.Color).setHex(cfg.skyColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(cfg.fogColor);
        scene.fog.density = cfg.fogDensity;
      }
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyIntensity;

      const showMemorial = currentEra === 'present';
      memorialPillarsGroup.visible = showMemorial;
      signMesh.visible = showMemorial;
      terraceCoping.visible = showMemorial || currentEra === '2010';
      burial2006Mesh.visible = currentEra === 'post2006' && !isCutaway;
      burial2010Mesh.visible = currentEra === '2010' && !isCutaway;

      // Darken concrete & tile soot for post-2006/present vs pristine pre-2006
      if (currentEra === 'pre2006') {
        concreteMat.color.setHex(0xdedbd4);
        tileMat.color.setHex(0xffffff);
        steelDoorMat.color.setHex(0x6e7378);
      } else if (currentEra === 'post2006') {
        concreteMat.color.setHex(0x7c746c);
        tileMat.color.setHex(0x9a928a);
        steelDoorMat.color.setHex(0x5a453c);
      } else {
        concreteMat.color.setHex(0xbdb8af);
        tileMat.color.setHex(0xd6d1c8);
        steelDoorMat.color.setHex(0x7a6f67);
      }

      // Cutaway roof lift
      roofAndTerraceGroup.visible = !isCutaway;
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const animate = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      applyEraVisuals(st.era, st.cutawayRoof);

      // Animate double iron doors smoothly
      const targetAngle = st.doorsOpen ? -Math.PI * 0.54 : 0;
      outerDoorPivot.rotation.y = THREE.MathUtils.damp(
        outerDoorPivot.rotation.y,
        targetAngle,
        7,
        dt
      );
      innerDoorPivot.rotation.y = THREE.MathUtils.damp(
        innerDoorPivot.rotation.y,
        targetAngle,
        7,
        dt
      );

      // Gentle volcano steam plume drift
      for (const p of plumePuffs) {
        const wave = Math.sin(elapsed * 0.45 + p.offset);
        p.mesh.position.x = p.baseX + wave * 0.85;
        p.mesh.position.y = p.baseY + Math.cos(elapsed * 0.35 + p.offset) * 0.25;
      }

      // Smooth damped camera preset transitions
      if (st.transitionActive) {
        _targetCamPos.copy(st.camTargetPos);
        _targetCtrlPos.copy(st.ctrlTargetPos);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5.5, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrlPos.x, 5.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrlPos.y, 5.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrlPos.z, 5.5, dt);

        if (
          camera.position.distanceTo(_targetCamPos) < 0.04 &&
          controls.target.distanceTo(_targetCtrlPos) < 0.04
        ) {
          st.transitionActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    requestRenderRef.current = () => {
      // Continuous subtle plume loop already running; triggers immediate updates cleanly
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 620;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      envRT.dispose();
      [
        concreteTex,
        masonryTex,
        tileTex,
        steelTex,
        sandTex,
        signTex,
      ].forEach((t) => t.dispose());
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  const currentEraInfo = ERA_DETAILS[era];

  return (
    <section id="virtual-tour" className="border-b border-[#D6CEBE] bg-[#1C1917] text-[#FBF9F5]">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D97706] font-medium mb-2">
              Interactive WebGL Reconstruction
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FBF9F5]">
              3D Virtual Tour of Bunker Kaliadem
            </h2>
          </div>
          <p className="text-sm text-stone-300 max-w-md">
            Orbit freely around the concrete vault, open the double-layered iron doors, step inside the bathroom chamber, or switch historical eras.
          </p>
        </div>
      </div>

      {/* 3D Viewport Container */}
      <div className="relative mx-auto max-w-6xl px-6 pb-12">
        <div className="relative h-[540px] sm:h-[620px] w-full overflow-hidden border border-stone-700 bg-[#23201e]">
          {/* Isolated WebGL Canvas Mount */}
          {!webglUnavailable ? (
            <div
              ref={mountRef}
              className="h-full w-full cursor-grab active:cursor-grabbing"
              aria-label="Interactive 3D reconstruction of Bunker Kaliadem and Mount Merapi"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <img
                src="/assets/aistudio/IMG_1096_18655ce1.jpeg"
                alt="Bunker Kaliadem beneath Mount Merapi"
                className="mb-4 max-h-64 border border-stone-600 object-cover"
                referrerPolicy="no-referrer"
              />
              <p className="font-serif text-xl text-stone-100">
                3D WebGL viewport unavailable on this browser context
              </p>
              <p className="mt-1 text-sm text-stone-400">
                Use the interactive archival photo gallery below to inspect the entrance doors and interior bathroom.
              </p>
            </div>
          )}

          {/* Top-Left Minimal Era Readout (Unobtrusive, No Backdrop Blur over WebGL) */}
          <div className="pointer-events-none absolute top-4 left-4 max-w-sm border border-stone-600/80 bg-[#181615]/90 px-4 py-3 text-left">
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-amber-400 tabular-nums">
              <span>{currentEraInfo.label}</span>
              <span aria-hidden="true">·</span>
              <span>{currentEraInfo.years}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-stone-200">
              {currentEraInfo.summary}
            </p>
          </div>

          {/* Selected Hotspot Annotation Card (Top-Right, compact & dismissible/contextual) */}
          <div className="pointer-events-auto absolute top-4 right-4 hidden md:block w-72 border border-stone-600/80 bg-[#181615]/92 p-4">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-amber-400">
              <span>{selectedHotspot.eraNote}</span>
              <button
                type="button"
                onClick={() => onPlayAudioForHotspot?.(selectedHotspot.audioTrackId)}
                className="inline-flex items-center gap-1 text-stone-300 hover:text-white cursor-pointer"
                title="Listen to audio guide for this point"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Audio</span>
              </button>
            </div>
            <h3 className="mt-1 font-serif text-lg font-semibold text-white">
              {selectedHotspot.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
              {selectedHotspot.description}
            </p>
          </div>

          {/* Collapsible Bottom Control Dock (Zero Center Occlusion, No backdrop-filter) */}
          <div
            className="pointer-events-auto absolute left-1/2 -translate-x-1/2 transition-transform duration-200 ease-out"
            style={{
              bottom: '16px',
              width: 'min(920px, calc(100% - 24px))',
              transform: dockCollapsed
                ? 'translate(-50%, calc(100% - 24px))'
                : 'translate(-50%, 0)',
            }}
          >
            {/* Collapse / Expand Handle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((v) => !v)}
                className="inline-flex items-center gap-1.5 border border-b-0 border-stone-600 bg-[#181615]/95 px-3.5 py-1 text-[11px] font-medium text-stone-200 hover:text-white rounded-t-md cursor-pointer whitespace-nowrap"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Show Tour Controls</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Hide Controls</span>
                  </>
                )}
              </button>
            </div>

            {/* Unified Horizontal Dock */}
            <div className="border border-stone-600 bg-[#181615]/95 p-3 sm:p-3.5 shadow-xl space-y-2.5">
              {/* Row 1: Historical Era Toggle + Architectural Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 mr-1.5 hidden sm:inline">
                    Era:
                  </span>
                  {(
                    [
                      { id: 'pre2006', label: 'Pre-2006 Shelter' },
                      { id: 'post2006', label: 'Post-2006 Surge' },
                      { id: '2010', label: '2010 Burial (4m)' },
                      { id: 'present', label: 'Present Memorial' },
                    ] as { id: TourEra; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEra(item.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        era === item.id
                          ? 'bg-[#9A3412] text-white'
                          : 'bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDoorsOpen((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      doorsOpen
                        ? 'border-amber-500/70 bg-amber-900/40 text-amber-200'
                        : 'border-stone-600 bg-stone-800 text-stone-200 hover:bg-stone-700'
                    }`}
                  >
                    <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{doorsOpen ? 'Close Iron Doors' : 'Open Iron Doors'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCutawayRoof((v) => !v)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      cutawayRoof
                        ? 'border-amber-500/70 bg-amber-900/40 text-amber-200'
                        : 'border-stone-600 bg-stone-800 text-stone-200 hover:bg-stone-700'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{cutawayRoof ? 'Restore Roof' : 'Cutaway Interior'}</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Camera Viewpoint Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-800">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 mr-1.5 hidden sm:inline">
                    Camera:
                  </span>
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => {
                        triggerCameraPreset(pid);
                        const match = HOTSPOTS.find((h) => h.preset === pid);
                        if (match) setSelectedHotspot(match);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        preset === pid
                          ? 'bg-stone-200 text-stone-900 font-medium'
                          : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3 h-3" aria-hidden="true" />
                      <span>{CAMERA_PRESETS[pid].label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEra('present');
                    setDoorsOpen(false);
                    setCutawayRoof(false);
                    triggerCameraPreset('overview');
                  }}
                  className="inline-flex items-center gap-1 text-xs text-stone-400 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  <span>Reset View</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Hotspot Quick-Selector below viewport */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {HOTSPOTS.map((hs) => {
            const active = selectedHotspot.id === hs.id;
            return (
              <button
                key={hs.id}
                type="button"
                onClick={() => onHotspotSelectRef.current(hs)}
                className={`text-left p-3.5 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[#9A3412] bg-[#292524]'
                    : 'border-stone-700 bg-[#181615] hover:border-stone-500'
                }`}
              >
                <p className="font-mono text-[11px] text-amber-400">{hs.eraNote}</p>
                <p className="mt-0.5 font-serif text-base font-medium text-stone-100">
                  {hs.title}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
