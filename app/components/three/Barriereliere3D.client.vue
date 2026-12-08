<template>
  <section ref="sectionEl" class="barriere-3d">
    <div class="barriere-3d__sticky">
      <div ref="canvasEl" class="barriere-3d__canvas" />

      <p v-if="loading" class="barriere-3d__status">
        Chargement de la barrière 3D…
      </p>

      <p v-if="error" class="barriere-3d__status">
        Impossible de charger grilles-web.glb.
      </p>

      <p class="barriere-3d__caption">
        Une matière réelle, un monde numérique.
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

const sectionEl = ref<HTMLElement | null>(null);
const canvasEl = ref<HTMLElement | null>(null);

const loading = ref(true);
const error = ref(false);

let destroy = () => {};

onMounted(() => {
  const section = sectionEl.value;
  const container = canvasEl.value;
  if (!section || !container) return;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Éclairage du modèle photogrammétrique.
  scene.add(new THREE.AmbientLight(0xffffff, 2));

  const sunlight = new THREE.DirectionalLight(0xffffff, 2);
  sunlight.position.set(3, 5, 5);
  scene.add(sunlight);

  // Groupe partagé par le modèle et les particules.
  const sceneGroup = new THREE.Group();
  scene.add(sceneGroup);

  let model: THREE.Group | null = null;
  let points: THREE.Points | null = null;

  let initialPositions: Float32Array | null = null;
  let directions: Float32Array | null = null;

  const modelMaterials: THREE.Material[] = [];
  const originalGeometries = new Set<THREE.BufferGeometry>();
  const originalMaterials = new Set<THREE.Material>();

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let disposed = false;
  let animationId = 0;

  const clamp = (value: number) => Math.min(1, Math.max(0, value));

  function getScrollProgress() {
    if (reducedMotion) return 0;

    const rect = section.getBoundingClientRect();
    const distance = Math.max(section.offsetHeight - window.innerHeight, 1);

    return clamp(-rect.top / distance);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // Cadrage adapté aux différents écrans.
    const verticalFov = THREE.MathUtils.degToRad(camera.fov);
    const horizontalFov =
      2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);

    const distanceForWidth = 3.3 / (2 * Math.tan(horizontalFov / 2));
    const distanceForHeight = 2.5 / (2 * Math.tan(verticalFov / 2));

    camera.position.set(
      0,
      0.15,
      Math.max(distanceForWidth, distanceForHeight) * 1.4,
    );
    camera.lookAt(0, 0, 0);

    renderer.setSize(width, height);
  }

  const loader = new GLTFLoader();

  loader.load(
    "/3d/grilles-web.glb",

    (gltf) => {
      if (disposed) return;

      model = gltf.scene;
      sceneGroup.add(model);

      // Centrer le modèle et normaliser sa taille.
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const largest = Math.max(size.x, size.y, size.z);

      model.position.sub(center);

      if (largest > 0) {
        sceneGroup.scale.setScalar(3 / largest);
      }

      sceneGroup.updateMatrixWorld(true);

      // Collecter les maillages et leurs matériaux.
      const meshes: THREE.Mesh[] = [];

      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;

        if (!object.geometry.attributes.position) return;

        meshes.push(object);
        originalGeometries.add(object.geometry);

        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];

        const copies = materials.map((material) => {
          originalMaterials.add(material);

          const copy = material.clone();
          copy.transparent = true;
          copy.depthWrite = false;
          modelMaterials.push(copy);

          return copy;
        });

        object.material = Array.isArray(object.material) ? copies : copies[0];
      });

      // Créer des particules sur les vraies surfaces.
      const particleCount = 5000;
      const initial = new Float32Array(particleCount * 3);
      const positions = new Float32Array(particleCount * 3);
      const motion = new Float32Array(particleCount * 3);

      const samplers = meshes.map((mesh) =>
        new MeshSurfaceSampler(mesh).build(),
      );

      const weights = meshes.map((mesh) => {
        const geometry = mesh.geometry;
        const index = geometry.getIndex();

        return index ? index.count / 3 : geometry.attributes.position.count / 3;
      });

      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);

      const point = new THREE.Vector3();

      if (samplers.length && totalWeight > 0) {
        for (let i = 0; i < particleCount; i++) {
          // Répartir les points sur les différents maillages.
          let selection = Math.random() * totalWeight;
          let meshIndex = weights.length - 1;

          for (let j = 0; j < weights.length; j++) {
            selection -= weights[j];

            if (selection <= 0) {
              meshIndex = j;
              break;
            }
          }

          samplers[meshIndex].sample(point);

          // Coordonnées locales vers le groupe principal.
          meshes[meshIndex].localToWorld(point);
          sceneGroup.worldToLocal(point);

          const offset = i * 3;

          initial[offset] = positions[offset] = point.x;
          initial[offset + 1] = positions[offset + 1] = point.y;
          initial[offset + 2] = positions[offset + 2] = point.z;

          motion[offset] = (Math.random() - 0.5) * 2;
          motion[offset + 1] = 0.4 + Math.random() * 1.8;
          motion[offset + 2] = (Math.random() - 0.5) * 2;
        }
      }

      initialPositions = initial;
      directions = motion;

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );

      const material = new THREE.PointsMaterial({
        color: 0xff6857,
        size: 0.012,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        sizeAttenuation: true,
      });

      points = new THREE.Points(geometry, material);
      points.visible = false;
      points.frustumCulled = false;

      sceneGroup.add(points);

      loading.value = false;
    },

    undefined,

    (reason) => {
      if (disposed) return;

      console.error("Erreur du modèle 3D :", reason);
      loading.value = false;
      error.value = true;
    },
  );

  function animate() {
    if (disposed) return;

    animationId = window.requestAnimationFrame(animate);

    const progress = getScrollProgress();

    // Rotation limitée à environ 20 degrés.
    sceneGroup.rotation.y = -0.17 + progress * 0.35;

    // Apparition des particules à partir de 45 %.
    const dissolution = clamp((progress - 0.45) / 0.55);

    for (const material of modelMaterials) {
      material.opacity = 1 - dissolution;
    }

    if (points && initialPositions && directions) {
      const attribute = points.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;

      const values = attribute.array as Float32Array;

      for (let i = 0; i < values.length; i++) {
        values[i] = initialPositions[i] + directions[i] * dissolution * 0.9;
      }

      attribute.needsUpdate = true;

      const material = points.material as THREE.PointsMaterial;
      material.opacity = dissolution * (1 - dissolution * 0.7);
      points.visible = dissolution > 0;
    }

    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(container);

  resize();
  animate();

  destroy = () => {
    disposed = true;

    window.cancelAnimationFrame(animationId);
    observer.disconnect();

    if (points) {
      points.geometry.dispose();
      (points.material as THREE.Material).dispose();
    }

    for (const geometry of originalGeometries) {
      geometry.dispose();
    }

    for (const material of [...originalMaterials, ...modelMaterials]) {
      material.dispose();
    }

    renderer.dispose();
    renderer.domElement.remove();
  };
});

onBeforeUnmount(() => {
  destroy();
});
</script>

<style scoped lang="scss">
.barriere-3d {
  position: relative;
  min-height: 220vh;
  background: #f7f3ec;

  &__sticky {
    position: sticky;
    top: 0;
    height: 100svh;
    overflow: hidden;
  }

  &__canvas {
    width: 100%;
    height: 100%;
  }

  &__status,
  &__caption {
    position: absolute;
    left: 24px;
    color: #111111;
    font-size: 0.9rem;
    pointer-events: none;
  }

  &__status {
    top: 24px;
  }

  &__caption {
    bottom: 32px;
  }
}
</style>
