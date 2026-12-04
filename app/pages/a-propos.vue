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
      "Des expériences au contact des publics, qui m'ont appris à écouter, comprendre les besoins et construire une communication plus juste..",
  },
  {
    number: "02",
    title: "Développement web & Vizcab",
    description:
      "Concevoir des interfaces, collaborer avec les équipes produit et développer des solutions utiles.",
  },
  {
    number: "03",
    title: "Développement web freelance",
    description:
      "Relier design, contenu et technique pour créer des sites cohérents, durables et sur mesure.",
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
      "Définir une structure, une direction visuelle et une expérience claire.",
  },
  {
    number: "03",
    title: "Développer",
    description: "Construire un site fiable, fluide et adapté à vos usages.",
  },
  {
    number: "04",
    title: "Déployer & faire évoluer",
    description:
      "Mettre en ligne, ajuster, améliorer et faire vivre le site dans le temps.",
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
        <h1 class="about-page__title">
          L’écoute comme point de départ, la <em>créativité</em> comme moteur.
        </h1>
        <div class="about-page__hero-grid">
          <div class="about-page__hero-heading">
            <img
              src="/AG.webp"
              class="about-page__image"
              alt="portrait Amélie Guyot "
              loading="lazy"
              width="1200"
              height="900"
            />
          </div>

          <div class="about-page__hero-copy">
            <p class="about-page__lead">
              Mon travail consiste à transformer une activité, une intention ou
              un univers en une présence en ligne claire, sensible et solide.
            </p>

            <p>
              Mon approche part toujours de l’écoute : comprendre votre
              activité, votre manière de travailler, ce que vous souhaitez
              transmettre et les usages de vos futurs visiteurs. Ensuite, je
              traduis tout cela en une direction visuelle, une structure claire
              et un site techniquement fiable. L’idée n’est pas seulement de
              “faire un site”, mais de construire un outil cohérent avec votre
              identité et réellement utile à votre développement.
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
              Mon parcours ne s’est pas construit en ligne droite, et c’est
              aujourd’hui l’une de mes forces. J’ai d’abord évolué dans la
              communication, la vente et la médiation culturelle, des univers
              qui m’ont appris à écouter, comprendre les besoins, adapter les
              messages et porter une attention particulière aux publics.
            </p>

            <p>
              Je me suis ensuite tournée vers le développement web, notamment
              chez Vizcab, où j’ai participé à la conception et au développement
              d’interfaces, en faisant le lien entre expérience utilisateur,
              enjeux produit et contraintes techniques. Aujourd’hui, en tant que
              développeuse web freelance, je m’appuie sur l’ensemble de ces
              expériences pour aborder chaque projet dans sa globalité.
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
              J’utilise cette double sensibilité, créative et technique, pour
              concevoir des projets web à la fois clairs, singuliers et bien
              construits. Site vitrine, e-commerce, refonte ou expérience plus
              interactive : j’accorde une attention particulière à votre
              identité, à l’expérience de vos utilisateurs et à la qualité
              technique.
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
