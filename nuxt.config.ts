// Configuration Nuxt 4 — métadonnées générales du portfolio.
// Les useSeoMeta() présents dans chaque page restent prioritaires pour les titres et descriptions propres à la page.
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",

  modules: ["@tresjs/nuxt", "@nuxtjs/sitemap"],

  devtools: {
    enabled: true,
  },

  css: ["~/assets/scss/main.scss"],

  app: {
    head: {
      htmlAttrs: {
        lang: "fr",
      },
      title: "Amélie Guyot — Développeuse web freelance",
      meta: [
        {
          name: "description",
          content:
            "Développement web freelance : sites vitrines, boutiques e-commerce et expériences digitales sur mesure, du design à la mise en ligne.",
        },
        { name: "theme-color", content: "#f7f3ec" },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Amélie Guyot" },
        { property: "og:locale", content: "fr_FR" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      link: [
        {
          rel: "icon",
          type: "image/svg+xml",
          href: "/favicon.svg",
        },
      ],
    },
  },
  site: {
    url: "https://amelieguyot.com",
    name: "Amélie Guyot",
  },
  sitemap: {
    urls: [
      "/offres/strategie",
      "/offres/sites-web",
      "/offres/boutiques-e-commerce",
      "/offres/evolutions",
      "/projets/sigma-2000",
      "/projets/vizcab",
    ],
  },
});
