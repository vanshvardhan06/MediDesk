import { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import Navbar from "./components/Navbar.jsx";
import PatientHistoryPanel from "./components/PatientHistoryPanel.jsx";
import PrescriptionBuilder from "./components/PrescriptionBuilder.jsx";
import PrintableParchi from "./components/PrintableParchi.jsx";
import ReceptionView from "./components/ReceptionView.jsx";
import { patientApi, prescriptionApi } from "./services/api.js";

export default function App() {
  const [role, setRole] = useState("Doctor");
  const [queue, setQueue] = useState([]);
  const [patient, setPatient] = useState(null);
  const [prescription, setPrescription] = useState(null);
  const [repeatPrescription, setRepeatPrescription] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [visit, setVisit] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const refreshQueue = useCallback(async () => {
    try {
      setQueue(await patientApi.queue());
    } catch {
      setNotice("Backend is unavailable; start it from the backend folder.");
    }
  }, []);

  useEffect(() => {
    refreshQueue();
  }, [refreshQueue]);

  const queueCount = useMemo(() => queue.filter((item) => item.status !== "Completed").length, [queue]);

  async function registerPatient(data) {
    setBusy(true);
    setNotice("");
    try {
      const result = await patientApi.register(data);
      setQueue((current) => [result.visit, ...current]);
      setPatient(result.patient);
      setVisit(result.visit);
      setNotice(`Patient registered. Queue token #${result.visit.token}.`);
      return result;
    } catch {
      setNotice("Could not register patient. Check the API connection and entered details.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function savePrescription(data) {
    setBusy(true);
    setNotice("");
    try {
      const result = await prescriptionApi.save({ patientId: patient.id, visitId: visit?.id, ...data });
      setPrescription(data);
      setVisit(result.visit);
      setNotice("Prescription saved.");
      await refreshQueue();
    } catch {
      setNotice("Could not save prescription. Register/select a visit and check the API connection.");
    } finally {
      setBusy(false);
    }
  }

  function repeatRx(item) {
    const next = {
      diagnosis: item.diagnosis || "",
      medicines: item.medicines || [],
      instructions: item.instructions || "",
    };
    setRepeatPrescription(next);
    setPrescription(next);
    setNotice("Prescription loaded. Review it before saving.");
  }

  async function printPrescription(draft) {
    try {
      const code = await QRCode.toDataURL(JSON.stringify({ patientId: patient.id, visitId: visit?.id || null }));
      setPrescription(draft);
      setQrDataUrl(code);
      window.requestAnimationFrame(() => window.print());
    } catch {
      setNotice("Could not generate the prescription QR code.");
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar role={role} onRoleChange={setRole} queueCount={queueCount} />
      <main className="mx-auto max-w-7xl space-y-5 px-5 py-6">
        {notice && <p className="rounded-lg bg-cyan-50 px-4 py-3 text-sm text-[#005d76]" role="status">{notice}</p>}
        <div className="grid items-start gap-5 lg:grid-cols-2">
          {role === "Reception" ? (
            <ReceptionView queue={queue} onRegister={registerPatient} busy={busy} />
          ) : (
            <PatientHistoryPanel
              onSelect={(selected) => {
                setPatient(selected);
                setVisit(null);
                setPrescription(null);
                setRepeatPrescription(null);
              }}
              onRepeat={repeatRx}
            />
          )}
          {role === "Doctor" && (
            <PrescriptionBuilder
              key={`${patient?.id || "none"}-${repeatPrescription?.diagnosis || ""}`}
              patient={patient}
              initialPrescription={repeatPrescription}
              onSave={savePrescription}
              onPrint={printPrescription}
              busy={busy}
            />
          )}
        </div>
        {role === "Doctor" && (
          <div className="panel">
            <h2 className="mb-3 text-lg font-bold">Today&apos;s queue</h2>
            {queue.length === 0 ? <p className="text-sm text-slate-500">No patients currently in queue.</p> : (
              <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {queue.map((item) => (
                  <li className="rounded-lg bg-slate-50 p-3 text-sm" key={item.id}>
                    <strong className="mr-2 text-[#007C9E]">#{item.token}</strong>{item.name}
                    <span className="ml-2 text-slate-500">{item.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </main>
      <PrintableParchi patient={patient} prescription={prescription} qrDataUrl={qrDataUrl} />
    </div>
  );
}
