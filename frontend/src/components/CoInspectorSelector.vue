<template>
  <div>
    <label class="mb-1 block text-sm font-medium text-slate-700">
      ผู้ตรวจร่วม <span class="font-normal text-slate-400">(ถ้ามี)</span>
    </label>

    <div v-if="modelValue.length" class="mb-2 flex flex-wrap gap-2">
      <span
        v-for="person in modelValue"
        :key="person.empCode"
        class="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-sm text-brand-800"
      >
        {{ person.displayName }}
        <button
          type="button"
          class="ml-1 text-brand-600 hover:text-brand-800"
          @click="remove(person.empCode)"
        >
          ×
        </button>
      </span>
    </div>

    <input
      v-model="search"
      type="text"
      class="input"
      placeholder="ค้นหารหัสหรือชื่อพนักงาน"
      autocomplete="off"
      @input="onSearchInput"
    />

    <div
      v-if="searching"
      class="mt-2 text-sm text-slate-500"
    >
      กำลังค้นหา...
    </div>

    <ul
      v-else-if="search.trim() && results.length"
      class="mt-2 max-h-48 overflow-y-auto rounded-xl border border-slate-200 bg-white"
    >
      <li
        v-for="emp in results"
        :key="emp.empCode"
        class="border-b border-slate-100 last:border-0"
      >
        <button
          type="button"
          class="w-full px-4 py-3 text-left hover:bg-slate-50 disabled:opacity-50"
          :disabled="isSelected(emp.empCode) || emp.empCode === excludeEmpCode"
          @click="add(emp)"
        >
          <p class="font-medium text-slate-800">{{ emp.displayName }}</p>
          <p class="text-xs text-slate-500">{{ emp.empCode }}{{ emp.position ? ` · ${emp.position}` : '' }}</p>
        </button>
      </li>
    </ul>

    <p v-else-if="search.trim() && !searching" class="mt-2 text-sm text-slate-500">
      ไม่พบพนักงาน
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { searchEmployees } from '../services/employee.service';

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  excludeEmpCode: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue']);

const search = ref('');
const results = ref([]);
const searching = ref(false);
let searchTimer = null;

function isSelected(empCode) {
  return props.modelValue.some((p) => p.empCode === empCode);
}

function add(emp) {
  if (isSelected(emp.empCode) || emp.empCode === props.excludeEmpCode) return;
  emit('update:modelValue', [...props.modelValue, emp]);
  search.value = '';
  results.value = [];
}

function remove(empCode) {
  emit(
    'update:modelValue',
    props.modelValue.filter((p) => p.empCode !== empCode),
  );
}

function onSearchInput() {
  clearTimeout(searchTimer);
  const term = search.value.trim();
  if (term.length < 2) {
    results.value = [];
    return;
  }

  searchTimer = setTimeout(async () => {
    searching.value = true;
    try {
      results.value = await searchEmployees(term);
    } catch {
      results.value = [];
    } finally {
      searching.value = false;
    }
  }, 300);
}
</script>
