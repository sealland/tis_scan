<template>
  <AppLayout title="รายการที่ตรวจแล้ว" :subtitle="inspection?.inspectionNo">
    <InspectionSummary :summary="summary" class="mb-4" />

    <InspectionTeam
      v-if="inspection"
      :inspector-display-name="inspection.inspectorDisplayName"
      :co-inspectors="inspection.coInspectors || []"
    />

    <div v-if="loading" class="py-8 text-center text-slate-500">กำลังโหลด...</div>

    <div v-else-if="!scans.length" class="card py-8 text-center text-slate-500">
      ยังไม่มีรายการสแกน
    </div>

    <div v-else class="space-y-3">
      <div v-for="scan in scans" :key="scan.detailId" class="card">
        <div class="flex items-start justify-between gap-2">
          <span
            class="rounded-full px-2 py-0.5 text-xs font-bold text-white"
            :class="scan.scanResult === 'PASS' ? 'bg-emerald-600' : 'bg-red-600'"
          >
            {{ scan.scanResult }}
          </span>
          <span class="text-xs text-slate-400">{{ formatScanDatetime(scan.scanDatetime) }}</span>
        </div>
        <p v-if="scan.qrRawValue" class="mt-2 break-all text-xs text-slate-600">
          {{ scan.qrRawValue }}
        </p>
        <p v-if="scan.failureReasonText" class="mt-1 text-sm text-red-700">
          {{ scan.failureReasonText }}
        </p>
        <p v-if="scan.isDuplicate" class="mt-1 text-xs text-amber-600">การตรวจซ้ำ</p>
        <img
          v-if="scan.imagePath"
          :src="assetUrl(scan.imagePath)"
          alt="หลักฐาน"
          class="mt-2 max-h-32 rounded-lg border"
        />
      </div>
    </div>

    <div class="mt-6">
      <router-link :to="`/inspections/${inspectionId}/scan`" class="btn-primary w-full">
        กลับไปสแกน
      </router-link>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import AppLayout from '../components/AppLayout.vue';
import InspectionSummary from '../components/InspectionSummary.vue';
import InspectionTeam from '../components/InspectionTeam.vue';
import { getInspection, listScans } from '../services/inspection.service';
import { formatScanDatetime } from '../utils/validateTisiQrCode';
import { assetUrl } from '../utils/assetUrl';

const route = useRoute();
const inspectionId = route.params.id;

const inspection = ref(null);
const scans = ref([]);
const summary = ref({ total: 0, passCount: 0, failCount: 0 });
const loading = ref(true);

onMounted(async () => {
  try {
    inspection.value = await getInspection(inspectionId);
    const data = await listScans(inspectionId);
    scans.value = data.scans;
    summary.value = data.summary;
  } finally {
    loading.value = false;
  }
});
</script>
