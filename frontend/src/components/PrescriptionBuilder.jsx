import { useMemo, useState } from "react";
import { diseaseTemplates } from "../data/mockData.js";

export default function PrescriptionBuilder({ patient, onSave, onPrint, busy, initialPrescription }) {
  const [diagnosis, setDiagnosis] = useState(initialPrescription?.diagnosis || "");
  const [medicineInput, setMedicineInput] = useState("");
  const [medicines, setMedicines] = useState(initialPrescription?.medicines || []);
  const [instructions, setInstructions] = useState(initialPrescription?.instructions || "");
  const allergyConflicts = useMemo(() => {
    const allergies = (patient?.allergies || []).map((allergy) => allergy.toLowerCase());
    return medicines.filter((medicine) =>
      allergies.some((allergy) => medicine.toLowerCase().includes(allergy)),
    );
  }, [medicines, patient]);

  function applyTemplate(template) {
    setDiagnosis(template.diagnosis);
    setMedicines(template.medicines);
    setInstructions(template.instructions);
  }

  function addMedicine(event) {
    event.preventDefault();
    const medicine = medicineInput.trim();
    if (medicine && !medicines.includes(medicine)) setMedicines((current) => [...current, medicine]);
    setMedicineInput("");
  }

  function save() {
    if (!patient || !diagnosis.trim() || medicines.length === 0) return;
    onSave({ diagnosis, medicines, instructions });
  }

  return (
    <section className="panel">
      <h2 className="mb-1 text-lg font-bold">Prescription builder</h2>
      <p className="mb-4 text-sm text-slate-500">{patient ? `For ${patient.name}` : "Select a patient to start a prescription."}</p>
      <div className="mb-4 flex flex-wrap gap-2">
        {diseaseTemplates.map((template) => (
          <button className="rounded-full border border-cyan-200 px-3 py-1.5 text-sm text-[#007C9E] hover:bg-cyan-50" key={template.id} onClick={() => applyTemplate(template)}>
            {template.name}
          </button>
        ))}
      </div>
      <label className="mb-3 block text-sm font-medium">
        Diagnosis
        <input className="field mt-1" value={diagnosis} onChange={(event) => setDiagnosis(event.target.value)} placeholder="Diagnosis" />
      </label>
      <form className="flex gap-2" onSubmit={addMedicine}>
        <input className="field" list="medicine-suggestions" value={medicineInput} onChange={(event) => setMedicineInput(event.target.value)} placeholder="Add medicine" />
        <datalist id="medicine-suggestions">
          {diseaseTemplates.flatMap((template) => template.medicines).filter((medicine, index, list) => list.indexOf(medicine) === index).map((medicine) => <option key={medicine} value={medicine} />)}
        </datalist>
        <button className="rounded-lg border border-slate-300 px-4 font-semibold" type="submit">Add</button>
      </form>
      {medicines.length > 0 && (
        <ul className="my-3 space-y-2">
          {medicines.map((medicine) => (
            <li className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm" key={medicine}>
              {medicine}
              <button className="text-slate-500 hover:text-red-700" aria-label={`Remove ${medicine}`} onClick={() => setMedicines((current) => current.filter((item) => item !== medicine))}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      {allergyConflicts.length > 0 && (
        <p className="my-3 rounded-lg bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">
          Allergy conflict: {allergyConflicts.join(", ")} matches a recorded patient allergy.
        </p>
      )}
      <label className="mb-4 mt-3 block text-sm font-medium">
        Instructions
        <textarea className="field mt-1 min-h-20" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Dosage and care instructions" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button className="rounded-lg bg-[#007C9E] px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={!patient || !diagnosis.trim() || medicines.length === 0 || busy} onClick={save}>
          {busy ? "Saving…" : "Save prescription"}
        </button>
        <button className="rounded-lg border border-[#007C9E] px-4 py-2 font-semibold text-[#007C9E] disabled:opacity-50" disabled={!patient || !diagnosis.trim()} onClick={() => onPrint({ diagnosis, medicines, instructions })}>
          Print parchi
        </button>
      </div>
    </section>
  );
}
