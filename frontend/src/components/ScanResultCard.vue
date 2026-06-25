<template>
  <div
    class="card border-2"
    :class="result === 'PASS' ? 'border-emerald-300 bg-emerald-50' : 'border-red-300 bg-red-50'"
  >
    <div class="flex items-center gap-3">
      <div
        class="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white"
        :class="result === 'PASS' ? 'bg-emerald-600' : 'bg-red-600'"
      >
        {{ result }}
      </div>
      <div class="min-w-0 flex-1">
        <p class="font-semibold" :class="result === 'PASS' ? 'text-emerald-800' : 'text-red-800'">
          {{ result === 'PASS' ? 'QR Code ถูกต้อง' : 'QR Code ไม่ผ่านการตรวจสอบ' }}
        </p>
        <p class="text-sm text-slate-600">{{ reason }}</p>
      </div>
    </div>
    <div v-if="scannedValue" class="mt-3 break-all rounded-lg bg-white/70 p-2 text-xs text-slate-600">
      <span class="font-medium">URL:</span> {{ scannedValue }}
    </div>
    <p v-if="scanDatetime" class="mt-2 text-xs text-slate-500">วันที่ตรวจ: {{ scanDatetime }}</p>
    <p v-if="previousScanCount > 0" class="mt-2 text-xs text-amber-700">
      URL นี้เคยบันทึกในรอบนี้แล้ว {{ previousScanCount }} ครั้ง (ครั้งนี้เป็นครั้งที่ {{ scanNumber }})
    </p>
  </div>
</template>

<script setup>
defineProps({
  result: { type: String, required: true },
  reason: { type: String, default: '' },
  scannedValue: { type: String, default: '' },
  scanDatetime: { type: String, default: '' },
  previousScanCount: { type: Number, default: 0 },
  scanNumber: { type: Number, default: 1 },
});
</script>
