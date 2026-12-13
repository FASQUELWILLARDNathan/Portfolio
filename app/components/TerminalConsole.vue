<template>
  <section class="console-page" aria-labelledby="console-title">
    <header class="console-heading">
      <p>~/console</p>
      <h1 id="console-title">Console<span>.</span></h1>
      <p>Recherche dans les dossiers du portfolio par technologie, fonctionnalité ou mot-clé.</p>
    </header>

    <div class="terminal-panel">
      <div class="terminal-bar">
        <span><b aria-hidden="true">›_</b> Archives locales</span>
        <button type="button" @click="run('help')">Aide</button>
      </div>
      <div ref="logEl" class="terminal-log" role="log" aria-label="Sortie de la console">
        <div v-for="(entry, index) in entries" :key="index" class="entry" :class="entry.kind">
          <div class="entry-text"><span v-if="entry.kind === 'command'" aria-hidden="true">❯ </span>{{ entry.text }}</div>
          <button v-for="action in entry.actions" :key="`${action.project.id}/${action.section ?? ''}`"
            class="result-link" type="button" @click="emit('openProject', action.project, action.section)">
            {{ action.label }} <span aria-hidden="true">→</span>
          </button>
          <a v-if="entry.link" :href="entry.link.href" target="_blank" rel="noopener noreferrer">{{ entry.link.label }} ↗</a>
        </div>
      </div>
      <form class="terminal-form" @submit.prevent="run(command)">
        <label for="archive-command"><span aria-hidden="true">❯</span><span class="sr-only">Commande du terminal</span></label>
        <input id="archive-command" ref="inputEl" v-model="command" placeholder="find PostgreSQL" autocomplete="off"
          autocapitalize="off" spellcheck="false" maxlength="160" @keydown.up.prevent="recall(-1)"
          @keydown.down.prevent="recall(1)" @keydown.tab="complete">
        <button type="submit" aria-label="Exécuter la commande">↵</button>
      </form>
    </div>

    <div class="examples" aria-label="Exemples de commandes">
      <button v-for="example in examples" :key="example.command" type="button" @click="run(example.command)">
        <code>{{ example.command }}</code><span>{{ example.description }}</span>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { github, profile, projects, type Project, type ProjectSection } from '~/data/portfolio'

type Action = { label: string, project: Project, section?: ProjectSection }
type Entry = {
  kind: 'command' | 'output' | 'error',
  text: string,
  actions?: Action[],
  link?: { label: string, href: string },
}

const emit = defineEmits<{
  openProject: [project: Project, section?: ProjectSection]
  showProfile: [skills?: boolean]
  exit: []
}>()
const logEl = ref<HTMLElement | null>(null)
const inputEl = ref<HTMLInputElement | null>(null)
const command = ref('')
const entries = ref<Entry[]>([
  { kind: 'output', text: 'Essaie find PostgreSQL pour retrouver les projets qui l’utilisent.' },
])
const history: string[] = []
let historyIndex = 0
const examples = [
  { command: 'find PostgreSQL', description: 'Chercher dans les projets' },
  { command: 'stack riftdata', description: 'Afficher une stack complète' },
  { command: 'why rankpulse', description: 'Lire la motivation d’un projet' },
]
const commands = [
  { name: 'find', usage: 'find <mot-clé>', detail: 'Chercher dans les fiches' },
  { name: 'open', usage: 'open <projet>', detail: 'Ouvrir une étude de cas' },
  { name: 'why', usage: 'why <projet>', detail: 'Lire la problématique et la motivation' },
  { name: 'how', usage: 'how <projet>', detail: 'Résumer les étapes de réalisation' },
  { name: 'stack', usage: 'stack <projet>', detail: 'Lister les technologies par domaine' },
  { name: 'url', usage: 'url <projet>', detail: 'Retrouver le lien public' },
  { name: 'projects', usage: 'projects', detail: 'Lister les projets' },
  { name: 'whoami', usage: 'whoami', detail: 'Ouvrir le CV' },
  { name: 'skills', usage: 'skills', detail: 'Ouvrir les compétences du CV' },
  { name: 'contact', usage: 'contact', detail: 'Retrouver le profil GitHub' },
  { name: 'clear', usage: 'clear', detail: 'Effacer la sortie' },
  { name: 'exit', usage: 'exit', detail: 'Retourner à la cave' },
  { name: 'help', usage: 'help', detail: 'Afficher cette aide' },
]

function normalize(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

function findProject(name: string) {
  return projects.find(project => project.id === name || normalize(project.name) === name)
}

function write(text: string, options: Pick<Entry, 'actions' | 'link'> = {}) {
  entries.value.push({ kind: 'output', text, ...options })
}

function search(query: string) {
  const tokenize = (value: string) => normalize(value).match(/[\p{L}\p{N}]+(?:[.+#-][\p{L}\p{N}]+)*[+#]*/gu) ?? []
  const words = tokenize(query)
  const match = (fields: string[]) => {
    const tokens = tokenize(fields.join(' '))
    return words.length > 0 && words.every(word => tokens.some(token => token === word || (word.length >= 4 && token.startsWith(word))))
  }
  const found: Action[] = []
  for (const project of projects) {
    const stack = project.technologies.flatMap(group => [group.area, ...group.items, group.detail])
    const implementation = project.implementation.flatMap(step => [step.title, step.detail])
    const architecture = project.architecture.flatMap(node => [node.title, node.detail])
    if (match(stack)) found.push({ project, section: 'technologies', label: `${project.name} · Technologies` })
    else if (match(implementation)) found.push({ project, section: 'realisation', label: `${project.name} · Réalisation` })
    else if (match(architecture)) found.push({ project, section: 'architecture', label: `${project.name} · Architecture` })
    else if (match([project.problem, project.motivation])) found.push({ project, section: 'problematique', label: `${project.name} · Problématique` })
    else if (match([project.outcome, project.tradeoff])) found.push({ project, section: 'bilan', label: `${project.name} · Bilan` })
    else if (match([project.name, project.id, project.summary, project.detail, project.category])) found.push({ project, label: project.name })
  }
  write(found.length ? 'Dossiers correspondants' : 'Aucun dossier trouvé.', { actions: found })
}

function describeProject(action: string, project: Project) {
  if (action === 'why') {
    write(`${project.name}\n${project.problem}\n\n${project.motivation}`, {
      actions: [{ project, section: 'problematique', label: 'Lire la problématique' }],
    })
  } else if (action === 'how') {
    write(project.implementation.map(step => `· ${step.title}`).join('\n'), {
      actions: [{ project, section: 'realisation', label: 'Lire les étapes détaillées' }],
    })
  } else if (action === 'stack') {
    write(project.technologies.map(group => `${group.area} — ${group.items.join(', ')}`).join('\n'), {
      actions: [{ project, section: 'technologies', label: 'Voir le rôle de chaque technologie' }],
    })
  } else if (action === 'url') {
    write(project.name, { link: { label: project.link, href: project.url } })
  } else {
    emit('openProject', project)
  }
}

function execute(text: string) {
  const [action = '', ...params] = text.split(/\s+/)
  const query = params.join(' ')
  const project = findProject(query || action)
  switch (action) {
    case 'open':
    case 'stack':
    case 'why':
    case 'how':
    case 'url':
      if (project) describeProject(action, project)
      else write(`Projet introuvable. Essaie ${action} riftdata ou tape projects.`)
      return
    case 'find':
      if (query) search(query)
      else write('Saisis un mot à chercher. Exemple : find temps réel.')
      return
    case 'projects':
    case 'ls':
      write('Études de cas', { actions: projects.map(item => ({ project: item, label: item.name })) })
      return
    case 'whoami':
    case 'cv':
      write(`${profile.name} · ${profile.role}`)
      emit('showProfile')
      return
    case 'skills':
      emit('showProfile', true)
      return
    case 'contact':
      write('Profil de Nathan Fasquel Willard', { link: { label: 'GitHub', href: github } })
      return
    case 'exit':
      emit('exit')
      return
    case 'help':
      write(commands.map(item => `${item.usage.padEnd(17)} ${item.detail}`).join('\n'))
      return
  }
  if (project && !query) emit('openProject', project)
  else entries.value.push({ kind: 'error', text: 'Commande inconnue. Tape help ou essaie find <mot-clé>.' })
}

function run(value: string) {
  const raw = value.trim()
  if (!raw) return
  history.push(raw)
  if (history.length > 100) history.shift()
  historyIndex = history.length
  command.value = ''
  if (normalize(raw) === 'clear') {
    entries.value = []
  } else {
    entries.value.push({ kind: 'command', text: raw })
    execute(normalize(raw))
  }
  if (entries.value.length > 120) entries.value.splice(0, entries.value.length - 120)
  void nextTick(() => {
    if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
  })
}

function recall(direction: number) {
  historyIndex = Math.max(0, Math.min(history.length, historyIndex + direction))
  command.value = history[historyIndex] ?? ''
}

function complete(event: KeyboardEvent) {
  const text = normalize(command.value)
  if (!text) return
  const [verb = '', prefix = ''] = text.split(/\s+/, 2)
  const takesProject = ['open', 'stack', 'why', 'how', 'url'].includes(verb) && text.includes(' ')
  const options = takesProject
    ? projects.map(project => `${verb} ${project.id}`)
    : commands.map(item => item.name).concat(projects.map(project => project.id))
  const matches = options.filter(option => option.startsWith(takesProject ? `${verb} ${prefix}` : text))
  if (matches.length === 1 && matches[0] && matches[0] !== text) {
    event.preventDefault()
    command.value = matches[0]
  }
}

function focus() {
  inputEl.value?.focus({ preventScroll: true })
}

defineExpose({ focus })
</script>

<style scoped>
.console-page { display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: auto; overscroll-behavior: contain; padding: clamp(20px, 4vw, 52px); }
.console-heading, .terminal-panel, .examples { width: 100%; max-width: 900px; margin-inline: auto; }
.console-heading { margin-bottom: 18px; }
.console-heading p { margin: 0; color: var(--muted); font-size: 14px; line-height: 1.6; }
.console-heading p:first-child { color: var(--accent); font: 12px var(--mono); }
.console-heading h1 { margin: 5px 0 8px; font-size: clamp(2.4rem, 5vw, 4.7rem); letter-spacing: -.075em; line-height: 1; }
.console-heading h1 span { color: var(--accent); }
.terminal-panel { display: flex; flex-direction: column; flex: 1 0 265px; min-height: 0; border: 1px solid var(--border); border-radius: 7px; background: #0a110c; color: var(--text); font: 12px var(--mono); }
.terminal-bar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 13px; border-bottom: 1px solid var(--border); background: var(--panel); }
.terminal-bar b, .terminal-form label, .entry.command { color: var(--accent); }
.terminal-bar b { margin-right: 4px; }
.terminal-bar button, .terminal-form button { padding: 5px 9px; border: 1px solid var(--border); border-radius: 4px; background: #19291c; color: var(--accent); cursor: pointer; }
.terminal-log { flex: 1 1 0; min-height: 0; overflow: auto; overscroll-behavior: contain; color: var(--muted); scrollbar-color: #49624d transparent; padding: 13px; line-height: 1.65; }
.entry { margin: 0 0 11px; }
.entry.command { margin-bottom: 4px; }
.entry.error { color: #efb997; }
.entry-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.result-link, .entry a { display: block; color: var(--accent); margin: 3px 0; padding: 2px 0; border: 0; background: transparent; text-align: left; text-decoration: none; cursor: pointer; }
.result-link:hover, .entry a:hover { text-decoration: underline; }
.terminal-form { display: flex; align-items: center; gap: 8px; padding: 9px 13px; border-top: 1px solid var(--border); }
.terminal-form input { width: 100%; min-width: 0; padding: 6px; border: 1px solid #3b5541; border-radius: 4px; color: var(--text); background: #111d14; }
.terminal-form input::placeholder { color: var(--muted); }
.examples { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; margin-top: 10px; }
.examples button { min-width: 0; display: grid; gap: 5px; padding: 8px 10px; border: 1px solid var(--border); border-radius: 4px; color: var(--muted); background: var(--panel); text-align: left; cursor: pointer; }
.examples button:hover { border-color: var(--accent); }
.examples code { color: var(--accent); font: 12px var(--mono); overflow-wrap: anywhere; }
.examples button span { font-size: 11px; }
@media (max-width: 600px) {
  .console-page { padding: 18px 13px; }
  .examples button { padding: 7px; }
  .examples code { font-size: 10px; }
  .terminal-form input { font-size: 16px; }
}
</style>
