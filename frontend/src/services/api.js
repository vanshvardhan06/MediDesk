import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  timeout: 8000,
  headers: { "Content-Type": "application/json" },
});

export const patientApi = {
  register: (patient) => api.post("/patients/register", patient).then(({ data }) => data),
  search: (query) => api.get("/patients/search", { params: { q: query } }).then(({ data }) => data),
  queue: () => api.get("/patients/queue").then(({ data }) => data),
};

export const prescriptionApi = {
  save: (prescription) => api.post("/prescriptions", prescription).then(({ data }) => data),
  complete: (visitId) => api.patch(`/prescriptions/${visitId}/complete`).then(({ data }) => data),
  history: (patientId) =>
    api.get(`/prescriptions/history/${encodeURIComponent(patientId)}`).then(({ data }) => data),
};
