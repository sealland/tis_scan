import api from './api';

export async function getMeta() {
  const { data } = await api.get('/inspections/meta');
  return data.data;
}

export async function createInspection(payload) {
  const { data } = await api.post('/inspections', payload);
  return data.data;
}

export async function listInspections(status) {
  const { data } = await api.get('/inspections', { params: { status } });
  return data.data;
}

export async function getInspection(inspectionId) {
  const { data } = await api.get(`/inspections/${inspectionId}`);
  return data.data;
}

export async function completeInspection(inspectionId) {
  const { data } = await api.post(`/inspections/${inspectionId}/complete`);
  return data.data;
}

export async function cancelInspection(inspectionId) {
  const { data } = await api.post(`/inspections/${inspectionId}/cancel`);
  return data.data;
}

export async function validateScan(inspectionId, qrRawValue) {
  const { data } = await api.post(`/inspections/${inspectionId}/scans/validate`, {
    qrRawValue,
  });
  return data.data;
}

export async function saveScan(inspectionId, payload) {
  const { data } = await api.post(`/inspections/${inspectionId}/scans`, payload);
  return data.data;
}

export async function listScans(inspectionId) {
  const { data } = await api.get(`/inspections/${inspectionId}/scans`);
  return data.data;
}

export async function uploadScanImage(inspectionId, detailId, file) {
  const formData = new FormData();
  formData.append('image', file);
  const { data } = await api.post(
    `/inspections/${inspectionId}/scans/${detailId}/image`,
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );
  return data.data;
}
