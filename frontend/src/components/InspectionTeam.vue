<template>
  <div v-if="inspectorDisplayName || coInspectors.length" class="mb-3 rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-600">
    <p v-if="inspectorDisplayName">
      <span class="font-medium text-slate-700">ผู้ตรวจหลัก:</span> {{ inspectorDisplayName }}
    </p>
    <p v-if="coInspectors.length" class="mt-1">
      <span class="font-medium text-slate-700">ผู้ตรวจร่วม:</span>
      {{ coInspectorNames }}
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  inspectorDisplayName: { type: String, default: '' },
  coInspectors: { type: Array, default: () => [] },
});

const coInspectorNames = computed(() =>
  props.coInspectors.map((p) => p.displayName || p.empCode).join(', '),
);
</script>
