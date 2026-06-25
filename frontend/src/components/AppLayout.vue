<template>
  <header class="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur px-4 py-3">
    <div class="mx-auto flex max-w-lg items-center justify-between gap-3">
      <div class="min-w-0">
        <h1 class="truncate text-base font-bold text-brand-800">{{ title }}</h1>
        <p v-if="subtitle" class="truncate text-xs text-slate-500">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </div>
  </header>
  <main class="mx-auto min-h-[calc(100vh-57px)] max-w-lg px-4 py-4">
    <slot />
  </main>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
});
</script>
