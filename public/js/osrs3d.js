// Authentic 3D Old School RuneScape RuneLite Model Viewer (.PLY / .OBJ / .GLTF)
// Renders ONLY real RuneLite character models on an OSRS stone pedestal + attaches live upgrade previews directly onto the character's anatomical slot.
import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { PLYLoader } from "three/addons/loaders/PLYLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const WIKI_IMG_BASE = "https://oldschool.runescape.wiki/images/";

// Exact anatomical anchor positions on a normalized 2.25-unit tall OSRS character (feet at y=0.08, head at y=2.33)
const SLOT_ANCHORS = {
  head:    { pos: [0.0,  2.18,  0.14], scale: 0.56 },
  neck:    { pos: [0.0,  1.66,  0.30], scale: 0.44 },
  body:    { pos: [0.0,  1.38,  0.32], scale: 0.62 },
  cape:    { pos: [0.0,  1.42, -0.34], scale: 0.72 },
  weapon:  { pos: [-0.52, 1.32, 0.34], scale: 0.74 },
  offhand: { pos: [0.52,  1.22, 0.30], scale: 0.56 },
  hands:   { pos: [0.46,  1.02, 0.26], scale: 0.44 },
  boots:   { pos: [0.0,   0.30, 0.30], scale: 0.50 },
  ring:    { pos: [-0.46, 1.00, 0.28], scale: 0.38 },
  prayer:  { pos: [0.0,   2.62, 0.0],  scale: 0.54 }, // Classic OSRS overhead prayer position!
  utility: { pos: [0.0,   2.62, 0.0],  scale: 0.54 }
};

export class OSRSCharacterViewer {
  constructor(canvas) {
    this.canvas = canvas;
    this.autoRotate = true;
    this.rotY = 0.35;
    this.rotX = 0.12;
    this.camDist = 4.45;
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.hasCustomModel = false;
    this.texLoader = new THREE.TextureLoader();
    this.texLoader.setCrossOrigin("anonymous");

    this._initScene();
    this._buildPedestal();
    this._bindControls();
    this._animate();
  }

  _initScene() {
    const w = this.canvas.clientWidth || 340;
    const h = this.canvas.clientHeight || 320;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x181410, 0.08);

    this.camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 40);
    this.camera.position.set(0, 1.65, this.camDist);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    // Balanced OSRS lighting: preserves dark Obsidian armor while cape/trim colors pop
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    this.scene.add(new THREE.HemisphereLight(0xfff0d8, 0x2b241c, 0.62));

    const key = new THREE.DirectionalLight(0xfff4e0, 0.92);
    key.position.set(1.8, 3.8, 4.2);
    this.scene.add(key);

    this.torchL = new THREE.PointLight(0xff9838, 1.1, 12);
    this.torchL.position.set(-2.5, 2.8, 2.4);
    this.scene.add(this.torchL);

    this.torchR = new THREE.PointLight(0xff7b28, 0.85, 12);
    this.torchR.position.set(2.6, 2.3, 1.8);
    this.scene.add(this.torchR);

    const rim = new THREE.DirectionalLight(0x8bb8ff, 0.55);
    rim.position.set(0, 3.2, -3.5);
    this.scene.add(rim);

    this.root = new THREE.Group();
    this.scene.add(this.root);

    this.customModelGroup = new THREE.Group();
    this.root.add(this.customModelGroup);

    this.previewAttachGroup = new THREE.Group();
    this.root.add(this.previewAttachGroup);

    window.addEventListener("resize", () => this._resize());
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
      metalness: opts.metalness ?? 0.15,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0
    });
  }

  _buildPedestal() {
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

    this.runeRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.03, 0.022, 6, 8),
      this._mat(0xff981f, { emissive: 0xff6a00, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.3 })
    );
    this.runeRing.rotation.x = Math.PI / 2;
    this.runeRing.position.y = 0.065;
    this.root.add(this.runeRing);
  }

  // Attach a crisp live 3D upgrade preview directly onto the real RuneLite character's anatomical slot!
  setUpgradePreview(upgrade) {
    while (this.previewAttachGroup.children.length > 0) {
      this.previewAttachGroup.remove(this.previewAttachGroup.children[0]);
    }
    if (!upgrade) return;

    const anchor = SLOT_ANCHORS[upgrade.slot] || SLOT_ANCHORS.utility;
    const [ax, ay, az] = anchor.pos;

    // Subtle glowing OSRS slot ring around the attachment point
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(anchor.scale * 0.52, 0.016, 6, 16),
      this._mat(0x00e676, { emissive: 0x00e676, emissiveIntensity: 0.95, roughness: 0.2 })
    );
    halo.position.set(ax, ay, az);
    this.previewAttachGroup.add(halo);

    // If it's a necklace (Occult / Anguish), also wrap a subtle 3D collar chain around the neck!
    if (upgrade.slot === "neck") {
      const chain = new THREE.Mesh(
        new THREE.TorusGeometry(0.19, 0.018, 6, 14),
        this._mat(upgrade.id === "occult" ? 0x3b353c : 0xe0ad35, { metalness: 0.75, roughness: 0.25 })
      );
      chain.position.set(0, 1.72, 0.02);
      chain.rotation.x = Math.PI / 2.15;
      this.previewAttachGroup.add(chain);
    }

    // Crisp OSRS Wiki sprite attached cleanly right at the slot in 3D space
    if (upgrade.icon) {
      const url = WIKI_IMG_BASE + encodeURIComponent(upgrade.icon);
      this.texLoader.load(url, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.magFilter = THREE.NearestFilter;
        const smat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(smat);
        sprite.position.set(ax, ay, az + 0.06);
        sprite.scale.set(anchor.scale, anchor.scale, 1);
        sprite.renderOrder = 10;
        this.previewAttachGroup.add(sprite);
      });
    }

    // Rotate smoothly to show the previewed slot (front for neck/body/weapon, back for cape)
    if (upgrade.slot === "cape") {
      this.rotY = Math.PI + 0.2;
    } else {
      this.rotY = 0.25;
    }
    this.autoRotate = false;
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
      throw new Error("Unsupported format. Drop .ply, .obj, .gltf or .glb from RuneLite Model Exporter.");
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
        for (let i = 0; i < nVerts; i++) {
          const off = i * 9;
          const x = dv.getInt16(off, true);
          const y = dv.getInt16(off + 2, true);
          const z = dv.getInt16(off + 4, true);
          const r = dv.getUint8(off + 6);
          const g = dv.getUint8(off + 7);
          const b = dv.getUint8(off + 8);
          positions[i * 3] = x;
          positions[i * 3 + 1] = z;
          positions[i * 3 + 2] = -y;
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
    this.hasCustomModel = true;
    this.autoRotate = true;
  }

  clearCustomModel() {
    while (this.customModelGroup.children.length > 0) {
      this.customModelGroup.remove(this.customModelGroup.children[0]);
    }
    this.hasCustomModel = false;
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
      this.camDist = Math.max(2.8, Math.min(6.4, this.camDist + e.deltaY * 0.003));
    }, { passive: false });
  }

  _animate() {
    requestAnimationFrame(() => this._animate());
    const t = performance.now() * 0.001;

    if (this.autoRotate && !this.isDragging) {
      this.rotY += 0.007;
    }

    this.root.rotation.y = this.rotY;
    this.previewAttachGroup.position.y = Math.sin(t * 3.2) * 0.025;
    this.camera.position.set(0, 1.55 + Math.sin(this.rotX) * 1.4, Math.cos(this.rotX) * this.camDist);
    this.camera.lookAt(0, 1.28, 0);

    this.torchL.intensity = 1.1 + Math.sin(t * 6.5) * 0.12;
    this.torchR.intensity = 0.85 + Math.cos(t * 5.4) * 0.10;

    this.renderer.render(this.scene, this.camera);
  }
}
