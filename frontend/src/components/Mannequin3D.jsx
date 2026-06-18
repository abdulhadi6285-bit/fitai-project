import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

/* ─── Size → clothing inflation ────────────────────────────── */
const SIZE_INFLATE = {
  "XS":1.00,"X-SMALL":1.00,
  "S": 1.04,"SMALL":  1.04,
  "M": 1.08,"MEDIUM": 1.08,
  "L": 1.12,"LARGE":  1.12,
  "XL":1.16,"X-LARGE":1.16,
  "XXL":1.20,"XX-LARGE":1.20,
};

export default function Mannequin3D({
  measurements,
  clothingColor = "#C9A84C",
  selectedSize  = "M",
}) {
  const mountRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;
    const W = el.clientWidth  || 540;
    const H = el.clientHeight || 420;

    /* ── Renderer ────────────────────────────────────────────── */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace  = THREE.SRGBColorSpace;
    renderer.toneMapping       = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    el.appendChild(renderer.domElement);

    /* ── Scene ───────────────────────────────────────────────── */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x131211);

    /* ── Camera ──────────────────────────────────────────────── */
    const camera = new THREE.PerspectiveCamera(40, W / H, 0.01, 50);

    /* ── Lights ──────────────────────────────────────────────── */
    // Warm ambient
    scene.add(new THREE.AmbientLight(0xfff8f0, 0.75));

    // Key — warm, from upper-right-front (like SetPose)
    const keyL = new THREE.DirectionalLight(0xfff9f0, 2.2);
    keyL.position.set(1.8, 4, 3.5);
    keyL.castShadow = true;
    keyL.shadow.mapSize.setScalar(1024);
    keyL.shadow.camera.near = 0.1;
    keyL.shadow.camera.far  = 14;
    keyL.shadow.camera.left = keyL.shadow.camera.bottom = -2.2;
    keyL.shadow.camera.right = keyL.shadow.camera.top   =  2.2;
    scene.add(keyL);

    // Cool fill — from left
    const fillL = new THREE.DirectionalLight(0xc4d4ff, 0.55);
    fillL.position.set(-2.5, 2, 1.5);
    scene.add(fillL);

    // Warm rim — from behind
    const rimL = new THREE.DirectionalLight(0xffe8b0, 0.40);
    rimL.position.set(0, 3, -3.5);
    scene.add(rimL);

    // Bottom bounce — subtle
    const botL = new THREE.DirectionalLight(0xfff8f0, 0.15);
    botL.position.set(0, -3, 2);
    scene.add(botL);

    /* ── Floor disc (SetPose-style circular platform) ────────── */
    const floorMesh = new THREE.Mesh(
      new THREE.CircleGeometry(1.6, 80),
      new THREE.MeshStandardMaterial({ color: 0x1C1A18, roughness: 0.88, metalness: 0.0 })
    );
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    /* ── OrbitControls ───────────────────────────────────────── */
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan   = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 1.0;
    controls.maxDistance = 5.5;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI * 0.90;

    /* ── Measurements → scale factors ───────────────────────── */
    const height = parseFloat(measurements?.height) || 170;
    const chest  = parseFloat(measurements?.chest)  || 90;
    const waist  = parseFloat(measurements?.waist)  || 75;
    const hips   = parseFloat(measurements?.hips)   || 95;

    const sf  = height / 170;                            // overall height scale
    const cSf = Math.max(0.78, Math.min(chest / 90,  1.35));
    const wSf = Math.max(0.78, Math.min(waist / 75,  1.35));
    const hSf = Math.max(0.78, Math.min(hips  / 95,  1.35));
    const inf = SIZE_INFLATE[selectedSize?.toUpperCase?.()] ?? 1.08;

    /* ── Helpers ─────────────────────────────────────────────── */
    // cm(v) converts centimetres to world units
    const cm = (v) => v * 0.01 * sf;

    /* ── Materials ───────────────────────────────────────────── */
    // Body — warm off-white (like SetPose's clean mannequin)
    const bMat = new THREE.MeshStandardMaterial({
      color: 0xDDCFBE, roughness: 0.60, metalness: 0.02,
    });
    // Joints — slightly darker for contrast
    const jMat = new THREE.MeshStandardMaterial({
      color: 0xC4B8A8, roughness: 0.50, metalness: 0.04,
    });
    // Clothing — item's color
    const cMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(clothingColor),
      roughness: 0.82, metalness: 0.0, side: THREE.DoubleSide,
    });

    /* ── Figure group ────────────────────────────────────────── */
    const fig = new THREE.Group();
    scene.add(fig);

    // Shorthand: add a mesh to the figure group
    function p(geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = sx) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      m.castShadow = true;
      m.receiveShadow = true;
      fig.add(m);
      return m;
    }

    /* ══════════════════════════════════════════════════════════
       ANATOMICAL Y-POSITIONS  (all in world units via cm())
       Figure is built bottom → up.
    ══════════════════════════════════════════════════════════ */
    const yAnkle    = cm(5);
    const yKnee     = yAnkle    + cm(38);
    const yHipJt    = yKnee     + cm(40);       // hip joint sphere centre
    const yWaist    = yHipJt    + cm(13);
    const yAbdomen  = yWaist    + cm(9);
    const yChest    = yWaist    + cm(22);
    const yShldr    = yChest    + cm(9);         // shoulder sphere centre
    const yNeckBot  = yShldr    + cm(2);
    const yNeckTop  = yNeckBot  + cm(8);
    const headR     = cm(11.5);
    const yHeadCtr  = yNeckTop  + headR * 0.9;
    const figTop    = yHeadCtr  + headR;
    const figBot    = 0;                         // feet bottom
    const figCY     = (figTop + figBot) / 2;

    // Center figure at world origin so camera always sees the whole body
    fig.position.y = -figCY;

    /* ─── Widths ─────────────────────────────────────────────── */
    const shldrHW  = cm(19) * cSf;   // shoulder half-width
    const hipHW    = cm(13) * hSf;   // hip-joint half-width (narrower than pelvis)

    /* ══════════════════════════════════════════════════════════
       HEAD
    ══════════════════════════════════════════════════════════ */
    p(new THREE.SphereGeometry(headR, 32, 24), bMat, 0, yHeadCtr, 0, 0.88, 1.0, 0.84);

    /* ══════════════════════════════════════════════════════════
       NECK
    ══════════════════════════════════════════════════════════ */
    p(new THREE.CylinderGeometry(cm(4.2), cm(5), cm(8), 20), bMat, 0, yNeckBot + cm(4));

    /* ══════════════════════════════════════════════════════════
       TORSO  — 3 sections like the SetPose mannequin
    ══════════════════════════════════════════════════════════ */
    // Upper chest
    p(new THREE.CapsuleGeometry(cm(12) * cSf, cm(14), 16, 32),
      bMat, 0, yChest, 0, 1, 1, 0.68);

    // Waist / abdomen (narrow)
    p(new THREE.CapsuleGeometry(cm(8.5) * wSf, cm(8), 16, 32),
      bMat, 0, yAbdomen, 0, 1, 1, 0.72);

    // Pelvis / hips
    p(new THREE.CapsuleGeometry(cm(12) * hSf, cm(9), 16, 32),
      bMat, 0, yHipJt + cm(5), 0, 1, 1, 0.68);

    /* ══════════════════════════════════════════════════════════
       LEGS  (mirrored)
    ══════════════════════════════════════════════════════════ */
    for (const sx of [-1, 1]) {
      const hx  = sx * hipHW;
      const kx  = hx * 0.88;                // knees slightly inward
      const ax  = kx * 0.82;                // ankles closer

      // Hip joint sphere
      p(new THREE.SphereGeometry(cm(6.2), 22, 16), jMat, hx, yHipJt);

      // Thigh — slightly wider at top
      p(new THREE.CapsuleGeometry(cm(6.5) * (hSf * 0.55 + 0.45), cm(26), 16, 24),
        bMat, hx * 0.92, yHipJt - cm(17));

      // Knee joint
      p(new THREE.SphereGeometry(cm(5.8), 20, 16), jMat, kx, yKnee);

      // Shin — tapers toward ankle
      p(new THREE.CapsuleGeometry(cm(4.8), cm(26), 14, 24),
        bMat, ax, yAnkle + cm(14));

      // Ankle joint
      p(new THREE.SphereGeometry(cm(4), 16, 12), jMat, ax, yAnkle);

      // Foot — capsule rotated to horizontal
      const foot = new THREE.Mesh(
        new THREE.CapsuleGeometry(cm(3.2), cm(8), 10, 16), bMat
      );
      foot.position.set(ax, cm(2.5), cm(3.5));
      foot.rotation.x = Math.PI / 2;
      foot.castShadow = true;
      fig.add(foot);
    }

    /* ══════════════════════════════════════════════════════════
       ARMS  (mirrored)
    ══════════════════════════════════════════════════════════ */
    const uArmLen = cm(28);
    const lArmLen = cm(25);

    for (const sx of [-1, 1]) {
      const shX = sx * shldrHW;

      // Shoulder joint sphere  ← the defining SetPose visual
      p(new THREE.SphereGeometry(cm(6.5), 22, 16), jMat, shX, yShldr);

      // Upper arm — slightly angled outward
      const uAX = shX + sx * cm(3.5);
      const uAY = yShldr - uArmLen * 0.50;
      p(new THREE.CapsuleGeometry(cm(4.5) * (cSf * 0.5 + 0.5), uArmLen * 0.76, 14, 24),
        bMat, uAX, uAY);

      // Elbow joint
      const eX = uAX + sx * cm(1.5);
      const eY = yShldr - uArmLen * 0.92;
      p(new THREE.SphereGeometry(cm(5.2), 18, 14), jMat, eX, eY);

      // Forearm
      const fAY = eY - lArmLen * 0.48;
      p(new THREE.CapsuleGeometry(cm(3.5), lArmLen * 0.78, 14, 24),
        bMat, eX, fAY);

      // Wrist joint
      const wY = eY - lArmLen * 0.90;
      p(new THREE.SphereGeometry(cm(3.8), 16, 12), jMat, eX, wY);

      // Hand
      const hand = new THREE.Mesh(
        new THREE.CapsuleGeometry(cm(3), cm(8), 10, 16), bMat
      );
      hand.position.set(eX, wY - cm(4.5));
      hand.scale.set(0.65, 1, 0.42);
      hand.castShadow = true;
      fig.add(hand);
    }

    /* ══════════════════════════════════════════════════════════
       CLOTHING SHELL  — inflated, colored layer
       Covers: torso (chest + waist + hip hem) + upper arms
    ══════════════════════════════════════════════════════════ */
    const cOff = cm(0.85);   // gap between body surface and cloth
    const cInf = inf;        // size-based inflation

    // Helper: clothing inflation radius
    const cr = (base) => (base + cOff) * cInf;

    // Chest piece
    p(new THREE.CapsuleGeometry(cr(cm(12) * cSf), cm(15), 16, 32),
      cMat, 0, yChest + cm(0.5), 0, 1, 1, 0.72 * Math.min(cInf, 1.13));

    // Waist piece
    p(new THREE.CapsuleGeometry(cr(cm(8.5) * wSf) * 0.96, cm(10), 16, 32),
      cMat, 0, yAbdomen, 0, 1, 1, 0.76 * Math.min(cInf, 1.11));

    // Shirt hem (overlaps top of pelvis → no gap)
    p(new THREE.CapsuleGeometry(cr(cm(11) * hSf) * 0.90, cm(5), 16, 32),
      cMat, 0, yHipJt + cm(9.5), 0, 1, 1, 0.70 * Math.min(cInf, 1.10));

    // Sleeve (upper arm only — like a long-sleeved sweater/shirt)
    for (const sx of [-1, 1]) {
      const uAX = sx * shldrHW + sx * cm(3.5);
      const uAY = yShldr - uArmLen * 0.50;
      p(new THREE.CapsuleGeometry(cr(cm(4.5) * (cSf * 0.5 + 0.5)), uArmLen * 0.80, 14, 24),
        cMat, uAX, uAY);
    }

    /* ── Gold measurement rings ──────────────────────────────── */
    const wireMat = new THREE.MeshStandardMaterial({
      color: 0xC9A84C, roughness: 0.45, metalness: 0.5, emissive: 0xC9A84C, emissiveIntensity: 0.1,
    });
    [
      { y: yShldr - cm(2), r: cm(12) * cSf + cOff * cInf + cm(1) },  // chest ring
      { y: yAbdomen,       r: cm(8.5) * wSf + cOff * cInf + cm(1) }, // waist ring
    ].forEach(({ y, r }) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, cm(0.6), 8, 48), wireMat
      );
      ring.position.y = y;
      ring.rotation.x = Math.PI / 2;
      fig.add(ring);
    });

    /* ── Camera positioning ──────────────────────────────────── */
    const figH    = figTop - figBot;
    const camDist = (figH / (2 * Math.tan((40 / 2) * Math.PI / 180))) * 1.08;
    camera.position.set(0, 0, camDist);
    camera.lookAt(0, 0, 0);
    controls.target.set(0, 0, 0);
    controls.update();

    /* ── Render loop ─────────────────────────────────────────── */
    let raf;
    let autoRotate = true;
    function animate() {
      raf = requestAnimationFrame(animate);
      if (autoRotate) fig.rotation.y += 0.004;
      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    /* ── Pause auto-rotate while user drags ──────────────────── */
    const onStart = () => { autoRotate = false; };
    const onEnd   = () => { setTimeout(() => { autoRotate = true; }, 2000); };
    controls.addEventListener("start", onStart);
    controls.addEventListener("end",   onEnd);

    /* ── Resize ──────────────────────────────────────────────── */
    function onResize() {
      const w = el.clientWidth, h = el.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      controls.removeEventListener("start", onStart);
      controls.removeEventListener("end",   onEnd);
      window.removeEventListener("resize", onResize);
      controls.dispose();
      renderer.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, [measurements, clothingColor, selectedSize]);

  return (
    <div
      ref={mountRef}
      style={{ width: "100%", height: "100%", display: "block", cursor: "grab" }}
    />
  );
}
