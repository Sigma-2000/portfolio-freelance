<script setup lang="ts">
useSeoMeta({
  title: "Mentions légales — Amélie Guyot",
  description:
    "Informations légales relatives au site professionnel d'Amélie Guyot, développeuse web freelance.",
  robots: "noindex, follow",
});
</script>

<template>
  <main class="legal-page">
    <div class="legal-page__container">
      <NuxtLink to="/" class="legal-page__back">← Retour à l'accueil</NuxtLink>

      <header class="legal-page__header">
        <p class="legal-page__eyebrow">INFORMATIONS / 01</p>
        <h1 class="legal-page__title">Mentions <em>légales.</em></h1>
        <p class="legal-page__intro">
          Informations relatives à l'édition, à l'hébergement et à l'utilisation
          de ce site.
        </p>
      </header>

      <div class="legal-page__sections">
        <section class="legal-page__section" aria-labelledby="legal-editor">
          <span class="legal-page__number" aria-hidden="true">01</span>
          <div>
            <h2 id="legal-editor">Édition du site</h2>
            <p>
              Le présent site est édité par Amélie Guyot, développeuse web
              freelance, exercée au sein de la coopérative d'activité et
              d'emploi Elycoop.
            </p>
            <dl class="legal-page__details">
              <div>
                <dt>Statut juridique</dt>
                <dd>SCOP SA à capital variable</dd>
              </div>
              <div>
                <dt>Adresse professionnelle</dt>
                <dd>
                  Pôle Pixel, bâtiment B, 26 rue Émile Decorps, 69100
                  Villeurbanne, France
                </dd>
              </div>
              <div>
                <dt>SIREN / SIRET</dt>
                <dd>429 851 637 00034</dd>
              </div>
              <div>
                <dt>Immatriculation</dt>
                <dd>RCS Lyon 429 851 637</dd>
              </div>
              <div>
                <dt>TVA intracommunautaire</dt>
                <dd>FR63 429851637</dd>
              </div>
              <div>
                <dt>Adresse e-mail</dt>
                <dd>amelieguyot7@gmail.com</dd>
              </div>
              <div>
                <dt>Téléphone professionnel</dt>
                <dd>0616107415</dd>
              </div>
            </dl>
            <p>Responsable de la publication : Amélie Guyot.</p>
          </div>
        </section>
        <section class="legal-page__section" aria-labelledby="legal-host">
          <span class="legal-page__number" aria-hidden="true">02</span>
          <div>
            <h2 id="legal-host">Hébergement</h2>
            <p>
              Le site est hébergé par Cloudflare, Inc., via le service
              Cloudflare Pages.
            </p>
            <p>101 Townsend Street, San Francisco, CA 94107, États-Unis.</p>
            <p>Téléphone : +1 888 993 5273.</p>
            <p>
              Site web :
              <a
                href="https://www.cloudflare.com/"
                target="_blank"
                rel="noopener noreferrer"
                class="legal-page__inline-link"
              >
                www.cloudflare.com
              </a>
            </p>
          </div>
        </section>

        <section class="legal-page__section" aria-labelledby="legal-rights">
          <span class="legal-page__number" aria-hidden="true">03</span>
          <div>
            <h2 id="legal-rights">Propriété intellectuelle</h2>
            <p>
              Sauf indication contraire, les textes, éléments graphiques,
              créations visuelles, illustrations et contenus originaux de ce
              site sont protégés par le droit de la propriété intellectuelle.
              Toute reproduction ou réutilisation nécessitant une autorisation
              doit faire l'objet d'une demande préalable.
            </p>
            <p>
              Les noms, marques, visuels et captures de projets présentés
              restent la propriété de leurs titulaires respectifs. Leur présence
              sur ce portfolio sert à illustrer les travaux et collaborations
              décrits.
            </p>
          </div>
        </section>

        <section class="legal-page__section" aria-labelledby="legal-liability">
          <span class="legal-page__number" aria-hidden="true">04</span>
          <div>
            <h2 id="legal-liability">Informations et liens externes</h2>
            <p>
              Les informations présentées sur le site peuvent être mises à jour.
              Des liens peuvent renvoyer vers des sites tiers, dont le contenu
              et les pratiques de confidentialité relèvent de leurs propres
              responsables.
            </p>
          </div>
        </section>

        <section class="legal-page__section" aria-labelledby="legal-data">
          <span class="legal-page__number" aria-hidden="true">05</span>
          <div>
            <h2 id="legal-data">Données personnelles</h2>
            <p>
              Pour connaître les conditions de collecte et de traitement des
              données personnelles, consultez la
              <NuxtLink to="/confidentialite" class="legal-page__inline-link"
                >politique de confidentialité</NuxtLink
              >.
            </p>
          </div>
        </section>
      </div>
      <nav class="legal-page__bottom" aria-label="Autre page légale">
        <NuxtLink to="/confidentialite"
          >Politique de confidentialité
          <span aria-hidden="true">↗</span></NuxtLink
        >
      </nav>
    </div>
  </main>
</template>
