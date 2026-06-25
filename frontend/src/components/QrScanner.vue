<template>
  <div class="relative overflow-hidden rounded-2xl bg-black">
    <qrcode-stream
      v-if="active"
      :constraints="constraints"
      :torch="torchOn"
      @detect="onDetect"
      @error="onError"
      class="scanner-video"
    />
    <div v-else class="flex aspect-[4/3] items-center justify-center bg-slate-900 text-slate-400">
      กล้องปิดอยู่
    </div>
    <div
      v-if="active"
      class="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div class="h-48 w-48 rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
    </div>
    <p v-if="errorMessage" class="absolute bottom-2 left-2 right-2 rounded-lg bg-red-600/90 px-3 py-2 text-center text-xs text-white">
      {{ errorMessage }}
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { QrcodeStream } from 'vue-qrcode-reader';

const emit = defineEmits(['scan']);

defineProps({
  active: { type: Boolean, default: false },
  torchOn: { type: Boolean, default: false },
});

const constraints = { facingMode: 'environment' };
const errorMessage = ref('');
const lastValue = ref('');
const lastAt = ref(0);

function onDetect(detectedCodes) {
  const value = detectedCodes?.[0]?.rawValue;
  if (!value) return;

  const now = Date.now();
  if (value === lastValue.value && now - lastAt.value < 2000) return;

  lastValue.value = value;
  lastAt.value = now;
  emit('scan', value);
}

function onError(err) {
  if (err?.name === 'NotAllowedError') {
    errorMessage.value = 'กรุณาอนุญาตการใช้กล้อง';
  } else if (err?.name === 'NotFoundError') {
    errorMessage.value = 'ไม่พบกล้องบนอุปกรณ์นี้';
  } else {
    errorMessage.value = err?.message || 'ไม่สามารถเปิดกล้องได้';
  }
}
</script>

<style scoped>
.scanner-video :deep(video) {
  width: 100%;
  display: block;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
</style>
