<template>
  <AppLayout :title="'รายการตรวจ'" :subtitle="user?.displayName">
    <template #actions>
      <button class="text-sm text-slate-500" @click="handleLogout">ออก</button>
    </template>

    <div class="mb-4">
      <router-link to="/inspections/new" class="btn-primary w-full">
        + เริ่มรอบตรวจใหม่
      </router-link>
    </div>

    <div v-if="loading" class="py-8 text-center text-slate-500">กำลังโหลด...</div>

    <div v-else-if="inProgress.length" class="mb-6 space-y-3">
      <h3 class="text-sm font-semibold text-slate-600">กำลังตรวจ ({{ inProgress.length }})</h3>
      <div
        v-for="item in inProgress"
        :key="item.inspectionId"
        class="card cursor-pointer active:bg-slate-50"
        @click="goScan(item.inspectionId)"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="font-semibold text-brand-800">{{ item.inspectionNo }}</p>
            <p class="text-sm text-slate-600">ZONE: {{ item.zone }}</p>
            <p v-if="item.coInspectors?.length" class="text-xs text-slate-500">
              ผู้ตรวจร่วม: {{ formatCoInspectors(item.coInspectors) }}
            </p>
            <p class="text-xs text-slate-400">{{ item.inspectionDate }}</p>
          </div>
          <span class="rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-800">
            กำลังตรวจ
          </span>
        </div>
      </div>
    </div>

    <div v-if="!loading && !inProgress.length" class="card py-8 text-center text-slate-500">
      <p>ยังไม่มีรอบตรวจที่กำลังดำเนินการ</p>
      <p class="mt-1 text-sm">กดปุ่มด้านบนเพื่อเริ่มตรวจ</p>
    </div>

    <div v-if="completed.length" class="space-y-3">
      <h3 class="text-sm font-semibold text-slate-600">เสร็จแล้วล่าสุด</h3>
      <div
        v-for="item in completed.slice(0, 5)"
        :key="item.inspectionId"
        class="card opacity-80"
      >
        <p class="font-medium text-slate-700">{{ item.inspectionNo }}</p>
        <p class="text-sm text-slate-500">ZONE: {{ item.zone }} · {{ item.status }}</p>
        <p v-if="item.coInspectors?.length" class="text-xs text-slate-400">
          ผู้ตรวจร่วม: {{ formatCoInspectors(item.coInspectors) }}
        </p>
      </div>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import AppLayout from '../components/AppLayout.vue';
import { listInspections } from '../services/inspection.service';
import { logout } from '../services/auth.service';
import { useAuth } from '../stores/auth';

const router = useRouter();
const { user, clearSession } = useAuth();

const inspections = ref([]);
const loading = ref(true);

const inProgress = computed(() =>
  inspections.value.filter((i) => i.status === 'IN_PROGRESS'),
);
const completed = computed(() =>
  inspections.value.filter((i) => i.status !== 'IN_PROGRESS'),
);

function goScan(id) {
  router.push({ name: 'scanner', params: { id } });
}

function formatCoInspectors(coInspectors) {
  return coInspectors.map((p) => p.displayName || p.empCode).join(', ');
}

async function load() {
  loading.value = true;
  try {
    inspections.value = await listInspections();
  } catch {
    inspections.value = [];
  } finally {
    loading.value = false;
  }
}

async function handleLogout() {
  try {
    await logout();
  } finally {
    clearSession();
    router.push({ name: 'login' });
  }
}

onMounted(load);
</script>
