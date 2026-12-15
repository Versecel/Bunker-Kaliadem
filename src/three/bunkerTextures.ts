import * as THREE from 'three';

export function createMottledPlasterTexture(soot = 0.35): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9b958b';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 220; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 12 + Math.random() * 42;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const dark = Math.random() > 0.45;
    g.addColorStop(
      0,
      dark ? `rgba(52, 48, 42, ${0.16 + soot * 0.2})` : 'rgba(185, 180, 170, 0.2)'
    );
    g.addColorStop(1, 'rgba(120, 114, 105, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 130; i++) {
    const x = Math.random() * 512;
    const yStart = Math.random() * 140;
    const len = 80 + Math.random() * 260;
    const grad = ctx.createLinearGradient(x, yStart, x, yStart + len);
    grad.addColorStop(0, `rgba(38, 35, 30, ${0.26 + soot * 0.24})`);
    grad.addColorStop(1, 'rgba(38, 35, 30, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, yStart, 2 + Math.random() * 4, len);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createCleanConcreteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cfcbc2';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 5500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 175 + Math.floor(Math.random() * 45);
    ctx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 5}, 0.22)`;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.strokeStyle = 'rgba(110, 105, 98, 0.16)';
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

export function createCorrugatedSteelTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d')!;

  const ribCount = 20;
  const ribW = w / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribW;
    const cGrad = cCtx.createLinearGradient(x, 0, x + ribW, 0);
    cGrad.addColorStop(0, '#45433e');
    cGrad.addColorStop(0.25, '#8e8b84');
    cGrad.addColorStop(0.5, '#b2afa8');
    cGrad.addColorStop(0.75, '#7c7871');
    cGrad.addColorStop(1, '#3f3d38');
    cCtx.fillStyle = cGrad;
    cCtx.fillRect(x, 0, ribW + 1, h);

    const bGrad = bCtx.createLinearGradient(x, 0, x + ribW, 0);
    bGrad.addColorStop(0, '#111');
    bGrad.addColorStop(0.5, '#fff');
    bGrad.addColorStop(1, '#111');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(x, 0, ribW + 1, h);
  }

  for (let i = 0; i < 5000; i++) {
    const px = Math.random() * w;
    const py = Math.random() * h;
    cCtx.fillStyle =
      Math.random() > 0.55 ? 'rgba(46, 40, 34, 0.22)' : 'rgba(200, 196, 188, 0.14)';
    cCtx.fillRect(px, py, 2, 2);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);

  return { map, bumpMap };
}

export function createFloorTileTextures(): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#706b63';
  ctx.fillRect(0, 0, 512, 512);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#888888';
  rCtx.fillRect(0, 0, 512, 512);

  const cells = 8;
  const size = 512 / cells;
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const v = 196 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgb(${v}, ${v - 2}, ${v - 7})`;
      ctx.fillRect(c * size + 2, r * size + 2, size - 4, size - 4);
      rCtx.fillStyle = '#363636';
      rCtx.fillRect(c * size + 2, r * size + 2, size - 4, size - 4);

      if (Math.random() > 0.35) {
        ctx.fillStyle = `rgba(68, 58, 48, ${0.07 + Math.random() * 0.14})`;
        ctx.fillRect(c * size + 3, r * size + 3, size - 6, size - 6);
      }
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.5, 5);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3.5, 5);

  return { map, roughnessMap };
}

export function createMudSpillTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * 140;
    const x = 256 + Math.cos(ang) * dist * 0.82;
    const y = 256 + Math.sin(ang) * dist * 1.15;
    const r = 24 + Math.random() * 58;
    const grad = ctx.createRadialGradient(x, y, 4, x, y, r);
    grad.addColorStop(0, 'rgba(38, 30, 24, 0.88)');
    grad.addColorStop(0.55, 'rgba(54, 42, 33, 0.45)');
    grad.addColorStop(1, 'rgba(54, 42, 33, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVolcanicTuffTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#6c5d4d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 9500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 58 + Math.floor(Math.random() * 82);
    ctx.fillStyle = `rgba(${v + 12}, ${v + 2}, ${v - 8}, 0.42)`;
    ctx.fillRect(x, y, Math.random() * 5 + 1, Math.random() * 4 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createBathroomTileTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#bab4aa';
  ctx.fillRect(0, 0, 512, 512);

  const grid = 10;
  const cell = 512 / grid;
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      if (r < 3) {
        ctx.fillStyle = '#3b3834';
        ctx.fillRect(c * cell, r * cell, cell, cell);
        continue;
      }
      const tint = 216 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${tint}, ${tint - 2}, ${tint - 5})`;
      ctx.fillRect(c * cell + 1.5, r * cell + 1.5, cell - 3, cell - 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCobbleMasonryTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eceae4';
  ctx.fillRect(0, 0, 512, 128);

  const cols = 20;
  const rows = 3;
  const cw = 512 / cols;
  const ch = 128 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cw + (r % 2 === 0 ? 3 : -3);
      const y = r * ch + 3;
      const v = 22 + Math.floor(Math.random() * 32);
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ctx.beginPath();
      ctx.roundRect(x, y, cw - 6, ch - 6, 6);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export function createSteelDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#474543';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle =
      Math.random() > 0.58 ? 'rgba(138, 62, 32, 0.28)' : 'rgba(115, 118, 122, 0.24)';
    ctx.fillRect(x, y, 20, 3);
  }
  ctx.strokeStyle = '#252321';
  ctx.lineWidth = 16;
  ctx.strokeRect(16, 16, 480, 480);
  ctx.beginPath();
  ctx.moveTo(16, 256);
  ctx.lineTo(496, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVolcanicTerrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#8d877d';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 18000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 90 + Math.floor(Math.random() * 95);
    ctx.fillStyle = `rgba(${v + 4}, ${v}, ${v - 5}, 0.44)`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

export function createFoliageTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#365028';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 2 + Math.random() * 5;
    const g = 50 + Math.floor(Math.random() * 70);
    ctx.fillStyle = `rgba(${Math.floor(g * 0.65)}, ${g}, ${Math.floor(g * 0.45)}, 0.58)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function create3DBunkerSignGroup(mat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const text = 'BUNKER KALIADEM';
  const charSpacing = 0.35;
  const startX = -((text.length - 1) * charSpacing) / 2;

  const letterPatterns: Record<string, string[]> = {
    B: ['110', '101', '110', '101', '110'],
    U: ['101', '101', '101', '101', '111'],
    N: ['101', '111', '111', '101', '101'],
    K: ['101', '110', '100', '110', '101'],
    E: ['111', '100', '110', '100', '111'],
    R: ['110', '101', '110', '101', '101'],
    A: ['010', '101', '111', '101', '101'],
    L: ['100', '100', '100', '100', '111'],
    I: ['111', '010', '010', '010', '111'],
    D: ['110', '101', '101', '101', '110'],
    M: ['101', '111', '101', '101', '101'],
    ' ': ['000', '000', '000', '000', '000'],
  };

  const voxelGeo = new THREE.BoxGeometry(0.088, 0.105, 0.11);
  const legGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.3, 6);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const pat = letterPatterns[ch] || letterPatterns[' '];
    const cx = startX + i * charSpacing;
    if (ch !== ' ') {
      const leg = new THREE.Mesh(legGeo, mat);
      leg.position.set(cx, -0.14, 0);
      group.add(leg);
    }
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 3; col++) {
        if (pat[row][col] === '1') {
          const cube = new THREE.Mesh(voxelGeo, mat);
          cube.position.set(cx + (col - 1) * 0.088, (4 - row) * 0.105, 0);
          cube.castShadow = true;
          group.add(cube);
        }
      }
    }
  }
  return group;
}

export function createVolcanicDirtTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#5c5246';
  ctx.fillRect(0, 0, 512, 512);

  // Organic soil & volcanic sand blotches
  for (let i = 0; i < 180; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 14 + Math.random() * 44;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    const tone = Math.random();
    if (tone < 0.45) {
      g.addColorStop(0, 'rgba(66, 56, 44, 0.34)');
    } else if (tone < 0.78) {
      g.addColorStop(0, 'rgba(116, 107, 94, 0.28)');
    } else {
      g.addColorStop(0, 'rgba(84, 102, 56, 0.26)');
    }
    g.addColorStop(1, 'rgba(92, 82, 70, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine volcanic grit, gravel & pumice flecks
  for (let i = 0; i < 14000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 45 + Math.floor(Math.random() * 95);
    const isOlive = Math.random() > 0.86;
    ctx.fillStyle = isOlive
      ? `rgba(${Math.floor(v * 0.72)}, ${Math.floor(v * 0.9)}, ${Math.floor(v * 0.45)}, 0.45)`
      : `rgba(${v + 10}, ${v + 4}, ${v - 4}, 0.42)`;
    const sz = Math.random() > 0.88 ? 3 : 2;
    ctx.fillRect(x, y, sz, sz);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  return tex;
}

export function createMerapiSlopeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#7b7772';
  ctx.fillRect(0, 0, 512, 512);

  // Vertical volcanic gully striations & scree streaks
  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 2 + Math.random() * 6;
    const h = 40 + Math.random() * 140;
    const shade = Math.random() > 0.5 ? 'rgba(48, 45, 42, 0.25)' : 'rgba(155, 148, 138, 0.22)';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, w, h);
  }

  // Fine basalt & ash rock grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 50 + Math.floor(Math.random() * 125);
    ctx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 5}, 0.35)`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 5);
  return tex;
}

export function createCorrugatedRoofSheetTexture(
  variant: 'rust' | 'zinc' | 'patched'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const base =
    variant === 'rust' ? '#7b3828' : variant === 'zinc' ? '#7d8184' : '#6f6c66';
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Corrugated vertical ribs across metal roof sheets
  const ribs = 32;
  const ribW = 512 / ribs;
  for (let i = 0; i < ribs; i++) {
    const x = i * ribW;
    const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
    g.addColorStop(0, 'rgba(20, 18, 16, 0.34)');
    g.addColorStop(0.45, 'rgba(255, 252, 245, 0.2)');
    g.addColorStop(1, 'rgba(20, 18, 16, 0.34)');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, ribW, 512);
  }

  // Horizontal overlapping metal sheet seams
  ctx.strokeStyle = 'rgba(28, 25, 22, 0.48)';
  ctx.lineWidth = 3;
  for (let y = 128; y < 512; y += 128) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Weathering rust streaks & pale skylight panels (matching IMG_1106_83b1c67a.jpeg)
  for (let i = 0; i < 65; i++) {
    const px = Math.random() * 512;
    const py = Math.random() * 512;
    const r = 10 + Math.random() * 34;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    const isRust = variant === 'rust' || Math.random() > 0.45;
    g.addColorStop(
      0,
      isRust ? 'rgba(116, 52, 32, 0.38)' : 'rgba(165, 168, 166, 0.25)'
    );
    g.addColorStop(1, 'rgba(90, 60, 45, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (variant === 'rust' || variant === 'patched') {
    const patchSpots =
      variant === 'rust'
        ? [
            [80, 140, 42, 95],
            [290, 270, 38, 105],
            [410, 40, 44, 82],
          ]
        : [
            [60, 20, 64, 110],
            [210, 260, 52, 118],
            [360, 130, 58, 120],
          ];
    patchSpots.forEach(([sx, sy, sw, sh]) => {
      ctx.fillStyle = 'rgba(222, 226, 224, 0.56)';
      ctx.fillRect(sx, sy, sw, sh);
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createTimberSidingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#6a5846';
  ctx.fillRect(0, 0, 512, 512);

  const planks = 14;
  const plankH = 512 / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * plankH;
    const tone = 82 + Math.floor(Math.random() * 34);
    ctx.fillStyle = `rgb(${tone + 18}, ${tone + 6}, ${tone - 8})`;
    ctx.fillRect(0, y + 2, 512, plankH - 3);
    ctx.fillStyle = 'rgba(32, 24, 18, 0.55)';
    ctx.fillRect(0, y, 512, 2);
  }

  for (let i = 0; i < 320; i++) {
    const gx = Math.random() * 512;
    const gy = Math.random() * 512;
    ctx.fillStyle = 'rgba(42, 32, 22, 0.22)';
    ctx.fillRect(gx, gy, 24 + Math.random() * 55, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createShopBannerTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  accentHex: string,
  textHex = '#111827'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 512, 24);
  ctx.fillRect(0, 168, 512, 24);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(title, 256, 94);

  ctx.font = '600 22px sans-serif';
  ctx.fillText(subtitle, 256, 138);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

