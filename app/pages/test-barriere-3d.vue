<template>
  <main class="test-barriere">
    <section class="test-barriere__intro">
      <p class="test-barriere__eyebrow">EXPÉRIMENTATION 3D — PHOTOGRAMMÉTRIE</p>
      <h1>Quand le réel devient numérique.</h1>
      <p>
        Une barrière végétalisée capturée en photogrammétrie. Fais défiler pour
        la voir pivoter, puis passe la souris sur la matière pour la transformer
        localement en particules.
      </p>
    </section>

    <ClientOnly>
      <BarriereLierre3D />
      <template #fallback>
        <div class="test-barriere__fallback">
          Chargement de l'expérience 3D…
        </div>
      </template>
    </ClientOnly>

    <section class="test-barriere__outro">
      <h2>De la matière aux particules.</h2>
      <p>Une exploration entre nature et création numérique.</p>
    </section>
  </main>
</template>

<script setup lang="ts">
import BarriereLierre3D from "~/components/three/Barriereliere3D.client.vue";

definePageMeta({ layout: false });

useSeoMeta({
  title: "Test 3D — Barrière végétalisée",
  robots: "noindex, nofollow",
});
</script>

<style scoped lang="scss">
.test-barriere {
  background: #f7f3ec;
  color: #111111;

  &__intro,
  &__outro {
    display: flex;
    min-height: 65vh;
    flex-direction: column;
    justify-content: center;
    padding: 48px 6vw;
  }

  &__eyebrow {
    letter-spacing: 0.12em;
    font-size: 0.8rem;
  }

  h1,
  h2 {
    max-width: 850px;
    font-size: clamp(2.5rem, 6vw, 5.5rem);
    line-height: 1.1;
    font-weight: 400;
  }

  p {
    max-width: 600px;
    line-height: 1.6;
  }

  &__fallback {
    display: grid;
    min-height: 100vh;
    place-items: center;
  }
}
</style>
