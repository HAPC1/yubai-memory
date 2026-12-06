import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { CubeFaceSpec, SkillSticker } from '../data/skillStickers';
import { buildClayReliefTextures } from './clayRelief';

export interface CubieAssemblyRecord {
  group: THREE.Group;
  layerY: -1 | 0 | 1;
  gx: -1 | 0 | 1;
  gy: -1 | 0 | 1;
  gz: -1 | 0 | 1;
  /** Target position relative to its parent Y-layer group (x, 0, z) */
  targetLocalPos: THREE.Vector3;
  /** Scattered start position relative to its parent Y-layer group */
  startLocalPos: THREE.Vector3;
  startRot: THREE.Euler;
  /** Stage 04 scroll-driven disassembly target relative to parent Y-layer group */
  disassembleLocalPos: THREE.Vector3;
  disassembleRot: THREE.Euler;
  disassembleStart: number;
  disassembleEnd: number;
  staggerStart: number;
  staggerEnd: number;
}

export interface TwistableCubeRig {
  cubeRoot: THREE.Group;
  layerTop: THREE.Group;
  layerMid: THREE.Group;
  layerBot: THREE.Group;
  cubieRecords: CubieAssemblyRecord[];
  dispose: () => void;
}

const FACE_MONOGRAMS = ['YB', 'VIS', 'DAT', 'DOC', 'AI', 'MED'];

// Teenage Engineering 风格纯白 3D 浮雕白膜 Emoji 映射（未到对应栏目保持素模白塑浮雕）
const RAW_MOLD_EMOJIS: { emoji: string; num: string }[] = [
  { emoji: '🚀', num: '2' },
  { emoji: '💼', num: '3' },
  { emoji: '🏆', num: '4' },
  { emoji: '🎓', num: '6' },
  { emoji: '✨', num: '5' },
  { emoji: '🧩', num: '1' },
  { emoji: '⚡', num: '7' },
  { emoji: '📐', num: '8' },
];

interface TileTexBundle {
  map: THREE.CanvasTexture;
  bumpMap?: THREE.CanvasTexture;
  isClayRelief?: boolean;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawDieCutShell(ctx: CanvasRenderingContext2D, fill: string, dark = false) {
  ctx.clearRect(0, 0, 512, 512);
  drawRoundRect(ctx, 18, 18, 476, 476, 86);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  drawRoundRect(ctx, 44, 44, 424, 424, 68);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(20,21,24,0.12)';
  ctx.lineWidth = 4;
  ctx.stroke();
}

function drawSheen(ctx: CanvasRenderingContext2D) {
  ctx.save();
  drawRoundRect(ctx, 44, 44, 424, 424, 68);
  ctx.clip();
  ctx.translate(256, 256);
  ctx.rotate((15 * Math.PI) / 180);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(-320, -140, 640, 66);
  ctx.restore();
}

/**
 * Builds ONE unified 3×3 Rubik's cube rig whose 27 cubies sit inside
 * layerTop (y=+1), layerMid (y=0), and layerBot (y=-1).
 * Supports BOTH:
 * - Intro scatter-to-assemble animation (cubieRecords)
 * - Clean counter-rotating Y-axis Rubik layer twists (layerTop.rotation.y / layerBot.rotation.y)
 * without ever swapping meshes or recreating WebGL contexts.
 */
export function buildUnifiedCubeRig(
  renderer: THREE.WebGLRenderer,
  skillStickers: SkillSticker[],
  cubeFaces: CubeFaceSpec[]
): TwistableCubeRig {
  const stickerMap = new Map<string, SkillSticker>(skillStickers.map((s) => [s.name, s]));
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
  const textures: THREE.Texture[] = [];
  const materials: THREE.Material[] = [];

  const registerTex = (tex: THREE.CanvasTexture) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    textures.push(tex);
    return tex;
  };

  const makeCenterTex = (face: CubeFaceSpec) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const isDark = Boolean(face.darkFace);
    drawDieCutShell(ctx, isDark ? '#DFC052' : '#141518', !isDark);

    ctx.fillStyle = isDark ? 'rgba(20,21,24,0.62)' : 'rgba(255,255,255,0.55)';
    ctx.font = '700 32px "Space Mono", ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`0${face.index + 1}`, 82, 118);

    ctx.fillStyle = isDark ? '#141518' : face.accent;
    ctx.beginPath();
    ctx.arc(412, 106, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = isDark ? '#141518' : '#FFFFFF';
    ctx.font = '700 148px "Space Grotesk", ui-sans-serif, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(FACE_MONOGRAMS[face.index] || 'YB', 256, 266);

    ctx.fillStyle = isDark ? 'rgba(20,21,24,0.62)' : 'rgba(255,255,255,0.55)';
    ctx.font = '700 24px "Space Mono", ui-monospace, monospace';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(face.enTitle.split(' ')[0], 256, 412);

    drawSheen(ctx);
    return registerTex(new THREE.CanvasTexture(c));
  };

  const makeFillerTex = (face: CubeFaceSpec, idx: number): TileTexBundle => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const isDark = Boolean(face.darkFace);
    drawDieCutShell(ctx, isDark ? '#24272E' : '#E9EBEE', isDark);

    // 使用高度场 + 左上棚拍法线光生成真实 Teenage Engineering 3D 白膜浮雕
    const entry = RAW_MOLD_EMOJIS[(face.index * 4 + idx) % RAW_MOLD_EMOJIS.length];
    const { diffuseCanvas, bumpCanvas } = buildClayReliefTextures(entry.emoji, {
      size: 256,
      darkFace: isDark,
      indexLabel: entry.num,
      glyphScale: 0.62,
    });

    ctx.save();
    drawRoundRect(ctx, 44, 44, 424, 424, 68);
    ctx.clip();
    ctx.drawImage(diffuseCanvas, 44, 44, 424, 424);
    ctx.restore();

    // 同步生成圆角内框 BumpMap 贴图，让 Three.js 真实棚拍灯光也能扫出浮雕立体棱线
    const bc = document.createElement('canvas');
    bc.width = 256;
    bc.height = 256;
    const bctx = bc.getContext('2d')!;
    bctx.fillStyle = '#000000';
    bctx.fillRect(0, 0, 256, 256);
    bctx.drawImage(bumpCanvas, 22, 22, 212, 212);

    const bumpTex = new THREE.CanvasTexture(bc);
    bumpTex.anisotropy = maxAniso;
    textures.push(bumpTex);

    return {
      map: registerTex(new THREE.CanvasTexture(c)),
      bumpMap: bumpTex,
      isClayRelief: true,
    };
  };

  const makeSvgTex = (svgStr: string) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const tex = registerTex(new THREE.CanvasTexture(c));
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, 512, 512);
      ctx.drawImage(img, 4, 4, 504, 504);
      tex.needsUpdate = true;
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
    return tex;
  };

  const cubeRoot = new THREE.Group();
  const layerTop = new THREE.Group();
  const layerMid = new THREE.Group();
  const layerBot = new THREE.Group();
  layerTop.position.y = 1;
  layerMid.position.y = 0;
  layerBot.position.y = -1;
  cubeRoot.add(layerTop, layerMid, layerBot);

  const layerMap: Record<-1 | 0 | 1, THREE.Group> = {
    1: layerTop,
    0: layerMid,
    [-1]: layerBot,
  };

  const cubieGeo = new RoundedBoxGeometry(0.94, 0.94, 0.94, 4, 0.12);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: '#191b22',
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.38,
    clearcoatRoughness: 0.22,
  });
  materials.push(bodyMat);

  const stickerGeo = new THREE.PlaneGeometry(0.79, 0.79);
  const slotOrder: [number, number][] = [
    [0, 0],
    [0, 2],
    [2, 0],
    [2, 2],
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 1],
  ];

  const buildGrid = (face: CubeFaceSpec) => {
    const g: TileTexBundle[][] = [[], [], []];
    g[1][1] = { map: makeCenterTex(face) };
    slotOrder.forEach(([r, c], idx) => {
      const st = face.stickerNames[idx] ? stickerMap.get(face.stickerNames[idx]) : null;
      g[r][c] = st ? { map: makeSvgTex(st.svg) } : makeFillerTex(face, idx);
    });
    return g;
  };

  const grids = {
    front: buildGrid(cubeFaces[0]),
    right: buildGrid(cubeFaces[1]),
    back: buildGrid(cubeFaces[2]),
    left: buildGrid(cubeFaces[3]),
    top: buildGrid(cubeFaces[4]),
    bottom: buildGrid(cubeFaces[5]),
  };

  const addTile = (
    parent: THREE.Group,
    bundle: TileTexBundle,
    pos: [number, number, number],
    rot: [number, number, number]
  ) => {
    const mat = new THREE.MeshPhysicalMaterial({
      map: bundle.map,
      bumpMap: bundle.bumpMap ?? null,
      bumpScale: bundle.bumpMap ? 0.095 : 0,
      transparent: true,
      alphaTest: 0.05,
      roughness: bundle.isClayRelief ? 0.56 : 0.32,
      metalness: bundle.isClayRelief ? 0.0 : 0.02,
      clearcoat: bundle.isClayRelief ? 0.08 : 0.3,
      clearcoatRoughness: bundle.isClayRelief ? 0.42 : 0.2,
    });
    materials.push(mat);
    const m = new THREE.Mesh(stickerGeo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    parent.add(m);
  };

  const offset = 0.476;
  let seed = 1;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const cubieRecords: CubieAssemblyRecord[] = [];

  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const ly = y as -1 | 0 | 1;
        const g = new THREE.Group();
        g.add(new THREE.Mesh(cubieGeo, bodyMat));

        if (z === 1) addTile(g, grids.front[1 - y][x + 1], [0, 0, offset], [0, 0, 0]);
        if (z === -1) addTile(g, grids.back[1 - y][1 - x], [0, 0, -offset], [0, Math.PI, 0]);
        if (x === 1) addTile(g, grids.right[1 - y][1 - z], [offset, 0, 0], [0, Math.PI / 2, 0]);
        if (x === -1) addTile(g, grids.left[1 - y][z + 1], [-offset, 0, 0], [0, -Math.PI / 2, 0]);
        if (y === 1) addTile(g, grids.top[z + 1][x + 1], [0, offset, 0], [-Math.PI / 2, 0, 0]);
        if (y === -1) addTile(g, grids.bottom[1 - z][x + 1], [0, -offset, 0], [Math.PI / 2, 0, 0]);

        const ring = Math.abs(x) + Math.abs(y) + Math.abs(z);
        const dir = new THREE.Vector3(
          x === 0 ? (rand() - 0.5) * 1.4 : x,
          y === 0 ? (rand() - 0.5) * 1.4 : y,
          z === 0 ? (rand() - 0.5) * 1.2 : z
        ).normalize();
        const dist = 6.8 + ring * 1.45 + rand() * 2.2;
        const startWorld = dir.multiplyScalar(dist);
        startWorld.y += 1.6;

        // Convert world start position into parent layer's local frame (subtract layer y)
        const startLocalPos = new THREE.Vector3(startWorld.x, startWorld.y - ly, startWorld.z);
        const targetLocalPos = new THREE.Vector3(x, 0, z);

        const startRot = new THREE.Euler(
          (rand() - 0.5) * Math.PI * 2.4,
          (rand() - 0.5) * Math.PI * 2.4,
          (rand() - 0.5) * Math.PI * 1.8
        );
        const staggerStart = 0.04 + ring * 0.055 + rand() * 0.03;
        const staggerEnd = staggerStart + 0.34;

        // Stage 04 随滚动拆解目标：确保全部 27 块在 u 到达 6.88 前完全滑出视口下沿（worldY <= -5.8），绝不残留半截卡在画面底边
        const isFrontPlane = z === 1;
        const targetWorldY = isFrontPlane
          ? -6.1 - (1 - y) * 1.15
          : -6.8 - (1 - y) * 1.0 - (1 - z) * 0.55;
        const disassembleLocalPos = isFrontPlane
          ? new THREE.Vector3(
              x * 2.35,
              targetWorldY - ly,
              1.15
            )
          : new THREE.Vector3(
              x * (2.8 + (1 - z) * 0.65) + (x === 0 ? (rand() - 0.5) * 1.0 : 0),
              targetWorldY - ly,
              z * 1.85 - 1.35
            );
        const disassembleRot = isFrontPlane
          ? new THREE.Euler(0, 0, 0)
          : new THREE.Euler(
              (rand() - 0.5) * 1.1,
              (rand() - 0.5) * 1.25,
              (rand() - 0.5) * 0.8
            );
        // 底排先落、中排紧跟、顶排收尾，并在 disassembleP = 1.0 时 100% 完成离场
        const rowOrder = (1 + y) * 0.12;
        const depthOrder = isFrontPlane ? 0 : 0.06 + (1 - z) * 0.03;
        const disassembleStart = Math.min(0.36, rowOrder + depthOrder + Math.abs(x) * 0.03);
        const disassembleEnd = Math.min(0.96, disassembleStart + 0.54);

        layerMap[ly].add(g);
        cubieRecords.push({
          group: g,
          layerY: ly,
          gx: x as -1 | 0 | 1,
          gy: y as -1 | 0 | 1,
          gz: z as -1 | 0 | 1,
          targetLocalPos,
          startLocalPos,
          startRot,
          disassembleLocalPos,
          disassembleRot,
          disassembleStart,
          disassembleEnd,
          staggerStart,
          staggerEnd,
        });
      }
    }
  }

  return {
    cubeRoot,
    layerTop,
    layerMid,
    layerBot,
    cubieRecords,
    dispose: () => {
      cubieGeo.dispose();
      stickerGeo.dispose();
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
