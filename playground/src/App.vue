<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <main>
    <p class="eyebrow">Vue 3 + Vite + TypeScript</p>
    <h1>mini-nuxt</h1>
    <p>第1章の最小アプリケーションです。</p>
    <button type="button" @click="count += 1">count: {{ count }}</button>
  </main>
</template>
