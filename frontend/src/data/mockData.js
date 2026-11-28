export const initialPatients = [
  {
    id: "demo-1",
    name: "Aarav Sharma",
    phone: "9876543210",
    allergies: ["Penicillin"],
    vitals: { bloodPressure: "120/80", pulse: 76, temperature: 36.8, weight: 68 },
  },
];

export const diseaseTemplates = [
  {
    id: "common-cold",
    name: "Common cold",
    diagnosis: "Viral upper respiratory infection",
    medicines: ["Paracetamol 500 mg", "Cetirizine 10 mg"],
    instructions: "Rest, fluids, and review if symptoms worsen.",
  },
  {
    id: "acidity",
    name: "Acidity",
    diagnosis: "Dyspepsia",
    medicines: ["Omeprazole 20 mg"],
    instructions: "Take before breakfast; avoid trigger foods.",
  },
  {
    id: "fever",
    name: "Fever",
    diagnosis: "Acute febrile illness",
    medicines: ["Paracetamol 500 mg"],
    instructions: "Maintain hydration and monitor temperature.",
  },
];

export const initialVitals = {
  bloodPressure: "",
  pulse: "",
  temperature: "",
  weight: "",
};
