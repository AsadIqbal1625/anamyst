import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* THE 3D BOTTLE — modelled on the real 50 ml bottle (proportions taken
   from the product photos): rounded glass, coloured juice, cream label,
   wide black cap. Visitors can drag it; changing scent spins it and
   swaps the label and juice colour.

   Built to stay light: nothing is drawn while it is off screen, the tab
   is hidden, or it has come to rest for people who prefer less motion. */

const LABEL = { w: 1.2, h: 1.44 };

/* facing slightly to one side, so the depth of the glass shows */
const REST = -0.32;

/* a dark photo studio with softboxes: these are the crisp highlights seen
   in the glass and cap */
function studio() {

  const room = new THREE.Scene();
  const panel = new THREE.PlaneGeometry(1, 1);

  const light = (x, y, z, w, h, power, tint = "#ffffff") => {
    const mesh = new THREE.Mesh(
      panel,
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(tint).multiplyScalar(power),
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, 1);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };

  light(-5, 1, 3, 1.1, 8, 6);
  light(5.5, 1, 1.5, 0.7, 7, 4, "#ffe2b8");
  light(0, 6, 0, 6, 3, 4);
  light(3.4, 0, -5, 0.5, 8, 2.5);
  light(-3.4, 0, -5, 1, 8, 6, "#ffe2b8");
  room.background = new THREE.Color("#141210");

  return room;

}

function drawLabel(canvas, name, font) {

  const W = (canvas.width = 720);
  const H = (canvas.height = 864);
  const c = canvas.getContext("2d");

  c.fillStyle = "#f1ece2";
  c.fillRect(0, 0, W, H);
  c.fillStyle = "#0d0d0d";
  c.textAlign = "center";
  c.textBaseline = "middle";

  /* upright words, stretched to the length they have on the label */
  const upright = (text, x, y, turn, length, style) => {
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    c.font = style;
    c.scale(length / c.measureText(text).width, 1);
    c.fillText(text, 0, 0);
    c.restore();
  };

  upright("ANA", 108, 372, -Math.PI / 2, 590, `900 195px ${font}, "Arial Black", sans-serif`);
  upright("MYST", 612, 408, Math.PI / 2, 680, `900 195px ${font}, "Arial Black", sans-serif`);

  const title = name.toUpperCase();
  upright(title, 340, 380, -Math.PI / 2, Math.min(560, title.length * 46), `400 56px Georgia, serif`);

  c.textAlign = "left";
  c.font = `600 38px ${font}, Arial, sans-serif`;
  c.fillText("EAU DE PARFUM", 42, 772);
  c.fillText("50 ML", 42, 816);

}

export function createBottle(canvas, { name, juice, font = "Arial", still = false, onDark = false, onReady }) {

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
  });
  /* phones: fewer pixels and half the frames, to spare the battery */
  const phone = window.matchMedia("(pointer: coarse)").matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.4 : 1.75));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 30);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio();
  scene.environment = pmrem.fromScene(room, 0.015).texture;
  scene.environmentIntensity = 1;
  pmrem.dispose();

  const key = new THREE.DirectionalLight("#fff3df", 3);
  key.position.set(-1.5, 3, 6);
  const rim = new THREE.DirectionalLight("#ffffff", 2.6);
  rim.position.set(-4, 2, -4);
  scene.add(key, rim);

  const bottle = new THREE.Group();
  scene.add(bottle);

  const add = (geometry, material, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(0, y, z);
    bottle.add(mesh);
    return mesh;
  };

  /* the juice: glows a little, as if lit from behind */
  const juiceMaterial = new THREE.MeshPhysicalMaterial({
    color: juice,
    emissive: juice,
    emissiveIntensity: 0.28,
    roughness: 0.25,
    transparent: true,
    opacity: 0.88,
    envMapIntensity: 0.35,
  });
  add(new RoundedBoxGeometry(1.47, 1.72, 0.5, 6, 0.14), juiceMaterial, -0.41).renderOrder = 1;

  /* light that is added to whatever is behind it, page included */
  const addLight = {
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
  };

  /* the glass: adds only its reflections, so it stays perfectly clear */
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#000000",
    roughness: 0.04,
    ior: 1.6,
    ...addLight,
    blendSrcAlpha: THREE.ZeroFactor,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.3,
  });

  /* and its bright, thick edges */
  const edges = new THREE.ShaderMaterial({
    ...addLight,
    blendSrcAlpha: THREE.OneFactor,
    uniforms: { day: { value: 0 } },
    vertexShader: `
      varying vec3 n; varying vec3 v;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        n = normalize(normalMatrix * normal);
        v = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform float day; varying vec3 n; varying vec3 v;
      void main() {
        float rim = pow(1.0 - abs(dot(normalize(n), normalize(v))), 2.4);
        float a = rim * 0.5 + 0.07;
        gl_FragColor = day > 0.5
          ? vec4(vec3(0.36, 0.29, 0.25) * a, a)
          : vec4(vec3(1.0, 0.95, 0.88) * rim * 0.7 + 0.03, 0.3 + rim * 0.25);
      }`,
  });

  const body = new RoundedBoxGeometry(1.62, 2, 0.64, 8, 0.2);
  add(body, glass, -0.34).renderOrder = 3;
  add(body, edges, -0.34).renderOrder = 3;

  /* cap and neck */
  const black = new THREE.MeshPhysicalMaterial({
    color: "#0b0b0c",
    roughness: 0.28,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
  });
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 48), black, 0.685);
  add(new THREE.CylinderGeometry(0.225, 0.225, 0.38, 48), black, 0.86);
  add(new RoundedBoxGeometry(0.96, 0.37, 0.5, 4, 0.025), black, 1.2);

  /* label */
  const art = document.createElement("canvas");
  const texture = new THREE.CanvasTexture(art);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const paper = new THREE.MeshStandardMaterial({ map: texture, roughness: 0.75, envMapIntensity: 0.6 });
  const plane = new THREE.PlaneGeometry(LABEL.w, LABEL.h);
  add(plane, paper, -0.3, 0.326).renderOrder = 4;
  const reverse = add(plane, new THREE.MeshStandardMaterial({ color: "#cfc8ba", roughness: 0.9 }), -0.3, 0.324);
  reverse.rotation.y = Math.PI;

  const paint = (label) => {
    drawLabel(art, label, font);
    texture.needsUpdate = true;
  };
  paint(name);

  /* gold dust drifting in the light around the bottle */
  const COUNT = still ? 0 : phone ? 36 : 70;
  const spots = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 1.1 + Math.random() * 1.5;
    spots[i * 3] = Math.cos(a) * r;
    spots[i * 3 + 1] = Math.random() * 3.6 - 1.8;
    spots[i * 3 + 2] = Math.sin(a) * r;
  }
  const dust = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(spots, 3)),
    new THREE.ShaderMaterial({
      ...addLight,
      blendSrcAlpha: THREE.OneFactor,
      uniforms: { day: { value: 0 }, t: { value: 0 }, px: { value: renderer.getPixelRatio() } },
      vertexShader: `
        uniform float t; uniform float px; varying float glow;
        void main() {
          vec3 p = position;
          p.y = mod(p.y + 1.8 + t * 0.09, 3.6) - 1.8;
          p.x += sin(t * 0.5 + position.y * 5.0) * 0.08;
          vec4 v = modelViewMatrix * vec4(p, 1.0);
          float edge = smoothstep(1.8, 1.2, abs(p.y));
          glow = edge * (0.35 + 0.65 * abs(sin(t * 0.8 + position.x * 9.0)));
          gl_PointSize = px * (8.0 + 14.0 * fract(position.x * 7.3)) / -v.z * 3.0;
          gl_Position = projectionMatrix * v;
        }`,
      fragmentShader: `
        uniform float day; varying float glow;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float soft = pow(smoothstep(0.5, 0.0, d), 2.0);
          float a = soft * glow;
          gl_FragColor = day > 0.5
            ? vec4(vec3(0.72, 0.5, 0.12) * a, a)
            : vec4(vec3(1.0, 0.8, 0.42) * a * 0.75, 0.0);
        }`,
    })
  );
  if (COUNT) scene.add(dust);

  /* ---------- movement ---------- */

  /* daylight on the light theme, stage light on the dark one */
  const relight = () => {
    const day = !onDark && document.documentElement.dataset.theme === "light";
    for (const material of [edges, dust.material]) {
      material.uniforms.day.value = day ? 1 : 0;
      material.blendDst = material.blendDstAlpha = day
        ? THREE.OneMinusSrcAlphaFactor
        : THREE.OneFactor;
    }
    if (still) draw(performance.now(), true);
  };
  const themeWatcher = new MutationObserver(relight);
  themeWatcher.observe(document.documentElement, { attributeFilter: ["data-theme"] });

  /* where the mouse is on the page, -1 to 1 */
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const follow = (e) => {
    if (e.pointerType !== "mouse") return;
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
  };

  const target = new THREE.Color(juice);
  let turn = still ? REST : -2.4;   /* where the bottle is now */
  let rest = REST;                  /* where it settles */
  let pending = null;                /* label to swap while it faces away */
  let dragX = null;
  let visible = true;
  let frame = 0;
  let last = 0;
  let slow = 0;

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    /* always fit the whole bottle, in tall and wide spaces */
    const need = Math.max(3.3, 2.5 / camera.aspect);
    camera.position.set(0, 0.12, need / (2 * Math.tan((camera.fov * Math.PI) / 360)));
    camera.updateProjectionMatrix();
    draw(performance.now(), true);
  }

  function draw(now, once) {

    if (phone && !once && now - last < 30) {
      frame = requestAnimationFrame(draw);
      return;
    }

    /* a device that can't keep up: fewer pixels first, then a still bottle */
    if (!once) {
      slow = now - last > 70 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 14) {
        slow = 0;
        if (renderer.getPixelRatio() > 0.8) {
          renderer.setPixelRatio(0.8);
          resize();
        } else {
          still = true;
          turn = rest;
        }
      }
    }

    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    if (dragX === null) turn += (rest - turn) * (1 - Math.exp(-3.2 * dt));

    if (pending && Math.abs(rest - turn) < Math.PI) {
      paint(pending);
      pending = null;
    }

    juiceMaterial.color.lerp(target, still ? 1 : 1 - Math.exp(-4 * dt));
    juiceMaterial.emissive.copy(juiceMaterial.color);

    const t = now / 1000;
    if (still) {
      bottle.rotation.set(0.04, turn, 0);
    } else {
      /* leans toward the mouse, and turns as the page scrolls past */
      const ease = 1 - Math.exp(-4 * dt);
      mouse.sx += (mouse.x - mouse.sx) * ease;
      mouse.sy += (mouse.y - mouse.sy) * ease;
      const box = canvas.getBoundingClientRect();
      const past = Math.max(0, -(box.top + box.height / 2 - window.innerHeight / 2) / window.innerHeight);
      bottle.rotation.y = turn + Math.sin(t * 0.7) * 0.12 + mouse.sx * 0.34 + past * 1.1;
      bottle.rotation.x = 0.05 + Math.sin(t * 0.55) * 0.03 + mouse.sy * 0.12;
      dust.rotation.y = t * 0.05 + mouse.sx * 0.15;
      dust.material.uniforms.t.value = t;
    }
    bottle.position.y = still ? 0 : Math.sin(t * 0.9) * 0.035;

    renderer.render(scene, camera);

    if (!once && !still && visible && !document.hidden) frame = requestAnimationFrame(draw);

  }

  const start = () => {
    cancelAnimationFrame(frame);
    last = performance.now();
    if (still) draw(last, true);
    else frame = requestAnimationFrame(draw);
  };

  /* drag to spin; up-and-down swipes still scroll the page */
  const down = (e) => {
    dragX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const moveBy = (e) => {
    if (dragX === null) return;
    turn += (e.clientX - dragX) * 0.011;
    dragX = e.clientX;
    if (still) draw(performance.now(), true);
  };
  const up = () => {
    if (dragX === null) return;
    dragX = null;
    /* settle facing forward again, the short way round */
    rest = REST + Math.round((turn - REST) / (Math.PI * 2)) * Math.PI * 2;
    start();
  };

  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", moveBy);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  document.addEventListener("visibilitychange", start);
  window.addEventListener("pointermove", follow, { passive: true });

  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  });
  watcher.observe(canvas);

  const sizer = new ResizeObserver(resize);
  sizer.observe(canvas);

  resize();
  relight();
  start();
  onReady?.();

  return {

    show(next) {
      target.set(next.juice);
      if (still) {
        paint(next.name);
        draw(performance.now(), true);
        return;
      }
      pending = next.name;
      rest += Math.PI * 2;
      start();
    },

    destroy() {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      themeWatcher.disconnect();
      sizer.disconnect();
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("pointermove", follow);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", moveBy);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      texture.dispose();
      scene.environment?.dispose();
      renderer.dispose();
    },

  };

}
