<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from "vue";

const containerEl = ref<HTMLElement | null>(null);
const loading = ref(false);
const loaded = ref(false);
const error = ref(false);
let started = false;
let destroyed = false;
let cleanup: (() => void) | null = null;

async function explore() {
  if (started) return;
  started = true;
  loading.value = true;
  error.value = false;

  try {
    // Pas de Three.js ni de GLB téléchargés avant le clic.
    const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"),
    ]);
    if (destroyed) return;

    const gltf = await new GLTFLoader().loadAsync("/3d/chaussure-web.glb");
    if (destroyed) return;

    await nextTick();
    const container = containerEl.value;
    if (!container || destroyed) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const model = gltf.scene;
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    // Centre le scan sans changer son orientation ni ses proportions.
    model.position.sub(center);
    scene.add(model);

    const radius = Math.max(size.length() / 2, 0.01);
    const distance =
      (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov) / 2)) * 1.3;
    camera.near = Math.max(radius / 100, 0.001);
    camera.far = Math.max(distance + radius * 10, 100);
    camera.position.set(distance * 0.55, distance * 0.28, distance);
    camera.updateProjectionMatrix();

    scene.add(new THREE.HemisphereLight(0xffffff, 0xb9a99a, 2.5));
    const light = new THREE.DirectionalLight(0xffffff, 2.3);
    light.position.set(3, 5, 6);
    scene.add(light);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = false;
    controls.minPolarAngle = 0.01;
    controls.maxPolarAngle = Math.PI - 0.01;
    controls.minDistance = radius * 1.2;
    controls.maxDistance = distance * 3;
    controls.target.set(0, 0, 0);

    const render = () => renderer.render(scene, camera);
    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
      render();
    };
    controls.addEventListener("change", render);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    controls.update();
    resize();

    cleanup = () => {
      resizeObserver.disconnect();
      controls.removeEventListener("change", render);
      controls.dispose();
      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        object.geometry?.dispose();
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) => {
          if (!material) return;
          for (const value of Object.values(material)) {
            if (value instanceof THREE.Texture) value.dispose();
          }
          material.dispose();
        });
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
    loaded.value = true;
  } catch (reason) {
    console.error("Impossible de charger la chaussure 3D :", reason);
    error.value = true;
    started = false;
  } finally {
    if (!destroyed) loading.value = false;
  }
}

onBeforeUnmount(() => {
  destroyed = true;
  cleanup?.();
});
</script>

<template>
  <figure class="offer-detail__shoe-figure">
    <div class="offer-detail__shoe-viewer">
      <div ref="containerEl" class="offer-detail__shoe-canvas" />

      <button
        v-if="!loaded"
        type="button"
        class="offer-detail__shoe-launch"
        :disabled="loading"
        :aria-busy="loading"
        @click="explore"
      >
        {{
          loading
            ? "Chargement de la chaussure…"
            : "Explorer la chaussure en 3D ↗"
        }}
      </button>
      <p v-if="error" class="offer-detail__shoe-error" role="alert">
        Le modèle n'a pas pu être chargé. Vérifie le fichier
        /3d/chaussure-web.glb.
      </p>
      <p v-if="loaded" class="offer-detail__shoe-instructions">
        Glisse pour tourner · Pince ou utilise la molette pour zoomer
      </p>
    </div>
    <figcaption class="offer-detail__service-caption">
      Chaussure numérisée en photogrammétrie — modèle interactif manipulable à
      360°.
    </figcaption>
  </figure>
</template>
