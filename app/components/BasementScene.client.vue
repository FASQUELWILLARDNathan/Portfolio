<template>
  <div ref="root" class="basement" :class="{ 'reduced-motion': reducedMotion }">
    <div :inert="terminalActive">
      <canvas ref="canvasEl" class="world" aria-label="Cave 3D et ordinateur rétro" @click="onScreenClick" />
      <div class="vignette" aria-hidden="true" />
      <div class="hud">
        <span><i aria-hidden="true" /> FORGOTTEN BASEMENT</span>
        <span v-if="sceneStatus === 'ready' && !reducedMotion">{{ Math.round(progress * 100) }}% CONNEXION</span>
      </div>
      <div v-if="progress < .31" class="intro" :style="{ opacity: 1 - progress / .31 }">
        <h1>THE<br>TERMINAL<span>_</span></h1>
        <p>Le portfolio de Nathan Fasquel Willard</p>
        <button v-if="sceneStatus === 'ready'" type="button" class="scene-button" @click="approachDesk">
          {{ reducedMotion ? 'Ouvrir le terminal' : 'S’approcher du bureau' }} <span aria-hidden="true">{{ reducedMotion ? '↵' : '↓' }}</span>
        </button>
      </div>
      <div v-if="sceneStatus === 'loading'" class="hint" role="status">CHARGEMENT DE LA CAVE…</div>
      <div v-else-if="sceneStatus === 'error'" class="hint scene-error" role="alert">
        <p>La cave 3D est indisponible.</p>
        <button type="button" class="scene-button" @click="loadBasement">Réessayer</button>
        <button type="button" class="scene-button" @click="enterTerminal">Ouvrir le terminal</button>
      </div>
      <div v-else-if="progress >= .60 && progress < .90" class="enter-prompt">
        <button type="button" class="scene-button" @click="enterTerminal">Entrer dans l’ordinateur <span aria-hidden="true">↵</span></button>
      </div>
      <div class="glass" :style="{ opacity: glassOpacity }" aria-hidden="true" />
    </div>
    <TerminalDesktop v-if="terminalActive" @exit="leaveTerminal" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, nextTick, onMounted, onBeforeUnmount } from 'vue'
import * as THREE from 'three'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import gsap from 'gsap'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const root = ref<HTMLElement | null>(null)
const canvasEl = ref<HTMLCanvasElement | null>(null)
const progress = ref(0)
const displayedProgress = ref(0)
const inside = ref(false)
const directEntry = ref(false)
const terminalActive = computed(() => inside.value || directEntry.value)
const reducedMotion = ref(false)
const sceneStatus = ref<'loading' | 'ready' | 'error'>('loading')
const modelUrl = `${useRuntimeConfig().app.baseURL}models/forgotten-basement.glb`
const glassOpacity = computed(() => THREE.MathUtils.smoothstep(displayedProgress.value, .928, .998))
const seatedProgress = .79

type CameraPose = {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
  fov: number
}

let scene: THREE.Scene | undefined
let model: THREE.Group | undefined
let camera: THREE.PerspectiveCamera | undefined
let renderer: THREE.WebGLRenderer | undefined
let cameraRoute: { positions: THREE.CatmullRomCurve3, poses: [CameraPose, CameraPose, CameraPose], portal: CameraPose } | undefined
let screenMesh: THREE.Mesh | undefined
let screenCanvas: HTMLCanvasElement | undefined
let screenTexture: THREE.CanvasTexture | undefined
let originalScreenMaterial: THREE.Material | THREE.Material[] | undefined
let trigger: ScrollTrigger | undefined
let frame = 0
let previousFrameTime = 0
let cameraProgress = 0
let blinkTimer = 0
let cursorVisible = true
let destroyed = false
let leaving = false
let lastScreenProgress = -1

function scrollToProgress(value: number) {
  const element = root.value
  if (!element) return
  const top = window.scrollY + element.getBoundingClientRect().top
  window.scrollTo({ top: top + Math.max(0, element.offsetHeight - window.innerHeight) * value, behavior: 'smooth' })
}

function approachDesk() {
  if (reducedMotion.value) enterTerminal()
  else scrollToProgress(seatedProgress)
}

function enterTerminal() {
  if (reducedMotion.value || sceneStatus.value !== 'ready') {
    directEntry.value = true
    return
  }
  leaving = false
  scrollToProgress(1)
}

function leaveTerminal() {
  if (directEntry.value) {
    directEntry.value = false
    return
  }
  inside.value = false
  leaving = true
  scrollToProgress(seatedProgress)
}

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && terminalActive.value) leaveTerminal()
}

function onScreenClick(event: MouseEvent) {
  if (!camera || !screenMesh || !canvasEl.value || progress.value < .60 || terminalActive.value) return
  const bounds = canvasEl.value.getBoundingClientRect()
  const pointer = new THREE.Vector2(
    (event.clientX - bounds.left) / bounds.width * 2 - 1,
    1 - (event.clientY - bounds.top) / bounds.height * 2,
  )
  const ray = new THREE.Raycaster()
  ray.setFromCamera(pointer, camera)
  if (ray.intersectObject(screenMesh).length) enterTerminal()
}

function paintCRT(percent: number) {
  if (!screenCanvas || !screenTexture) return
  const ctx = screenCanvas.getContext('2d')
  if (!ctx) return
  const { width, height } = screenCanvas
  const glow = ctx.createRadialGradient(width / 2, height / 2, 20, width / 2, height / 2, width * .62)
  glow.addColorStop(0, '#142b1c')
  glow.addColorStop(1, '#06110b')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)
  ctx.fillStyle = '#b4efaa'
  ctx.textBaseline = 'top'
  ctx.font = 'bold 53px monospace'
  ctx.fillText('NATHAN.OS', 64, 87)
  ctx.font = '24px monospace'
  ctx.fillStyle = '#8bc68b'
  ctx.fillText('> ARCHIVES DU PORTFOLIO', 66, 161)
  ctx.fillText(`  CONNEXION AU TERMINAL  ${percent}%`, 66, 240)
  ctx.fillStyle = '#294c32'
  ctx.fillRect(66, 286, 636, 10)
  ctx.fillStyle = '#94d998'
  ctx.fillRect(66, 286, 636 * percent / 100, 10)
  ctx.font = '29px monospace'
  ctx.fillText(percent >= 70 ? 'ENTRER DANS LE TERMINAL' : 'EN ATTENTE DE CONNEXION', 66, 392)
  if (cursorVisible) ctx.fillRect(67, 457, 15, 27)
  ctx.fillStyle = '#01080440'
  for (let y = 0; y < height; y += 5) ctx.fillRect(0, y, width, 1)
  screenTexture.needsUpdate = true
}

function getCamera(cameras: THREE.Camera[], name: string) {
  const preset = cameras.find(candidate => candidate.name === name)
  if (!(preset instanceof THREE.PerspectiveCamera)) {
    throw new Error(`Camera ${name} is missing from Forgotten Basement`)
  }
  return preset
}

function cameraPose(preset: THREE.PerspectiveCamera): CameraPose {
  return {
    position: preset.getWorldPosition(new THREE.Vector3()),
    quaternion: preset.getWorldQuaternion(new THREE.Quaternion()),
    fov: preset.fov
  }
}

function screenPose(screen: THREE.Mesh, seated: CameraPose): CameraPose {
  screen.geometry.computeBoundingBox()
  const center = screen.localToWorld(screen.geometry.boundingBox!.getCenter(new THREE.Vector3()))
  const normal = new THREE.Vector3(0, 0, 1).transformDirection(screen.matrixWorld)
  if (normal.dot(seated.position.clone().sub(center)) < 0) normal.negate()
  const position = center.clone().addScaledVector(normal, .115)
  const aim = new THREE.Matrix4().lookAt(position, center, new THREE.Vector3(0, 1, 0))
  return { position, quaternion: new THREE.Quaternion().setFromRotationMatrix(aim), fov: seated.fov }
}

function lightBasement(room: THREE.Group) {
  const practicals = new Map([
    ['Rack | back spill', .76],
    ['CRT phosphor spill', 3.7],
    ['Desk tungsten', .24],
  ])
  room.traverse(object => {
    if (object instanceof THREE.Mesh) {
      const materials: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material]
      object.castShadow = object.receiveShadow = materials.every(material => !material.transparent)
      for (const material of materials) {
        if (material instanceof THREE.MeshStandardMaterial && /\btube(?:[_ ]dim)?\b/i.test(material.name)) {
          material.emissiveIntensity = 0
        }
      }
    }
    if (object instanceof THREE.Light) {
      const power = practicals.get(object.name.replaceAll('_', ' '))
      if (power === undefined) {
        object.visible = false
      } else {
        object.intensity *= power
      }
    }
  })

  const rackSpill = new THREE.SpotLight(0x5ca6b7, 2.8, 8, 1.12, .9, 2)
  rackSpill.position.set(1.71, 1.67, -3.03)
  rackSpill.target.position.set(-.84, .89, -2.91)
  rackSpill.castShadow = true
  rackSpill.shadow.mapSize.set(1024, 1024)
  rackSpill.shadow.normalBias = .018
  const rackBounce = new THREE.PointLight(0x5b8590, .95, 10, 2)
  rackBounce.position.set(1.71, 1.67, -3.09)
  room.add(rackSpill, rackSpill.target, rackBounce)
}

function createRenderer(canvas: HTMLCanvasElement) {
  const webgl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  webgl.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  webgl.toneMapping = THREE.AgXToneMapping
  webgl.toneMappingExposure = 1.26
  webgl.shadowMap.enabled = true
  webgl.shadowMap.type = THREE.PCFShadowMap
  webgl.shadowMap.autoUpdate = false
  return webgl
}

async function loadBasement() {
  if (!canvasEl.value || destroyed) return
  sceneStatus.value = 'loading'
  try {
    renderer ??= createRenderer(canvasEl.value)
    const gltf = await new GLTFLoader().loadAsync(modelUrl)
    if (destroyed) {
      disposeModel(gltf.scene)
      return
    }

    model = gltf.scene
    model.updateMatrixWorld(true)
    const entrance = getCamera(gltf.cameras, 'A_Entrance')
    const approach = getCamera(gltf.cameras, 'B_Approach')
    const seated = cameraPose(getCamera(gltf.cameras, 'C_Seated'))
    const screen = model.getObjectByName('CRT_Screen')
    if (!(screen instanceof THREE.Mesh) || !screen.geometry.getAttribute('uv')) {
      throw new Error('The Forgotten Basement CRT_Screen mesh is missing its UVs')
    }
    screenMesh = screen
    const poses: [CameraPose, CameraPose, CameraPose] = [cameraPose(entrance), cameraPose(approach), seated]
    cameraRoute = {
      poses,
      positions: new THREE.CatmullRomCurve3(poses.map(pose => pose.position)),
      portal: screenPose(screen, seated),
    }
    camera = new THREE.PerspectiveCamera(entrance.fov, 1, entrance.near, entrance.far)
    cameraProgress = reducedMotion.value ? seatedProgress : progress.value
    screenCanvas = document.createElement('canvas')
    screenCanvas.width = 768
    screenCanvas.height = 576
    screenTexture = new THREE.CanvasTexture(screenCanvas)
    screenTexture.colorSpace = THREE.SRGBColorSpace
    screenTexture.flipY = false
    originalScreenMaterial = screen.material
    screen.material = new THREE.MeshStandardMaterial({
      color: 0x111811,
      emissive: 0xffffff,
      emissiveMap: screenTexture,
      emissiveIntensity: 1.28,
      roughness: .36
    })

    lightBasement(model)
    scene = new THREE.Scene()
    scene.background = new THREE.Color(0x020503)
    scene.add(model)
    renderer.shadowMap.needsUpdate = true
    sceneStatus.value = 'ready'
    onResize()
    lastScreenProgress = -1
  } catch (error) {
    if (destroyed) return
    if (model) disposeModel(model, originalScreenMaterial)
    model = scene = camera = cameraRoute = screenMesh = undefined
    screenCanvas = screenTexture = originalScreenMaterial = undefined
    sceneStatus.value = 'error'
    console.error('Chargement de Forgotten Basement impossible', error)
  }
}

function requestRender() {
  if (!frame && scene && !destroyed) frame = requestAnimationFrame(renderFrame)
}

function renderFrame(now: number) {
  frame = 0
  if (!renderer || !scene || !camera || !cameraRoute) return
  const target = reducedMotion.value ? seatedProgress : progress.value
  const delta = previousFrameTime ? Math.min((now - previousFrameTime) / 1000, .05) : 1 / 60
  cameraProgress = Math.abs(cameraProgress - target) < .001
    ? target
    : THREE.MathUtils.damp(cameraProgress, target, 8, delta)
  const walkthrough = Math.min(1, cameraProgress / seatedProgress)
  const approachScreen = THREE.MathUtils.smoothstep(cameraProgress, seatedProgress, .985)
  cameraRoute.positions.getPoint(walkthrough, camera.position).lerp(cameraRoute.portal.position, approachScreen)
  const [entrance, approach, seated] = cameraRoute.poses
  const firstLeg = walkthrough <= .5
  const from = firstLeg ? entrance : approach
  const to = firstLeg ? approach : seated
  const blend = THREE.MathUtils.smoothstep(walkthrough * 2 - (firstLeg ? 0 : 1), 0, 1)
  camera.quaternion.slerpQuaternions(from.quaternion, to.quaternion, blend).slerp(cameraRoute.portal.quaternion, approachScreen)
  const fov = THREE.MathUtils.lerp(from.fov, to.fov, blend)
  const portraitScale = Math.max(1, 1.15 / camera.aspect)
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(portraitScale * Math.tan(THREE.MathUtils.degToRad(fov) / 2)))
  camera.updateProjectionMatrix()
  displayedProgress.value = cameraProgress
  const percent = Math.round(cameraProgress * 100)
  if (lastScreenProgress !== percent) {
    lastScreenProgress = percent
    paintCRT(percent)
  }
  if (target < .96) leaving = false
  inside.value = !reducedMotion.value && !leaving && target > .992 && cameraProgress > .992
  if (terminalActive.value) {
    previousFrameTime = 0
    return
  }
  renderer.render(scene, camera)

  previousFrameTime = cameraProgress === target ? 0 : now
  if (previousFrameTime) requestRender()
}

function onResize() {
  if (!renderer || !camera || !canvasEl.value) return
  const { clientWidth: width, clientHeight: height } = canvasEl.value
  if (!width || !height) return
  camera.aspect = width / height
  renderer.setSize(width, height, false)
  requestRender()
}

function disposeModel(root: THREE.Object3D, replaced?: THREE.Material | THREE.Material[]) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set(Array.isArray(replaced) ? replaced : replaced ? [replaced] : [])
  const textures = new Set<THREE.Texture>()
  const bitmaps = new Set<ImageBitmap>()
  root.traverse(object => {
    if (object instanceof THREE.Mesh) {
      geometries.add(object.geometry)
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material)
      }
    }
    if (object instanceof THREE.SpotLight) object.shadow.dispose()
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value instanceof THREE.Texture) textures.add(value)
    }
    material.dispose()
  }
  for (const texture of textures) {
    const image: unknown = texture.source.data
    if (typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap) bitmaps.add(image)
    texture.dispose()
  }
  for (const bitmap of bitmaps) bitmap.close()
}

onMounted(async () => {
  await nextTick()
  if (destroyed || !root.value || !canvasEl.value) return
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!reducedMotion.value) {
    gsap.registerPlugin(ScrollTrigger)
    trigger = ScrollTrigger.create({
      trigger: root.value,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => {
        progress.value = self.progress
        requestRender()
      },
    })
    progress.value = trigger.progress
  }
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onKey)
  blinkTimer = window.setInterval(() => {
    if (terminalActive.value || displayedProgress.value < .55 || reducedMotion.value || sceneStatus.value !== 'ready') return
    cursorVisible = !cursorVisible
    paintCRT(lastScreenProgress)
    requestRender()
  }, 560)
  void loadBasement()
})
onBeforeUnmount(() => {
  destroyed = true
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onKey)
  window.clearInterval(blinkTimer)
  trigger?.kill()
  cancelAnimationFrame(frame)
  if (model) disposeModel(model, originalScreenMaterial)
  renderer?.dispose()
})

</script>

<style scoped>
:global(body) { margin: 0; background: #020503; }
.basement { position: relative; height: 450vh; color: #e9eee6; font-family: system-ui, sans-serif; }
.basement.reduced-motion { height: 100vh; }
.world { position: fixed; inset: 0; width: 100%; height: 100%; display: block; }
.hud, .hint, .enter-prompt, .intro { font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace; }
.hud { position: fixed; z-index: 3; inset: 0 0 auto; display: flex; justify-content: space-between; gap: 14px; padding: 24px clamp(18px, 5vw, 76px); color: #b7c8b7; font-size: 11px; letter-spacing: .16em; pointer-events: none; }
.hud span:first-child { display: flex; align-items: center; gap: 9px; }
.hud i { width: 6px; height: 6px; border-radius: 50%; background: #b8ee9a; box-shadow: 0 0 13px #a0ef7d82; }
.vignette { position: fixed; inset: 0; z-index: 1; background: radial-gradient(ellipse at 56% 51%, transparent 42%, #0104038a 100%); pointer-events: none; }
.intro { position: fixed; z-index: 2; left: clamp(18px, 6vw, 100px); bottom: 11vh; pointer-events: none; }
.intro h1 { margin: 0; color: #eff3ea; font-family: system-ui, sans-serif; font-size: clamp(3.9rem, 11vw, 11rem); font-weight: 780; letter-spacing: -.09em; line-height: .80; text-shadow: 0 2px 40px #010403d0; }
.intro h1 span { color: #b8ee9a; font-weight: 650; }
.intro p { margin: 23px 0 17px; color: #b0bfad; font-size: 12px; }
.scene-button { display: inline-flex; align-items: center; justify-content: space-between; gap: 12px; border: 1px solid #536a4c; border-radius: 4px; padding: 9px 13px; background: #111d14eb; color: #d3efc5; font: inherit; font-size: 12px; cursor: pointer; pointer-events: auto; }
.scene-button:hover, .scene-button:focus-visible { background: #233726; border-color: #b7ee94; }
.hint, .enter-prompt { position: fixed; left: 50%; transform: translateX(-50%); bottom: 8vh; z-index: 4; width: max-content; max-width: 90vw; text-align: center; }
.hint { color: #bfd2bd; font-size: 11px; letter-spacing: .09em; }
.scene-error p { margin-bottom: 8px; }
.scene-error button { margin: 3px; }
.glass { position: fixed; inset: 0; z-index: 5; pointer-events: none; background: repeating-linear-gradient(0deg, #020b0600 0 3px, #a4d6a00b 3px 4px), radial-gradient(ellipse at 50% 50%, #163420 0%, #070f09 64%, #030805 100%); }
@media (max-width: 650px) {
  .hud { font-size: 9px; letter-spacing: .1em; }
  .intro { bottom: 15vh; }
  .intro h1 { font-size: clamp(3.1rem, 15vw, 7rem); }
  .intro p { font-size: 10px; }
}
</style>
