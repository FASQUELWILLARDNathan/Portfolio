<template>
  <article ref="caseFile" class="case-file" :class="project.id">
    <header class="case-hero" :class="{ 'has-preview': project.preview || project.image }">
      <div class="case-heading">
        <p class="case-path">~/projets/{{ project.id }}</p>
        <h1>{{ project.name }}<span>.</span></h1>
        <p class="case-lead">{{ project.detail }}</p>
        <dl class="case-facts">
          <div><dt>Contexte</dt><dd>{{ project.category }}</dd></div>
          <div><dt>Mon rôle</dt><dd>{{ project.role }}</dd></div>
        </dl>
        <div class="case-links">
          <a class="primary-link" :href="project.url" target="_blank" rel="noopener noreferrer">{{ project.link }} ↗</a>
          <a v-for="link in project.links" :key="link.href" :href="link.href" target="_blank" rel="noopener noreferrer">{{ link.label }} ↗</a>
        </div>
      </div>
      <figure v-if="project.preview" class="case-preview">
        <img :src="`${base}projects/${project.preview.file}`" :alt="project.preview.alt">
        <figcaption>{{ project.preview.caption }}</figcaption>
      </figure>
      <div v-else-if="project.image" class="case-preview case-mark">
        <img :src="`${base}projects/${project.image}`" alt="" width="140" height="140" decoding="async">
      </div>
    </header>

    <div class="case-layout">
      <nav class="case-outline" aria-label="Sommaire du projet">
        <p>Dans cette fiche</p>
        <ul>
          <li v-for="section in projectSections" :key="section.id">
            <button type="button" @click="jumpTo(section.id)">{{ section.label }}</button>
          </li>
        </ul>
      </nav>

      <div class="case-story">
        <section data-section="problematique" tabindex="-1">
          <h2>Problématique</h2>
          <p>{{ project.problem }}</p>
          <h3>Pourquoi ce projet</h3>
          <p>{{ project.motivation }}</p>
        </section>

        <section data-section="architecture" tabindex="-1">
          <h2>Architecture</h2>
          <ol class="architecture-flow" aria-label="Circulation des données">
            <li v-for="node in project.architecture" :key="node.title">
              <strong>{{ node.title }}</strong>
              <p>{{ node.detail }}</p>
            </li>
          </ol>
        </section>

        <section data-section="realisation" tabindex="-1">
          <h2>Comment je l’ai fait</h2>
          <ol class="implementation">
            <li v-for="step in project.implementation" :key="step.title">
              <h3>{{ step.title }}</h3>
              <p>{{ step.detail }}</p>
            </li>
          </ol>
        </section>

        <section data-section="technologies" tabindex="-1">
          <h2>Technologies et services</h2>
          <dl class="technology-grid">
            <div v-for="group in project.technologies" :key="group.area">
              <dt>{{ group.area }}</dt>
              <dd>
                <p>{{ group.detail }}</p>
                <ul :aria-label="group.area"><li v-for="item in group.items" :key="item">{{ item }}</li></ul>
              </dd>
            </div>
          </dl>
        </section>

        <section data-section="bilan" tabindex="-1">
          <h2>Bilan</h2>
          <p>{{ project.outcome }}</p>
          <h3>Limites et arbitrages</h3>
          <p>{{ project.tradeoff }}</p>
        </section>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { projectSections, type Project, type ProjectSection } from '~/data/portfolio'

const props = defineProps<{ project: Project, section?: ProjectSection }>()
const base = useRuntimeConfig().app.baseURL
const caseFile = ref<HTMLElement | null>(null)

function jumpTo(section: ProjectSection) {
  const target = caseFile.value?.querySelector<HTMLElement>(`[data-section="${section}"]`)
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ block: 'start' })
}

watch(() => props.section, async section => {
  if (section) {
    await nextTick()
    jumpTo(section)
  }
}, { immediate: true })
</script>

<style scoped>
.case-file { max-width: 1330px; margin-inline: auto; }
.case-hero { display: grid; align-items: center; gap: clamp(20px, 3.2vw, 48px); padding: 3px 0 clamp(28px, 3.25vw, 47px); }
.case-hero.has-preview { grid-template-columns: minmax(0, 1fr) minmax(260px, .84fr); }
.case-path { margin: 0 0 8px; color: var(--accent); font: 12px var(--mono); letter-spacing: .04em; }
.case-heading h1 { margin: 0 0 14px; font-size: clamp(3rem, 6vw, 6.4rem); font-weight: 760; line-height: .96; letter-spacing: -.077em; overflow-wrap: anywhere; }
.case-heading h1 span { color: var(--accent); }
.case-lead { max-width: 58ch; margin: 0; color: var(--muted); font-size: clamp(14px, 1.22vw, 18px); line-height: 1.6; }
.case-facts { display: flex; flex-wrap: wrap; gap: 12px 26px; margin: 20px 0; }
.case-facts dt { margin-bottom: 4px; color: var(--muted); font: 11px var(--mono); }
.case-facts dd { margin: 0; color: var(--text); font-size: 13px; }
.case-links { display: flex; flex-wrap: wrap; gap: 8px; }
.case-links a { padding: 9px 13px; border: 1px solid var(--border); border-radius: 4px; background: var(--panel); color: var(--accent); font: 12px var(--mono); text-decoration: none; }
.case-links .primary-link { border-color: #698b56; background: #233621; }
.case-links a:hover { border-color: var(--accent); }
.case-preview { min-width: 0; margin: 0; overflow: hidden; border: 1px solid var(--border); border-radius: 8px; background: var(--panel); }
.case-preview img { display: block; width: 100%; aspect-ratio: 1.65; object-fit: cover; object-position: top; }
.case-preview figcaption { padding: 10px 12px; color: var(--muted); font: 11px/1.5 var(--mono); border-top: 1px solid var(--border); }
.case-mark { display: grid; min-height: 205px; place-items: center; background: radial-gradient(ellipse, #303f22, #111b12 72%); }
.case-mark img { width: 114px; height: 114px; border-radius: 20%; aspect-ratio: 1; }
.case-layout { display: grid; grid-template-columns: minmax(0, 1fr) 175px; gap: clamp(18px, 3vw, 46px); align-items: start; border-top: 1px solid var(--border); }
.case-story { grid-column: 1; grid-row: 1; min-width: 0; }
.case-outline { position: sticky; top: 16px; grid-column: 2; grid-row: 1; margin-top: 21px; padding: 13px 10px; border-left: 1px solid var(--border); }
.case-outline p { color: var(--accent); padding-inline: 8px; margin: 0 0 10px; font: 11px var(--mono); }
.case-outline ul { display: grid; gap: 2px; padding: 0; margin: 0; list-style: none; }
.case-outline button { display: block; width: 100%; padding: 6px 8px; border: 0; border-radius: 4px; background: transparent; color: var(--muted); text-align: left; font-size: 13px; cursor: pointer; }
.case-outline button:hover { color: var(--text); background: var(--panel); }
.case-story section { scroll-margin-block-start: 18px; padding: clamp(22px, 3vw, 40px) 0; border-bottom: 1px solid var(--border); outline: none; }
.case-story section:focus-visible { box-shadow: inset 0 2px var(--accent); }
.case-story h2 { margin: 0 0 14px; font-size: clamp(1.38rem, 2.45vw, 2.13rem); line-height: 1.2; letter-spacing: -.035em; }
.case-story h3 { margin: 20px 0 6px; font-size: 15px; font-weight: 700; }
.case-story p { margin: 0; max-width: 75ch; color: var(--muted); font-size: 14px; line-height: 1.7; }
.architecture-flow { display: grid; grid-auto-columns: minmax(0, 1fr); grid-auto-flow: column; gap: 9px; margin: 0; padding: 0; list-style: none; }
.architecture-flow li { min-width: 0; padding: 12px; border: 1px solid var(--border); border-radius: 5px; background: var(--panel); }
.architecture-flow strong { display: block; margin-bottom: 5px; color: var(--accent); font: 700 12px/1.4 var(--mono); }
.architecture-flow p { font-size: 12px; line-height: 1.55; }
.implementation { display: grid; gap: 16px; margin: 0; padding-inline-start: 23px; }
.implementation li::marker { color: var(--accent); font-family: var(--mono); }
.implementation li { padding-inline-start: 5px; }
.implementation h3 { margin-top: 0; }
.technology-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; margin: 0; }
.technology-grid > div { padding: 13px; border: 1px solid var(--border); border-radius: 5px; background: var(--panel); }
.technology-grid dt { color: var(--text); font-size: 14px; font-weight: 680; }
.technology-grid dd { margin: 6px 0 0; }
.technology-grid p { font-size: 12px; line-height: 1.55; }
.technology-grid ul { display: flex; flex-wrap: wrap; gap: 5px; margin: 10px 0 0; padding: 0; list-style: none; }
.technology-grid li { border: 1px solid #3b5541; border-radius: 4px; padding: 4px 6px; color: #c9dcc9; font: 11px/1.25 var(--mono); }
@media (max-width: 1070px) {
  .case-layout { grid-template-columns: minmax(0, 1fr) 145px; }
  .architecture-flow { grid-auto-flow: row; grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 850px) {
  .case-layout { grid-template-columns: 1fr; gap: 0; }
  .case-story { grid-row: 2; }
  .case-outline { position: static; grid-column: 1; margin-top: 0; padding: 12px 0; border-left: 0; border-bottom: 1px solid var(--border); }
  .case-outline p { padding: 0; margin-bottom: 5px; }
  .case-outline ul { display: flex; flex-wrap: wrap; gap: 4px; }
  .case-outline button { border: 1px solid var(--border); padding: 5px 7px; font-size: 11px; }
}
@media (max-width: 650px) {
  .case-hero.has-preview { grid-template-columns: 1fr; }
  .case-mark { min-height: 135px; }
  .case-mark img { width: 86px; height: 86px; }
  .technology-grid { grid-template-columns: 1fr; }
}
</style>
