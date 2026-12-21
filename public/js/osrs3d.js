// Interactive 3D Old School RuneScape Character Viewer (Three.js + RuneLite .OBJ / .PLY / .GLTF Loader)
import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { PLYLoader } from "three/addons/loaders/PLYLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

function makeLavaTexture(infernal = false) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = infernal ? "#1b0b09" : "#b82208";
  ctx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 95; i++) {
    const x = Math.random() * 128;
    const y = Math.random() * 128;
    const r = infernal ? (2 + Math.random() * 7) : (5 + Math.random() * 14);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    if (infernal) {
      g.addColorStop(0, "rgba(255, 220, 60, 0.95)");
      g.addColorStop(0.45, "rgba(255, 72, 16, 0.75)");
      g.addColorStop(1, "rgba(25, 10, 8, 0)");
    } else {
      g.addColorStop(0, "rgba(255, 240, 80, 0.95)");
      g.addColorStop(0.55, "rgba(255, 115, 12, 0.85)");
      g.addColorStop(1, "rgba(184, 34, 8, 0)");
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export class OSRSCharacterViewer {
  constructor(canvas) {
    this.canvas = canvas;
    this.autoRotate = true;
    this.rotY = 0.42;
    this.rotX = 0.14;
    this.camDist = 4.55;
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.animatedTextures = [];
    this.loadout = {
      head: "default",
      cape: "default",
      body: "default",
      legs: "default",
      weapon: "d_scim",
      offhand: "ddef",
      boots: "dboots"
    };

    this._initScene();
    this._buildPedestal();
    this._buildBaseCharacter();
    this._bindControls();
    this.applyLoadout(this.loadout);
    this._animate();
  }

  _initScene() {
    const w = this.canvas.clientWidth || 380;
    const h = this.canvas.clientHeight || 420;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x181410, 0.095);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    this.camera.position.set(0, 1.85, this.camDist);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Balanced OSRS lighting: keeps dark Obsidian armor rich & dark while cape/trim colors pop
    const amb = new THREE.AmbientLight(0xffffff, 0.78);
    this.scene.add(amb);

    const hemi = new THREE.HemisphereLight(0xfff0d8, 0x2b241c, 0.62);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e0, 0.92);
    key.position.set(1.8, 3.8, 4.2);
    this.scene.add(key);

    const torchL = new THREE.PointLight(0xff9838, 1.1, 12);
    torchL.position.set(-2.5, 2.8, 2.4);
    this.scene.add(torchL);
    this.torchL = torchL;

    const torchR = new THREE.PointLight(0xff7b28, 0.85, 12);
    torchR.position.set(2.6, 2.3, 1.8);
    this.scene.add(torchR);
    this.torchR = torchR;

    const rim = new THREE.DirectionalLight(0x8bb8ff, 0.55);
    rim.position.set(0, 3.2, -3.5);
    this.scene.add(rim);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.charGroup = new THREE.Group();
    this.root.add(this.charGroup);

    this.equipGroup = new THREE.Group();
    this.charGroup.add(this.equipGroup);

    this.customModelGroup = new THREE.Group();
    this.root.add(this.customModelGroup);
    this.hasCustomModel = false;

    window.addEventListener("resize", () => this._resize());
  }

  async loadCustomModelFile(file) {
    const ext = file.name.split(".").pop().toLowerCase();
    if (ext === "obj") {
      const text = await file.text();
      return this.loadCustomModelData(text, file.name, false);
    }
    if (ext === "ply") {
      const buf = await file.arrayBuffer();
      return this.loadCustomModelData(buf, file.name, true);
    }
    const url = URL.createObjectURL(file);
    try {
      if (ext === "gltf" || ext === "glb") {
        const loader = new GLTFLoader();
        const gltf = await loader.loadAsync(url);
        this._mountCustomObject(gltf.scene);
        return file.name;
      }
      throw new Error("Unsupported format. Drop .obj, .ply, .gltf or .glb from RuneLite Model Exporter.");
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  async loadCustomModelData(data, fileName, isBinary = false) {
    const ext = fileName.split(".").pop().toLowerCase();
    let obj = null;
    if (ext === "obj") {
      const loader = new OBJLoader();
      obj = loader.parse(data);
      obj.traverse((child) => {
        if (child.isMesh) {
          child.material = this._mat(0xc9bca4, { roughness: 0.62, metalness: 0.15 });
        }
      });
    } else if (ext === "ply") {
      const geom = this._parseRuneLitePly(data);
      geom.computeVertexNormals();
      const hasColors = Boolean(geom.attributes.color);
      const mat = new THREE.MeshLambertMaterial({
        color: hasColors ? 0xffffff : 0xd8cbb4,
        vertexColors: hasColors,
        flatShading: true,
        side: THREE.DoubleSide
      });
      obj = new THREE.Mesh(geom, mat);
    } else {
      throw new Error("Unsupported cached model format.");
    }
    this._mountCustomObject(obj);
    return fileName;
  }

  _parseRuneLitePly(buffer) {
    // Fast native parser for RuneLite Model Exporter binary_little_endian int16+uint8 RGB PLY
    const bytes = new Uint8Array(buffer);
    const headerMax = Math.min(bytes.length, 2048);
    const headerStr = new TextDecoder("ascii").decode(bytes.subarray(0, headerMax));
    const endPos = headerStr.indexOf("end_header");
    if (
      endPos !== -1 &&
      headerStr.includes("format binary_little_endian") &&
      headerStr.includes("property int16 x") &&
      headerStr.includes("property uint8 red")
    ) {
      let dataStart = endPos + "end_header".length;
      while (dataStart < bytes.length && (bytes[dataStart] === 13 || bytes[dataStart] === 10)) {
        dataStart++;
      }
      const mVert = headerStr.match(/element vertex (\d+)/);
      const nVerts = mVert ? parseInt(mVert[1], 10) : 0;
      if (nVerts > 0 && dataStart + nVerts * 9 <= bytes.length) {
        const dv = new DataView(buffer, dataStart);
        const positions = new Float32Array(nVerts * 3);
        const colors = new Float32Array(nVerts * 3);
        const tmpCol = new THREE.Color();
        for (let i = 0; i < nVerts; i++) {
          const off = i * 9;
          const x = dv.getInt16(off, true);
          const y = dv.getInt16(off + 2, true);
          const z = dv.getInt16(off + 4, true);
          const r = dv.getUint8(off + 6);
          const g = dv.getUint8(off + 7);
          const b = dv.getUint8(off + 8);
          // Convert RuneLite Z-up (x, y, z) -> Three.js Y-up upright facing forward (x, z, -y)
          positions[i * 3] = x;
          positions[i * 3 + 1] = z;
          positions[i * 3 + 2] = -y;
          // Keep true OSRS colors: direct linear RGB preserves dark Obsidian armor without washing out
          colors[i * 3] = Math.min(1.0, (r / 255) * 1.05);
          colors[i * 3 + 1] = Math.min(1.0, (g / 255) * 1.05);
          colors[i * 3 + 2] = Math.min(1.0, (b / 255) * 1.05);
        }
        const geom = new THREE.BufferGeometry();
        geom.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geom.setAttribute("color", new THREE.BufferAttribute(colors, 3));
        return geom;
      }
    }
    // Fallback to Three.js PLYLoader for ASCII/float PLYs
    const loader = new PLYLoader();
    const geom = loader.parse(buffer);
    geom.rotateX(-Math.PI / 2);
    return geom;
  }

  _mountCustomObject(obj) {
    const box = new THREE.Box3().setFromObject(obj);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 2.25 / maxDim;
    obj.scale.setScalar(scale);
    obj.position.set(-center.x * scale, -box.min.y * scale + 0.08, -center.z * scale);

    while (this.customModelGroup.children.length > 0) {
      this.customModelGroup.remove(this.customModelGroup.children[0]);
    }
    this.customModelGroup.add(obj);
    this.charGroup.visible = false;
    this.hasCustomModel = true;
    this.autoRotate = true;
  }

  clearCustomModel() {
    while (this.customModelGroup.children.length > 0) {
      this.customModelGroup.remove(this.customModelGroup.children[0]);
    }
    this.hasCustomModel = false;
    this.charGroup.visible = true;
  }

  _resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  _mat(color, opts = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: opts.roughness ?? 0.68,
      metalness: opts.metalness ?? 0.18,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      map: opts.map ?? null,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1
    });
  }

  _buildPedestal() {
    // Octagonal OSRS stone dais
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.34, 0.24, 8),
      this._mat(0x3b3329, { roughness: 0.92, metalness: 0.05 })
    );
    base.position.y = -0.12;
    this.root.add(base);

    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(1.06, 1.12, 0.08, 8),
      this._mat(0x5a4c3b, { roughness: 0.85, metalness: 0.1 })
    );
    ring.position.y = 0.02;
    this.root.add(ring);

    // Subtle golden OSRS rune ring accent
    const runeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.03, 0.022, 6, 8),
      this._mat(0xff981f, { emissive: 0xff6a00, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.3 })
    );
    runeRing.rotation.x = Math.PI / 2;
    runeRing.position.y = 0.065;
    this.root.add(runeRing);
  }

  _buildBaseCharacter() {
    const skinMat = this._mat(0xdcb48a, { roughness: 0.78, metalness: 0.02 });
    const hairMat = this._mat(0x3a2614, { roughness: 0.85 });

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.42), skinMat);
    head.position.set(0, 2.02, 0);
    this.charGroup.add(head);

    // Eyes (classic OSRS dark pixels)
    const eyeMat = this._mat(0x16120e, { roughness: 0.4 });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.04), eyeMat);
    eyeL.position.set(-0.09, 2.04, 0.21);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.09;
    this.charGroup.add(eyeL, eyeR);

    // Classic goatee / beard hint
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.06), hairMat);
    beard.position.set(0, 1.86, 0.2);
    this.charGroup.add(beard);

    // Neck
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 6), skinMat);
    neck.position.set(0, 1.77, 0);
    this.charGroup.add(neck);

    // Arms (base skin forearms + hands)
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), skinMat);
    armL.position.set(-0.46, 1.32, 0.03);
    armL.rotation.z = 0.08;
    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), skinMat);
    armR.position.set(0.46, 1.32, 0.08);
    armR.rotation.z = -0.08;
    armR.rotation.x = -0.18;
    this.charGroup.add(armL, armR);
  }

  _clearEquip() {
    while (this.equipGroup.children.length > 0) {
      const child = this.equipGroup.children[0];
      this.equipGroup.remove(child);
    }
    this.animatedTextures = [];
  }

  applyLoadout(loadout) {
    this.loadout = { ...this.loadout, ...loadout };
    this._clearEquip();

    this._renderBody(this.loadout.body);
    this._renderLegs(this.loadout.legs || this.loadout.body);
    this._renderBoots(this.loadout.boots);
    this._renderHead(this.loadout.head);
    this._renderNeck(this.loadout.neck);
    this._renderCape(this.loadout.cape);
    this._renderWeapon(this.loadout.weapon);
    this._renderOffhand(this.loadout.offhand, this.loadout.weapon);
  }

  _renderNeck(type) {
    if (!type || type === "none") return;
    const g = new THREE.Group();
    const chain = new THREE.Mesh(
      new THREE.TorusGeometry(0.18, 0.02, 5, 10),
      this._mat(type === "occult" ? 0x3b353c : 0xd8a832, { metalness: 0.7, roughness: 0.3 })
    );
    chain.position.set(0, 1.66, 0.12);
    chain.rotation.x = Math.PI / 2.2;
    const gemColor = type === "occult" ? 0xb41e2e : type === "anguish" ? 0xff7b1a : 0xd82828;
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.085, 0),
      this._mat(gemColor, { emissive: gemColor, emissiveIntensity: 0.65, roughness: 0.2 })
    );
    gem.position.set(0, 1.56, 0.24);
    g.add(chain, gem);
    this.equipGroup.add(g);
  }

  _renderBody(type) {
    const g = new THREE.Group();
    if (type === "bandos") {
      // Iconic grey-brown Bandos Chestplate + massive spiked right shoulder pauldron
      const bcpMat = this._mat(0x6e665c, { roughness: 0.55, metalness: 0.45 });
      const strapMat = this._mat(0x4a3420, { roughness: 0.8 });
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.76, 0.40), bcpMat);
      chest.position.set(0, 1.34, 0);
      g.add(chest);
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.44), bcpMat);
      pauldron.position.set(0.46, 1.62, 0);
      g.add(pauldron);
      // Bandos shoulder spikes
      for (let i = -1; i <= 1; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 5), this._mat(0xdcd3c2, { roughness: 0.4 }));
        spike.position.set(0.56, 1.82, i * 0.12);
        spike.rotation.z = -0.45;
        g.add(spike);
      }
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.71, 0.14, 0.43), strapMat);
      sash.position.set(0, 1.02, 0);
      g.add(sash);
    } else if (type === "torso") {
      // Sculpted bronze/grey Fighter Torso
      const torsoMat = this._mat(0x8c7b6b, { roughness: 0.45, metalness: 0.5 });
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.74, 0.38), torsoMat);
      chest.position.set(0, 1.35, 0);
      g.add(chest);
      // Sculpted pecs/abs ridges
      for (const sx of [-0.14, 0.14]) {
        const pec = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.08), torsoMat);
        pec.position.set(sx, 1.50, 0.21);
        g.add(pec);
      }
      const pauldronL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.30), torsoMat);
      pauldronL.position.set(-0.46, 1.62, 0.02);
      const pauldronR = pauldronL.clone();
      pauldronR.position.x = 0.46;
      g.add(pauldronL, pauldronR);
    } else if (type === "crystal") {
      // Glowing cyan-white Crystal Body
      const crysMat = this._mat(0xdceff5, { roughness: 0.25, metalness: 0.45, emissive: 0x22aacc, emissiveIntensity: 0.28 });
      const trimMat = this._mat(0x44e0ff, { emissive: 0x00bbee, emissiveIntensity: 0.6, roughness: 0.2 });
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.76, 0.38), crysMat);
      chest.position.set(0, 1.35, 0);
      g.add(chest);
      const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
      crest.position.set(0, 1.48, 0.22);
      g.add(crest);
      for (const sx of [-0.46, 0.46]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.32), crysMat);
        sh.position.set(sx, 1.62, 0.02);
        g.add(sh);
      }
    } else if (type === "ancestral") {
      // Deep indigo & gold Ancestral Robe Top
      const robeMat = this._mat(0x28345e, { roughness: 0.75, metalness: 0.12 });
      const goldMat = this._mat(0xe6b43c, { roughness: 0.35, metalness: 0.7 });
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.40), robeMat);
      chest.position.set(0, 1.34, 0);
      g.add(chest);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.78, 0.42), goldMat);
      trim.position.set(0, 1.34, 0);
      g.add(trim);
    } else {
      // Classic default OSRS adventurer green tunic
      const tunicMat = this._mat(0x396b34, { roughness: 0.85, metalness: 0.05 });
      const beltMat = this._mat(0x47301a, { roughness: 0.8 });
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.74, 0.36), tunicMat);
      chest.position.set(0, 1.35, 0);
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.39), beltMat);
      belt.position.set(0, 1.04, 0);
      g.add(chest, belt);
    }
    this.equipGroup.add(g);
  }

  _renderLegs(type) {
    const g = new THREE.Group();
    const legColor =
      type === "bandos" ? 0x625a50 :
      type === "crystal" ? 0xd4eaf2 :
      type === "ancestral" ? 0x242e54 : 0x5c4632;
    const mat = this._mat(legColor, {
      roughness: type === "crystal" ? 0.3 : 0.72,
      metalness: type === "bandos" ? 0.4 : 0.15,
      emissive: type === "crystal" ? 0x1b88aa : 0x000000,
      emissiveIntensity: type === "crystal" ? 0.22 : 0
    });

    if (type === "bandos") {
      // Bandos Tassets skirt + legs
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.44, 6), mat);
      skirt.position.set(0, 0.80, 0);
      g.add(skirt);
    }
    for (const sx of [-0.18, 0.18]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.76, 0.26), mat);
      leg.position.set(sx, 0.56, 0);
      g.add(leg);
    }
    this.equipGroup.add(g);
  }

  _renderBoots(type) {
    const g = new THREE.Group();
    const isDragon = type === "dboots" || type === "primordial";
    const col = type === "primordial" ? 0xc81818 : isDragon ? 0x8e1818 : 0x45311e;
    const mat = this._mat(col, {
      roughness: isDragon ? 0.35 : 0.85,
      metalness: isDragon ? 0.55 : 0.05,
      emissive: type === "primordial" ? 0xaa1100 : 0x000000,
      emissiveIntensity: type === "primordial" ? 0.35 : 0
    });
    for (const sx of [-0.18, 0.18]) {
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.22, 0.36), mat);
      boot.position.set(sx, 0.17, 0.05);
      g.add(boot);
    }
    this.equipGroup.add(g);
  }

  _renderHead(type) {
    const g = new THREE.Group();
    if (type === "neitiznot") {
      const helmMat = this._mat(0xc8c3b8, { roughness: 0.4, metalness: 0.55 });
      const goldMat = this._mat(0xe0ad35, { roughness: 0.3, metalness: 0.7 });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.30, 0.48), helmMat);
      dome.position.set(0, 2.16, 0);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), goldMat);
      guard.position.set(0, 2.02, 0.24);
      g.add(dome, guard);
      // Iconic white side wings
      for (const sx of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.08), this._mat(0xf5f2ea, { roughness: 0.5 }));
        wing.position.set(sx * 0.31, 2.26, -0.02);
        wing.rotation.z = sx * -0.35;
        g.add(wing);
      }
    } else if (type === "slayhelm") {
      // Dark iron Slayer Helmet (i) with glowing red visor tint + spikes
      const darkMat = this._mat(0x282628, { roughness: 0.4, metalness: 0.65 });
      const redMat = this._mat(0xd92626, { emissive: 0x991111, emissiveIntensity: 0.45, roughness: 0.3 });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.48, 0.50), darkMat);
      dome.position.set(0, 2.06, 0);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.10, 0.06), redMat);
      visor.position.set(0, 2.04, 0.25);
      const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 5), darkMat);
      hornL.position.set(-0.24, 2.34, 0);
      hornL.rotation.z = 0.45;
      const hornR = hornL.clone();
      hornR.position.x = 0.24;
      hornR.rotation.z = -0.45;
      g.add(dome, visor, hornL, hornR);
    } else if (type === "crystal") {
      const crysMat = this._mat(0xdceff5, { roughness: 0.25, metalness: 0.45, emissive: 0x22aacc, emissiveIntensity: 0.3 });
      const dome = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.48), crysMat);
      dome.position.set(0, 2.06, 0);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 4), this._mat(0x44e0ff, { emissive: 0x00c8ff, emissiveIntensity: 0.65 }));
      crest.position.set(0, 2.38, 0);
      g.add(dome, crest);
    } else {
      // Classic OSRS adventurer hair
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.18, 0.46), this._mat(0x3a2614, { roughness: 0.88 }));
      hair.position.set(0, 2.22, -0.02);
      g.add(hair);
    }
    this.equipGroup.add(g);
  }

  _renderCape(type) {
    const g = new THREE.Group();
    if (type === "firecape" || type === "inferno") {
      const isInf = type === "inferno";
      const tex = makeLavaTexture(isInf);
      this.animatedTextures.push({ tex, speed: isInf ? 0.18 : 0.26 });
      const capeMat = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(isInf ? 0xff4510 : 0xff7718),
        emissiveIntensity: isInf ? 1.15 : 0.85,
        roughness: 0.45,
        side: THREE.DoubleSide
      });
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.24, 0.06), capeMat);
      cape.position.set(0, 1.15, -0.26);
      cape.rotation.x = 0.12;
      g.add(cape);

      // Shoulder lava mantle
      const mantle = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.20, 0.22), capeMat);
      mantle.position.set(0, 1.72, -0.18);
      g.add(mantle);
    } else if (type === "assembler") {
      // Ava's Assembler backpack (Vorkath blue-teal undead dragon device)
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.22), this._mat(0x285a68, { roughness: 0.55, metalness: 0.35 }));
      pack.position.set(0, 1.38, -0.28);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.08), this._mat(0x3c8c9c, { roughness: 0.5 }));
      wingL.position.set(-0.36, 1.52, -0.32);
      wingL.rotation.z = 0.35;
      const wingR = wingL.clone();
      wingR.position.x = 0.36;
      wingR.rotation.z = -0.35;
      g.add(pack, wingL, wingR);
    } else {
      // Classic OSRS red cape
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.12, 0.05), this._mat(0x8f1a18, { roughness: 0.82 }));
      cape.position.set(0, 1.18, -0.25);
      cape.rotation.x = 0.1;
      g.add(cape);
    }
    this.equipGroup.add(g);
  }

  _renderWeapon(type) {
    const g = new THREE.Group();
    // Held in right hand (+X side from viewer's left -> character's right hand is at x = -0.46, let's place main weapon at x = -0.50)
    g.position.set(-0.50, 1.02, 0.20);
    g.rotation.x = 0.35;

    if (type === "tbow") {
      // Massive Twisted Bow (dark emerald-teal curved recurve bow + glowing bowstring)
      const bowMat = this._mat(0x2a5a48, { roughness: 0.35, metalness: 0.5, emissive: 0x0f3326, emissiveIntensity: 0.3 });
      const goldMat = this._mat(0xd8b454, { roughness: 0.3, metalness: 0.7 });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.06, 6, 12, Math.PI * 1.08), bowMat);
      arc.rotation.z = -Math.PI * 0.54;
      arc.rotation.y = Math.PI / 2;
      arc.position.set(0, 0.24, 0.18);
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.48, 4), this._mat(0xeef7f2, { emissive: 0x77ffcc, emissiveIntensity: 0.5 }));
      string.position.set(0, 0.24, -0.05);
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 6), goldMat);
      grip.position.set(0, 0.24, 0.52);
      g.add(arc, string, grip);
    } else if (type === "bowfa") {
      // Glowing Cyan Crystal Bow of Faerdhinen
      const bowMat = this._mat(0x66e6ff, { roughness: 0.2, metalness: 0.4, emissive: 0x00bbee, emissiveIntensity: 0.7 });
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.05, 6, 12, Math.PI * 1.04), bowMat);
      arc.rotation.z = -Math.PI * 0.52;
      arc.rotation.y = Math.PI / 2;
      arc.position.set(0, 0.22, 0.15);
      const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.32, 4), this._mat(0xffffff, { emissive: 0x66ffff, emissiveIntensity: 0.9 }));
      string.position.set(0, 0.22, -0.04);
      g.add(arc, string);
    } else if (type === "shadow") {
      // Tumeken's Shadow: tall golden Egyptian staff with glowing cyan-gold sun orb
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 2.05, 6), this._mat(0xe6b43c, { roughness: 0.28, metalness: 0.8 }));
      shaft.position.set(0, 0.45, 0.12);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 10), this._mat(0xffd054, { metalness: 0.85, roughness: 0.25 }));
      ring.position.set(0, 1.56, 0.12);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), this._mat(0x44f0ff, { emissive: 0x00d4ff, emissiveIntensity: 1.1, roughness: 0.1 }));
      orb.position.set(0, 1.56, 0.12);
      g.add(shaft, ring, orb);
    } else if (type === "fang") {
      // Osmumten's Fang: golden hilt + sleek dark obsidian-gold blade
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.28, 6), this._mat(0xd8a632, { metalness: 0.8, roughness: 0.3 }));
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.09), this._mat(0xe6b43c, { metalness: 0.85, roughness: 0.25 }));
      guard.position.set(0, 0.16, 0);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.06, 0.035), this._mat(0x3a3542, { metalness: 0.85, roughness: 0.22, emissive: 0x3b2454, emissiveIntensity: 0.35 }));
      blade.position.set(0, 0.72, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 4), this._mat(0xe6b43c, { metalness: 0.8, roughness: 0.25 }));
      tip.position.set(0, 1.36, 0);
      g.add(hilt, guard, blade, tip);
    } else if (type === "whip") {
      // Abyssal Whip: segmented crimson spine curving forward
      const whipMat = this._mat(0xa8161a, { roughness: 0.4, metalness: 0.4, emissive: 0x450505, emissiveIntensity: 0.35 });
      for (let i = 0; i < 9; i++) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.06), whipMat);
        seg.position.set(0, i * 0.11, Math.sin(i * 0.48) * 0.14);
        seg.rotation.x = i * 0.14;
        g.add(seg);
      }
    } else if (type === "blowpipe") {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 1.15, 6), this._mat(0x288c58, { roughness: 0.4, metalness: 0.3, emissive: 0x0b3a22, emissiveIntensity: 0.3 }));
      pipe.rotation.x = Math.PI / 2.6;
      pipe.position.set(0, 0.22, 0.45);
      g.add(pipe);
    } else {
      // Classic Dragon Scimitar (curved crimson blade)
      const scimMat = this._mat(0xb21a1a, { roughness: 0.3, metalness: 0.65 });
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 6), this._mat(0x3a2a1c));
      const blade1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.04), scimMat);
      blade1.position.set(0, 0.40, 0.04);
      const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.46, 0.04), scimMat);
      blade2.position.set(0, 0.84, 0.14);
      blade2.rotation.x = 0.34;
      g.add(hilt, blade1, blade2);
    }
    this.equipGroup.add(g);
  }

  _renderOffhand(type, weapon) {
    // 2H weapons hide offhand
    if (["tbow", "bowfa", "shadow", "blowpipe"].includes(weapon) || type === "none") return;
    const g = new THREE.Group();
    g.position.set(0.50, 1.06, 0.24);
    if (type === "ddef") {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.52, 4), this._mat(0xa8161a, { roughness: 0.3, metalness: 0.65 }));
      blade.rotation.x = Math.PI / 2.2;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.06), this._mat(0x2a2420, { metalness: 0.7 }));
      g.add(blade, guard);
    }
    this.equipGroup.add(g);
  }

  setCameraPreset(preset) {
    if (preset === "front") { this.rotY = 0.18; this.rotX = 0.12; this.autoRotate = false; }
    if (preset === "cape") { this.rotY = Math.PI + 0.25; this.rotX = 0.14; this.autoRotate = false; }
    if (preset === "hero") { this.rotY = 0.52; this.rotX = 0.16; this.autoRotate = true; }
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  _bindControls() {
    const el = this.canvas;
    el.style.cursor = "grab";

    const start = (x, y) => {
      this.isDragging = true;
      this.lastX = x;
      this.lastY = y;
      this.autoRotate = false;
      el.style.cursor = "grabbing";
    };
    const move = (x, y) => {
      if (!this.isDragging) return;
      const dx = x - this.lastX;
      const dy = y - this.lastY;
      this.rotY += dx * 0.012;
      this.rotX = Math.max(-0.25, Math.min(0.65, this.rotX + dy * 0.008));
      this.lastX = x;
      this.lastY = y;
    };
    const end = () => {
      this.isDragging = false;
      el.style.cursor = "grab";
    };

    el.addEventListener("pointerdown", (e) => {
      el.setPointerCapture(e.pointerId);
      start(e.clientX, e.clientY);
    });
    el.addEventListener("pointermove", (e) => move(e.clientX, e.clientY));
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    el.addEventListener("wheel", (e) => {
      e.preventDefault();
      this.camDist = Math.max(3.0, Math.min(6.4, this.camDist + e.deltaY * 0.003));
    }, { passive: false });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const t = performance.now() * 0.001;

    if (this.autoRotate && !this.isDragging) {
      this.rotY += 0.007;
    }

    // Gentle idle breathing + flickering torchlight
    this.charGroup.position.y = Math.sin(t * 2.1) * 0.022;
    this.root.rotation.y = this.rotY;
    this.camera.position.set(0, 1.55 + Math.sin(this.rotX) * 1.4, Math.cos(this.rotX) * this.camDist);
    this.camera.lookAt(0, 1.28, 0);

    this.torchL.intensity = 2.6 + Math.sin(t * 7.3) * 0.25;
    this.torchR.intensity = 2.1 + Math.cos(t * 6.1) * 0.22;

    for (const item of this.animatedTextures) {
      item.tex.offset.y -= item.speed * 0.016;
      item.tex.offset.x += item.speed * 0.004;
    }

    this.renderer.render(this.scene, this.camera);
  }
}
