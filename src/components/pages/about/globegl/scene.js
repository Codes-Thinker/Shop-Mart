import * as THREE from "three";
import { isLand } from "../../../../data/landmask";
import { SHIPMENTS, SPIKES } from "../../../../data/shipments";
import { dotFragment, dotVertex } from "./shaders";

const D2R = Math.PI / 180;
const ARC_S = 48;
const RADIAL = 4;
const PER_SEG = RADIAL * 6;
const PIXEL_TIERS = [2, 1.5, 1.25, 1];
const KW = [1, 2, 1];
const KD = [-0.9, 0, 0.9];

const landAt = (lat, lon) => {
  let s = 0;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (isLand(lat + KD[i], lon + KD[j])) s += KW[i] * KW[j];
    }
  }
  return s > 8;
};

const vec = (lat, lon, r = 1) => {
  const a = lat * D2R;
  const o = lon * D2R;
  return new THREE.Vector3(
    Math.cos(a) * Math.sin(o) * r,
    Math.sin(a) * r,
    Math.cos(a) * Math.cos(o) * r
  );
};

export function createGlobe(host, { calm, onReady, onHover }) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  canvas.style.display = "block";
  canvas.style.touchAction = "pan-y";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 5.2);

  scene.add(new THREE.AmbientLight(0x7a6df0, 0.8));
  const key = new THREE.DirectionalLight(0xb7a2ff, 1.1);
  key.position.set(-2, 2, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x22d3ee, 0.45);
  rim.position.set(3, -1, 2);
  scene.add(rim);

  const globe = new THREE.Group();
  globe.rotation.x = 0.3;
  globe.rotation.y = ((-new Date().getTimezoneOffset() / 60) * 15) * D2R;
  scene.add(globe);

  globe.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(1, 96, 96),
      new THREE.MeshPhongMaterial({
        color: 0x241d52,
        emissive: 0x120f2c,
        specular: 0x4b3fa0,
        shininess: 12,
      })
    )
  );

  const makeDotMaterial = (color, opacity) =>
    new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(color) },
        uOpacity: { value: opacity },
      },
      vertexShader: dotVertex,
      fragmentShader: dotFragment,
      transparent: true,
      depthWrite: false,
    });

  const buildDots = (spacing, wantLand, radius, material) => {
    const pts = [];
    const rows = Math.round(Math.PI / spacing);
    for (let i = 0; i <= rows; i++) {
      const lat = -90 + (180 * i) / rows;
      const ring = Math.max(
        1,
        Math.round((2 * Math.PI * Math.cos(lat * D2R)) / spacing)
      );
      for (let j = 0; j < ring; j++) {
        const lon = -180 + (360 * j) / ring;
        if (landAt(lat, lon) === wantLand) pts.push([lat, lon]);
      }
    }
    const mesh = new THREE.InstancedMesh(
      new THREE.CircleGeometry(radius, 8),
      material,
      pts.length
    );
    const d = new THREE.Object3D();
    pts.forEach(([lat, lon], i) => {
      const p = vec(lat, lon, 1.002);
      d.position.copy(p);
      d.lookAt(p.clone().multiplyScalar(2));
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    return mesh;
  };

  globe.add(buildDots(0.0386, false, 0.0085, makeDotMaterial(0x8b5cf6, 0.3)));
  globe.add(buildDots(0.0168, true, 0.0051, makeDotMaterial(0xe6e8f8, 0.95)));

  const spikeMat = new THREE.MeshBasicMaterial({ color: 0xc8f542 });
  const spikeGeo = new THREE.CylinderGeometry(0.003, 0.007, 1, 6);
  spikeGeo.translate(0, 0.5, 0);
  const spikes = SPIKES.map((s, i) => {
    const mesh = new THREE.Mesh(spikeGeo, spikeMat);
    const p = vec(s.pos[0], s.pos[1]);
    mesh.position.copy(p);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p);
    globe.add(mesh);
    return { mesh, phase: i * 0.9 };
  });

  const arcMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.9,
  });
  const limeMat = new THREE.MeshBasicMaterial({ color: 0xc8f542 });
  const ringMat = () =>
    new THREE.MeshBasicMaterial({
      color: 0xc8f542,
      transparent: true,
      side: THREE.DoubleSide,
    });

  const arcs = SHIPMENTS.map((sh, i) => {
    const a = vec(sh.fromPos[0], sh.fromPos[1], 1.004);
    const b = vec(sh.toPos[0], sh.toPos[1], 1.004);
    const ang = a.angleTo(b);
    const h = 1.05 + ang * 0.14;
    const c = 2 * h - Math.cos(ang / 2);
    const mid = a.clone().add(b).normalize().multiplyScalar(c);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);

    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, ARC_S, 0.0042, RADIAL, false),
      arcMat
    );
    tube.userData = sh;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), limeMat);
    const land = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), limeMat);
    land.position.copy(b);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.018, 0.026, 32),
      ringMat()
    );
    ring.position.copy(b);
    ring.lookAt(b.clone().multiplyScalar(2));
    globe.add(tube, head, land, ring);

    return {
      tube,
      head,
      land,
      ring,
      curve,
      cycle: 5200 + ((i * 730) % 3000),
      offset: (i * 1313) % 5000,
    };
  });

  const updateArc = (arc, t) => {
    const p = calm ? 0.55 : ((t + arc.offset) % arc.cycle) / arc.cycle;
    let a0 = 0;
    let a1 = 0;
    if (p < 0.45) a1 = p / 0.45;
    else if (p < 0.7) a1 = 1;
    else if (p < 0.95) {
      a0 = (p - 0.7) / 0.25;
      a1 = 1;
    }
    const s0 = Math.floor(a0 * ARC_S);
    const s1 = Math.ceil(a1 * ARC_S);
    arc.tube.geometry.setDrawRange(s0 * PER_SEG, Math.max(0, s1 - s0) * PER_SEG);
    arc.tube.visible = s1 > s0;

    arc.head.visible = p < 0.45;
    if (arc.head.visible) arc.head.position.copy(arc.curve.getPoint(a1));

    const landed = p >= 0.45 && p < 0.95;
    arc.land.visible = landed;
    arc.ring.visible = landed;
    if (landed) {
      const q = Math.min(1, (p - 0.45) / 0.35);
      arc.ring.scale.setScalar(1 + q * 3);
      arc.ring.material.opacity = 1 - q;
    }
  };

  let tier = 0;
  let w = 1;
  let h = 1;
  const applyTier = () => {
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, PIXEL_TIERS[tier])
    );
    renderer.setSize(w, h, false);
  };
  const resize = () => {
    w = Math.max(1, host.clientWidth);
    h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    applyTier();
  };
  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(host);
  resize();

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let dragging = false;
  let hovered = false;
  let lastX = 0;
  let lastY = 0;
  let vel = 0;

  const hoverTest = (e) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1
    );
    raycaster.setFromCamera(ndc, camera);
    const live = arcs.filter((a) => a.tube.visible).map((a) => a.tube);
    const hit = raycaster.intersectObjects(live, false)[0];
    hovered = !!hit;
    if (hit) {
      const sh = hit.object.userData;
      onHover({
        text: `${sh.from} → ${sh.to} · ${sh.order}`,
        x: e.clientX - r.left,
        y: e.clientY - r.top - 12,
      });
    } else onHover(null);
  };

  const down = (e) => {
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    onHover(null);
  };
  const move = (e) => {
    if (!dragging) return hoverTest(e);
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    vel = -dx * 0.006;
    globe.rotation.y += vel;
    globe.rotation.x = Math.max(
      -0.6,
      Math.min(0.9, globe.rotation.x + dy * 0.004)
    );
  };
  const up = () => {
    dragging = false;
  };
  const leave = () => {
    hovered = false;
    onHover(null);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);

  let raf = 0;
  let running = false;
  let visible = false;
  let last = performance.now();
  let clock = 0;
  let frames = 0;
  let sec = 0;
  let low = 0;
  let ready = false;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(now - last, 64);
    last = now;
    clock += dt;

    if (!calm && !dragging) {
      globe.rotation.y += vel;
      vel *= 0.95;
      if (!hovered) globe.rotation.y -= 0.0011 * (dt / 16);
    }

    spikes.forEach((s) => {
      s.mesh.scale.y = calm
        ? 0.14
        : 0.1 + 0.06 * Math.sin(clock * 0.003 + s.phase);
    });
    arcs.forEach((a) => updateArc(a, clock));
    renderer.render(scene, camera);

    if (!ready) {
      ready = true;
      onReady();
    }

    frames += 1;
    sec += dt;
    if (sec >= 1000) {
      const fps = (frames * 1000) / sec;
      frames = 0;
      sec = 0;
      low = clock > 5000 && fps < 40 ? low + 1 : 0;
      if (low >= 3 && tier < PIXEL_TIERS.length - 1) {
        low = 0;
        tier += 1;
        applyTier();
      }
    }
  };

  const sync = () => {
    const should = visible && !document.hidden;
    if (should && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  const viewWatcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  viewWatcher.observe(host);
  document.addEventListener("visibilitychange", sync);

  return {
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      sizeWatcher.disconnect();
      viewWatcher.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material && o.material.dispose) o.material.dispose();
      });
      renderer.dispose();
      canvas.remove();
    },
  };
}