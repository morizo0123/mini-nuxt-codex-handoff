import { createApp, type App, type Component } from 'vue'

export function createMiniNuxtApp(rootComponent: Component): App {
  return createApp(rootComponent)
}
