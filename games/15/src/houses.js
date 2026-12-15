import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { t } from "./i18n.js";

/* ------------------------------------------------------------------ */
/*  helpers                                                           */
/* ------------------------------------------------------------------ */

function scaleBoxUV(geo, w, h, d, tile = 1) {
  const uv = geo.attributes.uv;
  if (!uv) return;
  const dims = [
    [d, h], [d, h], // +x -x
    [w, d], [w, d], // +y -y
    [w, h], [w, h], // +z -z
  ];
  for (let f = 0; f < 6; f++) {
    for (let i = 0; i < 4; i++) {
      const idx = f * 4 + i;
      uv.setXY(idx, uv.getX(idx) * dims[f][0] / tile, uv.getY(idx) * dims[f][1] / tile);
    }
  }
  uv.needsUpdate = true;
}

class Builder {
  constructor(mats) {
    this.mats = mats;
    this.buckets = new Map();
    this.colliders = [];
  }

  geo(mat, geometry) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (g !== geometry) geometry.dispose();
    if (!this.buckets.has(mat)) this.buckets.set(mat, []);
    this.buckets.get(mat).push(g);
  }

  box(mat, w, h, d, x, y, z, opts = {}) {
    const {
      rx = 0, ry = 0, rz = 0, tile = 1, collider = null,
    } = opts;
    const geo = new THREE.BoxGeometry(w, h, d);
    if (tile > 0) scaleBoxUV(geo, w, h, d, tile);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz));
    geo.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1),
    ));
    this.geo(mat, geo);
    if (collider) {
      this.colliders.push({
        x, y, z, w, h, d, ry,
        solid: collider.solid !== false,
        walkable: !!collider.walkable,
      });
    }
    return this;
  }

  gable(mat, width, rise, thickness, x, y, tile = 2) {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, rise);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
    geo.rotateY(Math.PI / 2);
    geo.translate(x, y, 0);
    this.geo(mat, geo);
  }

  build(group) {
    for (const [matName, geos] of this.buckets) {
      if (!geos.length) continue;
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, this.mats[matName]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    this.buckets.clear();
  }
}

function makeCalligraphy(text, sub) {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = "rgba(90,80,55,.12)";
  for (let i = 0; i < 120; i++) ctx.fillRect(Math.random() * 256, Math.random() * 512, 2, 2);
  ctx.fillStyle = "#2a241b";
  ctx.textAlign = "center";
  ctx.font = "150px 'Songti SC', 'STSong', serif";
  ctx.fillText(text, 128, 200);
  ctx.font = "60px 'Songti SC', 'STSong', serif";
  ctx.fillText(sub, 128, 330);
  // red seal
  ctx.fillStyle = "#a63a2a";
  ctx.fillRect(170, 380, 46, 46);
  ctx.fillStyle = "#f0e6d0";
  ctx.font = "28px serif";
  ctx.fillText("竹", 193, 414);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePlankTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#4a3a28";
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 80; i++) {
    ctx.strokeStyle = `rgba(${30 + Math.random() * 40 | 0},${20 + Math.random() * 30 | 0},${12 + Math.random() * 20 | 0},.5)`;
    ctx.lineWidth = 1 + Math.random() * 3;
    ctx.beginPath();
    const y = Math.random() * 128;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + 6, 340, y - 6, 512, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#d9c59b";
  ctx.font = "44px 'Songti SC', serif";
  ctx.fillText("竹 隐", 60, 82);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/* ------------------------------------------------------------------ */
/*  house                                                             */
/* ------------------------------------------------------------------ */

export function buildHouse(opts) {
  const {
    M, w = 7.4, d = 6.2, wallTop = 3.0, secondTop = 5.55,
    roofRise = 1.15, stairX = 1.7, stairWidth = 1.35,
    woodMat = "wood", roofMat = "roof", ctx,
  } = opts;

  const group = new THREE.Group();
  const B = new Builder(M);
  const T = 0.14;
  const y0 = 0.34;
  const doorW = 2.1;
  const doorH = 2.15;

  /* foundation + floors */
  B.box("stone", w + 0.8, 0.34, d + 0.8, 0, 0.17, 0, { tile: 1.2, collider: { walkable: true } });
  B.box("woodFloor", w - 0.2, 0.05, d - 0.2, 0, y0 - 0.02, 0, { tile: 1.2 });
  B.box("woodFloor", w + 0.2, 0.18, d + 0.2, 0, wallTop - 0.09, 0, {
    tile: 1.2, collider: { walkable: true },
  });

  /* ground floor walls */
  const frontZ = d / 2;
  const backZ = -d / 2;

  // front (door opening)
  const sideW = (w - doorW) / 2;
  B.box(woodMat, sideW, wallTop - y0, T, -(doorW / 2 + sideW / 2), (wallTop + y0) / 2, frontZ, {
    tile: 1.4, collider: {},
  });
  B.box(woodMat, sideW, wallTop - y0, T, doorW / 2 + sideW / 2, (wallTop + y0) / 2, frontZ, {
    tile: 1.4, collider: {},
  });
  B.box("woodDark", doorW, wallTop - y0 - doorH, T, 0, (y0 + doorH + wallTop) / 2, frontZ, { tile: 1.4 });

  // back + sides
  B.box("plaster", w, wallTop - y0, T, 0, (wallTop + y0) / 2, backZ, { tile: 2, collider: {} });
  B.box("plaster", T, wallTop - y0, d, -w / 2, (wallTop + y0) / 2, 0, { tile: 2, collider: {} });
  B.box("plaster", T, wallTop - y0, d, w / 2, (wallTop + y0) / 2, 0, { tile: 2, collider: {} });

  // corner posts + beams (dark wood, reads as timber frame)
  const post = 0.18;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      B.box("woodDark", post, wallTop - y0, post, sx * (w / 2 - post / 2), (wallTop + y0) / 2, sz * (d / 2 - post / 2), { tile: 0.9 });
      B.box("woodDark", post, secondTop - wallTop, post, sx * (w / 2 - post / 2), (secondTop + wallTop) / 2, sz * (d / 2 - post / 2), { tile: 0.9 });
    }
  }
  for (const y of [y0 + 0.02, wallTop - 0.12, secondTop - 0.12]) {
    B.box("woodDark", w + 0.18, 0.14, 0.16, 0, y, frontZ, { tile: 1.2 });
    B.box("woodDark", w + 0.18, 0.14, 0.16, 0, y, backZ, { tile: 1.2 });
  }

  /* second floor front wall (balcony door) */
  const d2W = 1.7;
  const d2H = 2.0;
  const side2 = (w - d2W) / 2;
  B.box(woodMat, side2, secondTop - wallTop, T, -(d2W / 2 + side2 / 2), (secondTop + wallTop) / 2, frontZ, {
    tile: 1.4, collider: {},
  });
  B.box(woodMat, side2, secondTop - wallTop, T, d2W / 2 + side2 / 2, (secondTop + wallTop) / 2, frontZ, {
    tile: 1.4, collider: {},
  });
  B.box("woodDark", d2W, secondTop - wallTop - d2H, T, 0, (wallTop + d2H + secondTop) / 2, frontZ, { tile: 1.4 });
  B.box("plaster", w, secondTop - wallTop, T, 0, (secondTop + wallTop) / 2, backZ, { tile: 2, collider: {} });
  B.box("plaster", T, secondTop - wallTop, d, -w / 2, (secondTop + wallTop) / 2, 0, { tile: 2, collider: {} });
  B.box("plaster", T, secondTop - wallTop, d, w / 2, (secondTop + wallTop) / 2, 0, { tile: 2, collider: {} });

  /* balcony */
  const balD = 1.3;
  const balZ = frontZ + 0.05 + balD / 2;
  B.box("woodFloor", w, 0.14, balD, 0, wallTop - 0.07, balZ, {
    tile: 1.1, collider: { walkable: true },
  });
  // balcony railing
  const railH = 1.0;
  B.box("woodDark", w, 0.09, 0.09, 0, wallTop + railH, frontZ + balD, { tile: 1.2 });
  for (let i = 0; i <= 8; i++) {
    const x = -w / 2 + (w / 8) * i;
    B.box("woodDark", 0.07, railH, 0.07, x, wallTop + railH / 2, frontZ + balD, { tile: 1 });
  }
  B.box("woodDark", 0.09, 0.09, balD, -w / 2 + 0.05, wallTop + railH, balZ, { tile: 1 });
  B.box("woodDark", 0.09, 0.09, balD, w / 2 - 0.05, wallTop + railH, balZ, { tile: 1 });

  /* external staircase */
  const steps = 15;
  const rise = wallTop / steps;
  const run = 0.32;
  const stairStartZ = frontZ + 0.05 + balD;
  for (let i = 0; i < steps; i++) {
    const top = rise * (i + 1);
    B.box(woodMat, stairWidth, 0.18, run, stairX, top - 0.09, stairStartZ + run * (i + 0.5), {
      tile: 1.0, collider: { walkable: true },
    });
  }
  // stringers
  const slope = Math.atan2(wallTop, steps * run);
  const len = Math.hypot(steps * run, wallTop);
  for (const s of [-1, 1]) {
    B.box(woodMat, 0.08, 0.24, len, stairX + s * (stairWidth / 2 + 0.05),
      wallTop / 2 - 0.02, stairStartZ + (steps * run) / 2, { rx: -slope, tile: 1.4 });
  }
  // stair railing posts
  for (let i = 0; i <= 5; i++) {
    const k = (i / 5) * (steps - 1);
    const y = rise * (k + 1);
    for (const s of [-1, 1]) {
      B.box("woodDark", 0.07, 0.95, 0.07, stairX + s * (stairWidth / 2 + 0.03),
        y + 0.45, stairStartZ + run * (k + 0.5), { tile: 1 });
    }
  }
  // sloped handrail
  for (const s of [-1, 1]) {
    B.box("woodDark", 0.07, 0.09, len, stairX + s * (stairWidth / 2 + 0.03),
      wallTop / 2 + 0.9, stairStartZ + (steps * run) / 2, { rx: -slope, tile: 1.4 });
  }

  /* roof */
  const eave = secondTop + 0.18;
  const halfD = d / 2 + 0.95;
  const angle = Math.atan2(roofRise, halfD);
  const slopeLen = Math.hypot(halfD, roofRise) + 0.15;
  for (const s of [-1, 1]) {
    B.box(roofMat, w + 1.9, 0.16, slopeLen, 0, eave + roofRise / 2, s * (halfD / 2), {
      rx: s * angle, tile: 1.1,
    });
  }
  B.box("woodDark", w + 2.0, 0.22, 0.4, 0, eave + roofRise + 0.02, 0, { tile: 1.2 });
  // gable ends
  B.gable("plaster", d, roofRise, T, -w / 2 + T / 2, eave, 2);
  B.gable("plaster", d, roofRise, T, w / 2 - T / 2, eave, 2);

  /* eaves / rafters */
  for (let i = 0; i < 10; i++) {
    const x = -w / 2 + (w / 9) * i;
    B.box("woodDark", 0.08, 0.08, d + 1.9, x, eave - 0.05, 0, { tile: 1 });
  }

  /* shoji window panels (2F and 1F sides) */
  const windowGroups = [];
  function shojiWindow(px, py, pz, ry, ww = 1.25, wh = 1.15) {
    const g = new THREE.Group();
    g.position.set(px, py, pz);
    g.rotation.y = ry;
    const frameMat = M.woodDark;
    const addBar = (bw, bh, bd, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), frameMat);
      m.position.set(x, y, z);
      m.castShadow = true;
      g.add(m);
    };
    addBar(ww + 0.12, 0.09, 0.07, 0, wh / 2 + 0.03, 0);
    addBar(ww + 0.12, 0.09, 0.07, 0, -wh / 2 - 0.03, 0);
    addBar(0.09, wh, 0.07, -ww / 2, 0, 0);
    addBar(0.09, wh, 0.07, ww / 2, 0, 0);
    for (let i = 1; i < 3; i++) {
      addBar(0.045, wh, 0.05, -ww / 2 + (ww / 3) * i, 0, 0);
    }
    for (let i = 1; i < 3; i++) {
      addBar(ww, 0.045, 0.05, 0, -wh / 2 + (wh / 3) * i, 0);
    }
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), M.paper);
    paper.position.z = -0.015;
    g.add(paper);
    group.add(g);
    windowGroups.push(g);
    return g;
  }

  shojiWindow(-w / 2 - 0.01, 1.75, -0.9, -Math.PI / 2, 1.3, 1.1);
  shojiWindow(w / 2 + 0.01, 1.75, 0.9, Math.PI / 2, 1.3, 1.1);
  shojiWindow(-w / 2 - 0.01, 4.35, 0.9, -Math.PI / 2, 1.3, 1.1);
  shojiWindow(w / 2 + 0.01, 4.35, -0.9, Math.PI / 2, 1.3, 1.1);

  /* sliding doors */
  const doorSets = [];
  function slidingDoor(cx, cy, cz, width, height, stateKey) {
    const g = new THREE.Group();
    g.position.set(cx, cy, cz);
    const panels = [];
    const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.1, 0.08, 0.1), M.woodDark);
    frame.position.y = height / 2 + 0.04;
    g.add(frame);
    for (const s of [-1, 1]) {
      const panel = new THREE.Group();
      const paper = new THREE.Mesh(new THREE.PlaneGeometry(width / 2 - 0.05, height - 0.08), M.paper);
      panel.add(paper);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(width / 2, 0.06, 0.05), M.woodDark);
      bar.position.y = height / 2 - 0.03;
      panel.add(bar);
      const bar2 = bar.clone();
      bar2.position.y = -height / 2 + 0.03;
      panel.add(bar2);
      const closed = s * width / 4;
      const open = s * (width / 4 + width / 2 - 0.06);
      panel.position.set(closed, 0, 0);
      g.add(panel);
      panels.push({ panel, closed, open });
    }
    group.add(g);
    doorSets.push({ panels, stateKey });
    return g;
  }

  slidingDoor(0, y0 + doorH / 2, frontZ + 0.08, doorW, doorH, "doorOpen");
  slidingDoor(0, wallTop + d2H / 2, frontZ + 0.08, d2W, d2H, "door2Open");

  /* door noren curtain */
  const norenMat = new THREE.MeshStandardMaterial({ color: 0x2f3c2a, roughness: 0.95, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) {
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.75), norenMat);
    cloth.position.set(-0.65 + i * 0.65, y0 + doorH - 0.45, frontZ + 0.16);
    group.add(cloth);
  }

  /* interior: tatami + furniture */
  const matW = 0.9;
  const matL = 1.8;
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 3; iz++) {
      const x = -w / 2 + 0.9 + ix * (matL + 0.02);
      const z = -d / 2 + 0.55 + iz * (matW + 0.02);
      B.box("tatami", matL, 0.04, matW, x, y0 + 0.02, z, { tile: 0.9 });
      B.box("tatamiBorder", matL + 0.02, 0.045, 0.03, x, y0 + 0.022, z - matW / 2, { tile: 0 });
      B.box("tatamiBorder", matL + 0.02, 0.045, 0.03, x, y0 + 0.022, z + matW / 2, { tile: 0 });
    }
  }

  // low table
  const tableY = y0 + 0.17;
  B.box("woodFloor", 1.15, 0.08, 0.72, 0, tableY + 0.28, 0.2, { tile: 0.8 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    B.box("woodDark", 0.07, 0.3, 0.07, sx * 0.48, tableY + 0.15, 0.2 + sz * 0.27, { tile: 0.6 });
  }
  // cushions
  for (const [x, z] of [[-0.75, 0.2], [0.75, 0.2]]) {
    B.box("cloth", 0.55, 0.09, 0.55, x, y0 + 0.09, z, { tile: 0.8 });
  }
  // tea set
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), M.ceramic);
  teapot.scale.set(1, 0.75, 1);
  teapot.position.set(0, tableY + 0.39, 0.2);
  teapot.castShadow = true;
  group.add(teapot);
  for (const [x, z] of [[-0.22, 0.05], [0.22, 0.05]]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.06, 12), M.ceramic);
    cup.position.set(x, tableY + 0.36, z);
    cup.castShadow = true;
    group.add(cup);
  }

  // hanging scroll
  const scroll = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 1.44),
    new THREE.MeshStandardMaterial({ map: makeCalligraphy("静", "竹影入帘"), roughness: 0.9 }),
  );
  scroll.position.set(0, 2.1, backZ + 0.085);
  group.add(scroll);
  B.box("woodDark", 0.84, 0.05, 0.06, 0, 2.85, backZ + 0.09, { tile: 0 });
  B.box("woodDark", 0.84, 0.05, 0.06, 0, 1.38, backZ + 0.09, { tile: 0 });

  // hanging lantern
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xf2e4c2, emissive: new THREE.Color(0xffb46a), emissiveIntensity: 1.1,
    roughness: 0.9, side: THREE.DoubleSide,
  });
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.45, 12, 1, true), lanternMat);
  lantern.position.set(-w / 2 + 0.9, 2.35, 0.2);
  group.add(lantern);
  const lanternLight = new THREE.PointLight(0xffb066, 4.5, 7, 2);
  lanternLight.position.copy(lantern.position);
  group.add(lanternLight);

  // second floor room
  for (let ix = 0; ix < 3; ix++) {
    B.box("tatami", matL, 0.04, matW, -w / 2 + 1.8 + ix * (matL + 0.02), wallTop + 0.02, -0.9, { tile: 0.9 });
  }
  // chest
  const chest = new THREE.Group();
  chest.position.set(w / 2 - 1.0, wallTop + 0.03, -d / 2 + 1.0);
  const chestBody = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.55, 0.62), M.woodDark);
  chestBody.position.y = 0.275;
  chestBody.castShadow = true;
  chest.add(chestBody);
  const lid = new THREE.Group();
  lid.position.set(0, 0.55, -0.31);
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.08, 0.64), M.woodDark);
  lidMesh.position.set(0, 0.04, 0.31);
  lidMesh.castShadow = true;
  lid.add(lidMesh);
  chest.add(lid);
  group.add(chest);

  /* build merged house */
  B.build(group);

  /* ---------------- interaction anchors ---------------- */
  const local = (x, y, z) => new THREE.Vector3(x, y, z);
  const items = [];
  const state = { doorOpen: false, door2Open: false, lit: true, chestOpen: false };

  const doorItem = {
    local: local(0, 1.3, frontZ + 0.4),
    radius: 2.3,
    label: () => t(state.doorOpen ? "int.doorClose" : "int.doorOpen"),
    action: () => {
      state.doorOpen = !state.doorOpen;
      return state.doorOpen ? "line.door.open" : "line.door.close";
    },
  };
  items.push(doorItem);

  items.push({
    local: local(0, wallTop + 1.2, frontZ + 0.4),
    radius: 2.2,
    label: () => t(state.door2Open ? "int.doorClose" : "int.doorOpen"),
    action: () => {
      state.door2Open = !state.door2Open;
      return state.door2Open ? "line.door.open" : "line.door.close";
    },
  });

  items.push({
    local: local(-w / 2 + 0.9, 2.3, 0.2),
    radius: 2.0,
    label: () => t(state.lit ? "int.lanternOff" : "int.lanternOn"),
    action: () => {
      state.lit = !state.lit;
      lanternMat.emissiveIntensity = state.lit ? 1.1 : 0.05;
      lanternLight.intensity = state.lit ? 4.5 : 0;
      return state.lit ? "line.lantern.on" : "line.lantern.off";
    },
  });

  items.push({
    local: local(0, y0 + 0.6, 0.2),
    radius: 2.0,
    label: () => t("int.sit"),
    anchorLocal: local(0, 1.2, 0.2),
    action: () => {
      const p = new THREE.Vector3();
      group.localToWorld(p.copy(local(0, y0, 1.35)));
      ctx.player.sitAt(p, group.rotation.y + Math.PI, 1.0);
      return "line.sit";
    },
  });

  items.push({
    local: local(0, 2.0, backZ + 0.3),
    radius: 2.1,
    label: () => t("int.read"),
    action: () => "line.scroll",
  });

  const chestItem = {
    local: local(w / 2 - 1.0, wallTop + 0.6, -d / 2 + 1.0),
    radius: 1.9,
    label: () => t(state.chestOpen ? "int.closeChest" : "int.openChest"),
    action: () => {
      state.chestOpen = !state.chestOpen;
      return state.chestOpen ? "line.chest.open" : "line.chest.close";
    },
  };
  items.push(chestItem);

  /* ---------------- animation ---------------- */
  function update(dt) {
    const k = 1 - Math.pow(0.001, dt);
    for (const set of doorSets) {
      const open = state[set.stateKey];
      for (const p of set.panels) {
        const target = open ? p.open : p.closed;
        p.panel.position.x += (target - p.panel.position.x) * k;
      }
    }
    lid.rotation.x += ((state.chestOpen ? -1.35 : 0) - lid.rotation.x) * k;
  }

  return {
    group, colliders: B.colliders, items, update, state,
    anchorPoint(localVec) {
      const p = new THREE.Vector3();
      group.localToWorld(p.copy(localVec));
      return p;
    },
  };
}

/* ------------------------------------------------------------------ */
/*  small garden props                                                */
/* ------------------------------------------------------------------ */

export function makeStoneLantern(M, scale = 1) {
  const g = new THREE.Group();
  const stone = M.stoneDark;
  const add = (w, h, d, y, mat = stone) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.y = y;
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  };
  add(0.9, 0.16, 0.9, 0.08);
  add(0.26, 0.85, 0.26, 0.56);
  add(0.72, 0.14, 0.72, 1.02);
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x7a6a4c, emissive: new THREE.Color(0xffab55), emissiveIntensity: 1.2, roughness: 0.7,
  });
  add(0.45, 0.4, 0.45, 1.3, glowMat);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.38, 4), stone);
  roof.position.y = 1.68;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  const light = new THREE.PointLight(0xffb066, 4, 6, 2);
  light.position.set(0, 1.35, 0);
  g.add(light);
  g.scale.setScalar(scale);
  return { group: g, light, glowMat };
}

export function makeWell(M) {
  const g = new THREE.Group();
  const stone = M.stone;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.7, 20, 1, true), stone);
  ring.position.y = 0.35;
  ring.castShadow = true;
  ring.receiveShadow = true;
  g.add(ring);
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.72, 20), M.water);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.42;
  g.add(water);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 0.12), M.woodDark);
    post.position.set(s * 0.95, 1.0, 0);
    post.castShadow = true;
    g.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 0.12), M.woodDark);
  beam.position.y = 2.0;
  g.add(beam);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.55, 4), M.roof);
  roof.position.y = 2.3;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  g.add(roof);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.26, 12), M.woodDark);
  bucket.position.set(0, 1.2, 0);
  g.add(bucket);
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 4), M.cloth);
  rope.position.set(0, 1.6, 0);
  g.add(rope);
  return { group: g, bucket, rope };
}

export function makeBench(M) {
  const g = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.5), M.wood);
  seat.position.y = 0.48;
  seat.castShadow = true;
  g.add(seat);
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.48, 0.42), M.woodDark);
    leg.position.set(s * 0.75, 0.24, 0);
    leg.castShadow = true;
    g.add(leg);
  }
  return g;
}

export function makeSignpost(M) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.8, 0.12), M.woodDark);
  post.position.y = 0.9;
  post.castShadow = true;
  g.add(post);
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(1.35, 0.52, 0.07),
    new THREE.MeshStandardMaterial({ map: makePlankTexture(), roughness: 0.85 }),
  );
  board.position.y = 1.45;
  board.castShadow = true;
  g.add(board);
  return g;
}
