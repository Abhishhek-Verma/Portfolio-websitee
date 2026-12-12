import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

let cachedPromise: Promise<GLTF> | null = null;
const progressListeners = new Set<(pct: number) => void>();
let lastProgress = 0;

export function subscribeTrishulProgress(cb: (pct: number) => void) {
  progressListeners.add(cb);
  cb(lastProgress);
  return () => {
    progressListeners.delete(cb);
  };
}

export function preloadTrishulModel(): Promise<GLTF> {
  if (cachedPromise) return cachedPromise;

  const loader = new GLTFLoader();
  cachedPromise = new Promise<GLTF>((resolve, reject) => {
    loader.load(
      "/models/trishul.glb",
      (gltf) => {
        lastProgress = 100;
        progressListeners.forEach((cb) => cb(100));
        resolve(gltf);
      },
      (xhr) => {
        if (xhr.total > 0) {
          const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          lastProgress = pct;
          progressListeners.forEach((cb) => cb(pct));
        }
      },
      (err) => {
        reject(err);
      },
    );
  });

  return cachedPromise;
}

/**
 * Enhances PBR reflections and blade specular highlights on trishul.glb
 * so the forged steel prongs, rosewood shaft, and Damaru look crisp against the light Washi stage.
 */
export function enhanceTrishulMaterials(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh)) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];

    const upgraded = mats.map((mat) => {
      if (!(mat instanceof THREE.MeshStandardMaterial)) return mat;
      const cloned = mat.clone();
      const c = cloned.color;
      const lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b;

      // Lift flat-black forged steel prongs into brushed gunmetal-titanium so 3D bevels gleam
      if (lum < 0.14) {
        cloned.color.setRGB(0.24, 0.26, 0.31);
        cloned.metalness = 0.88;
        cloned.roughness = 0.22;
        cloned.envMapIntensity = 2.25;
      } else {
        cloned.envMapIntensity = 1.75;
        if (cloned.metalness > 0.35) {
          cloned.roughness = Math.min(cloned.roughness, 0.26);
        } else {
          cloned.roughness = Math.min(cloned.roughness, 0.42);
        }
      }

      cloned.needsUpdate = true;
      return cloned;
    });

    obj.material = Array.isArray(obj.material) ? upgraded : upgraded[0];
  });
}
