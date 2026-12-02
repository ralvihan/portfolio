import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import cvPdf from "/public/pdf/CV_RaihanAlvianNuryansyah.pdf";
import cardFrontImg from "/public/card-front.png";
import cardBackImg from "/public/card-back.png";
import strapImg from "/public/strap.png";
import ContactLinks from "./Contact";

const CONFIG = {
  ropePoints: 18,
  segmentLength: 0.105,
  gravity: -14,
  step: 1 / 120,
  maxFrame: 0.05,
  iterations: 10,
  bendStiffness: 0.2,
  ropeDamping: 0.993,
  cardDamping: 0.997,
  facingStrength: 0.004,
  planeStrength: 0.01,
  dragLerp: 0.12,
  dragMaxStep: 0.04,
  cardWidth: 1.15,
  cardHeight: 1.65,
  cardThickness: 0.04,
  cardBevel: 0.012,
  cardRadius: 0.07,
  strapWidth: 0.24,
  curveSamples: 48,
  strapRepeatY: 7,
  containerMaxWidth: 1024,
  minScale: 0.85,
  baseAnchorY: 1.85,
};

const SLOT = { width: 0.08, height: 0.035, radius: 0.0175 };
const HOLE_Y = CONFIG.cardHeight / 2 - 0.11;
const TRI = { B: [0, -1.2], C: [0.55, -0.7] };

const FLARE_BACKGROUND = {
  topLeft: "radial-gradient(circle at 0 100%, transparent 27.5px, var(--color-bg) 28px)",
  topRight: "radial-gradient(circle at 100% 100%, transparent 27.5px, var(--color-bg) 28px)",
  bottomLeft: "radial-gradient(circle at 0 0, transparent 27.5px, var(--color-bg) 28px)",
  bottomRight: "radial-gradient(circle at 100% 0, transparent 27.5px, var(--color-bg) 28px)",
};

const CARD_BACKGROUND = [
  "radial-gradient(75% 55% at 50% 0%, rgba(255, 255, 255, 0.24) 0%, rgba(255, 255, 255, 0) 70%)",
  "radial-gradient(55% 45% at 18% 18%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 70%)",
  "radial-gradient(55% 45% at 82% 28%, rgba(200, 200, 200, 0.09) 0%, rgba(200, 200, 200, 0) 70%)",
  "linear-gradient(to bottom, #0b0b0b 0%, #040404 55%, #020202 100%)",
].join(", ");

function roundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x, y + r);
  shape.lineTo(x, y + h - r);
  shape.quadraticCurveTo(x, y + h, x + r, y + h);
  shape.lineTo(x + w - r, y + h);
  shape.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
  shape.lineTo(x + w, y + r);
  shape.quadraticCurveTo(x + w, y, x + w - r, y);
  shape.lineTo(x + r, y);
  shape.quadraticCurveTo(x, y, x, y + r);
  return shape;
}

function roundedSlotPath(width, height, cy, r) {
  const path = new THREE.Path();
  const x = -width / 2;
  const y = cy - height / 2;
  path.moveTo(x, y + r);
  path.lineTo(x, y + height - r);
  path.quadraticCurveTo(x, y + height, x + r, y + height);
  path.lineTo(x + width - r, y + height);
  path.quadraticCurveTo(x + width, y + height, x + width, y + height - r);
  path.lineTo(x + width, y + r);
  path.quadraticCurveTo(x + width, y, x + width - r, y);
  path.lineTo(x + r, y);
  path.quadraticCurveTo(x, y, x, y + r);
  return path;
}

function applyPlanarUV(geometry, width, height) {
  const uv = geometry.attributes.uv;
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(
      i,
      (position.getX(i) + width / 2) / width,
      (position.getY(i) + height / 2) / height
    );
  }
  uv.needsUpdate = true;
}

function buildClip() {
  const group = new THREE.Group();

  const metal = new THREE.MeshStandardMaterial({
    color: 0xd4d7db,
    metalness: 1,
    roughness: 0.22,
  });

  const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.1, 0.034), metal);
  crimp.position.set(0, 0.035, 0);
  group.add(crimp);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 16, 32), metal);
  ring.rotation.y = Math.PI / 2;
  ring.position.set(0, -0.02, 0);
  group.add(ring);

  return group;
}

function IconDownload() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v12" />
      <path d="M7 10l5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

export default function Hero() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5.5);
    camera.lookAt(0, 0, 0);

    let quality = Math.min(window.devicePixelRatio, 1.25);
    let viewW = container.clientWidth;
    let viewH = container.clientHeight;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });

    function applySize() {
      renderer.setPixelRatio(quality);
      renderer.setSize(viewW, viewH, false);
    }
    applySize();
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.75;

    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xffffff, 0.9);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    const anchor = new THREE.Vector3(0, CONFIG.baseAnchorY, 0);

    function resize() {
      const rect = container.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (w === 0 || h === 0) return;

      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      viewW = w;
      viewH = h;
      applySize();

      const scaleFactor = Math.max(
        Math.min(w / CONFIG.containerMaxWidth, 1),
        CONFIG.minScale
      );
      worldGroup.scale.setScalar(scaleFactor);

      const vFov = (camera.fov * Math.PI) / 180;
      const halfHeight = Math.tan(vFov / 2) * camera.position.z;

      anchor.x = w < 640 ? 0.3 : 0;
      anchor.y = (halfHeight + 0.2) / scaleFactor;
    }
    resize();

    const N = CONFIG.ropePoints;
    const A = N - 1;
    const B = N;
    const C = N + 1;
    const total = N + 2;
    const seg = CONFIG.segmentLength;

    const restAB = Math.hypot(TRI.B[0], TRI.B[1]);
    const restAC = Math.hypot(TRI.C[0], TRI.C[1]);
    const restBC = Math.hypot(TRI.C[0] - TRI.B[0], TRI.C[1] - TRI.B[1]);
    const maxReach = (N - 1) * seg + restAB;

    const pos = [];
    const prev = [];
    const invMass = [];
    for (let i = 0; i < N; i++) {
      const p = anchor.clone();
      p.y -= i * seg;
      pos.push(p);
      prev.push(p.clone());
      invMass.push(i === 0 ? 0 : 1);
    }
    invMass[A] = 0.7;

    const aStart = pos[A];
    pos.push(new THREE.Vector3(aStart.x + TRI.B[0], aStart.y + TRI.B[1], 0));
    pos.push(new THREE.Vector3(aStart.x + TRI.C[0], aStart.y + TRI.C[1], 0));
    prev.push(pos[B].clone(), pos[C].clone());
    invMass.push(0.35, 0.35);

    prev[B].x -= 0.012;
    prev[C].x -= 0.012;
    prev[A].x -= 0.006;

    const constraints = [];
    for (let i = 0; i < N - 1; i++) {
      constraints.push({ a: i, b: i + 1, rest: seg, stiff: 1 });
    }
    for (let i = 0; i < N - 2; i++) {
      constraints.push({ a: i, b: i + 2, rest: seg * 2, stiff: CONFIG.bendStiffness });
    }
    constraints.push({ a: A, b: B, rest: restAB, stiff: 1 });
    constraints.push({ a: A, b: C, rest: restAC, stiff: 1 });
    constraints.push({ a: B, b: C, rest: restBC, stiff: 1 });

    const strapTexture = new THREE.TextureLoader().load(strapImg);
    strapTexture.wrapS = THREE.RepeatWrapping;
    strapTexture.wrapT = THREE.RepeatWrapping;
    strapTexture.repeat.set(1, CONFIG.strapRepeatY);
    strapTexture.colorSpace = THREE.SRGBColorSpace;
    strapTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const curve = new THREE.CatmullRomCurve3(
      pos.slice(0, N).map((p) => p.clone()),
      false,
      "centripetal"
    );

    const ribbonSegs = CONFIG.curveSamples;
    const ribbonVertCount = (ribbonSegs + 1) * 2;
    const ribbonGeo = new THREE.BufferGeometry();
    const ribbonPositions = new Float32Array(ribbonVertCount * 3);
    const ribbonUVs = new Float32Array(ribbonVertCount * 2);
    const ribbonIndices = [];

    for (let i = 0; i < ribbonSegs; i++) {
      const a = i * 2;
      ribbonIndices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    for (let i = 0; i <= ribbonSegs; i++) {
      const v = i / ribbonSegs;
      ribbonUVs[i * 4 + 0] = 0;
      ribbonUVs[i * 4 + 1] = v;
      ribbonUVs[i * 4 + 2] = 1;
      ribbonUVs[i * 4 + 3] = v;
    }
    ribbonGeo.setAttribute("position", new THREE.BufferAttribute(ribbonPositions, 3));
    ribbonGeo.setAttribute("uv", new THREE.BufferAttribute(ribbonUVs, 2));
    ribbonGeo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(ribbonVertCount * 3), 3));
    ribbonGeo.setIndex(ribbonIndices);

    const ribbonMat = new THREE.MeshStandardMaterial({
      map: strapTexture,
      side: THREE.DoubleSide,
      roughness: 0.85,
      metalness: 0,
      envMapIntensity: 0.6,
    });
    const strapMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
    strapMesh.frustumCulled = false;
    worldGroup.add(strapMesh);

    const bevel = CONFIG.cardBevel;
    const cardW = CONFIG.cardWidth;
    const cardH = CONFIG.cardHeight;

    const bodyShape = roundedRectShape(cardW, cardH, CONFIG.cardRadius);
    bodyShape.holes.push(roundedSlotPath(SLOT.width, SLOT.height, HOLE_Y, SLOT.radius));

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: CONFIG.cardThickness,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: 2,
      curveSegments: 10,
    });
    bodyGeo.translate(0, 0, -CONFIG.cardThickness / 2);

    const faceW = cardW - bevel * 2;
    const faceH = cardH - bevel * 2;
    const faceShape = roundedRectShape(faceW, faceH, CONFIG.cardRadius - bevel);
    faceShape.holes.push(
      roundedSlotPath(SLOT.width + bevel * 2, SLOT.height + bevel * 2, HOLE_Y, SLOT.radius + bevel)
    );
    const faceGeo = new THREE.ShapeGeometry(faceShape, 10);
    applyPlanarUV(faceGeo, faceW, faceH);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const textureLoader = new THREE.TextureLoader();
    const frontTex = textureLoader.load(cardFrontImg);
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = maxAniso;
    const backTex = textureLoader.load(cardBackImg);
    backTex.colorSpace = THREE.SRGBColorSpace;
    backTex.anisotropy = maxAniso;

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      roughness: 0.4,
      metalness: 0,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);

    const makeFaceMaterial = (map) =>
      new THREE.MeshStandardMaterial({
        map,
        roughness: 0.3,
        metalness: 0.12,
        envMapIntensity: 0.9,
        transparent: true,
      });

    const frontMat = makeFaceMaterial(frontTex);
    const backMat = makeFaceMaterial(backTex);

    const faceOffset = CONFIG.cardThickness / 2 + bevel + 0.0006;
    const frontMesh = new THREE.Mesh(faceGeo, frontMat);
    frontMesh.position.z = faceOffset;
    const backMesh = new THREE.Mesh(faceGeo, backMat);
    backMesh.rotation.y = Math.PI;
    backMesh.position.z = -faceOffset;

    const hitProxy = new THREE.Mesh(
      new THREE.PlaneGeometry(cardW, cardH),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })
    );
    hitProxy.visible = false;

    const cardMesh = new THREE.Group();
    cardMesh.add(bodyMesh, frontMesh, backMesh, hitProxy);
    cardMesh.position.y = -HOLE_Y;

    const cardGroup = new THREE.Group();
    cardGroup.add(cardMesh);
    cardGroup.add(buildClip());
    worldGroup.add(cardGroup);

    const xAxis = new THREE.Vector3();
    const yAxis = new THREE.Vector3();
    const zAxis = new THREE.Vector3();
    const basis = new THREE.Matrix4();
    const desiredX = new THREE.Vector3();
    const desiredC = new THREE.Vector3();
    const delta = new THREE.Vector3();
    const tmp = new THREE.Vector3();

    let dragging = false;
    const dragTarget = new THREE.Vector3();
    const grabOffset = new THREE.Vector3();
    const raycaster = new THREE.Raycaster();
    const pointerNDC = new THREE.Vector2();
    const dragPlane = new THREE.Plane();
    const planeHit = new THREE.Vector3();

    function pointerToNDC(e) {
      const rect = canvas.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function hitCard(e) {
      pointerToNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      return raycaster.intersectObject(hitProxy, false)[0] ?? null;
    }

    let hoverFrame = null;
    let hoverEvent = null;
    function onCanvasHover(e) {
      if (dragging) return;
      hoverEvent = e;
      if (hoverFrame !== null) return;
      hoverFrame = requestAnimationFrame(() => {
        hoverFrame = null;
        if (dragging || !hoverEvent) return;
        canvas.style.cursor = hitCard(hoverEvent) ? "grab" : "default";
      });
    }

    function onPointerDown(e) {
      const hit = hitCard(e);
      if (!hit) return;
      dragging = true;
      canvas.style.cursor = "grabbing";
      const camDir = camera.getWorldDirection(new THREE.Vector3());
      const bWorld = worldGroup.localToWorld(pos[B].clone());
      dragPlane.setFromNormalAndCoplanarPoint(camDir, bWorld);
      const hitLocal = worldGroup.worldToLocal(hit.point.clone());
      grabOffset.subVectors(pos[B], hitLocal);
      grabOffset.z = 0;
      dragTarget.copy(pos[B]);
      canvas.setPointerCapture(e.pointerId);
    }

    function onPointerMove(e) {
      if (!dragging) return;
      pointerToNDC(e);
      raycaster.setFromCamera(pointerNDC, camera);
      if (!raycaster.ray.intersectPlane(dragPlane, planeHit)) return;
      worldGroup.worldToLocal(planeHit);
      dragTarget.copy(planeHit).add(grabOffset);
      dragTarget.z = 0;
      tmp.subVectors(dragTarget, anchor);
      const limit = maxReach * 0.97;
      if (tmp.length() > limit) tmp.setLength(limit);
      dragTarget.copy(anchor).add(tmp);
    }

    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      canvas.style.cursor = "grab";
    }

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onCanvasHover);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);

    function weight(i) {
      return dragging && i === B ? 0 : invMass[i];
    }

    function solve(con) {
      const wa = weight(con.a);
      const wb = weight(con.b);
      const w = wa + wb;
      if (w === 0) return;
      const pa = pos[con.a];
      const pb = pos[con.b];
      delta.subVectors(pb, pa);
      const dist = delta.length() || 1e-6;
      const diff = (((dist - con.rest) / dist) * con.stiff) / w;
      pa.addScaledVector(delta, wa * diff);
      pb.addScaledVector(delta, -wb * diff);
    }

    function step(dt, time) {
      const g = CONFIG.gravity * dt * dt;
      const wind = (Math.sin(time * 0.6) * 0.6 + Math.sin(time * 1.7) * 0.25) * dt * dt;

      for (let i = 1; i < total; i++) {
        if (dragging && i === B) continue;
        const p = pos[i];
        const q = prev[i];
        const damping = i >= A ? CONFIG.cardDamping : CONFIG.ropeDamping;
        const vx = (p.x - q.x) * damping;
        const vy = (p.y - q.y) * damping;
        const vz = (p.z - q.z) * damping;
        q.copy(p);
        p.x += vx + wind;
        p.y += vy + g;
        p.z += vz;
      }

      if (dragging) {
        const b = pos[B];
        prev[B].copy(b);
        tmp.subVectors(dragTarget, b).multiplyScalar(CONFIG.dragLerp);
        if (tmp.length() > CONFIG.dragMaxStep) tmp.setLength(CONFIG.dragMaxStep);
        b.add(tmp);
      }

      yAxis.subVectors(pos[A], pos[B]).normalize();
      desiredX.set(1, 0, 0).addScaledVector(yAxis, -yAxis.x).normalize();
      desiredC
        .copy(pos[A])
        .addScaledVector(desiredX, TRI.C[0])
        .addScaledVector(yAxis, TRI.C[1]);
      tmp.subVectors(desiredC, pos[C]);
      pos[C].addScaledVector(tmp, CONFIG.facingStrength);

      for (let i = 1; i <= B; i++) {
        pos[i].z -= pos[i].z * CONFIG.planeStrength;
      }

      for (let iter = 0; iter < CONFIG.iterations; iter++) {
        pos[0].copy(anchor);
        for (let k = 0; k < constraints.length; k++) solve(constraints[k]);
      }
      pos[0].copy(anchor);
      prev[0].copy(anchor);
    }

    const ribbonHalfWidth = CONFIG.strapWidth / 2;
    const tangent = new THREE.Vector3();
    const viewDir = new THREE.Vector3();
    const sideCam = new THREE.Vector3();
    const sideCard = new THREE.Vector3();
    const side = new THREE.Vector3();
    const camLocal = new THREE.Vector3();

    const sampled = Array.from({ length: ribbonSegs + 1 }, () => new THREE.Vector3());

    function updateRibbon() {
      for (let i = 0; i <= ribbonSegs; i++) curve.getPoint(i / ribbonSegs, sampled[i]);
      camLocal.copy(camera.position).divideScalar(worldGroup.scale.x);

      for (let i = 0; i <= ribbonSegs; i++) {
        const t = i / ribbonSegs;
        const p = sampled[i];
        const before = sampled[Math.max(i - 1, 0)];
        const after = sampled[Math.min(i + 1, ribbonSegs)];

        tangent.subVectors(after, before).normalize();
        viewDir.subVectors(camLocal, p).normalize();
        sideCam.crossVectors(tangent, viewDir);
        if (sideCam.lengthSq() < 1e-6) sideCam.set(-1, 0, 0);
        sideCam.normalize();

        sideCard.copy(xAxis).addScaledVector(tangent, -xAxis.dot(tangent));
        if (sideCard.lengthSq() < 1e-6) sideCard.copy(sideCam);
        sideCard.normalize();
        if (sideCard.dot(sideCam) < 0) sideCard.negate();

        const blend = THREE.MathUtils.smoothstep(t, 0.4, 1);
        side.copy(sideCam).lerp(sideCard, blend);
        if (side.lengthSq() < 1e-4) side.copy(sideCard);
        side.normalize().multiplyScalar(ribbonHalfWidth);

        const li = i * 2;
        const ri = li + 1;
        ribbonPositions[li * 3 + 0] = p.x - side.x;
        ribbonPositions[li * 3 + 1] = p.y - side.y;
        ribbonPositions[li * 3 + 2] = p.z - side.z;
        ribbonPositions[ri * 3 + 0] = p.x + side.x;
        ribbonPositions[ri * 3 + 1] = p.y + side.y;
        ribbonPositions[ri * 3 + 2] = p.z + side.z;
      }
      ribbonGeo.attributes.position.needsUpdate = true;
      ribbonGeo.computeVertexNormals();
    }

    function updateVisuals() {
      for (let i = 0; i < N; i++) curve.points[i].copy(pos[i]);

      yAxis.subVectors(pos[A], pos[B]).normalize();
      xAxis.subVectors(pos[C], pos[A]);
      xAxis.addScaledVector(yAxis, -xAxis.dot(yAxis)).normalize();
      zAxis.crossVectors(xAxis, yAxis);
      basis.makeBasis(xAxis, yAxis, zAxis);

      cardGroup.quaternion.setFromRotationMatrix(basis);
      cardGroup.position.copy(pos[A]);

      updateRibbon();
    }

    let visible = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0 }
    );
    visibilityObserver.observe(container);

    let frameId;
    let lastTime = performance.now();
    let accumulator = 0;
    let frameAverage = 16;
    let frameSamples = 0;

    function animate(now) {
      frameId = requestAnimationFrame(animate);
      const elapsed = now - lastTime;
      if (elapsed < 15) return;
      lastTime = now;
      if (!visible) return;

      frameAverage = frameAverage * 0.95 + Math.min(elapsed, 50) * 0.05;
      frameSamples += 1;
      if (frameSamples > 90 && frameAverage > 26 && quality > 0.6) {
        quality = Math.max(0.6, quality * 0.85);
        applySize();
        frameAverage = 16;
        frameSamples = 0;
      }

      accumulator += Math.min(elapsed / 1000, CONFIG.maxFrame);
      while (accumulator >= CONFIG.step) {
        step(CONFIG.step, now * 0.001);
        accumulator -= CONFIG.step;
      }
      updateVisuals();
      renderer.render(scene, camera);
    }
    frameId = requestAnimationFrame(animate);

    let resizeFrame = null;
    function scheduleResize() {
      if (resizeFrame !== null) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = null;
        resize();
      });
    }

    const resizeObserver = new ResizeObserver(scheduleResize);
    resizeObserver.observe(container);
    window.addEventListener("resize", scheduleResize);

    let dprQuery = null;
    function onDprChange() {
      quality = Math.min(window.devicePixelRatio, 1.25);
      scheduleResize();
      watchDevicePixelRatio();
    }
    function watchDevicePixelRatio() {
      if (dprQuery) dprQuery.removeEventListener("change", onDprChange);
      dprQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      dprQuery.addEventListener("change", onDprChange);
    }
    watchDevicePixelRatio();

    return () => {
      cancelAnimationFrame(frameId);
      if (hoverFrame !== null) cancelAnimationFrame(hoverFrame);
      if (resizeFrame !== null) cancelAnimationFrame(resizeFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("resize", scheduleResize);
      if (dprQuery) dprQuery.removeEventListener("change", onDprChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onCanvasHover);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      });
      strapTexture.dispose();
      frontTex.dispose();
      backTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <section id="home" className="relative mx-auto w-[92vw] p-3 sm:p-4">
      <div
        ref={containerRef}
        style={{ background: CARD_BACKGROUND }}
        className="relative isolate flex min-h-[calc(100svh-1.5rem)] flex-col justify-between rounded-[2rem] px-6 pb-24 pt-24 sm:min-h-[calc(100svh-2rem)] sm:px-10 sm:pt-28"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 -z-10 h-full w-full touch-pan-y rounded-[2rem]"
        />

        <div className="pointer-events-none relative z-10 max-w-xl">
          <h1 className="hero-enter text-5xl font-bold leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Raihan <br className="sm:hidden" />
            Alvian
            <br />
            <span className="text-4xl sm:text-5xl lg:text-6xl">Nuryansyah</span>
          </h1>
          <p className="hero-enter-left hero-enter-delay-1 mt-5 text-sm leading-relaxed text-white/70 sm:text-base">
            Web Developer
            <br />
            Informatics Engineering Student
          </p>
        </div>

        <div className="hero-enter-right hero-enter-delay-2 pointer-events-none relative z-10 ml-auto max-w-[17rem] text-right sm:max-w-xs">
          <p className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
            Reliable web systems
          </p>
          <p className="mt-2 text-xs leading-relaxed text-white/65 sm:text-sm">
            From backend architecture and database design to responsive, user-focused interfaces.
          </p>
          <a
            href={cvPdf}
            download="CV_RaihanAlvianNuryansyah.pdf"
            className="pointer-events-auto mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-[var(--font-mono)] text-xs font-bold tracking-wide text-[var(--color-ink)] transition-colors duration-300 hover:bg-[var(--color-accent-soft)]"
          >
            <IconDownload />
            Download CV
          </a>
        </div>

        <div className="pointer-events-none absolute left-1/2 top-0 z-20 h-14 w-[calc(100%-2rem)] -translate-x-1/2 rounded-b-[28px] bg-[var(--color-bg)] sm:w-[572px]">
          <span
            className="absolute -left-7 top-0 h-7 w-7"
            style={{ background: FLARE_BACKGROUND.topLeft }}
          />
          <span
            className="absolute -right-7 top-0 h-7 w-7"
            style={{ background: FLARE_BACKGROUND.topRight }}
          />
        </div>

        <div className="hero-enter-notch hero-enter-delay-3 absolute bottom-0 left-1/2 z-20 flex min-h-14 w-[calc(100%-2rem)] max-w-[calc(100%-2rem)] -translate-x-1/2 flex-wrap items-center justify-center rounded-t-[28px] bg-[var(--color-bg)] px-2 py-2 sm:w-fit sm:px-6">
          <ContactLinks />
          <span
            className="absolute -left-7 bottom-0 h-7 w-7"
            style={{ background: FLARE_BACKGROUND.bottomLeft }}
          />
          <span
            className="absolute -right-7 bottom-0 h-7 w-7"
            style={{ background: FLARE_BACKGROUND.bottomRight }}
          />
        </div>
      </div>
    </section>
  );
}