<template>
  <AppLayout title="เริ่มรอบตรวจ" :subtitle="user?.displayName">
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="mb-1 block text-sm font-medium">วันที่ตรวจ</label>
        <input v-model="form.inspectionDate" type="date" class="input" required />
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium">ZONE</label>
        <select v-model="form.zone" class="input" required>
          <option value="" disabled>เลือก ZONE</option>
          <option v-for="z in zones" :key="z" :value="z">{{ z }}</option>
        </select>
      </div>

      <div>
        <label class="mb-1 block text-sm font-medium">ผู้ตรวจหลัก</label>
        <input :value="inspectorLabel" class="input bg-slate-50" readonly />
      </div>

      <CoInspectorSelector
        v-model="coInspectors"
        :exclude-emp-code="user?.empCode || ''"
      />

      <div>
        <label class="mb-1 block text-sm font-medium">หมายเหตุ (ถ้ามี)</label>
        <textarea v-model="form.remark" class="input min-h-[80px]" rows="3" />
      </div>

      <p v-if="error" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

      <div class="flex gap-3 pt-2">
        <router-link to="/" class="btn-secondary flex-1">ยกเลิก</router-link>
        <button type="submit" class="btn-primary flex-1" :disabled="loading">
          {{ loading ? 'กำลังสร้าง...' : 'เริ่มตรวจสอบ' }}
        </button>
      </div>
    </form>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import AppLayout from '../components/AppLayout.vue';
import CoInspectorSelector from '../components/CoInspectorSelector.vue';
import { createInspection, getMeta } from '../services/inspection.service';
import { useAuth } from '../stores/auth';
import { todayBangkokDate } from '../utils/validateTisiQrCode';

const router = useRouter();
const { user } = useAuth();

const zones = ref(['CD1', 'CD2', 'CD3']);
const loading = ref(false);
const error = ref('');

const coInspectors = ref([]);

const form = ref({
  inspectionDate: todayBangkokDate(),
  zone: '',
  remark: '',
});

const inspectorLabel = computed(() => {
  if (!user.value) return '';
  return `${user.value.displayName} (${user.value.empCode})`;
});

async function handleSubmit() {
  error.value = '';
  loading.value = true;
  try {
    const inspection = await createInspection({
      ...form.value,
      coInspectorCodes: coInspectors.value.map((p) => p.empCode),
    });
    router.push({ name: 'scanner', params: { id: inspection.inspectionId } });
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

onMounted(async () => {
  try {
    const meta = await getMeta();
    zones.value = meta.zones;
  } catch {
    // use defaults
  }
});
</script>
