<script setup>
import HeroComponent from "../components/home/HeroComponent.vue";
import ProjectsSection from "~/components/home/ProjectsSection.vue";
import OffersSection from "~/components/home/OffersSection.vue";
import ContactSection from "~/components/home/ContactSection.vue";
import AboutSection from "~/components/home/AboutSection.vue";
import TestimonialSection from "~/components/home/TestimonialSection.vue";

useSeoMeta({
  title: "Amélie Guyot — Développeuse web freelance",
  description:
    "Création de sites web, e-commerce et expériences digitales sur mesure. Développement web créatif et interfaces singulières.",
});
</script>

<template>
  <div class="home-page">
    <HeroComponent />
    <ProjectsSection />
    <OffersSection />
    <AboutSection />
    <TestimonialSection />
    <ContactSection />
  </div>
</template>
