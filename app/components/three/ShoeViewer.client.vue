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
    // Three.js et le GLB restent chargés uniquement au clic.
    const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
      import("three"),
      import("three/addons/loaders/GLTFLoader.js"),
      import("three/addons/controls/OrbitControls.js"),
    ]);
    if (destroyed) return;

    const gltf = await new GLTFLoader().loadAsync(
      "/3d/chaussure-web-lissage.glb",
    );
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
    model.position.sub(center);

    const shoePivot = new THREE.Group();
    shoePivot.add(model);
    // Présentation de profil
    // shoePivot.rotation.y = Math.PI / 2;  // On voit la semelle
    // shoePivot.rotation.y = -Math.PI / 2; // On voit le dessus

    // Redressement de la chaussure
    // shoePivot.rotation.x = 0;
    // shoePivot.rotation.z = 0;

    // Ancien angle testé :
    // shoePivot.rotation.z = THREE.MathUtils.degToRad(-120);
    shoePivot.rotation.y = -Math.PI;
    shoePivot.rotation.x = THREE.MathUtils.degToRad(22);
    shoePivot.rotation.z = THREE.MathUtils.degToRad(-120);

    const presentationPivot = new THREE.Group();
    presentationPivot.add(shoePivot);
    scene.add(presentationPivot);

    const radius = Math.max(size.length() / 2, 0.01);
    const distance =
      (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov) / 2)) * 0.7;
    camera.near = Math.max(radius / 100, 0.001);
    camera.far = Math.max(distance + radius * 10, 100);
    camera.position.set(distance * 0.9, distance * 0.18, distance);
    // Distance initiale, avant agrandissement : multiplicateur 1.3
    // Plus le multiplicateur diminue, plus la chaussure apparaît grande.
    // Anciennes valeurs testées : 1.3, 0.9, 0.8
    // Réglage agrandi retenu : 0.7

    // Ancienne position de caméra :
    // camera.position.set(distance * 0.55, distance * 0.28, distance);
    const viewAxis = camera.position.clone().normalize();
    presentationPivot.quaternion.setFromAxisAngle(
      viewAxis,
      THREE.MathUtils.degToRad(180),
    );
    camera.updateProjectionMatrix();
    // Éclairage de départ :
    // HemisphereLight(0xffffff, 0xcac1b8, 2.0)
    // DirectionalLight principale : 1.8
    // DirectionalLight opposée : 1.5

    // Valeurs testées :
    // HemisphereLight : 2.0 et 2.5
    // KeyLight : 1.8 et 1.2
    // FillLight : 1.5, 2.5 et 1.2

    // Exposition préférée : 1.2
    scene.add(new THREE.HemisphereLight(0xffffff, 0xcac1b8, 2.5));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xffffff, 1.2);
    fillLight.position.set(-4, 3, -5);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = false;
    controls.enableDamping = false;
    controls.minPolarAngle = 0.01;
    controls.maxPolarAngle = Math.PI - 0.01;
    // Contrôle du zoom maximum :
    // radius * 1.2 : zoom très rapproché
    // radius * 1.5 : zoom rapproché
    // radius * 1.8 : zoom modéré
    // radius * 2.0 : limite retenue, moins de gros plans
    controls.minDistance = radius * 2;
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
      <!-- Aperçu léger, visible avant le clic puis retiré après chargement. -->
      <img
        v-if="!loaded"
        class="offer-detail__shoe-preview"
        src="/3d/chaussure-apercu2.png"
        alt="Chaussure bordeaux numérisée en photogrammétrie, vue de trois quarts"
        width="641"
        height="385"
        loading="lazy"
        decoding="async"
      />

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
        Le modèle n'a pas pu être chargé.
      </p>
      <p v-if="loaded" class="offer-detail__shoe-instructions">
        Glisse pour tourner · Pince ou utilise la molette pour zoomer
      </p>
    </div>
    <figcaption class="offer-detail__service-caption">
      De la capture photogrammétrique au web : explorez un objet réel à 360°.
    </figcaption>
  </figure>
</template>
