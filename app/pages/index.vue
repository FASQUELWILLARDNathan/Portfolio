<template>
  <ClientOnly>
    <BasementScene />
    <template #fallback><div style="min-height:100vh;background:#050708;color:#8dffac;padding:3rem;font-family:monospace">INITIALIZING TERMINAL...</div></template>
  </ClientOnly>
</template>

<script setup lang="ts">
import { siteUrl } from '#shared/site'

const title = 'Nathan Fasquel Willard · Développeur full-stack'
const description = 'Le portfolio de Nathan Fasquel Willard, développeur full-stack junior. Découvre ses projets, son stage et son CV dans une cave 3D interactive.'
const image = new URL('og/portfolio.jpg', siteUrl).href
const imageAlt = 'The Terminal, la cave 3D du portfolio de Nathan Fasquel Willard'

useHead({
  htmlAttrs: { lang: 'fr' },
  link: [{ rel: 'canonical', href: siteUrl }],
})

useSeoMeta({
  title,
  description,
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogSiteName: 'Nathan Fasquel Willard',
  ogTitle: title,
  ogDescription: description,
  ogUrl: siteUrl,
  ogImage: image,
  ogImageAlt: imageAlt,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image,
  twitterImageAlt: imageAlt,
})
</script>
