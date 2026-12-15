import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  DoorOpen,
  Eye,
  Flashlight,
  Footprints,
  Layers,
  Orbit,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  create3DBunkerSignGroup,
  createBathroomTileTexture,
  createCleanConcreteTexture,
  createCobbleMasonryTexture,
  createCorrugatedRoofSheetTexture,
  createCorrugatedSteelTextures,
  createFloorTileTextures,
  createFoliageTexture,
  createMerapiSlopeTexture,
  createMottledPlasterTexture,
  createMudSpillTexture,
  createShopBannerTexture,
  createSteelDoorTexture,
  createTimberSidingTexture,
  createVolcanicTerrainTexture,
  createVolcanicTuffTexture,
} from '../three/bunkerTextures';

export type TourEra = 'pre2006' | 'post2006' | '2010' | 'present';
export type ViewMode = 'orbit' | 'pov';
export type CameraPresetId =
  | 'overview'
  | 'shops'
  | 'portal'
  | 'doors'
  | 'interiorHall'
  | 'bathroom'
  | 'tower';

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

const BUNKER_FLOOR_Y = -2.0;

const HOTSPOTS: HotspotInfo[] = [
  {
    id: 'interior-hall-rock',
    title: 'Corrugated Tunnel & Solidified Volcanic Mound',
    eraNote: '2010 Lahar & Tephra Monolith',
    description:
      'Inside the curved corrugated steel vault with caged bulkhead lights and overhead pendant lamp, a massive solidified volcanic block ringed by basalt boulders rests on ash-stained floor tiles—topped with traditional flower offerings.',
    preset: 'interiorHall',
    position: [0, BUNKER_FLOOR_Y + 1.2, -4.8],
    audioTrackId: 'track-4',
  },
  {
    id: 'door-double',
    title: 'Double-Layered Iron Doors & Symmetrical Portal',
    eraNote: 'June 14–16, 2006 · 07:15 WIB',
    description:
      'Symmetrical concrete wing-walls, stepped approach stairs, and dual steel blast doors inside the covered vestibule. During the 2006 surge, scorching sand sealed the exterior frame; Sarjono was found near the inner entrance at 7:15 AM WIB.',
    preset: 'doors',
    position: [0, BUNKER_FLOOR_Y + 1.35, -0.3],
    audioTrackId: 'track-3',
  },
  {
    id: 'bathroom-tank',
    title: 'Interior Tiled Bathroom & Water Tank',
    eraNote: 'June 16, 2006 · 07:50 WIB',
    description:
      'Through the left doorway sits the preserved white-tiled bathroom with its dark brick water tank (bak mandi), dipper bucket, and ceramic toilet. Volunteer Sudarwanto (Kenteng) climbed into this tank seeking relief from the heat.',
    preset: 'bathroom',
    position: [1.75, BUNKER_FLOOR_Y + 1.1, 0.2],
    audioTrackId: 'track-3',
  },
  {
    id: 'observation-tower',
    title: 'Three-Story Observation Tower & Memorial Plaza',
    eraNote: 'Present Memorial Grounds',
    description:
      'Flanking the stepped stone-cobble terrace and 3D Bunker Kaliadem sign, the three-tier brick-and-blue observation tower overlooks the volcanic trail, gazebos, forested foothills, and Mount Merapi 4.5 km north.',
    preset: 'tower',
    position: [9.2, 4.6, 3.4],
    audioTrackId: 'track-1',
  },
];

const CAMERA_PRESETS: Record<
  CameraPresetId,
  {
    label: string;
    pos: [number, number, number];
    target: [number, number, number];
    fov: number;
  }
> = {
  overview: {
    label: 'Symmetrical Overview',
    pos: [0, 12.2, 39.5],
    target: [0, 6.4, -18],
    fov: 52,
  },
  shops: {
    label: 'Gift Shops & Plaza',
    pos: [-6.8, 1.8, 28.5],
    target: [0.5, 0.2, 16.5],
    fov: 48,
  },
  portal: {
    label: 'Entrance Steps',
    pos: [0, 2.8, 12.2],
    target: [0, -0.35, 1.4],
    fov: 46,
  },
  doors: {
    label: 'Double Iron Doors',
    pos: [0.05, -0.65, 2.95],
    target: [0, -1.0, -0.6],
    fov: 52,
  },
  interiorHall: {
    label: 'Inside Hall',
    pos: [0.1, BUNKER_FLOOR_Y + 1.62, -8.3],
    target: [0, BUNKER_FLOOR_Y + 1.05, -0.6],
    fov: 60,
  },
  bathroom: {
    label: 'Bathroom & Tank',
    pos: [1.45, BUNKER_FLOOR_Y + 1.4, -2.5],
    target: [1.95, BUNKER_FLOOR_Y + 0.78, 0.35],
    fov: 56,
  },
  tower: {
    label: 'Tower & Grounds',
    pos: [16.5, 6.4, 18.0],
    target: [3.2, 2.2, 2.5],
    fov: 46,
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
      'Active Sleman Regency emergency shelter prior to the 2006 eruption: clean concrete vault, symmetrical descending stairs, dual iron blast doors, and lush forest slopes.',
    skyColor: 0x7cb8e8,
    fogColor: 0xb8daf2,
    fogDensity: 0.0028,
    keyColor: 0xfff8ea,
    keyIntensity: 2.35,
  },
  post2006: {
    label: 'Post-2006 Surge',
    years: 'June 14–16, 2006',
    summary:
      'Hot 300°C pyroclastic sand and ash piled over the descending stairs and portal while SAR teams excavated and cooled the buried double iron doors.',
    skyColor: 0x6f6157,
    fogColor: 0x77685e,
    fogDensity: 0.0095,
    keyColor: 0xffb37a,
    keyIntensity: 1.8,
  },
  '2010': {
    label: '2010 Deep Burial',
    years: 'Nov 2010 Eruption',
    summary:
      'Roughly 4 meters of volcanic sand, tephra, and boulders filled the sunken staircase and buried the bunker complex up to the upper retaining terrace.',
    skyColor: 0x5c5753,
    fogColor: 0x68625d,
    fogDensity: 0.0115,
    keyColor: 0xe6cbb3,
    keyIntensity: 1.55,
  },
  present: {
    label: 'Present Memorial',
    years: 'Post-2010 – Today',
    summary:
      'Symmetrical excavated memorial buried beneath a volcanic earth mound with clean wing-walls, brick pillars, 4-tier cobble terrace, observation tower, and detailed tunnel.',
    skyColor: 0x4b93d6,
    fogColor: 0xa7cde9,
    fogDensity: 0.0028,
    keyColor: 0xfff6e5,
    keyIntensity: 2.45,
  },
};

function quinticStep(t: number): number {
  const c = THREE.MathUtils.clamp(t, 0, 1);
  return c * c * c * (c * (c * 6 - 15) + 10);
}

// Shared terrain height function so trees, rocks, gazebos, and foreground shops sit flush on ground
function getTerrainHeight(x: number, z: number): number {
  // Exact rectangular pit cutout for the sunken bunker entrance & subterranean hall
  if (Math.abs(x) < 3.05 && z > -9.75 && z < 6.24) {
    if (z > 1.05) {
      const t = (6.24 - z) / 5.19;
      return -t * 2.25;
    }
    return -2.25;
  }

  let y = 0;
  const distPlaza = Math.hypot(x * 0.72, z - 10.5);
  if (z < 2.2) {
    const trailCurve = Math.sin(z * 0.08) * 1.4;
    const baseSlope = Math.max(0, 2.2 - z) * 0.145;
    y = baseSlope + Math.sin((x + trailCurve) * 0.22) * Math.cos(z * 0.16) * 0.42;
  } else if (z > 12.5) {
    // Terraced foreground drop in front of the plaza promenade for the gift shops & warungs
    const dropT = quinticStep((z - 12.5) / 2.6);
    const latFade = Math.abs(x) <= 20 ? 1 : 1 - quinticStep((Math.abs(x) - 20) / 8);
    y = -dropT * 1.85 * latFade;
    if (z > 24.5) {
      y += quinticStep((z - 24.5) / 8.5) * 0.75 * latFade;
    }
  } else if (distPlaza > 12) {
    y = Math.sin(x * 0.11) * Math.cos(z * 0.11) * 0.62;
  }

  if (Math.abs(x) > 14 && z > -16 && z < 16) {
    y += Math.min(2.4, (Math.abs(x) - 14) * 0.17);
  }
  if (z < -24 && Math.abs(x) > 10) {
    y += Math.min(14, (Math.abs(x) - 10) * 0.24 + (-z - 24) * 0.14);
  }
  return y;
}

function getDirtMoundBlend(x: number, z: number): {
  weight: number;
  soilMix: number;
  crestY: number;
  terrainY: number;
} {
  const terrainY = getTerrainHeight(x, z);
  const absX = Math.abs(x);

  // Continuous side banks & shoulder slopes (|x| = 3.18..8.8, z = -14.2..5.75)
  if (absX >= 3.18 && absX <= 8.8 && z >= -14.2 && z <= 5.75) {
    const lateralWeight = absX <= 3.32 ? 1 : quinticStep(1 - (absX - 3.32) / 5.48);
    const frontWeight = z > 4.2 ? quinticStep(1 - (z - 4.2) / 1.55) : 1;
    const backWeight = z < -9.4 ? quinticStep((z + 14.2) / 4.8) : 1;
    const weight = lateralWeight * frontWeight * backWeight;

    const ridgeLift = quinticStep((1.1 - z) / 3.4);
    const noise =
      (Math.sin(x * 0.8 + z * 0.55) * 0.08 + Math.cos(x * 1.55 - z * 1.05) * 0.045) *
      ridgeLift;
    const flankCrest = 0.92 + Math.sin(z * 1.2 + x * 0.9) * 0.04;
    const moundCrest = 2.48 - Math.max(0, (-2.2 - z) * 0.09) + noise;
    const crestY = THREE.MathUtils.lerp(flankCrest, moundCrest, ridgeLift);

    const grassPatch =
      0.5 + 0.5 * Math.sin(x * 0.75 + 0.8) * Math.cos(z * 0.65 - 0.4);
    const soilMix = quinticStep(weight) * (0.42 + 0.44 * (1 - grassPatch * 0.65));
    return { weight, soilMix, crestY, terrainY };
  }

  // Central arched volcanic dirt berm behind the cobble terrace (|x| < 3.18, z = -14.2..-1.24)
  if (absX < 3.18 && z <= -1.24 && z >= -14.2) {
    const frontCore = z > -2.35 ? quinticStep((-1.24 - z) / 1.11) * 0.14 + 0.86 : 1;
    const backWeight = z < -9.4 ? quinticStep((z + 14.2) / 4.8) : 1;
    const weight = frontCore * backWeight;
    const noise =
      Math.sin(x * 0.8 + z * 0.55) * 0.08 + Math.cos(x * 1.55 - z * 1.05) * 0.045;
    const crestY = 2.48 - Math.max(0, (-2.2 - z) * 0.09) + noise;
    const grassPatch =
      0.5 + 0.5 * Math.sin(x * 0.75 + 0.8) * Math.cos(z * 0.65 - 0.4);
    const soilMix = quinticStep(weight) * (0.48 + 0.42 * (1 - grassPatch * 0.6));
    return { weight, soilMix, crestY, terrainY };
  }

  return { weight: 0, soilMix: 0, crestY: terrainY, terrainY };
}

// Height of the sculpted volcanic dirt mound feathered smoothly below surrounding grass at borders
function getDirtMoundHeight(x: number, z: number): number {
  const { weight, crestY, terrainY } = getDirtMoundBlend(x, z);
  if (weight <= 0.001) return terrainY - 0.07;
  const edgeSkirt = terrainY - 0.07 * (1 - weight);
  return Math.max(terrainY - 0.07, edgeSkirt + (crestY - edgeSkirt) * weight);
}

const EYE_HEIGHT = 1.58;

function isPovWalkable(
  x: number,
  z: number,
  currentFloorY: number,
  doorsOpen: boolean
): boolean {
  if (x < -24 || x > 24 || z < -22 || z > 28.5) return false;

  const isUnderground = currentFloorY < -0.28;
  const inPitBox = Math.abs(x) < 3.42 && z > -9.9 && z < 6.32;

  if (inPitBox) {
    // On top of the surface dirt mound behind the terrace when walking outdoors
    if (!isUnderground && z < -1.25) {
      return true;
    }

    // Approaching / descending entrance stairs & sunken courtyard
    if (z >= 4.14 && z <= 6.32 && Math.abs(x) <= 2.28) return true;
    if (z >= 1.35 && z < 4.14 && Math.abs(x) <= 1.46) return true;

    // Central portal & covered vestibule corridor
    if (z >= -0.78 && z < 1.35 && Math.abs(x) <= 0.58) {
      if (!doorsOpen && ((z > 0.66 && z < 1.06) || (z > -0.62 && z < -0.26))) {
        return false;
      }
      return true;
    }

    // Main corrugated barrel-vault subterranean hall (excluding central volcanic monolith)
    if (z >= -9.25 && z < -0.78 && Math.abs(x) <= 2.48) {
      const hitsMonolith = Math.abs(x) < 1.52 && z > -6.68 && z < -3.02;
      return !hitsMonolith;
    }

    // Left bathroom doorway & interior floor (+X when facing exit wall from inside hall)
    if (x >= 1.26 && x <= 2.22 && z >= -0.78 && z <= 0.62) {
      if (x > 1.72 && z > -0.08) return false; // brick water tank
      if (x < 1.62 && z > 0.36) return false; // toilet
      return true;
    }

    // Right empty utility alcove doorway & interior (-X when facing exit wall)
    if (x >= -2.26 && x <= -1.26 && z >= -0.78 && z <= 0.68) {
      return true;
    }

    return false;
  }

  // Promenade guardrail along z = 12.6..13.1 (open only at central terrace stairs |x| <= 1.45)
  if (z >= 12.45 && z <= 13.15 && Math.abs(x) > 1.45 && Math.abs(x) < 19.8) {
    return false;
  }

  // Keep player outside terraced shop footprints (open along central avenue |x| <= 1.55 & sidewalk z >= 20.4)
  if (z >= 14.3 && z <= 20.3 && Math.abs(x) >= 1.8 && Math.abs(x) <= 19.6) {
    return false;
  }

  // Keep player outside observation tower plinth & gazebos on outdoor plaza
  if (Math.hypot(x - 9.2, z - 3.4) < 2.25) return false;
  if (Math.hypot(x - 8.4, z + 10.5) < 1.65) return false;
  if (Math.hypot(x - 12.2, z - 11.2) < 1.65) return false;
  if (Math.hypot(x - 5.6, z - 5.2) < 1.15 && Math.abs(x - 5.6) < 1.2) return false;

  return true;
}

function getPovFloorY(x: number, z: number, currentFloorY: number): number {
  const isUndergroundOrEntering = currentFloorY < -0.22 || (Math.abs(x) <= 2.4 && z >= 4.0 && z <= 6.4);
  if (isUndergroundOrEntering && Math.abs(x) <= 2.55 && z >= -9.5 && z <= 6.32) {
    if (z >= 4.14) {
      const t = THREE.MathUtils.clamp((6.18 - z) / (6.18 - 4.14), 0, 1);
      return -t * 2.0;
    }
    return BUNKER_FLOOR_Y;
  }
  if (z >= 12.6 && z <= 15.6 && Math.abs(x) <= 1.6) {
    const t = quinticStep((z - 12.6) / 3.0);
    return -t * 1.85;
  }
  return getDirtMoundHeight(x, z);
}

const POV_SPAWNS: Record<
  CameraPresetId,
  { pos: [number, number, number]; yaw: number; pitch: number }
> = {
  overview: {
    pos: [0, EYE_HEIGHT, 8.2],
    yaw: 0,
    pitch: -0.14,
  },
  shops: {
    pos: [0, -1.85 + EYE_HEIGHT, 23.2],
    yaw: 0,
    pitch: 0.05,
  },
  portal: {
    pos: [0, EYE_HEIGHT, 7.6],
    yaw: 0,
    pitch: -0.16,
  },
  doors: {
    pos: [0, BUNKER_FLOOR_Y + EYE_HEIGHT, 2.35],
    yaw: 0,
    pitch: -0.02,
  },
  interiorHall: {
    pos: [0, BUNKER_FLOOR_Y + EYE_HEIGHT, -7.8],
    yaw: Math.PI,
    pitch: -0.04,
  },
  bathroom: {
    pos: [1.68, BUNKER_FLOOR_Y + EYE_HEIGHT, -0.35],
    yaw: Math.PI,
    pitch: -0.22,
  },
  tower: {
    pos: [5.4, EYE_HEIGHT, 9.8],
    yaw: -0.58,
    pitch: 0.14,
  },
};

const _targetCamPos = new THREE.Vector3();
const _targetCtrlPos = new THREE.Vector3();
const _povForward = new THREE.Vector3();
const _povRight = new THREE.Vector3();
const _lookDir = new THREE.Vector3();

export const Merapi3DTour: React.FC<Merapi3DTourProps> = ({
  externalEraRequest,
  onPlayAudioForHotspot,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const [era, setEra] = useState<TourEra>('present');
  const [viewMode, setViewMode] = useState<ViewMode>('orbit');
  const [preset, setPreset] = useState<CameraPresetId>('overview');
  const [doorsOpen, setDoorsOpen] = useState<boolean>(true);
  const [cutawayRoof, setCutawayRoof] = useState<boolean>(false);
  const [flashlightOn, setFlashlightOn] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotInfo>(HOTSPOTS[0]);
  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(false);

  const stateRef = useRef({
    era: 'present' as TourEra,
    viewMode: 'orbit' as ViewMode,
    doorsOpen: true,
    cutawayRoof: false,
    flashlightOn: true,
    transitionActive: false,
    camTargetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.pos),
    ctrlTargetPos: new THREE.Vector3(...CAMERA_PRESETS.overview.target),
    targetFov: CAMERA_PRESETS.overview.fov,
    povPos: new THREE.Vector3(...POV_SPAWNS.portal.pos),
    povFloorY: 0,
    povYaw: POV_SPAWNS.portal.yaw,
    povPitch: POV_SPAWNS.portal.pitch,
    joyX: 0,
    joyY: 0,
    keys: {} as Record<string, boolean>,
  });

  const onHotspotSelectRef = useRef<(hs: HotspotInfo) => void>(() => {});
  const syncModeCallbackRef = useRef<(mode: ViewMode, spawnId?: CameraPresetId) => void>(() => {});

  function enterPovMode(spawnId: CameraPresetId = 'portal') {
    const sp = POV_SPAWNS[spawnId] || POV_SPAWNS.portal;
    stateRef.current.viewMode = 'pov';
    stateRef.current.povPos.set(...sp.pos);
    stateRef.current.povFloorY = sp.pos[1] - EYE_HEIGHT;
    stateRef.current.povYaw = sp.yaw;
    stateRef.current.povPitch = sp.pitch;
    stateRef.current.transitionActive = false;
    setCutawayRoof(false);
    if (spawnId === 'doors' || spawnId === 'interiorHall' || spawnId === 'bathroom') {
      setDoorsOpen(true);
    }
    setPreset(spawnId);
    setViewMode('pov');
    syncModeCallbackRef.current('pov', spawnId);
  }

  function exitPovMode(targetPreset: CameraPresetId = 'overview') {
    stateRef.current.viewMode = 'orbit';
    setViewMode('orbit');
    syncModeCallbackRef.current('orbit', targetPreset);
    triggerCameraPreset(targetPreset);
  }

  function triggerCameraPreset(nextPreset: CameraPresetId) {
    setPreset(nextPreset);
    if (stateRef.current.viewMode === 'pov') {
      enterPovMode(nextPreset);
      return;
    }
    const p = CAMERA_PRESETS[nextPreset];
    stateRef.current.camTargetPos.set(...p.pos);
    stateRef.current.ctrlTargetPos.set(...p.target);
    stateRef.current.targetFov = p.fov;
    stateRef.current.transitionActive = true;

    if (nextPreset === 'doors' || nextPreset === 'interiorHall' || nextPreset === 'bathroom') {
      setDoorsOpen(true);
    }
    if (
      nextPreset === 'interiorHall' ||
      nextPreset === 'bathroom' ||
      nextPreset === 'overview' ||
      nextPreset === 'tower'
    ) {
      setCutawayRoof(false);
    }
  }

  onHotspotSelectRef.current = (hs: HotspotInfo) => {
    setSelectedHotspot(hs);
    triggerCameraPreset(hs.preset);
  };

  useEffect(() => {
    if (!externalEraRequest) return;
    if (viewMode === 'pov') {
      setViewMode('orbit');
      syncModeCallbackRef.current('orbit');
    }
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
      triggerCameraPreset('interiorHall');
    } else {
      setEra('present');
      setCutawayRoof(false);
      triggerCameraPreset('overview');
    }
  }, [externalEraRequest]);

  useEffect(() => {
    stateRef.current.era = era;
    stateRef.current.viewMode = viewMode;
    stateRef.current.doorsOpen = doorsOpen;
    stateRef.current.cutawayRoof = cutawayRoof;
    stateRef.current.flashlightOn = flashlightOn;
  }, [era, viewMode, doorsOpen, cutawayRoof, flashlightOn]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
    const height = container.clientHeight || 640;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => e.preventDefault();
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const scene = new THREE.Scene();
    const initCfg = ERA_DETAILS.present;
    scene.background = new THREE.Color(initCfg.skyColor);
    scene.fog = new THREE.FogExp2(initCfg.fogColor, initCfg.fogDensity);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.08, 720);
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    camera.rotation.order = 'YXZ';

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.51;
    controls.minDistance = 1.0;
    controls.maxDistance = 68;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();

    controls.addEventListener('start', () => {
      stateRef.current.transitionActive = false;
    });

    // --- LIGHTING RIG ---
    const hemiLight = new THREE.HemisphereLight(0xd2e7fa, 0x4f463c, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initCfg.keyColor, initCfg.keyIntensity);
    keyLight.position.set(22, 32, 24);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -26;
    keyLight.shadow.camera.right = 26;
    keyLight.shadow.camera.top = 26;
    keyLight.shadow.camera.bottom = -26;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 95;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd9ecfa, 0.42);
    rimLight.position.set(-18, 16, -24);
    scene.add(rimLight);

    // Dim, atmospheric subterranean lighting inside the buried bunker
    const interiorCenterLight = new THREE.PointLight(0xffb974, 0.65, 8.2, 2.0);
    interiorCenterLight.position.set(0, BUNKER_FLOOR_Y + 2.75, -4.6);
    scene.add(interiorCenterLight);

    const interiorRearLight = new THREE.PointLight(0xffcfa0, 0.28, 6.2, 2.0);
    interiorRearLight.position.set(0, BUNKER_FLOOR_Y + 2.35, -7.8);
    scene.add(interiorRearLight);

    const bathroomLampLight = new THREE.PointLight(0xffe1b5, 0.55, 4.2, 2.0);
    bathroomLampLight.position.set(1.75, BUNKER_FLOOR_Y + 2.0, 0.2);
    scene.add(bathroomLampLight);

    const portalDaylightBounce = new THREE.PointLight(0xdbeafe, 0.65, 5.2, 2.0);
    portalDaylightBounce.position.set(0, BUNKER_FLOOR_Y + 1.85, 2.2);
    scene.add(portalDaylightBounce);

    const povHeadlamp = new THREE.SpotLight(0xfff1d6, 0, 18, Math.PI / 4.2, 0.55, 1.35);
    const povHeadlampTarget = new THREE.Object3D();
    scene.add(povHeadlamp, povHeadlampTarget);
    povHeadlamp.target = povHeadlampTarget;

    // --- PROCEDURAL TEXTURES & MATERIALS ---
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const cleanConcreteTex = createCleanConcreteTexture();
    cleanConcreteTex.anisotropy = maxAniso;
    const plasterTex = createMottledPlasterTexture(0.35);
    plasterTex.anisotropy = maxAniso;
    const { map: corrugatedMap, bumpMap: corrugatedBump } = createCorrugatedSteelTextures();
    corrugatedMap.anisotropy = maxAniso;
    corrugatedBump.anisotropy = maxAniso;
    const { map: floorTileMap, roughnessMap: floorTileRough } = createFloorTileTextures();
    floorTileMap.anisotropy = maxAniso;
    floorTileRough.anisotropy = maxAniso;
    const mudSpillTex = createMudSpillTexture();
    mudSpillTex.anisotropy = maxAniso;
    const tuffTex = createVolcanicTuffTexture();
    tuffTex.anisotropy = maxAniso;
    const bathTileTex = createBathroomTileTexture();
    bathTileTex.anisotropy = maxAniso;
    const cobbleTex = createCobbleMasonryTexture();
    cobbleTex.anisotropy = maxAniso;
    const steelTex = createSteelDoorTexture();
    steelTex.anisotropy = maxAniso;
    const terrainTex = createVolcanicTerrainTexture();
    terrainTex.anisotropy = maxAniso;
    const foliageTex = createFoliageTexture();
    foliageTex.anisotropy = maxAniso;
    const merapiSlopeTex = createMerapiSlopeTexture();
    merapiSlopeTex.anisotropy = maxAniso;
    const roofRustTex = createCorrugatedRoofSheetTexture('rust');
    roofRustTex.anisotropy = maxAniso;
    const roofZincTex = createCorrugatedRoofSheetTexture('zinc');
    roofZincTex.anisotropy = maxAniso;
    const roofPatchTex = createCorrugatedRoofSheetTexture('patched');
    roofPatchTex.anisotropy = maxAniso;
    const timberSidingTex = createTimberSidingTexture();
    timberSidingTex.anisotropy = maxAniso;
    const bannerGiftLeftTex = createShopBannerTexture(
      'TOKO OLEH-OLEH MERAPI',
      'Kaos · Jaket · Kerajinan Vulkanik',
      '#facc15',
      '#b91c1c'
    );
    bannerGiftLeftTex.anisotropy = maxAniso;
    const bannerWarungTex = createShopBannerTexture(
      'WARUNG KOPI KALIADEM',
      'Kopi Merapi · Gorengan · Teh Panas',
      '#fef3c7',
      '#15803d'
    );
    bannerWarungTex.anisotropy = maxAniso;
    const bannerSouvenirRightTex = createShopBannerTexture(
      'SOUVENIR & MERAPI JERSEY',
      'Oleh-Oleh · Topi · Foto Kenangan',
      '#e0f2fe',
      '#0284c7'
    );
    bannerSouvenirRightTex.anisotropy = maxAniso;
    const bannerJeepBaseTex = createShopBannerTexture(
      'JEEP LAVA TOUR & GIFT',
      'Tiket Rute · Galeri · Minuman Dingin',
      '#fee2e2',
      '#991b1b'
    );
    bannerJeepBaseTex.anisotropy = maxAniso;

    const cleanConcreteMat = new THREE.MeshStandardMaterial({
      map: cleanConcreteTex,
      roughness: 0.84,
      metalness: 0.04,
      envMapIntensity: 0.6,
      color: 0xdad6cd,
    });
    const weatheredWallMat = new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.14,
      color: 0x837c72,
    });
    const corrugatedArchMat = new THREE.MeshStandardMaterial({
      map: corrugatedMap,
      bumpMap: corrugatedBump,
      bumpScale: 0.08,
      roughness: 0.48,
      metalness: 0.65,
      envMapIntensity: 0.22,
      color: 0xb8b2a8,
      side: THREE.DoubleSide,
    });
    const floorTileMat = new THREE.MeshStandardMaterial({
      map: floorTileMap,
      roughnessMap: floorTileRough,
      roughness: 0.62,
      metalness: 0.06,
      envMapIntensity: 0.14,
      color: 0xb3aea6,
    });
    const bathTileMat = new THREE.MeshStandardMaterial({
      map: bathTileTex,
      roughness: 0.35,
      metalness: 0.04,
      envMapIntensity: 0.16,
      color: 0xbfbab0,
    });
    const cobbleMat = new THREE.MeshStandardMaterial({
      map: cobbleTex,
      roughness: 0.85,
      metalness: 0.04,
    });
    const steelDoorMat = new THREE.MeshStandardMaterial({
      map: steelTex,
      roughness: 0.45,
      metalness: 0.76,
      envMapIntensity: 0.28,
      color: 0x736d67,
    });
    const brickMat = new THREE.MeshStandardMaterial({
      color: 0xa84b31,
      roughness: 0.82,
      metalness: 0.04,
    });
    const orangeSignMat = new THREE.MeshStandardMaterial({
      color: 0xc2410c,
      roughness: 0.45,
      metalness: 0.25,
    });
    const bluePaintMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.4,
      metalness: 0.32,
    });
    const greenRailMat = new THREE.MeshStandardMaterial({
      color: 0x16a34a,
      roughness: 0.45,
      metalness: 0.35,
    });
    const whitePlasterMat = new THREE.MeshStandardMaterial({
      color: 0xf1efea,
      roughness: 0.85,
      metalness: 0.02,
    });
    const darkPipeMat = new THREE.MeshStandardMaterial({
      color: 0x262422,
      metalness: 0.72,
      roughness: 0.42,
      envMapIntensity: 0.3,
    });

    // --- 1. EXPANDED TERRAIN & VOLCANIC TRAIL ---
    const terrainGeo = new THREE.PlaneGeometry(360, 420, 140, 140);
    terrainGeo.rotateX(-Math.PI / 2);
    terrainGeo.translate(0, 0, -60);
    const tPos = terrainGeo.attributes.position;
    const tColors = new Float32Array(tPos.count * 3);
    const _c = new THREE.Color();

    for (let i = 0; i < tPos.count; i++) {
      const x = tPos.getX(i);
      const z = tPos.getZ(i);
      const y = getTerrainHeight(x, z);
      tPos.setY(i, y);

      const trailCenter = Math.sin(z * 0.06) * 2.2;
      const distTrail = z < 15 && z > -55 ? Math.abs(x - trailCenter) : 99;
      const trailBlend = 1 - quinticStep((distTrail - 2.6) / 2.2);
      const plazaDist = Math.max(Math.abs(x) - 12.5, Math.abs(z - 9.2) - 4.0, 0);
      const plazaBlend = 1 - quinticStep(plazaDist / 3.0);
      const shopLaneDist = Math.max(Math.abs(x) - 18.5, Math.abs(z - 22.2) - 2.4, 0);
      const shopLaneBlend = 1 - quinticStep(shopLaneDist / 2.6);
      const gravelMix = Math.max(trailBlend, plazaBlend, shopLaneBlend * 0.85);

      const forestBlend = z < -22 ? quinticStep((-22 - z) / 14) : 0;
      const fgSlopeBlend = z > 13.0 && z < 26.0 ? 1 - quinticStep((Math.abs(z - 18.5) - 3.5) / 3.0) : 0;
      let grassR = THREE.MathUtils.lerp(0.56, 0.24, forestBlend);
      let grassG = THREE.MathUtils.lerp(0.56, 0.39, forestBlend);
      let grassB = THREE.MathUtils.lerp(0.39, 0.2, forestBlend);
      grassR = THREE.MathUtils.lerp(grassR, 0.35, fgSlopeBlend * 0.7);
      grassG = THREE.MathUtils.lerp(grassG, 0.5, fgSlopeBlend * 0.7);
      grassB = THREE.MathUtils.lerp(grassB, 0.24, fgSlopeBlend * 0.7);

      _c.setRGB(
        THREE.MathUtils.lerp(grassR, 0.71, gravelMix),
        THREE.MathUtils.lerp(grassG, 0.68, gravelMix),
        THREE.MathUtils.lerp(grassB, 0.65, gravelMix)
      );
      tColors[i * 3] = _c.r;
      tColors[i * 3 + 1] = _c.g;
      tColors[i * 3 + 2] = _c.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(tColors, 3));
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.02,
      envMapIntensity: 0.55,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.receiveShadow = true;
    scene.add(terrainMesh);

    // --- 2. TOWERING, HIGH-DETAIL MOUNT MERAPI & FORESTED FOOTHILL RIDGES ---
    const merapiGroup = new THREE.Group();
    const coneHeight = 86;
    const coneGeo = new THREE.ConeGeometry(126, coneHeight, 160, 64, true);
    const cPos = coneGeo.attributes.position;
    const cColors = new Float32Array(cPos.count * 3);

    for (let i = 0; i < cPos.count; i++) {
      const x = cPos.getX(i);
      const y = cPos.getY(i);
      const z = cPos.getZ(i);
      const angle = Math.atan2(z, x);
      const hNorm = (y + coneHeight / 2) / coneHeight;

      // Sculpted twin-horn jagged crater rim + deep caldera breach on upper 13%
      let ny = y;
      if (hNorm > 0.87) {
        const rimT = (hNorm - 0.87) / 0.13;
        const twinPeaks = Math.sin(angle * 2 + 0.4) * 3.8 + Math.cos(angle * 5) * 1.4;
        const calderaDrop = Math.pow(rimT, 1.5) * 13.5;
        ny = coneHeight * (0.87 - 0.5) + twinPeaks * (1 - rimT * 0.4) - calderaDrop * 0.55;
      }

      // Multi-octave lava chutes (Kali Gendol gorge & radial spine ribs) + flared volcanic apron
      const chute =
        Math.sin(angle * 7 + hNorm * 1.5) * 4.4 +
        Math.cos(angle * 14 - hNorm * 0.8) * 2.35 +
        Math.sin(angle * 29) * 1.05 +
        Math.cos(angle * 46) * 0.42;
      const apronFlare = Math.pow(1 - hNorm, 1.65) * 0.14;
      const radialScale = 1 + apronFlare + (chute * (1 - hNorm * 0.35)) / 36;
      cPos.setXYZ(i, x * radialScale, ny, z * radialScale);

      const treeLine = 0.41 + Math.sin(angle * 9) * 0.045 + Math.cos(angle * 19) * 0.02;
      const gullyShadow = THREE.MathUtils.clamp((chute + 4.5) / 11, 0, 1);

      if (hNorm > treeLine) {
        const rockMix = (hNorm - treeLine) / (1 - treeLine);
        const ridgeShade = 0.34 + rockMix * 0.25 + gullyShadow * 0.19;
        // Slightly warmer ash & oxidized scoria near upper crater
        const warmTint = hNorm > 0.78 ? 0.04 : 0;
        _c.setRGB(
          ridgeShade + warmTint,
          ridgeShade * 0.97,
          ridgeShade * 0.93
        );
      } else {
        const forestMix = hNorm / treeLine;
        const shade = 0.72 + gullyShadow * 0.32;
        _c.setRGB(
          (0.14 + forestMix * 0.16) * shade,
          (0.31 + forestMix * 0.12) * shade,
          (0.13 + forestMix * 0.14) * shade
        );
      }
      cColors[i * 3] = _c.r;
      cColors[i * 3 + 1] = _c.g;
      cColors[i * 3 + 2] = _c.b;
    }
    coneGeo.setAttribute('color', new THREE.BufferAttribute(cColors, 3));
    coneGeo.computeVertexNormals();

    const merapiMat = new THREE.MeshStandardMaterial({
      map: merapiSlopeTex,
      vertexColors: true,
      roughness: 0.93,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const merapiCone = new THREE.Mesh(coneGeo, merapiMat);
    merapiCone.position.set(-4, 37, -158);
    merapiGroup.add(merapiCone);

    // Lush Plawangan & Turgo forested foothills + side ridges framing Merapi's base
    const foothillMat = new THREE.MeshStandardMaterial({
      map: foliageTex,
      color: 0x436734,
      roughness: 0.92,
    });
    const foothills = [
      { x: -34, y: 11, z: -64, r: 30, h: 24 },
      { x: -12, y: 10, z: -78, r: 24, h: 22 },
      { x: 22, y: 12.5, z: -74, r: 28, h: 25 },
      { x: 48, y: 14, z: -84, r: 36, h: 28 },
      { x: 76, y: 15, z: -98, r: 42, h: 30 },
      { x: -64, y: 13.5, z: -82, r: 36, h: 27 },
      { x: -94, y: 15, z: -102, r: 44, h: 30 },
    ];
    foothills.forEach((f, idx) => {
      const fGeo = new THREE.ConeGeometry(f.r, f.h, 32, 12);
      const fp = fGeo.attributes.position;
      for (let i = 0; i < fp.count; i++) {
        const fx = fp.getX(i);
        const fz = fp.getZ(i);
        const ang = Math.atan2(fz, fx);
        const rMod =
          1 + Math.sin(ang * 5 + idx) * 0.16 + Math.cos(ang * 11) * 0.07;
        fp.setX(i, fx * rMod);
        fp.setZ(i, fz * rMod);
      }
      fGeo.computeVertexNormals();
      const fMesh = new THREE.Mesh(fGeo, foothillMat);
      fMesh.position.set(f.x, f.y, f.z);
      merapiGroup.add(fMesh);
    });

    const plumeMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 1,
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
    });
    const plumeGeo = new THREE.SphereGeometry(5.6, 12, 12);
    const plumePuffs: { mesh: THREE.Mesh; offset: number; baseX: number; baseY: number }[] = [];
    for (let i = 0; i < 12; i++) {
      const puff = new THREE.Mesh(plumeGeo, plumeMat);
      const bx = -7.5 + i * 2.2;
      const by = 73 + Math.sin(i * 0.65) * 3.2 + i * 0.85;
      puff.position.set(bx, by, -155 + i * 1.1);
      puff.scale.setScalar(0.95 + Math.sin(i * 0.45) * 0.55 + i * 0.19);
      merapiGroup.add(puff);
      plumePuffs.push({ mesh: puff, offset: i * 0.85, baseX: bx, baseY: by });
    }
    scene.add(merapiGroup);

    // --- 2b. VOLUMETRIC-STYLE DRIFTING SKY CLOUDS ---
    const skyCloudsGroup = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdbeafe,
      emissiveIntensity: 0.18,
      roughness: 1,
      metalness: 0,
      transparent: true,
      opacity: 0.76,
      depthWrite: false,
    });
    const cloudPuffGeo = new THREE.IcosahedronGeometry(1, 2);
    const cloudSpecs: {
      x: number;
      y: number;
      z: number;
      scale: number;
      speed: number;
      phase: number;
    }[] = [
      // Cumulus cloud banks behind & framing Mount Merapi's shoulders (IMG_1106_83b1c67a.jpeg)
      { x: -115, y: 66, z: -175, scale: 8.5, speed: 0.032, phase: 0.2 },
      { x: -62, y: 74, z: -185, scale: 9.2, speed: 0.028, phase: 1.1 },
      { x: -18, y: 84, z: -178, scale: 10.5, speed: 0.025, phase: 2.0 },
      { x: 24, y: 82, z: -182, scale: 9.8, speed: 0.027, phase: 2.9 },
      { x: 68, y: 70, z: -172, scale: 8.8, speed: 0.03, phase: 3.7 },
      { x: 122, y: 64, z: -165, scale: 9.0, speed: 0.031, phase: 4.5 },
      // Mid-sky fair-weather drifting clouds
      { x: -95, y: 54, z: -95, scale: 6.4, speed: 0.042, phase: 0.8 },
      { x: -38, y: 58, z: -78, scale: 5.5, speed: 0.045, phase: 1.9 },
      { x: 46, y: 56, z: -86, scale: 6.2, speed: 0.04, phase: 3.1 },
      { x: 105, y: 52, z: -102, scale: 7.0, speed: 0.038, phase: 4.2 },
      { x: -72, y: 48, z: -22, scale: 5.2, speed: 0.048, phase: 2.4 },
      { x: 76, y: 49, z: -14, scale: 5.4, speed: 0.046, phase: 5.1 },
      { x: -12, y: 56, z: 18, scale: 4.8, speed: 0.044, phase: 1.5 },
      { x: 52, y: 52, z: 26, scale: 5.0, speed: 0.041, phase: 3.8 },
    ];
    const cloudClusters: { group: THREE.Group; baseX: number; speed: number; phase: number }[] = [];

    cloudSpecs.forEach((cs, idx) => {
      const cGroup = new THREE.Group();
      cGroup.position.set(cs.x, cs.y, cs.z);
      const puffCount = 6;
      for (let p = 0; p < puffCount; p++) {
        const puff = new THREE.Mesh(cloudPuffGeo, cloudMat);
        const ang = (p / puffCount) * Math.PI * 2 + idx * 0.7;
        const spread = p === 0 ? 0 : 0.95 + (p % 2) * 0.55;
        const sx = Math.cos(ang) * cs.scale * spread;
        const sy = (p === 0 ? 0.35 : (p % 3 === 0 ? 0.2 : -0.08)) * cs.scale;
        const sz = Math.sin(ang) * cs.scale * 0.55 * spread;
        puff.position.set(sx, sy, sz);
        const rad = cs.scale * (p === 0 ? 0.95 : 0.62 + (p % 3) * 0.14);
        puff.scale.set(rad * 1.45, rad * 0.78, rad * 1.05);
        cGroup.add(puff);
      }
      skyCloudsGroup.add(cGroup);
      cloudClusters.push({ group: cGroup, baseX: cs.x, speed: cs.speed, phase: cs.phase });
    });
    scene.add(skyCloudsGroup);

    // --- 3. DETAILED COMPOSITE MULTI-PART TREES (Trunk + Forked Branches + 3-Cluster Leaf Canopy) ---
    const treeCount = 120;
    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.21, 2.1, 7);
    trunkGeo.translate(0, 1.05, 0);
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.95 });

    const branchGeo = new THREE.CylinderGeometry(0.045, 0.09, 1.25, 6);
    branchGeo.translate(0, 0.62, 0);

    const canopyGeo = new THREE.IcosahedronGeometry(1.05, 1);
    const canopyMat = new THREE.MeshStandardMaterial({
      map: foliageTex,
      color: 0xffffff,
      roughness: 0.88,
    });

    const treeTrunks = new THREE.InstancedMesh(trunkGeo, barkMat, treeCount);
    const treeBranches = new THREE.InstancedMesh(branchGeo, barkMat, treeCount * 2);
    const treeCrowns = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCount * 3);
    treeTrunks.castShadow = !isSoftwareGl;
    treeCrowns.castShadow = !isSoftwareGl;

    const dummy = new THREE.Object3D();
    const leafCol = new THREE.Color();

    for (let i = 0; i < treeCount; i++) {
      const inBackForest = i >= 72;
      const side = i % 2 === 0 ? -1 : 1;
      const tx = inBackForest
        ? (Math.random() - 0.5) * 96
        : side * (13.5 + Math.random() * 34);
      const tz = inBackForest ? -27 - Math.random() * 24 : 9 - Math.random() * 36;
      const ty = getTerrainHeight(tx, tz);
      const scale = 0.78 + Math.random() * 0.85;
      const rotY = Math.random() * Math.PI * 2;

      // 1. Grounded Trunk
      dummy.position.set(tx, ty, tz);
      dummy.rotation.set((Math.random() - 0.5) * 0.08, rotY, (Math.random() - 0.5) * 0.08);
      dummy.scale.set(scale, scale * (0.95 + Math.random() * 0.35), scale);
      dummy.updateMatrix();
      treeTrunks.setMatrixAt(i, dummy.matrix);

      // 2. Two Angled Forking Branches
      for (let b = 0; b < 2; b++) {
        const bAngle = rotY + b * Math.PI + (Math.random() - 0.5) * 0.5;
        dummy.position.set(tx, ty + 1.45 * scale, tz);
        dummy.rotation.set(0.55 * (b === 0 ? 1 : -1), bAngle, 0.45);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        treeBranches.setMatrixAt(i * 2 + b, dummy.matrix);
      }

      // 3. Three Overlapping Leaf Canopy Clusters (Main Center + Left Limb + Right Limb)
      const crownOffsets: [number, number, number, number][] = [
        [0, 2.75, 0, 1.12],
        [Math.cos(rotY) * 0.72, 2.32, Math.sin(rotY) * 0.72, 0.88],
        [-Math.cos(rotY) * 0.68, 2.24, -Math.sin(rotY) * 0.68, 0.84],
      ];
      crownOffsets.forEach(([ox, oy, oz, cs], cIdx) => {
        dummy.position.set(tx + ox * scale, ty + oy * scale, tz + oz * scale);
        dummy.rotation.set(Math.random() * 0.4, rotY + cIdx, Math.random() * 0.4);
        dummy.scale.set(
          scale * cs * 1.15,
          scale * cs * 0.82,
          scale * cs * 1.15
        );
        dummy.updateMatrix();
        treeCrowns.setMatrixAt(i * 3 + cIdx, dummy.matrix);

        leafCol.setHSL(
          0.23 + Math.random() * 0.07,
          0.38 + Math.random() * 0.14,
          0.22 + cIdx * 0.03 + Math.random() * 0.08
        );
        treeCrowns.setColorAt(i * 3 + cIdx, leafCol);
      });
    }
    treeTrunks.computeBoundingSphere();
    treeBranches.computeBoundingSphere();
    treeCrowns.computeBoundingSphere();
    scene.add(treeTrunks, treeBranches, treeCrowns);

    // Multi-blade Savanna Grass & Volcanic Shrub Clumps
    const clumpCount = 170;
    const bladeGeo = new THREE.ConeGeometry(0.18, 0.85, 4);
    bladeGeo.translate(0, 0.42, 0);
    const grassMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94 });
    const grassBlades = new THREE.InstancedMesh(bladeGeo, grassMat, clumpCount * 3);

    for (let i = 0; i < clumpCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const sx = side * (4.4 + Math.random() * 18);
      const sz = 9 - Math.random() * 38;
      const sy = getDirtMoundHeight(sx, sz);
      const baseScale = 0.65 + Math.random() * 0.85;

      for (let k = 0; k < 3; k++) {
        const ang = (k / 3) * Math.PI * 2 + Math.random();
        dummy.position.set(sx + Math.cos(ang) * 0.18, sy, sz + Math.sin(ang) * 0.18);
        dummy.rotation.set((Math.random() - 0.5) * 0.45, ang, (Math.random() - 0.5) * 0.45);
        dummy.scale.set(baseScale * 1.1, baseScale, baseScale * 1.1);
        dummy.updateMatrix();
        grassBlades.setMatrixAt(i * 3 + k, dummy.matrix);

        leafCol.setHSL(0.16 + Math.random() * 0.08, 0.42, 0.32 + Math.random() * 0.1);
        grassBlades.setColorAt(i * 3 + k, leafCol);
      }
    }
    grassBlades.computeBoundingSphere();
    scene.add(grassBlades);

    // Scattered Trail Boulders Grounded on Terrain
    const fieldRockCount = 75;
    const fieldRockGeo = new THREE.DodecahedronGeometry(0.45, 0);
    const fieldRockMat = new THREE.MeshStandardMaterial({ color: 0x5c5852, roughness: 0.94 });
    const fieldRocks = new THREE.InstancedMesh(fieldRockGeo, fieldRockMat, fieldRockCount);
    for (let i = 0; i < fieldRockCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const rx = side * (4.4 + Math.random() * 14);
      const rz = 6 - Math.random() * 30;
      const ry = getDirtMoundHeight(rx, rz);
      const s = 0.35 + Math.random() * 0.85;
      dummy.position.set(rx, ry + 0.08 * s, rz);
      dummy.scale.set(s * 1.25, s * 0.7, s);
      dummy.rotation.set(Math.random(), Math.random(), Math.random());
      dummy.updateMatrix();
      fieldRocks.setMatrixAt(i, dummy.matrix);
    }
    fieldRocks.computeBoundingSphere();
    scene.add(fieldRocks);

    // --- 4. CLEAN, ZERO-CLIP SYMMETRICAL BUNKER ARCHITECTURE ---
    const bunkerGroup = new THREE.Group();
    scene.add(bunkerGroup);

    // 4a. Clean Symmetrical Entrance Steps & Recessed Concrete Courtyard (X = ±2.55 exact clear span)
    // Solid entry threshold apron meeting gravel plaza seamlessly at z = 6.18
    const entryApron = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 0.14, 0.58),
      cleanConcreteMat
    );
    entryApron.position.set(0, -0.07, 6.47);
    entryApron.receiveShadow = true;
    bunkerGroup.add(entryApron);

    // 6 wide descending concrete steps spanning cleanly from z = 6.18 (y = 0) to z = 4.14 (y = -2.0)
    for (let s = 0; s < 6; s++) {
      const topY = -s * (2.0 / 6);
      const stepH = 0.36;
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(5.1, stepH, 0.38),
        cleanConcreteMat
      );
      step.position.set(0, topY - stepH / 2, 6.01 - s * 0.34);
      step.castShadow = true;
      step.receiveShadow = true;
      bunkerGroup.add(step);
    }

    // Recessed Pit Courtyard Floor (y = -2.0, X = ±2.55, Z = 1.05..4.17) + Clear Non-Clipping Side Ledges
    const courtyardFloor = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 0.18, 3.12),
      cleanConcreteMat
    );
    courtyardFloor.position.set(0, BUNKER_FLOOR_Y - 0.09, 2.61);
    courtyardFloor.receiveShadow = true;
    bunkerGroup.add(courtyardFloor);

    for (const side of [-1, 1]) {
      const sideLedge = new THREE.Mesh(
        new THREE.BoxGeometry(0.84, 0.48, 2.72),
        cleanConcreteMat
      );
      sideLedge.position.set(side * 2.13, BUNKER_FLOOR_Y + 0.24, 2.71);
      sideLedge.castShadow = true;
      sideLedge.receiveShadow = true;
      bunkerGroup.add(sideLedge);
    }

    // Symmetrical Sloped Concrete Wing-Walls (exact X = [-3.25..-2.55] and [+2.55..+3.25], Z = [1.05..6.20], Y = [-2.00..+1.00])
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(5.15, 0);
    wingShape.lineTo(5.15, 3.0);
    wingShape.lineTo(0.85, 3.0);
    wingShape.lineTo(0, 0.95);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.7,
      bevelEnabled: false,
    });
    const leftWing = new THREE.Mesh(wingGeo, cleanConcreteMat);
    leftWing.rotation.y = Math.PI / 2;
    leftWing.position.set(-3.25, BUNKER_FLOOR_Y, 6.2);
    leftWing.castShadow = true;
    leftWing.receiveShadow = true;
    bunkerGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, cleanConcreteMat);
    rightWing.rotation.y = Math.PI / 2;
    rightWing.position.set(2.55, BUNKER_FLOOR_Y, 6.2);
    rightWing.castShadow = true;
    rightWing.receiveShadow = true;
    bunkerGroup.add(rightWing);

    // Symmetrical Portal Headwall (z = 1.05..1.33, zero overlap with wing walls or roof deck)
    const portalHeader = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 0.84, 0.28),
      cleanConcreteMat
    );
    portalHeader.position.set(0, 0.58, 1.19);
    portalHeader.castShadow = true;
    portalHeader.receiveShadow = true;
    bunkerGroup.add(portalHeader);

    // Seamless Single-Piece Arched Cutout Headwall (y = -2.00 to +0.16, doorway cut cleanly through)
    const lowerWallShape = new THREE.Shape();
    lowerWallShape.moveTo(-2.55, -2.0);
    lowerWallShape.lineTo(-0.76, -2.0);
    lowerWallShape.lineTo(-0.76, -0.7);
    lowerWallShape.absarc(0, -0.7, 0.76, Math.PI, 0, true);
    lowerWallShape.lineTo(0.76, -2.0);
    lowerWallShape.lineTo(2.55, -2.0);
    lowerWallShape.lineTo(2.55, 0.16);
    lowerWallShape.lineTo(-2.55, 0.16);
    lowerWallShape.closePath();

    const portalLowerGeo = new THREE.ExtrudeGeometry(lowerWallShape, {
      depth: 0.28,
      bevelEnabled: false,
    });
    const portalLowerWall = new THREE.Mesh(portalLowerGeo, cleanConcreteMat);
    portalLowerWall.position.set(0, 0, 1.05);
    portalLowerWall.castShadow = true;
    portalLowerWall.receiveShadow = true;
    bunkerGroup.add(portalLowerWall);

    // Clean Hollow Arched Concrete Molding Framing the Headwall (strictly clear of doorway & header)
    const archBandShape = new THREE.Shape();
    archBandShape.absarc(0, -1.52, 1.66, 0, Math.PI, false);
    archBandShape.lineTo(-1.54, -1.52);
    archBandShape.absarc(0, -1.52, 1.54, Math.PI, 0, true);
    archBandShape.closePath();

    const reliefArch = new THREE.Mesh(
      new THREE.ExtrudeGeometry(archBandShape, { depth: 0.06, bevelEnabled: false }),
      cleanConcreteMat
    );
    reliefArch.position.set(0, 0, 1.33);
    reliefArch.castShadow = true;
    bunkerGroup.add(reliefArch);

    // Clean Dark Steel Arched Doorway Canopy & Vertical Jambs (zero clipping with concrete arch)
    const hoodShape = new THREE.Shape();
    hoodShape.absarc(0, -0.7, 0.84, 0, Math.PI, false);
    hoodShape.lineTo(-0.75, -0.7);
    hoodShape.absarc(0, -0.7, 0.75, Math.PI, 0, true);
    hoodShape.closePath();

    const doorwayHood = new THREE.Mesh(
      new THREE.ExtrudeGeometry(hoodShape, { depth: 0.36, bevelEnabled: false }),
      darkPipeMat
    );
    doorwayHood.position.set(0, 0, 1.03);
    bunkerGroup.add(doorwayHood);

    for (const side of [-1, 1]) {
      const jambTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.06, 1.3, 0.34),
        darkPipeMat
      );
      jambTrim.position.set(side * 0.77, -1.35, 1.2);
      bunkerGroup.add(jambTrim);
    }

    // Flat Concrete Portal Roof Deck covering the vestibule & side rooms (z = -0.55 to 1.05, top flush at y = +1.00)
    const portalRoofDeck = new THREE.Mesh(
      new THREE.BoxGeometry(5.8, 0.2, 1.6),
      cleanConcreteMat
    );
    portalRoofDeck.position.set(0, 0.9, 0.25);
    portalRoofDeck.castShadow = true;
    portalRoofDeck.receiveShadow = true;
    bunkerGroup.add(portalRoofDeck);

    // Auxiliary exterior concrete steps seated cleanly atop both flank banks (no earth clipping treads)
    for (const side of [-1, 1]) {
      for (let st = 0; st < 5; st++) {
        const sx = side * 3.74;
        const sz = 5.25 - st * 0.48;
        const groundY = getDirtMoundHeight(sx, sz);
        const treadTop = Math.max(0.14 + st * 0.21, groundY + 0.04);
        const stepDepthHeight = 0.65;
        const flankStep = new THREE.Mesh(
          new THREE.BoxGeometry(0.92, stepDepthHeight, 0.48),
          cleanConcreteMat
        );
        flankStep.position.set(sx, treadTop - stepDepthHeight / 2, sz);
        flankStep.castShadow = true;
        flankStep.receiveShadow = true;
        bunkerGroup.add(flankStep);
      }
    }

    // --- 4b. ORGANIZED SUBTERRANEAN INTERIOR (Darker Atmosphere + Bathroom on Left +X) ---
    const chamberWidth = 5.7;
    const chamberLength = 9.0;
    const chamberCenterZ = -5.05;

    const hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(chamberWidth, chamberLength),
      floorTileMat
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(0, BUNKER_FLOOR_Y, chamberCenterZ);
    hallFloor.receiveShadow = true;
    bunkerGroup.add(hallFloor);

    const mudSpillMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 5.4),
      new THREE.MeshStandardMaterial({
        map: mudSpillTex,
        transparent: true,
        roughness: 0.55,
        envMapIntensity: 0.14,
        depthWrite: false,
      })
    );
    mudSpillMesh.rotation.x = -Math.PI / 2;
    mudSpillMesh.position.set(0, BUNKER_FLOOR_Y + 0.008, -4.8);
    bunkerGroup.add(mudSpillMesh);

    const dadoGeo = new THREE.BoxGeometry(0.28, 1.32, chamberLength);
    const leftDado = new THREE.Mesh(dadoGeo, weatheredWallMat);
    leftDado.position.set(-chamberWidth / 2 - 0.1, BUNKER_FLOOR_Y + 0.66, chamberCenterZ);
    leftDado.receiveShadow = true;
    bunkerGroup.add(leftDado);

    const rightDado = new THREE.Mesh(dadoGeo, weatheredWallMat);
    rightDado.position.set(chamberWidth / 2 + 0.1, BUNKER_FLOOR_Y + 0.66, chamberCenterZ);
    rightDado.receiveShadow = true;
    bunkerGroup.add(rightDado);

    const farBackWall = new THREE.Mesh(
      new THREE.BoxGeometry(chamberWidth + 0.5, 4.1, 0.35),
      weatheredWallMat
    );
    farBackWall.position.set(0, BUNKER_FLOOR_Y + 2.05, -9.65);
    bunkerGroup.add(farBackWall);

    // Corrugated Galvanized Steel Barrel-Vault Ceiling + Structural Steel Ribs
    const tunnelArchGroup = new THREE.Group();
    const archGeo = new THREE.CylinderGeometry(
      chamberWidth / 2,
      chamberWidth / 2,
      chamberLength,
      44,
      24,
      true,
      0,
      Math.PI
    );
    archGeo.rotateZ(Math.PI / 2);
    archGeo.rotateY(Math.PI / 2);
    const aPos = archGeo.attributes.position;
    for (let i = 0; i < aPos.count; i++) {
      const vx = aPos.getX(i);
      const vy = aPos.getY(i);
      const vz = aPos.getZ(i);
      const len = Math.hypot(vx, vy) || 1;
      const wave = Math.sin(vz * 16.5) * 0.045;
      aPos.setX(i, vx + (vx / len) * wave);
      aPos.setY(i, vy + (vy / len) * wave);
    }
    archGeo.computeVertexNormals();

    const archMesh = new THREE.Mesh(archGeo, corrugatedArchMat);
    archMesh.position.set(0, BUNKER_FLOOR_Y + 1.28, chamberCenterZ);
    tunnelArchGroup.add(archMesh);

    const ribGeo = new THREE.TorusGeometry(chamberWidth / 2 - 0.03, 0.035, 8, 32, Math.PI);
    for (let rz = -8.6; rz <= -1.0; rz += 1.26) {
      const rib = new THREE.Mesh(ribGeo, darkPipeMat);
      rib.position.set(0, BUNKER_FLOOR_Y + 1.28, rz);
      tunnelArchGroup.add(rib);
    }

    // Subterranean roof slab cleanly behind portalRoofDeck (z = -9.85..-0.55) with zero overlap
    const outerRoofCover = new THREE.Mesh(
      new THREE.BoxGeometry(6.1, 0.42, 9.3),
      cleanConcreteMat
    );
    outerRoofCover.position.set(0, 1.09, -5.2);
    outerRoofCover.castShadow = true;
    outerRoofCover.receiveShadow = true;
    tunnelArchGroup.add(outerRoofCover);

    for (const side of [-1, 1]) {
      const sideConduit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, chamberLength - 0.4, 8),
        darkPipeMat
      );
      sideConduit.rotation.x = Math.PI / 2;
      sideConduit.position.set(side * 2.15, BUNKER_FLOOR_Y + 2.98, chamberCenterZ);
      tunnelArchGroup.add(sideConduit);
    }

    const lampGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffd7a3,
      emissive: 0xffaa4c,
      emissiveIntensity: 0.72,
    });
    const dimBulbMat = new THREE.MeshStandardMaterial({
      color: 0x6b6052,
      emissive: 0xff9d3b,
      emissiveIntensity: 0.16,
    });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 8), darkPipeMat);
    cord.position.set(0, BUNKER_FLOOR_Y + 3.68, -3.4);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.14, 16), darkPipeMat);
    shade.position.set(0, BUNKER_FLOOR_Y + 3.3, -3.4);
    const centerBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), lampGlowMat);
    centerBulb.position.set(0, BUNKER_FLOOR_Y + 3.22, -3.4);
    tunnelArchGroup.add(cord, shade, centerBulb);

    const bulkheadSpots: [number, number, number][] = [
      [-2.12, BUNKER_FLOOR_Y + 3.0, -7.4],
      [-2.12, BUNKER_FLOOR_Y + 3.0, -5.0],
      [-2.12, BUNKER_FLOOR_Y + 3.0, -2.6],
      [2.12, BUNKER_FLOOR_Y + 3.0, -7.4],
      [2.12, BUNKER_FLOOR_Y + 3.0, -5.0],
      [2.12, BUNKER_FLOOR_Y + 3.0, -2.6],
    ];
    bulkheadSpots.forEach(([lx, ly, lz]) => {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 12), darkPipeMat);
      base.position.set(lx, ly, lz);
      base.rotation.z = lx < 0 ? -Math.PI / 4 : Math.PI / 4;
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), dimBulbMat);
      globe.position.set(lx + (lx < 0 ? 0.07 : -0.07), ly - 0.05, lz);
      const cage = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 12), darkPipeMat);
      cage.position.copy(globe.position);
      tunnelArchGroup.add(base, globe, cage);
    });

    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x8ea3b0,
      emissive: 0x7cb8d9,
      emissiveIntensity: 0.25,
    });
    const fluo1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 8), tubeMat);
    fluo1.rotation.x = Math.PI / 2;
    fluo1.position.set(1.75, BUNKER_FLOOR_Y + 3.45, -7.0);
    const fluo2 = fluo1.clone();
    fluo2.position.set(1.86, BUNKER_FLOOR_Y + 3.38, -7.0);
    tunnelArchGroup.add(fluo1, fluo2);

    bunkerGroup.add(tunnelArchGroup);

    // Three-Opening Interior End Wall at z = -0.55 (clipped strictly flush below y = +0.80 portalRoofDeck underside)
    const wallArchTop = new THREE.Mesh(
      new THREE.BoxGeometry(5.7, 0.62, 0.35),
      weatheredWallMat
    );
    wallArchTop.position.set(0, BUNKER_FLOOR_Y + 2.49, -0.55);
    bunkerGroup.add(wallArchTop);

    const pierPositions = [-2.6, -0.96, 0.96, 2.6];
    const pierWidths = [0.46, 0.42, 0.42, 0.46];
    pierPositions.forEach((px, idx) => {
      const pier = new THREE.Mesh(
        new THREE.BoxGeometry(pierWidths[idx], 2.2, 0.35),
        weatheredWallMat
      );
      pier.position.set(px, BUNKER_FLOOR_Y + 1.1, -0.55);
      bunkerGroup.add(pier);
    });

    const frameCoords = [
      { cx: -1.76, w: 1.18 },
      { cx: 0, w: 1.48 },
      { cx: 1.76, w: 1.18 },
    ];
    frameCoords.forEach((fc) => {
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(fc.w + 0.12, 0.08, 0.4), darkPipeMat);
      lintel.position.set(fc.cx, BUNKER_FLOOR_Y + 2.18, -0.55);
      const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.2, 0.4), darkPipeMat);
      jambL.position.set(fc.cx - fc.w / 2, BUNKER_FLOOR_Y + 1.1, -0.55);
      const jambR = jambL.clone();
      jambR.position.set(fc.cx + fc.w / 2, BUNKER_FLOOR_Y + 1.1, -0.55);
      bunkerGroup.add(lintel, jambL, jambR);
    });

    const wallConduit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 4.9, 8),
      darkPipeMat
    );
    wallConduit.rotation.z = Math.PI / 2;
    wallConduit.position.set(0, BUNKER_FLOOR_Y + 2.48, -0.76);
    const conduitDrop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.65, 8),
      darkPipeMat
    );
    conduitDrop.position.set(0.86, BUNKER_FLOOR_Y + 2.16, -0.76);
    bunkerGroup.add(wallConduit, conduitDrop);

    // Double-Layered Iron Doors inside the covered entrance vestibule (outer at z=0.86, inner at z=-0.42)
    const vestibuleFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(5.1, 1.7),
      floorTileMat
    );
    vestibuleFloor.rotation.x = -Math.PI / 2;
    vestibuleFloor.position.set(0, BUNKER_FLOOR_Y + 0.004, 0.25);
    bunkerGroup.add(vestibuleFloor);

    const outerLeftDoorPivot = new THREE.Group();
    outerLeftDoorPivot.position.set(-0.72, BUNKER_FLOOR_Y, 0.86);
    const outerLeftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.98, 0.07), steelDoorMat);
    outerLeftLeaf.position.set(0.36, 0.99, 0);
    outerLeftDoorPivot.add(outerLeftLeaf);
    bunkerGroup.add(outerLeftDoorPivot);

    const outerRightDoorPivot = new THREE.Group();
    outerRightDoorPivot.position.set(0.72, BUNKER_FLOOR_Y, 0.86);
    const outerRightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.98, 0.07), steelDoorMat);
    outerRightLeaf.position.set(-0.36, 0.99, 0);
    outerRightDoorPivot.add(outerRightLeaf);
    bunkerGroup.add(outerRightDoorPivot);

    const innerDoorPivot = new THREE.Group();
    innerDoorPivot.position.set(-0.72, BUNKER_FLOOR_Y, -0.42);
    const innerDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.44, 2.02, 0.07), steelDoorMat);
    innerDoorLeaf.position.set(0.72, 1.01, 0);
    const latchHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.36, 8), darkPipeMat);
    latchHandle.position.set(1.26, 1.01, -0.07);
    innerDoorPivot.add(innerDoorLeaf, latchHandle);
    bunkerGroup.add(innerDoorPivot);

    // Enclosed Interior Tiled Bathroom + Water Tank + Toilet on LEFT Side (+X when facing exit wall)
    const bathroomGroup = new THREE.Group();
    const bathBack = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.75, 0.14), bathTileMat);
    bathBack.position.set(1.8, BUNKER_FLOOR_Y + 1.375, 0.96);
    const bathLeftOuter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 1.48), bathTileMat);
    bathLeftOuter.position.set(2.58, BUNKER_FLOOR_Y + 1.375, 0.22);
    const bathRightInner = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 1.48), bathTileMat);
    bathRightInner.position.set(0.98, BUNKER_FLOOR_Y + 1.375, 0.22);
    const bathFloor = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.48), floorTileMat);
    bathFloor.rotation.x = -Math.PI / 2;
    bathFloor.position.set(1.8, BUNKER_FLOOR_Y + 0.01, 0.22);
    const bathCeiling = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.5), weatheredWallMat);
    bathCeiling.position.set(1.8, BUNKER_FLOOR_Y + 2.76, 0.22);

    const bathBulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), lampGlowMat);
    bathBulb.position.set(1.75, BUNKER_FLOOR_Y + 2.08, 0.2);

    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x3b3532,
      roughness: 0.78,
      envMapIntensity: 0.14,
    });
    const tankBox = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.86, 0.92), tankMat);
    tankBox.position.set(2.14, BUNKER_FLOOR_Y + 0.43, 0.32);
    const tankWater = new THREE.Mesh(
      new THREE.PlaneGeometry(0.56, 0.76),
      new THREE.MeshPhysicalMaterial({
        color: 0x101e26,
        roughness: 0.18,
        transparent: true,
        opacity: 0.9,
        envMapIntensity: 0.2,
      })
    );
    tankWater.rotation.x = -Math.PI / 2;
    tankWater.position.set(2.14, BUNKER_FLOOR_Y + 0.8, 0.32);

    const blueBucket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.085, 0.18, 12),
      bluePaintMat
    );
    blueBucket.position.set(1.86, BUNKER_FLOOR_Y + 0.95, 0.02);

    const toiletMat = new THREE.MeshStandardMaterial({
      color: 0xc2c7cc,
      roughness: 0.32,
      envMapIntensity: 0.18,
    });
    const toiletBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 12), toiletMat);
    toiletBowl.position.set(1.38, BUNKER_FLOOR_Y + 0.19, 0.62);
    const toiletTank = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.16), toiletMat);
    toiletTank.position.set(1.38, BUNKER_FLOOR_Y + 0.48, 0.74);

    bathroomGroup.add(
      bathBack,
      bathLeftOuter,
      bathRightInner,
      bathFloor,
      bathCeiling,
      bathBulb,
      tankBox,
      tankWater,
      blueBucket,
      toiletBowl,
      toiletTank
    );
    bunkerGroup.add(bathroomGroup);

    // Enclosed Dark Empty Utility Room on RIGHT Side (-X when facing exit wall)
    const alcoveBack = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.75, 0.14), weatheredWallMat);
    alcoveBack.position.set(-1.8, BUNKER_FLOOR_Y + 1.375, 0.96);
    const alcoveRightOuter = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 1.48), weatheredWallMat);
    alcoveRightOuter.position.set(-2.58, BUNKER_FLOOR_Y + 1.375, 0.22);
    const alcoveLeftInner = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.75, 1.48), weatheredWallMat);
    alcoveLeftInner.position.set(-0.98, BUNKER_FLOOR_Y + 1.375, 0.22);
    const alcoveCeiling = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.08, 1.5), weatheredWallMat);
    alcoveCeiling.position.set(-1.8, BUNKER_FLOOR_Y + 2.76, 0.22);
    const alcoveBulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), dimBulbMat);
    alcoveBulb.position.set(-1.75, BUNKER_FLOOR_Y + 2.05, 0.2);
    bunkerGroup.add(alcoveBack, alcoveRightOuter, alcoveLeftInner, alcoveCeiling, alcoveBulb);

    // Central Volcanic Monolith & 38 Basalt Boulders + Offerings
    const centralMoundGroup = new THREE.Group();
    centralMoundGroup.position.set(0, BUNKER_FLOOR_Y, -4.85);

    const monolithGeo = new THREE.BoxGeometry(2.15, 0.96, 3.15, 22, 8, 26);
    const mPos = monolithGeo.attributes.position;
    for (let i = 0; i < mPos.count; i++) {
      const mx = mPos.getX(i);
      const my = mPos.getY(i);
      const mz = mPos.getZ(i);
      const n1 = Math.sin(mx * 3.4 + mz * 2.1) * 0.09;
      const n2 = Math.cos(mz * 5.2 - mx * 3.8) * 0.06;
      const topRound = my > 0.2 ? -Math.pow(mx / 1.15, 4) * 0.08 : 0;
      mPos.setXYZ(
        i,
        mx + (n1 + n2) * 0.65,
        my + (my > 0 ? n1 * 0.55 + topRound : 0),
        mz + (n1 - n2) * 0.65
      );
    }
    monolithGeo.computeVertexNormals();
    const monolithMat = new THREE.MeshStandardMaterial({
      map: tuffTex,
      bumpMap: tuffTex,
      bumpScale: 0.06,
      roughness: 0.96,
      metalness: 0.02,
      envMapIntensity: 0.14,
    });
    const monolithMesh = new THREE.Mesh(monolithGeo, monolithMat);
    monolithMesh.position.y = 0.48;
    monolithMesh.castShadow = true;
    monolithMesh.receiveShadow = true;
    centralMoundGroup.add(monolithMesh);

    const boulderRingGeo = new THREE.DodecahedronGeometry(0.28, 0);
    const boulderColors = [0x3b3530, 0x4d433b, 0x2f2b28, 0x5c4f44];
    for (let r = 0; r < 38; r++) {
      const ang = (r / 38) * Math.PI * 2 + (Math.random() - 0.5) * 0.12;
      const layer = r % 2 === 0 ? 1.0 : 1.24;
      const rx = Math.cos(ang) * (1.12 * layer + Math.random() * 0.18);
      const rz = Math.sin(ang) * (1.58 * layer + Math.random() * 0.22);
      const rockMat = new THREE.MeshStandardMaterial({
        color: boulderColors[r % boulderColors.length],
        roughness: 0.94,
        envMapIntensity: 0.14,
      });
      const rock = new THREE.Mesh(boulderRingGeo, rockMat);
      const rs = 0.65 + Math.random() * 0.85;
      rock.scale.set(rs * 1.2, rs * 0.82, rs);
      rock.position.set(rx, r % 2 === 0 ? 0.24 : 0.14, rz);
      rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      centralMoundGroup.add(rock);
    }

    const basket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.09, 0.08, 10),
      new THREE.MeshStandardMaterial({ color: 0xb48c50, roughness: 0.9, envMapIntensity: 0.18 })
    );
    basket.position.set(-0.22, 0.99, 1.15);
    const leafTray = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.04, 8),
      new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85, envMapIntensity: 0.18 })
    );
    leafTray.position.set(0.14, 0.97, 1.15);
    const marigoldOffer = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85, envMapIntensity: 0.22 })
    );
    marigoldOffer.position.set(0.14, 1.01, 1.15);
    const roseOffer = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 7, 7),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.85, envMapIntensity: 0.22 })
    );
    roseOffer.position.set(-0.02, 0.99, 1.1);
    centralMoundGroup.add(basket, leafTray, marigoldOffer, roseOffer);
    bunkerGroup.add(centralMoundGroup);

    // --- 5. SYMMETRICAL MEMORIAL TERRACE, BRICK PILLARS, RAILINGS & OBSERVATION TOWER ---
    const memorialTerraceGroup = new THREE.Group();

    // Symmetrical Red-Brick Shoulder Pillars on front of wing walls (x = ±2.90, z = 4.95, seated cleanly on y = 1.00)
    for (const side of [-1, 1]) {
      const px = side * 2.9;
      const pz = 4.95;
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.34, 0.52), brickMat);
      col.position.set(px, 1.67, pz);
      col.castShadow = true;
      const capBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.62), bluePaintMat);
      capBase.position.set(px, 2.4, pz);
      const capRoof = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.34, 4), brickMat);
      capRoof.rotation.y = Math.PI / 4;
      capRoof.position.set(px, 2.63, pz);
      memorialTerraceGroup.add(col, capBase, capRoof);

      // Clean green & blue pipe guardrails along both wing-walls (z = 1.15 to 4.70, terminating neatly at brick pillar)
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.55), bluePaintMat);
      topRail.position.set(px, 1.68, 2.925);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 3.55), greenRailMat);
      midRail.position.set(px, 1.36, 2.925);
      memorialTerraceGroup.add(topRail, midRail);

      for (let p = 0; p < 5; p++) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), greenRailMat);
        post.position.set(px, 1.36, 1.15 + p * 0.85);
        memorialTerraceGroup.add(post);
      }
    }

    // Symmetrical Front Portal Deck Green/Blue Railing (z = 1.15, x = -2.90..+2.90, seated flush on y = 1.00)
    const frontTopRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.08, 0.08), bluePaintMat);
    frontTopRail.position.set(0, 1.68, 1.15);
    const frontMidRail = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.06, 0.06), greenRailMat);
    frontMidRail.position.set(0, 1.36, 1.15);
    memorialTerraceGroup.add(frontTopRail, frontMidRail);
    for (let px = -2.1; px <= 2.15; px += 0.7) {
      const fPost = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.11), greenRailMat);
      fPost.position.set(px, 1.36, 1.15);
      memorialTerraceGroup.add(fPost);
    }

    // Clean Non-Overlapping 4-Tier Stepped Rectangular Cobble Amphitheater (seated flush at y = 1.00)
    for (let tier = 0; tier < 4; tier++) {
      const baseY = 1.0 + tier * 0.38;
      const zPos = 0.25 - tier * 0.44;
      const tierWidth = 5.82 + tier * 0.18;
      const tierWall = new THREE.Mesh(
        new THREE.BoxGeometry(tierWidth, 0.34, 0.44),
        cobbleMat
      );
      tierWall.position.set(0, baseY + 0.17, zPos);
      tierWall.castShadow = true;
      tierWall.receiveShadow = true;

      const blueLip = new THREE.Mesh(
        new THREE.BoxGeometry(tierWidth + 0.05, 0.04, 0.46),
        bluePaintMat
      );
      blueLip.position.set(0, baseY + 0.36, zPos);
      memorialTerraceGroup.add(tierWall, blueLip);
    }

    // Centered 3D Sculpted "BUNKER KALIADEM" Letters standing atop tier 3 (top = 2.52)
    const sign3D = create3DBunkerSignGroup(orangeSignMat);
    sign3D.position.set(0, 2.78, -1.07);
    memorialTerraceGroup.add(sign3D);

    // Solar Streetlamp Pole on Left Bank
    const lampPoleGroup = new THREE.Group();
    const poleY = getDirtMoundHeight(-5.8, 2.4);
    lampPoleGroup.position.set(-5.8, poleY, 2.4);
    const poleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 3.2, 8), darkPipeMat);
    poleShaft.position.y = 1.6;
    const solarPanel = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.55), darkPipeMat);
    solarPanel.position.set(0, 3.25, 0);
    solarPanel.rotation.x = 0.2;
    lampPoleGroup.add(poleShaft, solarPanel);
    memorialTerraceGroup.add(lampPoleGroup);

    // Three-Story Observation Tower (Gardu Pandang) on East/Right Plaza
    const towerGroup = new THREE.Group();
    towerGroup.position.set(9.2, getTerrainHeight(9.2, 3.4), 3.4);

    const towerPlinth = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.45, 3.3), cobbleMat);
    towerPlinth.position.y = 0.22;
    towerGroup.add(towerPlinth);

    const groundKiosk = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.65, 2.35), whitePlasterMat);
    groundKiosk.position.y = 1.25;
    groundKiosk.castShadow = true;
    towerGroup.add(groundKiosk);

    const kioskWindow = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.62, 0.08),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 })
    );
    kioskWindow.position.set(0, 1.35, 1.18);
    towerGroup.add(kioskWindow);

    const kioskSkirtRoof = new THREE.Mesh(new THREE.ConeGeometry(2.3, 0.65, 4), cleanConcreteMat);
    kioskSkirtRoof.rotation.y = Math.PI / 4;
    kioskSkirtRoof.position.y = 2.32;
    towerGroup.add(kioskSkirtRoof);

    const colOffsets = [
      [-0.95, -0.95],
      [0.95, -0.95],
      [-0.95, 0.95],
      [0.95, 0.95],
    ];
    colOffsets.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.15, 0.28), brickMat);
      col.position.set(cx, 3.92, cz);
      col.castShadow = true;
      towerGroup.add(col);
    });

    [3.32, 4.72].forEach((dy) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.14, 2.45), cleanConcreteMat);
      deck.position.y = dy;
      towerGroup.add(deck);
      const railFront = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.65, 0.08), greenRailMat);
      railFront.position.set(0, dy + 0.38, 1.14);
      const railBack = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.65, 0.08), greenRailMat);
      railBack.position.set(0, dy + 0.38, -1.14);
      const railLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 2.2), greenRailMat);
      railLeft.position.set(-1.14, dy + 0.38, 0);
      const railRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.65, 2.2), greenRailMat);
      railRight.position.set(1.14, dy + 0.38, 0);
      towerGroup.add(railFront, railBack, railLeft, railRight);
    });

    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.18, 2.95), bluePaintMat);
    topDeck.position.y = 5.95;
    const pFront = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.72, 0.12), bluePaintMat);
    pFront.position.set(0, 6.4, 1.39);
    const pBack = pFront.clone();
    pBack.position.set(0, 6.4, -1.39);
    const pLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 2.66), bluePaintMat);
    pLeft.position.set(-1.39, 6.4, 0);
    const pRight = pLeft.clone();
    pRight.position.set(1.39, 6.4, 0);
    towerGroup.add(topDeck, pFront, pBack, pLeft, pRight);

    colOffsets.forEach(([cx, cz]) => {
      const finial = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 4), whitePlasterMat);
      finial.rotation.y = Math.PI / 4;
      finial.position.set(cx * 1.45, 6.88, cz * 1.45);
      towerGroup.add(finial);
    });

    const extStair1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 2.8), bluePaintMat);
    extStair1.position.set(1.52, 3.6, 0);
    extStair1.rotation.x = -Math.PI / 4;
    towerGroup.add(extStair1);
    memorialTerraceGroup.add(towerGroup);

    // Concrete Information Signboard left of Tower
    const boardGroup = new THREE.Group();
    boardGroup.position.set(5.6, getTerrainHeight(5.6, 5.2), 5.2);
    const boardPanel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.1, 0.12), cleanConcreteMat);
    boardPanel.position.y = 1.45;
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 0.12), greenRailMat);
    postL.position.set(-0.9, 0.95, 0);
    const postR = postL.clone();
    postR.position.set(0.9, 0.95, 0);
    boardGroup.add(boardPanel, postL, postR);
    memorialTerraceGroup.add(boardGroup);

    // Grounded Gazebos (Right Ridge + Foreground Right Corner)
    const gazeboSpots: [number, number][] = [
      [8.4, -10.5],
      [12.2, 11.2],
    ];
    gazeboSpots.forEach(([gx, gz]) => {
      const gy = getTerrainHeight(gx, gz);
      const gzGroup = new THREE.Group();
      gzGroup.position.set(gx, gy, gz);
      const gBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.28, 2.2), cleanConcreteMat);
      gBase.position.y = 0.14;
      gzGroup.add(gBase);
      [
        [-0.85, -0.85],
        [0.85, -0.85],
        [-0.85, 0.85],
        [0.85, 0.85],
      ].forEach(([px, pz]) => {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.65, 0.14), brickMat);
        post.position.set(px, 0.98, pz);
        gzGroup.add(post);
      });
      const gRoof = new THREE.Mesh(new THREE.ConeGeometry(1.9, 0.98, 4), cleanConcreteMat);
      gRoof.rotation.y = Math.PI / 4;
      gRoof.position.y = 2.2;
      gzGroup.add(gRoof);
      memorialTerraceGroup.add(gzGroup);
    });

    // Symmetrical Entry Gate Pillars Flanking the Promenade Stairway
    for (const gx of [-1.62, 1.62]) {
      const gatePost = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.32), brickMat);
      gatePost.position.set(gx, 0.46, 12.74);
      const gateCap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 4), bluePaintMat);
      gateCap.rotation.y = Math.PI / 4;
      gateCap.position.set(gx, 1.02, 12.74);
      memorialTerraceGroup.add(gatePost, gateCap);
    }

    bunkerGroup.add(memorialTerraceGroup);

    // --- 5a. FOREGROUND PROMENADE WALKWAY & DETAILED GIFT SHOPS / WARUNGS (IMG_1106_83b1c67a.jpeg) ---
    const shopVillageGroup = new THREE.Group();

    // Stone Retaining Wall & Elevated X-Braced Viewing Promenade Fence (z = 12.75)
    for (const span of [
      { xStart: -19.2, xEnd: -1.75 },
      { xStart: 1.75, xEnd: 19.2 },
    ]) {
      const spanLen = span.xEnd - span.xStart;
      const midX = (span.xStart + span.xEnd) / 2;

      const retainWall = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen, 1.95, 0.42),
        cobbleMat
      );
      retainWall.position.set(midX, -0.95, 12.75);
      retainWall.receiveShadow = true;
      shopVillageGroup.add(retainWall);

      const walkDeck = new THREE.Mesh(
        new THREE.BoxGeometry(spanLen, 0.14, 0.9),
        cleanConcreteMat
      );
      walkDeck.position.set(midX, -0.05, 12.55);
      walkDeck.receiveShadow = true;
      shopVillageGroup.add(walkDeck);

      const topRail = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.06, 0.07), darkPipeMat);
      topRail.position.set(midX, 0.95, 12.76);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.05, 0.06), darkPipeMat);
      botRail.position.set(midX, 0.12, 12.76);
      shopVillageGroup.add(topRail, botRail);

      const bayW = 1.45;
      const bayCount = Math.floor(spanLen / bayW);
      const actualBayW = spanLen / bayCount;
      const diagLen = Math.hypot(actualBayW, 0.8);
      const diagAng = Math.atan2(0.8, actualBayW);

      for (let b = 0; b <= bayCount; b++) {
        const px = span.xStart + b * actualBayW;
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.96, 0.06), darkPipeMat);
        post.position.set(px, 0.48, 12.76);
        shopVillageGroup.add(post);

        if (b < bayCount) {
          const cx = px + actualBayW / 2;
          const xBrace1 = new THREE.Mesh(
            new THREE.BoxGeometry(diagLen, 0.032, 0.032),
            darkPipeMat
          );
          xBrace1.position.set(cx, 0.53, 12.76);
          xBrace1.rotation.z = diagAng;
          const xBrace2 = new THREE.Mesh(
            new THREE.BoxGeometry(diagLen, 0.032, 0.032),
            darkPipeMat
          );
          xBrace2.position.set(cx, 0.53, 12.76);
          xBrace2.rotation.z = -diagAng;
          shopVillageGroup.add(xBrace1, xBrace2);
        }
      }
    }

    // Central Concrete Promenade Stairway Descending to Shop Lane (z = 12.8..15.6, y = 0..-1.85)
    for (let st = 0; st < 7; st++) {
      const topY = -st * (1.85 / 7);
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 0.46), cleanConcreteMat);
      step.position.set(0, topY - 0.17, 13.0 + st * 0.4);
      step.castShadow = true;
      step.receiveShadow = true;
      shopVillageGroup.add(step);
    }

    // Materials for Foreground Gift Shops & Warungs
    const roofRustMat = new THREE.MeshStandardMaterial({
      map: roofRustTex,
      roughness: 0.72,
      metalness: 0.35,
    });
    const roofZincMat = new THREE.MeshStandardMaterial({
      map: roofZincTex,
      roughness: 0.54,
      metalness: 0.52,
    });
    const roofPatchMat = new THREE.MeshStandardMaterial({
      map: roofPatchTex,
      roughness: 0.62,
      metalness: 0.42,
    });
    const timberWallMat = new THREE.MeshStandardMaterial({
      map: timberSidingTex,
      roughness: 0.88,
      metalness: 0.03,
    });
    const shopWoodFrameMat = new THREE.MeshStandardMaterial({
      color: 0x4b3626,
      roughness: 0.86,
    });
    const shopInnerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x201c19,
      roughness: 0.92,
    });
    const tarpBlueGreyMat = new THREE.MeshStandardMaterial({
      color: 0xa5b4c4,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const tarpCreamMat = new THREE.MeshStandardMaterial({
      color: 0xe5dec9,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const windowGlassMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.18,
      metalness: 0.45,
    });
    const tankRedMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.42,
      metalness: 0.08,
    });
    const shopLampGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6,
      emissive: 0xffc864,
      emissiveIntensity: 1.65,
    });
    const shirtColors = [0xdc2626, 0x0284c7, 0xf59e0b, 0xf8fafc, 0x16a34a];
    const shirtMats = shirtColors.map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.82 })
    );

    const bannerTextures: THREE.CanvasTexture[] = [
      bannerGiftLeftTex,
      bannerWarungTex,
      bannerSouvenirRightTex,
      bannerJeepBaseTex,
    ];

    interface ShopConfig {
      x: number;
      z: number;
      width: number;
      depth: number;
      roofMat: THREE.Material;
      wallMat: THREE.Material;
      tarpMat: THREE.Material;
      bannerTex?: THREE.CanvasTexture;
      hasGiftRack: boolean;
      hasGlazedWindow: boolean;
      hasStairs: boolean;
      stairSide: -1 | 1;
    }

    const buildShopStall = (cfg: ShopConfig) => {
      const g = new THREE.Group();
      const baseFloorY = -1.68;
      g.position.set(cfg.x, 0, cfg.z);

      // 1. Stone & Concrete Stilt Plinth Grounded Firmly in Slope
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.width, 0.85, cfg.depth),
        cobbleMat
      );
      plinth.position.set(0, baseFloorY - 0.425, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      g.add(plinth);

      // Concrete veranda floor lip on storefront side (+Z)
      const porch = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.width + 0.2, 0.16, 1.05),
        cleanConcreteMat
      );
      porch.position.set(0, baseFloorY - 0.08, cfg.depth / 2 + 0.48);
      porch.receiveShadow = true;
      g.add(porch);

      // 2. Timber / Concrete Walls & Open Shop Recess
      const wallH = 2.08;
      const rearWall = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.width, wallH, 0.16),
        cfg.wallMat
      );
      rearWall.position.set(0, baseFloorY + wallH / 2, -cfg.depth / 2 + 0.08);
      rearWall.castShadow = true;
      g.add(rearWall);

      for (const s of [-1, 1]) {
        const sideWall = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, wallH, cfg.depth),
          cfg.wallMat
        );
        sideWall.position.set(s * (cfg.width / 2 - 0.08), baseFloorY + wallH / 2, 0);
        sideWall.castShadow = true;
        g.add(sideWall);
      }

      // Dark shop interior recess + warm hanging bulb
      const interiorBack = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.width - 0.34, wallH - 0.15, 0.08),
        shopInnerDarkMat
      );
      interiorBack.position.set(0, baseFloorY + wallH / 2, -cfg.depth / 2 + 0.22);
      const interiorBulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        shopLampGlowMat
      );
      interiorBulb.position.set(0, baseFloorY + wallH - 0.28, 0.45);
      g.add(interiorBack, interiorBulb);

      // 3. Detailed Storefront: Service Counter OR Glazed Showcase Windows + Pillars
      for (const px of [-cfg.width / 2 + 0.1, 0, cfg.width / 2 - 0.1]) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, wallH, 0.14),
          shopWoodFrameMat
        );
        post.position.set(px, baseFloorY + wallH / 2, cfg.depth / 2 - 0.07);
        g.add(post);
      }

      if (cfg.hasGlazedWindow) {
        // Multi-pane blue/white glazed storefront matching right foreground shop in IMG_1106_83b1c67a.jpeg
        const lowerBase = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.width - 0.32, 0.72, 0.14),
          cleanConcreteMat
        );
        lowerBase.position.set(0, baseFloorY + 0.36, cfg.depth / 2 - 0.07);
        const glassPane = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.width - 0.38, 1.05, 0.06),
          windowGlassMat
        );
        glassPane.position.set(0, baseFloorY + 1.24, cfg.depth / 2 - 0.07);
        const frameTop = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.width - 0.26, 0.1, 0.14),
          bluePaintMat
        );
        frameTop.position.set(0, baseFloorY + 1.78, cfg.depth / 2 - 0.07);
        g.add(lowerBase, glassPane, frameTop);
      } else {
        // Open wooden warung & souvenir counter
        const counterWall = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.width - 0.32, 0.85, 0.14),
          cfg.wallMat
        );
        counterWall.position.set(0, baseFloorY + 0.425, cfg.depth / 2 - 0.07);
        const counterTop = new THREE.Mesh(
          new THREE.BoxGeometry(cfg.width - 0.24, 0.08, 0.56),
          shopWoodFrameMat
        );
        counterTop.position.set(0, baseFloorY + 0.88, cfg.depth / 2 + 0.08);
        g.add(counterWall, counterTop);
      }

      // 4. Overhanging Pitched Corrugated Metal Roof (slightly tilted south for realistic rain shed)
      const roofW = cfg.width + 0.75;
      const roofD = cfg.depth + 1.35;
      const roofSheet = new THREE.Mesh(
        new THREE.BoxGeometry(roofW, 0.08, roofD),
        cfg.roofMat
      );
      roofSheet.position.set(0, baseFloorY + wallH + 0.18, 0.28);
      roofSheet.rotation.x = 0.095;
      roofSheet.castShadow = true;
      roofSheet.receiveShadow = true;
      g.add(roofSheet);

      // Front eave timber fascia & rolled tarp awning
      const eaveFascia = new THREE.Mesh(
        new THREE.BoxGeometry(roofW + 0.04, 0.12, 0.08),
        shopWoodFrameMat
      );
      eaveFascia.position.set(0, baseFloorY + wallH - 0.05, cfg.depth / 2 + 0.92);
      g.add(eaveFascia);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.width - 0.2, 0.65, 0.06),
        cfg.tarpMat
      );
      awning.position.set(0, baseFloorY + wallH - 0.32, cfg.depth / 2 + 0.52);
      awning.rotation.x = -0.35;
      g.add(awning);

      // 5. Crisp Shop Sign Banner on Front Eave
      if (cfg.bannerTex) {
        const signMat = new THREE.MeshStandardMaterial({
          map: cfg.bannerTex,
          roughness: 0.65,
        });
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.78, 0.06), signMat);
        signBoard.position.set(0, baseFloorY + wallH + 0.16, cfg.depth / 2 + 0.96);
        g.add(signBoard);
      }

      // 6. Gift Shop Display Table, Souvenir Crates, Hanging T-Shirt Rack & Warung Bench
      if (cfg.hasGiftRack) {
        const tableTop = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 0.06, 0.68),
          shopWoodFrameMat
        );
        tableTop.position.set(-cfg.width * 0.22, baseFloorY + 0.68, cfg.depth / 2 + 0.45);
        g.add(tableTop);
        for (const lx of [-0.66, 0.66]) {
          const leg = new THREE.Mesh(
            new THREE.BoxGeometry(0.06, 0.68, 0.54),
            shopWoodFrameMat
          );
          leg.position.set(-cfg.width * 0.22 + lx, baseFloorY + 0.34, cfg.depth / 2 + 0.45);
          g.add(leg);
        }
        // Stacked gift boxes / souvenir jars on table
        for (let bx = 0; bx < 4; bx++) {
          const giftBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.18 + (bx % 2) * 0.08, 0.22),
            shirtMats[(bx + 1) % shirtMats.length]
          );
          giftBox.position.set(
            -cfg.width * 0.22 - 0.45 + bx * 0.3,
            baseFloorY + 0.8,
            cfg.depth / 2 + 0.45
          );
          g.add(giftBox);
        }

        // Hanging Merapi Souvenir T-Shirt Rack
        const rackBar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.02, 0.02, 1.45, 8),
          darkPipeMat
        );
        rackBar.rotation.z = Math.PI / 2;
        rackBar.position.set(cfg.width * 0.24, baseFloorY + 1.42, cfg.depth / 2 + 0.42);
        g.add(rackBar);
        for (let sh = 0; sh < 5; sh++) {
          const shirt = new THREE.Mesh(
            new THREE.BoxGeometry(0.22, 0.44, 0.05),
            shirtMats[sh % shirtMats.length]
          );
          shirt.position.set(
            cfg.width * 0.24 - 0.52 + sh * 0.26,
            baseFloorY + 1.18,
            cfg.depth / 2 + 0.42
          );
          g.add(shirt);
        }
      } else {
        // Warung wooden bench & red/blue plastic stools
        const bench = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 0.08, 0.42),
          shopWoodFrameMat
        );
        bench.position.set(-cfg.width * 0.15, baseFloorY + 0.42, cfg.depth / 2 + 0.52);
        g.add(bench);
        for (let st = 0; st < 2; st++) {
          const stool = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.19, 0.42, 8),
            st === 0 ? tankRedMat : bluePaintMat
          );
          stool.position.set(cfg.width * 0.25 + st * 0.55, baseFloorY + 0.21, cfg.depth / 2 + 0.55);
          g.add(stool);
        }
      }

      // 7. Flanking Front Concrete Stairs Descending onto Foreground Shop Lane
      if (cfg.hasStairs) {
        const stairX = cfg.stairSide * (cfg.width / 2 + 0.48);
        for (let s = 0; s < 5; s++) {
          const stMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 0.34, 0.48),
            cleanConcreteMat
          );
          stMesh.position.set(stairX, baseFloorY - 0.1 - s * 0.16, cfg.depth / 2 + 0.2 + s * 0.45);
          stMesh.receiveShadow = true;
          g.add(stMesh);
        }
      }

      return g;
    };

    const shopConfigs: ShopConfig[] = [
      {
        x: -16.2,
        z: 17.6,
        width: 4.4,
        depth: 4.4,
        roofMat: roofRustMat,
        wallMat: timberWallMat,
        tarpMat: tarpCreamMat,
        hasGiftRack: false,
        hasGlazedWindow: false,
        hasStairs: true,
        stairSide: -1,
      },
      {
        x: -11.0,
        z: 17.4,
        width: 5.5,
        depth: 4.6,
        roofMat: roofRustMat,
        wallMat: timberWallMat,
        tarpMat: tarpCreamMat,
        bannerTex: bannerGiftLeftTex,
        hasGiftRack: true,
        hasGlazedWindow: false,
        hasStairs: false,
        stairSide: 1,
      },
      {
        x: -5.2,
        z: 17.3,
        width: 5.2,
        depth: 4.5,
        roofMat: roofPatchMat,
        wallMat: weatheredWallMat,
        tarpMat: tarpBlueGreyMat,
        bannerTex: bannerWarungTex,
        hasGiftRack: false,
        hasGlazedWindow: false,
        hasStairs: false,
        stairSide: -1,
      },
      {
        x: 5.3,
        z: 17.3,
        width: 5.4,
        depth: 4.6,
        roofMat: roofZincMat,
        wallMat: timberWallMat,
        tarpMat: tarpBlueGreyMat,
        bannerTex: bannerSouvenirRightTex,
        hasGiftRack: true,
        hasGlazedWindow: true,
        hasStairs: true,
        stairSide: -1,
      },
      {
        x: 11.4,
        z: 17.5,
        width: 5.8,
        depth: 4.7,
        roofMat: roofZincMat,
        wallMat: whitePlasterMat,
        tarpMat: tarpBlueGreyMat,
        bannerTex: bannerJeepBaseTex,
        hasGiftRack: true,
        hasGlazedWindow: true,
        hasStairs: true,
        stairSide: 1,
      },
    ];

    shopConfigs.forEach((cfg) => {
      shopVillageGroup.add(buildShopStall(cfg));
    });

    // Iconic Red Polyethylene Water Tanks (Toren Air) on Raised Scaffold Towers Behind Shop Eaves
    const tankTowers: { x: number; z: number; count: number }[] = [
      { x: -8.05, z: 14.55, count: 2 },
      { x: 2.45, z: 14.55, count: 1 },
    ];
    tankTowers.forEach((tt) => {
      const stand = new THREE.Group();
      stand.position.set(tt.x, -2.0, tt.z);
      const standBase = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 2.35, 0.9),
        shopWoodFrameMat
      );
      standBase.position.y = 1.175;
      stand.add(standBase);

      for (let k = 0; k < tt.count; k++) {
        const ox = tt.count === 2 ? (k === 0 ? -0.28 : 0.28) : 0;
        const tankBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.28, 0.28, 0.72, 14),
          tankRedMat
        );
        tankBody.position.set(ox, 2.71, 0);
        tankBody.castShadow = true;
        const tankLid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.26, 0.1, 14),
          darkPipeMat
        );
        tankLid.position.set(ox, 3.12, 0);
        stand.add(tankBody, tankLid);
      }
      shopVillageGroup.add(stand);
    });

    // Concrete Sidewalk Promenade Along Front of Shops (z = 20.6..22.9) + Flanking Green Shrubs
    const shopLane = new THREE.Mesh(
      new THREE.BoxGeometry(37.5, 0.12, 2.3),
      cleanConcreteMat
    );
    shopLane.position.set(0, -1.9, 21.8);
    shopLane.receiveShadow = true;
    shopVillageGroup.add(shopLane);

    const shopShrubGeo = new THREE.IcosahedronGeometry(0.68, 1);
    const shopShrubMat = new THREE.MeshStandardMaterial({
      map: foliageTex,
      color: 0x3f6b2c,
      roughness: 0.9,
    });
    const shopShrubSpots: [number, number, number][] = [
      [-20.2, 19.6, 1.35],
      [-15.6, 23.6, 1.1],
      [-9.2, 23.7, 0.95],
      [-2.35, 19.4, 0.78],
      [4.5, 23.7, 0.95],
      [11.8, 23.6, 1.05],
      [16.8, 19.8, 1.3],
      [18.2, 23.3, 1.2],
    ];
    shopShrubSpots.forEach(([sx, sz, ss]) => {
      const sy = getTerrainHeight(sx, sz);
      const bush = new THREE.Mesh(shopShrubGeo, shopShrubMat);
      bush.position.set(sx, sy + 0.45 * ss, sz);
      bush.scale.set(ss * 1.15, ss * 0.95, ss * 1.15);
      bush.castShadow = true;
      shopVillageGroup.add(bush);
    });

    bunkerGroup.add(shopVillageGroup);

    // --- 5b. SEAMLESS GRASS-BLENDED VOLCANIC DIRT & TURF COVERING OVER BUNKER ---
    const bunkerDirtCoverGroup = new THREE.Group();
    // Share terrainTex grain so border seams feather invisibly into surrounding grass slope
    const dirtCoverMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      vertexColors: true,
      roughness: 0.95,
      metalness: 0.02,
      envMapIntensity: 0.55,
    });

    const buildDirtPatch = (
      width: number,
      depth: number,
      cx: number,
      cz: number,
      segX: number,
      segZ: number
    ) => {
      const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
      geo.rotateX(-Math.PI / 2);
      geo.translate(cx, 0, cz);
      const pos = geo.attributes.position;
      const cols = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const pz = pos.getZ(i);
        const py = getDirtMoundHeight(px, pz);
        pos.setY(i, py);

        const { soilMix } = getDirtMoundBlend(px, pz);
        // Smoothly interpolate from exact surrounding grass RGB (0.56, 0.56, 0.39) to dark volcanic loam (0.37, 0.34, 0.27)
        const patchVar = 0.035 * Math.sin(px * 0.9 + pz * 0.7);
        _c.setRGB(
          THREE.MathUtils.lerp(0.56, 0.37 + patchVar, soilMix),
          THREE.MathUtils.lerp(0.56, 0.34 + patchVar * 0.8, soilMix),
          THREE.MathUtils.lerp(0.39, 0.27, soilMix)
        );
        cols[i * 3] = _c.r;
        cols[i * 3 + 1] = _c.g;
        cols[i * 3 + 2] = _c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, dirtCoverMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Main arched volcanic earth berm burying the concrete tunnel body behind the cobble terrace
    bunkerDirtCoverGroup.add(buildDirtPatch(17.6, 13.0, 0, -7.74, 52, 40));
    // Left and right earth banks hugging the exterior wing-walls and feathering cleanly into grass
    bunkerDirtCoverGroup.add(buildDirtPatch(5.22, 7.0, -5.79, 2.25, 20, 24));
    bunkerDirtCoverGroup.add(buildDirtPatch(5.22, 7.0, 5.79, 2.25, 20, 24));

    // Dense Multi-Blade Grass Tufts Blending Dirt Mound Shoulders & Skirt into Surrounding Meadow
    const moundClumpCount = 190;
    const moundGrassGeo = new THREE.ConeGeometry(0.16, 0.72, 4);
    moundGrassGeo.translate(0, 0.36, 0);
    const moundGrass = new THREE.InstancedMesh(moundGrassGeo, grassMat, moundClumpCount * 3);
    const moundRocks = new THREE.InstancedMesh(fieldRockGeo, fieldRockMat, 30);

    for (let i = 0; i < moundClumpCount; i++) {
      const onFlank = i >= 135;
      let gx = 0;
      let gz = 0;
      if (onFlank) {
        const side = i % 2 === 0 ? -1 : 1;
        gx = side * (4.35 + Math.random() * 4.2);
        gz = -1.2 + Math.random() * 6.6;
      } else {
        // Favor side shoulders & north transition skirt while leaving small worn trail on center crown
        const side = i % 2 === 0 ? -1 : 1;
        const onSkirt = i % 3 !== 0;
        gx = onSkirt ? side * (2.2 + Math.random() * 6.4) : (Math.random() - 0.5) * 4.4;
        gz = -1.45 - Math.random() * 12.6;
      }
      const gy = getDirtMoundHeight(gx, gz);
      const s = 0.55 + Math.random() * 0.8;

      for (let k = 0; k < 3; k++) {
        const ang = (k / 3) * Math.PI * 2 + Math.random();
        dummy.position.set(gx + Math.cos(ang) * 0.16, gy - 0.04, gz + Math.sin(ang) * 0.16);
        dummy.rotation.set(
          (Math.random() - 0.5) * 0.42,
          ang,
          (Math.random() - 0.5) * 0.42
        );
        dummy.scale.set(s * 1.08, s, s * 1.08);
        dummy.updateMatrix();
        moundGrass.setMatrixAt(i * 3 + k, dummy.matrix);
        leafCol.setHSL(0.17 + Math.random() * 0.08, 0.42, 0.31 + Math.random() * 0.1);
        moundGrass.setColorAt(i * 3 + k, leafCol);
      }
    }
    moundGrass.computeBoundingSphere();

    for (let i = 0; i < 30; i++) {
      const rx = (Math.random() - 0.5) * 13.4;
      const rz = -1.8 - Math.random() * 10.6;
      const ry = getDirtMoundHeight(rx, rz);
      const s = 0.35 + Math.random() * 0.65;
      dummy.position.set(rx, ry + 0.06 * s, rz);
      dummy.scale.set(s * 1.25, s * 0.68, s);
      dummy.rotation.set(Math.random(), Math.random(), Math.random());
      dummy.updateMatrix();
      moundRocks.setMatrixAt(i, dummy.matrix);
    }
    moundRocks.computeBoundingSphere();
    bunkerDirtCoverGroup.add(moundGrass, moundRocks);
    scene.add(bunkerDirtCoverGroup);

    // --- 6. ERA-DYNAMIC VOLCANIC DEPOSITS ---
    const burial2006Geo = new THREE.ConeGeometry(5.6, 2.1, 20);
    burial2006Geo.scale(1.2, 1, 1.3);
    const burial2006Mat = new THREE.MeshStandardMaterial({
      color: 0x5c4b41,
      emissive: 0x451203,
      emissiveIntensity: 0.35,
      roughness: 0.96,
    });
    const burial2006Mesh = new THREE.Mesh(burial2006Geo, burial2006Mat);
    burial2006Mesh.position.set(0, -0.75, 2.2);
    burial2006Mesh.visible = false;
    scene.add(burial2006Mesh);

    const burial2010Geo = new THREE.BoxGeometry(16, 4.1, 13.5, 16, 4, 16);
    const b10Pos = burial2010Geo.attributes.position;
    for (let i = 0; i < b10Pos.count; i++) {
      const y = b10Pos.getY(i);
      if (y > 1.5) {
        b10Pos.setY(i, y + Math.sin(b10Pos.getX(i) * 0.5) * 0.3);
      }
    }
    burial2010Geo.computeVertexNormals();
    const burial2010Mat = new THREE.MeshStandardMaterial({
      color: 0x69635d,
      roughness: 0.96,
    });
    const burial2010Mesh = new THREE.Mesh(burial2010Geo, burial2010Mat);
    burial2010Mesh.position.set(0, 0.15, 0.6);
    burial2010Mesh.visible = false;
    scene.add(burial2010Mesh);

    // --- 7. INTERACTIVE 3D HOTSPOTS (Layer 1) ---
    const clickableMeshes: THREE.Mesh[] = [];
    const pinGeo = new THREE.SphereGeometry(0.18, 14, 14);
    HOTSPOTS.forEach((hs) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x9a3412,
        emissive: 0x9a3412,
        emissiveIntensity: 0.72,
        roughness: 0.3,
      });
      const pin = new THREE.Mesh(pinGeo, mat);
      pin.position.set(...hs.position);
      pin.layers.enable(1);
      pin.userData.hotspot = hs;
      scene.add(pin);
      clickableMeshes.push(pin);
    });

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const mouse = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    let activeLookPointerId: number | null = null;
    let lastLookX = 0;
    let lastLookY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
      if (stateRef.current.viewMode === 'pov' && activeLookPointerId === null) {
        activeLookPointerId = e.pointerId;
        lastLookX = e.clientX;
        lastLookY = e.clientY;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (stateRef.current.viewMode !== 'pov' || e.pointerId !== activeLookPointerId) return;
      const dx = e.clientX - lastLookX;
      const dy = e.clientY - lastLookY;
      lastLookX = e.clientX;
      lastLookY = e.clientY;
      stateRef.current.povYaw -= dx * 0.0046;
      stateRef.current.povPitch = THREE.MathUtils.clamp(
        stateRef.current.povPitch - dy * 0.0046,
        -1.22,
        1.22
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
      }
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hs = hits[0].object.userData.hotspot as HotspotInfo | undefined;
        if (hs) onHotspotSelectRef.current(hs);
      }
    };
    const onPointerCancel = (e: PointerEvent) => {
      if (e.pointerId === activeLookPointerId) {
        activeLookPointerId = null;
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);

    // Keyboard controls for 1st-Person Walk POV
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (stateRef.current.viewMode !== 'pov') return;

      const code = e.code;
      stateRef.current.keys[code] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
        e.preventDefault();
      }
      if (code === 'KeyE') {
        setDoorsOpen((prev) => !prev);
      } else if (code === 'KeyF') {
        setFlashlightOn((prev) => !prev);
      } else if (code === 'Escape') {
        setViewMode('orbit');
        syncModeCallbackRef.current('orbit', 'overview');
        stateRef.current.camTargetPos.set(...CAMERA_PRESETS.overview.pos);
        stateRef.current.ctrlTargetPos.set(...CAMERA_PRESETS.overview.target);
        stateRef.current.targetFov = CAMERA_PRESETS.overview.fov;
        stateRef.current.transitionActive = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys[e.code] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    syncModeCallbackRef.current = (mode: ViewMode) => {
      if (mode === 'pov') {
        controls.enabled = false;
        camera.fov = 64;
        camera.updateProjectionMatrix();
        camera.position.copy(stateRef.current.povPos);
        camera.rotation.set(stateRef.current.povPitch, stateRef.current.povYaw, 0);
      } else {
        controls.enabled = true;
        camera.fov = CAMERA_PRESETS.overview.fov;
        camera.updateProjectionMatrix();
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

      const isPresent = currentEra === 'present';
      memorialTerraceGroup.visible = isPresent && !isCutaway;
      shopVillageGroup.visible = isPresent && !isCutaway;
      skyCloudsGroup.visible = currentEra === 'present' || currentEra === 'pre2006';
      centralMoundGroup.visible = isPresent;
      mudSpillMesh.visible = isPresent;
      tunnelArchGroup.visible = !isCutaway;
      bunkerDirtCoverGroup.visible = !isCutaway;

      burial2006Mesh.visible = currentEra === 'post2006' && !isCutaway;
      burial2010Mesh.visible = currentEra === '2010' && !isCutaway;

      interiorCenterLight.intensity = isCutaway ? 1.85 : 0.58;
      interiorRearLight.intensity = isCutaway ? 1.15 : 0.24;
      bathroomLampLight.intensity = isCutaway ? 1.1 : 0.52;
      portalDaylightBounce.intensity = isCutaway ? 1.4 : 0.55;

      if (currentEra === 'pre2006') {
        cleanConcreteMat.color.setHex(0xe5e2db);
        weatheredWallMat.color.setHex(0x9a948a);
        steelDoorMat.color.setHex(0x636a70);
        dirtCoverMat.color.setHex(0x889974);
      } else if (currentEra === 'post2006') {
        cleanConcreteMat.color.setHex(0x887e75);
        weatheredWallMat.color.setHex(0x635951);
        steelDoorMat.color.setHex(0x523e36);
        dirtCoverMat.color.setHex(0x6b6056);
      } else {
        cleanConcreteMat.color.setHex(0xd4cfc6);
        weatheredWallMat.color.setHex(0x7c756b);
        steelDoorMat.color.setHex(0x6b655f);
        dirtCoverMat.color.setHex(0xffffff);
      }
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
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (sync && status === gl.UNSIGNALED) {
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

      const outerTarget = st.doorsOpen ? Math.PI * 0.56 : 0;
      outerLeftDoorPivot.rotation.y = THREE.MathUtils.damp(
        outerLeftDoorPivot.rotation.y,
        -outerTarget,
        7,
        dt
      );
      outerRightDoorPivot.rotation.y = THREE.MathUtils.damp(
        outerRightDoorPivot.rotation.y,
        outerTarget,
        7,
        dt
      );
      innerDoorPivot.rotation.y = THREE.MathUtils.damp(
        innerDoorPivot.rotation.y,
        st.doorsOpen ? -Math.PI * 0.52 : 0,
        7,
        dt
      );

      for (const p of plumePuffs) {
        p.mesh.position.x = p.baseX + Math.sin(elapsed * 0.35 + p.offset) * 1.6;
        p.mesh.position.y = p.baseY + Math.cos(elapsed * 0.28 + p.offset) * 0.55;
      }

      for (const cl of cloudClusters) {
        cl.group.position.x = cl.baseX + Math.sin(elapsed * cl.speed + cl.phase) * 16;
      }

      if (st.viewMode === 'pov') {
        const k = st.keys;
        const keyFwd =
          (k['KeyW'] || k['ArrowUp'] ? 1 : 0) - (k['KeyS'] || k['ArrowDown'] ? 1 : 0);
        const keyStrafe =
          (k['KeyD'] || k['ArrowRight'] ? 1 : 0) - (k['KeyA'] || k['ArrowLeft'] ? 1 : 0);

        const moveFwd = THREE.MathUtils.clamp(keyFwd - st.joyY, -1, 1);
        const moveStrafe = THREE.MathUtils.clamp(keyStrafe + st.joyX, -1, 1);

        if (Math.abs(moveFwd) > 0.02 || Math.abs(moveStrafe) > 0.02) {
          const speed = k['ShiftLeft'] || k['ShiftRight'] ? 4.8 : 2.95;
          _povForward.set(-Math.sin(st.povYaw), 0, -Math.cos(st.povYaw));
          _povRight.set(Math.cos(st.povYaw), 0, -Math.sin(st.povYaw));

          const stepX = (_povForward.x * moveFwd + _povRight.x * moveStrafe) * speed * dt;
          const stepZ = (_povForward.z * moveFwd + _povRight.z * moveStrafe) * speed * dt;

          const curX = st.povPos.x;
          const curZ = st.povPos.z;
          const nextX = curX + stepX;
          const nextZ = curZ + stepZ;

          let finalX = curX;
          let finalZ = curZ;
          if (isPovWalkable(nextX, curZ, st.povFloorY, st.doorsOpen)) {
            finalX = nextX;
          }
          if (isPovWalkable(finalX, nextZ, st.povFloorY, st.doorsOpen)) {
            finalZ = nextZ;
          }
          st.povPos.x = finalX;
          st.povPos.z = finalZ;
        }

        const targetFloorY = getPovFloorY(st.povPos.x, st.povPos.z, st.povFloorY);
        st.povFloorY = THREE.MathUtils.damp(st.povFloorY, targetFloorY, 12, dt);
        st.povPos.y = st.povFloorY + EYE_HEIGHT;

        camera.position.copy(st.povPos);
        camera.rotation.set(st.povPitch, st.povYaw, 0);

        povHeadlamp.intensity = st.flashlightOn ? 3.2 : 0;
        povHeadlamp.position.copy(camera.position);
        _lookDir.set(0, 0, -1).applyEuler(camera.rotation);
        povHeadlampTarget.position.copy(camera.position).addScaledVector(_lookDir, 6);
      } else {
        povHeadlamp.intensity = 0;

        if (st.transitionActive) {
          _targetCamPos.copy(st.camTargetPos);
          _targetCtrlPos.copy(st.ctrlTargetPos);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 5.2, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 5.2, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 5.2, dt);

          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetCtrlPos.x, 5.2, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetCtrlPos.y, 5.2, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetCtrlPos.z, 5.2, dt);

          if (Math.abs(camera.fov - st.targetFov) > 0.05) {
            camera.fov = THREE.MathUtils.damp(camera.fov, st.targetFov, 5.2, dt);
            camera.updateProjectionMatrix();
          }

          if (
            camera.position.distanceTo(_targetCamPos) < 0.04 &&
            controls.target.distanceTo(_targetCtrlPos) < 0.04
          ) {
            st.transitionActive = false;
          }
        }
        controls.update();
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(animate);
      } else {
        frameId = requestAnimationFrame(animate);
      }
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1000;
      const h = container.clientHeight || 640;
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
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      envRT.dispose();
      [
        cleanConcreteTex,
        plasterTex,
        corrugatedMap,
        corrugatedBump,
        floorTileMap,
        floorTileRough,
        mudSpillTex,
        tuffTex,
        bathTileTex,
        cobbleTex,
        steelTex,
        terrainTex,
        foliageTex,
        merapiSlopeTex,
        roofRustTex,
        roofZincTex,
        roofPatchTex,
        timberSidingTex,
        ...bannerTextures,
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

  // Touch & mouse virtual analog joystick handlers for First-Person POV
  const joyPointerIdRef = useRef<number | null>(null);
  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const base = joystickBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR && dist > 0) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    stateRef.current.joyX = dx / maxR;
    stateRef.current.joyY = dy / maxR;
  };

  const resetJoystick = () => {
    joyPointerIdRef.current = null;
    setJoyKnob({ x: 0, y: 0 });
    stateRef.current.joyX = 0;
    stateRef.current.joyY = 0;
  };

  const currentEraInfo = ERA_DETAILS[era];

  return (
    <section id="virtual-tour" className="border-b border-[#D6CEBE] bg-[#1C1917] text-[#FBF9F5]">
      <div className="mx-auto max-w-6xl px-6 pt-12 pb-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D97706] font-medium mb-2">
              Interactive WebGL Reconstruction
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#FBF9F5]">
              3D Virtual Tour of Bunker Kaliadem
            </h2>
            <p className="mt-2 text-sm text-stone-300 max-w-xl">
              Explore the symmetrical concrete entrance, step into the corrugated tunnel vault and tiled bathroom, or walk inside the bunker in First-Person POV.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => exitPovMode('overview')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'orbit'
                  ? 'border-stone-200 bg-[#FBF9F5] text-[#1C1917]'
                  : 'border-stone-600 bg-stone-800 text-stone-200 hover:bg-stone-700'
              }`}
            >
              <Orbit className="w-4 h-4" aria-hidden="true" />
              <span>Orbit View</span>
            </button>
            <button
              type="button"
              onClick={() => enterPovMode('portal')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap ${
                viewMode === 'pov'
                  ? 'border-amber-400 bg-amber-500 text-stone-950'
                  : 'border-amber-500/80 bg-[#9A3412] text-white hover:bg-[#b83f17]'
              }`}
            >
              <Footprints className="w-4 h-4" aria-hidden="true" />
              <span>Enter Bunker (1st-Person Walk)</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3D Viewport Container */}
      <div className="relative mx-auto max-w-6xl px-6 pb-12">
        <div className="relative h-[560px] sm:h-[640px] w-full overflow-hidden border border-stone-700 bg-[#23201e] select-none">
          {!webglUnavailable ? (
            <div
              ref={mountRef}
              className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
              aria-label="Interactive 3D reconstruction of Bunker Kaliadem interior and exterior grounds"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
              <img
                src="/assets/aistudio/image_4236bc81.jpeg"
                alt="Symmetrical aerial view of Bunker Kaliadem and Mount Merapi"
                className="mb-4 max-h-64 border border-stone-600 object-cover"
                referrerPolicy="no-referrer"
              />
              <p className="font-serif text-xl text-stone-100">
                3D WebGL viewport unavailable on this browser context
              </p>
              <p className="mt-1 text-sm text-stone-400">
                Use the interactive archival photo gallery below to inspect the bunker interior and exterior.
              </p>
            </div>
          )}

          {/* Top-Left Minimal Era Readout */}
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

          {/* First-Person POV Controls Hint & Quick Status */}
          {viewMode === 'pov' && (
            <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 hidden sm:flex items-center gap-2.5 border border-amber-500/60 bg-[#181615]/92 px-3.5 py-1.5 text-[11px] font-mono text-stone-200 whitespace-nowrap">
              <Footprints className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>1st-Person Walk</span>
              <span aria-hidden="true">·</span>
              <span>WASD / Arrows / Joystick</span>
              <span aria-hidden="true">·</span>
              <span>Drag Look</span>
              <span aria-hidden="true">·</span>
              <span>E Doors</span>
              <span aria-hidden="true">·</span>
              <span>F Light</span>
            </div>
          )}

          {/* Top-Right Hotspot Context Card (hidden during POV walk for unobstructed view) */}
          {viewMode === 'orbit' && (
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
          )}

          {/* Touchscreen & Mouse Virtual Analog Joystick (Visible in First-Person POV) */}
          {viewMode === 'pov' && (
            <div
              className="pointer-events-auto absolute left-4 flex flex-col items-center gap-1.5 z-20"
              style={{ bottom: dockCollapsed ? '52px' : '124px' }}
            >
              <div
                ref={joystickBaseRef}
                role="slider"
                aria-label="Virtual movement joystick"
                aria-valuemin={-1}
                aria-valuemax={1}
                aria-valuenow={Math.round(joyKnob.y)}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  joyPointerIdRef.current = e.pointerId;
                  updateJoystickFromPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (joyPointerIdRef.current !== e.pointerId) return;
                  e.stopPropagation();
                  updateJoystickFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={(e) => {
                  if (joyPointerIdRef.current === e.pointerId) {
                    e.stopPropagation();
                    resetJoystick();
                  }
                }}
                onPointerCancel={resetJoystick}
                className="relative h-24 w-24 rounded-full border-2 border-stone-400/70 bg-[#181615]/80 touch-none cursor-pointer flex items-center justify-center shadow-lg"
              >
                <div className="pointer-events-none absolute inset-3 rounded-full border border-stone-600/60" />
                <div
                  className="pointer-events-none h-9 w-9 rounded-full border border-amber-300 bg-[#9A3412] shadow-md"
                  style={{
                    transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
                  }}
                />
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-300 bg-[#181615]/85 px-2 py-0.5 border border-stone-700">
                Move Stick
              </span>
            </div>
          )}

          {/* Collapsible Bottom Control Dock */}
          <div
            className="pointer-events-auto absolute left-1/2 -translate-x-1/2 transition-transform duration-200 ease-out"
            style={{
              bottom: '16px',
              width: 'min(950px, calc(100% - 24px))',
              transform: dockCollapsed
                ? 'translate(-50%, calc(100% - 24px))'
                : 'translate(-50%, 0)',
            }}
          >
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

            <div className="border border-stone-600 bg-[#181615]/95 p-3 sm:p-3.5 shadow-xl space-y-2.5">
              {/* Row 1: Mode Toggle (Orbit vs 1st-Person Walk) + Era + Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      viewMode === 'pov' ? exitPovMode('overview') : enterPovMode('portal')
                    }
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 mr-1.5 ${
                      viewMode === 'pov'
                        ? 'border-amber-400 bg-amber-600 text-stone-950'
                        : 'border-amber-500/70 bg-[#9A3412] text-white hover:bg-[#b83f17]'
                    }`}
                  >
                    {viewMode === 'pov' ? (
                      <>
                        <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Exit 1st-Person POV</span>
                      </>
                    ) : (
                      <>
                        <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>1st-Person Walk POV</span>
                      </>
                    )}
                  </button>

                  {(
                    [
                      { id: 'pre2006', label: 'Pre-2006' },
                      { id: 'post2006', label: '2006 Surge' },
                      { id: '2010', label: '2010 Burial' },
                      { id: 'present', label: 'Present' },
                    ] as { id: TourEra; label: string }[]
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEra(item.id)}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        era === item.id
                          ? 'bg-stone-200 text-stone-900'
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

                  {viewMode === 'pov' ? (
                    <button
                      type="button"
                      onClick={() => setFlashlightOn((v) => !v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        flashlightOn
                          ? 'border-amber-500/70 bg-amber-900/40 text-amber-200'
                          : 'border-stone-600 bg-stone-800 text-stone-200 hover:bg-stone-700'
                      }`}
                    >
                      <Flashlight className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{flashlightOn ? 'Headlamp On' : 'Headlamp Off'}</span>
                    </button>
                  ) : (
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
                      <span>{cutawayRoof ? 'Restore Dirt & Vault' : 'Cutaway Roof'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2: Camera / Walk Spawn Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-800">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 mr-1.5 hidden sm:inline">
                    {viewMode === 'pov' ? 'Teleport:' : 'Camera:'}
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
                    setDoorsOpen(true);
                    setCutawayRoof(false);
                    if (viewMode === 'pov') {
                      enterPovMode('portal');
                    } else {
                      triggerCameraPreset('overview');
                    }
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

        {/* Hotspot Quick-Selector */}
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
