<template>
  <ClientOnly>
    <BasementScene />
    <template #fallback><div style="min-height:100vh;background:#050708;color:#8dffac;padding:3rem;font-family:monospace">INITIALIZING TERMINAL...</div></template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { siteUrl } from '#shared/site'
import { github, profile } from '~/data/portfolio'

const siteName = `Portfolio de ${profile.name}`
const description = `${siteName}, étudiant en BUT Informatique et développeur full-stack. Projets web, expérience et CV dans un univers 3D interactif.`
const image = new URL('og/portfolio.jpg', siteUrl).href
const imageAlt = `The Terminal, la cave 3D du portfolio de ${profile.name}`
const personId = new URL('#nathan-fasquel-willard', siteUrl).href
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': new URL('#website', siteUrl).href,
      url: siteUrl,
      name: siteName,
      alternateName: 'NATHAN.OS',
      description,
      inLanguage: 'fr-FR',
      author: { '@id': personId },
    },
    {
      '@type': 'Person',
      '@id': personId,
      name: profile.name,
      url: siteUrl,
      jobTitle: 'Développeur full-stack',
      description: 'Étudiant en BUT Informatique et développeur full-stack.',
      affiliation: {
        '@type': 'CollegeOrUniversity',
        name: 'IUT du Littoral Côte d’Opale',
      },
      sameAs: [github],
    },
  ],
}

useHead({
  link: [{ rel: 'canonical', href: siteUrl }],
  script: [{ key: 'portfolio-schema', type: 'application/ld+json', innerHTML: JSON.stringify(structuredData) }],
})

useSeoMeta({
  description,
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogSiteName: siteName,
  ogTitle: siteName,
  ogDescription: description,
  ogUrl: siteUrl,
  ogImage: image,
  ogImageType: 'image/jpeg',
  ogImageAlt: imageAlt,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
  twitterTitle: siteName,
  twitterDescription: description,
  twitterImage: image,
  twitterImageAlt: imageAlt,
})
</script>
