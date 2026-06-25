<template>
  <div class="grid grid-cols-3 gap-2 text-center">
    <div class="card py-3">
      <p class="text-2xl font-bold text-slate-800">{{ summary.total }}</p>
      <p class="text-xs text-slate-500">ทั้งหมด</p>
    </div>
    <div class="card py-3">
      <p class="text-2xl font-bold text-emerald-600">{{ summary.passCount }}</p>
      <p class="text-xs text-slate-500">PASS</p>
    </div>
    <div class="card py-3">
      <p class="text-2xl font-bold text-red-600">{{ summary.failCount }}</p>
      <p class="text-xs text-slate-500">FAIL</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  summary: {
    type: Object,
    default: () => ({ total: 0, passCount: 0, failCount: 0 }),
  },
});
</script>
