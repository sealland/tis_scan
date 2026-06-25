<template>
  <AppLayout
    :title="inspection?.inspectionNo || 'สแกน QR'"
    :subtitle="inspection ? `ZONE ${inspection.zone}` : ''"
  >
    <template #actions>
      <router-link :to="`/inspections/${inspectionId}/scans`" class="text-sm text-brand-700">
        รายการ
      </router-link>
    </template>

    <div v-if="loading" class="py-12 text-center text-slate-500">กำลังโหลด...</div>

    <template v-else-if="inspection">
      <InspectionSummary :summary="summary" class="mb-4" />

      <InspectionTeam
        :inspector-display-name="inspection.inspectorDisplayName || user?.displayName"
        :co-inspectors="inspection.coInspectors || []"
      />

      <!-- Scanner mode -->
      <template v-if="mode === 'scan'">
        <QrScanner
          :active="cameraOn"
          :torch-on="torchOn"
          @scan="handleScan"
        />

        <div class="mt-3 grid grid-cols-2 gap-2">
          <button class="btn-secondary" @click="cameraOn = !cameraOn">
            {{ cameraOn ? 'ปิดกล้อง' : 'เปิดกล้อง' }}
          </button>
          <button class="btn-secondary" :disabled="!cameraOn" @click="torchOn = !torchOn">
            {{ torchOn ? 'ปิดไฟฉาย' : 'เปิดไฟฉาย' }}
          </button>
          <button class="btn-secondary col-span-2" @click="mode = 'manual-fail'">
            บันทึกกรณีสแกนไม่ได้
          </button>
        </div>
      </template>

      <!-- Result / save mode -->
      <template v-if="mode === 'result'">
        <ScanResultCard
          :result="pendingResult.result"
          :reason="pendingResult.reason"
          :scanned-value="pendingResult.scannedValue"
          :previous-scan-count="pendingResult.previousScanCount || 0"
          :scan-number="(pendingResult.previousScanCount || 0) + 1"
        />

        <div v-if="savedScan" class="mt-4 space-y-3">
          <p class="text-sm text-slate-600">
            บันทึกเมื่อ: {{ formatScanDatetime(savedScan.scanDatetime) }}
          </p>

          <div v-if="pendingResult.result === 'PASS'" class="space-y-2">
            <label class="block text-sm font-medium text-slate-700">
              ถ่ายรูปหลักฐาน <span class="text-red-600">*</span> (บังคับสำหรับ PASS)
            </label>
            <input
              ref="photoInput"
              type="file"
              accept="image/jpeg,image/png"
              capture="environment"
              class="input"
              @change="onPhotoSelected"
            />
            <img
              v-if="photoPreview"
              :src="photoPreview"
              alt="preview"
              class="max-h-48 rounded-xl border"
            />
          </div>

          <div v-else class="space-y-2">
            <label class="block text-sm font-medium text-slate-700">ถ่ายรูปหลักฐาน (ถ้ามี)</label>
            <input
              ref="photoInputFail"
              type="file"
              accept="image/jpeg,image/png"
              capture="environment"
              class="input"
              @change="onPhotoSelected"
            />
            <img
              v-if="photoPreview"
              :src="photoPreview"
              alt="preview"
              class="max-h-48 rounded-xl border"
            />
          </div>

          <textarea
            v-model="remark"
            class="input min-h-[60px]"
            placeholder="หมายเหตุ (ถ้ามี)"
            rows="2"
          />

          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

          <div class="grid gap-2">
            <button
              v-if="pendingResult.result === 'PASS' && !savedScan.imagePath"
              class="btn-success w-full"
              :disabled="!photoFile || uploading"
              @click="uploadPhoto"
            >
              {{ uploading ? 'กำลังอัปโหลดรูป...' : 'อัปโหลดรูปและดำเนินการต่อ' }}
            </button>

            <button
              v-if="pendingResult.result === 'PASS' && savedScan.imagePath"
              class="btn-success w-full"
              @click="resetForNextScan"
            >
              สแกนป้ายถัดไป
            </button>

            <button
              v-if="pendingResult.result === 'FAIL'"
              class="btn-primary w-full"
              :disabled="uploading"
              @click="finishFailScan"
            >
              {{ uploading ? 'กำลังบันทึก...' : 'บันทึกและสแกนต่อ' }}
            </button>

            <a
              v-if="pendingResult.result === 'PASS' && pendingResult.scannedValue"
              :href="pendingResult.scannedValue"
              target="_blank"
              rel="noopener noreferrer"
              class="btn-secondary w-full text-center"
            >
              เปิดเว็บไซต์ สมอ.
            </a>
          </div>
        </div>

        <div v-else class="mt-4">
          <p v-if="error" class="mb-2 text-sm text-red-600">{{ error }}</p>
          <button class="btn-primary w-full" :disabled="saving" @click="saveScanResult">
            {{ saving ? 'กำลังบันทึก...' : 'บันทึกผล' }}
          </button>
        </div>
      </template>

      <!-- Manual FAIL -->
      <template v-if="mode === 'manual-fail'">
        <div class="card space-y-4">
          <h3 class="font-semibold text-slate-800">บันทึกกรณีสแกนไม่ได้</h3>

          <div>
            <label class="mb-1 block text-sm font-medium">สาเหตุ</label>
            <select v-model="manualFail.reasonCode" class="input" required>
              <option value="" disabled>เลือกสาเหตุ</option>
              <option v-for="r in failureReasons" :key="r.code" :value="r.code">
                {{ r.label }}
              </option>
            </select>
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">หมายเหตุ</label>
            <textarea v-model="manualFail.remark" class="input" rows="2" />
          </div>

          <div>
            <label class="mb-1 block text-sm font-medium">ถ่ายรูป (ถ้ามี)</label>
            <input
              type="file"
              accept="image/jpeg,image/png"
              capture="environment"
              class="input"
              @change="onManualPhoto"
            />
          </div>

          <p v-if="error" class="text-sm text-red-600">{{ error }}</p>

          <div class="flex gap-2">
            <button class="btn-secondary flex-1" @click="mode = 'scan'">ยกเลิก</button>
            <button
              class="btn-danger flex-1"
              :disabled="!manualFail.reasonCode || saving"
              @click="submitManualFail"
            >
              {{ saving ? 'กำลังบันทึก...' : 'บันทึก FAIL' }}
            </button>
          </div>
        </div>
      </template>

      <div class="mt-6 border-t border-slate-200 pt-4">
        <button
          class="btn-secondary w-full"
          :disabled="completing"
          @click="handleComplete"
        >
          {{ completing ? 'กำลังจบรอบ...' : 'จบรอบตรวจ' }}
        </button>
      </div>
    </template>
  </AppLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppLayout from '../components/AppLayout.vue';
import QrScanner from '../components/QrScanner.vue';
import InspectionSummary from '../components/InspectionSummary.vue';
import InspectionTeam from '../components/InspectionTeam.vue';
import ScanResultCard from '../components/ScanResultCard.vue';
import {
  getInspection,
  getMeta,
  validateScan,
  saveScan,
  uploadScanImage,
  completeInspection,
  listScans,
} from '../services/inspection.service';
import { useAuth } from '../stores/auth';
import { validateTisiQrCode, formatScanDatetime } from '../utils/validateTisiQrCode';

const route = useRoute();
const router = useRouter();
const { user } = useAuth();

const inspectionId = route.params.id;
const inspection = ref(null);
const summary = ref({ total: 0, passCount: 0, failCount: 0 });
const loading = ref(true);
const saving = ref(false);
const uploading = ref(false);
const completing = ref(false);
const error = ref('');

const mode = ref('scan');
const cameraOn = ref(true);
const torchOn = ref(false);

const pendingResult = ref(null);
const savedScan = ref(null);
const photoFile = ref(null);
const photoPreview = ref('');
const remark = ref('');

const failureReasons = ref([]);
const manualFail = ref({ reasonCode: '', remark: '', photo: null });

let scanStartAt = 0;

async function loadInspection() {
  loading.value = true;
  try {
    const data = await getInspection(inspectionId);
    if (data.status !== 'IN_PROGRESS') {
      router.replace({ name: 'home' });
      return;
    }
    inspection.value = data;
    summary.value = data.summary || summary.value;
    const scans = await listScans(inspectionId);
    summary.value = scans.summary;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}

async function handleScan(rawValue) {
  if (mode.value !== 'scan' || saving.value) return;

  cameraOn.value = false;
  scanStartAt = Date.now();

  const local = validateTisiQrCode(rawValue);
  let apiResult;
  try {
    apiResult = await validateScan(inspectionId, rawValue);
  } catch (err) {
    error.value = err.message;
    cameraOn.value = true;
    return;
  }

  pendingResult.value = {
    result: apiResult.result,
    reason: apiResult.reason,
    scannedValue: apiResult.scannedValue,
    previousScanCount: apiResult.previousScanCount || 0,
  };
  mode.value = 'result';
  savedScan.value = null;
  photoFile.value = null;
  photoPreview.value = '';
  remark.value = '';
  error.value = '';
}

async function saveScanResult() {
  saving.value = true;
  error.value = '';
  try {
    const duration = scanStartAt ? Date.now() - scanStartAt : null;
    const result = await saveScan(inspectionId, {
      qrRawValue: pendingResult.value.scannedValue,
      scanDurationMs: duration,
      deviceInfo: navigator.userAgent,
      remark: remark.value || null,
    });
    savedScan.value = result.scan;
    summary.value = {
      total: summary.value.total + 1,
      passCount: summary.value.passCount + (result.scan.scanResult === 'PASS' ? 1 : 0),
      failCount: summary.value.failCount + (result.scan.scanResult === 'FAIL' ? 1 : 0),
    };

    if (result.scan.scanResult === 'FAIL') {
      await finishFailScan();
    }
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}

function onPhotoSelected(e) {
  const file = e.target.files?.[0];
  if (!file) return;
  photoFile.value = file;
  photoPreview.value = URL.createObjectURL(file);
}

function onManualPhoto(e) {
  manualFail.value.photo = e.target.files?.[0] || null;
}

async function uploadPhoto() {
  if (!photoFile.value || !savedScan.value) return;
  uploading.value = true;
  error.value = '';
  try {
    const updated = await uploadScanImage(
      inspectionId,
      savedScan.value.detailId,
      photoFile.value,
    );
    savedScan.value = updated;
  } catch (err) {
    error.value = err.message;
  } finally {
    uploading.value = false;
  }
}

async function finishFailScan() {
  if (photoFile.value && savedScan.value && !savedScan.value.imagePath) {
    uploading.value = true;
    try {
      await uploadScanImage(inspectionId, savedScan.value.detailId, photoFile.value);
    } catch (err) {
      error.value = err.message;
      uploading.value = false;
      return;
    }
    uploading.value = false;
  }
  resetForNextScan();
}

function resetForNextScan() {
  mode.value = 'scan';
  cameraOn.value = true;
  torchOn.value = false;
  pendingResult.value = null;
  savedScan.value = null;
  photoFile.value = null;
  photoPreview.value = '';
  remark.value = '';
  error.value = '';
  scanStartAt = 0;
}

async function submitManualFail() {
  saving.value = true;
  error.value = '';
  try {
    const result = await saveScan(inspectionId, {
      isManualFail: true,
      failureReasonCode: manualFail.value.reasonCode,
      remark: manualFail.value.remark || null,
      deviceInfo: navigator.userAgent,
    });
    if (manualFail.value.photo) {
      await uploadScanImage(inspectionId, result.scan.detailId, manualFail.value.photo);
    }
    summary.value = {
      total: summary.value.total + 1,
      passCount: summary.value.passCount,
      failCount: summary.value.failCount + 1,
    };
    manualFail.value = { reasonCode: '', remark: '', photo: null };
    resetForNextScan();
  } catch (err) {
    error.value = err.message;
  } finally {
    saving.value = false;
  }
}

async function handleComplete() {
  if (!confirm('ยืนยันจบรอบตรวจนี้?')) return;
  completing.value = true;
  try {
    await completeInspection(inspectionId);
    router.push({ name: 'home' });
  } catch (err) {
    error.value = err.message;
  } finally {
    completing.value = false;
  }
}

onMounted(async () => {
  try {
    const meta = await getMeta();
    failureReasons.value = meta.failureReasons;
  } catch {
    // ignore
  }
  await loadInspection();
});
</script>
