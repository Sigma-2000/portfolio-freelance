<template>
  <section
    id="temoignages"
    class="testimonial-section"
    aria-labelledby="testimonial-title"
  >
    <div class="testimonial-section__inner">
      <div class="testimonial-section__heading">
        <p class="testimonial-section__eyebrow">04 / TÉMOIGNAGE</p>

        <h2 id="testimonial-title" class="testimonial-section__title">
          Leur expérience,
          <em>leurs mots.</em>
        </h2>

        <p class="testimonial-section__intro">
          Derrière chaque projet, il y a aussi des échanges, des idées et un
          travail d'équipe.
        </p>
      </div>

      <figure class="testimonial-section__review">
        <span class="testimonial-section__quote-mark" aria-hidden="true"
          >“</span
        >
        <blockquote class="testimonial-section__quote">
          <p>
            J’ai eu le plaisir d’encadrer Amélie durant son alternance, puis de
            poursuivre notre collaboration après son embauche en CDI. Elle a
            rapidement démontré une excellente capacité d’apprentissage et de
            progression et une vraie maturité professionnelle.
          </p>

          <p>
            En tant que développeuse frontend Vue.js, Amélie s’est
            particulièrement illustrée lors de la conception et du développement
            d’un plugin Excel en Vue 3. Elle a mené ce projet de bout en bout
            avec une grande autonomie, en faisant preuve de rigueur technique et
            d’un sens aigu des responsabilités.
          </p>

          <p>
            Au-delà de ses compétences techniques, Amélie a une véritable force
            de proposition, aussi bien sur les choix de design que sur la
            définition et la structuration des contrats d’interface avec le
            backend. Elle sait challenger les besoins, proposer des solutions
            pertinentes et collaborer efficacement avec les autres équipes.
          </p>

          <p>
            Curieuse, impliquée et fiable, Amélie est une développeuse frontend
            sur qui l’on peut compter et que je recommande sans hésitation. Ce
            fut un réel plaisir de l’accompagner dans son évolution
            professionnelle.
          </p>
        </blockquote>

        <figcaption class="testimonial-section__author">
          <div class="testimonial-section__author-info">
            <span class="testimonial-section__author-name">
              Nicolas Pellan
            </span>
            <span class="testimonial-section__author-role">
              Lead Developer · Vizcab
            </span>
          </div>

          <NuxtLink
            to="/projets/vizcab"
            class="testimonial-section__project-link"
          >
            Découvrir le projet Vizcab
            <span aria-hidden="true">↗</span>
          </NuxtLink>
        </figcaption>
      </figure>
    </div>
  </section>
</template>
