<template>
  <section class="desktop" aria-label="Ordinateur de Nathan">
    <header class="system-bar">
      <div class="system-name"><span class="system-icon" aria-hidden="true">&gt;_</span> NATHAN<span class="system-extension">.OS</span></div>
      <span class="session"><i aria-hidden="true" /> Session locale</span>
      <button class="leave" type="button" @click="emit('exit')">← Retour à la cave <kbd>Échap</kbd></button>
    </header>

    <div class="desktop-grid">
      <aside class="directory">
        <nav class="directory-nav" aria-label="Espace de travail">
          <button type="button" :aria-current="view === 'projects' ? 'page' : undefined" @click="show('projects')">
            <span class="nav-icon" aria-hidden="true">▤</span> Projets
          </button>
          <button type="button" :aria-current="view === 'profile' ? 'page' : undefined" @click="show('profile')">
            <span class="nav-icon" aria-hidden="true">◎</span> Mon CV
          </button>
          <button type="button" :aria-current="view === 'console' ? 'page' : undefined" @click="show('console')">
            <span class="nav-icon" aria-hidden="true">›_</span> Console <kbd class="keyboard-shortcut">Ctrl K</kbd>
          </button>
        </nav>
        <a class="source-profile" :href="github" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
      </aside>

      <main v-if="view !== 'console'" ref="workspace" class="workspace" tabindex="-1">
        <template v-if="view === 'projects' && !selected">
          <div class="page-heading">
            <span class="path">~/projets</span>
            <h1>Projets<span class="heading-dot">.</span></h1>
            <p>Applications personnelles et développement en stage.</p>
          </div>
          <div class="project-grid">
            <article v-for="project in projects" :key="project.id" class="project-card" :class="project.id">
              <button class="project-cover" type="button" :aria-label="`Fiche ${project.name}`" @click="openProject(project)">
                <img v-if="project.image" :src="`${base}projects/${project.image}`" alt="" width="256" height="135">
                <span v-else class="stage-flow" aria-hidden="true"><span>Devoir</span><i>→</i><span>Rendu</span><i>→</i><span>Note</span></span>
              </button>
              <div class="project-copy">
                <span class="project-category">{{ project.category }}</span>
                <h2><button type="button" @click="openProject(project)">{{ project.name }}</button></h2>
                <p>{{ project.summary }}</p>
                <div class="card-actions">
                  <button type="button" :aria-label="`Lire l’étude de cas de ${project.name}`" @click="openProject(project)">Lire l’étude de cas →</button>
                  <a :href="project.url" target="_blank" rel="noopener noreferrer">{{ project.link }} <span aria-hidden="true">↗</span></a>
                </div>
              </div>
            </article>
          </div>
        </template>

        <template v-else-if="view === 'projects' && selected">
          <div class="case-wrapper">
            <button class="back-link" type="button" @click="show('projects')">← Tous les projets</button>
            <ProjectCaseStudy :key="selected.id" :project="selected" :section="selectedSection" />
          </div>
        </template>

        <template v-else-if="view === 'profile'">
          <div class="page-heading profile-heading">
            <span class="path">~/whoami</span>
            <h1>{{ profile.name }}<span class="heading-dot">.</span></h1>
            <div class="profile-role">{{ profile.role }} <span>{{ profile.location }}</span></div>
            <p>{{ profile.summary }}</p>
            <p class="objective">{{ profile.objective }}</p>
          </div>
          <div class="cv">
            <section id="experience">
              <h2>Expérience</h2>
              <div class="cv-item">
                <span class="period">{{ profile.experience.period }}</span>
                <div>
                  <h3>{{ profile.experience.title }} · {{ profile.experience.organization }}</h3>
                  <p>{{ profile.experience.detail }}</p>
                  <button v-if="stageProject" class="text-button" type="button" @click="openProject(stageProject)">Voir le projet de stage →</button>
                </div>
              </div>
            </section>
            <section id="formation">
              <h2>Formation</h2>
              <div v-for="item in profile.education" :key="item.title" class="cv-item">
                <span class="period">{{ item.period }}</span><div><h3>{{ item.title }}</h3><p>{{ item.detail }}</p></div>
              </div>
            </section>
            <section id="competences" tabindex="-1">
              <h2>Compétences</h2>
              <dl class="skills"><div v-for="skill in profile.skills" :key="skill.area"><dt>{{ skill.area }}</dt><dd>{{ skill.tools }}</dd></div></dl>
            </section>
            <section>
              <h2>Autres travaux</h2>
              <div v-for="item in profile.otherWork" :key="item.title" class="cv-item"><div><h3>{{ item.title }}</h3><p>{{ item.detail }}</p></div></div>
            </section>
            <section><h2>Langues</h2><p>{{ profile.languages }}</p></section>
          </div>
        </template>
      </main>

      <TerminalConsole v-show="view === 'console'" ref="consolePage" @open-project="openProject"
        @show-profile="showProfile" @exit="emit('exit')" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { github, profile, projects, type Project, type ProjectSection } from '~/data/portfolio'

type View = 'projects' | 'profile' | 'console'

const emit = defineEmits<{ exit: [] }>()
const base = useRuntimeConfig().app.baseURL
const view = ref<View>('projects')
const selected = ref<Project | null>(null)
const selectedSection = ref<ProjectSection>()
const workspace = ref<HTMLElement | null>(null)
const consolePage = ref<{ focus: () => void } | null>(null)
const stageProject = projects.find(project => project.id === 'stage')

function show(next: View) {
  view.value = next
  selected.value = null
  selectedSection.value = undefined
  void nextTick(() => {
    if (next === 'console') {
      consolePage.value?.focus()
    } else if (workspace.value && !selectedSection.value) {
      workspace.value.scrollTop = 0
      workspace.value.focus({ preventScroll: true })
    }
  })
}

function openProject(project: Project, section?: ProjectSection) {
  show('projects')
  selected.value = project
  selectedSection.value = section
}

function showProfile(skills?: boolean) {
  show('profile')
  if (skills) {
    void nextTick(() => {
      const section = workspace.value?.querySelector<HTMLElement>('#competences')
      section?.focus({ preventScroll: true })
      section?.scrollIntoView({ block: 'start' })
    })
  }
}

function onShortcut(event: KeyboardEvent) {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    show('console')
  }
}

onMounted(() => {
  workspace.value?.focus({ preventScroll: true })
  window.addEventListener('keydown', onShortcut)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onShortcut))
</script>
<style scoped>
.desktop {
  --surface: #0c1511;
  --panel: #111d16;
  --border: #2a3c30;
  --accent: #b7ee94;
  --text: #edf2e8;
  --muted: #a4b4a8;
  --mono: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  position: fixed;
  inset: 0;
  z-index: 20;
  display: grid;
  grid-template-rows: 61px minmax(0, 1fr);
  overflow: hidden;
  background: radial-gradient(ellipse at 42% 0%, #142419, transparent 53%), #080e0b;
  color: var(--text);
  font-family: system-ui, sans-serif;
}
.desktop button, .desktop input { font: inherit; }
.desktop :is(button, a, input):focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.system-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 clamp(14px, 3vw, 42px);
  border-bottom: 1px solid var(--border);
  background: #0d1712;
  font-family: var(--mono);
}
.system-name { display: flex; align-items: center; gap: 9px; font-size: 15px; font-weight: 750; letter-spacing: .06em; white-space: nowrap; }
.system-icon { display: grid; width: 31px; height: 28px; place-items: center; border: 1px solid #6f935c; border-radius: 4px; background: #293d22; color: var(--accent); }
.system-extension { color: var(--accent); margin-left: -8px; }
.session { display: flex; align-items: center; gap: 7px; color: var(--muted); font-size: 11px; }
.session i { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 10px #b7ee9450; }
.system-bar .leave { margin-left: auto; border: 1px solid var(--border); border-radius: 4px; padding: 7px 10px; background: #131f17; color: var(--text); font-size: 11px; cursor: pointer; white-space: nowrap; }
.leave:hover { border-color: var(--accent); }
.leave kbd { margin-left: 9px; color: var(--muted); font: inherit; }
.desktop-grid { display: grid; grid-template-columns: 168px minmax(0, 1fr); min-height: 0; }
.directory { display: flex; flex-direction: column; min-width: 0; padding: 24px 12px; border-right: 1px solid var(--border); background: #0d1712c4; }
.directory-nav { display: grid; gap: 5px; }
.directory-nav button, .source-profile { display: flex; align-items: center; gap: 11px; min-height: 37px; border: 1px solid transparent; border-radius: 4px; padding: 0 10px; background: transparent; color: var(--muted); text-decoration: none; text-align: left; font-size: 13px; white-space: nowrap; cursor: pointer; }
.directory-nav button:hover, .source-profile:hover { color: var(--text); background: #19271e; }
.directory-nav button[aria-current] { border-color: #3d5842; background: #203327; color: var(--text); }
.nav-icon { display: inline-block; width: 16px; color: var(--accent); font-family: var(--mono); font-size: 16px; }
.keyboard-shortcut { margin-left: auto; font: 9px var(--mono); color: var(--muted); }
.source-profile { justify-content: space-between; margin-top: auto; }
.workspace { min-width: 0; overflow: auto; overscroll-behavior: contain; scrollbar-color: #49624d transparent; padding: clamp(24px, 4vw, 52px) clamp(20px, 4vw, 54px); outline: none; }
.page-heading { max-width: 760px; margin-bottom: 26px; }
.path { color: var(--accent); font: 11px var(--mono); letter-spacing: .07em; }
.page-heading h1 { margin: 5px 0 10px; font-size: clamp(2.4rem, 5vw, 5rem); font-weight: 740; line-height: .96; letter-spacing: -.077em; overflow-wrap: anywhere; }
.heading-dot { color: var(--accent); }
.page-heading p { max-width: 56ch; margin: 0; color: var(--muted); font-size: 14px; line-height: 1.6; }
.project-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; max-width: 1050px; }
.project-card { display: flex; min-width: 0; flex-direction: column; border: 1px solid var(--border); border-radius: 7px; overflow: hidden; background: var(--panel); }
.project-card:focus-within, .project-card:hover { border-color: #5e795c; }
.project-cover { position: relative; display: grid; grid-template-rows: minmax(0, 1fr); width: 100%; height: clamp(82px, 9.8vw, 145px); place-items: center; border: 0; border-bottom: 1px solid var(--border); padding: 0; overflow: hidden; cursor: pointer; }
.project-cover:focus-visible { outline-offset: -3px !important; }
.project-cover img { position: relative; display: block; width: auto; height: 72%; max-width: 100%; object-fit: contain; transition: transform .24s; }
.project-cover:hover img { transform: scale(1.07); }
.spot .project-cover { background: radial-gradient(ellipse, #313d1b, #121b0f 74%); }
.spot .project-cover img { border-radius: 21%; }
.riftdata .project-cover { background: radial-gradient(ellipse, #35284d, #160f22 76%); }
.rankpulse .project-cover { background: radial-gradient(ellipse, #473036, #21181b 76%); }
.rankpulse .project-cover img { width: 82%; height: auto; max-height: 90%; border: 1px solid #96616d5c; border-radius: 5px; object-fit: cover; }
.stage .project-cover { background: radial-gradient(ellipse, #283c37, #10211c 77%); }
.stage-flow { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; padding: 8px; gap: 5px; font: clamp(8px, .87vw, 11px) var(--mono); }
.stage-flow span { border: 1px solid #507468; border-radius: 4px; padding: 5px 6px; color: #d3eee3; background: #21382e; }
.stage-flow i { color: #90b4a7; font-style: normal; }
.project-copy { flex: 1; display: flex; flex-direction: column; padding: 13px 15px 15px; }
.project-category { color: var(--muted); font: 10px var(--mono); line-height: 1.4; }
.project-copy h2 { margin: 6px 0 4px; font-size: clamp(1.15rem, 2vw, 1.65rem); line-height: 1.15; letter-spacing: -.035em; }
.project-copy h2 button, .text-button, .back-link { border: 0; padding: 0; color: inherit; background: transparent; text-align: left; cursor: pointer; }
.project-copy h2 button:hover { color: var(--accent); }
.project-copy p { margin: 0 0 13px; color: var(--muted); font-size: 12px; line-height: 1.5; }
.card-actions { display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 14px; margin-top: auto; }
.card-actions button, .card-actions a { padding: 0; border: 0; background: transparent; color: var(--accent); font: 11px var(--mono); text-align: left; text-decoration: none; cursor: pointer; }
.card-actions a { color: var(--muted); }
.card-actions button:hover, .card-actions a:hover, .text-button:hover { text-decoration: underline; }
.case-wrapper { max-width: 1330px; margin-inline: auto; }
.workspace .back-link { margin-bottom: 24px; color: var(--accent); font: 12px var(--mono); }
.cv section { border-top: 1px solid var(--border); padding: 18px 0; }
.cv h2 { font-size: 18px; margin: 0 0 14px; }
.profile-heading h1 { font-size: clamp(2.3rem, 4.7vw, 4.7rem); }
.profile-role { display: flex; align-items: baseline; flex-wrap: wrap; gap: 3px 14px; margin: 0 0 12px; color: var(--accent); font-size: 14px; }
.profile-role span { color: var(--muted); font: 11px var(--mono); }
.page-heading .objective { margin-top: 9px; color: var(--accent); font: 11px/1.5 var(--mono); }
.cv { color: var(--text); max-width: 800px; }
.cv-item { display: flex; flex-wrap: wrap; gap: 4px 16px; margin: 12px 0; }
.cv-item > div { flex: 1 1 230px; }
.period { flex: 0 0 113px; color: var(--accent); font: 11px/1.8 var(--mono); }
.cv h3, .skills dt { margin: 0 0 3px; font-size: 14px; font-weight: 650; }
.cv p, .skills dd { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.55; }
.cv .text-button { margin-top: 7px; color: var(--accent); font: 11px var(--mono); }
.skills { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 0; }
@media (max-width: 1050px) {
  .desktop-grid { grid-template-columns: 126px minmax(0, 1fr); }
  .keyboard-shortcut { display: none; }
  .workspace { padding-inline: 21px; }
  .directory { padding-inline: 8px; }
}
@media (max-width: 760px) {
  .desktop { grid-template-rows: 52px minmax(0, 1fr); }
  .desktop-grid { grid-template-columns: 1fr; grid-template-rows: auto minmax(0, 1fr); }
  .directory { flex-direction: row; justify-content: space-between; gap: 5px; padding: 6px 9px; border-right: 0; border-bottom: 1px solid var(--border); }
  .directory-nav { display: flex; gap: 3px; }
  .directory-nav button, .source-profile { min-height: 33px; gap: 4px; padding: 0 6px; font-size: 11px; }
  .source-profile { align-self: center; margin: 0; }
  .workspace { padding: 22px 14px 28px; }
  .page-heading { margin-bottom: 18px; }
  .project-grid { gap: 8px; }
  .project-copy { padding: 9px 10px 11px; }
  .project-cover { height: 82px; }
  .project-copy p { font-size: 11px; margin-bottom: 11px; }
  .card-actions button, .card-actions a { font-size: 10px; }
  .stage-flow span { padding: 4px; }
  .session, .leave kbd { display: none; }
}
@media (max-width: 365px) {
  .stage-flow { gap: 3px; }
  .skills { grid-template-columns: 1fr; }
  .system-bar { gap: 7px; }
}
@media (prefers-reduced-motion: reduce) { .project-cover img { transition: none; } }
</style>
