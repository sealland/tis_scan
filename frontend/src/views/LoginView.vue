<template>
  <AppLayout :title="'เข้าสู่ระบบ'" subtitle="QR Tag Inspection">
    <div class="flex min-h-[70vh] flex-col justify-center">
      <div class="card mb-6 text-center">
        <div class="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-100 text-2xl">
          📋
        </div>
        <h2 class="text-lg font-bold text-brand-800">ตรวจสอบ QR ป้ายผลิตภัณฑ์</h2>
        <p class="mt-1 text-sm text-slate-500">กรอกรหัสพนักงานเพื่อเริ่มตรวจ</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-4">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700">รหัสพนักงาน</label>
          <input
            v-model="empCode"
            type="text"
            class="input"
            placeholder="emp_code"
            autocomplete="username"
            inputmode="text"
            required
          />
        </div>

        <p v-if="error" class="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{{ error }}</p>

        <button type="submit" class="btn-primary w-full" :disabled="loading">
          {{ loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ' }}
        </button>
      </form>
    </div>
  </AppLayout>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import AppLayout from '../components/AppLayout.vue';
import { login } from '../services/auth.service';
import { useAuth } from '../stores/auth';

const router = useRouter();
const { setSession } = useAuth();

const empCode = ref('');
const loading = ref(false);
const error = ref('');

async function handleLogin() {
  error.value = '';
  loading.value = true;
  try {
    const session = await login(empCode.value.trim());
    setSession(session);
    router.push({ name: 'home' });
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>
