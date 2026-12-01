<script setup lang="ts">
useSeoMeta({
  title: "À propos — Amélie Guyot | Développeuse web freelance",
  description:
    "Découvrez mon parcours, de la communication et la médiation culturelle au développement web, et mon approche de la création de sites sur mesure.",
});

const experiences = [
  {
    number: "01",
    title: "Communication, vente & culture",
    description:
      "Des expériences au contact des publics, qui m'ont appris à écouter, comprendre les besoins et adapter les messages.",
  },
  {
    number: "02",
    title: "Développement web & Vizcab",
    description:
      "Conception d'interfaces, développement front-end et collaboration avec les équipes techniques et produit.",
  },
  {
    number: "03",
    title: "Développement web freelance",
    description:
      "Une approche globale, du design au développement et à la mise en ligne, au service de projets singuliers.",
  },
];

const approach = [
  {
    number: "01",
    title: "Comprendre",
    description:
      "Échanger sur votre activité, vos objectifs et les besoins des personnes qui utiliseront votre site.",
  },
  {
    number: "02",
    title: "Concevoir",
    description:
      "Définir une direction visuelle, une structure et des parcours adaptés à votre identité.",
  },
  {
    number: "03",
    title: "Développer",
    description:
      "Construire des interfaces soignées et les fonctionnalités nécessaires, du front-end au back-end selon le projet.",
  },
  {
    number: "04",
    title: "Déployer & faire évoluer",
    description:
      "Mettre le projet en ligne, vérifier son fonctionnement et prévoir les améliorations futures.",
  },
];
</script>

<template>
  <article class="about-page">
    <!-- INTRODUCTION -->
    <header class="about-page__hero">
      <div class="about-page__container">
        <NuxtLink to="/#a-propos" class="about-page__back">
          <span aria-hidden="true">←</span>
          Retour à l'accueil
        </NuxtLink>

        <p class="about-page__eyebrow">À PROPOS / MON PARCOURS</p>

        <div class="about-page__hero-grid">
          <div class="about-page__hero-heading">
            <h1 class="about-page__title">
              L’écoute comme point de départ, la <em>créativité</em> comme
              moteur.
            </h1>
          </div>

          <div class="about-page__hero-copy">
            <p class="about-page__lead">
              Plus qu’un site web, je vous propose un accompagnement pensé
              autour de votre activité, de vos objectifs et de vos ambitions.
            </p>

            <p>
              Comprendre vos besoins, accompagner vos choix et construire une
              réponse adaptée est au cœur de ma manière de travailler. À
              l’écoute et impliquée dans chaque projet, je cherche à aller
              au-delà de la simple création d’un site web : l’objectif est de
              vous accompagner dans votre réussite professionnelle, de renforcer
              votre présence en ligne et de concevoir un outil capable de
              valoriser votre activité, favoriser votre visibilité et soutenir
              son développement.
            </p>
          </div>
        </div>
      </div>
    </header>

    <!-- PARCOURS -->
    <section
      class="about-page__section about-page__section--soft"
      aria-labelledby="about-journey-title"
    >
      <div class="about-page__container">
        <div class="about-page__section-grid">
          <div class="about-page__section-heading">
            <p class="about-page__eyebrow">01 / MON PARCOURS</p>

            <h2 id="about-journey-title" class="about-page__section-title">
              Des expériences différentes,
              <em>un même fil conducteur.</em>
            </h2>
          </div>

          <div class="about-page__section-body">
            <p>
              Développeuse web freelance au parcours atypique, j’ai évolué dans
              plusieurs univers, notamment la communication, la vente et la
              médiation culturelle, avant de me spécialiser dans le numérique.
              Ces expériences m’ont permis de développer une grande capacité
              d’adaptation, un véritable goût pour le challenge et une forte
              rigueur, tout en gardant une attention particulière portée aux
              attentes, aux usages et aux publics.
            </p>

            <p>
              J’ai ensuite construit mon parcours dans le développement web,
              notamment chez Vizcab, où j’ai mené avec une grande autonomie la
              conception et le développement d’un produit de bout en bout : du
              maquettage à l’expérience utilisateur, puis au développement, en
              lien étroit avec les équipes techniques, jusqu’à son déploiement.
            </p>

            <NuxtLink to="/projets/vizcab" class="about-page__text-link">
              Découvrir mon travail sur Vizcab
              <span aria-hidden="true">↗</span>
            </NuxtLink>
          </div>
        </div>

        <ol class="about-page__timeline">
          <li
            v-for="experience in experiences"
            :key="experience.number"
            class="about-page__timeline-item"
          >
            <span class="about-page__timeline-number">
              {{ experience.number }}
            </span>

            <h3 class="about-page__timeline-title">
              {{ experience.title }}
            </h3>

            <p class="about-page__timeline-description">
              {{ experience.description }}
            </p>
          </li>
        </ol>
      </div>
    </section>

    <!-- APPROCHE -->
    <section class="about-page__section" aria-labelledby="about-approach-title">
      <div class="about-page__container">
        <div class="about-page__section-grid">
          <div class="about-page__section-heading">
            <p class="about-page__eyebrow">02 / MA MANIÈRE DE TRAVAILLER</p>

            <h2 id="about-approach-title" class="about-page__section-title">
              De l’idée à
              <em>sa réalisation.</em>
            </h2>
          </div>

          <div class="about-page__section-body">
            <p>
              Aujourd’hui, j’utilise cette double sensibilité, créative et
              technique pour accompagner des projets web qui ont besoin d’être à
              la fois clairs, singuliers et bien construits. Site vitrine,
              e-commerce, refonte ou expérience plus interactive : je mets cette
              vision globale au service de solutions sur mesure, avec une
              attention particulière portée à votre identité, à l’expérience de
              vos utilisateurs et à la qualité technique.
            </p>
          </div>
        </div>

        <ol class="about-page__approach">
          <li
            v-for="step in approach"
            :key="step.number"
            class="about-page__approach-item"
          >
            <span class="about-page__approach-number">
              {{ step.number }}
            </span>

            <h3 class="about-page__approach-title">
              {{ step.title }}
            </h3>

            <p class="about-page__approach-description">
              {{ step.description }}
            </p>
          </li>
        </ol>
      </div>
    </section>

    <!-- PASSERELLE -->
    <section class="about-page__closing" aria-labelledby="about-closing-title">
      <div class="about-page__container">
        <div class="about-page__closing-inner">
          <div>
            <p class="about-page__eyebrow">ET MAINTENANT ?</p>

            <h2 id="about-closing-title" class="about-page__closing-title">
              Et si nous donnions forme à <em>votre projet ?</em>
            </h2>
          </div>

          <div class="about-page__closing-actions">
            <NuxtLink to="/#realisations" class="about-page__button">
              Voir mes réalisations
              <span aria-hidden="true">↗</span>
            </NuxtLink>

            <NuxtLink to="/#contact" class="about-page__text-link">
              Parlons de votre projet
              <span aria-hidden="true">↗</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </article>
</template>
