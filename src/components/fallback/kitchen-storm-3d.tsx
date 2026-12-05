'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Flame, WifiOff } from 'lucide-react';
import { soundEngine } from '@/lib/sound';

interface KitchenStorm3DProps {
  mode: 'offline' | 'not_found';
  reducedMotion?: boolean;
  onClocheChange?: (opened: boolean) => void;
}

/**
 * Procedural hammered-brass bump texture so PBR metallic highlights break up organically.
 */
function createHammeredBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Deterministic dimples across the sheet
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 9;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(35,35,35,0.45)');
    g.addColorStop(0.75, 'rgba(185,185,185,0.22)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  return tex;
}

/**
 * Procedural teak wood-grain color texture for the turned kitchen plinth.
 */
function createTeakTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6b3818';
  ctx.fillRect(0, 0, w, h);

  let seed = 109;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < h; y += 2) {
    const wave = Math.sin(y * 0.08) * 14;
    ctx.strokeStyle = y % 6 === 0 ? 'rgba(42,19,7,0.38)' : 'rgba(154,90,42,0.22)';
    ctx.lineWidth = 1 + rand() * 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.33, y + wave * 0.5, w * 0.66, y - wave * 0.4, w, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/**
 * Procedural parchment ribbon texture painted with culinary "scribble storm" notes
 * (inspired by @kedhareswer/scribble-storm-404, reimagined for CHEF-OS).
 */
function createScribbleRibbonTexture(
  phrases: string[],
  accentHex: string,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 192;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm parchment paper tone
  ctx.fillStyle = '#fff9ec';
  ctx.fillRect(0, 0, w, h);

  // Subtle top/bottom ruling lines
  ctx.strokeStyle = 'rgba(179, 162, 122, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(w, 14);
  ctx.moveTo(0, h - 14);
  ctx.lineTo(w, h - 14);
  ctx.stroke();

  // Expressive ink squiggles & circled numbers
  ctx.strokeStyle = 'rgba(27, 42, 34, 0.25)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 6; i++) {
    const sx = 50 + i * 170;
    ctx.beginPath();
    ctx.moveTo(sx, 146);
    ctx.quadraticCurveTo(sx + 25, 124, sx + 50, 148);
    ctx.quadraticCurveTo(sx + 75, 168, sx + 102, 138);
    ctx.stroke();
  }

  // Handwritten culinary scribbles & math sums across the ribbon
  ctx.textBaseline = 'middle';
  const step = w / phrases.length;
  phrases.forEach((phrase, idx) => {
    const cx = step * idx + step * 0.5;
    const cy = h * 0.5 + (idx % 2 === 0 ? -6 : 8);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((idx % 2 === 0 ? -1 : 1) * 0.045);

    const isHighlight = idx % 2 === 1;
    ctx.font = isHighlight
      ? 'italic 700 34px Georgia, serif'
      : '700 28px "JetBrains Mono", monospace';
    ctx.fillStyle = isHighlight ? accentHex : '#1b2a22';
    ctx.textAlign = 'center';
    ctx.fillText(phrase, 0, 0);

    if (isHighlight) {
      // Hand-drawn ink ellipse circling the key calculation
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(step * 0.42, 118), 32, -0.05, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Generates an open curved helical ribbon mesh so floating parchment notes wrap around the 3D scene.
 */
function createSpiralRibbonGeometry(
  radiusTop: number,
  radiusBottom: number,
  height: number,
  ribbonHeight: number,
  turns: number,
  radialSegments = 140,
): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= radialSegments; i++) {
    const t = i / radialSegments;
    // Counter-clockwise sweep so outer front face reads left-to-right
    const angle = -t * Math.PI * 2 * turns;
    const r = radiusBottom + (radiusTop - radiusBottom) * t;
    const yBase = -height / 2 + height * t;
    const flutter = Math.sin(t * Math.PI * 5) * 0.045;

    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;

    positions.push(x, yBase - ribbonHeight / 2 + flutter, z);
    uvs.push(t * 1.8, 0);

    positions.push(x, yBase + ribbonHeight / 2 + flutter, z);
    uvs.push(t * 1.8, 1);

    if (i < radialSegments) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Real WebGL PBR 3D Culinary Scribble-Storm Centerpiece.
 * Gracefully degrades to a crisp static fallback if WebGL is unavailable.
 */
export function KitchenStorm3D({ mode, reducedMotion = false, onClocheChange }: KitchenStorm3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [clocheOpen, setClocheOpen] = useState(false);
  const clocheTargetRef = useRef(0);
  const onClocheChangeRef = useRef(onClocheChange);
  onClocheChangeRef.current = onClocheChange;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(280, container.clientWidth);
    const height = Math.max(220, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Procedural HDR Studio Environment for realistic metallic/ceramic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.88;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 1.55, 6.75);
    camera.lookAt(0, 0.02, 0);

    // ─── 3-Point Cinematic Studio Lighting ────────────────────────────────────
    const hemi = new THREE.HemisphereLight('#fffdf6', '#1e4d3b', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff4df', 2.4);
    keyLight.position.set(4.5, 7.2, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.SpotLight(mode === 'offline' ? '#e3a008' : '#d86238', 14, 18, Math.PI / 4, 0.6);
    rimLight.position.set(-4.6, 3.8, -3.5);
    scene.add(rimLight);

    const tandoorLight = new THREE.PointLight(mode === 'offline' ? '#ff9d2e' : '#32965b', 2.5, 6);
    tandoorLight.position.set(0, 0.45, 0);
    scene.add(tandoorLight);

    // ─── Ground Soft Contact Shadow Plane ─────────────────────────────────────
    const shadowFloorGeo = new THREE.PlaneGeometry(14, 14);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.22 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = -0.92;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // Master stage group for smooth entrance + mouse parallax
    const masterGroup = new THREE.Group();
    scene.add(masterGroup);

    // ─── Textures & Materials ─────────────────────────────────────────────────
    const brassBump = createHammeredBumpTexture();
    const teakTex = createTeakTexture();

    const teakMat = new THREE.MeshStandardMaterial({
      map: teakTex,
      bumpMap: teakTex,
      bumpScale: 0.015,
      roughness: 0.52,
      metalness: 0.06,
    });

    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#fffcf4'),
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
    });

    const brassMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(mode === 'offline' ? '#e2ac3b' : '#d2a24c'),
      roughness: 0.24,
      metalness: 0.92,
      bumpMap: brassBump,
      bumpScale: 0.018,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    });

    const brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e6ebef'),
      roughness: 0.22,
      metalness: 0.94,
      bumpMap: brassBump,
      bumpScale: 0.008,
      clearcoat: 0.4,
    });

    const clocheMat = mode === 'offline' ? brassMat : brushedSteelMat;

    const basilCeramicMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1e4d3b'),
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.95,
      clearcoatRoughness: 0.1,
    });

    const saffronGemMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#e3a008'),
      emissive: new THREE.Color(mode === 'offline' ? '#b85c00' : '#1e4d3b'),
      emissiveIntensity: 0.45,
      roughness: 0.16,
      metalness: 0.35,
      clearcoat: 1.0,
    });

    const kumkumSealMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#b3261e'),
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.65,
    });

    // ─── 1. Sculpted Turned Teak Plinth (LatheGeometry with smooth bevels) ───
    const teakProfile = [
      new THREE.Vector2(0.0, -0.88),
      new THREE.Vector2(1.42, -0.88),
      new THREE.Vector2(1.56, -0.82),
      new THREE.Vector2(1.62, -0.72),
      new THREE.Vector2(1.58, -0.62),
      new THREE.Vector2(1.44, -0.58),
      new THREE.Vector2(0.0, -0.58),
    ];
    const teakGeo = new THREE.LatheGeometry(teakProfile, 72);
    const teakPlinth = new THREE.Mesh(teakGeo, teakMat);
    teakPlinth.castShadow = true;
    teakPlinth.receiveShadow = true;
    masterGroup.add(teakPlinth);

    // ─── 2. Glazed Ivory Ceramic Thali Plate (LatheGeometry) ─────────────────
    const plateProfile = [
      new THREE.Vector2(0.0, -0.57),
      new THREE.Vector2(1.12, -0.57),
      new THREE.Vector2(1.36, -0.49),
      new THREE.Vector2(1.42, -0.42),
      new THREE.Vector2(1.38, -0.39),
      new THREE.Vector2(1.26, -0.42),
      new THREE.Vector2(1.04, -0.50),
      new THREE.Vector2(0.0, -0.50),
    ];
    const plateGeo = new THREE.LatheGeometry(plateProfile, 72);
    const ceramicPlate = new THREE.Mesh(plateGeo, porcelainMat);
    ceramicPlate.castShadow = true;
    ceramicPlate.receiveShadow = true;
    masterGroup.add(ceramicPlate);

    // Inner basil-glazed mandala accent ring on plate floor
    const innerRingGeo = new THREE.TorusGeometry(0.68, 0.025, 16, 64);
    const innerRing = new THREE.Mesh(innerRingGeo, basilCeramicMat);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.position.y = -0.49;
    masterGroup.add(innerRing);

    // Inner glowing ember / secret saffron centerpiece revealed when cloche lifts
    const innerRevealGroup = new THREE.Group();
    innerRevealGroup.position.y = -0.38;
    const jewelGeo = new THREE.OctahedronGeometry(0.26, 2);
    const jewel = new THREE.Mesh(jewelGeo, saffronGemMat);
    jewel.castShadow = true;
    innerRevealGroup.add(jewel);

    const jewelHaloGeo = new THREE.TorusGeometry(0.42, 0.022, 16, 48);
    const jewelHalo = new THREE.Mesh(jewelHaloGeo, brassMat);
    jewelHalo.rotation.x = Math.PI / 2;
    innerRevealGroup.add(jewelHalo);
    masterGroup.add(innerRevealGroup);

    // ─── 3. Sculpted 3D Metallic Cloche Dome + Brass Finial ──────────────────
    const clocheGroup = new THREE.Group();
    clocheGroup.position.set(0, -0.38, 0);

    // Smooth dome Lathe profile with rolled outer lip
    const domePts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const angle = (t * Math.PI) / 2;
      const r = Math.sin(angle) * 1.04;
      const y = Math.cos(angle) * 0.92;
      domePts.push(new THREE.Vector2(r, y));
    }
    domePts.push(new THREE.Vector2(1.11, -0.04));
    domePts.push(new THREE.Vector2(1.13, -0.07));
    domePts.push(new THREE.Vector2(1.06, -0.08));
    const domeGeo = new THREE.LatheGeometry(domePts, 72);
    const domeMesh = new THREE.Mesh(domeGeo, clocheMat);
    domeMesh.castShadow = true;
    domeMesh.receiveShadow = true;
    clocheGroup.add(domeMesh);

    // Brass rim collar around cloche lip
    const lipRingGeo = new THREE.TorusGeometry(1.09, 0.032, 18, 72);
    const lipRing = new THREE.Mesh(lipRingGeo, brassMat);
    lipRing.rotation.x = Math.PI / 2;
    lipRing.position.y = -0.04;
    clocheGroup.add(lipRing);

    // Turned brass finial knob on top
    const stemGeo = new THREE.CylinderGeometry(0.055, 0.085, 0.14, 24);
    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.y = 0.95;
    clocheGroup.add(stem);

    const knobGeo = new THREE.SphereGeometry(0.135, 32, 24);
    const knob = new THREE.Mesh(knobGeo, brassMat);
    knob.position.y = 1.09;
    knob.castShadow = true;
    clocheGroup.add(knob);

    // Red Kumkum Wax Seal Ribbon attached to cloche front
    const sealGeo = new THREE.CylinderGeometry(0.16, 0.17, 0.045, 28);
    const sealMesh = new THREE.Mesh(sealGeo, kumkumSealMat);
    sealMesh.position.set(0, 0.36, 0.96);
    sealMesh.rotation.x = Math.PI / 2 - 0.36;
    sealMesh.castShadow = true;
    clocheGroup.add(sealMesh);

    masterGroup.add(clocheGroup);

    // ─── 4. Swirling 3D "Scribble Storm" Recipe Funnel Ribbons ────────────────
    const stormGroup = new THREE.Group();
    const ribbonTex1 = createScribbleRibbonTexture(
      mode === 'offline'
        ? ['SIGNAL LOST', '4 ÷ 0 = ??', 'VAN OFF-GRID', 'TANDOOR 240°C']
        : ['4 ÷ 0 = 404', 'ROUTE NOT PLATED', 'HANDI #4 EMPTY', 'CHECK MENU?'],
      '#b3261e',
    );
    const ribbonTex2 = createScribbleRibbonTexture(
      ['25kg BASMATI', 'KESAR 12g', 'शुभ विवाह', 'GHEE + DAL', '404 ??'],
      '#1e4d3b',
    );

    const ribbonGeo1 = createSpiralRibbonGeometry(2.15, 1.55, 1.15, 0.32, 0.82);
    const ribbonMat1 = new THREE.MeshStandardMaterial({
      map: ribbonTex1,
      roughness: 0.78,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const ribbonMesh1 = new THREE.Mesh(ribbonGeo1, ribbonMat1);
    ribbonMesh1.position.y = -0.12;
    ribbonMesh1.rotation.y = Math.PI * 0.42;
    ribbonMesh1.castShadow = true;
    stormGroup.add(ribbonMesh1);

    const ribbonGeo2 = createSpiralRibbonGeometry(1.9, 2.28, 1.25, 0.28, 0.72);
    const ribbonMat2 = new THREE.MeshStandardMaterial({
      map: ribbonTex2,
      roughness: 0.82,
      metalness: 0.04,
      side: THREE.DoubleSide,
    });
    const ribbonMesh2 = new THREE.Mesh(ribbonGeo2, ribbonMat2);
    ribbonMesh2.position.y = 0.18;
    ribbonMesh2.rotation.y = Math.PI * 1.35;
    stormGroup.add(ribbonMesh2);

    masterGroup.add(stormGroup);

    // ─── 5. Orbiting Sculpted Beveled "404" Ring & Brass Spice Artifacts ─────
    const orbitGroup = new THREE.Group();
    const orbitalHaloGeo = new THREE.TorusGeometry(1.78, 0.032, 20, 96);
    const orbitalHalo = new THREE.Mesh(orbitalHaloGeo, brassMat);
    orbitalHalo.rotation.x = Math.PI / 2 - 0.24;
    orbitalHalo.rotation.y = 0.28;
    orbitalHalo.position.y = 0.38;
    orbitGroup.add(orbitalHalo);

    // Sculpted 3D Beveled Spice / Saffron Ornaments orbiting the storm
    const spiceStarShape = new THREE.Shape();
    const spikes = 6;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? 0.22 : 0.09;
      const a = (i / (spikes * 2)) * Math.PI * 2;
      if (i === 0) spiceStarShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else spiceStarShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    spiceStarShape.closePath();

    const spiceGeo = new THREE.ExtrudeGeometry(spiceStarShape, {
      depth: 0.07,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    spiceGeo.center();

    const spices: THREE.Mesh[] = [];
    const spiceMaterials = [saffronGemMat, kumkumSealMat, basilCeramicMat, brassMat];
    for (let i = 0; i < 4; i++) {
      const mesh = new THREE.Mesh(spiceGeo, spiceMaterials[i % spiceMaterials.length]);
      mesh.castShadow = true;
      spices.push(mesh);
      orbitGroup.add(mesh);
    }
    masterGroup.add(orbitGroup);

    // ─── 6. Floating Volumetric Golden Spice Dust Motes ───────────────────────
    const moteCount = 90;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      const ang = (i / moteCount) * Math.PI * 2 * 3;
      const rad = 1.2 + ((i * 37) % 100) / 45;
      motePos[i * 3] = Math.cos(ang) * rad;
      motePos[i * 3 + 1] = -0.6 + ((i * 53) % 100) / 36;
      motePos[i * 3 + 2] = Math.sin(ang) * rad;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const moteMat = new THREE.PointsMaterial({
      color: '#e3a008',
      size: 0.055,
      transparent: true,
      opacity: 0.72,
    });
    const motes = new THREE.Points(moteGeo, moteMat);
    masterGroup.add(motes);

    // ─── Pointer Parallax & Raycast Click-to-Lift Interaction ─────────────────
    const pointer = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    let clocheLiftProgress = 0;
    let entranceProgress = reducedMotion ? 1 : 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clocheGroup.children, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onClick = () => {
      const next = clocheTargetRef.current === 0 ? 1 : 0;
      clocheTargetRef.current = next;
      const nextBool = next === 1;
      setClocheOpen(nextBool);
      onClocheChangeRef.current?.(nextBool);
      soundEngine.playBrassChime();
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    // Responsive ResizeObserver
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(300, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    // Animation loop
    let raf = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (entranceProgress < 1) {
        entranceProgress = Math.min(1, entranceProgress + dt * 0.9);
      }
      const easeOut = 1 - Math.pow(1 - entranceProgress, 3);

      // Smooth pointer parallax
      smoothPointer.x += (pointer.x - smoothPointer.x) * Math.min(1, dt * 5);
      smoothPointer.y += (pointer.y - smoothPointer.y) * Math.min(1, dt * 5);

      masterGroup.rotation.y = smoothPointer.x * 0.34 + (reducedMotion ? 0 : Math.sin(elapsed * 0.4) * 0.08);
      masterGroup.rotation.x = -smoothPointer.y * 0.16;
      masterGroup.scale.setScalar(0.84 + 0.16 * easeOut);

      // Spring-ease the 3D Cloche Lift on user click
      clocheLiftProgress += (clocheTargetRef.current - clocheLiftProgress) * Math.min(1, dt * 7);
      const idleFloat = reducedMotion ? 0 : Math.sin(elapsed * 1.8) * 0.035;
      const defaultTilt = mode === 'not_found' ? -0.14 : 0;
      clocheGroup.position.y = -0.38 + idleFloat + clocheLiftProgress * 1.15;
      clocheGroup.rotation.z = defaultTilt * (1 - clocheLiftProgress) - clocheLiftProgress * 0.24;
      clocheGroup.rotation.x = -clocheLiftProgress * 0.28;

      // Revealed inner saffron gem pulse
      jewel.rotation.y = elapsed * 1.1;
      jewel.rotation.x = elapsed * 0.5;
      jewel.scale.setScalar(0.75 + clocheLiftProgress * 0.45);
      tandoorLight.intensity = 1.6 + clocheLiftProgress * 4.5 + Math.sin(elapsed * 3) * 0.4;

      if (!reducedMotion) {
        // Swirling scribble storm funnel rotation
        stormGroup.rotation.y = elapsed * 0.22;
        ribbonMesh1.position.y = -0.12 + Math.sin(elapsed * 1.2) * 0.04;
        ribbonMesh2.position.y = 0.18 + Math.cos(elapsed * 1.1) * 0.04;

        // Orbiting beveled spice artifacts
        spices.forEach((sp, idx) => {
          const ang = elapsed * 0.65 + (idx * Math.PI * 2) / spices.length;
          const r = 1.98 + Math.sin(elapsed + idx) * 0.12;
          sp.position.set(
            Math.cos(ang) * r,
            0.35 + Math.sin(ang * 2 + idx) * 0.42,
            Math.sin(ang) * r,
          );
          sp.rotation.x = elapsed * 0.9 + idx;
          sp.rotation.y = elapsed * 1.2;
        });

        motes.rotation.y = -elapsed * 0.09;
      } else {
        spices.forEach((sp, idx) => {
          const ang = (idx * Math.PI * 2) / spices.length;
          sp.position.set(Math.cos(ang) * 1.98, 0.35, Math.sin(ang) * 1.98);
        });
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);

      teakGeo.dispose();
      plateGeo.dispose();
      innerRingGeo.dispose();
      jewelGeo.dispose();
      jewelHaloGeo.dispose();
      domeGeo.dispose();
      lipRingGeo.dispose();
      stemGeo.dispose();
      knobGeo.dispose();
      sealGeo.dispose();
      ribbonGeo1.dispose();
      ribbonGeo2.dispose();
      orbitalHaloGeo.dispose();
      spiceGeo.dispose();
      moteGeo.dispose();
      shadowFloorGeo.dispose();

      teakMat.dispose();
      porcelainMat.dispose();
      brassMat.dispose();
      brushedSteelMat.dispose();
      basilCeramicMat.dispose();
      saffronGemMat.dispose();
      kumkumSealMat.dispose();
      ribbonMat1.dispose();
      ribbonMat2.dispose();
      moteMat.dispose();
      shadowFloorMat.dispose();

      brassBump.dispose();
      teakTex.dispose();
      ribbonTex1.dispose();
      ribbonTex2.dispose();

      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [mode, reducedMotion]);

  if (webglFailed) {
    return (
      <div className="flex h-[260px] w-full items-center justify-center sm:h-[320px] md:h-[345px]">
        <div className="paper-ticket flex flex-col items-center gap-3 rounded-3xl px-8 py-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-ink)]">
            {mode === 'offline' ? <WifiOff className="h-7 w-7" /> : <Flame className="h-7 w-7" />}
          </span>
          <p className="font-display text-2xl font-bold text-[var(--text-strong)]">
            {mode === 'offline' ? '404 · Kitchen Offline' : '404 · Dish Not Plated'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={mountRef}
        role="img"
        aria-label={
          mode === 'offline'
            ? 'Interactive 3D brass cloche on a teak platter surrounded by swirling offline recipe notes. Click to lift the cloche.'
            : 'Interactive 3D serving cloche on a teak platter surrounded by swirling 404 recipe scribbles. Click to lift the cloche.'
        }
        className="h-[260px] w-full touch-pan-y sm:h-[320px] md:h-[345px]"
      />

      {/* Interactive 3D Canvas Hint */}
      <div className="pointer-events-none -mt-2 flex justify-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--line-default)] bg-[color-mix(in_srgb,var(--bg-surface)_92%,transparent)] px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] shadow-sm backdrop-blur-sm">
          <span
            className={`h-2 w-2 rounded-full ${clocheOpen ? 'bg-[var(--status-vacant)]' : 'bg-[var(--accent)]'}`}
            aria-hidden
          />
          {clocheOpen
            ? 'Cloche lifted · Click 3D vessel to close'
            : 'Move cursor for 3D parallax · Click vessel to lift'}
        </span>
      </div>
    </div>
  );
}
