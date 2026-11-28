import { useEffect, useState } from "react";
import { patientApi, prescriptionApi } from "../services/api.js";

export default function PatientHistoryPanel({ onSelect, onRepeat }) {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState([]);
  const [patient, setPatient] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query.trim()) {
      setMatches([]);
      return undefined;
    }
    const timer = window.setTimeout(async () => {
      try {
        setError("");
        const results = await patientApi.search(query.trim());
        setMatches(results);
      } catch {
        setError("Patient lookup is unavailable. Check that the backend is running.");
      }
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [query]);

  async function selectPatient(selected) {
    setPatient(selected);
    onSelect(selected);
    setMatches([]);
    try {
      setError("");
      setHistory(await prescriptionApi.history(selected.id));
    } catch {
      setHistory([]);
      setError("Could not load prescription history.");
    }
  }

  return (
    <section className="panel">
      <h2 className="mb-1 text-lg font-bold">Patient history</h2>
      <p className="mb-4 text-sm text-slate-500">Search by name or phone; results update after 1 second.</p>
      <input className="field" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or phone number" />
      {matches.length > 0 && (
        <ul className="mt-2 overflow-hidden rounded-lg border border-slate-200">
          {matches.map((match) => (
            <li key={match.id}>
              <button className="w-full px-3 py-2 text-left text-sm hover:bg-cyan-50" onClick={() => selectPatient(match)}>
                {match.name} <span className="text-slate-500">· {match.phone}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
      {patient && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{patient.name}</h3>
            {patient.allergies?.length > 0 && (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800" role="alert">
                Allergy: {patient.allergies.join(", ")}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {Object.entries(patient.vitals || {}).map(([label, value]) => (
              <div className="rounded-lg bg-cyan-50 p-2" key={label}>
                <p className="capitalize text-slate-500">{label.replace(/([A-Z])/g, " $1")}</p>
                <strong>{value || "—"}</strong>
              </div>
            ))}
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold">Past prescriptions</h4>
            {history.length === 0 ? <p className="text-sm text-slate-500">No past prescriptions found.</p> : (
              <ul className="space-y-2">
                {history.map((item) => (
                  <li className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-3 text-sm" key={item.id}>
                    <span>{item.diagnosis || "Visit"} <span className="text-slate-500">· {new Date(item.createdAt).toLocaleDateString()}</span></span>
                    <button className="shrink-0 font-semibold text-[#007C9E] hover:underline" onClick={() => onRepeat(item)}>Repeat Rx</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
