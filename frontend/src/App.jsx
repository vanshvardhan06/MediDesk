import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ReceptionView from './components/ReceptionView';
import PatientHistoryPanel from './components/PatientHistoryPanel';
import PrescriptionBuilder from './components/PrescriptionBuilder';
import PrintableParchi from './components/PrintableParchi';
import { initialPatients, diseaseTemplates } from './data/mockData';

const API_BASE = 'http://localhost:5000/api';

export default function App() {
  // RBAC Role: 'doctor' or 'reception'
  const [role, setRole] = useState('doctor');

  // Offline-first local state (syncs with SQLite backend when running)
  const [patients, setPatients] = useState(initialPatients);
  const [selectedPatientId, setSelectedPatientId] = useState(initialPatients[0]?.id || null);

  // Active Prescription State (shared between HistoryPanel Repeat-Rx, Builder & Parchi)
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [notes, setNotes] = useState('');
  const [showPrintModal, setShowPrintModal] = useState(false);

  const selectedPatient = patients.find((p) => p.id === selectedPatientId) || null;

  // Load patients from SQLite Backend on startup (falls back gracefully to mockData)
  useEffect(() => {
    fetch(`${API_BASE}/patients`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setPatients(data);
          setSelectedPatientId(data[0].id);
        }
      })
      .catch(() => {
        console.log('Running in standalone offline demo mode');
      });
  }, []);

  // When switching patient, load their latest draft or clear builder
  const handleSelectPatient = (patientId) => {
    setSelectedPatientId(patientId);
    setDiagnosis('');
    setMedicines([]);
    setNotes('');
  };

  // Receptionist: Register Walk-in Patient & Generate Token
  const handleRegisterPatient = async (newPatientData) => {
    const newEntry = {
      ...newPatientData,
      id: `PT-${100 + patients.length + 1}`,
      token: patients.length + 1,
      status: 'Waiting',
      visits: [],
    };

    setPatients((prev) => [...prev, newEntry]);
    setSelectedPatientId(newEntry.id);

    try {
      await fetch(`${API_BASE}/patients/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEntry),
      });
    } catch {
      // Saved locally in state even if backend server is offline
    }
  };

  // 1-Click Repeat Rx from Past Visit History
  const handleRepeatPrescription = (pastVisit) => {
    setDiagnosis(pastVisit.diagnosis || '');
    setMedicines(pastVisit.medicines ? [...pastVisit.medicines] : []);
    setNotes(pastVisit.notes || '');
  };

  // Doctor: Save Prescription, Mark Visit Completed & Open Print View
  const handleSaveAndPrint = async () => {
    if (!selectedPatient) return;

    const newVisit = {
      visitId: `RX-${Date.now().toString().slice(-5)}`,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      diagnosis: diagnosis || 'General OPD Consultation',
      medicines,
      notes,
    };

    // Update local state immediately (<10ms offline UX)
    setPatients((prev) =>
      prev.map((p) =>
        p.id === selectedPatient.id
          ? {
              ...p,
              status: 'Completed',
              visits: [newVisit, ...(p.visits || [])],
            }
          : p
      )
    );

    setShowPrintModal(true);

    // Sync to local SQLite backend
    try {
      await fetch(`${API_BASE}/prescriptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: selectedPatient.id,
          visit: newVisit,
        }),
      });
    } catch {
      // Handled offline
    }
  };

  const waitingCount = patients.filter((p) => p.status === 'Waiting').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Apollo-Themed Navigation Bar (Radhika) */}
      <Navbar
        role={role}
        setRole={setRole}
        waitingCount={waitingCount}
        totalCount={patients.length}
      />

      {/* Main Edge-to-Edge Workspace */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-3 md:p-4">
        {role === 'reception' ? (
          /* Compounder / Receptionist View (Radhika) */
          <ReceptionView
            patients={patients}
            onRegisterPatient={handleRegisterPatient}
            onSelectPatient={(id) => {
              handleSelectPatient(id);
              setRole('doctor');
            }}
          />
        ) : (
          /* Doctor OPD Dual-Pane Console (Radhika + Yash) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            {/* Left Pane (4 Cols): Queue, 1-Sec Phone Search, Vitals & Past Slips */}
            <div className="lg:col-span-4">
              <PatientHistoryPanel
                patients={patients}
                selectedPatient={selectedPatient}
                onSelectPatient={handleSelectPatient}
                onRepeatRx={handleRepeatPrescription}
              />
            </div>

            {/* Right Pane (8 Cols): 1-Click Templates, Allergy Safety & Rx Builder */}
            <div className="lg:col-span-8">
              <PrescriptionBuilder
                patient={selectedPatient}
                templates={diseaseTemplates}
                diagnosis={diagnosis}
                setDiagnosis={setDiagnosis}
                medicines={medicines}
                setMedicines={setMedicines}
                notes={notes}
                setNotes={setNotes}
                onSaveAndPrint={handleSaveAndPrint}
              />
            </div>
          </div>
        )}
      </main>

      {/* Printable A4 Letterhead Parchi Modal (Yash) */}
      {showPrintModal && selectedPatient && (
        <PrintableParchi
          patient={selectedPatient}
          diagnosis={diagnosis}
          medicines={medicines}
          notes={notes}
          onClose={() => setShowPrintModal(false)}
        />
      )}
    </div>
  );
}