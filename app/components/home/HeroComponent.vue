<template>
  <section class="home-hero">
    <div class="home-hero__content">
      <p class="home-hero__eyebrow">Développeuse web freelance</p>

      <h1 class="home-hero__title">
        Votre entreprise a une
        <span>identité.</span>
        Votre site web devrait en avoir une aussi.
      </h1>

      <p class="home-hero__intro">
        Je conçois et développe des sites vitrines, boutiques e-commerce et
        expériences digitales sur mesure pour les indépendants, créateurs et
        entreprises qui veulent se démarquer.
      </p>

      <p class="home-hero__text">
        De la réflexion à la mise en ligne, je vous accompagne pour créer un
        site à votre image, clair, singulier et efficace.
      </p>

      <div class="home-hero__actions">
        <a href="#realisations" class="button button--dark">
          Voir mes réalisations
        </a>

        <a href="#offres" class="button button--outline">
          Découvrir mes offres
        </a>
      </div>
    </div>

    <div class="home-hero__visual">
      <!-- Sphère existante : on ne touche ni au dégradé ni aux dimensions. -->
      <div class="home-hero__circle">
        <!-- Loader centré DANS la sphère, même sur grand écran. -->
        <div
          v-if="!modelReady"
          class="home-hero__loader"
          role="status"
          aria-live="polite"
        >
          <div class="home-hero__loader-content">
            <span
              v-if="!modelError"
              class="home-hero__loader-dot"
              aria-hidden="true"
            />
            <span>{{
              modelError
                ? "Expérience 3D indisponible"
                : "La matière prend forme…"
            }}</span>
          </div>
        </div>
      </div>

      <ClientOnly>
        <div class="home-hero__3d">
          <BarriereLierre3D
            @ready="modelReady = true"
            @error="modelError = true"
          />
        </div>
      </ClientOnly>
    </div>
  </section>
</template>
<script setup lang="ts">
import { ref } from "vue";
import BarriereLierre3D from "~/components/three/Barriereliere3D.client.vue";

const modelReady = ref(false);
const modelError = ref(false);
</script>
