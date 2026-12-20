import { createMiniNuxtApp } from '@mini-nuxt/core'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import App from '../src/App.vue'

describe('App', () => {
  it('renders the chapter-one title and initial count', () => {
    const wrapper = mount(App)

    expect(wrapper.get('h1').text()).toBe('mini-nuxt')
    expect(wrapper.get('button').text()).toBe('count: 0')
  })

  it('increments the count when the button is clicked', async () => {
    const wrapper = mount(App)

    await wrapper.get('button').trigger('click')

    expect(wrapper.get('button').text()).toBe('count: 1')
  })

  it('mounts the playground through the public core API', () => {
    const target = document.createElement('div')
    const app = createMiniNuxtApp(App)
    app.mount(target)

    try {
      expect(target.querySelector('h1')?.textContent).toBe('mini-nuxt')
    } finally {
      app.unmount()
    }
  })
})
