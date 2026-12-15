<template>
  <!-- Le hero gère le loader et la sphère, ici uniquement la scène 3D. -->
  <div
    ref="sectionEl"
    class="barriere-3d"
    :class="{ 'barriere-3d--ready': ready }"
  >
    <div ref="canvasEl" class="barriere-3d__canvas" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from "vue";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

const sectionEl = ref<HTMLElement | null>(null);
const canvasEl = ref<HTMLElement | null>(null);
// Le composant parent (HomeHero) affiche le loader sur la sphère.
const ready = ref(false);
const emit = defineEmits<{ ready: []; error: [] }>();

// Réglages visuels à ajuster si nécessaire.
// Le scan semble exporté en Z-up : -90° autour de X le remet debout.
const MODEL_TILT_X = -Math.PI / 2;
const MODEL_YAW = 0; // Si on voit le dos, essayer Math.PI.
//const HOVER_RADIUS = 0.7;
const HOVER_RADIUS = 0.55;
const IS_MOBILE = window.matchMedia("(max-width: 767px)").matches;

const PARTICLE_COUNT = IS_MOBILE ? 16000 : 70000;
//10000?

// Hauteur adaptée à chaque écran
const CAMERA_HEIGHT = IS_MOBILE ? 3.5 : 2.5;

let destroy = () => {};

onMounted(() => {
  const section = sectionEl.value;
  const container = canvasEl.value;
  if (!section || !container) return;
  const hero = section.closest<HTMLElement>(".home-hero") ?? section;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });

  //renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setPixelRatio(IS_MOBILE ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 1.8));
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(3, 5, 6);
  scene.add(sun);

  // pivot : légère rotation au scroll
  // oriented : correction des axes du scan Metashape
  const pivot = new THREE.Group();
  const oriented = new THREE.Group();
  oriented.rotation.x = MODEL_TILT_X;
  oriented.rotation.y = MODEL_YAW;
  pivot.add(oriented);
  scene.add(pivot);

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  const hoverTarget = new THREE.Vector3();
  const hoverCurrent = new THREE.Vector3();
  const localHover = new THREE.Vector3();

  const hoverUniforms = {
    center: { value: hoverCurrent },
    radius: { value: HOVER_RADIUS },
    strength: { value: 0 },
  };

  let desiredHover = 0;
  let hoverStrength = 0;
  let loadedModel: THREE.Group | null = null;
  let particles: THREE.Points<
    THREE.BufferGeometry,
    THREE.PointsMaterial
  > | null = null;
  let samplePositions: Float32Array | null = null;
  let sampleDirections: Float32Array | null = null;
  let loadedMeshes: THREE.Mesh[] = [];
  let disposed = false;
  let rafId = 0;
  let scale = 1;

  const clonedMaterials = new Set<THREE.Material>();
  const sourceMaterials = new Set<THREE.Material>();
  const sourceGeometries = new Set<THREE.BufferGeometry>();
  const sourceTextures = new Set<THREE.Texture>();
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  const clamp = (v: number) => Math.max(0, Math.min(1, v));

  function scrollProgress() {
    // 0 au sommet du hero, 1 lorsqu'il a défilé d'une hauteur environ.
    const rect = hero.getBoundingClientRect();
    const distance = Math.max(hero.offsetHeight, window.innerHeight * 0.8);
    return clamp(-rect.top / distance);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    // La barrière mesure au plus 3 unités une fois normalisée.
    const fovY = THREE.MathUtils.degToRad(camera.fov);
    const fovX = 2 * Math.atan(Math.tan(fovY / 2) * camera.aspect);
    const forWidth = 3.6 / (2 * Math.tan(fovX / 2));
    const forHeight = 2.5 / (2 * Math.tan(fovY / 2));

    //camera.position.set(0, CAMERA_HEIGHT, Math.max(forWidth, forHeight) * 1.2); valeur de face
    const cameraDistance = IS_MOBILE ? 0.8 : 0.7;

    camera.position.set(
      0,
      CAMERA_HEIGHT,
      Math.max(forWidth, forHeight) * cameraDistance,
    );
    camera.lookAt(0, 0, 0);
    renderer.setSize(width, height);
  }

  // Modifie uniquement le rendu des pixels proches du curseur.
  // La texture et tout le reste du maillage sont conservés.
  function makeHoverMaterial(original: THREE.Material): THREE.Material {
    const material = original.clone(); //on rajoute un clone pour modifier lui et pas le gbl
    material.side = THREE.DoubleSide;
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uHoverCenter = hoverUniforms.center;
      shader.uniforms.uHoverRadius = hoverUniforms.radius;
      shader.uniforms.uHoverStrength = hoverUniforms.strength;

      shader.vertexShader = shader.vertexShader.replace(
        "#include <common>",
        `#include <common>
         varying vec3 vHoverWorldPosition;`,
      );
      shader.vertexShader = shader.vertexShader.replace(
        "#include <worldpos_vertex>",
        `#include <worldpos_vertex>
         vHoverWorldPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );
      //position 3D
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <common>",
        `#include <common>
         varying vec3 vHoverWorldPosition;
         uniform vec3 uHoverCenter;
         uniform float uHoverRadius;
         uniform float uHoverStrength;`,
      );
      /*rayon pour intensité de l'effet particule 
      et bruit pseudo-aléatoire avec sin, dot et fract. discard fais disparaitre*/
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
         if (uHoverStrength > 0.001) {
           float dist = distance(vHoverWorldPosition, uHoverCenter);
           float radius = uHoverRadius * uHoverStrength;
           float cut = 1.0 - smoothstep(radius - 0.09, radius + 0.09, dist);
           float noise = fract(sin(dot(gl_FragCoord.xy,
                             vec2(12.9898, 78.233))) * 43758.5453);
           if (noise < cut) discard;
         }`,
      );
    };
    material.customProgramCacheKey = () => "barriere-hover-hole-v1";
    clonedMaterials.add(material);
    return material;
  }

  function collectTextures(material: THREE.Material) {
    // Permet de libérer les textures chargées par GLTFLoader au démontage.
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) sourceTextures.add(value);
    }
  }

  // Le modèle et sa texture restent affichés immédiatement.
  // Le sampling et la lecture CPU de la texture 4K sont différés.
  let particlesRequested = false;
  let particlesPrepared = false;
  let idleHandle: number | null = null;
  let timeoutHandle: ReturnType<typeof setTimeout> | null = null;
  let hasHoverHit = false;

  function prepareParticles() {
    if (disposed || particlesPrepared || !loadedMeshes.length) return;
    particlesPrepared = true;
    // Construction des particules uniquement après interaction.
    const meshes = loadedMeshes.filter((mesh) => {
      const index = mesh.geometry.getIndex();
      const position = mesh.geometry.getAttribute("position");
      return (index ? index.count : position.count) >= 3;
    });
    //Chaque sampler permet de choisir des points sur la surface d'un maillage.
    //multiplier par 3 car chaque particules à 3 coordonées (x,y,z)
    if (meshes.length) {
      const samplers = meshes.map((mesh) =>
        new MeshSurfaceSampler(mesh).build(),
      );
      const weights = meshes.map((mesh) => {
        const index = mesh.geometry.getIndex();
        return index
          ? index.count / 3
          : mesh.geometry.getAttribute("position").count / 3;
      });
      const total = weights.reduce((sum, n) => sum + n, 0);

      const initial = new Float32Array(PARTICLE_COUNT * 3);
      const positions = new Float32Array(PARTICLE_COUNT * 3);
      const directions = new Float32Array(PARTICLE_COUNT * 3);
      const colors = new Float32Array(PARTICLE_COUNT * 3);
      const sample = new THREE.Vector3();
      const sampledUV = new THREE.Vector2();
      const sampledVertexColor = new THREE.Color();
      const finalColor = new THREE.Color();

      // Un JPEG du GLB est lu une seule fois en mémoire pour que chaque
      // particule récupère la couleur exacte de son point sur la surface.
      const imageCache = new Map<THREE.Texture, ImageData | null>();
      function imageDataFor(texture: THREE.Texture): ImageData | null {
        if (imageCache.has(texture)) return imageCache.get(texture) ?? null;
        const image = texture.image;
        if (!image?.width || !image?.height) {
          imageCache.set(texture, null);
          return null;
        }
        try {
          //sert à lire les pixels du JPEG contenu dans le GLB.
          const canvas = document.createElement("canvas");
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext("2d", {
            willReadFrequently: true,
          });
          if (!context) throw new Error("2D canvas unavailable");
          context.drawImage(image as CanvasImageSource, 0, 0);
          const pixels = context.getImageData(
            0,
            0,
            canvas.width,
            canvas.height,
          );
          imageCache.set(texture, pixels);
          return pixels;
        } catch (reason) {
          console.warn("Lecture des couleurs de texture impossible", reason);
          imageCache.set(texture, null);
          return null;
        }
      }

      scene.updateMatrixWorld(true);
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        let choice = Math.random() * total;
        let meshIndex = weights.length - 1;
        for (let j = 0; j < weights.length; j++) {
          choice -= weights[j];
          if (choice <= 0) {
            meshIndex = j;
            break;
          }
        }

        const chosenMesh = meshes[meshIndex];
        sampledUV.set(0, 0);
        sampledVertexColor.setRGB(1, 1, 1);
        samplers[meshIndex].sample(
          sample,
          undefined,
          sampledVertexColor,
          sampledUV,
        );

        // Le GLB contient des UV et un JPEG : chaque point hérite
        // de la couleur du lierre, du métal ou du sol qu'il recouvre.
        const meshMaterial = Array.isArray(chosenMesh.material)
          ? chosenMesh.material[0]
          : chosenMesh.material;
        const standardMaterial = meshMaterial as THREE.MeshStandardMaterial;
        finalColor.copy(standardMaterial.color ?? new THREE.Color(0xffffff));
        const texture = standardMaterial.map;
        if (texture && chosenMesh.geometry.hasAttribute("uv")) {
          const pixels = imageDataFor(texture);
          if (pixels) {
            const u = sampledUV.x - Math.floor(sampledUV.x);
            const v = sampledUV.y - Math.floor(sampledUV.y);
            const px = Math.min(pixels.width - 1, Math.floor(u * pixels.width));
            const py = Math.min(
              pixels.height - 1,
              Math.floor((1 - v) * pixels.height),
            );
            const pixelIndex = (py * pixels.width + px) * 4;
            // Les JPEG utilisent sRGB ; les attributs de couleur Three.js
            // attendent des valeurs linéaires.
            const texel = new THREE.Color().setRGB(
              pixels.data[pixelIndex] / 255,
              pixels.data[pixelIndex + 1] / 255,
              pixels.data[pixelIndex + 2] / 255,
              THREE.SRGBColorSpace,
            );
            finalColor.multiply(texel);
          }
        }
        if (chosenMesh.geometry.hasAttribute("color")) {
          finalColor.multiply(sampledVertexColor);
        }

        chosenMesh.localToWorld(sample);
        pivot.worldToLocal(sample);

        const k = i * 3;
        //K=x, K+1= Y K+2= Z
        colors[k] = finalColor.r;
        colors[k + 1] = finalColor.g;
        colors[k + 2] = finalColor.b;
        initial[k] = sample.x;
        initial[k + 1] = sample.y;
        initial[k + 2] = sample.z;
        positions[k] = positions[k + 1] = positions[k + 2] = 100000;

        directions[k] = Math.random() - 0.5;
        //directions[k + 1] = Math.random() * 1.3 - 0.25;
        //directions[k + 1] = 0.5 + Math.random() * 2.2; plus en hauteur
        //0.8 *1.8
        directions[k + 1] = IS_MOBILE
          ? 0.5 + Math.random() * 2.2
          : Math.random() * 1.3 - 0.25;
        directions[k + 2] = Math.random() - 0.5;
      }

      samplePositions = initial;
      sampleDirections = directions;

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );
      geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const material = new THREE.PointsMaterial({
        color: 0xffffff,
        vertexColors: true,
        //size: 0.017,
        //size: 0.07,
        //size: 0.037,
        size: 0.025,
        transparent: true,
        opacity: 0.95,
        sizeAttenuation: true,
        depthWrite: false,
      });

      particles = new THREE.Points(geometry, material);
      particles.frustumCulled = false;
      particles.visible = false;
      pivot.add(particles);
    }

    // Si le pointeur est encore sur l'objet, l'effet s'active après préparation.
    if (!disposed && hasHoverHit && particles) desiredHover = 1;
  }

  function scheduleParticlePreparation() {
    if (disposed || particlesRequested) return;
    particlesRequested = true;

    const execute = () => {
      idleHandle = null;
      timeoutHandle = null;
      if (disposed) return;
      // Si le premier toucher arrive avant la fin du GLB, attendre sa fin.
      if (!loadedMeshes.length) {
        particlesRequested = false;
        return;
      }
      prepareParticles();
    };

    if ("requestIdleCallback" in window) {
      idleHandle = window.requestIdleCallback(execute, { timeout: 1000 });
    } else {
      timeoutHandle = setTimeout(execute, 0);
    }
  }

  const loader = new GLTFLoader();
  loader.load(
    "/3d/grilles-web2-4k.glb",
    (gltf) => {
      if (disposed) return;

      loadedModel = gltf.scene;
      oriented.add(loadedModel);

      // Correction de l'axe avant de mesurer et centrer le scan.
      oriented.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(oriented);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const maxSize = Math.max(size.x, size.y, size.z);
      oriented.position.sub(center);
      scale = maxSize > 0 ? 3 / maxSize : 1;
      pivot.scale.setScalar(scale);
      scene.updateMatrixWorld(true);

      loadedMeshes = [];
      loadedModel.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;
        if (!object.geometry.getAttribute("position")) return;
        loadedMeshes.push(object);
        sourceGeometries.add(object.geometry);

        const originals = Array.isArray(object.material)
          ? object.material
          : [object.material];

        const replacements = originals.map((original) => {
          sourceMaterials.add(original);
          collectTextures(original);
          return makeHoverMaterial(original);
        });

        object.material = Array.isArray(object.material)
          ? replacements
          : replacements[0];
      });

      // Un premier rendu préparé avant de retirer le loader du hero.
      resize();
      renderer.render(scene, camera);
      requestAnimationFrame(() => {
        if (disposed) return;
        ready.value = true;
        emit("ready");
        if (isInViewport && !document.hidden) startAnimation();
      });
    },
    undefined,
    (reason) => {
      if (disposed) return;
      console.error("Chargement GLB :", reason);
      emit("error");
    },
  );

  function onPointerMove(event: PointerEvent) {
    if (!loadedMeshes.length || prefersReducedMotion) return;
    scheduleParticlePreparation();
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(loadedMeshes, false);
    if (hits.length) {
      hoverTarget.copy(hits[0].point);
      if (desiredHover === 0) hoverCurrent.copy(hoverTarget);
      hasHoverHit = true;
      // Ne pas creuser un trou avant d'avoir des particules à afficher.
      desiredHover = particles ? 1 : 0;
    } else {
      hasHoverHit = false;
      desiredHover = 0;
    }
  }

  function onPointerLeave() {
    hasHoverHit = false;
    desiredHover = 0;
  }

  renderer.domElement.addEventListener("pointermove", onPointerMove);
  renderer.domElement.addEventListener("pointerleave", onPointerLeave);
  renderer.domElement.addEventListener("pointercancel", onPointerLeave);
  renderer.domElement.addEventListener("pointerdown", onPointerMove);

  let running = false;
  let isInViewport = true;

  function animate() {
    if (disposed || !running) return;

    // La rotation au scroll est indépendante des particules.

    // Ancienne version : angle situé au milieu de l'animation
    // const progress = prefersReducedMotion ? 0.5 : scrollProgress();
    // Version accessible : conserver la vue initiale
    const progress = prefersReducedMotion ? 0 : scrollProgress();
    //pivot.rotation.y = -0.17 + progress * 0.35;
    //pivot.rotation.y = 0.19 + progress * -0.8;
    //pivot.position.z = -0.25 * progress;
    pivot.rotation.y = 0.19 + progress * -0.8;
    //pivot.position.z = -0.25 * progress;
    pivot.position.z = -0.7 * progress;
    scene.updateMatrixWorld(true);
    //lerp signifie linear interpolation.
    hoverStrength = THREE.MathUtils.lerp(hoverStrength, desiredHover, 0.13);
    hoverCurrent.lerp(hoverTarget, 0.2);
    hoverUniforms.strength.value = hoverStrength;

    // AUCUNE boucle sur 70 000 particules tant qu'il n'y a pas de survol.
    if (hoverStrength <= 0.02) {
      if (particles) particles.visible = false;
    } else if (particles && samplePositions && sampleDirections) {
      const attribute = particles.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      const values = attribute.array as Float32Array;
      const radius = (HOVER_RADIUS * hoverStrength) / scale;

      localHover.copy(hoverCurrent);
      pivot.worldToLocal(localHover);
      const radiusSq = radius * radius;

      for (let i = 0; i < samplePositions.length; i += 3) {
        const dx = samplePositions[i] - localHover.x;
        const dy = samplePositions[i + 1] - localHover.y;
        const dz = samplePositions[i + 2] - localHover.z;
        const distanceSq = dx * dx + dy * dy + dz * dz;

        if (hoverStrength > 0.02 && distanceSq < radiusSq) {
          const fade = 1 - distanceSq / Math.max(radiusSq, 0.00001);
          const offset = fade * hoverStrength * (0.25 / scale);
          //const offset = fade * hoverStrength * (0.35 / scale);
          values[i] = samplePositions[i] + sampleDirections[i] * offset;
          values[i + 1] =
            samplePositions[i + 1] + sampleDirections[i + 1] * offset;
          values[i + 2] =
            samplePositions[i + 2] + sampleDirections[i + 2] * offset;
        } else {
          // Les particules hors du curseur restent invisibles.
          values[i] = values[i + 1] = values[i + 2] = 100000;
        }
      }

      attribute.needsUpdate = true;
      particles.visible = hoverStrength > 0.02;
    }

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (running || disposed || !loadedModel) return;
    running = true;
    rafId = requestAnimationFrame(animate);
  }

  function stopAnimation() {
    running = false;
    cancelAnimationFrame(rafId);
    // Ne pas conserver un survol actif pendant que le hero est hors écran.
    desiredHover = 0;
    hoverStrength = 0;
    hoverUniforms.strength.value = 0;
    if (particles) particles.visible = false;
  }

  // Le GPU et le CPU ne travaillent plus quand le hero est hors écran.
  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      isInViewport = entry.isIntersecting;
      if (isInViewport && !document.hidden) startAnimation();
      else stopAnimation();
    },
    { threshold: 0.01 },
  );
  visibilityObserver.observe(hero);

  function onVisibilityChange() {
    if (document.hidden) stopAnimation();
    else if (isInViewport) startAnimation();
  }
  document.addEventListener("visibilitychange", onVisibilityChange);

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();
  // L'IntersectionObserver démarre la boucle si la section est visible.

  destroy = () => {
    disposed = true;
    if (idleHandle !== null) window.cancelIdleCallback(idleHandle);
    if (timeoutHandle !== null) clearTimeout(timeoutHandle);
    stopAnimation();
    visibilityObserver.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener("pointermove", onPointerMove);
    renderer.domElement.removeEventListener("pointerleave", onPointerLeave);
    renderer.domElement.removeEventListener("pointercancel", onPointerLeave);
    renderer.domElement.removeEventListener("pointerdown", onPointerMove);

    particles?.geometry.dispose();
    particles?.material.dispose();
    sourceGeometries.forEach((g) => g.dispose());
    clonedMaterials.forEach((m) => m.dispose());
    sourceMaterials.forEach((m) => m.dispose());
    sourceTextures.forEach((t) => t.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
});

onBeforeUnmount(() => destroy());
</script>
